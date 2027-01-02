import { apiClient } from '~/services/api'
import type { ApiResponse } from '~/types/api'
import type {
  AdminPaginatedResponse,
  AdminPaymentRecord,
  AdminPaymentStatus,
} from '~/types/admin'

interface BackendPayment {
  id: number
  bookingReference: string
  amount: number
  currency: string
  paymentType: 'DEPOSIT' | 'BALANCE'
  paymentMethod: string
  paymentStatus: string
  transactionReference?: string | null
  receiptNumber?: string | null
  refundedAmount?: number | null
  recordedBy?: string | null
  verifiedBy?: string | null
  paidAt?: string | null
  createdAt: string
}

function normalizeStatus(status: string): AdminPaymentStatus {
  switch (status) {
    case 'SUCCESSFUL':
      return 'PAID'
    case 'PENDING':
    case 'FAILED':
    case 'CANCELED':
    case 'REVERSED':
    case 'REFUNDED':
    case 'PARTIALLY_REFUNDED':
      return status
    default:
      return 'PENDING'
  }
}

function mapPayment(p: BackendPayment): AdminPaymentRecord {
  return {
    id: String(p.id),
    transactionRef:
      p.transactionReference || p.receiptNumber || `PAY-${p.id}`,
    bookingCode: p.bookingReference,
    guestName: p.paymentType === 'DEPOSIT' ? 'Deposit' : 'Balance',
    amount: Number(p.amount ?? 0),
    currency: p.currency ?? 'USD',
    method: p.paymentMethod,
    status: normalizeStatus(p.paymentStatus),
    createdAt: p.createdAt,
    paymentType: p.paymentType,
    receiptNumber: p.receiptNumber ?? undefined,
    refundedAmount: p.refundedAmount ?? undefined,
    recordedBy: p.recordedBy ?? undefined,
    verifiedBy: p.verifiedBy ?? undefined,
    paidAt: p.paidAt ?? undefined,
  }
}

// Backend: GET /payments (bookingReference + pageable only — search/status
// filtering happens client-side after fetching a wide page).
export const paymentAdminService = {
  async list(params?: { bookingReference?: string; page?: number; size?: number }) {
    const body = await apiClient.get<
      ApiResponse<AdminPaginatedResponse<BackendPayment>>
    >('/payments', {
      params: { page: 0, size: 200, sort: 'createdAt,desc', ...params },
    })
    const page = body.data
    return {
      ...page,
      items: (page.items ?? []).map(mapPayment),
    }
  },
  async getById(paymentId: string | number) {
    const body = await apiClient.get<ApiResponse<BackendPayment>>(
      `/payments/${paymentId}`,
    )
    return mapPayment(body.data)
  },
}
