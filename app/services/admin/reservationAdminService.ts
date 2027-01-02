import { apiClient } from '~/services/api'
import type { ApiResponse } from '~/types/api'
import type { AdminPaginatedResponse, AdminReservation, ReservationStatus } from '~/types/admin'

// Backend: /reservations (docs/api.md — Reservations, front-desk scope)
export type ReservationAction = 'confirm' | 'cancel' | 'check-in' | 'check-out' | 'complete'

export const reservationAdminService = {
  async list(params: {
    bookingReference?: string
    guestName?: string
    status?: ReservationStatus | ''
    checkInDate?: string
    checkOutDate?: string
    page?: number
    size?: number
  }) {
    const body = await apiClient.get<ApiResponse<AdminPaginatedResponse<AdminReservation>>>(
      '/reservations',
      { params },
    )
    return body.data
  },
  async getById(bookingReference: string) {
    const body = await apiClient.get<ApiResponse<Record<string, unknown>>>(
      `/reservations/${encodeURIComponent(bookingReference)}`,
    )
    return body.data
  },
  async performAction(
    bookingReference: string,
    action: ReservationAction,
    payload?: Record<string, unknown>,
  ) {
    const body = await apiClient.post<ApiResponse<Record<string, unknown>>>(
      `/reservations/${encodeURIComponent(bookingReference)}/${action}`,
      payload ?? {},
    )
    return body.data
  },
}
