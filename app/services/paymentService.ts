// Add API calls for this feature here.

import { useApi } from '~/services/api';

import type {
  BookingPaymentSummary,
  Payment,
  PaymentMethod,
  InitiatePaymentRequest,
  InitiatePaymentResponse,
  PaymentMethodsResponse,
} from '~/types/payment';

const PAYMENT_ENDPOINTS = {
  payments: '/payments',
  methods: '/payments/methods',

  paymentById: (paymentId: string) =>
    `/payments/${encodeURIComponent(paymentId)}`,

  paymentsByBooking: (bookingId: string) =>
    `/payments/booking/${encodeURIComponent(bookingId)}`,

  booking: (bookingId: string) =>
    `/bookings/${encodeURIComponent(bookingId)}`,
};

export const paymentService = {
  async getBookingPaymentSummary(
    bookingId: string
  ): Promise<BookingPaymentSummary> {
    const api = useApi();

    const response = await api.get<BookingPaymentSummary>(
      PAYMENT_ENDPOINTS.booking(bookingId)
    );

    return response.data;
  },

  async getPaymentMethods(): Promise<PaymentMethod[]> {
    const api = useApi();

    const response = await api.get<PaymentMethodsResponse>(
      PAYMENT_ENDPOINTS.methods
    );

    return response.data.methods;
  },

  async initiatePayment(
    payload: InitiatePaymentRequest,
    idempotencyKey: string
  ): Promise<InitiatePaymentResponse> {
    const api = useApi();

    const response = await api.post<InitiatePaymentResponse>(
      PAYMENT_ENDPOINTS.payments,
      payload,
      {
        headers: {
          'Idempotency-Key': idempotencyKey,
        },
      }
    );

    return response.data;
  },

  async getPayment(
    paymentId: string
  ): Promise<Payment> {
    const api = useApi();

    const response = await api.get<Payment>(
      PAYMENT_ENDPOINTS.paymentById(paymentId)
    );

    return response.data;
  },

  async getPaymentsByBooking(
    bookingId: string
  ): Promise<Payment[]> {
    const api = useApi();

    const response = await api.get<Payment[]>(
      PAYMENT_ENDPOINTS.paymentsByBooking(bookingId)
    );

    return response.data;
  },
};
