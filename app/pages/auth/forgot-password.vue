
<script setup lang="ts">
import { isValidEmail } from '~/utils/validators'

// Reuse existing authentication layout
definePageMeta({
  layout: 'auth'
})

// Browser page title
useHead({
  title: 'Forgot Password | StayZen Hotel'
})

// 1. Form State
const email = ref<string>('')

// 2. Error and Success States
const emailError = ref<string>('')
const successMessage = ref<string>('')
const errorMessage = ref<string>('')

// 3. Submission State
const isSubmitting = ref<boolean>(false)

// 4. Email Validation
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
    emailError.value = 'Please enter a valid email address.'
    return false
  }

  return true
}

// 5. Revalidate when user edits email
function handleEmailInput() {
  successMessage.value = ''
  errorMessage.value = ''

  if (emailError.value) {
    validateEmail()
  }
}

// 6. Temporary Mock API
// Remove when the real Backend API is ready.
async function mockForgotPassword(payload: { email: string }) {

  // Simulate API processing time
  await new Promise(resolve => setTimeout(resolve, 1500))

  // Simulate API failure for testing
  if (payload.email.toLowerCase() === 'error@example.com') {
    throw new Error('Simulated server error.')
  }

  // Simulate successful response
  return {
    message:
      'Test request successful. No real password reset email has been sent.'
  }
}

// 7. Form Submission
async function handleSubmit() {

  // Prevent duplicate submissions
  if (isSubmitting.value) return

  // Clear previous messages
  emailError.value = ''
  successMessage.value = ''
  errorMessage.value = ''

  // Validate email before submission
  if (!validateEmail()) {
    return
  }

  // Start loading
  isSubmitting.value = true

  try {

    // Prepare request payload
    const payload = {
      email: email.value.trim()
    }

    // Temporary Mock API request
    const response = await mockForgotPassword(payload)

    // Display success message
    successMessage.value = response.message

  } catch (error: unknown) {

    // Display failure message
    errorMessage.value =
      'Unable to process your request. Please try again.'

  } finally {

    // Stop loading
    isSubmitting.value = false

  }
}
</script>

<template>

  <!-- Forgot Password Card -->
  <div
    class="
      box-border
      w-full
      max-w-[450px]
      rounded-[10px]
      border
      border-gray-200
      bg-white
      p-10
      min-[481px]:p-8
    "
  >

    <!-- Password Recovery Icon -->
    <div
      class="
        mb-5
        flex
        h-[54px]
        w-[54px]
        items-center
        justify-center
        rounded-[10px]
        bg-[#edf0f4]
        text-[#233548]
      "
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <circle cx="8" cy="15" r="5" />
        <path d="m12 12 9-9" />
        <path d="m18 6 3 3" />
        <path d="m15 9 3 3" />
      </svg>
    </div>

    <!-- Header -->
    <div class="mb-6">

      <h1
        class="
          mb-3
          font-[display,serif]
          text-[28px]
          font-semibold
          leading-[1.2]
          text-[#233548]
          min-[481px]:text-[34px]
        "
      >
        Forgot Password?
      </h1>

      <p
        class="
          m-0
          text-[13px]
          leading-[1.7]
          text-gray-500
        "
      >
        Enter your registered email address
        to receive password recovery instructions.
      </p>

    </div>

    <!-- Temporary Development Notice -->
    <div
      class="
        mb-4
        rounded-md
        border
        border-gray-200
        bg-gray-50
        px-3
        py-2.5
        text-xs
        leading-normal
        text-gray-500
      "
    >
      Development mode — password recovery is simulated.
    </div>

    <!-- Success Message -->
    <div
      v-if="successMessage"
      class="
        mb-4
        rounded-md
        border
        border-[#bbdfc8]
        bg-green-50
        p-3
        text-[13px]
        leading-[1.6]
        text-green-800
      "
      role="status"
    >
      <strong class="font-semibold">
        Request successful
      </strong>

      <p class="mt-[5px] mb-0">
        {{ successMessage }}
      </p>
    </div>

    <!-- API Error Message -->
    <div
      v-if="errorMessage"
      class="
        mb-4
        rounded-md
        border
        border-red-200
        bg-red-50
        p-3
        text-[13px]
        leading-[1.6]
        text-red-700
      "
      role="alert"
    >
      {{ errorMessage }}
    </div>

    <!-- Forgot Password Form -->
    <form
      @submit.prevent="handleSubmit"
      novalidate
      :aria-busy="isSubmitting"
    >

      <!-- Email Address -->
      <div class="mb-5 min-w-0">

        <label
          for="email"
          class="
            mb-1.5
            block
            text-[13px]
            font-medium
            text-gray-700
          "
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
          :disabled="isSubmitting"
          :aria-invalid="!!emailError"
          :aria-describedby="
            emailError ? 'email-error' : undefined
          "
          @input="handleEmailInput"
          class="
            box-border
            h-11
            w-full
            rounded-md
            border
            bg-[#fcfcfc]
            px-3
            py-2.5
            text-[13px]
            text-[#233548]
            outline-none
            transition
            duration-200
            placeholder:text-gray-400
            focus:ring-[3px]
            disabled:cursor-not-allowed
            disabled:bg-gray-100
          "
          :class="
            emailError
              ? 'border-[#dc3545] focus:border-[#dc3545] focus:ring-[#dc3545]/10'
              : 'border-gray-200 focus:border-[#233548] focus:ring-[#233548]/10'
          "
        />

        <!-- Field-level Validation Message -->
        <p
          id="email-error"
          class="
            mt-1.5
            mb-0
            text-xs
            leading-normal
            text-red-700
            [overflow-wrap:anywhere]
            empty:mt-0
          "
          aria-live="polite"
        >
          {{ emailError }}
        </p>

      </div>

      <!-- Submit Button -->
      <button
        type="submit"
        :disabled="isSubmitting"
        class="
          flex
          min-h-11
          w-full
          cursor-pointer
          items-center
          justify-center
          gap-2
          rounded-md
          border-0
          bg-[#233548]
          p-2.5
          text-sm
          font-medium
          text-white
          transition-colors
          duration-200
          enabled:hover:bg-[#354c63]
          focus-visible:outline-2
          focus-visible:outline-offset-2
          focus-visible:outline-[#233548]
          disabled:cursor-not-allowed
          disabled:opacity-[0.65]
        "
      >

        <!-- Loading Spinner -->
        <span
          v-if="isSubmitting"
          class="
            h-4
            w-4
            animate-spin
            rounded-full
            border-2
            border-white/40
            border-t-white
            motion-reduce:animate-none
          "
          aria-hidden="true"
        ></span>

        {{
          isSubmitting
            ? 'Sending...'
            : 'Send Reset Link'
        }}

      </button>

    </form>

    <!-- Footer -->
    <div
      class="
        mt-6
        border-t
        border-gray-200
        pt-5
        text-center
      "
    >

      <NuxtLink
        to="/auth/login"
        class="
          inline-flex
          items-center
          justify-center
          gap-2
          text-[13px]
          font-semibold
          text-[#233548]
          no-underline
          hover:underline
        "
      >

        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="m12 19-7-7 7-7" />
          <path d="M19 12H5" />
        </svg>

        Back to Sign In

      </NuxtLink>

    </div>

  </div>
</template>
