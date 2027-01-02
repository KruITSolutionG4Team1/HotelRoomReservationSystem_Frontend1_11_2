import { computed, nextTick, ref } from 'vue'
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

  // "Remember me": when enabled the session cookies are rewritten with a
  // 30-day Max-Age so they survive a browser restart. Without it they stay
  // session cookies (cleared when the browser closes). The backend login
  // contract has no remember field, so this is handled entirely client-side.
  const REMEMBER_KEY = 'remember_me'
  const REMEMBER_MAX_AGE = 60 * 60 * 24 * 30

  function isRememberEnabled(): boolean {
    if (import.meta.server) return false
    return new RegExp(`(?:^|;\\s*)${REMEMBER_KEY}=1(?:;|$)`).test(document.cookie)
  }

  function setRemember(enabled: boolean): void {
    if (import.meta.server) return
    document.cookie = enabled
      ? `${REMEMBER_KEY}=1; path=/; max-age=${REMEMBER_MAX_AGE}; samesite=lax`
      : `${REMEMBER_KEY}=; path=/; max-age=0; samesite=lax`
  }

  // Re-write a token cookie with a Max-Age (matches Nuxt's useCookie encoding).
  function persistTokenCookie(name: string, value: string): void {
    if (import.meta.server || !isRememberEnabled()) return
    document.cookie = `${name}=${encodeURIComponent(JSON.stringify(value))}; path=/; max-age=${REMEMBER_MAX_AGE}; samesite=lax`
  }

  function persistSessionCookies(): void {
    if (accessToken.value) persistTokenCookie('access_token', accessToken.value)
    if (refreshToken.value) persistTokenCookie('refresh_token', refreshToken.value)
  }

  // Nuxt's useCookie writes the token from a queued watcher that runs after the
  // current synchronous block. Writing Max-Age here would be overwritten by that
  // session-scoped write, so defer past the flush to make the 30-day expiry stick.
  function schedulePersistSessionCookies(): void {
    if (import.meta.server) return
    nextTick(() => persistSessionCookies())
  }

  const isAuthenticated = computed(() => Boolean(accessToken.value))

  function setSession(payload: AuthResponse, remember = false): void {
    setRemember(remember)
    if (payload.accessToken) {
      accessToken.value = payload.accessToken
    }
    if (payload.refreshToken) {
      refreshToken.value = payload.refreshToken
    }
    if (payload.user) {
      user.value = mapUser(payload.user)
    }
    schedulePersistSessionCookies()
  }

  function setTokens(tokens: AuthTokens): void {
    accessToken.value = tokens.accessToken
    refreshToken.value = tokens.refreshToken
    schedulePersistSessionCookies()
  }

  function clearSession(): void {
    accessToken.value = null
    refreshToken.value = null
    user.value = null
    setRemember(false)
  }

  async function login(
    credentials: LoginCredentials,
    turnstileToken?: string,
    rememberMe = false,
  ): Promise<User> {
    loading.value = true
    try {
      const response = await authService.login(credentials, turnstileToken)
      setSession(response.data, rememberMe)
      return user.value as User
    } finally {
      loading.value = false
    }
  }

  // Registration does not create a session — email verification is required first.
  async function register(payload: RegisterData, turnstileToken?: string): Promise<RegisterResponse> {
    loading.value = true
    try {
      const response = await authService.register(payload, turnstileToken)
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
