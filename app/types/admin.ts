// app/types/admin.ts

// Backend Spring-style page envelope (PageResponse<T>)
export interface AdminPaginatedResponse<T> {
  items: T[]
  page: number
  size: number
  totalItems: number
  totalPages: number
  hasNext?: boolean
  hasPrevious?: boolean
  /** Legacy alias kept for older consumers. */
  total?: number
}

// 1. Room & Room Type Management
export interface AdminRoomImage {
  id: string
  url: string
  isPrimary?: boolean
}

export type RoomTypeCategory = 'STANDARD' | 'DELUXE' | 'SUITE' | 'FAMILY'

export interface RoomType {
  id: string
  name: string
  description: string
  basePrice: number
  maxOccupancy: number
  category?: RoomTypeCategory
  bedType?: string
  roomSize?: number
  amenities: string[]
  images: AdminRoomImage[]
  isActive: boolean
}

export interface CreateRoomTypePayload {
  name: string
  category: RoomTypeCategory
  description: string
  basePrice: number
  maxOccupancy: number
  bedType?: string
  roomSize?: number
  active?: boolean
}

export type PhysicalRoomStatus =
  | 'READY'
  | 'OCCUPIED'
  | 'DIRTY'
  | 'CLEANING'
  | 'MAINTENANCE'

export interface AdminPhysicalRoom {
  id: string
  roomNumber: string
  floor: string
  roomTypeId: string
  roomTypeName: string
  operationalStatus: PhysicalRoomStatus
  notes?: string
  active?: boolean
}

// 2. Reservation Administration (backend: FrontDeskReservationSummaryResponse)
export type ReservationStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'CHECKED_IN'
  | 'CHECKED_OUT'
  | 'CANCELED'
  | 'COMPLETED'
  | 'EXPIRED'

export interface AdminReservation {
  bookingReference: string
  status?: ReservationStatus
  source?: 'WEBSITE' | 'FRONT_DESK'
  roomTypeId?: number
  roomTypeName?: string
  checkInDate?: string
  checkOutDate?: string
  roomQuantity?: number
  guestCount?: number
  primaryGuestName?: string
  primaryGuestEmail?: string
  primaryGuestPhone?: string
  assignedRoomNumber?: string
  createdAt?: string
}

// 3. Staff Management (backend: UserResponse)
export type StaffDuty = 'FRONT_DESK' | 'HOUSEKEEPING'
export type StaffRole = 'CUSTOMER' | 'STAFF' | 'ADMIN' | 'SUPER_ADMIN'

export interface HotelStaff {
  id: number
  fullName: string
  email: string
  phone?: string
  role: StaffRole
  staffDuty?: StaffDuty
  emailVerified?: boolean
  active?: boolean
}

export interface CreateStaffRequest {
  fullName: string
  email: string
  phone: string
  password: string
  role: StaffRole
  staffDuty?: StaffDuty
}

export interface UpdateStaffRequest {
  fullName?: string
  phone?: string
  staffDuty?: StaffDuty
}

// 4. Payment Review (backend: PaymentResponse)
// Backend paymentStatus: PENDING | SUCCESSFUL | FAILED | CANCELED | REVERSED | REFUNDED | PARTIALLY_REFUNDED
// SUCCESSFUL is normalized to PAID in the service layer.
export type AdminPaymentStatus =
  | 'PENDING'
  | 'PAID'
  | 'FAILED'
  | 'CANCELED'
  | 'REVERSED'
  | 'REFUNDED'
  | 'PARTIALLY_REFUNDED'

export interface AdminPaymentRecord {
  id: string
  transactionRef: string
  bookingCode: string
  guestName: string
  amount: number
  currency: string
  method: string
  status: AdminPaymentStatus
  createdAt: string
  paymentType?: 'DEPOSIT' | 'BALANCE'
  receiptNumber?: string
  refundedAmount?: number
  recordedBy?: string
  verifiedBy?: string
  paidAt?: string
  providerMetadata?: Record<string, unknown>
}

// 5. Refund Review (backend: RefundResponse)
export type RefundStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'PROCESSED' | 'FAILED'

export interface AdminRefundRequest {
  id: number
  refundReference?: string
  bookingReference?: string
  paymentId?: number
  amount: number
  currency?: string
  reason?: string
  refundStatus?: RefundStatus
  requestedBy?: string
  reviewedBy?: string
  reviewedAt?: string
  completedAt?: string
  createdAt?: string
}

export interface RefundDecisionRequest {
  reason?: string
  refundReference?: string
}

// 6. Guest Service Request Administration (backend: ServiceRequestResponse)
export type ServiceRequestStatus =
  | 'REQUESTED'
  | 'ACKNOWLEDGED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELED'

export interface AdminServiceRequest {
  id: number
  reservationId?: number
  bookingReference?: string
  category?: string
  title?: string
  description?: string
  status?: ServiceRequestStatus
  assignedToUserId?: number
  assignedToName?: string
  resolutionNotes?: string
  createdAt?: string
  updatedAt?: string
  resolvedAt?: string
}