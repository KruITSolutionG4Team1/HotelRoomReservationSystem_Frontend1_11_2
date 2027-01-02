
<script setup lang="ts">
import {
  isValidEmail,
  isValidPhone,
  isValidPassword
} from '~/utils/validators'
import { isNormalizedApiError } from '~/utils/normalizeApiError'
import { useAuthStore } from '~/stores/authStore'

definePageMeta({
  layout: 'auth'
})

useHead({
  title: 'Create Account | StayZen Hotel'
})

const authStore = useAuthStore()

// 1. Register Form Interface
interface RegisterForm {
  fullName: string
  email: string
  phone: string
  password: string
  confirmPassword: string
  acceptTerms: boolean
}

// 2. Reactive Form State
const form = reactive<RegisterForm>({
  fullName: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
  acceptTerms: false
})

// 3. Validation Error State
const errors = reactive<Record<keyof RegisterForm, string>>({
  fullName: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
  acceptTerms: ''
})

// 4. Password Visibility
const showPassword = ref(false)
const showConfirmPassword = ref(false)

// 5. Submission State
const isSubmitting = ref(false)
const successMessage = ref('')
const errorMessage = ref('')

// Cloudflare Turnstile
const turnstileToken = ref('')
const turnstileWidget = ref<{ reset: () => void } | null>(null)
const { isConfigured: turnstileEnabled } = useTurnstile()

// 6. Validate Individual Field
function validateField(field: keyof RegisterForm): boolean {

  errors[field] = ''

  switch (field) {

    // Full Name
    case 'fullName':

      if (!form.fullName.trim()) {
        errors.fullName = 'Full name is required.'
      }

      break

    // Email
    case 'email':

      if (!form.email.trim()) {
        errors.email = 'Email address is required.'
      } else if (!isValidEmail(form.email.trim())) {
        errors.email = 'Please enter a valid email address.'
      }

      break

    // Phone Number
    case 'phone':

      if (!form.phone.trim()) {
        errors.phone = 'Phone number is required.'
      } else if (!isValidPhone(form.phone)) {
        errors.phone = 'Please enter a valid phone number.'
      }

      break

    // Password
    case 'password':

      if (!form.password) {
        errors.password = 'Password is required.'
      } else if (!isValidPassword(form.password)) {
        errors.password =
          'Password must be at least 8 characters and include upper & lower case letters, a number, and a special character.'
      }

      break

    // Confirm Password
    case 'confirmPassword':

      if (!form.confirmPassword) {
        errors.confirmPassword =
          'Please confirm your password.'
      } else if (form.confirmPassword !== form.password) {
        errors.confirmPassword =
          'Passwords do not match.'
      }

      break

    // Terms and Conditions
    case 'acceptTerms':

      if (!form.acceptTerms) {
        errors.acceptTerms =
          'Please accept the Terms & Conditions.'
      }

      break
  }

  return errors[field] === ''
}

// 7. Validate Entire Form
function validateForm(): boolean {

  const fields = Object.keys(form) as Array<keyof RegisterForm>

  fields.forEach(field => {
    validateField(field)
  })

  return Object.values(errors).every(error => error === '')
}

// 8. Revalidate When User Edits Input
function handleFieldInput(field: keyof RegisterForm) {

  successMessage.value = ''
  errorMessage.value = ''

  if (errors[field]) {
    validateField(field)
  }

  // Recheck password confirmation when password changes
  if (field === 'password' && form.confirmPassword) {
    validateField('confirmPassword')
  }
}

