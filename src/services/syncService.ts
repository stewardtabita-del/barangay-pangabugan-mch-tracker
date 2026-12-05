import { db } from '@/db/dexie'
import { supabase } from '@/lib/supabase'

type SyncableTable = 'patients' | 'prenatal_visits' | 'immunizations'

const LAST_PULL_KEY = 'mch_last_cloud_pull_at'
const AUTO_SYNC_INTERVAL_MS = 20000

export const SYNC_COMPLETE_EVENT = 'mch:sync-complete'

export interface SyncResult {
  syncedCount: number
  failedCount: number
  lastError: string | null
}

let isSyncing = false

const TABLE_PRIORITY: Record<SyncableTable, number> = {
  patients: 1,
  prenatal_visits: 2,
  immunizations: 2,
}

/**
 * Saves a record locally to IndexedDB first, then queues it for Supabase sync.
 */
export async function saveOfflineRecord<T extends { id: string; updated_at: string; synced?: number }>(
  tableName: SyncableTable,
  record: T
): Promise<SyncResult> {
  const localRecord = { ...record, synced: 0 }

  await (db[tableName] as any).put(localRecord)

  const { synced, ...cloudPayload } = localRecord

  const existingQueueItems = await db.sync_queue
    .where('record_id')
    .equals(record.id)
    .toArray()

  for (const existing of existingQueueItems) {
    if (existing.operation === 'UPSERT' && existing.queue_id !== undefined) {
      await db.sync_queue.delete(existing.queue_id)
    }
  }

  await db.sync_queue.add({
    table_name: tableName,
    operation: 'UPSERT',
    record_id: record.id,
    payload: cloudPayload,
    created_at: new Date().toISOString()
  })

  if (navigator.onLine) {
    return await processSyncQueue()
  }

  return { syncedCount: 0, failedCount: 0, lastError: null }
}

/**
 * Deletes a record locally from IndexedDB first, then queues a DELETE for Supabase sync.
 */
export async function deleteOfflineRecord(
  tableName: SyncableTable,
  recordId: string
): Promise<SyncResult> {
  await (db[tableName] as any).delete(recordId)

  const existingQueueItems = await db.sync_queue
    .where('record_id')
    .equals(recordId)
    .toArray()

  for (const existing of existingQueueItems) {
    if (existing.queue_id !== undefined) {
      await db.sync_queue.delete(existing.queue_id)
    }
  }

  await db.sync_queue.add({
    table_name: tableName,
    operation: 'DELETE',
    record_id: recordId,
    payload: { id: recordId },
    created_at: new Date().toISOString()
  })

  if (navigator.onLine) {
    return await processSyncQueue()
  }

  return { syncedCount: 0, failedCount: 0, lastError: null }
}

/**
 * Processes all pending items in `sync_queue` and pushes them to Supabase.
 */
export async function processSyncQueue(): Promise<SyncResult> {
  if (!navigator.onLine) {
    return { syncedCount: 0, failedCount: 0, lastError: 'Device is offline.' }
  }

  if (isSyncing) {
    return { syncedCount: 0, failedCount: 0, lastError: null }
  }

  const pendingItems = await db.sync_queue.orderBy('queue_id').toArray()
  if (pendingItems.length === 0) {
    return { syncedCount: 0, failedCount: 0, lastError: null }
  }

  const { data: sessionData } = await supabase.auth.getSession()
  if (!sessionData.session) {
    return {
      syncedCount: 0,
      failedCount: pendingItems.length,
      lastError: 'Session expired. Please sign in again to sync pending records.',
    }
  }

  isSyncing = true
  let syncedCount = 0
  let failedCount = 0
  let lastError: string | null = null

  const orderedItems = [...pendingItems].sort((a, b) => {
    const prioA = TABLE_PRIORITY[a.table_name as SyncableTable] ?? 99
    const prioB = TABLE_PRIORITY[b.table_name as SyncableTable] ?? 99
    if (prioA !== prioB) return prioA - prioB
    return (a.queue_id ?? 0) - (b.queue_id ?? 0)
  })

  try {
    for (const item of orderedItems) {
      try {
        if (item.operation === 'UPSERT') {
          const { error } = await supabase
            .from(item.table_name)
            .upsert(item.payload, { onConflict: 'id' })

          if (error) throw error
        } else if (item.operation === 'DELETE') {
          const { error } = await supabase
            .from(item.table_name)
            .delete()
            .eq('id', item.record_id)

          if (error) throw error
        }

        if (item.operation === 'UPSERT') {
          await (db[item.table_name] as any).update(item.record_id, { synced: 1 })
        }
        if (item.queue_id !== undefined) {
          await db.sync_queue.delete(item.queue_id)
        }
        syncedCount++
      } catch (err: any) {
        failedCount++
        lastError = err?.message || `Failed to sync ${item.table_name}`
        if (item.queue_id !== undefined) {
          await db.sync_queue.update(item.queue_id, { last_error: lastError } as any)
        }
        console.error(`Sync failed for ${item.table_name} (${item.record_id}):`, err)
      }
    }
  } finally {
    isSyncing = false
  }

  return { syncedCount, failedCount, lastError }
}

