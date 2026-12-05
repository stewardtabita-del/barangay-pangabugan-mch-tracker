<template>
  <v-container class="py-5 px-4" style="max-width: 880px">
    <!-- Hero Station Header & Quick Caseload Strip -->
    <v-card class="hero-banner mb-5 pa-5 pa-sm-6 text-white" rounded="xl" elevation="2">
      <div class="d-flex flex-wrap justify-space-between align-center ga-3">
        <div>
          <div class="d-flex align-center ga-2 mb-1">
            <v-chip size="x-small" color="white" variant="flat" class="text-teal-darken-3 font-weight-bold">
              BHS FIELD DIRECTORY
            </v-chip>
            <span class="text-caption text-teal-lighten-4">Barangay Pangabugan</span>
          </div>
          <h1 class="text-h5 text-sm-h4 font-weight-bold tracking-tight">
            Maternal &amp; Child Registry
          </h1>
          <p class="text-body-2 text-teal-lighten-4 mt-1 mb-0">
            Offline-ready patient tracking, prenatal AI risk screening, and DOH EPI immunization logs.
          </p>
        </div>

        <v-btn
          color="white"
          size="large"
          rounded="pill"
          class="text-teal-darken-3 font-weight-bold text-none px-5"
          :prepend-icon="showRegForm ? 'mdi-close' : 'mdi-account-plus'"
          elevation="1"
          @click="showRegForm = !showRegForm"
        >
          {{ showRegForm ? 'Close Form' : 'New Patient' }}
        </v-btn>
      </div>

      <!-- Mini Caseload Stats -->
      <v-row dense class="mt-4 pt-3 border-t-subtle">
        <v-col cols="6" sm="3">
          <div class="stat-pill pa-2 px-3 rounded-lg">
            <div class="text-h6 font-weight-bold">{{ patients.length }}</div>
            <div class="text-caption text-teal-lighten-4">Total Enrolled</div>
          </div>
        </v-col>
        <v-col cols="6" sm="3">
          <div class="stat-pill pa-2 px-3 rounded-lg">
            <div class="text-h6 font-weight-bold">{{ pregnantCount }}</div>
            <div class="text-caption text-teal-lighten-4">Pregnant Mothers</div>
          </div>
        </v-col>
        <v-col cols="6" sm="3">
          <div class="stat-pill pa-2 px-3 rounded-lg">
            <div class="text-h6 font-weight-bold">{{ infantCount }}</div>
            <div class="text-caption text-teal-lighten-4">Infants Tracked</div>
          </div>
        </v-col>
        <v-col cols="6" sm="3">
          <div class="stat-pill pa-2 px-3 rounded-lg">
            <div class="text-h6 font-weight-bold text-amber-accent-2">{{ highRiskCount }}</div>
            <div class="text-caption text-teal-lighten-4">High-Risk Flagged</div>
          </div>
        </v-col>
      </v-row>
    </v-card>

    <!-- Collapsible Patient Registration Card -->
    <v-expand-transition>
      <v-card v-if="showRegForm" class="pa-5 pa-sm-6 mb-6 form-card" rounded="xl" elevation="2">
        <div class="d-flex align-center ga-2 mb-4">
          <v-avatar color="teal-lighten-5" size="38">
            <v-icon color="teal-darken-2">mdi-account-heart-outline</v-icon>
          </v-avatar>
          <div>
            <div class="text-subtitle-1 font-weight-bold">Enroll New Patient</div>
            <div class="text-caption text-medium-emphasis">Saved locally first and auto-synced when online</div>
          </div>
        </div>

        <v-form @submit.prevent="registerPatient">
          <v-text-field
            v-model="form.full_name"
            label="Full Name (Last, First M.I.)"
            prepend-inner-icon="mdi-account-outline"
            variant="outlined"
            density="comfortable"
            rounded="lg"
            required
          />

          <v-row dense>
            <v-col cols="12" sm="6">
              <v-select
                v-model="form.patient_type"
                :items="[
                  { title: 'Pregnant Mother', value: 'PREGNANT' },
                  { title: 'Infant / Child', value: 'INFANT' }
                ]"
                label="Patient Category"
                prepend-inner-icon="mdi-human-pregnant"
                variant="outlined"
                density="comfortable"
                rounded="lg"
                required
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="form.birth_date"
                label="Date of Birth"
                type="date"
                variant="outlined"
                density="comfortable"
                rounded="lg"
                required
              />
            </v-col>
          </v-row>

          <v-row dense>
            <v-col cols="12" sm="4">
              <v-text-field
                v-model="form.purok"
                label="Purok"
                placeholder="e.g. Purok 1"
                prepend-inner-icon="mdi-map-marker-outline"
                variant="outlined"
                density="comfortable"
                rounded="lg"
                required
              />
            </v-col>
            <v-col cols="12" sm="4">
              <v-text-field
                model-value="Pangabugan"
                label="Barangay"
                variant="outlined"
                density="comfortable"
                rounded="lg"
                readonly
                disabled
              />
            </v-col>
            <v-col cols="12" sm="4">
              <v-text-field
                v-model="form.contact_number"
                label="Mobile Number (Optional)"
                placeholder="09XX-XXX-XXXX"
                prepend-inner-icon="mdi-phone-outline"
                variant="outlined"
                density="comfortable"
                rounded="lg"
              />
            </v-col>
          </v-row>

          <div class="d-flex justify-end ga-2 mt-2">
            <v-btn variant="text" rounded="pill" class="text-none" @click="showRegForm = false">
              Cancel
            </v-btn>
            <v-btn
              type="submit"
              color="teal-darken-2"
              size="large"
              rounded="pill"
              class="text-none font-weight-bold px-6"
              prepend-icon="mdi-content-save-check-outline"
            >
              Save Patient Record
            </v-btn>
          </div>
        </v-form>
      </v-card>
    </v-expand-transition>

    <!-- Search & One-Tap Pill Filters -->
    <v-card class="pa-4 mb-5" rounded="xl" variant="flat" color="white" elevation="1">
      <v-text-field
        v-model="searchQuery"
        placeholder="Search patient name or Purok..."
        density="comfortable"
        variant="solo-filled"
        flat
        rounded="pill"
        prepend-inner-icon="mdi-magnify"
        clearable
        hide-details
        class="mb-3"
      />

      <div class="d-flex flex-wrap align-center justify-space-between ga-2">
        <div class="d-flex flex-wrap ga-2">
          <v-chip
            :color="typeFilter === 'ALL' ? 'teal-darken-2' : undefined"
            :variant="typeFilter === 'ALL' ? 'flat' : 'tonal'"
            class="font-weight-medium cursor-pointer"
            @click="typeFilter = 'ALL'"
          >
            All ({{ patients.length }})
          </v-chip>
          <v-chip
            :color="typeFilter === 'PREGNANT' ? 'pink-darken-1' : undefined"
            :variant="typeFilter === 'PREGNANT' ? 'flat' : 'tonal'"
            prepend-icon="mdi-human-pregnant"
            class="font-weight-medium cursor-pointer"
            @click="typeFilter = 'PREGNANT'"
          >
            Pregnant ({{ pregnantCount }})
          </v-chip>
          <v-chip
            :color="typeFilter === 'INFANT' ? 'light-blue-darken-2' : undefined"
            :variant="typeFilter === 'INFANT' ? 'flat' : 'tonal'"
            prepend-icon="mdi-baby-face-outline"
            class="font-weight-medium cursor-pointer"
            @click="typeFilter = 'INFANT'"
          >
            Infants ({{ infantCount }})
          </v-chip>
        </div>

        <div class="d-flex align-center ga-1">
          <span class="text-caption text-medium-emphasis mr-1">Risk:</span>
          <v-chip
            v-for="r in ['ALL', 'High', 'Mid', 'Low']"
            :key="r"
            size="small"
            :color="riskFilter === r ? riskChipFilterColor(r) : undefined"
            :variant="riskFilter === r ? 'flat' : 'outlined'"
            class="cursor-pointer font-weight-medium"
            @click="riskFilter = r"
          >
            {{ r === 'ALL' ? 'Any' : r }}
          </v-chip>
        </div>
      </div>
    </v-card>

    <!-- Results Header -->
    <div class="d-flex justify-space-between align-center mb-3 px-1">
      <span class="text-subtitle-2 font-weight-bold text-medium-emphasis">
        SHOWING {{ filteredPatients.length }} {{ filteredPatients.length === 1 ? 'RECORD' : 'RECORDS' }}
      </span>
      <v-btn
        v-if="searchQuery || typeFilter !== 'ALL' || riskFilter !== 'ALL'"
        size="x-small"
        variant="text"
        color="teal-darken-2"
        class="text-none font-weight-bold"
        @click="resetFilters"
      >
        Reset Filters
      </v-btn>
    </div>

    <!-- Patient Cards List -->
    <v-card
      v-for="patient in filteredPatients"
      :key="patient.id"
      class="patient-card pa-4 pa-sm-5 mb-3"
      :class="patient.patient_type === 'PREGNANT' ? 'accent-pregnant' : 'accent-infant'"
      rounded="xl"
      elevation="1"
    >
      <div class="d-flex justify-space-between align-start flex-wrap ga-3">
        <!-- Left: Avatar + Identity -->
        <div class="d-flex align-center ga-3">
          <v-avatar
            :color="patient.patient_type === 'PREGNANT' ? 'pink-lighten-5' : 'light-blue-lighten-5'"
            size="48"
            class="font-weight-bold"
          >
            <span
              :class="patient.patient_type === 'PREGNANT' ? 'text-pink-darken-2' : 'text-light-blue-darken-3'"
              class="text-subtitle-1 font-weight-bold"
            >
              {{ getInitials(patient.full_name) }}
            </span>
          </v-avatar>

          <div>
            <div class="d-flex align-center flex-wrap ga-2">
              <router-link
                :to="`/patients/${patient.id}`"
                class="font-weight-bold text-subtitle-1 text-sm-h6 text-white text-decoration-none hover-underline"
              >
                {{ patient.full_name }}
              </router-link>
              <v-chip
                size="x-small"
                :color="patient.patient_type === 'PREGNANT' ? 'pink-darken-1' : 'light-blue-darken-2'"
                variant="tonal"
                class="font-weight-bold"
              >
                {{ patient.patient_type === 'PREGNANT' ? 'PREGNANT' : 'INFANT' }}
              </v-chip>
            </div>

            <div class="text-body-2 text-medium-emphasis mt-1 d-flex flex-wrap align-center ga-3">
              <span class="d-inline-flex align-center ga-1">
                <v-icon size="15">mdi-map-marker</v-icon>
                {{ patient.purok }}, Pangabugan
              </span>
              <span class="d-inline-flex align-center ga-1">
                <v-icon size="15">mdi-cake-variant-outline</v-icon>
                {{ formatAgeLabel(patient.birth_date, patient.patient_type) }}
              </span>
            </div>
          </div>
        </div>

        <!-- Right: Sync Status & History Link -->
        <div class="d-flex align-center ga-2">
          <v-chip
            :color="patient.synced === 1 ? 'success' : 'warning'"
            size="small"
            variant="tonal"
            :prepend-icon="patient.synced === 1 ? 'mdi-cloud-check-outline' : 'mdi-cloud-upload-outline'"
            class="font-weight-medium"
          >
            {{ patient.synced === 1 ? 'Synced' : 'Pending' }}
          </v-chip>
          <v-btn
            :to="`/patients/${patient.id}`"
            size="small"
            variant="outlined"
            color="grey-darken-2"
            rounded="pill"
            class="text-none font-weight-bold"
            prepend-icon="mdi-history"
          >
            History
          </v-btn>
        </div>
      </div>

      <!-- Bottom Clinical Status + Primary Action Bar -->
      <div class="mt-4 pt-3 border-t d-flex justify-space-between align-center flex-wrap ga-2">
        <!-- Pregnant Status -->
        <template v-if="patient.patient_type === 'PREGNANT'">
          <div class="d-flex align-center ga-2">
            <span class="text-caption font-weight-bold text-medium-emphasis text-uppercase">Latest Triage:</span>
            <v-chip
              v-if="latestRiskByPatient[patient.id]"
              :color="riskColor(latestRiskByPatient[patient.id])"
              size="small"
              variant="flat"
              :prepend-icon="riskIcon(latestRiskByPatient[patient.id])"
              class="font-weight-bold px-3"
            >
              {{ latestRiskByPatient[patient.id] }} Risk
            </v-chip>
            <v-chip v-else size="small" variant="tonal" color="grey">
              Awaiting first checkup
            </v-chip>
          </div>

          <v-btn
            color="pink-darken-1"
            variant="flat"
            rounded="pill"
            class="text-none font-weight-bold px-5"
            prepend-icon="mdi-stethoscope"
            @click="openCheckupDialog(patient)"
          >
            Log Prenatal Checkup
          </v-btn>
        </template>

        <!-- Infant Status -->
        <template v-else>
          <div class="d-flex align-center ga-2">
            <span class="text-caption font-weight-bold text-medium-emphasis text-uppercase">Last Vaccine:</span>
            <v-chip
              v-if="immunizationSummaryByPatient[patient.id]"
              color="light-blue-darken-2"
              size="small"
              variant="tonal"
              prepend-icon="mdi-shield-check-outline"
              class="font-weight-bold"
            >
              {{ immunizationSummaryByPatient[patient.id] }}
            </v-chip>
            <v-chip v-else size="small" variant="tonal" color="grey">
              No doses logged yet
            </v-chip>
          </div>

          <v-btn
            color="light-blue-darken-2"
            variant="flat"
            rounded="pill"
            class="text-none font-weight-bold px-5"
            prepend-icon="mdi-needle"
            @click="openVaccineDialog(patient)"
          >
            Record Vaccine
          </v-btn>
        </template>
      </div>
    </v-card>

    <!-- Empty State -->
    <v-card v-if="filteredPatients.length === 0" class="pa-10 text-center" rounded="xl" variant="outlined">
      <v-avatar color="teal-lighten-5" size="64" class="mb-3">
        <v-icon color="teal-darken-2" size="34">mdi-account-search-outline</v-icon>
      </v-avatar>
      <div class="text-h6 font-weight-bold">No matching patient records</div>
      <p class="text-body-2 text-medium-emphasis mt-1 mb-4">
        Try clearing your search filters or enroll a new maternal/infant patient above.
      </p>
      <v-btn color="teal-darken-2" variant="tonal" rounded="pill" class="text-none" @click="resetFilters">
        Show All Patients
      </v-btn>
    </v-card>

    <!-- Prenatal Checkup & AI Risk Assessment Dialog -->
    <v-dialog v-model="checkupDialog" max-width="580">
      <v-card v-if="selectedPatient" rounded="xl" class="overflow-hidden">
        <div class="bg-pink-darken-1 text-white pa-5">
          <div class="text-caption text-pink-lighten-4 font-weight-bold text-uppercase">
            Prenatal Vitals &amp; AI Risk Triage
          </div>
          <div class="text-h6 font-weight-bold mt-1">
            {{ selectedPatient.full_name }}
          </div>
          <div class="text-caption text-pink-lighten-4">
            {{ selectedPatient.purok }}, Brgy. Pangabugan
          </div>
        </div>

        <v-form class="pa-5 pa-sm-6" @submit.prevent="saveCheckup">
          <v-row dense>
            <v-col cols="6">
              <v-text-field
                v-model.number="vitalsForm.gestational_weeks"
                label="Gestational Weeks"
                type="number"
                variant="outlined"
                density="comfortable"
                rounded="lg"
              />
            </v-col>
            <v-col cols="6">
              <v-text-field
                v-model.number="vitalsForm.age"
                label="Mother Age (yrs)"
                type="number"
                variant="outlined"
                density="comfortable"
                rounded="lg"
              />
            </v-col>
            <v-col cols="6">
              <v-text-field
                v-model.number="vitalsForm.systolic_bp"
                label="Systolic BP (mmHg)"
                placeholder="120"
                type="number"
                variant="outlined"
                density="comfortable"
                rounded="lg"
              />
            </v-col>
            <v-col cols="6">
              <v-text-field
                v-model.number="vitalsForm.diastolic_bp"
                label="Diastolic BP (mmHg)"
                placeholder="80"
                type="number"
                variant="outlined"
                density="comfortable"
                rounded="lg"
              />
            </v-col>
            <v-col cols="4">
              <v-text-field
                v-model.number="vitalsForm.blood_glucose"
                label="Glucose (mmol/L)"
                placeholder="5.5"
                step="0.1"
                type="number"
                variant="outlined"
                density="comfortable"
                rounded="lg"
              />
            </v-col>
            <v-col cols="4">
              <v-text-field
                v-model.number="vitalsForm.body_temp"
                label="Temp (°C)"
                placeholder="36.8"
                step="0.1"
                type="number"
                variant="outlined"
                density="comfortable"
                rounded="lg"
              />
            </v-col>
            <v-col cols="4">
              <v-text-field
                v-model.number="vitalsForm.heart_rate"
                label="Heart Rate (bpm)"
                placeholder="82"
                type="number"
                variant="outlined"
                density="comfortable"
                rounded="lg"
              />
            </v-col>
          </v-row>

          <v-alert
            :color="riskColor(liveRisk.level)"
            :icon="riskIcon(liveRisk.level)"
            variant="tonal"
            rounded="lg"
            class="my-3"
          >
            <div class="font-weight-bold text-body-1">
              AI Risk Classification: {{ liveRisk.level }} Risk
            </div>
            <ul class="pl-4 mt-1 text-body-2">
              <li v-for="(reason, idx) in liveRisk.reasons" :key="idx">
                {{ reason }}
              </li>
            </ul>
          </v-alert>

          <v-textarea
            v-model="vitalsForm.notes"
            label="BHW Clinical Notes / Referral Remarks"
            rows="2"
            variant="outlined"
            density="comfortable"
            rounded="lg"
          />

          <div class="d-flex justify-end ga-2 mt-3">
            <v-btn variant="text" rounded="pill" size="large" class="text-none" @click="checkupDialog = false">
              Cancel
            </v-btn>
            <v-btn
              type="submit"
              color="pink-darken-1"
              rounded="pill"
              size="large"
              class="text-none font-weight-bold px-6"
            >
              Save Checkup
            </v-btn>
          </div>
        </v-form>
      </v-card>
    </v-dialog>

    <!-- Infant Immunization Dialog -->
    <v-dialog v-model="vaccineDialog" max-width="520">
      <v-card v-if="selectedPatient" rounded="xl" class="overflow-hidden">
        <div class="bg-light-blue-darken-2 text-white pa-5">
          <div class="text-caption text-light-blue-lighten-4 font-weight-bold text-uppercase">
            DOH Expanded Program on Immunization
          </div>
          <div class="text-h6 font-weight-bold mt-1">
            {{ selectedPatient.full_name }}
          </div>
          <div class="text-caption text-light-blue-lighten-4">
            {{ selectedPatient.purok }}, Brgy. Pangabugan
          </div>
        </div>

        <v-form class="pa-5 pa-sm-6" @submit.prevent="saveImmunization">
          <v-select
            v-model="vaccineForm.vaccine_name"
            :items="dohVaccines"
            label="DOH EPI Vaccine"
            prepend-inner-icon="mdi-needle"
            variant="outlined"
            density="comfortable"
            rounded="lg"
            required
          />

          <v-row dense>
            <v-col cols="4">
              <v-text-field
                v-model.number="vaccineForm.dose_number"
                label="Dose #"
                type="number"
                min="1"
                variant="outlined"
                density="comfortable"
                rounded="lg"
                required
              />
            </v-col>
            <v-col cols="8">
              <v-text-field
                v-model="vaccineForm.date_administered"
                label="Date Administered"
                type="date"
                variant="outlined"
                density="comfortable"
                rounded="lg"
                required
              />
            </v-col>
          </v-row>

          <v-text-field
            v-model="vaccineForm.next_due_date"
            label="Next Follow-Up Due Date (Optional)"
            type="date"
            variant="outlined"
            density="comfortable"
            rounded="lg"
            class="mt-1"
          />

          <div class="d-flex justify-end ga-2 mt-4">
            <v-btn variant="text" rounded="pill" size="large" class="text-none" @click="vaccineDialog = false">
              Cancel
            </v-btn>
            <v-btn
              type="submit"
              color="light-blue-darken-2"
              rounded="pill"
              size="large"
              class="text-none font-weight-bold px-6"
            >
              Save Immunization
            </v-btn>
          </div>
        </v-form>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { db, type Patient } from '@/db/dexie'
