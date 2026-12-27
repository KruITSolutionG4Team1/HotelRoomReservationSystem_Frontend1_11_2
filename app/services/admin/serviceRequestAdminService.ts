import { useApi } from '~/composables/useApi'
import type { AdminServiceRequest, AdminPaginatedResponse, ServiceRequestStatus } from '~/types/admin'

export const serviceRequestAdminService = {
  async list(params: { search?: string; status?: ServiceRequestStatus | ''; page?: number }) {
    const api = useApi()
    const { data } = await api.get<AdminPaginatedResponse<AdminServiceRequest>>('/admin/service-requests', { params })
    return data
  },
  async assign(requestId: string, staffId: string) {
    const api = useApi()
    const { data } = await api.patch<AdminServiceRequest>(`/admin/service-requests/${requestId}/assign`, {
      staffId,
    })
    return data
  },
  async updateStatus(requestId: string, payload: { status: ServiceRequestStatus; resolutionNotes?: string }) {
    const api = useApi()
    const { data } = await api.patch<AdminServiceRequest>(`/admin/service-requests/${requestId}/status`, payload)
    return data
  },
}