import type {
  AssignRoomRequest,
  CheckInRequest,
  CheckOutRequest,
  FrontDeskReservation,
  PhysicalRoom,
  RecordOnPropertyPaymentRequest,
  RecordOnPropertyPaymentResponse,
  ReservationSearchParams,
} from '~/types/frontDesk';
import { apiClient } from '~/utils/apiClient' 

export const frontDeskService = {
  async searchReservations(params: ReservationSearchParams): Promise<FrontDeskReservation[]> {
    const { data } = await apiClient.get<{ reservations: FrontDeskReservation[] }>(
      '/front-desk/reservations',
      { params }
    );
    return data.reservations;
  },

  async getReservationByReference(bookingReference: string): Promise<FrontDeskReservation> {
    const { data } = await apiClient.get<{ reservation: FrontDeskReservation }>(
      `/front-desk/reservations/${encodeURIComponent(bookingReference)}`
    );
    return data.reservation;
  },

  async getEligibleRooms(bookingId: string): Promise<PhysicalRoom[]> {
    const { data } = await apiClient.get<{ rooms: PhysicalRoom[] }>(
      `/front-desk/reservations/${encodeURIComponent(bookingId)}/eligible-rooms`
    );
    return data.rooms;
  },

  async assignPhysicalRoom(payload: AssignRoomRequest): Promise<FrontDeskReservation> {
    const { data } = await apiClient.post<{ reservation: FrontDeskReservation }>(
      `/front-desk/reservations/${encodeURIComponent(payload.bookingId)}/assign-room`,
      { roomId: payload.roomId }
    );
    return data.reservation;
  },

  async checkInGuest(payload: CheckInRequest): Promise<FrontDeskReservation> {
    const { data } = await apiClient.post<{ reservation: FrontDeskReservation }>(
      `/front-desk/reservations/${encodeURIComponent(payload.bookingId)}/check-in`,
      payload
    );
    return data.reservation;
  },

  async checkOutGuest(payload: CheckOutRequest): Promise<FrontDeskReservation> {
    const { data } = await apiClient.post<{ reservation: FrontDeskReservation }>(
      `/front-desk/reservations/${encodeURIComponent(payload.bookingId)}/check-out`,
      payload
    );
    return data.reservation;
  },

  async recordOnPropertyPayment(
    payload: RecordOnPropertyPaymentRequest
  ): Promise<RecordOnPropertyPaymentResponse> {
    const { data } = await apiClient.post<RecordOnPropertyPaymentResponse>(
      '/front-desk/payments',
      payload,
      {
        headers: {
          'Idempotency-Key': payload.idempotencyKey,
        },
      }
    );
    return data;
  },
};