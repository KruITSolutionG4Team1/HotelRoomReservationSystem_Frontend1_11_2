import { apiClient } from '~/services/api'
import type { ApiResponse } from '~/types/api'
import type {
  AuthResponse,
  AuthTokens,
  LoginCredentials,
  RegisterData,
  RegisterResponse,
  ApiUser,
} from '~/types/auth'

const AUTH_ENDPOINTS = {
  login: '/auth/login',
  register: '/auth/register',
  logout: '/auth/logout',
  refresh: '/auth/refresh',
  me: '/auth/me',
  verifyEmail: '/auth/verify-email',
  resendVerification: '/auth/resend-verification',
  forgotPassword: '/auth/forgot-password',
  resetPassword: '/auth/reset-password',
} as const

// Public auth endpoints require a Cloudflare Turnstile token when the backend
// has TURNSTILE_ENABLED=true (sent as a header, not in the body).
const publicAuthConfig = (turnstileToken?: string | null) => ({
  isPublic: true as const,
  skipAuthHandling: true as const,
  headers: turnstileToken ? { 'X-Turnstile-Token': turnstileToken } : undefined,
})

export const authService = {
  login(credentials: LoginCredentials, turnstileToken?: string | null) {
    return apiClient.post<ApiResponse<AuthResponse>>(AUTH_ENDPOINTS.login, credentials, {
      ...publicAuthConfig(turnstileToken),
    })
  },

  register(payload: RegisterData, turnstileToken?: string | null) {
    return apiClient.post<ApiResponse<RegisterResponse>>(AUTH_ENDPOINTS.register, payload, {
      ...publicAuthConfig(turnstileToken),
    })
  },

  logout(refreshToken?: string | null) {
    return apiClient.post<ApiResponse<null>>(
      AUTH_ENDPOINTS.logout,
      refreshToken ? { refreshToken } : undefined,
      { skipAuthHandling: true },
    )
  },

  refresh(refreshToken: string) {
    return apiClient.post<ApiResponse<AuthTokens>>(
      AUTH_ENDPOINTS.refresh,
      { refreshToken },
      { isPublic: true, skipAuthHandling: true },
    )
  },

  getCurrentUser() {
    return apiClient.get<ApiResponse<ApiUser>>(AUTH_ENDPOINTS.me)
  },

  verifyEmail(token: string) {
    return apiClient.post<ApiResponse<{ message: string }>>(
      AUTH_ENDPOINTS.verifyEmail,
      { token },
      { isPublic: true, skipAuthHandling: true },
    )
  },

  resendVerification(email: string, turnstileToken?: string | null) {
    return apiClient.post<ApiResponse<{ message: string }>>(
      AUTH_ENDPOINTS.resendVerification,
      { email },
      publicAuthConfig(turnstileToken),
    )
  },

  forgotPassword(email: string, turnstileToken?: string | null) {
    return apiClient.post<ApiResponse<{ message: string }>>(
      AUTH_ENDPOINTS.forgotPassword,
      { email },
      publicAuthConfig(turnstileToken),
    )
  },

  resetPassword(token: string, newPassword: string) {
    return apiClient.post<ApiResponse<{ message: string }>>(
      AUTH_ENDPOINTS.resetPassword,
      { token, newPassword },
      { isPublic: true, skipAuthHandling: true },
    )
  },
}
