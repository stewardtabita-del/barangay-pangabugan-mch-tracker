<template>
  <v-container class="fill-height d-flex align-center justify-center pa-4">
    <v-card class="login-card overflow-hidden" width="100%" max-width="440" rounded="xl" elevation="4">
      <div class="login-hero pa-6 text-center text-white">
        <div class="d-inline-flex align-center justify-center bg-white rounded-xl pa-2 mb-3 elevation-2">
          <img
            src="/favicon.svg"
            alt="Barangay Pangabugan MCH Logo"
            width="48"
            height="48"
            style="display: block;"
          />
        </div>
        <div class="text-overline text-teal-lighten-4 font-weight-bold">
          BARANGAY HEALTH STATION &bull; BUTUAN CITY
        </div>
        <h1 class="text-h5 font-weight-bold mt-1">
          Barangay Pangabugan
        </h1>
        <div class="text-body-2 text-teal-lighten-4 mt-1">
          Maternal &amp; Child Health Field Tracker
        </div>
      </div>

      <div class="pa-6 pa-sm-7">
        <v-alert
          v-if="errorMsg"
          type="error"
          variant="tonal"
          density="comfortable"
          rounded="lg"
          class="mb-4"
        >
          {{ errorMsg }}
        </v-alert>

        <v-form @submit.prevent="handleLogin">
          <v-text-field
            v-model="email"
            label="BHW / Midwife Email"
            type="email"
            prepend-inner-icon="mdi-email-outline"
            variant="outlined"
            density="comfortable"
            rounded="lg"
            class="mb-2"
            required
          />

          <v-text-field
            v-model="password"
            label="Password"
            :type="showPassword ? 'text' : 'password'"
            prepend-inner-icon="mdi-lock-outline"
            :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
            variant="outlined"
            density="comfortable"
            rounded="lg"
            class="mb-3"
            required
            @click:append-inner="showPassword = !showPassword"
          />

          <v-btn
            type="submit"
            color="teal-accent-3"
            block
            size="large"
            rounded="pill"
            :loading="loading"
            class="text-teal-darken-4 font-weight-bold text-none"
          >
            Sign In to Field Portal
          </v-btn>
        </v-form>

        <div class="text-center text-caption text-teal-lighten-3 mt-5 d-flex align-center justify-center ga-1">
          <v-icon size="15" color="teal-accent-2">mdi-shield-lock-outline</v-icon>
          <span>Offline-Capable Clinical Surveillance System</span>
        </div>
      </div>
    </v-card>
  </v-container>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const auth = useAuthStore()

const email = ref('')
const password = ref('')
const showPassword = ref(false)
const loading = ref(false)
const errorMsg = ref('')

async function handleLogin() {
  loading.value = true
  errorMsg.value = ''
  try {
    await auth.signIn(email.value.trim(), password.value)
    router.push('/')
  } catch (err: any) {
    errorMsg.value = err.message || 'Invalid login credentials.'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-card {
  background: linear-gradient(180deg, #162e32 0%, #112427 100%) !important;
  color: #ffffff;
  border: 1px solid rgba(128, 203, 196, 0.24);
}

.login-hero {
  background: linear-gradient(135deg, #005a4f 0%, #00796b 55%, #0277bd 100%);
  border-bottom: 1px solid rgba(255, 255, 255, 0.14);
}
</style>
