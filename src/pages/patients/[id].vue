<template>
  <v-container class="py-5 px-4" style="max-width: 860px">
    <!-- Top Navigation Bar -->
    <div class="d-flex justify-space-between align-center mb-4">
      <v-btn
        to="/"
        variant="text"
        color="teal-accent-2"
        prepend-icon="mdi-arrow-left"
        rounded="pill"
        class="px-3 text-none font-weight-bold"
      >
        Back to Registry
      </v-btn>

      <v-btn
        to="/triage"
        variant="tonal"
        color="teal-accent-2"
        prepend-icon="mdi-chart-box-outline"
        rounded="pill"
        size="small"
        class="text-none font-weight-bold"
      >
        Triage &amp; Reports
      </v-btn>
    </div>

    <v-alert v-if="!patient" type="warning" variant="tonal" rounded="xl">
      Patient record not found locally.
    </v-alert>

    <template v-else>
      <!-- Patient Hero Profile Card -->
      <v-card
        class="mb-6 pa-5 pa-sm-6 text-white"
        :class="patient.patient_type === 'PREGNANT' ? 'hero-pregnant' : 'hero-infant'"
        rounded="xl"
        elevation="2"
      >
        <div class="d-flex justify-space-between align-start flex-wrap ga-3">
          <div class="d-flex align-center ga-4">
            <v-avatar color="white" size="60" class="elevation-1">
              <span
                :class="patient.patient_type === 'PREGNANT' ? 'text-pink-darken-2' : 'text-light-blue-darken-3'"
                class="text-h5 font-weight-bold"
              >
                {{ getInitials(patient.full_name) }}
              </span>
            </v-avatar>

            <div>
              <div class="d-flex align-center flex-wrap ga-2 mb-1">
                <v-chip
                  size="x-small"
                  color="white"
                  variant="flat"
                  :class="patient.patient_type === 'PREGNANT' ? 'text-pink-darken-2' : 'text-light-blue-darken-3'"
                  class="font-weight-bold"
                >
                  {{ patient.patient_type === 'PREGNANT' ? 'MATERNAL CHART' : 'INFANT EPI CHART' }}
                </v-chip>
                <v-chip
                  size="x-small"
                  :color="patient.synced === 1 ? 'green-accent-2' : 'amber-accent-2'"
                  variant="tonal"
                  :prepend-icon="patient.synced === 1 ? 'mdi-cloud-check' : 'mdi-cloud-upload'"
                  class="font-weight-bold"
                >
                  {{ patient.synced === 1 ? 'Synced to Cloud' : 'Pending Sync' }}
                </v-chip>
              </div>

              <h1 class="text-h5 text-sm-h4 font-weight-bold">
                {{ patient.full_name }}
              </h1>

              <div class="text-body-2 opacity-90 mt-1 d-flex flex-wrap align-center ga-3">
                <span class="d-inline-flex align-center ga-1">
                  <v-icon size="16">mdi-map-marker</v-icon>
                  {{ patient.purok || 'No Purok' }}, Brgy. Pangabugan
                </span>
                <span class="d-inline-flex align-center ga-1">
                  <v-icon size="16">mdi-cake-variant-outline</v-icon>
                  DOB: {{ patient.birth_date }} ({{ formatAgeLabel(patient.birth_date, patient.patient_type) }})
                </span>
                <span v-if="patient.contact_number" class="d-inline-flex align-center ga-1">
                  <v-icon size="16">mdi-phone-outline</v-icon>
                  {{ patient.contact_number }}
                </span>
              </div>
            </div>
          </div>

          <!-- Primary & Edit/Delete Profile Actions -->
          <div class="d-flex flex-wrap align-center ga-2">
            <v-btn
              v-if="patient.patient_type === 'PREGNANT'"
              color="white"
              size="large"
              rounded="pill"
              class="text-pink-darken-2 font-weight-bold text-none px-5"
              prepend-icon="mdi-stethoscope"
              elevation="1"
              @click="openNewCheckupDialog()"
            >
              New Checkup
            </v-btn>
            <v-btn
              v-else
              color="white"
              size="large"
              rounded="pill"
              class="text-light-blue-darken-3 font-weight-bold text-none px-5"
              prepend-icon="mdi-needle"
              elevation="1"
              @click="openNewVaccineDialog()"
            >
              Record Vaccine
            </v-btn>

            <v-btn
              color="white"
              variant="tonal"
              icon="mdi-pencil-outline"
              size="small"
              title="Edit Patient Profile"
              @click="openEditProfileDialog"
            />
            <v-btn v-if="auth.isAdmin" color="white" variant="tonal" icon="mdi-delete-outline"
              size="small"
              title="Delete Patient Record"
              @click="confirmDelete('patients', patient.id, patient.full_name)"
            />
          </div>
        </div>
      </v-card>

      <!-- UPCOMING SCHEDULED APPOINTMENT BANNER (Maternal) -->
      <v-card
        v-if="patient.patient_type === 'PREGNANT' && activePrenatalAppointment"
        class="appointment-banner pa-4 mb-6"
        rounded="xl"
        elevation="2"
      >
        <div class="d-flex justify-space-between align-center flex-wrap ga-3">
          <div class="d-flex align-center ga-3">
            <v-avatar color="amber-darken-3" size="46">
              <v-icon color="amber-accent-1">mdi-calendar-clock</v-icon>
            </v-avatar>
            <div>
              <div class="d-flex align-center ga-2 flex-wrap">
                <span class="text-caption font-weight-bold text-amber-accent-2 text-uppercase">
                  Scheduled Prenatal Follow-Up
                </span>
                <v-chip
                  size="x-small"
                  :color="isOverdue(activePrenatalAppointment.dueDate) ? 'error' : 'amber-accent-2'"
                  variant="flat"
                  class="font-weight-bold"
                >
                  {{ isOverdue(activePrenatalAppointment.dueDate) ? 'OVERDUE' : 'UPCOMING' }}
                </v-chip>
              </div>
              <div class="text-h6 font-weight-bold text-white mt-0.5">
                Due Date: {{ activePrenatalAppointment.dueDate }}
              </div>
            </div>
          </div>

          <div class="d-flex ga-2 flex-wrap">
            <v-btn
              color="success"
              variant="flat"
              rounded="pill"
              class="font-weight-bold text-none px-5"
              prepend-icon="mdi-check-circle-outline"
              @click="openNewCheckupDialog(activePrenatalAppointment.visit.id)"
            >
              Mark Checkup Done
            </v-btn>
            <v-btn
              variant="text"
              color="teal-lighten-3"
              size="small"
              rounded="pill"
              class="text-none"
              @click="clearPrenatalAppointment(activePrenatalAppointment.visit)"
            >
              Dismiss
            </v-btn>
          </div>
        </div>
      </v-card>

      <!-- UPCOMING SCHEDULED VACCINE FOLLOW-UPS (Infant) -->
      <template v-if="patient.patient_type === 'INFANT' && activeVaccineAppointments.length > 0">
        <v-card
          v-for="appt in activeVaccineAppointments"
          :key="'appt-' + appt.id"
          class="appointment-banner pa-4 mb-4"
          rounded="xl"
          elevation="2"
        >
          <div class="d-flex justify-space-between align-center flex-wrap ga-3">
            <div class="d-flex align-center ga-3">
              <v-avatar color="light-blue-darken-3" size="46">
                <v-icon color="light-blue-accent-1">mdi-calendar-clock</v-icon>
              </v-avatar>
              <div>
                <div class="d-flex align-center ga-2 flex-wrap">
                  <span class="text-caption font-weight-bold text-light-blue-accent-2 text-uppercase">
                    Scheduled EPI Follow-Up
                  </span>
                  <v-chip
                    size="x-small"
                    :color="isOverdue(appt.next_due_date) ? 'error' : 'info'"
                    variant="flat"
                    class="font-weight-bold"
                  >
                    {{ isOverdue(appt.next_due_date) ? 'OVERDUE' : 'DUE' }}: {{ appt.next_due_date }}
                  </v-chip>
                </div>
                <div class="text-subtitle-1 font-weight-bold text-white mt-0.5">
                  Next Dose after {{ appt.vaccine_name }} (Dose {{ appt.dose_number }})
                </div>
              </div>
            </div>

            <div class="d-flex ga-2 flex-wrap">
              <v-btn
                color="success"
                variant="flat"
                rounded="pill"
                class="font-weight-bold text-none px-5"
                prepend-icon="mdi-check-circle-outline"
                @click="openNewVaccineDialog(appt)"
              >
                Mark Done &amp; Log Dose
              </v-btn>
              <v-btn
                variant="text"
                color="teal-lighten-3"
                size="small"
                rounded="pill"
                class="text-none"
                @click="markVaccineAppointmentCleared(appt)"
              >
                Clear Schedule
              </v-btn>
            </div>
          </div>
        </v-card>
      </template>

      <!-- PRENATAL HISTORY (For PREGNANT Patients) -->
      <template v-if="patient.patient_type === 'PREGNANT'">
        <div class="d-flex justify-space-between align-center mb-3 px-1">
          <div class="d-flex align-center ga-2">
            <v-icon color="pink-accent-2" size="22">mdi-heart-pulse</v-icon>
            <h2 class="text-subtitle-1 font-weight-bold text-pink-lighten-3 text-uppercase">
              Prenatal Checkup Timeline ({{ prenatalVisits.length }})
            </h2>
          </div>
        </div>

        <v-card
          v-if="prenatalVisits.length === 0"
          class="chart-surface pa-8 text-center"
          rounded="xl"
          variant="outlined"
        >
          <v-avatar color="pink-darken-3" size="56" class="mb-3">
            <v-icon color="pink-accent-1" size="30">mdi-stethoscope</v-icon>
          </v-avatar>
          <div class="text-subtitle-1 font-weight-bold text-white">No prenatal visits recorded yet</div>
          <p class="text-body-2 text-teal-lighten-3 mt-1 mb-4">
            Log this mother's vital signs to generate an AI maternal risk triage assessment.
          </p>
          <v-btn
            color="pink-accent-2"
            variant="flat"
            rounded="pill"
            class="text-none font-weight-bold px-5"
            prepend-icon="mdi-plus"
            @click="openNewCheckupDialog()"
          >
            Log First Checkup
          </v-btn>
        </v-card>

        <v-card
          v-for="visit in prenatalVisits"
          :key="visit.id"
          class="visit-card pa-4 pa-sm-5 mb-4"
          :class="visitAccentClass(visit.ai_risk_level)"
          rounded="xl"
          elevation="1"
        >
          <div class="d-flex justify-space-between align-center flex-wrap ga-2 mb-4">
            <div class="d-flex align-center ga-2 flex-wrap">
              <v-icon color="teal-accent-2" size="20">mdi-calendar-check-outline</v-icon>
              <span class="font-weight-bold text-h6 text-white">
                {{ visit.visit_date }}
              </span>
              <v-chip
                v-if="visit.gestational_weeks"
                size="small"
                color="pink-lighten-3"
                variant="tonal"
                class="font-weight-bold"
              >
                Week {{ visit.gestational_weeks }} AOG
              </v-chip>
              <v-chip
                size="x-small"
                color="success"
                variant="tonal"
                prepend-icon="mdi-check"
                class="font-weight-bold"
              >
                Completed
              </v-chip>
            </div>

            <div class="d-flex align-center ga-1 flex-wrap">
              <v-chip
                :color="visit.synced === 1 ? 'success' : 'warning'"
                size="small"
                variant="tonal"
                class="font-weight-bold mr-1"
              >
                {{ visit.synced === 1 ? 'Synced' : 'Pending' }}
              </v-chip>
              <v-chip
                :color="riskColor(visit.ai_risk_level)"
                size="small"
                variant="flat"
                :prepend-icon="riskIcon(visit.ai_risk_level)"
                class="font-weight-bold px-3 mr-1"
              >
                {{ visit.ai_risk_level || 'Low' }} Risk
              </v-chip>
              <v-btn
                icon="mdi-pencil-outline"
                size="x-small"
                variant="text"
                color="teal-lighten-3"
                title="Edit Checkup"
                @click="openEditCheckupDialog(visit)"
              />
              <v-btn
                icon="mdi-delete-outline"
                size="x-small"
                variant="text"
                color="red-accent-2"
                title="Delete Checkup"
                @click="confirmDelete('prenatal_visits', visit.id, `Checkup on ${visit.visit_date}`)"
              />
            </div>
          </div>

          <v-row dense>
            <v-col cols="6" sm="3">
              <div class="vital-tile pa-3 rounded-xl">
                <div class="text-caption text-teal-lighten-3 d-flex align-center ga-1">
                  <v-icon size="15" color="red-accent-2">mdi-water-percent</v-icon>
                  Blood Pressure
                </div>
                <div class="text-subtitle-1 font-weight-bold text-white mt-1">
                  {{ visit.systolic_bp || '-' }}/{{ visit.diastolic_bp || '-' }}
                  <span class="text-caption font-weight-regular text-teal-lighten-4">mmHg</span>
                </div>
              </div>
            </v-col>

            <v-col cols="6" sm="3">
              <div class="vital-tile pa-3 rounded-xl">
                <div class="text-caption text-teal-lighten-3 d-flex align-center ga-1">
                  <v-icon size="15" color="amber-accent-2">mdi-spoon-sugar</v-icon>
                  Blood Glucose
                </div>
                <div class="text-subtitle-1 font-weight-bold text-white mt-1">
                  {{ visit.blood_glucose ?? '-' }}
                  <span class="text-caption font-weight-regular text-teal-lighten-4">mmol/L</span>
                </div>
              </div>
            </v-col>

            <v-col cols="6" sm="3">
              <div class="vital-tile pa-3 rounded-xl">
                <div class="text-caption text-teal-lighten-3 d-flex align-center ga-1">
                  <v-icon size="15" color="orange-accent-2">mdi-thermometer</v-icon>
                  Body Temp
                </div>
                <div class="text-subtitle-1 font-weight-bold text-white mt-1">
                  {{ visit.body_temp ?? '-' }}
                  <span class="text-caption font-weight-regular text-teal-lighten-4">&deg;C</span>
                </div>
              </div>
            </v-col>

            <v-col cols="6" sm="3">
              <div class="vital-tile pa-3 rounded-xl">
                <div class="text-caption text-teal-lighten-3 d-flex align-center ga-1">
                  <v-icon size="15" color="pink-accent-2">mdi-heart-flash</v-icon>
                  Heart Rate
                </div>
                <div class="text-subtitle-1 font-weight-bold text-white mt-1">
                  {{ visit.heart_rate ?? '-' }}
                  <span class="text-caption font-weight-regular text-teal-lighten-4">bpm</span>
                </div>
              </div>
            </v-col>
          </v-row>

          <div
            v-if="stripApptTag(visit.notes)"
            class="mt-3 pa-3 rounded-lg notes-box text-body-2 text-white d-flex align-start ga-2"
          >
            <v-icon size="18" color="amber-accent-2">mdi-note-text-outline</v-icon>
            <div>
              <strong class="text-caption text-uppercase text-amber-accent-2 d-block">BHW Notes</strong>
              {{ stripApptTag(visit.notes) }}
            </div>
          </div>
        </v-card>
      </template>

      <!-- DOH EPI IMMUNIZATION TIMELINE (For INFANT Patients) -->
      <template v-if="patient.patient_type === 'INFANT'">
        <div class="d-flex justify-space-between align-center mb-3 px-1">
          <div class="d-flex align-center ga-2">
            <v-icon color="light-blue-accent-2" size="22">mdi-shield-check-outline</v-icon>
            <h2 class="text-subtitle-1 font-weight-bold text-light-blue-lighten-3 text-uppercase">
              DOH EPI Immunization Record ({{ immunizations.length }})
            </h2>
          </div>
        </div>

        <v-card
          v-if="immunizations.length === 0"
          class="chart-surface pa-8 text-center"
          rounded="xl"
          variant="outlined"
        >
          <v-avatar color="light-blue-darken-3" size="56" class="mb-3">
            <v-icon color="light-blue-accent-1" size="30">mdi-needle</v-icon>
          </v-avatar>
          <div class="text-subtitle-1 font-weight-bold text-white">No immunizations logged yet</div>
          <p class="text-body-2 text-teal-lighten-3 mt-1 mb-4">
            Record administered DOH EPI vaccines and schedule next due dates.
          </p>
          <v-btn
            color="light-blue-accent-2"
            variant="flat"
            rounded="pill"
            class="text-light-blue-darken-4 font-weight-bold text-none px-5"
            prepend-icon="mdi-plus"
            @click="openNewVaccineDialog()"
          >
            Log First Vaccine
          </v-btn>
        </v-card>

        <v-card
          v-for="shot in immunizations"
          :key="shot.id"
          class="visit-card accent-vaccine pa-4 mb-3"
          rounded="xl"
          elevation="1"
        >
          <div class="d-flex justify-space-between align-center flex-wrap ga-3">
            <div class="d-flex align-center ga-3">
              <v-avatar color="light-blue-darken-3" size="46">
                <v-icon color="light-blue-accent-1">mdi-needle</v-icon>
              </v-avatar>
              <div>
                <div class="d-flex align-center flex-wrap ga-2">
                  <span class="font-weight-bold text-h6 text-white">
                    {{ shot.vaccine_name }}
                  </span>
                  <v-chip size="small" color="light-blue-accent-2" variant="flat" class="text-light-blue-darken-4 font-weight-bold">
                    Dose {{ shot.dose_number }}
                  </v-chip>
                  <v-chip size="x-small" color="success" variant="tonal" prepend-icon="mdi-check" class="font-weight-bold">
                    Administered
                  </v-chip>
                </div>
                <div class="text-body-2 text-teal-lighten-4 mt-1 d-flex flex-wrap ga-3">
                  <span>
                    <v-icon size="15" color="light-blue-accent-2" class="mr-1">mdi-calendar-check</v-icon>Given:
                    <strong class="text-white">{{ shot.date_administered }}</strong>
                  </span>
                  <span v-if="shot.next_due_date">
                    <v-icon size="15" color="light-blue-accent-2" class="mr-1">mdi-calendar-clock</v-icon>Next Due:
                    <strong class="text-white">{{ shot.next_due_date }}</strong>
                  </span>
                </div>
              </div>
            </div>

            <div class="d-flex align-center ga-1 flex-wrap">
              <v-chip
                v-if="shot.next_due_date"
                :color="isOverdue(shot.next_due_date) ? 'error' : 'info'"
                size="small"
                variant="tonal"
                class="font-weight-bold mr-1"
              >
                {{ isOverdue(shot.next_due_date) ? 'Follow-up Overdue' : 'Scheduled' }}
              </v-chip>
              <v-chip
                :color="shot.synced === 1 ? 'success' : 'warning'"
                size="small"
                variant="tonal"
                class="font-weight-bold mr-1"
              >
                {{ shot.synced === 1 ? 'Synced' : 'Pending' }}
              </v-chip>
              <v-btn
                icon="mdi-pencil-outline"
                size="x-small"
                variant="text"
                color="teal-lighten-3"
                title="Edit Vaccine Record"
                @click="openEditVaccineDialog(shot)"
              />
              <v-btn
                icon="mdi-delete-outline"
                size="x-small"
                variant="text"
                color="red-accent-2"
                title="Delete Vaccine Record"
                @click="confirmDelete('immunizations', shot.id, `${shot.vaccine_name} (Dose ${shot.dose_number})`)"
              />
            </div>
          </div>
        </v-card>
      </template>

      <!-- Edit Patient Profile Dialog -->
      <v-dialog v-model="editProfileDialog" max-width="520">
        <v-card rounded="xl" class="chart-surface overflow-hidden">
          <div class="bg-teal-darken-3 text-white pa-5">
            <div class="text-caption text-teal-lighten-4 font-weight-bold text-uppercase">
              Patient Registry Correction
            </div>
            <div class="text-h6 font-weight-bold mt-1">Edit Patient Profile</div>
          </div>

          <v-form class="pa-5 pa-sm-6" @submit.prevent="saveEditedProfile">
            <v-text-field
              v-model="profileForm.full_name"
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
                  v-model="profileForm.patient_type"
                  :items="[
                    { title: 'Pregnant Mother', value: 'PREGNANT' },
                    { title: 'Infant / Child', value: 'INFANT' }
                  ]"
                  label="Patient Category"
                  variant="outlined"
                  density="comfortable"
                  rounded="lg"
                  required
                />
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="profileForm.birth_date"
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
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="profileForm.purok"
                  label="Purok"
                  prepend-inner-icon="mdi-map-marker-outline"
                  variant="outlined"
                  density="comfortable"
                  rounded="lg"
                  required
                />
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="profileForm.contact_number"
                  label="Mobile Number (Optional)"
                  prepend-inner-icon="mdi-phone-outline"
                  variant="outlined"
                  density="comfortable"
                  rounded="lg"
                />
              </v-col>
            </v-row>

            <div class="d-flex justify-end ga-2 mt-3">
              <v-btn variant="text" rounded="pill" class="text-none" @click="editProfileDialog = false">
                Cancel
              </v-btn>
              <v-btn
                type="submit"
                color="teal-accent-3"
                rounded="pill"
                class="text-teal-darken-4 font-weight-bold text-none px-6"
              >
                Save Changes
              </v-btn>
            </div>
          </v-form>
        </v-card>
      </v-dialog>

      <!-- Prenatal Checkup Dialog (New, Complete Scheduled, & Edit) -->
      <v-dialog v-model="checkupDialog" max-width="580">
        <v-card rounded="xl" class="chart-surface overflow-hidden">
          <div class="bg-pink-darken-2 text-white pa-5">
            <div class="text-caption text-pink-lighten-4 font-weight-bold text-uppercase">
              {{
                completingVisitApptId
                  ? 'Complete Scheduled Prenatal Checkup'
                  : editingVisitId
                    ? 'Edit Prenatal Checkup'
                    : 'Prenatal Vitals & AI Risk Triage'
              }}
            </div>
            <div class="text-h6 font-weight-bold mt-1">{{ patient.full_name }}</div>
          </div>

          <v-form class="pa-5 pa-sm-6" @submit.prevent="saveCheckup">
            <v-alert v-if="checkupError" type="error" variant="tonal" density="compact" rounded="lg" class="mb-3">
              {{ checkupError }}
            </v-alert>

            <v-row dense>
              <v-col cols="12" sm="4">
                <v-text-field
                  v-model="vitalsForm.visit_date"
                  label="Visit Date"
                  type="date"
                  variant="outlined"
                  density="comfortable"
                  rounded="lg"
                  required
                />
              </v-col>
              <v-col cols="6" sm="4">
                <v-text-field
                  v-model.number="vitalsForm.gestational_weeks"
                  label="Gestational Weeks"
                  type="number"
                  variant="outlined"
                  density="comfortable"
                  rounded="lg"
                />
              </v-col>
              <v-col cols="6" sm="4">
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

            <v-text-field
              v-model="vitalsForm.next_visit_date"
              label="Next Scheduled Follow-Up Date (Optional)"
              type="date"
              prepend-inner-icon="mdi-calendar-clock"
              variant="outlined"
              density="comfortable"
              rounded="lg"
              class="mb-2"
            />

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
                {{
                  completingVisitApptId
                    ? 'Complete & Save Checkup'
                    : editingVisitId
                      ? 'Update Checkup'
                      : 'Save Checkup'
                }}
              </v-btn>
            </div>
          </v-form>
        </v-card>
      </v-dialog>

      <!-- Infant Immunization Dialog (New, Complete Scheduled, & Edit) -->
      <v-dialog v-model="vaccineDialog" max-width="520">
        <v-card rounded="xl" class="chart-surface overflow-hidden">
          <div class="bg-light-blue-darken-3 text-white pa-5">
            <div class="text-caption text-light-blue-lighten-4 font-weight-bold text-uppercase">
              {{
                completingShotAppt
                  ? 'Complete Scheduled EPI Follow-Up'
                  : editingShotId
                    ? 'Edit Immunization Record'
                    : 'DOH Expanded Program on Immunization'
              }}
            </div>
            <div class="text-h6 font-weight-bold mt-1">{{ patient.full_name }}</div>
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
                {{
                  completingShotAppt
                    ? 'Complete & Save Dose'
                    : editingShotId
                      ? 'Update Immunization'
                      : 'Save Immunization'
                }}
              </v-btn>
            </div>
          </v-form>
        </v-card>
      </v-dialog>

      <!-- Delete Confirmation Dialog -->
      <v-dialog v-model="deleteDialog" max-width="440">
        <v-card rounded="xl" class="chart-surface overflow-hidden">
          <div class="bg-red-darken-3 text-white pa-4 d-flex align-center ga-2">
            <v-icon>mdi-alert-circle-outline</v-icon>
            <span class="text-subtitle-1 font-weight-bold">Confirm Record Deletion</span>
          </div>
          <div class="pa-5">
            <p class="text-body-2 text-white mb-2">
              Are you sure you want to delete <strong>{{ deleteTarget?.label }}</strong>?
            </p>
            <p class="text-caption text-teal-lighten-3 mb-4">
              This removes the record locally and queues a permanent deletion in Supabase on sync.
            </p>
            <div class="d-flex justify-end ga-2">
              <v-btn variant="text" rounded="pill" class="text-none" @click="deleteDialog = false">
                Cancel
              </v-btn>
              <v-btn
                color="error"
                variant="flat"
                rounded="pill"
                class="font-weight-bold text-none px-5"
                @click="executeDelete"
              >
                Delete Permanently
              </v-btn>
            </div>
          </div>
        </v-card>
      </v-dialog>
    </template>
  </v-container>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { db, type Patient, type PrenatalVisit, type Immunization } from '@/db/dexie'
