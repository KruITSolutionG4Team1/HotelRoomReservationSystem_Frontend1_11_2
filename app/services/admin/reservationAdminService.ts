import { useApi } from '~/composables/useApi'
import type { AdminReservation, AdminPaginatedResponse } from '~/types/admin'

export const reservationAdminService = {
  async list(params: { search?: string; status?: string; page?: number; limit?: number }) {
    const api = useApi()
    const { data } = await api.get<AdminPaginatedResponse<AdminReservation>>('/admin/reservations', { params })
    return data
  },
  async getById(bookingId: string) {
    const api = useApi()
    const { data } = await api.get<AdminReservation>(`/admin/reservations/${bookingId}`)
    return data
  },
  async performAction(bookingId: string, action: string, reason?: string) {
    const api = useApi()
    const { data } = await api.post<AdminReservation>(`/admin/reservations/${bookingId}/actions`, {
      action,
      reason,
    })
    return data
  },
}