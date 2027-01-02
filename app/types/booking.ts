export type BookingStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'CHECKED_IN'
  | 'CHECKED_OUT'
  | 'CANCELLED'

export type PaymentStatus =
  | 'UNPAID'
  | 'PARTIALLY_PAID'
  | 'PAID'
  | 'REFUNDED'

export type BookingTimeFilter = 'ALL' | 'UPCOMING' | 'PAST'

export interface BookingGuestInfo {
  fullName: string
  email: string
  phone?: string
  specialRequests?: string
}

export interface BookingRoomInfo {
  roomId: string
  roomTypeId: string
  roomName: string
  roomNumber?: string
  bedConfiguration?: string
  maxGuests?: number
  amenities?: string[]
  image?: string
}

export interface BookingPriceBreakdown {
  currency: string
  nightlyRate: number
  nights: number
  roomsCount: number
  subtotal: number
  taxesAndFees: number
  discountAmount?: number
  totalAmount: number
}

export interface BookingPaymentSummary {
  paymentStatus: PaymentStatus
  paymentMethod?: string
  transactionReference?: string
  paidAmount: number
  balanceDue: number
  paidAt?: string
}

export interface CustomerBookingSummary {
  bookingId: string
  bookingReference: string
  roomType: string
  roomName: string
  checkInDate: string
  checkOutDate: string
  bookingDate: string
  adults: number
  children: number
  roomsCount: number
  totalAmount: number
  currency: string
  bookingStatus: BookingStatus
  paymentStatus?: PaymentStatus
}

export interface CustomerBookingDetails extends CustomerBookingSummary {
  nights: number
  guest: BookingGuestInfo
  room: BookingRoomInfo
  priceBreakdown: BookingPriceBreakdown
  paymentSummary?: BookingPaymentSummary
  hotelPolicies: string[]
}

export interface BookingHistoryQueryParams {
  page?: number
  limit?: number
  search?: string
  status?: BookingStatus | 'ALL'
  timeframe?: BookingTimeFilter
  checkInFrom?: string
  checkOutTo?: string
}

export interface BookingHistoryResponse {
  items: CustomerBookingSummary[]
  total: number
  page: number
  limit: number
  totalPages: number
}