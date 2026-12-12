import { useApi } from '~/services/api'

import type {
  RoomSearchCriteria,
  AvailableRoom,
  AvailabilityResponse,
  RoomImage,
  BedConfiguration,
} from '~/types/availability'

const AVAILABILITY_ENDPOINT = '/rooms/availability'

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

function normalizeBeds(beds: unknown): BedConfiguration[] {
  if (!Array.isArray(beds)) return []

  return beds.map((bed): BedConfiguration => {
    const record = asRecord(bed)

    return {
      bedType: toText(record.bedType ?? record.type, 'Standard'),
      quantity: toNumber(record.quantity ?? record.count, 1),
    }
  })
}

function normalizeRoom(room: unknown): AvailableRoom {
  const record = asRecord(room)
  const price = asRecord(record.price)

  const availableQuantity = toNumber(
    record.availableQuantity ?? record.availableRooms,
    0
  )

  const rawStatus = record.availabilityStatus
  const availabilityStatus: AvailableRoom['availabilityStatus'] =
    rawStatus === 'LIMITED' || rawStatus === 'UNAVAILABLE'
      ? rawStatus
      : availableQuantity > 0
        ? 'AVAILABLE'
        : 'UNAVAILABLE'

  return {
    roomId: (record.roomId ?? record.id ?? '') as number | string,
    roomTypeId: (record.roomTypeId ?? record.typeId ?? '') as number | string,
    roomName: toText(record.roomName ?? record.name, 'Unnamed room'),
    images: normalizeImages(record.images ?? record.imageUrls),
    maxGuests: toNumber(
      record.maxGuests ?? record.guestCapacity ?? record.capacity,
      1
    ),
    beds: normalizeBeds(record.beds ?? record.bedConfiguration),
    amenities: Array.isArray(record.amenities)
      ? record.amenities.filter((item): item is string => typeof item === 'string')
      : [],
    availableQuantity,
    price: {
      amount: toNumber(price.amount ?? record.price ?? record.pricePerNight, 0),
      currency: toText(price.currency, 'USD'),
      perNight: toNumber(
        price.perNight ??
          record.pricePerNight ??
          price.amount ??
          record.price,
        0
      ),
    },
    availabilityStatus,
  }
}

function extractRooms(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload

  const record = asRecord(payload)
  const data = asRecord(record.data)

  if (Array.isArray(record.rooms)) return record.rooms
  if (Array.isArray(data.rooms)) return data.rooms
  if (Array.isArray(record.items)) return record.items
  if (Array.isArray(record.data)) return record.data

  return []
}

// Maps the backend payload into the app's availability shape.
// Update this function once the real backend DTO is available.
export function adaptAvailability(
  payload: unknown,
  criteria: RoomSearchCriteria
): AvailabilityResponse {
  const rooms = extractRooms(payload)
  const record = asRecord(payload)

  return {
    searchCriteria: criteria,
    rooms: rooms.map(normalizeRoom),
    total: toNumber(record.total ?? record.totalElements, rooms.length),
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
      checkIn: criteria.checkIn,
      checkOut: criteria.checkOut,
      adults: criteria.adults,
      children: criteria.children,
      rooms: criteria.rooms,
    },
  })

  return adaptAvailability(response.data, criteria)
}