import { saveOfflineRecord, deleteOfflineRecord, SYNC_COMPLETE_EVENT } from '@/services/syncService'
import { assessMaternalRisk } from '@/services/riskAssessmentService'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const patientId = (route.params as { id: string }).id

const dohVaccines = [
  'BCG',
  'Hepatitis B',
  'Pentavalent (DPT-HepB-Hib)',
  'OPV (Oral Polio)',
  'IPV (Inactivated Polio)',
  'PCV (Pneumococcal)',
  'MMR (Measles-Mumps-Rubella)'
]

const patient = ref<Patient | undefined>()
const prenatalVisits = ref<PrenatalVisit[]>([])
const immunizations = ref<Immunization[]>([])

const editProfileDialog = ref(false)
const profileForm = ref({
  full_name: '',
  patient_type: 'PREGNANT' as 'PREGNANT' | 'INFANT',
  birth_date: '',
  purok: '',
  contact_number: ''
})

const checkupError = ref('')
const checkupDialog = ref(false)
const editingVisitId = ref<string | null>(null)
const completingVisitApptId = ref<string | null>(null)
const vitalsForm = ref({
  visit_date: new Date().toISOString().split('T')[0],
  age: undefined as number | undefined,
  gestational_weeks: undefined as number | undefined,
  systolic_bp: undefined as number | undefined,
  diastolic_bp: undefined as number | undefined,
  blood_glucose: undefined as number | undefined,
  body_temp: undefined as number | undefined,
  heart_rate: undefined as number | undefined,
  next_visit_date: '',
  notes: ''
})

