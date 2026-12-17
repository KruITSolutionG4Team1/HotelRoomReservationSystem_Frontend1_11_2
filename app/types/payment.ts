export type PaymentStatus =
  | 'pending'
  | 'processing'
  | 'successful'
  | 'failed'
  | 'cancelled'
  | 'expired'
  | 'refunded'
  | 'partially_refunded';

export type RefundStatus =
  | 'none'
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'processing'
  | 'refunded'
  | 'partially_refunded';

export interface PaymentMethod {
  code: string;
  name: string;
  description?: string;
  instructions?: string[];
  enabled: boolean;
}

export interface BookingPaymentSummary {
  bookingId: string;
  bookingReference: string;
  totalAmount: number;
  amountPaid: number;
  amountDue: number;
  currency: string;
}

export interface Payment {
  paymentId: string;
  bookingId: string;
  bookingReference: string;

  amount: number;
  currency: string;

  paymentMethod: string;
  status: PaymentStatus;

  transactionReference: string | null;
  paymentDate: string | null;

  refundStatus: RefundStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface InitiatePaymentRequest {
  bookingId: string;
  paymentMethod: string;
  amount: number;
}

export interface InitiatePaymentResponse {
  payment: Payment;
  checkoutUrl?: string | null;
  instructions?: string[];
  message?: string;
}

export interface PaymentMethodsResponse {
  methods: PaymentMethod[];
}

export interface PaymentHistoryResponse {
  payments: Payment[];
}

export interface ApiErrorResponse {
  message?: string;
  errors?: Record<string, string[]>;
}

// --- Customer Receipt Types ---

export interface ReceiptItem {
  label: string;
  amount: number;
}

export interface ReceiptData {
  receiptId: string;
  paymentId: string;
  bookingId: string;
  bookingReference: string;
  transactionReference: string | null;
  transactionDate: string;
  status: PaymentStatus;
  currency: string;
  customerName: string;
  customerEmail: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  roomSubtotal: number;
  taxAmount: number;
  discountAmount?: number;
  totalPaid: number;
  paymentMethod: string;
}