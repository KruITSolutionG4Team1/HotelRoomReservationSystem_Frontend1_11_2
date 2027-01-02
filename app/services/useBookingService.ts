import type {
  BookingHistoryQueryParams,
  BookingHistoryResponse,
  CustomerBookingDetails,
  CustomerBookingSummary,
} from '~/types/booking'

// Fallback mock data when Spring Boot server is offline (remove once backend endpoints are live)
const MOCK_BOOKING_DETAILS: Record<string, CustomerBookingDetails> = {
  'BK-2026-8841': {
    bookingId: 'BK-2026-8841',
    bookingReference: 'SZ-8841-KHM',
    roomType: 'DELUXE-KING',
    roomName: 'Deluxe Garden King Suite',
    checkInDate: '2026-12-24',
    checkOutDate: '2026-12-27',
    bookingDate: '2026-12-10',
    adults: 2,
    children: 0,
    roomsCount: 1,
    nights: 3,
    totalAmount: 462,
    currency: 'USD',
    bookingStatus: 'CONFIRMED',
    paymentStatus: 'PAID',
    guest: {
      fullName: 'Sokha Chan',
      email: 'sokha.chan@example.com',
      phone: '+855 12 345 678',
      specialRequests: 'High floor room away from elevator, late check-in around 8:00 PM.',
    },
    room: {
      roomId: 'RM-101',
      roomTypeId: 'DELUXE-KING',
      roomName: 'Deluxe Garden King Suite',
      roomNumber: '304',
      bedConfiguration: '1 King Bed',
      maxGuests: 2,
      amenities: ['Free Wi-Fi', 'Air Conditioning', 'Private Balcony', 'Mini Bar', 'Smart TV'],
    },
    priceBreakdown: {
      currency: 'USD',
      nightlyRate: 140,
      nights: 3,
      roomsCount: 1,
      subtotal: 420,
      taxesAndFees: 42,
      totalAmount: 462,
    },
    paymentSummary: {
      paymentStatus: 'PAID',
      paymentMethod: 'Visa •••• 4242',
      transactionReference: 'TXN-99283741',
      paidAmount: 462,
      balanceDue: 0,
      paidAt: '2026-12-10 14:22',
    },
    hotelPolicies: [
      'Check-in time starts at 2:00 PM; check-out time is 12:00 PM.',
      'Valid government-issued photo ID or passport is required upon check-in.',
      'Free cancellation up to 48 hours prior to check-in date.',
      'Non-smoking room; cleaning fee applies for indoor smoking.',
    ],
  },
  'BK-2026-7712': {
    bookingId: 'BK-2026-7712',
    bookingReference: 'SZ-7712-KHM',
    roomType: 'EXEC-TWIN',
    roomName: 'Executive City Twin Room',
    checkInDate: '2027-01-15',
    checkOutDate: '2027-01-17',
    bookingDate: '2026-12-14',
    adults: 2,
    children: 1,
    roomsCount: 1,
    nights: 2,
    totalAmount: 253,
    currency: 'USD',
    bookingStatus: 'PENDING',
    paymentStatus: 'UNPAID',
    guest: {
      fullName: 'Sokha Chan',
      email: 'sokha.chan@example.com',
      phone: '+855 12 345 678',
    },
    room: {
      roomId: 'RM-204',
      roomTypeId: 'EXEC-TWIN',
      roomName: 'Executive City Twin Room',
      bedConfiguration: '2 Queen Beds',
      maxGuests: 3,
      amenities: ['Free Wi-Fi', 'Air Conditioning', 'Work Desk', 'Coffee Machine'],
    },
    priceBreakdown: {
      currency: 'USD',
      nightlyRate: 115,
      nights: 2,
      roomsCount: 1,
      subtotal: 230,
      taxesAndFees: 23,
      totalAmount: 253,
    },
    paymentSummary: {
      paymentStatus: 'UNPAID',
      paidAmount: 0,
      balanceDue: 253,
    },
    hotelPolicies: [
      'Check-in time starts at 2:00 PM; check-out time is 12:00 PM.',
      'Reservation is held until 6:00 PM on arrival date unless guaranteed by payment.',
    ],
  },
  'BK-2026-5109': {
    bookingId: 'BK-2026-5109',
    bookingReference: 'SZ-5109-KHM',
    roomType: 'FAMILY-SUITE',
    roomName: 'StayZen Royal Family Suite',
    checkInDate: '2026-10-05',
    checkOutDate: '2026-10-08',
    bookingDate: '2026-09-20',
    adults: 3,
    children: 2,
    roomsCount: 1,
    nights: 3,
    totalAmount: 759,
    currency: 'USD',
    bookingStatus: 'CHECKED_OUT',
    paymentStatus: 'PAID',
    guest: {
      fullName: 'Sokha Chan',
      email: 'sokha.chan@example.com',
    },
    room: {
      roomId: 'RM-308',
      roomTypeId: 'FAMILY-SUITE',
      roomName: 'StayZen Royal Family Suite',
      roomNumber: '501',
      bedConfiguration: '1 King Bed + 2 Single Beds',
      maxGuests: 5,
      amenities: ['Free Wi-Fi', 'Air Conditioning', 'Private Balcony', 'Bathtub', 'Breakfast Included'],
    },
    priceBreakdown: {
      currency: 'USD',
      nightlyRate: 230,
      nights: 3,
      roomsCount: 1,
      subtotal: 690,
      taxesAndFees: 69,
      totalAmount: 759,
    },
    paymentSummary: {
      paymentStatus: 'PAID',
      paymentMethod: 'ABA KHQR',
      transactionReference: 'TXN-77312098',
      paidAmount: 759,
      balanceDue: 0,
      paidAt: '2026-09-20 09:45',
    },
    hotelPolicies: ['Completed stay. Thank you for choosing StayZen Hotel.'],
  },
  'BK-2026-4402': {
    bookingId: 'BK-2026-4402',
    bookingReference: 'SZ-4402-KHM',
    roomType: 'STANDARD-QUEEN',
    roomName: 'Classic Courtyard Queen',
    checkInDate: '2026-11-12',
    checkOutDate: '2026-11-13',
    bookingDate: '2026-11-01',
    adults: 1,
    children: 0,
    roomsCount: 1,
    nights: 1,
    totalAmount: 93.5,
    currency: 'USD',
    bookingStatus: 'CANCELLED',
    paymentStatus: 'REFUNDED',
    guest: {
      fullName: 'Sokha Chan',
      email: 'sokha.chan@example.com',
    },
    room: {
      roomId: 'RM-105',
      roomTypeId: 'STANDARD-QUEEN',
      roomName: 'Classic Courtyard Queen',
      bedConfiguration: '1 Queen Bed',
      maxGuests: 2,
      amenities: ['Free Wi-Fi', 'Air Conditioning', 'Smart TV'],
    },
    priceBreakdown: {
      currency: 'USD',
      nightlyRate: 85,
      nights: 1,
      roomsCount: 1,
      subtotal: 85,
      taxesAndFees: 8.5,
      totalAmount: 93.5,
    },
    paymentSummary: {
      paymentStatus: 'REFUNDED',
      paymentMethod: 'Visa •••• 4242',
      transactionReference: 'RFN-440219',
      paidAmount: 93.5,
      balanceDue: 0,
      paidAt: '2026-11-01 18:10',
    },
    hotelPolicies: ['Booking cancelled within free cancellation window; full refund processed.'],
  },
}