import { saveOfflineRecord, pullFromCloud, SYNC_COMPLETE_EVENT } from '@/services/syncService'
import { assessMaternalRisk } from '@/services/riskAssessmentService'

const BARANGAY_NAME = 'Pangabugan'

const dohVaccines = [
  'BCG',
  'Hepatitis B',
  'Pentavalent (DPT-HepB-Hib)',
  'OPV (Oral Polio)',
  'IPV (Inactivated Polio)',
  'PCV (Pneumococcal)',
  'MMR (Measles-Mumps-Rubella)'
]

const showRegForm = ref(false)
const searchQuery = ref('')
const typeFilter = ref('ALL')
const riskFilter = ref('ALL')

const patients = ref<Patient[]>([])
const latestRiskByPatient = ref<Record<string, 'Low' | 'Mid' | 'High'>>({})
const immunizationSummaryByPatient = ref<Record<string, string>>({})

const pregnantCount = computed(() => patients.value.filter((p) => p.patient_type === 'PREGNANT').length)
const infantCount = computed(() => patients.value.filter((p) => p.patient_type === 'INFANT').length)
const highRiskCount = computed(() =>
  patients.value.filter((p) => p.patient_type === 'PREGNANT' && latestRiskByPatient.value[p.id] === 'High').length
)

