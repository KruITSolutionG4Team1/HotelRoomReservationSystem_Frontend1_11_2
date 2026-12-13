import axios, { type AxiosInstance, type AxiosRequestConfig } from 'axios'
import type { AuthSessionContract } from '~/types/api'
import { normalizeApiError } from '~/utils/normalizeApiError'

let apiInstance: AxiosInstance | null = null
let authSession: AuthSessionContract | null = null

export const registerAuthSession = (provider: AuthSessionContract): void => {
  authSession = provider
}

const resolveBaseUrl = (rawBaseUrl: string): string => {
  const trimmed = rawBaseUrl.replace(/\/+$/, '')
  if (!trimmed) return '/api/v1'
  return trimmed.endsWith('/api/v1') ? trimmed : `${trimmed}/api/v1`
}

export const useApi = (): AxiosInstance => {
  if (apiInstance) {
    return apiInstance
  }

  const config = useRuntimeConfig()
  const baseURL = resolveBaseUrl(String(config.public.apiBaseUrl || ''))
  const withCredentials = Boolean(config.public.apiWithCredentials)

  apiInstance = axios.create({
    baseURL,
    timeout: 15000,
    withCredentials,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
  })

  apiInstance.interceptors.request.use((req) => {
    if (req.skipAuth || req.isPublic) {
      delete req.headers.Authorization
      return req
    }

    const token = authSession?.getAccessToken()
    if (token) {
      req.headers.Authorization = `Bearer ${token}`
    }

    return req
  })

  apiInstance.interceptors.response.use(
    (response) => response,
    async (error) => {
      const normalized = normalizeApiError(error)

      if (axios.isAxiosError(error)) {
        error.normalized = normalized
      }

      const skipAuthHandling = error?.config?.skipAuthHandling === true
      if (normalized.status === 401 && !skipAuthHandling && import.meta.client) {
        if (authSession?.onUnauthorized) {
          await authSession.onUnauthorized()
        }
      }

      return Promise.reject(normalized)
    }
  )

  return apiInstance
}

export const apiClient = {
  get: <T = unknown>(url: string, config?: AxiosRequestConfig) =>
    useApi().get<T>(url, config).then((res) => res.data),
  post: <T = unknown>(url: string, body?: unknown, config?: AxiosRequestConfig) =>
    useApi().post<T>(url, body, config).then((res) => res.data),
  put: <T = unknown>(url: string, body?: unknown, config?: AxiosRequestConfig) =>
    useApi().put<T>(url, body, config).then((res) => res.data),
  patch: <T = unknown>(url: string, body?: unknown, config?: AxiosRequestConfig) =>
    useApi().patch<T>(url, body, config).then((res) => res.data),
  delete: <T = unknown>(url: string, config?: AxiosRequestConfig) =>
    useApi().delete<T>(url, config).then((res) => res.data),
}