function normalizeSpringPageResponse(
  raw: any,
  requestedPage: number,
  requestedLimit: number,
): BookingHistoryResponse {
  const payload = raw?.data && !Array.isArray(raw.data) ? raw.data : raw

  if (Array.isArray(payload?.content)) {
    return {
      items: payload.content as CustomerBookingSummary[],
      total: Number(payload.totalElements ?? payload.content.length),
      page: typeof payload.number === 'number' ? payload.number + 1 : requestedPage,
      limit: Number(payload.size ?? requestedLimit),
      totalPages: Math.max(1, Number(payload.totalPages ?? 1)),
    }
  }

  if (Array.isArray(payload?.items)) {
    return {
      items: payload.items as CustomerBookingSummary[],
      total: Number(payload.total ?? payload.items.length),
      page: Number(payload.page ?? requestedPage),
      limit: Number(payload.limit ?? requestedLimit),
      totalPages: Math.max(1, Number(payload.totalPages ?? 1)),
    }
  }

  if (Array.isArray(payload)) {
    return {
      items: payload as CustomerBookingSummary[],
      total: payload.length,
      page: 1,
      limit: payload.length || requestedLimit,
      totalPages: 1,
    }
  }

  return { items: [], total: 0, page: requestedPage, limit: requestedLimit, totalPages: 1 }
}

