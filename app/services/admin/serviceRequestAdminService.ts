import { apiClient } from '~/services/api'
import type { ApiResponse } from '~/types/api'
import type { AdminPaginatedResponse, AdminServiceRequest, ServiceRequestStatus } from '~/types/admin'

// Backend: /staff/service-requests (docs/api.md — Staff Service Requests)
export const serviceRequestAdminService = {
  async list(params?: {
    status?: ServiceRequestStatus | ''
    category?: string
    assignedToUserId?: number
    page?: number
    size?: number
    sort?: string
  }) {
    const body = await apiClient.get<ApiResponse<AdminPaginatedResponse<AdminServiceRequest>>>(
      '/staff/service-requests',
      { params },
    )
    return body.data
  },
  async getById(requestId: number | string) {
    const body = await apiClient.get<ApiResponse<AdminServiceRequest>>(
      `/staff/service-requests/${requestId}`,
    )
    return body.data
  },
  async acknowledge(requestId: number | string) {
    const body = await apiClient.post<ApiResponse<AdminServiceRequest>>(
      `/staff/service-requests/${requestId}/acknowledge`,
    )
    return body.data
  },
  async start(requestId: number | string) {
    const body = await apiClient.post<ApiResponse<AdminServiceRequest>>(
      `/staff/service-requests/${requestId}/start`,
    )
    return body.data
  },
  async complete(requestId: number | string, resolutionNotes: string) {
    const body = await apiClient.post<ApiResponse<AdminServiceRequest>>(
      `/staff/service-requests/${requestId}/complete`,
      { resolutionNotes },
    )
    return body.data
  },
  async cancel(requestId: number | string, resolutionNotes?: string) {
    const body = await apiClient.post<ApiResponse<AdminServiceRequest>>(
      `/staff/service-requests/${requestId}/cancel`,
      { resolutionNotes },
    )
    return body.data
  },
  async assign(requestId: number | string, assignedToUserId: number) {
    const body = await apiClient.patch<ApiResponse<AdminServiceRequest>>(
      `/staff/service-requests/${requestId}/assign`,
      { assignedToUserId },
    )
    return body.data
  },
}
