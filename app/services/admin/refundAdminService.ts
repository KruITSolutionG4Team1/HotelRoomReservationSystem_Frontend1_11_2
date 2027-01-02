import { apiClient } from '~/services/api'
import type { ApiResponse } from '~/types/api'
import type { AdminPaginatedResponse, AdminRefundRequest, RefundDecisionRequest } from '~/types/admin'

// Backend: /refunds (docs/api.md — Refunds)
export const refundAdminService = {
  async list(params?: { bookingReference?: string; page?: number; size?: number; sort?: string }) {
    const body = await apiClient.get<ApiResponse<AdminPaginatedResponse<AdminRefundRequest>>>(
      '/refunds',
      { params },
    )
    return body.data
  },
  async getById(refundId: number | string) {
    const body = await apiClient.get<ApiResponse<AdminRefundRequest>>(`/refunds/${refundId}`)
    return body.data
  },
  async approve(refundId: number | string, payload?: RefundDecisionRequest) {
    const body = await apiClient.post<ApiResponse<AdminRefundRequest>>(
      `/refunds/${refundId}/approve`,
      payload ?? {},
    )
    return body.data
  },
  async reject(refundId: number | string, payload?: RefundDecisionRequest) {
    const body = await apiClient.post<ApiResponse<AdminRefundRequest>>(
      `/refunds/${refundId}/reject`,
      payload ?? {},
    )
    return body.data
  },
  async process(refundId: number | string, payload?: RefundDecisionRequest) {
    const body = await apiClient.post<ApiResponse<AdminRefundRequest>>(
      `/refunds/${refundId}/process`,
      payload ?? {},
    )
    return body.data
  },
}