const vaccineDialog = ref(false)
const editingShotId = ref<string | null>(null)
const completingShotAppt = ref<Immunization | null>(null)
const vaccineForm = ref({
  vaccine_name: 'BCG',
  dose_number: 1,
  date_administered: new Date().toISOString().split('T')[0],
  next_due_date: ''
})

const deleteDialog = ref(false)
const deleteTarget = ref<{
  table: 'patients' | 'prenatal_visits' | 'immunizations'
  id: string
  label: string
} | null>(null)

const liveRisk = computed(() => assessMaternalRisk(vitalsForm.value))

function extractApptDate(notes?: string): string {
  if (!notes) return ''
  const match = notes.match(/\[NEXT_APPT:\s*(\d{4}-\d{2}-\d{2})\]/)
  return match ? match[1] : ''
}

function stripApptTag(notes?: string): string {
  if (!notes) return ''
  return notes.replace(/\[NEXT_APPT:\s*\d{4}-\d{2}-\d{2}\]/g, '').trim()
}

function buildNotesWithAppt(notes: string, nextDate: string): string | undefined {
  const clean = stripApptTag(notes)
  const tag = nextDate ? `[NEXT_APPT: ${nextDate}]` : ''
  const combined = [clean, tag].filter(Boolean).join(' ')
  return combined || undefined
}

