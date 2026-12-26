
<script setup lang="ts">
import { isValidPassword } from '~/utils/validators'

// Reuse existing authentication layout
definePageMeta({
  layout: 'auth'
})

// Browser page title
useHead({
  title: 'Reset Password | StayZen Hotel'
})

// 1. Get Reset Token from URL
const route = useRoute()

const token = computed(() => {
  return typeof route.query.token === 'string'
    ? route.query.token
    : ''
})

// 2. Form Interface
interface ResetPasswordForm {
  password: string
  confirmPassword: string
}

// 3. Reactive Form State
const form = reactive<ResetPasswordForm>({
  password: '',
  confirmPassword: ''
})

// 4. Validation Error States
const errors = reactive({
  password: '',
  confirmPassword: ''
})

// 5. Password Visibility States
const showPassword = ref(false)
const showConfirmPassword = ref(false)

// 6. Submission and Message States
const isSubmitting = ref(false)
const isSuccess = ref(false)
const errorMessage = ref('')

// 7. Development Mode
const isDevelopment = import.meta.dev

// 8. Token States
type TokenStatus =
  | 'valid'
  | 'invalid'
  | 'expired'
  | 'unavailable'

// Temporary mock token validation
// Real token verification must be handled by Backend
const tokenStatus = ref<TokenStatus>('unavailable')

function checkToken() {

  if (!isDevelopment) {
    tokenStatus.value = 'unavailable'
    return
  }

  if (token.value === 'expired-token') {
    tokenStatus.value = 'expired'
    return
  }

  if (token.value === 'demo-token') {
    tokenStatus.value = 'valid'
    return
  }

  tokenStatus.value = 'invalid'
}

// Check the reset token when opening the page
checkToken()

// Recheck when the reset token changes
watch(token, () => {

  form.password = ''
  form.confirmPassword = ''

  errors.password = ''
  errors.confirmPassword = ''

  showPassword.value = false
  showConfirmPassword.value = false

  errorMessage.value = ''
  isSuccess.value = false

  checkToken()
})

// 9. Validate New Password
function validatePassword(): boolean {

  errors.password = ''

  if (!form.password) {
    errors.password = 'New password is required.'
    return false
  }

  if (!isValidPassword(form.password)) {
    errors.password =
      'Password must be at least 8 characters and include upper & lower case letters, a number, and a special character.'

    return false
  }

  return true
}

// 10. Validate Confirm Password
function validateConfirmPassword(): boolean {

  errors.confirmPassword = ''

  if (!form.confirmPassword) {
    errors.confirmPassword =
      'Please confirm your new password.'

    return false
  }

  if (form.confirmPassword !== form.password) {
    errors.confirmPassword =
      'Passwords do not match.'

    return false
  }

  return true
}

// 11. Validate Entire Form
function validateForm(): boolean {

  const passwordValid = validatePassword()

  const confirmPasswordValid =
    validateConfirmPassword()

  return passwordValid && confirmPasswordValid
}

// 12. Revalidate When Password Changes
function handlePasswordInput() {

  errorMessage.value = ''

  if (errors.password) {
    validatePassword()
  }

  // Recheck confirmation when password changes
  if (form.confirmPassword || errors.confirmPassword) {
    validateConfirmPassword()
  }
}

// 13. Revalidate Confirmation
function handleConfirmPasswordInput() {

  errorMessage.value = ''

  if (errors.confirmPassword) {
    validateConfirmPassword()
  }
}

// 14. API Payload Interface
interface ResetPasswordPayload {
  token: string
  password: string
  password_confirmation: string
}

// 15. Temporary Mock API
// Remove when the real Backend API is ready.
async function mockResetPassword(
  payload: ResetPasswordPayload
) {

  // Mock requests must never be used in production
  if (!isDevelopment) {
    throw new Error('Password recovery is unavailable.')
  }

  // Simulate API processing time
  await new Promise(resolve => setTimeout(resolve, 1500))

  // Simulate expired token
  if (payload.token === 'expired-token') {
    return {
      status: 'expired' as const
    }
  }

  // Simulate invalid token
  if (payload.token !== 'demo-token') {
    return {
      status: 'invalid' as const
    }
  }

  // Simulate API failure
  if (payload.password === 'Error@123') {
    throw new Error('Simulated server error.')
  }

  // Simulate expiration during submission
  if (payload.password === 'Expired@123') {
    return {
      status: 'expired' as const
    }
  }

  // Simulate successful password reset
  return {
    status: 'success' as const
  }
}