const filteredPatients = computed(() => {
  return patients.value.filter((p) => {
    const q = (searchQuery.value || '').toLowerCase()
    const matchesSearch =
      !q ||
      p.full_name.toLowerCase().includes(q) ||
      p.purok.toLowerCase().includes(q)

    const matchesType = typeFilter.value === 'ALL' || p.patient_type === typeFilter.value
    const matchesRisk =
      riskFilter.value === 'ALL' || latestRiskByPatient.value[p.id] === riskFilter.value

    return matchesSearch && matchesType && matchesRisk
  })
})

function resetFilters() {
  searchQuery.value = ''
  typeFilter.value = 'ALL'
  riskFilter.value = 'ALL'
}

const form = ref({
  full_name: '',
  patient_type: 'PREGNANT' as 'PREGNANT' | 'INFANT',
  birth_date: '',
  purok: '',
  barangay: BARANGAY_NAME,
  contact_number: ''
})

// Checkup Modal State
const checkupDialog = ref(false)
const selectedPatient = ref<Patient | null>(null)
const vitalsForm = ref({
  age: undefined as number | undefined,
  gestational_weeks: undefined as number | undefined,
  systolic_bp: undefined as number | undefined,
  diastolic_bp: undefined as number | undefined,
  blood_glucose: undefined as number | undefined,
  body_temp: undefined as number | undefined,
  heart_rate: undefined as number | undefined,
  notes: ''
})

