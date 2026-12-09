
<script setup lang="ts">
import { isValidEmail } from '~/utils/validators'

// Reuse existing authentication layout
definePageMeta({
  layout: 'auth'
})

// Browser page title
useHead({
  title: 'Email Verification | StayZen Hotel'
})

// 1. Get verification token from URL
const route = useRoute()

const token = computed(() => {
  return typeof route.query.token === 'string'
    ? route.query.token
    : ''
})

// 2. Development mode
const isDevelopment = import.meta.dev

// 3. Verification states
type VerificationStatus =
  | 'pending'
  | 'verifying'
  | 'success'
  | 'failed'
  | 'expired'
  | 'unavailable'

const verificationStatus =
  ref<VerificationStatus>('pending')

// 4. Resend form state
const email = ref<string>('')
const emailError = ref<string>('')

// 5. Message states
const successMessage = ref<string>('')
const errorMessage = ref<string>('')

// 6. Resend loading state
const isResending = ref<boolean>(false)
const showResendForm = ref<boolean>(false)

// Prevent outdated verification responses
let verificationAttempt = 0

// 7. Temporary Mock Verification API
async function mockVerifyEmail(
  verificationToken: string
): Promise<VerificationStatus> {

  if (!isDevelopment) {
    return 'unavailable'
  }

  // Simulate API processing time
  await new Promise(resolve => setTimeout(resolve, 1500))

  // Simulate expired verification token
  if (verificationToken === 'expired-token') {
    return 'expired'
  }

  // Simulate API failure
  if (verificationToken === 'error-token') {
    throw new Error('Simulated verification error.')
  }

  // Simulate successful verification
  if (verificationToken === 'demo-token') {
    return 'success'
  }

  // Invalid verification token
  return 'failed'
}

// 8. Handle email verification
async function verifyEmail() {

  const attempt = ++verificationAttempt

  successMessage.value = ''
  errorMessage.value = ''
  showResendForm.value = false

  // Disable mock verification in production
  if (!isDevelopment) {
    verificationStatus.value = 'unavailable'
    return
  }

  const currentToken = token.value

  // No verification link provided
  if (!currentToken) {
    verificationStatus.value = 'pending'
    return
  }

  // Start verification
  verificationStatus.value = 'verifying'

  try {

    const response =
      await mockVerifyEmail(currentToken)

    // Ignore outdated responses
    if (attempt !== verificationAttempt) {
      return
    }

    verificationStatus.value = response

  } catch {

    if (attempt !== verificationAttempt) {
      return
    }

    verificationStatus.value = 'failed'

    errorMessage.value =
      'Unable to verify your email. Please try again.'

  }
}

// Automatically verify when page opens
onMounted(() => {

  // Read optional email from URL
  if (typeof route.query.email === 'string') {
    email.value = route.query.email
  }

  verifyEmail()
})

// Recheck verification if token changes
watch(token, () => {
  verifyEmail()
})

// 9. Validate email for resend request
function validateEmail(): boolean {

  emailError.value = ''

  const value = email.value.trim()

  // Required validation
  if (!value) {
    emailError.value = 'Email address is required.'
    return false
  }

  // Email format validation
  if (!isValidEmail(value)) {
    emailError.value =
      'Please enter a valid email address.'

    return false
  }

  return true
}

// 10. Revalidate when customer edits email
function handleEmailInput() {

  successMessage.value = ''
  errorMessage.value = ''

  if (emailError.value) {
    validateEmail()
  }
}

// 11. Open resend form
function openResendForm() {

  emailError.value = ''
  successMessage.value = ''
  errorMessage.value = ''

  showResendForm.value = true
}

// 12. Close resend form
function closeResendForm() {

  if (isResending.value) return

  showResendForm.value = false

  emailError.value = ''
  successMessage.value = ''
  errorMessage.value = ''
}

// 13. Temporary Mock Resend API
async function mockResendVerification(
  payload: { email: string }
) {

  if (!isDevelopment) {
    throw new Error('Verification is unavailable.')
  }

  // Simulate API response time
  await new Promise(resolve => setTimeout(resolve, 1500))

  // Simulate API failure
  if (
    payload.email.toLowerCase() ===
    'error@example.com'
  ) {
    throw new Error('Simulated server error.')
  }

  return {
    message:
      'Test resend request successful. No real verification email has been sent.'
  }
}

