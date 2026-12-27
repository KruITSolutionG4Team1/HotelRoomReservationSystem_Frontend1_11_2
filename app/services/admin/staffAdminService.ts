import { useApi } from '~/composables/useApi';
import type { HotelStaff, HotelStaffRole, StaffStatus } from '~/types/admin'

export const staffAdminService = {
  async list(params?: { search?: string; role?: HotelStaffRole; status?: StaffStatus }) {
    const api = useApi()
    const { data } = await api.get<HotelStaff[]>('/admin/staff', { params })
    return data
  },
  async create(payload: Omit<HotelStaff, 'id'> & { password?: string }) {
    const api = useApi()
    const { data } = await api.post<HotelStaff>('/admin/staff', payload)
    return data
  },
  async update(id: string, payload: Partial<HotelStaff>) {
    const api = useApi()
    const { data } = await api.patch<HotelStaff>(`/admin/staff/${id}`, payload)
    return data
  },
}