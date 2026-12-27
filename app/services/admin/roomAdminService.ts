import { useApi } from '~/composables/useApi'
import type { RoomType, AdminPhysicalRoom } from '~/types/admin'

export const roomAdminService = {
  // Room Types
  async getRoomTypes() {
    const api = useApi()
    const { data } = await api.get<RoomType[]>('/admin/room-types')
    return data
  },
  async createRoomType(payload: Omit<RoomType, 'id' | 'images'>) {
    const api = useApi()
    const { data } = await api.post<RoomType>('/admin/room-types', payload)
    return data
  },
  async updateRoomType(id: string, payload: Partial<RoomType>) {
    const api = useApi()
    const { data } = await api.patch<RoomType>(`/admin/room-types/${id}`, payload)
    return data
  },
  async uploadRoomTypeImage(id: string, file: File) {
    const api = useApi()
    const formData = new FormData()
    formData.append('image', file)
    const { data } = await api.post(`/admin/room-types/${id}/images`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data
  },
  async deleteRoomTypeImage(roomTypeId: string, imageId: string) {
    const api = useApi()
    await api.delete(`/admin/room-types/${roomTypeId}/images/${imageId}`)
  },

  // Physical Rooms

  async getPhysicalRooms(params?: { roomTypeId?: string; status?: string }) {
    const api = useApi()
    const { data } = await api.get<AdminPhysicalRoom[]>('/admin/rooms', { params })
    return data
  },
  async updatePhysicalRoom(id: string, payload: Partial<Pick<AdminPhysicalRoom, 'operationalStatus' | 'notes'>>) {
    const api = useApi()
    const { data } = await api.patch<AdminPhysicalRoom>(`/admin/rooms/${id}`, payload)
    return data
  },
}