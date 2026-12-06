import axios, { type AxiosInstance } from 'axios'
import type { ApiRequestConfig, NormalizedApiError, ValidationErrors } from '~/types/api'

interface BackendErrorPayload {
  message?: string
  code?: string
  errors?: ValidationErrors
  validationErrors?: ValidationErrors
}

function buildNormalizedError(params: {
  status: number | null
  code: string
  message: string
  errors?: ValidationErrors | null
  raw: unknown
}): NormalizedApiError {
  const err = new Error(params.message) as NormalizedApiError
  const fieldErrors = params.errors ?? null

  err.name = 'ApiError'
  err.isApiError = true
  err.status = params.status
  err.code = params.code
  err.message = params.message
  err.errors = fieldErrors
  err.validationErrors = fieldErrors
  err.raw = params.raw

  return err
}

export function normalizeApiError(error: unknown): NormalizedApiError {
  if (
    error &&
    typeof error === 'object' &&
    'isApiError' in error &&
    (error as NormalizedApiError).isApiError === true
  ) {
    return error as NormalizedApiError
  }

  if (axios.isAxiosError(error)) {
    if (error.code === 'ECONNABORTED' || error.message?.toLowerCase().includes('timeout')) {
      return buildNormalizedError({
        status: null,
        code: 'TIMEOUT_ERROR',
        message: 'Request timed out. Please try again.',
        errors: null,
        raw: error,
      })
    }

    if (!error.response) {
      return buildNormalizedError({
        status: null,
        code: error.code || 'NETWORK_ERROR',
        message: 'Network error. Please check your internet connection.',
        errors: null,
        raw: error,
      })
    }

    const { status, data } = error.response
    const payload = (data && typeof data === 'object' ? data : {}) as BackendErrorPayload
    const backendMessage = payload.message?.trim()
    const fieldErrors = payload.errors ?? payload.validationErrors ?? null

    const statusMap: Record<number, { code: string; fallback: string }> = {
      400: { code: 'BAD_REQUEST', fallback: 'Invalid request.' },
      401: { code: 'UNAUTHORIZED', fallback: 'Unauthorized. Please log in again.' },
      403: { code: 'FORBIDDEN', fallback: 'You do not have permission to perform this action.' },
      404: { code: 'NOT_FOUND', fallback: 'The requested resource was not found.' },
      409: { code: 'CONFLICT', fallback: 'Conflict: this resource already exists or was modified.' },
      422: { code: 'VALIDATION_ERROR', fallback: 'Validation failed. Please check your input.' },
      500: { code: 'SERVER_ERROR', fallback: 'Internal server error. Please try again later.' },
    }

    const mapped = statusMap[status]

    return buildNormalizedError({
      status,
      code: payload.code || mapped?.code || `HTTP_${status}`,
      message: backendMessage || mapped?.fallback || error.message || 'An unexpected error occurred.',
      errors: fieldErrors,
      raw: data ?? error,
    })
  }

  return buildNormalizedError({
    status: null,
    code: 'UNKNOWN_ERROR',
    message: error instanceof Error ? error.message : 'An unexpected error occurred.',
    errors: null,
    raw: error,
  })
}

export function useApi(): AxiosInstance {
  const { $api } = useNuxtApp()
  return $api
}

export const apiClient = {
  get: <T = unknown>(url: string, config?: ApiRequestConfig) =>
    useApi().get<T>(url, config).then((res) => res.data),

  post: <T = unknown>(url: string, body?: unknown, config?: ApiRequestConfig) =>
    useApi().post<T>(url, body, config).then((res) => res.data),

  put: <T = unknown>(url: string, body?: unknown, config?: ApiRequestConfig) =>
    useApi().put<T>(url, body, config).then((res) => res.data),

  patch: <T = unknown>(url: string, body?: unknown, config?: ApiRequestConfig) =>
    useApi().patch<T>(url, body, config).then((res) => res.data),

  delete: <T = unknown>(url: string, config?: ApiRequestConfig) =>
    useApi().delete<T>(url, config).then((res) => res.data),
}