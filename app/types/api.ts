import 'axios'

export interface NormalizedApiError {
  status: number | null
  code: string
  message: string
  validationErrors: Record<string, string[]>
  raw: unknown
}

export interface ApiResponse<T = unknown> {
  success: boolean
  message: string
  data: T
}

export interface ApiErrorResponse {
  success?: false
  code?: string
  message?: string
  errors?: Record<string, string[] | string>
  statusCode?: number
}

export interface AuthSessionContract {
  getAccessToken: () => string | null | undefined
  onUnauthorized?: () => void | Promise<void>
}

declare module 'axios' {
  export interface AxiosRequestConfig {
    skipAuth?: boolean
    skipAuthHandling?: boolean
  }

  export interface InternalAxiosRequestConfig {
    skipAuth?: boolean
    skipAuthHandling?: boolean
  }

  export interface AxiosError {
    normalized?: NormalizedApiError
  }
}