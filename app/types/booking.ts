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
  paymentStatus: PaymentStatus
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

// =========================================
// Customer Checkout Types
// =========================================

export type CheckoutStep =
  | 'details'
  | 'review'
  | 'result'

export type BookingSubmissionStatus =
  | 'idle'
  | 'loading'
  | 'success'
  | 'error'

// =========================================
// Selected Reservation Details
// =========================================

export interface CheckoutReservationDetails {
  checkInDate: string
  checkOutDate: string
  adults: number
  children: number
  roomsCount: number
  nights: number
}

// =========================================
// Customer Booking Draft
// Frontend data only — not an API payload
// =========================================

export interface CustomerBookingDraft {
  roomTypeId: BookingRoomInfo['roomTypeId']
  checkInDate: string
  checkOutDate: string
  adults: number
  children: number
  roomQuantity: number
  guest: BookingGuestInfo
}

// =========================================
// Customer Checkout Data
// =========================================

export interface CustomerCheckoutData {
  room: BookingRoomInfo
  reservation: CheckoutReservationDetails
  guest: BookingGuestInfo
  price: BookingPriceBreakdown
  hotelPolicies: string[]
  isConfirmed: boolean
}

// =========================================
// Guest Information Validation
// =========================================

export type GuestInformationErrors = Partial<
  Record<keyof BookingGuestInfo, string>
>

// =========================================
// Mock Booking Submission
// =========================================

export type MockBookingScenario =
  | 'success'
  | 'error'

export interface MockBookingCreationResult {
  bookingReference: string
  isMock: true
}
// =========================================
// Customer Room Selection
// =========================================

export interface CustomerRoomSelection {
  roomId: string
  roomTypeId: string
  checkIn: string
  checkOut: string
  adults: number
  children: number
  rooms: number
}