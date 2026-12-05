<template>
  <v-container class="py-5 px-4" style="max-width: 900px">
    <v-alert
      v-if="auth.syncingInitial"
      type="info"
      variant="tonal"
      rounded="xl"
      class="mb-4"
    >
      <div class="d-flex align-center ga-3">
        <v-progress-circular indeterminate size="20" width="2" color="teal-accent-2" />
        <span>Syncing Barangay Pangabugan patient records from cloud...</span>
      </div>
    </v-alert>
    <!-- Hero Station Header & Quick Caseload Strip -->
    <v-card class="hero-banner mb-5 pa-5 pa-sm-6 text-white" rounded="xl" elevation="2">
      <div class="d-flex flex-wrap justify-space-between align-center ga-3">
        <div>
          <div class="d-flex align-center ga-2 mb-1">
            <v-chip size="x-small" color="white" variant="flat" class="text-teal-darken-3 font-weight-bold">
              BHS FIELD DIRECTORY
            </v-chip>
            <span class="text-body-2 text-teal-lighten-4">Barangay Pangabugan</span>
          </div>
          <h1 class="text-h5 text-sm-h4 font-weight-bold">
            Maternal &amp; Child Registry
          </h1>
          <p class="text-body-2 text-teal-lighten-4 mt-1 mb-0">
            Organized maternal triage roster and DOH EPI infant immunization directory.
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

      <v-row dense class="mt-4 pt-3 border-t-subtle">
        <v-col cols="6" sm="3">
          <div class="stat-pill pa-3 rounded-lg">
            <div class="text-h6 font-weight-bold">{{ patients.length }}</div>
            <div class="text-caption text-teal-lighten-4">Total Enrolled</div>
          </div>
        </v-col>
        <v-col cols="6" sm="3">
          <div class="stat-pill pa-3 rounded-lg">
            <div class="text-h6 font-weight-bold">{{ pregnantCount }}</div>
            <div class="text-caption text-teal-lighten-4">Pregnant Mothers</div>
          </div>
        </v-col>
        <v-col cols="6" sm="3">
          <div class="stat-pill pa-3 rounded-lg">
            <div class="text-h6 font-weight-bold">{{ infantCount }}</div>
            <div class="text-caption text-teal-lighten-4">Infants Tracked</div>
          </div>
        </v-col>
        <v-col cols="6" sm="3">
          <div class="stat-pill pa-3 rounded-lg">
            <div class="text-h6 font-weight-bold text-amber-accent-2">{{ highRiskCount }}</div>
            <div class="text-caption text-teal-lighten-4">High-Risk Flagged</div>
          </div>
        </v-col>
      </v-row>
    </v-card>

    <!-- Collapsible Patient Registration Card -->
    <v-expand-transition>
      <v-card v-if="showRegForm" class="surface-card pa-5 pa-sm-6 mb-6" rounded="xl" elevation="2">
        <div class="d-flex align-center ga-3 mb-4">
          <v-avatar color="teal-lighten-4" size="40">
            <v-icon color="teal-darken-3">mdi-account-heart-outline</v-icon>
          </v-avatar>
          <div>
            <div class="text-subtitle-1 font-weight-bold text-white">Enroll New Patient</div>
            <div class="text-body-2 text-teal-lighten-3">Saved locally first and auto-synced when online</div>
          </div>
        </div>

        <v-form @submit.prevent="registerPatient(false)">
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
              color="teal-accent-3"
              size="large"
              rounded="pill"
              class="text-teal-darken-4 font-weight-bold text-none px-6"
              prepend-icon="mdi-content-save-check-outline"
            >
              Save Patient Record
            </v-btn>
          </div>
        </v-form>
      </v-card>
    </v-expand-transition>

    <!-- Search, Category Tabs & Organization Controls -->
    <v-card class="surface-card pa-4 mb-5" rounded="xl" elevation="1">
      <v-row dense align="center" class="mb-3">
        <v-col cols="12" sm="8">
          <v-text-field
            v-model="searchQuery"
            placeholder="Search patient name or Purok..."
            density="comfortable"
            variant="outlined"
            rounded="pill"
            prepend-inner-icon="mdi-magnify"
            clearable
            hide-details
          />
        </v-col>
        <v-col cols="12" sm="4">
          <v-select
            v-model="purokFilter"
            :items="purokOptions"
            label="Filter Purok"
            prepend-inner-icon="mdi-map-marker-radius-outline"
            density="comfortable"
            variant="outlined"
            rounded="pill"
            hide-details
          />
        </v-col>
      </v-row>

      <div class="d-flex flex-wrap align-center justify-space-between ga-2">
        <!-- Category Switcher -->
        <div class="d-flex flex-wrap ga-2">
          <v-chip
            :color="typeFilter === 'ALL' ? 'teal-accent-3' : 'teal-lighten-4'"
            :variant="typeFilter === 'ALL' ? 'flat' : 'tonal'"
            class="font-weight-bold cursor-pointer"
            prepend-icon="mdi-view-agenda-outline"
            @click="typeFilter = 'ALL'"
          >
            Split View ({{ filteredPatients.length }})
          </v-chip>
          <v-chip
            :color="typeFilter === 'PREGNANT' ? 'pink-accent-2' : 'pink-lighten-4'"
            :variant="typeFilter === 'PREGNANT' ? 'flat' : 'tonal'"
            prepend-icon="mdi-human-pregnant"
            class="font-weight-bold cursor-pointer"
            @click="typeFilter = 'PREGNANT'"
          >
            Pregnant Only ({{ pregnantFiltered.length }})
          </v-chip>
          <v-chip
            :color="typeFilter === 'INFANT' ? 'light-blue-accent-2' : 'light-blue-lighten-4'"
            :variant="typeFilter === 'INFANT' ? 'flat' : 'tonal'"
            prepend-icon="mdi-baby-face-outline"
            class="font-weight-bold cursor-pointer"
            @click="typeFilter = 'INFANT'"
          >
            Infants Only ({{ infantFiltered.length }})
          </v-chip>
        </div>

        <!-- Risk & Purok Group Toggle -->
        <div class="d-flex align-center ga-2 flex-wrap">
          <v-chip
            :color="groupByPurok ? 'amber-accent-2' : 'teal-lighten-3'"
            :variant="groupByPurok ? 'flat' : 'outlined'"
            size="small"
            prepend-icon="mdi-folder-home-outline"
            class="cursor-pointer font-weight-bold"
            @click="groupByPurok = !groupByPurok"
          >
            {{ groupByPurok ? 'Grouped by Purok' : 'Group by Purok' }}
          </v-chip>

          <v-btn
            v-if="hasActiveFilters"
            size="small"
            variant="text"
            color="teal-accent-3"
            class="text-none font-weight-bold px-2"
            @click="resetFilters"
          >
            Reset
          </v-btn>
        </div>
      </div>

      <!-- Maternal Risk Quick Sub-Filter (Visible when viewing Pregnant or Split) -->
      <div v-if="typeFilter !== 'INFANT'" class="d-flex align-center ga-1 flex-wrap mt-3 pt-2 border-t-card">
        <span class="text-caption font-weight-bold text-pink-lighten-3 mr-1 text-uppercase">
          Maternal Risk Filter:
        </span>
        <v-chip
          v-for="r in ['ALL', 'High', 'Mid', 'Low', 'Unscreened']"
          :key="r"
          size="x-small"
          :color="riskFilter === r ? riskChipFilterColor(r) : undefined"
          :variant="riskFilter === r ? 'flat' : 'outlined'"
          class="cursor-pointer font-weight-bold"
          @click="riskFilter = r"
        >
          {{ r === 'ALL' ? 'All Mothers' : r }}
        </v-chip>
      </div>
    </v-card>

    <!-- MODE A: GROUPED BY PUROK (House-to-House Field Visit Mode) -->
    <template v-if="groupByPurok && filteredPatients.length > 0">
      <div v-for="group in purokGroupedSections" :key="group.purok" class="mb-6">
        <div class="section-header purok-header d-flex justify-space-between align-center px-4 py-2 mb-3 rounded-xl">
          <div class="d-flex align-center ga-2">
            <v-icon color="amber-accent-2" size="20">mdi-map-marker-radius</v-icon>
            <span class="text-subtitle-1 font-weight-bold text-white">{{ group.purok }}</span>
          </div>
          <div class="d-flex ga-2">
            <v-chip size="x-small" color="pink-lighten-3" variant="tonal" class="font-weight-bold">
              {{ group.pregnantCount }} Pregnant
            </v-chip>
            <v-chip size="x-small" color="light-blue-lighten-3" variant="tonal" class="font-weight-bold">
              {{ group.infantCount }} Infants
            </v-chip>
          </div>
        </div>

        <v-card
          v-for="patient in group.items"
          :key="patient.id"
          class="patient-card pa-4 pa-sm-5 mb-3"
          :class="patient.patient_type === 'PREGNANT' ? 'accent-pregnant' : 'accent-infant'"
          rounded="xl"
          elevation="1"
        >
          <div class="d-flex justify-space-between align-start flex-wrap ga-3">
            <div class="d-flex align-center ga-3">
              <v-avatar
                :color="patient.patient_type === 'PREGNANT' ? 'pink-darken-3' : 'light-blue-darken-3'"
                size="48"
              >
                <span class="text-subtitle-1 font-weight-bold text-white">
                  {{ getInitials(patient.full_name) }}
                </span>
              </v-avatar>

              <div>
                <div class="d-flex align-center flex-wrap ga-2">
                  <router-link
                    :to="`/patients/${patient.id}`"
                    class="font-weight-bold text-h6 text-white text-decoration-none hover-underline"
                  >
                    {{ patient.full_name }}
                  </router-link>
                  <v-chip
                    size="small"
                    :color="patient.patient_type === 'PREGNANT' ? 'pink-lighten-3' : 'light-blue-lighten-3'"
                    variant="tonal"
                    class="font-weight-bold"
                  >
                    {{ patient.patient_type === 'PREGNANT' ? 'PREGNANT' : 'INFANT' }}
                  </v-chip>
                </div>

                <div class="text-body-2 text-teal-lighten-4 mt-1 d-flex flex-wrap align-center ga-3">
                  <span class="d-inline-flex align-center ga-1">
                    <v-icon size="16" color="teal-accent-2">mdi-cake-variant-outline</v-icon>
                    {{ formatAgeLabel(patient.birth_date, patient.patient_type) }}
                  </span>
                  <span v-if="patient.contact_number" class="d-inline-flex align-center ga-1">
                    <v-icon size="16" color="teal-accent-2">mdi-phone-outline</v-icon>
                    {{ patient.contact_number }}
                  </span>
                </div>
              </div>
            </div>

            <div class="d-flex align-center ga-2">
              <v-chip
                :color="patient.synced === 1 ? 'success' : 'warning'"
                size="small"
                variant="tonal"
                class="font-weight-bold"
              >
                {{ patient.synced === 1 ? 'Synced' : 'Pending' }}
              </v-chip>
              <v-btn
                :to="`/patients/${patient.id}`"
                size="small"
                variant="outlined"
                color="teal-lighten-3"
                rounded="pill"
                class="text-none font-weight-bold"
                prepend-icon="mdi-history"
              >
                Chart
              </v-btn>
            </div>
          </div>

          <div class="mt-3 pt-3 border-t-card d-flex justify-space-between align-center flex-wrap ga-2">
            <template v-if="patient.patient_type === 'PREGNANT'">
              <div class="d-flex align-center ga-2">
                <span class="text-body-2 text-teal-lighten-3">Triage:</span>
                <v-chip
                  v-if="latestRiskByPatient[patient.id]"
                  :color="riskColor(latestRiskByPatient[patient.id])"
                  size="small"
                  variant="flat"
                  :prepend-icon="riskIcon(latestRiskByPatient[patient.id])"
                  class="font-weight-bold"
                >
                  {{ latestRiskByPatient[patient.id] }} Risk
                </v-chip>
                <v-chip v-else size="small" variant="tonal" color="grey-lighten-1">Unscreened</v-chip>
              </div>
              <v-btn
                color="pink-accent-2"
                variant="flat"
                size="small"
                rounded="pill"
                class="text-none font-weight-bold px-4"
                prepend-icon="mdi-stethoscope"
                @click="openCheckupDialog(patient)"
              >
                Log Checkup
              </v-btn>
            </template>

            <template v-else>
              <div class="d-flex align-center ga-2">
                <span class="text-body-2 text-teal-lighten-3">EPI:</span>
                <v-chip
                  v-if="immunizationSummaryByPatient[patient.id]"
                  color="light-blue-lighten-3"
                  size="small"
                  variant="tonal"
                  class="font-weight-bold"
                >
                  {{ immunizationSummaryByPatient[patient.id] }}
                </v-chip>
                <v-chip v-else size="small" variant="tonal" color="grey-lighten-1">No doses yet</v-chip>
              </div>
              <v-btn
                color="light-blue-accent-2"
                variant="flat"
                size="small"
                rounded="pill"
                class="text-light-blue-darken-4 font-weight-bold text-none px-4"
                prepend-icon="mdi-needle"
                @click="openVaccineDialog(patient)"
              >
                Record Vaccine
              </v-btn>
            </template>
          </div>
        </v-card>
      </div>
    </template>

    <!-- MODE B: SEPARATED MATERNAL & INFANT SECTIONS (Default Organized View) -->
    <template v-else-if="filteredPatients.length > 0">
      <!-- SECTION 1: PREGNANT MOTHERS -->
      <section v-if="typeFilter !== 'INFANT' && pregnantFiltered.length > 0" class="mb-7">
        <div class="section-header pregnant-header d-flex justify-space-between align-center px-4 py-2 mb-3 rounded-xl">
          <div class="d-flex align-center ga-2">
            <v-icon color="pink-accent-2" size="22">mdi-human-pregnant</v-icon>
            <h2 class="text-subtitle-1 font-weight-bold text-white text-uppercase">
              Pregnant Mothers ({{ pregnantFiltered.length }})
            </h2>
          </div>
          <span class="text-caption text-pink-lighten-4 font-weight-medium">
            Sorted by Triage Priority
          </span>
        </div>

        <v-card
          v-for="patient in pregnantFiltered"
          :key="patient.id"
          class="patient-card accent-pregnant pa-4 pa-sm-5 mb-3"
          rounded="xl"
          elevation="1"
        >
          <div class="d-flex justify-space-between align-start flex-wrap ga-3">
            <div class="d-flex align-center ga-3">
              <v-avatar color="pink-darken-3" size="48">
                <span class="text-subtitle-1 font-weight-bold text-white">
                  {{ getInitials(patient.full_name) }}
                </span>
              </v-avatar>

              <div>
                <div class="d-flex align-center flex-wrap ga-2">
                  <router-link
                    :to="`/patients/${patient.id}`"
                    class="font-weight-bold text-h6 text-white text-decoration-none hover-underline"
                  >
                    {{ patient.full_name }}
                  </router-link>
                  <v-chip
                    v-if="latestRiskByPatient[patient.id] === 'High'"
                    size="x-small"
                    color="error"
                    variant="flat"
                    class="font-weight-bold"
                  >
                    URGENT REFERRAL
                  </v-chip>
                </div>

                <div class="text-body-2 text-teal-lighten-4 mt-1 d-flex flex-wrap align-center ga-3">
                  <span class="d-inline-flex align-center ga-1">
                    <v-icon size="16" color="pink-accent-2">mdi-map-marker</v-icon>
                    {{ patient.purok || 'No Purok' }}, Pangabugan
                  </span>
                  <span class="d-inline-flex align-center ga-1">
                    <v-icon size="16" color="pink-accent-2">mdi-cake-variant-outline</v-icon>
                    {{ formatAgeLabel(patient.birth_date, 'PREGNANT') }}
                  </span>
                </div>
              </div>
            </div>

            <div class="d-flex align-center ga-2">
              <v-chip
                :color="patient.synced === 1 ? 'success' : 'warning'"
                size="small"
                variant="tonal"
                :prepend-icon="patient.synced === 1 ? 'mdi-cloud-check-outline' : 'mdi-cloud-upload-outline'"
                class="font-weight-bold"
              >
                {{ patient.synced === 1 ? 'Synced' : 'Pending' }}
              </v-chip>
              <v-btn
                :to="`/patients/${patient.id}`"
                size="small"
                variant="outlined"
                color="pink-lighten-3"
                rounded="pill"
                class="text-none font-weight-bold"
                prepend-icon="mdi-history"
              >
                Chart
              </v-btn>
            </div>
          </div>

          <div class="mt-4 pt-3 border-t-card d-flex justify-space-between align-center flex-wrap ga-2">
            <div class="d-flex align-center ga-2">
              <span class="text-body-2 font-weight-medium text-teal-lighten-3">Latest Triage:</span>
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
              <v-chip v-else size="small" variant="tonal" color="grey-lighten-1">
                Awaiting first checkup
              </v-chip>
            </div>

            <v-btn
              color="pink-accent-2"
              variant="flat"
              rounded="pill"
              class="text-none font-weight-bold px-5"
              prepend-icon="mdi-stethoscope"
              @click="openCheckupDialog(patient)"
            >
              Log Prenatal Checkup
            </v-btn>
          </div>
        </v-card>
      </section>

      <!-- SECTION 2: INFANTS & CHILDREN -->
      <section v-if="typeFilter !== 'PREGNANT' && infantFiltered.length > 0">
        <div class="section-header infant-header d-flex justify-space-between align-center px-4 py-2 mb-3 rounded-xl">
          <div class="d-flex align-center ga-2">
            <v-icon color="light-blue-accent-2" size="22">mdi-baby-face-outline</v-icon>
            <h2 class="text-subtitle-1 font-weight-bold text-white text-uppercase">
              Infants &amp; Children ({{ infantFiltered.length }})
            </h2>
          </div>
          <span class="text-caption text-light-blue-lighten-4 font-weight-medium">
            DOH EPI Immunization Roster
          </span>
        </div>

        <v-card
          v-for="patient in infantFiltered"
          :key="patient.id"
          class="patient-card accent-infant pa-4 pa-sm-5 mb-3"
          rounded="xl"
          elevation="1"
        >
          <div class="d-flex justify-space-between align-start flex-wrap ga-3">
            <div class="d-flex align-center ga-3">
              <v-avatar color="light-blue-darken-3" size="48">
                <span class="text-subtitle-1 font-weight-bold text-white">
                  {{ getInitials(patient.full_name) }}
                </span>
              </v-avatar>

              <div>
                <div class="d-flex align-center flex-wrap ga-2">
                  <router-link
                    :to="`/patients/${patient.id}`"
                    class="font-weight-bold text-h6 text-white text-decoration-none hover-underline"
                  >
                    {{ patient.full_name }}
                  </router-link>
                  <v-chip
                    v-if="hasOverdueVaccineByPatient[patient.id]"
                    size="x-small"
                    color="error"
                    variant="flat"
                    class="font-weight-bold"
                  >
                    DOSE OVERDUE
                  </v-chip>
                </div>

                <div class="text-body-2 text-teal-lighten-4 mt-1 d-flex flex-wrap align-center ga-3">
                  <span class="d-inline-flex align-center ga-1">
                    <v-icon size="16" color="light-blue-accent-2">mdi-map-marker</v-icon>
                    {{ patient.purok || 'No Purok' }}, Pangabugan
                  </span>
                  <span class="d-inline-flex align-center ga-1">
                    <v-icon size="16" color="light-blue-accent-2">mdi-cake-variant-outline</v-icon>
                    {{ formatAgeLabel(patient.birth_date, 'INFANT') }}
                  </span>
                </div>
              </div>
            </div>

            <div class="d-flex align-center ga-2">
              <v-chip
                :color="patient.synced === 1 ? 'success' : 'warning'"
                size="small"
                variant="tonal"
                :prepend-icon="patient.synced === 1 ? 'mdi-cloud-check-outline' : 'mdi-cloud-upload-outline'"
                class="font-weight-bold"
              >
                {{ patient.synced === 1 ? 'Synced' : 'Pending' }}
              </v-chip>
              <v-btn
                :to="`/patients/${patient.id}`"
                size="small"
                variant="outlined"
                color="light-blue-lighten-3"
                rounded="pill"
                class="text-none font-weight-bold"
                prepend-icon="mdi-history"
              >
                Chart
              </v-btn>
            </div>
          </div>

          <div class="mt-4 pt-3 border-t-card d-flex justify-space-between align-center flex-wrap ga-2">
            <div class="d-flex align-center ga-2">
              <span class="text-body-2 font-weight-medium text-teal-lighten-3">Last Vaccine:</span>
              <v-chip
                v-if="immunizationSummaryByPatient[patient.id]"
                color="light-blue-lighten-3"
                size="small"
                variant="tonal"
                prepend-icon="mdi-shield-check-outline"
                class="font-weight-bold"
              >
                {{ immunizationSummaryByPatient[patient.id] }}
              </v-chip>
              <v-chip v-else size="small" variant="tonal" color="grey-lighten-1">
                No doses logged yet
              </v-chip>
            </div>

            <v-btn
              color="light-blue-accent-2"
              variant="flat"
              rounded="pill"
              class="text-light-blue-darken-4 font-weight-bold text-none px-5"
              prepend-icon="mdi-needle"
              @click="openVaccineDialog(patient)"
            >
              Record Vaccine
            </v-btn>
          </div>
        </v-card>
      </section>
    </template>

    <!-- Empty State -->
    <v-card v-else class="surface-card pa-10 text-center" rounded="xl" variant="outlined">
      <v-avatar color="teal-darken-3" size="64" class="mb-3">
        <v-icon color="teal-accent-2" size="34">mdi-account-search-outline</v-icon>
      </v-avatar>
      <div class="text-h6 font-weight-bold text-white">No matching patient records</div>
      <p class="text-body-2 text-teal-lighten-3 mt-1 mb-4">
        Try clearing your search or Purok filter, or enroll a new maternal/infant patient above.
      </p>
      <v-btn color="teal-accent-3" variant="tonal" rounded="pill" class="text-none font-weight-bold" @click="resetFilters">
        Show All Patients
      </v-btn>
    </v-card>

    <!-- Prenatal Checkup & AI Risk Assessment Dialog -->
    <v-dialog v-model="checkupDialog" max-width="580">
      <v-card v-if="selectedPatient" rounded="xl" class="surface-card overflow-hidden">
        <div class="bg-pink-darken-2 text-white pa-5">
          <div class="text-caption text-pink-lighten-4 font-weight-bold text-uppercase">
            Prenatal Vitals &amp; AI Risk Triage
          </div>
          <div class="text-h6 font-weight-bold mt-1">
            {{ selectedPatient.full_name }}
          </div>
          <div class="text-body-2 text-pink-lighten-4">
            {{ selectedPatient.purok || 'No Purok' }}, Brgy. Pangabugan
          </div>
        </div>

        <v-form class="pa-5 pa-sm-6" @submit.prevent="saveCheckup">
          <v-alert v-if="checkupError" type="error" variant="tonal" density="compact" rounded="lg" class="mb-3">
            {{ checkupError }}
          </v-alert>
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
                label="Temp (&deg;C)"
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
              color="pink-accent-2"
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
      <v-card v-if="selectedPatient" rounded="xl" class="surface-card overflow-hidden">
        <div class="bg-light-blue-darken-3 text-white pa-5">
          <div class="text-caption text-light-blue-lighten-4 font-weight-bold text-uppercase">
            DOH Expanded Program on Immunization
          </div>
          <div class="text-h6 font-weight-bold mt-1">
            {{ selectedPatient.full_name }}
          </div>
          <div class="text-body-2 text-light-blue-lighten-4">
            {{ selectedPatient.purok || 'No Purok' }}, Brgy. Pangabugan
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
              color="light-blue-accent-2"
              rounded="pill"
              size="large"
              class="text-light-blue-darken-4 font-weight-bold text-none px-6"
            >
              Save Immunization
            </v-btn>
          </div>
        </v-form>
      </v-card>
    </v-dialog>
      <!-- Duplicate Patient Confirmation Dialog -->
    <v-dialog v-model="duplicateDialog" max-width="460">
      <v-card v-if="duplicateMatch" rounded="xl" class="surface-card overflow-hidden">
        <div class="bg-amber-darken-3 text-white pa-4 d-flex align-center ga-2">
          <v-icon>mdi-account-alert-outline</v-icon>
          <span class="text-subtitle-1 font-weight-bold">Possible Duplicate Patient</span>
        </div>
        <div class="pa-5">
          <p class="text-body-2 text-white mb-3">
            <strong>{{ duplicateMatch.full_name }}</strong> (DOB: {{ duplicateMatch.birth_date }}) is already registered in
            <strong>{{ duplicateMatch.purok || 'No Purok' }}</strong>.
          </p>
          <div class="d-flex justify-end flex-wrap ga-2">
            <v-btn variant="text" rounded="pill" class="text-none" @click="duplicateDialog = false">
              Cancel
            </v-btn>
            <v-btn
              :to="`/patients/${duplicateMatch.id}`"
              color="teal-accent-3"
              variant="tonal"
              rounded="pill"
              class="text-none font-weight-bold"
              @click="duplicateDialog = false"
            >
              Open Existing Chart
            </v-btn>
            <v-btn
              color="amber-accent-2"
              variant="flat"
              rounded="pill"
              class="text-grey-darken-4 font-weight-bold text-none"
              @click="registerPatient(true)"
            >
              Register Anyway
            </v-btn>
          </div>
        </div>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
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
const auth = useAuthStore()
const searchQuery = ref('')
const typeFilter = ref<'ALL' | 'PREGNANT' | 'INFANT'>('ALL')
const purokFilter = ref('All Puroks')
const riskFilter = ref('ALL')
const groupByPurok = ref(false)

