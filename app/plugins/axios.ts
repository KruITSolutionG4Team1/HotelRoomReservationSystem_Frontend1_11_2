import axios, { type InternalAxiosRequestConfig } from 'axios'
import { normalizeApiError } from '~/utils/normalizeApiError'

function resolveBaseUrl(rawUrl: unknown): string {
  const cleaned = String(rawUrl || 'http://localhost:8000')
    .trim()
    .replace(/\/+$/, '')
    .replace(/\/api(?:\/v1)?$/, '')

  return `${cleaned}/api/v1`
}

export default defineNuxtPlugin((nuxtApp) => {
  const config = useRuntimeConfig()
  const baseURL = resolveBaseUrl(config.public.apiBaseUrl)
  const authMode = config.public.apiAuthMode

  const api = axios.create({
    baseURL,
    timeout: 15000,
    withCredentials: authMode === 'cookie',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
  })

  // Request interceptor
  api.interceptors.request.use(
    async (request: InternalAxiosRequestConfig) => {
      if (request.skipAuthHandling || request.isPublic) {
        request.headers.delete('Authorization')
        return request
      }

      if (authMode === 'bearer') {
        const token = await nuxtApp.$auth?.getAccessToken?.()

        if (token) {
          request.headers.set('Authorization', `Bearer ${token}`)
        } else {
          request.headers.delete('Authorization')
        }
      }

      return request
    },
    (error: unknown) => {
      return Promise.reject(normalizeApiError(error))
    }
  )

  // Response interceptor
  api.interceptors.response.use(
    (response) => response,
    (error: unknown) => {
      return Promise.reject(normalizeApiError(error))
    }
  )

  return {
    provide: {
      api,
    },
  }
})