const activePrenatalAppointment = computed(() => {
  for (const v of prenatalVisits.value) {
    const dueDate = extractApptDate(v.notes)
    if (dueDate) return { visit: v, dueDate }
  }
  return null
})

const activeVaccineAppointments = computed(() => {
  return immunizations.value
    .filter((s) => Boolean(s.next_due_date))
    .sort((a, b) => (a.next_due_date || '').localeCompare(b.next_due_date || ''))
})

function riskColor(level?: 'Low' | 'Mid' | 'High') {
  if (level === 'High') return 'error'
  if (level === 'Mid') return 'warning'
  return 'success'
}

function riskIcon(level?: 'Low' | 'Mid' | 'High') {
  if (level === 'High') return 'mdi-alert-octagon'
  if (level === 'Mid') return 'mdi-alert-circle'
  return 'mdi-check-circle'
}

function visitAccentClass(level?: 'Low' | 'Mid' | 'High') {
  if (level === 'High') return 'accent-high'
  if (level === 'Mid') return 'accent-mid'
  return 'accent-low'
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
    const months = Math.max(
      0,
      Math.floor((Date.now() - new Date(birthDate).getTime()) / (1000 * 60 * 60 * 24 * 30.4375))
    )
    return months === 1 ? '1 mo old' : `${months} mos old`
  }
  return `${years} yrs old`
}