const patients = ref<Patient[]>([])
const latestRiskByPatient = ref<Record<string, 'Low' | 'Mid' | 'High'>>({})
const immunizationSummaryByPatient = ref<Record<string, string>>({})
const hasOverdueVaccineByPatient = ref<Record<string, boolean>>({})

const pregnantCount = computed(() => patients.value.filter((p) => p.patient_type === 'PREGNANT').length)
const infantCount = computed(() => patients.value.filter((p) => p.patient_type === 'INFANT').length)
const highRiskCount = computed(() =>
  patients.value.filter((p) => p.patient_type === 'PREGNANT' && latestRiskByPatient.value[p.id] === 'High').length
)

const purokOptions = computed(() => {
  const unique = new Set(patients.value.map((p) => p.purok?.trim()).filter(Boolean))
  return ['All Puroks', ...Array.from(unique).sort()]
})

const hasActiveFilters = computed(
  () =>
    Boolean(searchQuery.value) ||
    typeFilter.value !== 'ALL' ||
    purokFilter.value !== 'All Puroks' ||
    riskFilter.value !== 'ALL'
)

const baseMatchingPatients = computed(() => {
  return patients.value.filter((p) => {
    const q = (searchQuery.value || '').toLowerCase()
    const matchesSearch =
      !q ||
      p.full_name.toLowerCase().includes(q) ||
      (p.purok || '').toLowerCase().includes(q)

    const matchesPurok =
      purokFilter.value === 'All Puroks' || (p.purok || '').trim() === purokFilter.value

    return matchesSearch && matchesPurok
  })
})

