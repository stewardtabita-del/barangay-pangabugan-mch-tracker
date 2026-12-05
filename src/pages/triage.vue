<template>
  <v-container class="py-5 px-4" style="max-width: 960px">
    <!-- Hero Triage & Reporting Header -->
    <v-card class="triage-hero mb-5 pa-5 pa-sm-6 text-white" rounded="xl" elevation="2">
      <div class="d-flex flex-wrap justify-space-between align-center ga-3">
        <div>
          <div class="d-flex align-center ga-2 mb-1">
            <v-chip size="x-small" color="white" variant="flat" class="text-teal-darken-3 font-weight-bold">
              RHU &amp; BHS SURVEILLANCE
            </v-chip>
            <span class="text-body-2 text-teal-lighten-4">Barangay Pangabugan</span>
          </div>
          <h1 class="text-h5 text-sm-h4 font-weight-bold">
            Triage &amp; Monthly Accomplishment
          </h1>
          <p class="text-body-2 text-teal-lighten-4 mt-1 mb-0">
            High-risk maternal referrals, due follow-ups, and DOH monthly CSV reporting.
          </p>
        </div>

        <div class="d-flex flex-wrap ga-2">
          <v-btn
            color="white"
            size="large"
            rounded="pill"
            class="text-teal-darken-3 font-weight-bold text-none px-5"
            prepend-icon="mdi-file-chart-outline"
            elevation="1"
            @click="exportMonthlyReportCsv"
          >
            Monthly Report CSV
          </v-btn>
          <v-btn
            color="white"
            variant="outlined"
            size="large"
            rounded="pill"
            class="font-weight-bold text-none px-4"
            prepend-icon="mdi-download"
            @click="exportRosterCsv"
          >
            Roster CSV
          </v-btn>
        </div>
      </div>

      <!-- Caseload Metric Strip -->
      <v-row dense class="mt-4 pt-3 border-t-subtle">
        <v-col cols="6" sm="3">
          <div class="stat-pill pa-3 rounded-lg">
            <div class="text-h6 font-weight-bold">{{ filteredPatients.length }}</div>
            <div class="text-caption text-teal-lighten-4">Active Caseload</div>
          </div>
        </v-col>
        <v-col cols="6" sm="3">
          <div class="stat-pill pa-3 rounded-lg">
            <div class="text-h6 font-weight-bold text-red-accent-1">{{ highRiskCases.length }}</div>
            <div class="text-caption text-teal-lighten-4">High-Risk Mothers</div>
          </div>
        </v-col>
        <v-col cols="6" sm="3">
          <div class="stat-pill pa-3 rounded-lg">
            <div class="text-h6 font-weight-bold text-amber-accent-2">{{ scheduledMaternalFollowUps.length }}</div>
            <div class="text-caption text-teal-lighten-4">Prenatal Due</div>
          </div>
        </v-col>
        <v-col cols="6" sm="3">
          <div class="stat-pill pa-3 rounded-lg">
            <div class="text-h6 font-weight-bold text-light-blue-accent-1">{{ dueVaccines.length }}</div>
            <div class="text-caption text-teal-lighten-4">Vaccines Due</div>
          </div>
        </v-col>
      </v-row>
    </v-card>

    <!-- Filter Controls Bar -->
    <v-card class="triage-surface pa-4 mb-5" rounded="xl" elevation="1">
      <v-row dense align="center">
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="selectedMonth"
            type="month"
            label="Report Month"
            prepend-inner-icon="mdi-calendar-month-outline"
            density="comfortable"
            variant="outlined"
            rounded="lg"
            hide-details
          />
        </v-col>
        <v-col cols="12" sm="6">
          <v-select
            v-model="selectedPurok"
            :items="purokOptions"
            label="Purok Coverage"
            prepend-inner-icon="mdi-map-marker-radius-outline"
            density="comfortable"
            variant="outlined"
            rounded="lg"
            hide-details
          />
        </v-col>
      </v-row>
    </v-card>

    <!-- Monthly MCH Accomplishment Summary Card -->
    <v-card class="triage-surface pa-5 mb-6" rounded="xl" elevation="1">
      <div class="d-flex flex-wrap justify-space-between align-center mb-4 ga-2">
        <div class="d-flex align-center ga-3">
          <v-avatar color="teal-darken-3" size="42">
            <v-icon color="teal-accent-2">mdi-chart-box-outline</v-icon>
          </v-avatar>
          <div>
            <div class="text-subtitle-1 font-weight-bold text-white">
              Monthly Accomplishment Summary ({{ selectedMonth }})
            </div>
            <div class="text-body-2 text-teal-lighten-3">
              Scope: {{ selectedPurok }} &bull; Barangay Pangabugan
            </div>
          </div>
        </div>

        <v-chip size="small" color="teal-accent-3" variant="tonal" class="font-weight-bold">
          {{ monthlyUniquePatientsSeen }} Unique Patients Seen
        </v-chip>
      </div>

      <v-row dense class="mb-4">
        <v-col cols="6" sm="3">
          <div class="metric-tile tile-teal pa-3 rounded-xl text-center">
            <v-icon color="teal-accent-2" size="24" class="mb-1">mdi-stethoscope</v-icon>
            <div class="text-h5 font-weight-bold text-white">{{ monthlyVisits.length }}</div>
            <div class="text-caption font-weight-medium text-teal-lighten-3">Prenatal Visits</div>
          </div>
        </v-col>
        <v-col cols="6" sm="3">
          <div class="metric-tile tile-rose pa-3 rounded-xl text-center">
            <v-icon color="red-accent-2" size="24" class="mb-1">mdi-alert-octagon-outline</v-icon>
            <div class="text-h5 font-weight-bold text-white">{{ monthlyHighRiskVisits }}</div>
            <div class="text-caption font-weight-medium text-red-lighten-3">High-Risk Visits</div>
          </div>
        </v-col>
        <v-col cols="6" sm="3">
          <div class="metric-tile tile-sky pa-3 rounded-xl text-center">
            <v-icon color="light-blue-accent-2" size="24" class="mb-1">mdi-needle</v-icon>
            <div class="text-h5 font-weight-bold text-white">{{ monthlyShots.length }}</div>
            <div class="text-caption font-weight-medium text-light-blue-lighten-3">Vaccines Given</div>
          </div>
        </v-col>
        <v-col cols="6" sm="3">
          <div class="metric-tile tile-amber pa-3 rounded-xl text-center">
            <v-icon color="amber-accent-2" size="24" class="mb-1">mdi-account-group-outline</v-icon>
            <div class="text-h5 font-weight-bold text-white">{{ monthlyUniquePatientsSeen }}</div>
            <div class="text-caption font-weight-medium text-amber-lighten-3">Patients Reached</div>
          </div>
        </v-col>
      </v-row>

      <div class="pt-3 border-t-card">
        <div v-if="monthlyVaccineBreakdown.length > 0" class="d-flex flex-wrap ga-2 align-center">
          <span class="text-caption font-weight-bold text-teal-lighten-3 text-uppercase mr-1">
            EPI Doses Breakdown:
          </span>
          <v-chip
            v-for="item in monthlyVaccineBreakdown"
            :key="item.name"
            size="small"
            color="light-blue-accent-2"
            variant="tonal"
            prepend-icon="mdi-shield-check-outline"
            class="font-weight-bold"
          >
            {{ item.name }}: {{ item.count }}
          </v-chip>
        </div>
        <div v-else class="text-body-2 text-teal-lighten-3 d-flex align-center ga-2">
          <v-icon size="18" color="teal-accent-2">mdi-information-outline</v-icon>
          <span>No immunizations logged for {{ selectedMonth }} in {{ selectedPurok }}.</span>
        </div>
      </div>
    </v-card>

    <!-- Priority Maternal Referrals Section -->
    <div class="d-flex justify-space-between align-center mb-3 px-1">
      <div class="d-flex align-center ga-2">
        <v-icon color="red-accent-2" size="22">mdi-alert-decagram</v-icon>
        <h2 class="text-subtitle-1 font-weight-bold text-red-accent-2 text-uppercase">
          Priority Maternal Referrals ({{ highRiskCases.length }})
        </h2>
      </div>
    </div>

    <div v-if="highRiskCases.length > 0" class="mb-6">
      <v-card
        v-for="item in highRiskCases"
        :key="item.patient.id"
        class="referral-card accent-high-risk pa-4 mb-3"
        rounded="xl"
        elevation="1"
      >
        <div class="d-flex justify-space-between align-center flex-wrap ga-3">
          <div class="d-flex align-center ga-3">
            <v-avatar color="red-darken-3" size="46">
              <v-icon color="red-accent-1">mdi-heart-pulse</v-icon>
            </v-avatar>
            <div>
              <div class="d-flex align-center flex-wrap ga-2">
                <span class="font-weight-bold text-h6 text-white">
                  {{ item.patient.full_name }}
                </span>
                <v-chip size="small" color="error" variant="flat" class="font-weight-bold">
                  HIGH RISK
                </v-chip>
              </div>
              <div class="text-body-2 text-teal-lighten-4 mt-1 d-flex flex-wrap ga-3">
                <span>
                  <v-icon size="15" color="red-accent-2" class="mr-1">mdi-map-marker</v-icon>{{ item.patient.purok }}, Pangabugan
                </span>
                <span>
                  <v-icon size="15" color="red-accent-2" class="mr-1">mdi-water-percent</v-icon>BP:
                  <strong class="text-white">{{ item.visit.systolic_bp || '-' }}/{{ item.visit.diastolic_bp || '-' }}</strong>
                </span>
                <span>
                  <v-icon size="15" color="red-accent-2" class="mr-1">mdi-thermometer</v-icon>Temp:
                  <strong class="text-white">{{ item.visit.body_temp ?? '-' }}&deg;C</strong>
                </span>
                <span>
                  <v-icon size="15" color="red-accent-2" class="mr-1">mdi-calendar</v-icon>{{ item.visit.visit_date }}
                </span>
              </div>
            </div>
          </div>

          <v-btn
            :to="`/patients/${item.patient.id}`"
            color="error"
            variant="flat"
            rounded="pill"
            class="text-none font-weight-bold px-5"
            prepend-icon="mdi-clipboard-pulse-outline"
          >
            Inspect Chart
          </v-btn>
        </div>
      </v-card>
    </div>

    <v-card v-else class="triage-surface pa-6 text-center mb-6" rounded="xl" variant="outlined">
      <v-icon color="success" size="32" class="mb-1">mdi-check-decagram-outline</v-icon>
      <div class="text-subtitle-1 font-weight-bold text-white">No high-risk pregnancies flagged</div>
      <div class="text-body-2 text-teal-lighten-3">All screened mothers in this filter are Low or Mid risk.</div>
    </v-card>

    <!-- Scheduled Maternal Follow-Ups Section -->
    <div class="d-flex justify-space-between align-center mb-3 px-1">
      <div class="d-flex align-center ga-2">
        <v-icon color="amber-accent-2" size="22">mdi-calendar-clock</v-icon>
        <h2 class="text-subtitle-1 font-weight-bold text-amber-accent-2 text-uppercase">
          Scheduled Maternal Follow-Ups ({{ scheduledMaternalFollowUps.length }})
        </h2>
      </div>
    </div>

    <div v-if="scheduledMaternalFollowUps.length > 0" class="mb-6">
      <v-card
        v-for="item in scheduledMaternalFollowUps"
        :key="item.visit.id"
        class="referral-card accent-appt pa-4 mb-3"
        rounded="xl"
        elevation="1"
      >
        <div class="d-flex justify-space-between align-center flex-wrap ga-3">
          <div class="d-flex align-center ga-3">
            <v-avatar color="amber-darken-3" size="46">
              <v-icon color="amber-accent-1">mdi-human-pregnant</v-icon>
            </v-avatar>
            <div>
              <div class="d-flex align-center flex-wrap ga-2">
                <span class="font-weight-bold text-h6 text-white">
                  {{ item.patient.full_name }}
                </span>
                <v-chip
                  :color="isOverdue(item.dueDate) ? 'error' : 'amber-accent-2'"
                  size="small"
                  variant="flat"
                  class="font-weight-bold"
                >
                  {{ isOverdue(item.dueDate) ? 'OVERDUE' : 'DUE' }}: {{ item.dueDate }}
                </v-chip>
              </div>
              <div class="text-body-2 text-teal-lighten-4 mt-1 d-flex flex-wrap ga-3">
                <span>
                  <v-icon size="15" color="amber-accent-2" class="mr-1">mdi-map-marker</v-icon>{{ item.patient.purok }}
                </span>
                <span>
                  <v-icon size="15" color="amber-accent-2" class="mr-1">mdi-calendar-check</v-icon>Last Checkup:
                  <strong class="text-white">{{ item.visit.visit_date }}</strong>
                </span>
              </div>
            </div>
          </div>

          <v-btn
            :to="`/patients/${item.patient.id}?completeAppt=1`"
            color="success"
            variant="flat"
            rounded="pill"
            class="font-weight-bold text-none px-5"
            prepend-icon="mdi-check-circle-outline"
          >
            Mark Done
          </v-btn>
        </div>
      </v-card>
    </div>

    <v-card v-else class="triage-surface pa-6 text-center mb-6" rounded="xl" variant="outlined">
      <v-icon color="amber-accent-2" size="32" class="mb-1">mdi-calendar-check-outline</v-icon>
      <div class="text-subtitle-1 font-weight-bold text-white">No pending prenatal follow-ups</div>
      <div class="text-body-2 text-teal-lighten-3">Set a next follow-up date during any prenatal checkup to track it here.</div>
    </v-card>

    <!-- Infant Immunization Follow-Ups Section -->
    <div class="d-flex justify-space-between align-center mb-3 px-1">
      <div class="d-flex align-center ga-2">
        <v-icon color="light-blue-accent-2" size="22">mdi-needle</v-icon>
        <h2 class="text-subtitle-1 font-weight-bold text-light-blue-accent-2 text-uppercase">
          Infant Immunization Follow-Ups ({{ dueVaccines.length }})
        </h2>
      </div>
    </div>

    <div v-if="dueVaccines.length > 0">
      <v-card
        v-for="item in dueVaccines"
        :key="item.shot.id"
        class="referral-card accent-vaccine pa-4 mb-3"
        rounded="xl"
        elevation="1"
      >
        <div class="d-flex justify-space-between align-center flex-wrap ga-3">
          <div class="d-flex align-center ga-3">
            <v-avatar color="light-blue-darken-3" size="46">
              <v-icon color="light-blue-accent-1">mdi-baby-face-outline</v-icon>
            </v-avatar>
            <div>
              <div class="d-flex align-center flex-wrap ga-2">
                <span class="font-weight-bold text-h6 text-white">
                  {{ item.patient.full_name }}
                </span>
                <v-chip
                  :color="isOverdue(item.shot.next_due_date) ? 'error' : 'info'"
                  size="small"
                  variant="flat"
                  class="font-weight-bold"
                >
                  {{ isOverdue(item.shot.next_due_date) ? 'OVERDUE' : 'DUE' }}: {{ item.shot.next_due_date }}
                </v-chip>
              </div>
              <div class="text-body-2 text-teal-lighten-4 mt-1 d-flex flex-wrap ga-3">
                <span>
                  <v-icon size="15" color="light-blue-accent-2" class="mr-1">mdi-map-marker</v-icon>{{ item.patient.purok }}
                </span>
                <span>
                  <v-icon size="15" color="light-blue-accent-2" class="mr-1">mdi-shield-check-outline</v-icon>Last:
                  <strong class="text-white">{{ item.shot.vaccine_name }} (Dose {{ item.shot.dose_number }})</strong>
                </span>
              </div>
            </div>
          </div>

          <v-btn
            :to="`/patients/${item.patient.id}?completeAppt=1`"
            color="success"
            variant="flat"
            rounded="pill"
            class="font-weight-bold text-none px-5"
            prepend-icon="mdi-check-circle-outline"
          >
            Mark Done
          </v-btn>
        </div>
      </v-card>
    </div>

    <v-card v-else class="triage-surface pa-6 text-center" rounded="xl" variant="outlined">
      <v-icon color="light-blue-accent-2" size="32" class="mb-1">mdi-calendar-check-outline</v-icon>
      <div class="text-subtitle-1 font-weight-bold text-white">No pending vaccine schedules</div>
      <div class="text-body-2 text-teal-lighten-3">Next due dates appear here when logged during immunization.</div>
    </v-card>
  </v-container>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { db, type Patient, type PrenatalVisit, type Immunization } from '@/db/dexie'