// Immunization Modal State
const vaccineDialog = ref(false)
const vaccineForm = ref({
  vaccine_name: 'BCG',
  dose_number: 1,
  date_administered: new Date().toISOString().split('T')[0],
  next_due_date: ''
})

const liveRisk = computed(() => assessMaternalRisk(vitalsForm.value))

function riskColor(level?: 'Low' | 'Mid' | 'High') {
  if (level === 'High') return 'error'
  if (level === 'Mid') return 'warning'
  return 'success'
}

function riskChipFilterColor(r: string) {
  if (r === 'High') return 'error'
  if (r === 'Mid') return 'warning'
  if (r === 'Low') return 'success'
  return 'teal-darken-2'
}

function riskIcon(level?: 'Low' | 'Mid' | 'High') {
  if (level === 'High') return 'mdi-alert-octagon'
  if (level === 'Mid') return 'mdi-alert-circle'
  return 'mdi-check-circle'
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

function calculateAge(birthDate: string): number | undefined {
  if (!birthDate) return undefined
  const diff = Date.now() - new Date(birthDate).getTime()
  return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25)))
}

function formatAgeLabel(birthDate: string, type: 'PREGNANT' | 'INFANT') {
  if (!birthDate) return 'No DOB'
  const years = calculateAge(birthDate) ?? 0
  if (type === 'INFANT' && years < 2) {
    const months = Math.max(0, Math.floor((Date.now() - new Date(birthDate).getTime()) / (1000 * 60 * 60 * 24 * 30.4375)))
    return months === 1 ? '1 mo old' : `${months} mos old`
  }
  return `${years} yrs old`
}

