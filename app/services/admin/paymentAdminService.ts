import { useApi } from '~/composables/useApi'
import type { AdminPaymentRecord, AdminPaginatedResponse, AdminPaymentStatus } from '~/types/admin'

export const paymentAdminService = {
  async list(params: { search?: string; status?: AdminPaymentStatus | ''; page?: number; limit?: number }) {
    const api = useApi()
    const { data } = await api.get<AdminPaginatedResponse<AdminPaymentRecord>>('/admin/payments', { params })
    return data
  },
  async getById(paymentId: string) {
    const api = useApi()
    const { data } = await api.get<AdminPaymentRecord>(`/admin/payments/${paymentId}`)
    return data
  },
}