function isOverdue(dueDate?: string) {
  if (!dueDate) return false
  return dueDate < new Date().toISOString().split('T')[0]
}

function openEditProfileDialog() {
  if (!patient.value) return
  profileForm.value = {
    full_name: patient.value.full_name,
    patient_type: patient.value.patient_type,
    birth_date: patient.value.birth_date,
    purok: patient.value.purok || '',
    contact_number: patient.value.contact_number || ''
  }
  editProfileDialog.value = true
}

async function saveEditedProfile() {
  if (!patient.value || !profileForm.value.full_name || !profileForm.value.birth_date) return

  await saveOfflineRecord('patients', {
    ...patient.value,
    full_name: profileForm.value.full_name.trim(),
    patient_type: profileForm.value.patient_type,
    birth_date: profileForm.value.birth_date,
    purok: profileForm.value.purok.trim(),
    contact_number: profileForm.value.contact_number.trim() || undefined,
    updated_at: new Date().toISOString()
  })

  editProfileDialog.value = false
  await loadPatientDetails()
}

function openNewCheckupDialog(fromApptVisitId?: string) {
  if (!patient.value) return
  editingVisitId.value = null
  completingVisitApptId.value = fromApptVisitId || null
  checkupError.value = ''
  vitalsForm.value = {
    visit_date: new Date().toISOString().split('T')[0],
    age: calculateAge(patient.value.birth_date),
    gestational_weeks: undefined,
    systolic_bp: undefined,
    diastolic_bp: undefined,
    blood_glucose: undefined,
    body_temp: undefined,
    heart_rate: undefined,
    next_visit_date: '',
    notes: ''
  }
  checkupDialog.value = true
}

