export type FrontDeskBookingSource = 'WALK_IN' | 'PHONE' | 'DIRECT_MANUAL'
export type FrontDeskReservationStatus = 'CONFIRMED' | 'PENDING'

export interface FrontDeskGuestPayload {
  fullName: string
  phone: string
  email?: string
  idNumber?: string
}

export interface CreateFrontDeskReservationPayload {
  bookingSource: FrontDeskBookingSource
  reservationStatus?: FrontDeskReservationStatus
  guest: FrontDeskGuestPayload
  checkIn: string
  checkOut: string
  roomTypeId: number | string
  roomQuantity: number
  adults: number
  children: number
  specialRequests?: string
}

export interface FrontDeskReservationResult {
  bookingId: number | string
  bookingReference: string
  status: string
  bookingSource: FrontDeskBookingSource
  guest: FrontDeskGuestPayload
  roomName: string
  roomTypeId: number | string
  roomQuantity: number
  checkIn: string
  checkOut: string
  adults: number
  children: number
  totalAmount: number
  currency: string
  specialRequests?: string
  createdAt: string
}