function openCheckupDialog(patient: Patient) {
  selectedPatient.value = patient
  vitalsForm.value = {
    age: calculateAge(patient.birth_date),
    gestational_weeks: undefined,
    systolic_bp: undefined,
    diastolic_bp: undefined,
    blood_glucose: undefined,
    body_temp: undefined,
    heart_rate: undefined,
    notes: ''
  }
  checkupDialog.value = true
}

function openVaccineDialog(patient: Patient) {
  selectedPatient.value = patient
  vaccineForm.value = {
    vaccine_name: 'BCG',
    dose_number: 1,
    date_administered: new Date().toISOString().split('T')[0],
    next_due_date: ''
  }
  vaccineDialog.value = true
}

async function loadAllData() {
  patients.value = await db.patients.toArray()

  const visits = await db.prenatal_visits.orderBy('visit_date').toArray()
  const riskMap: Record<string, 'Low' | 'Mid' | 'High'> = {}
  for (const v of visits) {
    if (v.ai_risk_level) {
      riskMap[v.patient_id] = v.ai_risk_level
    }
  }
  latestRiskByPatient.value = riskMap

  const shots = await db.immunizations.toArray()
  const vaxMap: Record<string, string> = {}
  for (const s of shots) {
    vaxMap[s.patient_id] = `${s.vaccine_name} (Dose ${s.dose_number})`
  }
  immunizationSummaryByPatient.value = vaxMap
}

