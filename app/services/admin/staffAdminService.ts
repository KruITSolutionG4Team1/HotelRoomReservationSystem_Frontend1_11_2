import { apiClient } from '~/services/api'
import type { ApiResponse } from '~/types/api'
import type {
  AdminPaginatedResponse,
  CreateStaffRequest,
  HotelStaff,
  StaffDuty,
  UpdateStaffRequest,
} from '~/types/admin'

// Backend: /users/staff (docs/api.md — Users)
export const staffAdminService = {
  async list(params?: {
    search?: string
    staffDuty?: StaffDuty
    active?: boolean
    page?: number
    size?: number
    sort?: string
  }) {
    const body = await apiClient.get<ApiResponse<AdminPaginatedResponse<HotelStaff>>>('/users/staff', {
      params,
    })
    return body.data
  },
  async getById(userId: number | string) {
    const body = await apiClient.get<ApiResponse<HotelStaff>>(`/users/staff/${userId}`)
    return body.data
  },
  async create(payload: CreateStaffRequest) {
    const body = await apiClient.post<ApiResponse<HotelStaff>>('/users/staff', payload)
    return body.data
  },
  async update(userId: number | string, payload: UpdateStaffRequest) {
    const body = await apiClient.patch<ApiResponse<HotelStaff>>(`/users/staff/${userId}`, payload)
    return body.data
  },
  async setActive(userId: number | string, active: boolean) {
    const body = await apiClient.patch<ApiResponse<HotelStaff>>(`/users/staff/${userId}/active`, {
      active,
    })
    return body.data
  },
  async triggerPasswordReset(userId: number | string) {
    const body = await apiClient.post<ApiResponse<null>>(`/users/staff/${userId}/password-reset`)
    return body.data
  },
}