export const useBookingService = () => {
  const { $api } = useNuxtApp()

  const getMyBookings = async (
    params: BookingHistoryQueryParams = {},
  ): Promise<{ data: BookingHistoryResponse; isMock: boolean }> => {
    const uiPage = params.page ?? 1
    const limit = params.limit ?? 5

    const query: Record<string, string | number> = {
      page: Math.max(0, uiPage - 1),
      size: limit,
    }
    if (params.search?.trim()) query.search = params.search.trim()
    if (params.status && params.status !== 'ALL') query.status = params.status
    if (params.timeframe && params.timeframe !== 'ALL') query.timeframe = params.timeframe
    if (params.checkInFrom) query.checkInFrom = params.checkInFrom
    if (params.checkOutTo) query.checkOutTo = params.checkOutTo

    try {
      const response = await $api.get('/bookings/my-bookings', {
        params: query,
      })
      return {
        data: normalizeSpringPageResponse(response.data, uiPage, limit),
        isMock: false,
      }
    } catch (err: unknown) {
      const failure = err as { status?: number | null; response?: { status?: number } }
      const status = failure.status ?? failure.response?.status
      if (!status || status === 404) {
        const allItems = Object.values(MOCK_BOOKING_DETAILS)
        const today = new Date().toISOString().slice(0, 10)
        const searchTerm = params.search?.trim().toLowerCase() ?? ''

        const filtered = allItems.filter((b) => {
          if (searchTerm) {
            const matchRef = b.bookingReference.toLowerCase().includes(searchTerm)
            const matchRoom = b.roomName.toLowerCase().includes(searchTerm)
            if (!matchRef && !matchRoom) return false
          }
          if (params.status && params.status !== 'ALL' && b.bookingStatus !== params.status) {
            return false
          }
          if (params.timeframe === 'UPCOMING' && b.checkInDate < today) return false
          if (params.timeframe === 'PAST' && b.checkInDate >= today) return false
          if (params.checkInFrom && b.checkInDate < params.checkInFrom) return false
          if (params.checkOutTo && b.checkOutDate > params.checkOutTo) return false
          return true
        })

        const total = filtered.length
        const totalPages = Math.max(1, Math.ceil(total / limit))
        const start = (uiPage - 1) * limit

        return {
          data: {
            items: filtered.slice(start, start + limit),
            total,
            page: uiPage,
            limit,
            totalPages,
          },
          isMock: true,
        }
      }
      throw err
    }
  }

  const getBookingById = async (
    bookingId: string,
  ): Promise<{ data: CustomerBookingDetails; isMock: boolean }> => {
    try {
      const response = await $api.get(
        `/bookings/${encodeURIComponent(bookingId)}`,
      )
      const payload = response.data?.data ?? response.data
      return { data: payload as CustomerBookingDetails, isMock: false }
    } catch (err: unknown) {
      const failure = err as { status?: number | null; response?: { status?: number } }
      const status = failure.status ?? failure.response?.status
      if ((!status || status === 404) && MOCK_BOOKING_DETAILS[bookingId]) {
        return { data: MOCK_BOOKING_DETAILS[bookingId], isMock: true }
      }
      throw err
    }
  }

  return {
    getMyBookings,
    getBookingById,
  }
}