// 9. Handle Register Submission
async function handleSubmit() {

  // Prevent duplicate submissions
  if (isSubmitting.value) return

  // Clear previous messages
  successMessage.value = ''
  errorMessage.value = ''

  // Validate all fields
  if (!validateForm()) {
    errorMessage.value =
      'Please correct the highlighted fields.'

    return
  }

  if (turnstileEnabled.value && !turnstileToken.value) {
    errorMessage.value = 'Please complete the verification challenge.'
    turnstileWidget.value?.reset()
    return
  }

  // Start loading state
  isSubmitting.value = true

  try {

    await authStore.register(
      {
        fullName: form.fullName.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        password: form.password,
      },
      turnstileToken.value,
    )

    // Registration requires email verification before login
    await navigateTo({
      path: '/auth/email-verification',
      query: { email: form.email.trim().toLowerCase() },
    })

  } catch (error: unknown) {

    if (isNormalizedApiError(error)) {
      errorMessage.value = error.message
    } else if (error instanceof Error) {
      errorMessage.value = error.message
    } else {
      errorMessage.value =
        'Unable to complete registration. Please try again.'
    }

  } finally {

    // Stop loading state
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="register-card">

    <!-- Header -->
    <div class="register-header font-display">
      <h1>Create Account</h1>

      <p>
        Public registration is available for hotel guests only.
      </p>
    </div>

    <!-- Success Message -->
    <div
      v-if="successMessage"
      class="alert-success"
      role="status"
    >
      {{ successMessage }}
    </div>

    <!-- Failure Message -->
    <div
      v-if="errorMessage"
      class="alert-error"
      role="alert"
    >
      {{ errorMessage }}
    </div>

    <!-- Register Form -->
    <form
      @submit.prevent="handleSubmit"
      novalidate
      :aria-busy="isSubmitting"
    >

      <!-- Full Name -->
      <div class="form-group">

        <label for="fullName">
          Full Name
        </label>

        <input
          id="fullName"
          v-model.trim="form.fullName"
          type="text"
          placeholder="Enter your full name"
          autocomplete="name"
          required
          :disabled="isSubmitting"
          :class="{ 'input-error': errors.fullName }"
          :aria-invalid="!!errors.fullName"
          :aria-describedby="
            errors.fullName ? 'fullName-error' : undefined
          "
          @input="handleFieldInput('fullName')"
        />

        <p
          id="fullName-error"
          class="field-error"
          aria-live="polite"
        >
          {{ errors.fullName }}
        </p>

      </div>

      <!-- Email Address -->
      <div class="form-group">

        <label for="email">
          Email Address
        </label>

        <input
          id="email"
          v-model.trim="form.email"
          type="email"
          placeholder="example@gmail.com"
          autocomplete="email"
          required
          :disabled="isSubmitting"
          :class="{ 'input-error': errors.email }"
          :aria-invalid="!!errors.email"
          :aria-describedby="
            errors.email ? 'email-error' : undefined
          "
          @input="handleFieldInput('email')"
        />

        <p
          id="email-error"
          class="field-error"
          aria-live="polite"
        >
          {{ errors.email }}
        </p>

      </div>

      <!-- Phone Number -->
      <div class="form-group">

        <label for="phone">
          Phone Number
        </label>

        <input
          id="phone"
          v-model.trim="form.phone"
          type="tel"
          placeholder="+855 12 345 678"
          autocomplete="tel"
          required
          :disabled="isSubmitting"
          :class="{ 'input-error': errors.phone }"
          :aria-invalid="!!errors.phone"
          :aria-describedby="
            errors.phone ? 'phone-error' : undefined
          "
          @input="handleFieldInput('phone')"
        />

        <p
          id="phone-error"
          class="field-error"
          aria-live="polite"
        >
          {{ errors.phone }}
        </p>

      </div>

      <!-- Password Row -->
      <div class="password-row">

        <!-- Password -->
        <div class="form-group">

          <label for="password">
            Password
          </label>

          <div class="password-wrapper">

            <input
              id="password"
              v-model="form.password"
              :type="showPassword ? 'text' : 'password'"
              placeholder="Min. 8 chars"
              autocomplete="new-password"
              required
              :disabled="isSubmitting"
              :class="{ 'input-error': errors.password }"
              :aria-invalid="!!errors.password"
              :aria-describedby="
                errors.password ? 'password-error' : undefined
              "
              @input="handleFieldInput('password')"
            />

            <button
              type="button"
              class="password-toggle"
              :disabled="isSubmitting"
              :aria-label="
                showPassword ? 'Hide password' : 'Show password'
              "
              :aria-pressed="showPassword"
              @click="showPassword = !showPassword"
            >

              <!-- Eye Icon -->
              <svg
                v-if="!showPassword"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>

              <!-- Eye Off Icon -->
              <svg
                v-else
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="m3 3 18 18" />
                <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                <path d="M9.8 5.2A12 12 0 0 1 12 5c6.5 0 10 7 10 7a15 15 0 0 1-3 3.8" />
                <path d="M6.5 6.5C3.5 8.5 2 12 2 12s3.5 7 10 7a10 10 0 0 0 5.5-1.5" />
              </svg>

            </button>

          </div>

          <p
            id="password-error"
            class="field-error"
            aria-live="polite"
          >
            {{ errors.password }}
          </p>

        </div>

        <!-- Confirm Password -->
        <div class="form-group">

          <label for="confirmPassword">
            Confirm Password
          </label>

          <div class="password-wrapper">

            <input
              id="confirmPassword"
              v-model="form.confirmPassword"
              :type="showConfirmPassword ? 'text' : 'password'"
              placeholder="Re-enter"
              autocomplete="new-password"
              required
              :disabled="isSubmitting"
              :class="{ 'input-error': errors.confirmPassword }"
              :aria-invalid="!!errors.confirmPassword"
              :aria-describedby="
                errors.confirmPassword
                  ? 'confirmPassword-error'
                  : undefined
              "
              @input="handleFieldInput('confirmPassword')"
            />

            <button
              type="button"
              class="password-toggle"
              :disabled="isSubmitting"
              :aria-label="
                showConfirmPassword
                  ? 'Hide confirm password'
                  : 'Show confirm password'
              "
              :aria-pressed="showConfirmPassword"
              @click="showConfirmPassword = !showConfirmPassword"
            >

              <!-- Eye Icon -->
              <svg
                v-if="!showConfirmPassword"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>

              <!-- Eye Off Icon -->
              <svg
                v-else
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="m3 3 18 18" />
                <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                <path d="M9.8 5.2A12 12 0 0 1 12 5c6.5 0 10 7 10 7a15 15 0 0 1-3 3.8" />
                <path d="M6.5 6.5C3.5 8.5 2 12 2 12s3.5 7 10 7a10 10 0 0 0 5.5-1.5" />
              </svg>

            </button>

          </div>

          <p
            id="confirmPassword-error"
            class="field-error"
            aria-live="polite"
          >
            {{ errors.confirmPassword }}
          </p>

        </div>

      </div>

      <!-- Terms and Conditions -->
      <div class="terms-container">

        <div class="terms-group">

          <input
            id="terms"
            v-model="form.acceptTerms"
            type="checkbox"
            required
            :disabled="isSubmitting"
            :aria-invalid="!!errors.acceptTerms"
            :aria-describedby="
              errors.acceptTerms ? 'terms-error' : undefined
            "
            @change="handleFieldInput('acceptTerms')"
          />

          <label for="terms">
            I agree to the StayZen Hotel
            <strong>Terms &amp; Conditions</strong>
            and booking policies.
          </label>

        </div>

        <p
          id="terms-error"
          class="field-error"
          aria-live="polite"
        >
          {{ errors.acceptTerms }}
        </p>

      </div>

      <!-- Cloudflare Turnstile -->
      <div class="mb-4">
        <CommonTurnstileWidget
          ref="turnstileWidget"
          v-model="turnstileToken"
          action="register"
        />
      </div>

      <!-- Submit Button -->
      <button
        type="submit"
        class="register-button"
        :disabled="isSubmitting"
      >

        <span
          v-if="isSubmitting"
          class="loading-spinner"
          aria-hidden="true"
        ></span>

        {{
          isSubmitting
            ? 'Creating Account...'
            : 'Create Account'
        }}

      </button>

    </form>

    <!-- Footer -->
    <div class="register-footer">

      <p>
        Already have an account?

        <NuxtLink to="/auth/login">
          Sign In
        </NuxtLink>
      </p>

      <small>
        Staff and Admin accounts are created
        by authorized administrators.
      </small>

    </div>

  </div>
</template>

<style scoped>
.register-card {
  width: 100%;
  max-width: 450px;
  padding: 32px;
  background-color: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  box-sizing: border-box;
}

/* Header */
.register-header {
  margin-bottom: 24px;
}

.register-header h1 {
  font-family: "Playfair Display", serif;
  font-size: 34px;
  font-weight: 600;
  color: #233548;
  margin: 0 0 8px;
}

.register-header p {
  font-size: 13px;
  color: #6b7280;
  line-height: 1.5;
  margin: 0;
}

/* Form Group */
.form-group {
  margin-bottom: 16px;
  min-width: 0;
}

.form-group label {
  display: block;
  font-size: 13px;
  font-weight: 500;
  color: #374151;
  margin-bottom: 6px;
}

/* Input */
.form-group input {
  width: 100%;
  height: 42px;
  padding: 10px 12px;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  background-color: #fcfcfc;
  font-size: 13px;
  color: #233548;
  outline: none;
  box-sizing: border-box;
  transition: border-color 0.2s;
}

.form-group input:focus {
  border-color: #233548;
  box-shadow: 0 0 0 3px rgba(35, 53, 72, 0.08);
}

.form-group input::placeholder {
  color: #9ca3af;
}

.form-group input:disabled {
  background-color: #f3f4f6;
  cursor: not-allowed;
}

/* Invalid Input */
.form-group input.input-error {
  border-color: #dc3545;
}

.form-group input.input-error:focus {
  border-color: #dc3545;
  box-shadow: 0 0 0 3px rgba(220, 53, 69, 0.08);
}

/* Field Error Message */
.field-error {
  color: #b91c1c;
  font-size: 12px;
  line-height: 1.5;
  margin: 6px 0 0;
  overflow-wrap: anywhere;
}

.field-error:empty {
  margin: 0;
}

/* Password Row */
.password-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

/* Password Visibility */
.password-wrapper {
  position: relative;
}

.password-wrapper input {
  padding-right: 40px;
}

.password-toggle {
  position: absolute;
  top: 50%;
  right: 4px;
  transform: translateY(-50%);

  width: 34px;
  height: 36px;

  display: flex;
  align-items: center;
  justify-content: center;

  border: none;
  background: transparent;
  color: #6b7280;
  cursor: pointer;
}

.password-toggle:hover {
  color: #233548;
}

.password-toggle:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.password-toggle:focus-visible {
  outline: 2px solid #233548;
  border-radius: 4px;
}

/* Terms and Conditions */
.terms-container {
  margin-bottom: 20px;
}

.terms-group {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.terms-group input {
  width: 15px;
  height: 15px;
  flex-shrink: 0;
  margin-top: 3px;
  accent-color: #233548;
  cursor: pointer;
}

.terms-group input[aria-invalid="true"] {
  outline: 1px solid #dc3545;
}

.terms-group label {
  font-size: 12px;
  line-height: 1.6;
  color: #6b7280;
}

.terms-group strong {
  color: #233548;
}

/* Register Button */
.register-button {
  width: 100%;
  min-height: 44px;
  padding: 10px;

  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;

  border: none;
  border-radius: 6px;
  background-color: #233548;
  color: #ffffff;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
}

.register-button:hover:not(:disabled) {
  background-color: #354c63;
}

.register-button:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

/* Loading Spinner */
.loading-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.4);
  border-top-color: #ffffff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* Temporary Development Notice */
.development-notice {
  padding: 10px 12px;
  margin-bottom: 16px;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  background-color: #f9fafb;
  color: #6b7280;
  font-size: 12px;
}

/* Success Message */
.alert-success {
  padding: 12px;
  margin-bottom: 16px;
  border: 1px solid #bbdfc8;
  border-radius: 6px;
  background-color: #f0fdf4;
  color: #166534;
  font-size: 13px;
  line-height: 1.6;
}

/* Error Message */
.alert-error {
  padding: 12px;
  margin-bottom: 16px;
  border: 1px solid #fecaca;
  border-radius: 6px;
  background-color: #fef2f2;
  color: #b91c1c;
  font-size: 13px;
  line-height: 1.6;
}

/* Footer */
.register-footer {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #e5e7eb;
  text-align: center;
}

.register-footer p {
  font-size: 13px;
  color: #6b7280;
  margin: 0 0 8px;
}

.register-footer a {
  color: #233548;
  font-weight: 600;
  text-decoration: none;
}

.register-footer a:hover {
  text-decoration: underline;
}

.register-footer small {
  font-size: 11px;
  color: #6b7280;
  line-height: 1.6;
}

/* Responsive */
@media (max-width: 480px) {
  .register-card {
    padding: 24px;
  }

  .register-header h1 {
    font-size: 28px;
  }

  .password-row {
    grid-template-columns: 1fr;
    gap: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .loading-spinner {
    animation: none;
  }
}
</style>