function openEditCheckupDialog(visit: PrenatalVisit) {
  editingVisitId.value = visit.id
  completingVisitApptId.value = null
  checkupError.value = ''
  vitalsForm.value = {
    visit_date: visit.visit_date,
    age: visit.age,
    gestational_weeks: visit.gestational_weeks,
    systolic_bp: visit.systolic_bp,
    diastolic_bp: visit.diastolic_bp,
    blood_glucose: visit.blood_glucose,
    body_temp: visit.body_temp,
    heart_rate: visit.heart_rate,
    next_visit_date: extractApptDate(visit.notes),
    notes: stripApptTag(visit.notes)
  }
  checkupDialog.value = true
}

async function clearPrenatalAppointment(visit: PrenatalVisit) {
  await saveOfflineRecord('prenatal_visits', {
    ...visit,
    notes: stripApptTag(visit.notes) || undefined,
    updated_at: new Date().toISOString()
  })
  await loadPatientDetails()
}

function openNewVaccineDialog(fromApptShot?: Immunization) {
  editingShotId.value = null
  completingShotAppt.value = fromApptShot || null
  vaccineForm.value = {
    vaccine_name: fromApptShot ? fromApptShot.vaccine_name : 'BCG',
    dose_number: fromApptShot ? fromApptShot.dose_number + 1 : 1,
    date_administered: new Date().toISOString().split('T')[0],
    next_due_date: ''
  }
  vaccineDialog.value = true
}

