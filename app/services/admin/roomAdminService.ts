import { apiClient } from '~/services/api'
import type { ApiResponse } from '~/types/api'
import type {
  AdminPaginatedResponse,
  AdminPhysicalRoom,
  CreateRoomTypePayload,
  PhysicalRoomStatus,
  RoomType,
} from '~/types/admin'

interface BackendRoomTypeImage {
  id: number
  imageUrl: string
  caption?: string | null
  primary?: boolean
}

interface BackendRoomType {
  id: number
  name: string
  category?: string
  description?: string | null
  basePrice: number
  maxOccupancy: number
  bedType?: string | null
  roomSize?: number | null
  active: boolean
  facilities?: { id: number; name: string; icon?: string | null }[] | null
  images?: BackendRoomTypeImage[] | null
}

interface BackendRoom {
  id: number
  roomTypeId: number
  roomTypeName: string
  roomNumber: string
  floorNumber?: number | null
  status: PhysicalRoomStatus
  active: boolean
  notes?: string | null
}

interface BackendFacility {
  id: number
  name: string
  icon?: string | null
}

function mapRoomType(rt: BackendRoomType): RoomType {
  return {
    id: String(rt.id),
    name: rt.name,
    description: rt.description ?? '',
    basePrice: Number(rt.basePrice ?? 0),
    maxOccupancy: Number(rt.maxOccupancy ?? 1),
    category: (rt.category as RoomType['category']) ?? undefined,
    bedType: rt.bedType ?? undefined,
    roomSize: rt.roomSize ?? undefined,
    amenities: (rt.facilities ?? []).map((f) => f.name),
    images: (rt.images ?? []).map((img) => ({
      id: String(img.id),
      url: img.imageUrl,
      isPrimary: img.primary ?? false,
    })),
    isActive: rt.active ?? true,
  }
}

function mapRoom(r: BackendRoom): AdminPhysicalRoom {
  return {
    id: String(r.id),
    roomNumber: r.roomNumber,
    floor: r.floorNumber != null ? String(r.floorNumber) : '—',
    roomTypeId: String(r.roomTypeId),
    roomTypeName: r.roomTypeName,
    operationalStatus: r.status,
    notes: r.notes ?? undefined,
    active: r.active,
  }
}

// Backend: /room-types, /rooms, /facilities (docs/api.md — Rooms & Facilities)
export const roomAdminService = {
  // ---------- Room Types ----------
  async getRoomTypes() {
    const body = await apiClient.get<
      ApiResponse<AdminPaginatedResponse<BackendRoomType>>
    >('/room-types', {
      params: { page: 0, size: 200, sortBy: 'id', sortDir: 'asc' },
    })
    return (body.data.items ?? []).map(mapRoomType)
  },

  async createRoomType(payload: CreateRoomTypePayload) {
    const body = await apiClient.post<ApiResponse<BackendRoomType>>(
      '/room-types',
      payload,
    )
    return mapRoomType(body.data)
  },

  async updateRoomType(id: string, payload: CreateRoomTypePayload) {
    const body = await apiClient.put<ApiResponse<BackendRoomType>>(
      `/room-types/${id}`,
      payload,
    )
    return mapRoomType(body.data)
  },

  async setRoomTypeActive(id: string, active: boolean) {
    const body = await apiClient.patch<ApiResponse<BackendRoomType>>(
      `/room-types/${id}/active`,
      { active },
    )
    return mapRoomType(body.data)
  },

  async uploadRoomTypeImage(id: string, file: File) {
    const formData = new FormData()
    formData.append('file', file)
    const body = await apiClient.post<ApiResponse<unknown>>(
      `/room-types/${id}/images/upload`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    )
    return body.data
  },

  async deleteRoomTypeImage(roomTypeId: string, imageId: string) {
    await apiClient.delete<ApiResponse<null>>(
      `/room-types/${roomTypeId}/images/${imageId}`,
    )
  },

  // ---------- Facilities (room-type amenities) ----------
  async getFacilities() {
    const body = await apiClient.get<ApiResponse<BackendFacility[]>>(
      '/facilities',
      { params: { active: true } },
    )
    return body.data ?? []
  },

  async createFacility(name: string) {
    const body = await apiClient.post<ApiResponse<BackendFacility>>(
      '/facilities',
      { name },
    )
    return body.data
  },

  /** Ensures every amenity exists as a facility and links them to the room type. */
  async syncRoomTypeFacilities(roomTypeId: string, amenityNames: string[]) {
    const existing = await this.getFacilities()
    const ids: number[] = []
    for (const raw of amenityNames) {
      const name = raw.trim()
      if (!name) continue
      const found = existing.find(
        (f) => f.name.toLowerCase() === name.toLowerCase(),
      )
      const facility = found ?? (await this.createFacility(name))
      ids.push(facility.id)
    }
    const body = await apiClient.put<ApiResponse<unknown>>(
      `/room-types/${roomTypeId}/facilities`,
      { facilityIds: ids },
    )
    return body.data
  },

  // ---------- Physical Rooms ----------
  async getPhysicalRooms() {
    const body = await apiClient.get<
      ApiResponse<AdminPaginatedResponse<BackendRoom>>
    >('/rooms', {
      params: { page: 0, size: 200, sortBy: 'roomNumber', sortDir: 'asc' },
    })
    return (body.data.items ?? []).map(mapRoom)
  },

  async updateRoomStatus(id: string, status: PhysicalRoomStatus, reason?: string) {
    const body = await apiClient.patch<ApiResponse<BackendRoom>>(
      `/rooms/${id}/status`,
      { status, reason: reason || undefined },
    )
    return mapRoom(body.data)
  },

  async updateRoom(
    id: string,
    payload: { roomNumber: string; floorNumber?: number; notes?: string },
  ) {
    const body = await apiClient.put<ApiResponse<BackendRoom>>(
      `/rooms/${id}`,
      payload,
    )
    return mapRoom(body.data)
  },

  async setRoomActive(id: string, active: boolean) {
    const body = await apiClient.patch<ApiResponse<BackendRoom>>(
      `/rooms/${id}/active`,
      { active },
    )
    return mapRoom(body.data)
  },
}
