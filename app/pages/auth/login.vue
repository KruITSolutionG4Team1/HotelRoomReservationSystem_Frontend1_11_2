<script setup lang="ts">
import { isNormalizedApiError } from '~/utils/normalizeApiError'
import { homeRouteForRole } from '~/utils/navigation'
import { useAuthStore } from '~/stores/authStore'

definePageMeta({
  layout: 'auth'
})

const route = useRoute()
const authStore = useAuthStore()

const email = ref('')
const password = ref('')
const rememberMe = ref(false)
const showPassword = ref(false)
const loading = ref(false)

const emailError = ref('')
const passwordError = ref('')
const errorMessage = ref('')

const turnstileToken = ref('')
const turnstileWidget = ref<{ reset: () => void } | null>(null)
const { isConfigured: turnstileEnabled } = useTurnstile()

// Validate form
const validateForm = () => {
  emailError.value = ''
  passwordError.value = ''
  errorMessage.value = ''

  let isValid = true

  // Email validation
  if (!email.value.trim()) {
    emailError.value = 'Email address is required.'
    isValid = false
  } else {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailPattern.test(email.value.trim())) {
      emailError.value = 'Please enter a valid email address.'
      isValid = false
    }
  }

  // Password validation
  if (!password.value.trim()) {
    passwordError.value = 'Password is required.'
    isValid = false
  } else if (password.value.trim().length < 8) {
    passwordError.value = 'Password must be at least 8 characters'
    isValid = false
  }

  return isValid
}

// Clear field errors while typing
const clearEmailError = () => {
  emailError.value = ''
  errorMessage.value = ''
}

const clearPasswordError = () => {
  passwordError.value = ''
  errorMessage.value = ''
}

// Handle login
const handlesLogin = async () => {
  if (!validateForm()) {
    return
  }

  if (turnstileEnabled.value && !turnstileToken.value) {
    errorMessage.value = 'Please complete the verification challenge.'
    turnstileWidget.value?.reset()
    return
  }

  loading.value = true
  errorMessage.value = ''

  try {
    const user = await authStore.login(
      {
        email: email.value.trim(),
        password: password.value,
      },
      turnstileToken.value,
      rememberMe.value,
    )

    const redirect = typeof route.query.redirect === 'string'
      ? route.query.redirect
      : ''

    await navigateTo(redirect || homeRouteForRole(user.role))
  } catch (error: unknown) {
    if (isNormalizedApiError(error)) {
      errorMessage.value = error.message
    } else if (error instanceof Error) {
      errorMessage.value = error.message
    } else {
      errorMessage.value = 'Invalid email or password.'
    }
  } finally {
    loading.value = false
  }
}
</script>


<template>
    <div class="
    w-full
    max-w-[600px]
    mx-auto
    my-4
    sm:my-6
    lg:my-10
    p-4
    sm:p-6
    md:p-8
    rounded-xl
    shadow-lg
    bg-[#ffffff]
  "
  >
    <div class="mb-6 border-b border-[#b3acac] pb-4">
        <p class="font-bold font-display text-2xl sm:text-4xl text-[#0d0e30]" >Welcome Back</p>
        <p class="text-[15px] text-gray-600 mt-4" >Sign in with your email and password. You will be redirected to your authorized portal.  </p>
    </div>

    <!-- Login Error -->
    <div
      v-if="errorMessage"
      class="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700"
      role="alert"
    >
      {{ errorMessage }}
    </div>

          <form @submit.prevent = "handlesLogin">
            <div class="relative">
              <label for="email" class="block text-gray-900 text-sm font-bold mb-2">Email Address</label>
              <div class="relative">
                <Icon name="ic:baseline-local-post-office" class="absolute left-3 top-[1.5rem] h-5 w-5 -translate-y-1/2 text-slate-500" aria-hidden="true" />
                <input type="email" v-model.trim="email" id="email" placeholder="name@stayhotel.com" class="w-full
                bg-[#fcfcfc]
                border border-[#e5e7eb]
                focus:outline-none
                focus:ring-2 focus:ring-blue-300
                py-3
                pl-10
                pr-11
                rounded-[7px]
                text-base">
                <p
                  v-if="emailError"
                  class="mt-1.5 text-sm text-red-600"
                >
                  {{ emailError }}
                </p>
              </div>
              </div>
              <div class="mt-4">
                <label for="password" class="block text-gray-900 text-sm font-bold mb-2">Password</label>
                <div class="relative ">
                    <Icon name="ic:baseline-lock" class="absolute left-3 top-[1.5rem] h-5 w-5 -translate-y-1/2 text-slate-500" aria-hidden="true" />
                    <input 
                    :type="showPassword ? 'text' : 'password'"
                    v-model="password" id="password" placeholder="Enter your password" class="w-full
                    bg-[#fcfcfc]
                    border border-[#e5e7eb]
                    focus:outline-none
                    focus:ring-2 focus:ring-blue-300
                    py-3
                    pl-10
                    pr-11
                    rounded-[7px]
                    text-base">
                    <button type="button" @click="showPassword = !showPassword"
                    class="absolute right-3 top-3 translate-y-0.5"
                    >
                        <Icon
                            :name="showPassword ? 'lucide:eye-off' : 'lucide:eye'"
                        />
                    </button>
                    <p
                v-if="passwordError"
                class="mt-1.5 text-sm text-red-600"
              >
                {{ passwordError }}
              </p>
                </div>
              </div>

              <div class="flex flex-wrap
                          items-center
                          justify-between
                          gap-3
                          mt-4">
                <div class="mt-4 flex items-center">
                  <input
                    type="checkbox"
                    id="remember"
                    name="remember"
                    value="yes"
                    v-model="rememberMe"
                    class="h-4 w-4 accent-blue-600"
                    />
                  <label for="remember" class="text-gray-700 text-sm ml-2 mt-0">Remember me</label>
                </div>
                <div>
                  <NuxtLink to="/auth/forgot-password" class="text-gray-700 text-sm underline block mt-4 hover:text-blue-600 duration-300">Forgot password?</NuxtLink>
                </div>
              </div>

              <div class="mt-6 mb-4">
                <CommonTurnstileWidget
                  ref="turnstileWidget"
                  v-model="turnstileToken"
                  action="login"
                  class="mb-4"
                />
                <button
                  type="submit"
                  :disabled="loading"
                  class="bg-[#12253a] text-white font-bold py-4 px-4 rounded-[7px] cursor-pointer active:scale-95 w-full hover:bg-[#0d1e30] transition duration-300 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {{ loading ? 'Signing in...' : 'Sign In' }}
                </button>
              </div>
          </form>

          <hr class="text-[#b3acac] my-4 not-odd mt-6" />

          <div class="mt-4 text-center">
            <p class="text-gray-700 text-sm">New guest at StayZen HOTEL ?<NuxtLink to="/auth/register" class="text-gray-900 ml-2.5 hover:text-blue-600 duration-300">Create Customer Account</NuxtLink></p>
            <p class="mt-1 text-gray-700 text-[13px]">Staff and Admin accounts are provisioned by authorized administrators.</p>
        </div>
    </div >
</template>

<style>



</style>
