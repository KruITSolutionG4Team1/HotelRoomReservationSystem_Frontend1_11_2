import axios from 'axios'
import type { AxiosError, InternalAxiosRequestConfig } from 'axios'
import type { ApiErrorResponse } from '~/types/api'
import { useToast } from '~/composables/useToast'

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()
  const toast = useToast()

  const token = useCookie<string | null>('hotel_access_token', {
    default: () => null,
    sameSite: 'lax',
    secure: import.meta.env.PROD,
    path: '/',
  })

  const api = axios.create({
    baseURL: String(config.public.apiBaseUrl || ''),
    timeout: 15000,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
  })

  api.interceptors.request.use(
    (request: InternalAxiosRequestConfig) => {
      if (token.value) {
        request.headers.Authorization = `Bearer ${token.value}`
      }
      return request
    },
    (error: AxiosError) => Promise.reject(error)
  )

  api.interceptors.response.use(
    (response) => response,
    (error: AxiosError<ApiErrorResponse>) => {
      if (!error.response) {
        toast.error('Cannot connect to server. Please check your internet connection.')
        return Promise.reject(error)
      }

      const status = error.response.status
      const message = error.response.data?.message

      switch (status) {
        case 400:
          toast.error(message || 'Invalid request.')
          break
        case 401:
          if (!error.config?.skipAuthHandling) {
            token.value = null
          }
          toast.error(message || 'Your session has expired. Please login again.')
          break
        case 403:
          toast.error(message || 'You do not have permission.')
          break
        case 404:
          toast.error(message || 'Requested resource was not found.')
          break
        case 422:
          toast.error(message || 'Please check your submitted information.')
          break
        case 500:
          toast.error('Internal server error. Please try again later.')
          break
        default:
          toast.error(message || 'Something went wrong!')
      }

      return Promise.reject(error)
    }
  )

  return {
    provide: {
      api,
    },
  }
})