async function registerPatient() {
  if (!form.value.full_name || !form.value.birth_date) return

  const normalizedName = form.value.full_name.trim().toLowerCase()
  const duplicate = patients.value.find(
    (p) =>
      p.full_name.trim().toLowerCase() === normalizedName &&
      p.birth_date === form.value.birth_date
  )

  if (duplicate) {
    const proceed = window.confirm(
      `A patient named "${duplicate.full_name}" (Birth Date: ${duplicate.birth_date}) is already registered in Purok ${duplicate.purok || 'N/A'}. Register anyway?`
    )
    if (!proceed) return
  }

  await saveOfflineRecord('patients', {
    id: crypto.randomUUID(),
    full_name: form.value.full_name.trim(),
    patient_type: form.value.patient_type,
    birth_date: form.value.birth_date,
    purok: form.value.purok.trim(),
    barangay: BARANGAY_NAME,
    contact_number: form.value.contact_number?.trim() || undefined,
    updated_at: new Date().toISOString()
  })

  form.value.full_name = ''
  form.value.birth_date = ''
  form.value.purok = ''
  form.value.contact_number = ''
  showRegForm.value = false

  await loadAllData()
}

async function saveCheckup() {
  if (!selectedPatient.value) return

  await saveOfflineRecord('prenatal_visits', {
    id: crypto.randomUUID(),
    patient_id: selectedPatient.value.id,
    visit_date: new Date().toISOString().split('T')[0],
    age: vitalsForm.value.age,
    gestational_weeks: vitalsForm.value.gestational_weeks,
    systolic_bp: vitalsForm.value.systolic_bp,
    diastolic_bp: vitalsForm.value.diastolic_bp,
    blood_glucose: vitalsForm.value.blood_glucose,
    body_temp: vitalsForm.value.body_temp,
    heart_rate: vitalsForm.value.heart_rate,
    ai_risk_level: liveRisk.value.level,
    notes: vitalsForm.value.notes || undefined,
    updated_at: new Date().toISOString()
  })

  checkupDialog.value = false
  await loadAllData()
}