// 16. Form Submission
async function handleSubmit() {

  // Prevent duplicate submissions
  if (isSubmitting.value) return

  // Prevent submitting without a valid token
  if (tokenStatus.value !== 'valid' || isSuccess.value) {
    return
  }

  errorMessage.value = ''

  // Validate form before submission
  if (!validateForm()) {
    return
  }

  // Start loading
  isSubmitting.value = true

  const submittedToken = token.value

  try {

    // Prepare request payload
    const payload: ResetPasswordPayload = {
      token: submittedToken,
      password: form.password,
      password_confirmation: form.confirmPassword
    }

    // Temporary Mock API request
    const response = await mockResetPassword(payload)

    // Ignore results if the reset link has changed
    if (submittedToken !== token.value) {
      return
    }

    // Handle invalid token
    if (response.status === 'invalid') {
      tokenStatus.value = 'invalid'
      return
    }

    // Handle expired token
    if (response.status === 'expired') {
      tokenStatus.value = 'expired'
      return
    }

    // Display successful password-reset state
    isSuccess.value = true

  } catch (error: unknown) {

    if (submittedToken === token.value) {
      errorMessage.value =
        'Unable to reset your password. Please try again.'
    }

  } finally {

    // Clear sensitive form values after success
    // or when the token is rejected
    if (
      submittedToken === token.value &&
      (isSuccess.value || tokenStatus.value !== 'valid')
    ) {
      form.password = ''
      form.confirmPassword = ''

      showPassword.value = false
      showConfirmPassword.value = false
    }

    // Stop loading
    isSubmitting.value = false
  }
}
</script>

