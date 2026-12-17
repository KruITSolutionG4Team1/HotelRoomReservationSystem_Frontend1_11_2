import type {
  BookingPaymentSummary,
  Payment,
  PaymentMethod,
} from '~/types/payment';

export type ReservationStayStatus =
  | 'confirmed'
  | 'checked_in'
  | 'checked_out'
  | 'cancelled'
  | 'no_show';

export type PhysicalRoomStatus =
  | 'ready'
  | 'occupied'
  | 'dirty'
  | 'cleaning'
  | 'maintenance';

export interface GuestSummary {
  guestId: string;
  fullName: string;
  email: string;
  phone?: string;
  idDocumentNumber?: string;
}

export interface PhysicalRoom {
  roomId: string;
  roomNumber: string;
  floor: string | number;
  roomTypeName: string;
  status: PhysicalRoomStatus;
  isEligible: boolean;
}

export interface FrontDeskReservation {
  bookingId: string;
  bookingReference: string;
  status: ReservationStayStatus;
  checkInDate: string;
  checkOutDate: string;
  nights: number;
  roomTypeName: string;
  assignedRoom?: {
    roomId: string;
    roomNumber: string;
  } | null;
  guest: GuestSummary;
  paymentSummary: BookingPaymentSummary;
  payments: Payment[];
}

export interface ReservationSearchParams {
  bookingReference?: string;
  guestName?: string;
}

export interface AssignRoomRequest {
  bookingId: string;
  roomId: string;
}

export interface CheckInRequest {
  bookingId: string;
  roomId: string;
  identityVerified: boolean;
  notes?: string;
}

export interface CheckOutRequest {
  bookingId: string;
  notes?: string;
}

export interface RecordOnPropertyPaymentRequest {
  bookingId: string;
  bookingReference: string;
  amount: number;
  paymentMethod: string;
  transactionReference?: string;
  idempotencyKey: string; // Prevents duplicate submissions
}

export interface RecordOnPropertyPaymentResponse {
  payment: Payment;
  paymentSummary: BookingPaymentSummary;
  message?: string;
}

export type { PaymentMethod };