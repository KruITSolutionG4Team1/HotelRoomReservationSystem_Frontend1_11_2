import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { authService } from '~/services/authService'
import type {
  ApiUser,
  AuthResponse,
  AuthTokens,
  LoginCredentials,
  PortalRole,
  RegisterData,
  RegisterResponse,
  User,
} from '~/types/auth'

const cookieOptions = {
  default: () => null,
  sameSite: 'lax' as const,
}

// Backend role → portal role used by navigation and route guards
function mapPortalRole(user: ApiUser): PortalRole {
  switch (user.role) {
    case 'ADMIN':
      return 'HOTEL_ADMIN'
    case 'SUPER_ADMIN':
      return 'SUPER_ADMIN'
    case 'STAFF':
      if (user.staffDuty === 'FRONT_DESK') return 'FRONT_DESK'
      if (user.staffDuty === 'HOUSEKEEPING') return 'HOUSEKEEPING'
      return 'STAFF'
    case 'CUSTOMER':
    default:
      return 'CUSTOMER'
  }
}

function mapUser(raw: ApiUser): User {
  return { ...raw, role: mapPortalRole(raw) }
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const loading = ref(false)
  const accessToken = useCookie<string | null>('access_token', cookieOptions)
  const refreshToken = useCookie<string | null>('refresh_token', cookieOptions)

  const isAuthenticated = computed(() => Boolean(accessToken.value))

  function setSession(payload: AuthResponse): void {
    if (payload.accessToken) {
      accessToken.value = payload.accessToken
    }
    if (payload.refreshToken) {
      refreshToken.value = payload.refreshToken
    }
    if (payload.user) {
      user.value = mapUser(payload.user)
    }
  }

  function setTokens(tokens: AuthTokens): void {
    accessToken.value = tokens.accessToken
    refreshToken.value = tokens.refreshToken
  }

  function clearSession(): void {
    accessToken.value = null
    refreshToken.value = null
    user.value = null
  }

  async function login(credentials: LoginCredentials): Promise<User> {
    loading.value = true
    try {
      const response = await authService.login(credentials)
      setSession(response.data)
      return user.value as User
    } finally {
      loading.value = false
    }
  }

  // Registration does not create a session — email verification is required first.
  async function register(payload: RegisterData): Promise<RegisterResponse> {
    loading.value = true
    try {
      const response = await authService.register(payload)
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
      user.value = mapUser(response.data)
      return user.value
    } catch {
      clearSession()
      return null
    } finally {
      loading.value = false
    }
  }

  // Single-flight refresh: concurrent 401s share one refresh request.
  let refreshPromise: Promise<boolean> | null = null

  function refreshSession(): Promise<boolean> {
    const token = refreshToken.value
    if (!token) return Promise.resolve(false)

    if (!refreshPromise) {
      refreshPromise = (async () => {
        try {
          const response = await authService.refresh(token)
          setTokens(response.data)
          return true
        } catch {
          clearSession()
          return false
        } finally {
          refreshPromise = null
        }
      })()
    }

    return refreshPromise
  }

  async function logout(): Promise<void> {
    loading.value = true
    try {
      if (refreshToken.value) {
        await authService.logout(refreshToken.value)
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
    refreshToken,
    loading,
    isAuthenticated,
    setSession,
    clearSession,
    login,
    register,
    fetchCurrentUser,
    refreshSession,
    logout,
    handleUnauthorized,
  }
})