<template>

  <!-- Reset Password Card -->
  <div
    class="box-border w-full max-w-[450px]
           rounded-[10px] border border-gray-200
           bg-white p-6 min-[481px]:p-8"
  >

    <!-- Backend Unavailable State -->
    <div
      v-if="tokenStatus === 'unavailable'"
      class="text-center"
    >
      <div
        class="mx-auto mb-5 flex h-[54px] w-[54px]
               items-center justify-center rounded-[10px]
               bg-gray-100 text-gray-600"
      >
        <Icon
          name="lucide:alert-circle"
          size="28"
          aria-hidden="true"
        />
      </div>

      <h1
        class="mb-3 font-[Georgia,serif] text-[28px]
               font-semibold leading-[1.2] text-[#233548]
               min-[481px]:text-[34px]"
      >
        Password Recovery Unavailable
      </h1>

      <p class="text-[13px] leading-[1.7] text-gray-500">
        Password recovery is currently unavailable.
        Please try again later.
      </p>
    </div>

    <!-- Invalid or Expired Token State -->
    <div
      v-else-if="
        tokenStatus === 'invalid' ||
        tokenStatus === 'expired'
      "
      class="text-center"
    >

      <!-- Error Icon -->
      <div
        class="mx-auto mb-5 flex h-[54px] w-[54px]
               items-center justify-center rounded-[10px]
               bg-red-50 text-red-700"
      >
        <Icon
          :name="
            tokenStatus === 'expired'
              ? 'lucide:clock'
              : 'lucide:alert-circle'
          "
          size="28"
          aria-hidden="true"
        />
      </div>

      <!-- Error Heading -->
      <h1
        class="mb-3 font-[display,serif] text-[28px]
               font-semibold leading-[1.2] text-[#233548]
               min-[481px]:text-[34px]"
      >
        {{
          tokenStatus === 'expired'
            ? 'Reset Link Expired'
            : 'Invalid Reset Link'
        }}
      </h1>

      <!-- Error Description -->
      <p
        role="alert"
        class="text-[13px] leading-[1.7] text-gray-500"
      >
        {{
          tokenStatus === 'expired'
            ? 'Your password reset link has expired.'
            : 'This password reset link is invalid or incomplete.'
        }}

        Please request a new password reset link.
      </p>

      <!-- Request New Reset Link -->
      <NuxtLink
        to="/auth/forgot-password"
        class="mt-6 flex min-h-11 w-full items-center
               justify-center rounded-md bg-[#233548]
               px-3 py-2.5 text-sm font-medium
               text-white no-underline transition-colors
               hover:bg-[#354c63]"
      >
        Request New Reset Link
      </NuxtLink>

    </div>

    <!-- Successful Password Reset State -->
    <div
      v-else-if="isSuccess"
      class="text-center"
      role="status"
    >

      <!-- Success Icon -->
      <div
        class="mx-auto mb-5 flex h-[54px] w-[54px]
               items-center justify-center rounded-[10px]
               bg-green-50 text-green-800"
      >
        <Icon
          name="lucide:circle-check"
          size="28"
          aria-hidden="true"
        />
      </div>

      <!-- Success Heading -->
      <h1
        class="mb-3 font-[Georgia,serif] text-[28px]
               font-semibold leading-[1.2] text-[#233548]
               min-[481px]:text-[34px]"
      >
        Password Reset Successful
      </h1>

      <!-- Success Description -->
      <p class="text-[13px] leading-[1.7] text-gray-500">
        Your test password reset was successful.
        No real account password has been changed.
      </p>

      <!-- Return to Login -->
      <NuxtLink
        to="/auth/login"
        class="mt-6 flex min-h-11 w-full items-center
               justify-center rounded-md bg-[#233548]
               px-3 py-2.5 text-sm font-medium
               text-white no-underline transition-colors
               hover:bg-[#354c63]"
      >
        Return to Sign In
      </NuxtLink>

    </div>

    <!-- Reset Password Form -->
    <div v-else>

      <!-- Password Recovery Icon -->
      <div
        class="mb-5 flex h-[54px] w-[54px]
               items-center justify-center rounded-[10px]
               bg-[#edf0f4] text-[#233548]"
      >
        <Icon
          name="lucide:lock-keyhole"
          size="28"
          aria-hidden="true"
        />
      </div>

      <!-- Header -->
      <div class="mb-6">

        <h1
          class="mb-3 font-[Georgia,serif] text-[28px]
                 font-semibold leading-[1.2] text-[#233548]
                 min-[481px]:text-[34px]"
        >
          Reset Password
        </h1>

        <p class="text-[13px] leading-[1.7] text-gray-500">
          Create a new secure password for
          your StayZen Hotel account.
        </p>

      </div>

      <!-- Temporary Development Notice -->
      <div
        v-if="isDevelopment"
        class="mb-4 rounded-md border border-gray-200
               bg-gray-50 px-3 py-2.5 text-xs text-gray-500"
      >
        Development mode — password reset is simulated.
      </div>

      <!-- API Error Message -->
      <div
        v-if="errorMessage"
        class="mb-4 rounded-md border border-red-200
               bg-red-50 p-3 text-[13px]
               leading-[1.6] text-red-700"
        role="alert"
      >
        {{ errorMessage }}
      </div>

      <!-- Reset Password Form -->
      <form
        @submit.prevent="handleSubmit"
        novalidate
        :aria-busy="isSubmitting"
      >

        <!-- New Password -->
        <div class="mb-5 min-w-0">

          <label
            for="password"
            class="mb-1.5 block text-[13px]
                   font-medium text-gray-700"
          >
            New Password
          </label>

          <div class="relative">

            <input
              id="password"
              v-model="form.password"
              name="password"
              :type="showPassword ? 'text' : 'password'"
              placeholder="Enter new password"
              autocomplete="new-password"
              required
              :disabled="isSubmitting"
              :aria-invalid="!!errors.password"
              :aria-describedby="
                errors.password
                  ? 'password-hint password-error'
                  : 'password-hint'
              "
              @input="handlePasswordInput"
              class="box-border h-11 w-full rounded-md
                     border bg-[#fcfcfc] py-2.5
                     pl-3 pr-12 text-[13px] text-[#233548]
                     outline-none transition duration-200
                     placeholder:text-gray-400
                     focus:ring-[3px]
                     disabled:cursor-not-allowed
                     disabled:bg-gray-100"
              :class="
                errors.password
                  ? 'border-[#dc3545] focus:border-[#dc3545] focus:ring-[#dc3545]/10'
                  : 'border-gray-200 focus:border-[#233548] focus:ring-[#233548]/10'
              "
            />

            <!-- Show / Hide Password Button -->
            <button
              type="button"
              :disabled="isSubmitting"
              aria-label="Show new password"
              :aria-pressed="showPassword"
              @click="showPassword = !showPassword"
              class="absolute right-0 top-1/2 flex h-11
                     w-11 -translate-y-1/2 cursor-pointer
                     items-center justify-center rounded-md
                     border-0 bg-transparent text-gray-500
                     hover:text-[#233548]
                     focus-visible:outline-2
                     focus-visible:outline-[#233548]
                     disabled:cursor-not-allowed
                     disabled:opacity-50"
            >

              <Icon
                :name="
                  showPassword
                    ? 'lucide:eye-off'
                    : 'lucide:eye'
                "
                size="18"
                aria-hidden="true"
              />

            </button>

          </div>

          <!-- Password Requirement -->
          <p
            id="password-hint"
            class="mt-1.5 text-xs leading-normal text-gray-500"
          >
            Must contain at least 8 characters.
          </p>

          <!-- Password Validation Error -->
          <p
            id="password-error"
            class="mt-1.5 text-xs leading-normal text-red-700
                   [overflow-wrap:anywhere] empty:mt-0"
            aria-live="polite"
          >
            {{ errors.password }}
          </p>

        </div>

        <!-- Confirm New Password -->
        <div class="mb-5 min-w-0">

          <label
            for="confirmPassword"
            class="mb-1.5 block text-[13px]
                   font-medium text-gray-700"
          >
            Confirm New Password
          </label>

          <div class="relative">

            <input
              id="confirmPassword"
              v-model="form.confirmPassword"
              name="password_confirmation"
              :type="showConfirmPassword ? 'text' : 'password'"
              placeholder="Re-enter new password"
              autocomplete="new-password"
              required
              :disabled="isSubmitting"
              :aria-invalid="!!errors.confirmPassword"
              :aria-describedby="
                errors.confirmPassword
                  ? 'confirmPassword-error'
                  : undefined
              "
              @input="handleConfirmPasswordInput"
              class="box-border h-11 w-full rounded-md
                     border bg-[#fcfcfc] py-2.5
                     pl-3 pr-12 text-[13px] text-[#233548]
                     outline-none transition duration-200
                     placeholder:text-gray-400
                     focus:ring-[3px]
                     disabled:cursor-not-allowed
                     disabled:bg-gray-100"
              :class="
                errors.confirmPassword
                  ? 'border-[#dc3545] focus:border-[#dc3545] focus:ring-[#dc3545]/10'
                  : 'border-gray-200 focus:border-[#233548] focus:ring-[#233548]/10'
              "
            />

            <!-- Show / Hide Confirm Password Button -->
            <button
              type="button"
              :disabled="isSubmitting"
              aria-label="Show confirmation password"
              :aria-pressed="showConfirmPassword"
              @click="
                showConfirmPassword = !showConfirmPassword
              "
              class="absolute right-0 top-1/2 flex h-11
                     w-11 -translate-y-1/2 cursor-pointer
                     items-center justify-center rounded-md
                     border-0 bg-transparent text-gray-500
                     hover:text-[#233548]
                     focus-visible:outline-2
                     focus-visible:outline-[#233548]
                     disabled:cursor-not-allowed
                     disabled:opacity-50"
            >

              <Icon
                :name="
                  showConfirmPassword
                    ? 'lucide:eye-off'
                    : 'lucide:eye'
                "
                size="18"
                aria-hidden="true"
              />

            </button>

          </div>

          <!-- Confirm Password Error -->
          <p
            id="confirmPassword-error"
            class="mt-1.5 text-xs leading-normal text-red-700
                   [overflow-wrap:anywhere] empty:mt-0"
            aria-live="polite"
          >
            {{ errors.confirmPassword }}
          </p>

        </div>

        <!-- Submit Button -->
        <button
          type="submit"
          :disabled="isSubmitting"
          class="flex min-h-11 w-full cursor-pointer
                 items-center justify-center gap-2
                 rounded-md border-0 bg-[#233548]
                 p-2.5 text-sm font-medium text-white
                 transition-colors duration-200
                 enabled:hover:bg-[#354c63]
                 focus-visible:outline-2
                 focus-visible:outline-offset-2
                 focus-visible:outline-[#233548]
                 disabled:cursor-not-allowed
                 disabled:opacity-[0.65]"
        >

          <!-- Loading Spinner -->
          <span
            v-if="isSubmitting"
            class="h-4 w-4 animate-spin rounded-full
                   border-2 border-white/40 border-t-white
                   motion-reduce:animate-none"
            aria-hidden="true"
          ></span>

          {{
            isSubmitting
              ? 'Resetting Password...'
              : 'Reset Password'
          }}

        </button>

      </form>

    </div>

    <!-- Footer -->
    <div
      v-if="!isSuccess"
      class="mt-6 border-t border-gray-200 pt-5 text-center"
    >

      <NuxtLink
        to="/auth/login"
        class="inline-flex items-center justify-center
               gap-2 text-[13px] font-semibold
               text-[#233548] no-underline hover:underline"
      >
        <Icon
          name="lucide:arrow-left"
          size="16"
          aria-hidden="true"
        />

        Back to Sign In

      </NuxtLink>

    </div>

  </div>
</template>
