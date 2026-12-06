import type { AxiosRequestConfig } from 'axios'

export type ValidationErrors = Record<string, string[]>

export interface ApiRequestConfig extends AxiosRequestConfig {
  isPublic?: boolean
  skipAuthHandling?: boolean
}

export interface ApiErrorResponse {
  status?: number
  code?: string
  message?: string
  errors?: Record<string, string[] | string>
  validationErrors?: ValidationErrors
  [key: string]: unknown
}

export interface NormalizedApiError extends Error {
  name: 'ApiError'
  isApiError: true
  status: number | null
  code: string | null
  message: string
  errors: ValidationErrors | null
  validationErrors: ValidationErrors | null
  raw: unknown
}

export interface AuthTokenProvider {
  getAccessToken: () => string | null | Promise<string | null>
}