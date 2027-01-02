import { useApi } from '~/services/api'

import type {
  RoomSearchCriteria,
  AvailableRoom,
  AvailabilityResponse,
  RoomImage,
} from '~/types/availability'

// Backend: GET /availability/search (see docs/api.md — Availability Search)
const AVAILABILITY_ENDPOINT = '/availability/search'

type UnknownRecord = Record<string, unknown>

const isRecord = (value: unknown): value is UnknownRecord =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const asRecord = (value: unknown): UnknownRecord =>
  isRecord(value) ? value : {}

const toNumber = (value: unknown, fallback: number): number => {
  if (value === null || value === undefined || value === '') {
    return fallback
  }

  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

const toText = (value: unknown, fallback: string): string =>
  typeof value === 'string' && value.trim() ? value : fallback

function normalizeImages(images: unknown): RoomImage[] {
  if (!Array.isArray(images)) return []

  return images
    .map((image): RoomImage => {
      if (typeof image === 'string') {
        return { url: image, alt: 'Room image' }
      }

      const record = asRecord(image)

      return {
        url: toText(record.url ?? record.imageUrl, ''),
        alt: toText(record.alt ?? record.name, 'Room image'),
      }
    })
    .filter((image) => image.url)
}

function extractRooms(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload

  const record = asRecord(payload)
  const data = asRecord(record.data)

  if (Array.isArray(record.roomTypes)) return record.roomTypes
  if (Array.isArray(data.roomTypes)) return data.roomTypes
  if (Array.isArray(record.rooms)) return record.rooms
  if (Array.isArray(data.rooms)) return data.rooms
  if (Array.isArray(record.items)) return record.items
  if (Array.isArray(record.data)) return record.data

  return []
}

// Maps one AvailableRoomTypeResponse ({ roomType, availableRooms, price })
// onto the app's AvailableRoom shape.
function normalizeRoomTypeEntry(entry: unknown): AvailableRoom | null {
  const record = asRecord(entry)
  const roomType = asRecord(record.roomType)
  const price = asRecord(record.price)

  const roomTypeId = roomType.id ?? record.roomTypeId
  if (roomTypeId === undefined || roomTypeId === null || roomTypeId === '') {
    return null
  }

  const availableQuantity = toNumber(record.availableRooms, 0)
  const availabilityStatus: AvailableRoom['availabilityStatus'] =
    availableQuantity <= 0 ? 'UNAVAILABLE' : availableQuantity <= 2 ? 'LIMITED' : 'AVAILABLE'

  const bedType = toText(roomType.bedType, 'Standard')
  const facilities = Array.isArray(roomType.facilities) ? roomType.facilities : []
  const amenities = facilities
    .map((facility) => toText(asRecord(facility).name, ''))
    .filter(Boolean)

  const nightlyRate = toNumber(price.nightlyRate, 0)

  return {
    roomId: roomTypeId as number | string,
    roomTypeId: roomTypeId as number | string,
    roomName: toText(roomType.name, 'Unnamed room'),
    images: normalizeImages(roomType.images),
    maxGuests: toNumber(roomType.maxOccupancy, 1),
    beds: [{ bedType, quantity: 1 }],
    amenities,
    availableQuantity,
    price: {
      amount: toNumber(price.totalAmount, nightlyRate),
      currency: toText(price.currency, 'USD'),
      perNight: nightlyRate,
    },
    availabilityStatus,
  }
}

// Maps the backend payload into the app's availability shape.
export function adaptAvailability(
  payload: unknown,
  criteria: RoomSearchCriteria
): AvailabilityResponse {
  const rooms = extractRooms(payload)
    .map(normalizeRoomTypeEntry)
    .filter((room): room is AvailableRoom => room !== null)
  const record = asRecord(payload)

  return {
    searchCriteria: criteria,
    rooms,
    total: toNumber(record.total ?? record.totalItems ?? record.totalElements, rooms.length),
  }
}

function buildMockAvailability(
  criteria: RoomSearchCriteria
): AvailabilityResponse {
  const rooms: AvailableRoom[] = [
    {
      roomId: 1,
      roomTypeId: 101,
      roomName: 'Deluxe King',
      images: [{ url: '/images/login-bg.png', alt: 'Deluxe King room' }],
      maxGuests: 2,
      beds: [{ bedType: 'King', quantity: 1 }],
      amenities: ['Wi-Fi', 'Air conditioning', 'Breakfast'],
      availableQuantity: 3,
      price: { amount: 120, currency: 'USD', perNight: 120 },
      availabilityStatus: 'AVAILABLE',
    },
    {
      roomId: 2,
      roomTypeId: 102,
      roomName: 'Family Suite',
      images: [{ url: '/images/login-bg.png', alt: 'Family Suite room' }],
      maxGuests: 4,
      beds: [
        { bedType: 'Queen', quantity: 2 },
        { bedType: 'Sofa bed', quantity: 1 },
      ],
      amenities: ['Wi-Fi', 'Air conditioning', 'Kitchenette', 'Breakfast'],
      availableQuantity: 1,
      price: { amount: 210, currency: 'USD', perNight: 210 },
      availabilityStatus: 'LIMITED',
    },
  ]

  return {
    searchCriteria: criteria,
    rooms,
    total: rooms.length,
  }
}

export async function getRoomAvailability(
  criteria: RoomSearchCriteria
): Promise<AvailabilityResponse> {
  const config = useRuntimeConfig()

  if (config.public.roomSearchMock) {
    return buildMockAvailability(criteria)
  }

  const api = useApi()

  const response = await api.get<unknown>(AVAILABILITY_ENDPOINT, {
    params: {
      checkInDate: criteria.checkIn,
      checkOutDate: criteria.checkOut,
      adults: criteria.adults,
      children: criteria.children,
      roomQuantity: criteria.rooms,
    },
  })

  return adaptAvailability(response.data, criteria)
}