function riskPriorityWeight(patientId: string): number {
  const level = latestRiskByPatient.value[patientId]
  if (level === 'High') return 0
  if (level === 'Mid') return 1
  if (level === 'Low') return 2
  return 3
}

const pregnantFiltered = computed(() => {
  return baseMatchingPatients.value
    .filter((p) => {
      if (p.patient_type !== 'PREGNANT') return false
      const risk = latestRiskByPatient.value[p.id]
      if (riskFilter.value === 'ALL') return true
      if (riskFilter.value === 'Unscreened') return !risk
      return risk === riskFilter.value
    })
    .sort((a, b) => {
      const weightDiff = riskPriorityWeight(a.id) - riskPriorityWeight(b.id)
      if (weightDiff !== 0) return weightDiff
      return a.full_name.localeCompare(b.full_name)
    })
})

const infantFiltered = computed(() => {
  return baseMatchingPatients.value
    .filter((p) => p.patient_type === 'INFANT')
    .sort((a, b) => {
      const aOverdue = hasOverdueVaccineByPatient.value[a.id] ? 0 : 1
      const bOverdue = hasOverdueVaccineByPatient.value[b.id] ? 0 : 1
      if (aOverdue !== bOverdue) return aOverdue - bOverdue
      return a.full_name.localeCompare(b.full_name)
    })
})

