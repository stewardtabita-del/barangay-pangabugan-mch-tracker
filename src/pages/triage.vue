<template>
  <v-container class="pa-4" style="max-width: 960px">
    <div class="d-flex flex-wrap justify-space-between align-center mb-4 ga-2">
      <div>
        <h2 class="text-h5 font-weight-bold">Barangay Pangabugan Triage & Monthly Report</h2>
        <div class="text-caption text-medium-emphasis">
          Barangay Health Station Maternal & Child Risk Monitoring
        </div>
      </div>

      <div class="d-flex flex-wrap ga-2 align-center">
        <v-text-field
          v-model="selectedMonth"
          type="month"
          label="Report Month"
          density="compact"
          variant="outlined"
          hide-details
          style="min-width: 165px"
        />
        <v-select
          v-model="selectedPurok"
          :items="purokOptions"
          density="compact"
          variant="outlined"
          hide-details
          style="min-width: 160px"
        />
        <v-btn color="primary" variant="flat" prepend-icon="mdi-file-chart-outline" @click="exportMonthlyReportCsv">
          Monthly Report CSV
        </v-btn>
        <v-btn color="primary" variant="tonal" prepend-icon="mdi-download" @click="exportRosterCsv">
          Roster CSV
        </v-btn>
      </div>
    </div>

    <!-- Active Caseload Metric Cards -->
    <v-row dense class="mb-4">
      <v-col cols="6" sm="3">
        <v-card class="pa-3 text-center" variant="outlined">
          <div class="text-h5 font-weight-bold">{{ filteredPatients.length }}</div>
          <div class="text-caption text-medium-emphasis">Active Patients</div>
        </v-card>
      </v-col>
      <v-col cols="6" sm="3">
        <v-card class="pa-3 text-center border-error" variant="outlined">
          <div class="text-h5 font-weight-bold text-error">{{ highRiskCases.length }}</div>
          <div class="text-caption text-medium-emphasis">High-Risk Pregnancies</div>
        </v-card>
      </v-col>
      <v-col cols="6" sm="3">
        <v-card class="pa-3 text-center" variant="outlined">
          <div class="text-h5 font-weight-bold text-warning">{{ midRiskCount }}</div>
          <div class="text-caption text-medium-emphasis">Mid-Risk Pregnancies</div>
        </v-card>
      </v-col>
      <v-col cols="6" sm="3">
        <v-card class="pa-3 text-center" variant="outlined">
          <div class="text-h5 font-weight-bold text-teal">{{ dueVaccines.length }}</div>
          <div class="text-caption text-medium-emphasis">Scheduled Vaccines</div>
        </v-card>
      </v-col>
    </v-row>

    <!-- Monthly MCH Accomplishment Summary Card -->
    <v-card class="pa-4 mb-6" variant="outlined">
      <div class="d-flex flex-wrap justify-space-between align-center mb-3 ga-2">
        <div>
          <div class="text-subtitle-1 font-weight-bold text-primary">
            Monthly MCH Accomplishment Summary ({{ selectedMonth }})
          </div>
          <div class="text-caption text-medium-emphasis">
            Filter: {{ selectedPurok }} &bull; Barangay Pangabugan
          </div>
        </div>
      </div>

      <v-row dense class="mb-3">
        <v-col cols="6" sm="3">
          <div class="pa-2 rounded bg-grey-lighten-4 text-center">
            <div class="text-h6 font-weight-bold">{{ monthlyVisits.length }}</div>
            <div class="text-caption">Prenatal Visits</div>
          </div>
        </v-col>
        <v-col cols="6" sm="3">
          <div class="pa-2 rounded bg-red-lighten-5 text-center">
            <div class="text-h6 font-weight-bold text-error">{{ monthlyHighRiskVisits }}</div>
            <div class="text-caption">High-Risk Visits</div>
          </div>
        </v-col>
        <v-col cols="6" sm="3">
          <div class="pa-2 rounded bg-blue-lighten-5 text-center">
            <div class="text-h6 font-weight-bold text-primary">{{ monthlyShots.length }}</div>
            <div class="text-caption">Vaccines Given</div>
          </div>
        </v-col>
        <v-col cols="6" sm="3">
          <div class="pa-2 rounded bg-teal-lighten-5 text-center">
            <div class="text-h6 font-weight-bold text-teal">{{ monthlyUniquePatientsSeen }}</div>
            <div class="text-caption">Unique Patients Seen</div>
          </div>
        </v-col>
      </v-row>

      <div v-if="monthlyVaccineBreakdown.length > 0" class="d-flex flex-wrap ga-2 align-center">
        <span class="text-caption font-weight-bold text-medium-emphasis">Doses by Vaccine:</span>
        <v-chip
          v-for="item in monthlyVaccineBreakdown"
          :key="item.name"
          size="x-small"
          color="primary"
          variant="tonal"
        >
          {{ item.name }}: {{ item.count }}
        </v-chip>
      </div>
      <div v-else class="text-caption text-medium-emphasis">
        No immunizations logged for {{ selectedMonth }} in {{ selectedPurok }}.
      </div>
    </v-card>

    <!-- High-Risk Referral Priority List -->
    <h3 class="text-h6 font-weight-bold mb-2 text-error">
      Priority Maternal Referrals (High Risk)
    </h3>
    <v-card class="mb-6" variant="outlined">
      <v-table density="comfortable">
        <thead>
          <tr>
            <th>Patient Name</th>
            <th>Purok / Barangay</th>
            <th>Latest BP / Vitals</th>
            <th>Visit Date</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in highRiskCases" :key="item.patient.id">
            <td class="font-weight-bold">{{ item.patient.full_name }}</td>
            <td>{{ item.patient.purok }}, Brgy. {{ item.patient.barangay }}</td>
            <td>
              BP: {{ item.visit.systolic_bp || '-' }}/{{ item.visit.diastolic_bp || '-' }}
              &bull; Temp: {{ item.visit.body_temp ?? '-' }}°C
            </td>
            <td>{{ item.visit.visit_date }}</td>
            <td>
              <v-btn :to="`/patients/${item.patient.id}`" size="x-small" color="error" variant="tonal">
                Inspect
              </v-btn>
            </td>
          </tr>
          <tr v-if="highRiskCases.length === 0">
            <td colspan="5" class="text-center text-medium-emphasis py-4">
              No high-risk pregnancies flagged in this filter.
            </td>
          </tr>
        </tbody>
      </v-table>
    </v-card>

    <!-- Upcoming / Due Infant Immunizations -->
    <h3 class="text-h6 font-weight-bold mb-2">
      Infant Immunization Follow-Ups
    </h3>
    <v-card variant="outlined">
      <v-table density="comfortable">
        <thead>
          <tr>
            <th>Infant Name</th>
            <th>Purok</th>
            <th>Last Vaccine</th>
            <th>Next Due Date</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in dueVaccines" :key="item.shot.id">
            <td class="font-weight-bold">{{ item.patient.full_name }}</td>
            <td>{{ item.patient.purok }}</td>
            <td>{{ item.shot.vaccine_name }} (Dose {{ item.shot.dose_number }})</td>
            <td>
              <v-chip :color="isOverdue(item.shot.next_due_date) ? 'error' : 'info'" size="x-small">
                {{ item.shot.next_due_date }}
              </v-chip>
            </td>
            <td>
              <v-btn :to="`/patients/${item.patient.id}`" size="x-small" variant="tonal">
                Record
              </v-btn>
            </td>
          </tr>
          <tr v-if="dueVaccines.length === 0">
            <td colspan="5" class="text-center text-medium-emphasis py-4">
              No scheduled follow-up due dates logged yet.
            </td>
          </tr>
        </tbody>
      </v-table>
    </v-card>
  </v-container>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { db, type Patient, type PrenatalVisit, type Immunization } from '@/db/dexie'