// 14. Handle resend submission
async function handleResend() {

  // Prevent duplicate requests
  if (isResending.value) return

  successMessage.value = ''
  errorMessage.value = ''

  // Validate email
  if (!validateEmail()) {
    return
  }

  if (!isDevelopment) {
    errorMessage.value =
      'Email verification is currently unavailable.'
    return
  }

  // Start loading
  isResending.value = true

  try {

    const payload = {
      email: email.value.trim()
    }

    // Temporary Mock API request
    const response =
      await mockResendVerification(payload)

    successMessage.value = response.message

  } catch {

    errorMessage.value =
      'Unable to resend verification email. Please try again.'

  } finally {

    // Stop loading
    isResending.value = false

  }
}
</script>

<template>

  <!-- Email Verification Card -->
  <div
    class="box-border w-full max-w-[450px]
           rounded-[10px] border border-gray-200
           bg-white p-6 min-[481px]:p-8"
  >

    <!-- Development Notice -->
    <div
      v-if="isDevelopment"
      class="mb-5 rounded-md border border-gray-200
             bg-gray-50 px-3 py-2.5 text-xs
             leading-normal text-gray-500"
    >
      Development mode — email verification is simulated.
    </div>

    <!-- 1. Backend Unavailable State -->
    <div
      v-if="verificationStatus === 'unavailable'"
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
        class="mb-3 font-[display,serif] text-[28px]
               font-semibold leading-[1.2] text-[#233548]
               min-[481px]:text-[34px]"
      >
        Verification Unavailable
      </h1>

      <p class="text-[13px] leading-[1.7] text-gray-500">
        Email verification is currently unavailable.
        Please try again later.
      </p>

    </div>

    <!-- 2. Verification in Progress -->
    <div
      v-else-if="verificationStatus === 'verifying'"
      class="py-5 text-center"
      role="status"
      aria-live="polite"
    >

      <div
        class="mx-auto mb-6 h-12 w-12
               animate-spin rounded-full
               border-4 border-gray-200
               border-t-[#233548]
               motion-reduce:animate-none"
        aria-hidden="true"
      ></div>

      <h1
        class="mb-3 font-[display,serif] text-[28px]
               font-semibold leading-[1.2] text-[#233548]
               min-[481px]:text-[34px]"
      >
        Verifying Your Email
      </h1>

      <p class="text-[13px] leading-[1.7] text-gray-500">
        Please wait while we verify your email address.
      </p>

    </div>

    <!-- 3. Verification Successful -->
    <div
      v-else-if="verificationStatus === 'success'"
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
          name="lucide:mail-check"
          size="28"
          aria-hidden="true"
        />
      </div>

      <!-- Success Heading -->
      <h1
        class="mb-3 font-[display,serif] text-[28px]
               font-semibold leading-[1.2] text-[#233548]
               min-[481px]:text-[34px]"
      >
        Email Verified Successfully
      </h1>

      <p class="text-[13px] leading-[1.7] text-gray-500">
        Your test email verification was successful.
        No real account has been verified.
      </p>

      <!-- Continue to Login -->
      <NuxtLink
        to="/auth/login"
        class="mt-6 flex min-h-11 w-full
               items-center justify-center rounded-md
               bg-[#233548] px-3 py-2.5 text-sm
               font-medium text-white no-underline
               transition-colors hover:bg-[#354c63]
               focus-visible:outline-2
               focus-visible:outline-offset-2
               focus-visible:outline-[#233548]"
      >
        Continue to Sign In
      </NuxtLink>

    </div>

    <!-- 4. Resend Verification Form -->
    <div v-else-if="showResendForm">

      <!-- Email Icon -->
      <div
        class="mb-5 flex h-[54px] w-[54px]
               items-center justify-center rounded-[10px]
               bg-[#edf0f4] text-[#233548]"
      >
        <Icon
          name="lucide:mail"
          size="28"
          aria-hidden="true"
        />
      </div>

      <!-- Resend Header -->
      <div class="mb-6">

        <h1
          class="mb-3 font-[display,serif] text-[28px]
                 font-semibold leading-[1.2] text-[#233548]
                 min-[481px]:text-[34px]"
        >
          Resend Verification Email
        </h1>

        <p class="text-[13px] leading-[1.7] text-gray-500">
          Enter your registered email address to
          request a new verification link.
        </p>

      </div>

      <!-- Success Message -->
      <div
        v-if="successMessage"
        class="mb-4 rounded-md border border-[#bbdfc8]
               bg-green-50 p-3 text-[13px]
               leading-[1.6] text-green-800"
        role="status"
      >
        <strong class="font-semibold">
          Request successful
        </strong>

        <p class="mt-[5px]">
          {{ successMessage }}
        </p>
      </div>

      <!-- Error Message -->
      <div
        v-if="errorMessage"
        class="mb-4 rounded-md border border-red-200
               bg-red-50 p-3 text-[13px]
               leading-[1.6] text-red-700"
        role="alert"
      >
        {{ errorMessage }}
      </div>

      <!-- Resend Form -->
      <form
        @submit.prevent="handleResend"
        novalidate
        :aria-busy="isResending"
      >

        <!-- Email Address -->
        <div class="mb-5 min-w-0">

          <label
            for="email"
            class="mb-1.5 block text-[13px]
                   font-medium text-gray-700"
          >
            Email Address
          </label>

          <input
            id="email"
            v-model.trim="email"
            name="email"
            type="email"
            placeholder="example@gmail.com"
            autocomplete="email"
            required
            :disabled="isResending"
            :aria-invalid="!!emailError"
            :aria-describedby="
              emailError ? 'email-error' : undefined
            "
            @input="handleEmailInput"
            class="box-border h-11 w-full rounded-md
                   border bg-[#fcfcfc] px-3 py-2.5
                   text-[13px] text-[#233548]
                   outline-none transition duration-200
                   placeholder:text-gray-400
                   focus:ring-[3px]
                   disabled:cursor-not-allowed
                   disabled:bg-gray-100"
            :class="
              emailError
                ? 'border-[#dc3545] focus:border-[#dc3545] focus:ring-[#dc3545]/10'
                : 'border-gray-200 focus:border-[#233548] focus:ring-[#233548]/10'
            "
          />

          <!-- Field Validation Error -->
          <p
            id="email-error"
            class="mt-1.5 text-xs leading-normal
                   text-red-700 [overflow-wrap:anywhere]
                   empty:mt-0"
            aria-live="polite"
          >
            {{ emailError }}
          </p>

        </div>

        <!-- Resend Button -->
        <button
          type="submit"
          :disabled="isResending"
          class="flex min-h-11 w-full cursor-pointer
                 items-center justify-center gap-2
                 rounded-md border-0 bg-[#233548]
                 px-3 py-2.5 text-sm font-medium
                 text-white transition-colors
                 enabled:hover:bg-[#354c63]
                 focus-visible:outline-2
                 focus-visible:outline-offset-2
                 focus-visible:outline-[#233548]
                 disabled:cursor-not-allowed
                 disabled:opacity-[0.65]"
        >

          <!-- Loading Spinner -->
          <span
            v-if="isResending"
            class="h-4 w-4 animate-spin rounded-full
                   border-2 border-white/40
                   border-t-white
                   motion-reduce:animate-none"
            aria-hidden="true"
          ></span>

          {{
            isResending
              ? 'Sending...'
              : 'Resend Verification Email'
          }}

        </button>

        <!-- Cancel Resend -->
        <button
          type="button"
          :disabled="isResending"
          @click="closeResendForm"
          class="mt-3 w-full cursor-pointer
                 rounded-md border border-gray-200
                 bg-white px-3 py-2.5 text-sm
                 font-medium text-[#233548]
                 hover:bg-gray-50
                 disabled:cursor-not-allowed
                 disabled:opacity-50"
        >
          Cancel
        </button>

      </form>

    </div>

    <!-- 5. Expired Verification Link -->
    <div
      v-else-if="verificationStatus === 'expired'"
      class="text-center"
    >

      <!-- Expired Icon -->
      <div
        class="mx-auto mb-5 flex h-[54px] w-[54px]
               items-center justify-center rounded-[10px]
               bg-amber-50 text-amber-700"
      >
        <Icon
          name="lucide:clock"
          size="28"
          aria-hidden="true"
        />
      </div>

      <h1
        class="mb-3 font-[display,serif] text-[28px]
               font-semibold leading-[1.2] text-[#233548]
               min-[481px]:text-[34px]"
      >
        Verification Link Expired
      </h1>

      <p
        role="alert"
        class="text-[13px] leading-[1.7] text-gray-500"
      >
        Your email verification link has expired.
        Please request a new verification email.
      </p>

      <!-- Resend Verification Button -->
      <button
        type="button"
        @click="openResendForm"
        class="mt-6 flex min-h-11 w-full
               cursor-pointer items-center justify-center
               rounded-md bg-[#233548] px-3 py-2.5
               text-sm font-medium text-white
               transition-colors hover:bg-[#354c63]"
      >
        Resend Verification Email
      </button>

    </div>

    <!-- 6. Verification Failed -->
    <div
      v-else-if="verificationStatus === 'failed'"
      class="text-center"
    >

      <!-- Error Icon -->
      <div
        class="mx-auto mb-5 flex h-[54px] w-[54px]
               items-center justify-center rounded-[10px]
               bg-red-50 text-red-700"
      >
        <Icon
          name="lucide:alert-circle"
          size="28"
          aria-hidden="true"
        />
      </div>

      <h1
        class="mb-3 font-[display,serif] text-[28px]
               font-semibold leading-[1.2] text-[#233548]
               min-[481px]:text-[34px]"
      >
        Verification Failed
      </h1>

      <p
        role="alert"
        class="text-[13px] leading-[1.7] text-gray-500"
      >
        {{
          errorMessage ||
          'This verification link is invalid. Please request a new verification email.'
        }}
      </p>

      <!-- Retry Verification -->
      <button
        v-if="errorMessage"
        type="button"
        @click="verifyEmail"
        class="mt-6 flex min-h-11 w-full
               cursor-pointer items-center justify-center
               rounded-md border border-gray-200
               bg-white px-3 py-2.5 text-sm
               font-medium text-[#233548]
               hover:bg-gray-50"
      >
        Try Again
      </button>

      <!-- Resend Verification -->
      <button
        type="button"
        @click="openResendForm"
        class="mt-4 flex min-h-11 w-full
               cursor-pointer items-center justify-center
               rounded-md bg-[#233548] px-3 py-2.5
               text-sm font-medium text-white
               transition-colors hover:bg-[#354c63]"
      >
        Resend Verification Email
      </button>

    </div>

    <!-- 7. Pending Verification / Check Email -->
    <div
      v-else
      class="text-center"
    >

      <!-- Mail Icon -->
      <div
        class="mx-auto mb-5 flex h-[54px] w-[54px]
               items-center justify-center rounded-[10px]
               bg-[#edf0f4] text-[#233548]"
      >
        <Icon
          name="lucide:mail"
          size="28"
          aria-hidden="true"
        />
      </div>

      <h1
        class="mb-3 font-[display,serif] text-[28px]
               font-semibold leading-[1.2] text-[#233548]
               min-[481px]:text-[34px]"
      >
        Check Your Email
      </h1>

      <p class="text-[13px] leading-[1.7] text-gray-500">
        Please open the verification link sent
        to your registered email address.
      </p>

      <p class="mt-3 text-xs text-gray-500">
        Didn't receive a verification email?
      </p>

      <!-- Resend Verification -->
      <button
        type="button"
        @click="openResendForm"
        class="mt-6 flex min-h-11 w-full
               cursor-pointer items-center justify-center
               rounded-md bg-[#233548] px-3 py-2.5
               text-sm font-medium text-white
               transition-colors hover:bg-[#354c63]"
      >
        Resend Verification Email
      </button>

    </div>

    <!-- Footer -->
    <div
      v-if="
        verificationStatus !== 'verifying' &&
        verificationStatus !== 'success'
      "
      class="mt-6 border-t border-gray-200
             pt-5 text-center"
    >

      <NuxtLink
        to="/auth/login"
        class="inline-flex items-center justify-center
               gap-2 text-[13px] font-semibold
               text-[#233548] no-underline
               hover:underline"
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