const filteredPatients = computed(() => {
  if (typeFilter.value === 'PREGNANT') return pregnantFiltered.value
  if (typeFilter.value === 'INFANT') return infantFiltered.value
  return [...pregnantFiltered.value, ...infantFiltered.value]
})

const purokGroupedSections = computed(() => {
  const groups: Record<string, Patient[]> = {}
  for (const p of filteredPatients.value) {
    const key = p.purok?.trim() || 'Unassigned Purok'
    if (!groups[key]) groups[key] = []
    groups[key].push(p)
  }

  return Object.entries(groups)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([purok, items]) => ({
      purok,
      items,
      pregnantCount: items.filter((i) => i.patient_type === 'PREGNANT').length,
      infantCount: items.filter((i) => i.patient_type === 'INFANT').length
    }))
})

function resetFilters() {
  searchQuery.value = ''
  typeFilter.value = 'ALL'
  purokFilter.value = 'All Puroks'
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

const duplicateDialog = ref(false)
const duplicateMatch = ref<Patient | null>(null)
const checkupError = ref('')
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
  if (r === 'Unscreened') return 'grey-lighten-1'
  return 'pink-accent-2'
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
  checkupError.value = ''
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
  const overdueMap: Record<string, boolean> = {}
  const today = new Date().toISOString().split('T')[0]

  for (const s of shots) {
    vaxMap[s.patient_id] = `${s.vaccine_name} (Dose ${s.dose_number})`
    if (s.next_due_date && s.next_due_date < today) {
      overdueMap[s.patient_id] = true
    }
  }
  immunizationSummaryByPatient.value = vaxMap
  hasOverdueVaccineByPatient.value = overdueMap
}

