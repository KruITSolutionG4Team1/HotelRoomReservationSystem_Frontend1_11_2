import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { authService } from '~/services/authService'
import type { AuthResponse, LoginCredentials, RegisterData, User } from '~/types/auth'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const loading = ref(false)
  const accessToken = useCookie<string | null>('access_token', {
    default: () => null,
    sameSite: 'lax',
  })

  const isAuthenticated = computed(() => Boolean(accessToken.value))

  function extractToken(payload?: AuthResponse | null): string | null {
    if (!payload) return null
    return payload.access_token ?? payload.accessToken ?? payload.token ?? null
  }

  function setSession(payload: AuthResponse): void {
    const token = extractToken(payload)
    if (token) {
      accessToken.value = token
    }
    if (payload.user) {
      user.value = payload.user
    }
  }

  function clearSession(): void {
    accessToken.value = null
    user.value = null
  }

  async function login(credentials: LoginCredentials): Promise<AuthResponse> {
    loading.value = true
    try {
      const response = await authService.login(credentials)
      setSession(response.data)
      return response.data
    } finally {
      loading.value = false
    }
  }

  async function register(payload: RegisterData): Promise<AuthResponse> {
    loading.value = true
    try {
      const response = await authService.register(payload)
      setSession(response.data)
      return response.data
    } finally {
      loading.value = false
    }
  }

  async function fetchCurrentUser(): Promise<User | null> {
    if (!accessToken.value) return null

    loading.value = true
    try {
      const response = await authService.getCurrentUser()
      user.value = response.data
      return response.data
    } catch {
      clearSession()
      return null
    } finally {
      loading.value = false
    }
  }

  async function logout(): Promise<void> {
    loading.value = true
    try {
      if (accessToken.value) {
        await authService.logout()
      }
    } finally {
      clearSession()
      loading.value = false
    }
  }

  async function handleUnauthorized(): Promise<void> {
    clearSession()
    if (import.meta.client) {
      await navigateTo('/auth/login')
    }
  }

  return {
    user,
    accessToken,
    loading,
    isAuthenticated,
    setSession,
    clearSession,
    login,
    register,
    fetchCurrentUser,
    logout,
    handleUnauthorized,
  }
})