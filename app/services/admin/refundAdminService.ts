import { useApi } from '~/composables/useApi'
import type { AdminRefundRequest, AdminPaginatedResponse } from '~/types/admin'

export const refundAdminService = {
  async list(params?: { reviewStatus?: string; processingStatus?: string; page?: number }) {
    const api = useApi()
    const { data } = await api.get<AdminPaginatedResponse<AdminRefundRequest>>('/admin/refunds', { params })
    return data
  },
  async getById(refundId: string) {
    const api = useApi()
    const { data } = await api.get<AdminRefundRequest>(`/admin/refunds/${refundId}`)
    return data
  },
  async submitDecision(refundId: string, payload: { decision: 'APPROVE' | 'REJECT'; reason: string }) {
    const api = useApi()
    const { data } = await api.post<AdminRefundRequest>(`/admin/refunds/${refundId}/decision`, payload)
    return data
  },
}