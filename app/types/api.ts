export type ValidationErrors = Record<string, string[]>

export interface ApiResponse<T = unknown> {
  success: boolean
  message: string
  data: T
}
export interface ApiErrorResponse {
  success?: boolean
  message?: string
  code?: string
  errors?: ValidationErrors
}

export interface PaginatedResponse<T> {
  success: boolean
  message: string
  data: T[]
  meta: {
    current_page: number
    last_page: number
    per_page: number
    total: number
  }
}

export interface NormalizedApiError extends Error {
  isApiError: true
  status: number | null
  code: string
  message: string
  errors?: ValidationErrors | null
  validationErrors?: ValidationErrors | null
  raw?: unknown
}

export interface AuthTokenProvider {
  getAccessToken: () => string | null | undefined | Promise<string | null | undefined>
  refreshSession?: () => Promise<boolean>
  onUnauthorized?: () => void | Promise<void>
}

export type AuthSessionContract = AuthTokenProvider