function openEditVaccineDialog(shot: Immunization) {
  editingShotId.value = shot.id
  completingShotAppt.value = null
  vaccineForm.value = {
    vaccine_name: shot.vaccine_name,
    dose_number: shot.dose_number,
    date_administered: shot.date_administered,
    next_due_date: shot.next_due_date || ''
  }
  vaccineDialog.value = true
}

async function markVaccineAppointmentCleared(shot: Immunization) {
  await saveOfflineRecord('immunizations', {
    ...shot,
    next_due_date: undefined,
    updated_at: new Date().toISOString()
  })
  await loadPatientDetails()
}

function confirmDelete(
  table: 'patients' | 'prenatal_visits' | 'immunizations',
  id: string,
  label: string
) {
  deleteTarget.value = { table, id, label }
  deleteDialog.value = true
}

async function executeDelete() {
  if (!deleteTarget.value) return
  const { table, id } = deleteTarget.value
  deleteDialog.value = false
  deleteTarget.value = null

  if (table === 'patients') {
    for (const v of prenatalVisits.value) {
      await deleteOfflineRecord('prenatal_visits', v.id)
    }
    for (const s of immunizations.value) {
      await deleteOfflineRecord('immunizations', s.id)
    }
    await deleteOfflineRecord('patients', id)
    router.push('/')
    return
  }

  await deleteOfflineRecord(table, id)
  await loadPatientDetails()
}

async function loadPatientDetails() {
  patient.value = await db.patients.get(patientId)
  if (!patient.value) return

  if (patient.value.patient_type === 'PREGNANT') {
    const allVisits = await db.prenatal_visits.toArray()
    prenatalVisits.value = allVisits
      .filter((v) => v.patient_id === patientId)
      .sort((a, b) => b.visit_date.localeCompare(a.visit_date))
  } else {
    const allShots = await db.immunizations.toArray()
    immunizations.value = allShots
      .filter((s) => s.patient_id === patientId)
      .sort((a, b) => b.date_administered.localeCompare(a.date_administered))
  }
}

