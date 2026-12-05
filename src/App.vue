<template>
  <v-app>
    <v-app-bar v-if="auth.isAuthenticated" color="primary" density="comfortable" elevation="2">
      <template #prepend>
        <router-link to="/" class="d-flex align-center text-decoration-none ml-1 ml-sm-2">
          <div class="bg-white rounded-lg pa-1 d-flex align-center justify-center mr-2 mr-sm-3 elevation-1">
            <img
              src="/favicon.svg"
              alt="Barangay Pangabugan MCH Logo"
              width="24"
              height="24"
              style="display: block;"
            />
          </div>
        </router-link>
      </template>

      <v-app-bar-title class="font-weight-bold text-body-2 text-sm-body-1 app-title">
        <router-link to="/" class="text-white text-decoration-none">
          <span class="title-short">MCH</span>
          <span class="title-full">Barangay Pangabugan MCH Tracker</span>
        </router-link>
        <v-chip
          size="x-small"
          color="white"
          variant="tonal"
          class="ml-2 font-weight-medium title-badge"
        >
          {{ auth.profile?.role || 'STAFF' }} &bull; Pangabugan
        </v-chip>
      </v-app-bar-title>

      <template #append>
        <div class="nav-actions">
          <!-- Desktop Navigation Links -->
          <div class="desktop-links">
            <v-btn
              to="/"
              variant="text"
              size="small"
              prepend-icon="mdi-account-group-outline"
              class="mr-1 text-none"
            >
              Patients
            </v-btn>

            <v-btn
              v-if="auth.isAdmin"
              to="/triage"
              variant="text"
              size="small"
              prepend-icon="mdi-alert-circle-outline"
              class="mr-2 text-none"
            >
              High-Risk Triage
            </v-btn>
          </div>

          <!-- Mobile Navigation Menu -->
          <v-menu v-if="auth.isAdmin" location="bottom end">
            <template #activator="{ props }">
              <v-btn
                v-bind="props"
                icon="mdi-menu"
                variant="text"
                size="small"
                color="white"
                class="mobile-menu-btn"
                aria-label="Navigation menu"
              />
            </template>
            <v-list density="compact">
              <v-list-item to="/" prepend-icon="mdi-account-group-outline" title="Patients" />
              <v-list-item to="/triage" prepend-icon="mdi-alert-circle-outline" title="High-Risk Triage" />
            </v-list>
          </v-menu>

          <!-- Network Status -->
          <v-chip
            :color="isOnline ? 'success' : 'error'"
            variant="flat"
            size="x-small"
            class="mr-1 mr-sm-2 font-weight-bold status-chip"
          >
            <v-icon :start="true" size="13">
              {{ isOnline ? 'mdi-wifi' : 'mdi-wifi-off' }}
            </v-icon>
            <span class="status-label">{{ isOnline ? 'Online' : 'Offline' }}</span>
          </v-chip>

          <!-- Always-visible Sync Button -->
          <v-btn
            size="small"
            variant="tonal"
            color="white"
            class="mr-1 mr-sm-2 text-none action-btn"
            :loading="isSyncing"
            :disabled="!isOnline"
            aria-label="Sync records"
            @click="handleManualSync(true)"
          >
            <v-icon size="18">mdi-cloud-sync-outline</v-icon>
            <span class="action-label ml-1">Sync</span>
            <span v-if="pendingCount > 0" class="ml-1">({{ pendingCount }})</span>
          </v-btn>

          <!-- Inspect Stuck / Pending Queue Button when items are queued -->
          <v-btn
            v-if="pendingCount > 0"
            size="small"
            variant="text"
            color="warning"
            class="mr-1 text-none action-btn"
            aria-label="Inspect sync queue"
            @click="openQueueDialog"
          >
            <v-icon size="18">mdi-alert-decagram-outline</v-icon>
            <span class="action-label ml-1">Queue</span>
          </v-btn>

          <!-- Always-visible Logout Button -->
          <v-btn
            size="small"
            variant="text"
            color="white"
            class="text-none action-btn"
            aria-label="Logout"
            @click="handleLogout"
          >
            <v-icon size="18">mdi-logout</v-icon>
            <span class="action-label ml-1">Logout</span>
          </v-btn>
        </div>
      </template>
    </v-app-bar>

    <v-main class="mch-canvas">
      <router-view />
    </v-main>

    <!-- Pending / Failed Sync Queue Dialog -->
    <v-dialog v-model="queueDialog" max-width="560">
      <v-card>
        <v-card-title class="d-flex align-center justify-space-between text-subtitle-1 font-weight-bold">
          <span>Pending Sync Queue ({{ queueItems.length }})</span>
          <v-btn icon="mdi-close" variant="text" size="small" @click="queueDialog = false" />
        </v-card-title>
        <v-divider />
        <v-card-text class="pa-3" style="max-height: 360px; overflow-y: auto;">
          <div v-if="queueItems.length === 0" class="text-body-2 text-medium-emphasis py-4 text-center">
            No pending records in queue.
          </div>
          <v-list v-else density="compact">
            <v-list-item
              v-for="item in queueItems"
              :key="item.queue_id"
              class="px-1 py-2 border-b"
            >
              <v-list-item-title class="text-body-2 font-weight-bold">
                {{ item.table_name }} &bull; {{ item.operation }}
              </v-list-item-title>
              <v-list-item-subtitle class="text-caption">
                Record ID: {{ item.record_id }}
              </v-list-item-subtitle>
              <div v-if="item.last_error" class="text-caption text-error mt-1">
                Error: {{ item.last_error }}
              </div>
              <template #append>
                <v-btn
                  icon="mdi-delete-outline"
                  size="small"
                  color="error"
                  variant="text"
                  title="Remove item from queue"
                  @click="discardQueueItem(item.queue_id)"
                />
              </template>
            </v-list-item>
          </v-list>
        </v-card-text>
        <v-divider />
        <v-card-actions class="justify-end pa-3">
          <v-btn variant="text" @click="queueDialog = false">Close</v-btn>
          <v-btn
            color="primary"
            variant="flat"
            prepend-icon="mdi-sync"
            :disabled="!isOnline || queueItems.length === 0"
            :loading="isSyncing"
            @click="retryQueueFromDialog"
          >
            Retry Sync Now
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Sync & Network Status Notification Toast -->
    <v-snackbar
      v-model="snackbar.show"
      :color="snackbar.color"
      :timeout="5000"
      location="bottom right"
    >
      {{ snackbar.text }}
      <template #actions>
        <v-btn variant="text" size="small" @click="snackbar.show = false">
          Close
        </v-btn>
      </template>
    </v-snackbar>
  </v-app>