async function registerPatient(forceCreate = false) {
  if (!form.value.full_name || !form.value.birth_date) return

  if (!forceCreate) {
    const normalizedName = form.value.full_name.trim().toLowerCase()
    const duplicate = patients.value.find(
      (p) =>
        p.full_name.trim().toLowerCase() === normalizedName &&
        p.birth_date === form.value.birth_date
    )

    if (duplicate) {
      duplicateMatch.value = duplicate
      duplicateDialog.value = true
      return
    }
  }

  duplicateDialog.value = false
  duplicateMatch.value = null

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
  checkupError.value = ''

  const v = vitalsForm.value
  const hasAnyVital =
    v.systolic_bp !== undefined ||
    v.diastolic_bp !== undefined ||
    v.blood_glucose !== undefined ||
    v.body_temp !== undefined ||
    v.heart_rate !== undefined

  if (!hasAnyVital) {
    checkupError.value = 'Enter at least one vital sign (such as Blood Pressure) before saving.'
    return
  }

  if ((v.systolic_bp && (v.systolic_bp < 50 || v.systolic_bp > 260)) ||
      (v.diastolic_bp && (v.diastolic_bp < 30 || v.diastolic_bp > 160))) {
    checkupError.value = 'Blood pressure values look out of clinical range (Systolic 50–260, Diastolic 30–160).'
    return
  }

  if (v.gestational_weeks !== undefined && (v.gestational_weeks < 1 || v.gestational_weeks > 45)) {
    checkupError.value = 'Gestational weeks must be between 1 and 45.'
    return
  }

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
  border-top: 1px solid rgba(255, 255, 255, 0.18);
}