async function saveCheckup() {
  if (!patient.value) return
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

  if (
    (v.systolic_bp && (v.systolic_bp < 50 || v.systolic_bp > 260)) ||
    (v.diastolic_bp && (v.diastolic_bp < 30 || v.diastolic_bp > 160))
  ) {
    checkupError.value = 'Blood pressure values look out of clinical range (Systolic 50–260, Diastolic 30–160).'
    return
  }

  if (v.gestational_weeks !== undefined && (v.gestational_weeks < 1 || v.gestational_weeks > 45)) {
    checkupError.value = 'Gestational weeks must be between 1 and 45.'
    return
  }

  if (completingVisitApptId.value) {
    const prevVisit = prenatalVisits.value.find((item) => item.id === completingVisitApptId.value)
    if (prevVisit) {
      await saveOfflineRecord('prenatal_visits', {
        ...prevVisit,
        notes: stripApptTag(prevVisit.notes) || undefined,
        updated_at: new Date().toISOString()
      })
    }
  }

  await saveOfflineRecord('prenatal_visits', {
    id: editingVisitId.value || crypto.randomUUID(),
    patient_id: patient.value.id,
    visit_date: v.visit_date,
    age: v.age,
    gestational_weeks: v.gestational_weeks,
    systolic_bp: v.systolic_bp,
    diastolic_bp: v.diastolic_bp,
    blood_glucose: v.blood_glucose,
    body_temp: v.body_temp,
    heart_rate: v.heart_rate,
    ai_risk_level: liveRisk.value.level,
    notes: buildNotesWithAppt(v.notes, v.next_visit_date),
    updated_at: new Date().toISOString()
  })

  editingVisitId.value = null
  completingVisitApptId.value = null
  checkupDialog.value = false
  await loadPatientDetails()
}

async function saveImmunization() {
  if (!patient.value) return

  if (completingShotAppt.value) {
    await saveOfflineRecord('immunizations', {
      ...completingShotAppt.value,
      next_due_date: undefined,
      updated_at: new Date().toISOString()
    })
  }

  await saveOfflineRecord('immunizations', {
    id: editingShotId.value || crypto.randomUUID(),
    patient_id: patient.value.id,
    vaccine_name: vaccineForm.value.vaccine_name,
    dose_number: vaccineForm.value.dose_number,
    date_administered: vaccineForm.value.date_administered,
    next_due_date: vaccineForm.value.next_due_date || undefined,
    updated_at: new Date().toISOString()
  })

  editingShotId.value = null
  completingShotAppt.value = null
  vaccineDialog.value = false
  await loadPatientDetails()
}

const handleSyncComplete = () => {
  void loadPatientDetails()
}

onMounted(async () => {
  window.addEventListener(SYNC_COMPLETE_EVENT, handleSyncComplete)
  await loadPatientDetails()

  if (route.query.completeAppt === '1' && patient.value) {
    if (patient.value.patient_type === 'PREGNANT' && activePrenatalAppointment.value) {
      openNewCheckupDialog(activePrenatalAppointment.value.visit.id)
    } else if (patient.value.patient_type === 'INFANT' && activeVaccineAppointments.value.length > 0) {
      openNewVaccineDialog(activeVaccineAppointments.value[0])
    }
  }
})

onUnmounted(() => {
  window.removeEventListener(SYNC_COMPLETE_EVENT, handleSyncComplete)
})
</script>

<style scoped>
.hero-pregnant {
  background: linear-gradient(135deg, #880e4f 0%, #c2185b 55%, #d81b60 100%) !important;
  border: 1px solid rgba(244, 143, 177, 0.28);
}

.hero-infant {
  background: linear-gradient(135deg, #01579b 0%, #0277bd 55%, #0288d1 100%) !important;
  border: 1px solid rgba(129, 212, 250, 0.28);
}

.appointment-banner {
  background: linear-gradient(90deg, rgba(255, 167, 38, 0.22) 0%, #162e32 100%) !important;
  border: 1px solid rgba(255, 213, 79, 0.4);
  border-left: 5px solid #ffd54f !important;
}

.chart-surface,
.visit-card {
  background: linear-gradient(180deg, #162e32 0%, #112427 100%) !important;
  color: #ffffff;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.vital-tile {
  background: rgba(0, 77, 64, 0.42);
  border: 1px solid rgba(128, 203, 196, 0.18);
}

.notes-box {
  background: rgba(255, 167, 38, 0.14);
  border: 1px solid rgba(255, 167, 38, 0.28);
}

.accent-high {
  border-left: 5px solid #ef5350 !important;
}

.accent-mid {
  border-left: 5px solid #ffa726 !important;
}

.accent-low {
  border-left: 5px solid #66bb6a !important;
}

.accent-vaccine {
  border-left: 5px solid #29b6f6 !important;
}
</style>

