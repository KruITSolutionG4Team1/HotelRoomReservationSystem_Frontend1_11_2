import axios from 'axios'
import type { NormalizedApiError, ValidationErrors } from '~/types/api'

interface BackendErrorPayload {
  message?: unknown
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

export function isNormalizedApiError(error: unknown): error is NormalizedApiError {
  return (
    Boolean(error) &&
    typeof error === 'object' &&
    'isApiError' in (error as object) &&
    (error as NormalizedApiError).isApiError === true
  )
}

export function normalizeApiError(error: unknown): NormalizedApiError {
  if (isNormalizedApiError(error)) {
    return error
  }

  if (axios.isAxiosError(error)) {
    if (
      error.code === 'ECONNABORTED' ||
      error.code === 'ETIMEDOUT' ||
      error.message?.toLowerCase().includes('timeout')
    ) {
      return buildNormalizedError({
        status: null,
        code: 'TIMEOUT_ERROR',
        message: 'Request timed out. Please try again.',
        errors: null,
        raw: error,
      })
    }

    if (!error.response) {
      const code = !error.code || error.code === 'ERR_NETWORK' ? 'NETWORK_ERROR' : error.code
      return buildNormalizedError({
        status: null,
        code,
        message: 'Network error. Please check your internet connection.',
        errors: null,
        raw: error,
      })
    }

    const { status, data } = error.response
    const payload = (data && typeof data === 'object' ? data : {}) as BackendErrorPayload
    const backendMessage = typeof payload.message === 'string' ? payload.message.trim() : ''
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

    const mapped = statusMap[status] ?? (status >= 500 ? statusMap[500] : undefined)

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