import { useApi } from '~/services/api'
import type {
  CreateFrontDeskReservationPayload,
  FrontDeskReservationResult,
} from '~/types/frontdeskReservation'

const FRONT_DESK_RESERVATIONS_ENDPOINT = '/front-desk/reservations'

type UnknownRecord = Record<string, unknown>

const isRecord = (value: unknown): value is UnknownRecord =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const asRecord = (value: unknown): UnknownRecord =>
  isRecord(value) ? value : {}

const toNumber = (value: unknown, fallback: number): number => {
  if (value === null || value === undefined || value === '') return fallback
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

const toText = (value: unknown, fallback: string): string =>
  typeof value === 'string' && value.trim() ? value : fallback

const countNights = (checkIn: string, checkOut: string): number => {
  const start = new Date(`${checkIn}T00:00:00`)
  const end = new Date(`${checkOut}T00:00:00`)
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 1
  const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
  return diff > 0 ? diff : 1
}

function adaptReservationResult(
  raw: unknown,
  payload: CreateFrontDeskReservationPayload,
): FrontDeskReservationResult {
  const root = asRecord(raw)
  const record = isRecord(root.data) ? root.data : root
  const guestRecord = asRecord(record.guest)

  return {
    bookingId: (record.bookingId ?? record.id ?? '') as number | string,
    bookingReference: toText(
      record.bookingReference ?? record.referenceCode ?? record.code,
      'PENDING-REF',
    ),
    status: toText(record.status ?? record.bookingStatus, 'CONFIRMED'),
    bookingSource:
      (record.bookingSource as FrontDeskReservationResult['bookingSource']) ??
      payload.bookingSource,
    guest: {
      fullName: toText(guestRecord.fullName ?? record.guestName, payload.guest.fullName),
      phone: toText(guestRecord.phone ?? record.guestPhone, payload.guest.phone),
      email: toText(guestRecord.email ?? record.guestEmail, payload.guest.email ?? '') || undefined,
      idNumber:
        toText(guestRecord.idNumber ?? record.guestIdNumber, payload.guest.idNumber ?? '') ||
        undefined,
    },
    roomName: toText(record.roomName ?? record.roomTypeName, 'Selected Room'),
    roomTypeId: (record.roomTypeId ?? payload.roomTypeId) as number | string,
    roomQuantity: toNumber(record.roomQuantity ?? record.rooms, payload.roomQuantity),
    checkIn: toText(record.checkIn ?? record.checkInDate, payload.checkIn),
    checkOut: toText(record.checkOut ?? record.checkOutDate, payload.checkOut),
    adults: toNumber(record.adults, payload.adults),
    children: toNumber(record.children, payload.children),
    totalAmount: toNumber(record.totalAmount ?? record.totalPrice, 0),
    currency: toText(record.currency, 'USD'),
    specialRequests:
      toText(record.specialRequests, payload.specialRequests ?? '') || undefined,
    createdAt: toText(record.createdAt, new Date().toISOString()),
  }
}

function buildMockReservation(
  payload: CreateFrontDeskReservationPayload,
): FrontDeskReservationResult {
  const randomDigits = Math.floor(1000 + Math.random() * 9000)
  const nightlyRate = String(payload.roomTypeId) === '102' ? 210 : 120
  const nights = countNights(payload.checkIn, payload.checkOut)

  return {
    bookingId: Date.now(),
    bookingReference: `FD-${new Date().getFullYear()}-${randomDigits}`,
    status: payload.reservationStatus ?? 'CONFIRMED',
    bookingSource: payload.bookingSource,
    guest: { ...payload.guest },
    roomName: String(payload.roomTypeId) === '102' ? 'Family Suite' : 'Deluxe King',
    roomTypeId: payload.roomTypeId,
    roomQuantity: payload.roomQuantity,
    checkIn: payload.checkIn,
    checkOut: payload.checkOut,
    adults: payload.adults,
    children: payload.children,
    totalAmount: nightlyRate * nights * payload.roomQuantity,
    currency: 'USD',
    specialRequests: payload.specialRequests,
    createdAt: new Date().toISOString(),
  }
}

export async function createFrontDeskReservation(
  payload: CreateFrontDeskReservationPayload,
  idempotencyKey: string,
): Promise<FrontDeskReservationResult> {
  const config = useRuntimeConfig()

  if (config.public.roomSearchMock) {
    return buildMockReservation(payload)
  }

  const api = useApi()

  const response = await api.post<unknown>(FRONT_DESK_RESERVATIONS_ENDPOINT, payload, {
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
  })

  return adaptReservationResult(response.data, payload)
}
