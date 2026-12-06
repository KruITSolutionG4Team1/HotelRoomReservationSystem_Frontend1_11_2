
import type { AxiosInstance } from 'axios'
import type { AuthTokenProvider } from './api'

declare module 'axios' {
  export interface AxiosRequestConfig {
    skipAuthHandling?: boolean
  }

  export interface InternalAxiosRequestConfig {
    skipAuthHandling?: boolean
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
  }
}

declare module 'axios' {
  export interface AxiosRequestConfig {
    isPublic?: boolean
    skipAuthHandling?: boolean
  }
}

export {}