/**
 * Pulls updated cloud records from Supabase into local IndexedDB cache
 * and prunes local synced records that were deleted remotely on other devices.
 */
export async function pullFromCloud(since?: string): Promise<{ error: string | null; pulledCount: number }> {
  if (!navigator.onLine) {
    return { error: 'Device is offline.', pulledCount: 0 }
  }

  const tables: SyncableTable[] = ['patients', 'prenatal_visits', 'immunizations']
  let maxTimestamp = since || ''
  let pulledCount = 0
  let deletedCount = 0

  for (const table of tables) {
    // 1. Fetch active cloud IDs to reconcile remote deletions
    const { data: cloudIdRows, error: idError } = await supabase
      .from(table)
      .select('id')

    if (idError) {
      console.error(`ID reconciliation failed for ${table}:`, idError)
      return { error: idError.message, pulledCount }
    }

    const activeCloudIds = new Set((cloudIdRows || []).map((r: any) => r.id))
    const syncedLocalRows = await (db[table] as any)
      .where('synced')
      .equals(1)
      .toArray()

    const staleLocalIds = syncedLocalRows
      .filter((r: any) => !activeCloudIds.has(r.id))
      .map((r: any) => r.id)

    if (staleLocalIds.length > 0) {
      await (db[table] as any).bulkDelete(staleLocalIds)
      deletedCount += staleLocalIds.length
    }

    // 2. Pull newly inserted or updated cloud rows
    let query = supabase.from(table).select('*')
    if (since) {
      query = query.gt('updated_at', since)
    }

    const { data, error } = await query
    if (error) {
      console.error(`Pull failed for ${table}:`, error)
      return { error: error.message, pulledCount }
    }

    if (data && data.length > 0) {
      const unsyncedLocal = await (db[table] as any)
        .where('synced')
        .equals(0)
        .toArray()
      const unsyncedIds = new Set(unsyncedLocal.map((r: any) => r.id))

      const existingLocal = await (db[table] as any).bulkGet(
        data.map((row: any) => row.id)
      )
      const localById = new Map(
        existingLocal.filter(Boolean).map((r: any) => [r.id, r])
      )

      const safeCloudRecords = data
        .filter((row: any) => {
          if (unsyncedIds.has(row.id)) return false
          const localRow: any = localById.get(row.id)
          if (localRow?.updated_at && row.updated_at) {
            return new Date(row.updated_at).getTime() >= new Date(localRow.updated_at).getTime()
          }
          return true
        })
        .map((row: any) => ({ ...row, synced: 1 }))

      if (safeCloudRecords.length > 0) {
        await (db[table] as any).bulkPut(safeCloudRecords)
        pulledCount += safeCloudRecords.length
      }

      for (const row of data) {
        if (row.updated_at && (!maxTimestamp || row.updated_at > maxTimestamp)) {
          maxTimestamp = row.updated_at
        }
      }
    }
  }

  if (maxTimestamp) {
    localStorage.setItem(LAST_PULL_KEY, maxTimestamp)
  }

  if (pulledCount > 0 || deletedCount > 0) {
    window.dispatchEvent(
      new CustomEvent(SYNC_COMPLETE_EVENT, { detail: { pulledCount, deletedCount } })
    )
  }

  return { error: null, pulledCount }
}

/**
 * Runs a full two-way sync: pushes local pending changes, then pulls newer cloud records.
 */
export async function runFullSync(): Promise<void> {
  if (!navigator.onLine) return
  await processSyncQueue()
  const lastPull = localStorage.getItem(LAST_PULL_KEY) || undefined
  await pullFromCloud(lastPull)
}

/**
 * Initializes automatic two-way sync across devices on startup,
 * reconnect, tab focus, and periodic intervals while online.
 */
export function initAutoSync(): void {
  void runFullSync()

  window.addEventListener('online', () => {
    console.log('Connection restored. Running two-way sync...')
    void runFullSync()
  })

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && navigator.onLine) {
      void runFullSync()
    }
  })

  window.setInterval(() => {
    if (document.visibilityState === 'visible' && navigator.onLine) {
      void runFullSync()
    }
  }, AUTO_SYNC_INTERVAL_MS)
}