.border-t-card {
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.stat-pill {
  background: rgba(255, 255, 255, 0.13);
}

.surface-card,
.patient-card {
  background: linear-gradient(180deg, #162e32 0%, #112427 100%) !important;
  color: #ffffff;
  border: 1px solid rgba(255, 255, 255, 0.1);
  transition: transform 0.16s ease, box-shadow 0.16s ease;
}

.patient-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.28) !important;
}

.section-header {
  border: 1px solid rgba(255, 255, 255, 0.12);
}

.pregnant-header {
  background: linear-gradient(90deg, rgba(216, 27, 96, 0.28) 0%, rgba(22, 46, 50, 0.85) 100%);
  border-left: 4px solid #f472b6;
}

.infant-header {
  background: linear-gradient(90deg, rgba(2, 136, 209, 0.28) 0%, rgba(22, 46, 50, 0.85) 100%);
  border-left: 4px solid #38bdf8;
}

.purok-header {
  background: linear-gradient(90deg, rgba(255, 167, 38, 0.24) 0%, rgba(22, 46, 50, 0.85) 100%);
  border-left: 4px solid #ffd54f;
}

.accent-pregnant {
  border-left: 5px solid #f472b6 !important;
}

.accent-infant {
  border-left: 5px solid #38bdf8 !important;
}

.hover-underline:hover {
  text-decoration: underline !important;
}

.cursor-pointer {
  cursor: pointer;
}
</style>



