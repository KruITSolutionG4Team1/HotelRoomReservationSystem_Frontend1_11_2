import type { PaymentStatus } from '~/types/payment';

export function formatPaymentAmount(
  amount: number,
  currency = 'USD'
): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount);
}

export function formatPaymentDate(
  date: string | null
): string {
  if (!date) return 'Not available';

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Not available';
  }

  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(parsedDate);
}

export function getPaymentStatusLabel(
  status: PaymentStatus
): string {
  const labels: Record<PaymentStatus, string> = {
    pending: 'Pending',
    processing: 'Processing',
    successful: 'Paid',
    failed: 'Failed',
    cancelled: 'Cancelled',
    expired: 'Expired',
    refunded: 'Refunded',
    partially_refunded: 'Partially refunded',
  };

  return labels[status];
}

export function isFinalPaymentStatus(
  status: PaymentStatus
): boolean {
  return [
    'successful',
    'failed',
    'cancelled',
    'expired',
    'refunded',
    'partially_refunded',
  ].includes(status);
}

export function canInitiatePayment(
  amountDue: number
): boolean {
  return Number.isFinite(amountDue) && amountDue > 0;
}

export function formatReceiptDate(dateString: string | null): string {
  if (!dateString) return 'Not available';

  const parsedDate = new Date(dateString);
  if (Number.isNaN(parsedDate.getTime())) {
    return 'Not available';
  }

  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(parsedDate);
}

export function getPaymentStatusBadgeStyle(status: PaymentStatus): {
  pill: string;
  dot: string;
} {
  switch (status) {
    case 'successful':
      return {
        pill: 'bg-emerald-50 text-emerald-700 border border-emerald-200/60',
        dot: 'bg-emerald-500',
      };
    case 'pending':
    case 'processing':
      return {
        pill: 'bg-amber-50 text-amber-700 border border-amber-200/60',
        dot: 'bg-amber-500',
      };
    case 'refunded':
    case 'partially_refunded':
      return {
        pill: 'bg-indigo-50 text-indigo-700 border border-indigo-200/60',
        dot: 'bg-indigo-500',
      };
    case 'failed':
    case 'cancelled':
    case 'expired':
      return {
        pill: 'bg-rose-50 text-rose-700 border border-rose-200/60',
        dot: 'bg-rose-500',
      };
    default:
      return {
        pill: 'bg-slate-100 text-slate-600 border border-slate-200/60',
        dot: 'bg-slate-500',
      };
  }
}