import { apiClient } from '~/services/api'
import type { ApiResponse } from '~/types/api'
import type { AuthResponse, LoginCredentials, RegisterData, User } from '~/types/auth'

const AUTH_ENDPOINTS = {
  login: '/auth/login',
  register: '/auth/register',
  logout: '/auth/logout',
  me: '/auth/me',
  refresh: '/auth/refresh',
} as const

export const authService = {
  login(credentials: LoginCredentials) {
    return apiClient.post<ApiResponse<AuthResponse>>(AUTH_ENDPOINTS.login, credentials, {
      isPublic: true,
      skipAuthHandling: true,
    })
  },

  register(payload: RegisterData) {
    return apiClient.post<ApiResponse<AuthResponse>>(AUTH_ENDPOINTS.register, payload, {
      isPublic: true,
      skipAuthHandling: true,
    })
  },

  logout() {
    return apiClient.post<ApiResponse<null>>(AUTH_ENDPOINTS.logout, undefined, {
      skipAuthHandling: true,
    })
  },

  getCurrentUser() {
    return apiClient.get<ApiResponse<User>>(AUTH_ENDPOINTS.me)
  },

  refreshToken() {
    return apiClient.post<ApiResponse<AuthResponse>>(AUTH_ENDPOINTS.refresh, undefined, {
      skipAuthHandling: true,
    })
  },
}