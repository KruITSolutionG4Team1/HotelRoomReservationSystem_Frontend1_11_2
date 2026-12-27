// app/types/admin.ts

export interface AdminPaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  limit: number
}

// 1. Room & Room Type Management
export interface AdminRoomImage {
  id: string
  url: string
  isPrimary?: boolean
}

export interface RoomType {
  id: string
  name: string
  description: string
  basePrice: number
  maxOccupancy: number
  amenities: string[]
  images: AdminRoomImage[]
  isActive: boolean
}

export interface AdminPhysicalRoom {
  id: string
  roomNumber: string
  floor: string
  roomTypeId: string
  roomTypeName: string
  operationalStatus: 'AVAILABLE' | 'OCCUPIED' | 'MAINTENANCE' | 'OUT_OF_SERVICE'
  notes?: string
}

// 2. Reservation Administration
export type ReservationStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'CHECKED_IN'
  | 'CHECKED_OUT'
  | 'CANCELLED'
  | 'NO_SHOW'

export interface AdminReservation {
  id: string
  bookingCode: string
  guestName: string
  guestEmail: string
  roomTypeName: string
  roomNumber?: string
  checkInDate: string
  checkOutDate: string
  totalAmount: number
  status: ReservationStatus
  permittedActions: ('CANCEL' | 'MARK_NO_SHOW' | 'REASSIGN_ROOM')[]
}

// 3. Staff Management (Hotel-Level Only)
export type HotelStaffRole = 'FRONT_DESK' | 'HOUSEKEEPING' | 'CONCIERGE' | 'HOTEL_ADMIN'
export type StaffStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED'

export interface HotelStaff {
  id: string
  fullName: string
  email: string
  phone?: string
  role: HotelStaffRole
  status: StaffStatus
  assignedDuty?: string
}

// 4. Payment Review (Read-Only)
export type AdminPaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED' | 'PARTIALLY_REFUNDED'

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
  providerMetadata?: Record<string, unknown>
}

// 5. Refund Review (Approval != Execution)
export type RefundReviewStatus = 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED'
export type RefundProcessingStatus = 'NOT_STARTED' | 'QUEUED' | 'PROCESSING' | 'COMPLETED' | 'FAILED'

export interface AdminRefundRequest {
  id: string
  bookingCode: string
  paymentId: string
  guestName: string
  requestedAmount: number
  currency: string
  reason: string
  reviewStatus: RefundReviewStatus
  processingStatus: RefundProcessingStatus
  decisionReason?: string
  canDecide: boolean
  requestedAt: string
}

// 6. Guest Service Request Administration
export type ServiceRequestStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED'

export interface AdminServiceRequest {
  id: string
  bookingCode: string
  roomNumber?: string
  guestName: string
  category: string
  description: string
  priority: 'LOW' | 'MEDIUM' | 'HIGH'
  status: ServiceRequestStatus
  assignedStaffId?: string
  assignedStaffName?: string
  resolutionNotes?: string
  createdAt: string
}