</template>

<script lang="ts" setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { db, type SyncQueueItem } from '@/db/dexie'
import { useAuthStore } from '@/stores/auth'
import { processSyncQueue, pullFromCloud, SYNC_COMPLETE_EVENT } from '@/services/syncService'

interface QueueDisplayItem extends SyncQueueItem {
  last_error?: string
}

const router = useRouter()
const auth = useAuthStore()

const isOnline = ref(navigator.onLine)
const pendingCount = ref(0)
const isSyncing = ref(false)
const queueDialog = ref(false)
const queueItems = ref<QueueDisplayItem[]>([])
let pollTimer: number | undefined

const snackbar = ref({
  show: false,
  text: '',
  color: 'success' as 'success' | 'error' | 'warning' | 'info'
})

function notify(text: string, color: 'success' | 'error' | 'warning' | 'info' = 'info') {
  snackbar.value = { show: true, text, color }
}

async function refreshPendingCount() {
  pendingCount.value = await db.sync_queue.count()
  if (queueDialog.value) {
    queueItems.value = (await db.sync_queue.orderBy('queue_id').toArray()) as QueueDisplayItem[]
  }
}

async function openQueueDialog() {
  queueItems.value = (await db.sync_queue.orderBy('queue_id').toArray()) as QueueDisplayItem[]
  queueDialog.value = true
}