import { SYNC_COMPLETE_EVENT } from '@/services/syncService'

const selectedPurok = ref('All Puroks')
const selectedMonth = ref(new Date().toISOString().slice(0, 7)) // YYYY-MM
const patients = ref<Patient[]>([])
const visits = ref<PrenatalVisit[]>([])
const shots = ref<Immunization[]>([])

const purokOptions = computed(() => {
  const uniquePuroks = new Set(
    patients.value.map((p) => p.purok.trim()).filter(Boolean)
  )
  return ['All Puroks', ...Array.from(uniquePuroks).sort()]
})

const filteredPatients = computed(() => {
  if (selectedPurok.value === 'All Puroks') return patients.value
  return patients.value.filter((p) => p.purok.trim() === selectedPurok.value)
})

const filteredPatientMap = computed(() => {
  return new Map(filteredPatients.value.map((p) => [p.id, p]))
})

const latestVisitByPatient = computed(() => {
  const sorted = [...visits.value].sort((a, b) => a.visit_date.localeCompare(b.visit_date))
  const map: Record<string, PrenatalVisit> = {}
  for (const v of sorted) {
    map[v.patient_id] = v
  }
  return map
})

const highRiskCases = computed(() => {
  return filteredPatients.value
    .filter((p) => p.patient_type === 'PREGNANT' && latestVisitByPatient.value[p.id]?.ai_risk_level === 'High')
    .map((p) => ({ patient: p, visit: latestVisitByPatient.value[p.id] }))
})

const midRiskCount = computed(() => {
  return filteredPatients.value.filter(
    (p) => p.patient_type === 'PREGNANT' && latestVisitByPatient.value[p.id]?.ai_risk_level === 'Mid'
  ).length
})