async function saveImmunization() {
  if (!selectedPatient.value) return

  await saveOfflineRecord('immunizations', {
    id: crypto.randomUUID(),
    patient_id: selectedPatient.value.id,
    vaccine_name: vaccineForm.value.vaccine_name,
    dose_number: vaccineForm.value.dose_number,
    date_administered: vaccineForm.value.date_administered,
    next_due_date: vaccineForm.value.next_due_date || undefined,
    updated_at: new Date().toISOString()
  })

  vaccineDialog.value = false
  await loadAllData()
}

const handleSyncComplete = () => {
  void loadAllData()
}

onMounted(async () => {
  window.addEventListener(SYNC_COMPLETE_EVENT, handleSyncComplete)
  await loadAllData()
  await pullFromCloud()
  await loadAllData()
})

onUnmounted(() => {
  window.removeEventListener(SYNC_COMPLETE_EVENT, handleSyncComplete)
})
</script>

<style scoped>
.hero-banner {
  background: linear-gradient(135deg, #005a4f 0%, #00796b 48%, #0277bd 100%);
  border: 1px solid rgba(128, 203, 196, 0.28);
}

.border-t-subtle {
  border-top: 1px solid rgba(255, 255, 255, 0.16);
}

.stat-pill {
  background: rgba(255, 255, 255, 0.12);
  backdrop-filter: blur(4px);
}

.form-card {
  border: 1px solid rgba(0, 121, 107, 0.25);
}

.patient-card {
  background: linear-gradient(180deg, #162d31 0%, #122427 100%);
  border: 1px solid rgba(255, 255, 255, 0.08);
  transition: transform 0.16s ease, box-shadow 0.16s ease, border-color 0.16s ease;
}

.patient-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.07) !important;
}

.accent-pregnant {
  border-left: 5px solid #d81b60;
}

.accent-infant {
  border-left: 5px solid #0288d1;
}

.hover-underline:hover {
  text-decoration: underline !important;
}

.cursor-pointer {
  cursor: pointer;
}
</style>

