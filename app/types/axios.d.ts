import 'axios'
import type { AxiosInstance } from 'axios'
import type { AuthTokenProvider, NormalizedApiError } from '~/types/api'

declare module 'axios' {
  export interface AxiosRequestConfig {
    isPublic?: boolean
    skipAuth?: boolean
    skipAuthHandling?: boolean
    _retry?: boolean
  }

  export interface InternalAxiosRequestConfig {
    isPublic?: boolean
    skipAuth?: boolean
    skipAuthHandling?: boolean
    _retry?: boolean
  }

  export interface AxiosError {
    normalized?: NormalizedApiError
  }
}

declare module '#app' {
  interface NuxtApp {
    $api: AxiosInstance
    $auth?: AuthTokenProvider
  }
}

declare module 'vue' {
  interface ComponentCustomProperties {
    $api: AxiosInstance
    $auth?: AuthTokenProvider
  }
}

export {}