import { SYNC_COMPLETE_EVENT } from '@/services/syncService'

const selectedPurok = ref('All Puroks')
const selectedMonth = ref(new Date().toISOString().slice(0, 7))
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

function extractApptDate(notes?: string): string {
  if (!notes) return ''
  const match = notes.match(/\[NEXT_APPT:\s*(\d{4}-\d{2}-\d{2})\]/)
  return match ? match[1] : ''
}

const scheduledMaternalFollowUps = computed(() => {
  return visits.value
    .filter((v) => extractApptDate(v.notes) && filteredPatientMap.value.has(v.patient_id))
    .map((v) => ({
      patient: filteredPatientMap.value.get(v.patient_id)!,
      visit: v,
      dueDate: extractApptDate(v.notes)
    }))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
})

const dueVaccines = computed(() => {
  return shots.value
    .filter((s) => s.next_due_date && filteredPatientMap.value.has(s.patient_id))
    .map((s) => ({ patient: filteredPatientMap.value.get(s.patient_id)!, shot: s }))
    .sort((a, b) => (a.shot.next_due_date || '').localeCompare(b.shot.next_due_date || ''))
})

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

<style scoped>
.triage-hero {
  background: linear-gradient(135deg, #005a4f 0%, #00796b 48%, #0277bd 100%) !important;
  border: 1px solid rgba(128, 203, 196, 0.28);
}

.border-t-subtle {
  border-top: 1px solid rgba(255, 255, 255, 0.18);
}

.border-t-card {
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.stat-pill {
  background: rgba(255, 255, 255, 0.13);
}

.triage-surface,
.referral-card {
  background: linear-gradient(180deg, #162e32 0%, #112427 100%) !important;
  color: #ffffff;
  border: 1px solid rgba(255, 255, 255, 0.1);
  transition: transform 0.16s ease, box-shadow 0.16s ease;
}

.referral-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.28) !important;
}

.metric-tile {
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.tile-teal {
  background: rgba(0, 150, 136, 0.18);
}

.tile-rose {
  background: rgba(239, 83, 80, 0.16);
}

.tile-sky {
  background: rgba(41, 182, 246, 0.16);
}

.tile-amber {
  background: rgba(255, 167, 38, 0.16);
}

.accent-high-risk {
  border-left: 5px solid #ef5350 !important;
}

.accent-appt {
  border-left: 5px solid #ffd54f !important;
}

.accent-vaccine {
  border-left: 5px solid #29b6f6 !important;
}
</style>