async function discardQueueItem(queueId?: number) {
  if (queueId === undefined) return
  await db.sync_queue.delete(queueId)
  await refreshPendingCount()
  notify('Removed item from local sync queue.', 'info')
  if (queueItems.value.length === 0) {
    queueDialog.value = false
  }
}

async function retryQueueFromDialog() {
  await handleManualSync(true)
  queueItems.value = (await db.sync_queue.orderBy('queue_id').toArray()) as QueueDisplayItem[]
  if (queueItems.value.length === 0) {
    queueDialog.value = false
  }
}

function updateNetworkStatus() {
  isOnline.value = navigator.onLine
  if (isOnline.value) {
    notify('Connection restored. Syncing records...', 'info')
    if (auth.isAuthenticated) {
      handleManualSync(false)
    }
  } else {
    notify('You are offline. Records will save locally.', 'warning')
  }
}

async function handleManualSync(isManualClick = false) {
  if (!navigator.onLine || isSyncing.value || !auth.isAuthenticated) return
  isSyncing.value = true
  try {
    const pushResult = await processSyncQueue()
    const pullResult = await pullFromCloud()

    if (pushResult.failedCount > 0) {
      notify(
        `Sync partial: ${pushResult.failedCount} failed (${pushResult.lastError})`,
        'error'
      )
    } else if (pullResult.error) {
      notify(`Cloud pull error: ${pullResult.error}`, 'error')
    } else if (pushResult.syncedCount > 0) {
      notify(`Synced ${pushResult.syncedCount} record(s) to cloud.`, 'success')
    } else if (isManualClick) {
      notify('All records are up to date.', 'success')
    }
  } finally {
    await refreshPendingCount()
    isSyncing.value = false
  }
}

async function handleLogout() {
  await auth.signOut()
  router.push('/login')
}

const handleSyncEvent = () => {
  void refreshPendingCount()
}

onMounted(async () => {
  window.addEventListener('online', updateNetworkStatus)
  window.addEventListener('offline', updateNetworkStatus)
  window.addEventListener(SYNC_COMPLETE_EVENT, handleSyncEvent)
  await refreshPendingCount()
  pollTimer = window.setInterval(refreshPendingCount, 2000)
})

onUnmounted(() => {
  window.removeEventListener('online', updateNetworkStatus)
  window.removeEventListener('offline', updateNetworkStatus)
  window.removeEventListener(SYNC_COMPLETE_EVENT, handleSyncEvent)
  if (pollTimer) clearInterval(pollTimer)
})
</script>

<style>
.mch-canvas {
  min-height: 100vh;
  background-color: #0b1b1a;
  background-image:
    radial-gradient(circle at 12% 8%, rgba(0, 150, 136, 0.24) 0%, transparent 46%),
    radial-gradient(circle at 88% 16%, rgba(2, 136, 209, 0.18) 0%, transparent 45%),
    radial-gradient(circle at 50% 95%, rgba(0, 77, 64, 0.22) 0%, transparent 52%),
    linear-gradient(160deg, #0b1b1a 0%, #0e2225 55%, #0a1c22 100%);
  position: relative;
}

.mch-canvas::before {
  content: "";
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  opacity: 0.28;
  background-image:
    linear-gradient(to right, rgba(38, 166, 154, 0.16) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(38, 166, 154, 0.16) 1px, transparent 1px);
  background-size: 36px 36px;
}

.mch-canvas > * {
  position: relative;
  z-index: 1;
}

.mch-canvas .v-container {
  background: transparent;
}
</style>

<style scoped>
.nav-actions {
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

.desktop-links {
  display: flex;
  align-items: center;
}

.mobile-menu-btn {
  display: none;
}

.title-short {
  display: none;
}

.action-btn {
  min-width: 34px !important;
  padding-inline: 8px !important;
}

@media (max-width: 600px) {
  .desktop-links,
  .title-full,
  .title-badge,
  .status-label,
  .action-label {
    display: none !important;
  }

  .mobile-menu-btn,
  .title-short {
    display: inline-flex !important;
  }

  .app-title {
    min-width: 0 !important;
    margin-right: 4px !important;
  }
}
</style>