const dueVaccines = computed(() => {
  return shots.value
    .filter((s) => s.next_due_date && filteredPatientMap.value.has(s.patient_id))
    .map((s) => ({ patient: filteredPatientMap.value.get(s.patient_id)!, shot: s }))
    .sort((a, b) => (a.shot.next_due_date || '').localeCompare(b.shot.next_due_date || ''))
})

// Monthly Accomplishment Computations
const monthlyVisits = computed(() => {
  return visits.value.filter(
    (v) => v.visit_date?.startsWith(selectedMonth.value) && filteredPatientMap.value.has(v.patient_id)
  )
})

const monthlyHighRiskVisits = computed(() => {
  return monthlyVisits.value.filter((v) => v.ai_risk_level === 'High').length
})

const monthlyShots = computed(() => {
  return shots.value.filter(
    (s) => s.date_administered?.startsWith(selectedMonth.value) && filteredPatientMap.value.has(s.patient_id)
  )
})

const monthlyUniquePatientsSeen = computed(() => {
  const ids = new Set<string>()
  for (const v of monthlyVisits.value) ids.add(v.patient_id)
  for (const s of monthlyShots.value) ids.add(s.patient_id)
  return ids.size
})

const monthlyVaccineBreakdown = computed(() => {
  const counts: Record<string, number> = {}
  for (const s of monthlyShots.value) {
    counts[s.vaccine_name] = (counts[s.vaccine_name] || 0) + 1
  }
  return Object.entries(counts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
})

function isOverdue(dueDate?: string) {
  if (!dueDate) return false
  return dueDate < new Date().toISOString().split('T')[0]
}

function downloadCsv(filename: string, lines: string[]) {
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

function exportRosterCsv() {
  const headers = ['ID', 'Full Name', 'Type', 'Birth Date', 'Purok', 'Barangay', 'Latest AI Risk']
  const rows = filteredPatients.value.map((p) => [
    p.id,
    `"${p.full_name}"`,
    p.patient_type,
    p.birth_date,
    `"${p.purok}"`,
    `"${p.barangay}"`,
    latestVisitByPatient.value[p.id]?.ai_risk_level || 'N/A'
  ])

  downloadCsv(
    `pangabugan-roster-${new Date().toISOString().split('T')[0]}.csv`,
    [headers.join(','), ...rows.map((r) => r.join(','))]
  )
}

function exportMonthlyReportCsv() {
  const lines: string[] = [
    'BARANGAY PANGABUGAN MONTHLY MCH ACCOMPLISHMENT REPORT',
    `Report Month,${selectedMonth.value}`,
    `Purok Filter,"${selectedPurok.value}"`,
    '',
    'SUMMARY METRICS',
    'Metric,Count',
    `Total Prenatal Visits,${monthlyVisits.value.length}`,
    `High-Risk Prenatal Visits,${monthlyHighRiskVisits.value}`,
    `Total Immunizations Administered,${monthlyShots.value.length}`,
    `Unique Patients Seen,${monthlyUniquePatientsSeen.value}`,
    '',
    'IMMUNIZATION BREAKDOWN BY VACCINE',
    'Vaccine Name,Doses Given',
    ...monthlyVaccineBreakdown.value.map((v) => `"${v.name}",${v.count}`),
    '',
    'MONTHLY SERVICE LOG',
    'Date,Service Type,Patient Name,Purok,Details / Risk Level'
  ]

  for (const v of monthlyVisits.value) {
    const p = filteredPatientMap.value.get(v.patient_id)
    const bp = v.systolic_bp && v.diastolic_bp ? `BP ${v.systolic_bp}/${v.diastolic_bp}` : 'Vitals logged'
    lines.push(
      `${v.visit_date},Prenatal Visit,"${p?.full_name || v.patient_id}","${p?.purok || ''}","${bp} (${v.ai_risk_level || 'N/A'} Risk)"`
    )
  }

  for (const s of monthlyShots.value) {
    const p = filteredPatientMap.value.get(s.patient_id)
    lines.push(
      `${s.date_administered},Immunization,"${p?.full_name || s.patient_id}","${p?.purok || ''}","${s.vaccine_name} (Dose ${s.dose_number})"`
    )
  }

  const purokSlug = selectedPurok.value.toLowerCase().replace(/\s+/g, '-')
  downloadCsv(`pangabugan-mch-monthly-${selectedMonth.value}-${purokSlug}.csv`, lines)
}

async function loadTriageData() {
  patients.value = await db.patients.toArray()
  visits.value = await db.prenatal_visits.toArray()
  shots.value = await db.immunizations.toArray()
}

const handleSyncComplete = () => {
  void loadTriageData()
}

onMounted(async () => {
  window.addEventListener(SYNC_COMPLETE_EVENT, handleSyncComplete)
  await loadTriageData()
})

onUnmounted(() => {
  window.removeEventListener(SYNC_COMPLETE_EVENT, handleSyncComplete)
})
</script>
