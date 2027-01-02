<script setup lang="ts">
import type { BadgeVariant, HotelStatus } from '~/components/common/StatusBadge.vue'
import type { BookingStatus, CustomerBookingSummary, PaymentStatus } from '~/types/booking'

const props = defineProps<{
  booking: CustomerBookingSummary
}>()

const totalGuests = computed(() => props.booking.adults + props.booking.children)

const formattedTotal = computed(() =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: props.booking.currency || 'USD',
  }).format(props.booking.totalAmount),
)

const bookingStatusMap: Record<BookingStatus, { status: HotelStatus; label?: string }> = {
  CONFIRMED: { status: 'confirmed' },
  PENDING: { status: 'pending' },
  CHECKED_IN: { status: 'checked_in' },
  CHECKED_OUT: { status: 'checked_out', label: 'Completed' },
  CANCELLED: { status: 'cancelled' },
}

const resolvedBookingStatus = computed(() => bookingStatusMap[props.booking.bookingStatus])

const paymentStatusMap: Record<PaymentStatus, { variant: BadgeVariant; label: string }> = {
  PAID: { variant: 'success', label: 'Payment: Paid' },
  PARTIALLY_PAID: { variant: 'warning', label: 'Payment: Partially Paid' },
  UNPAID: { variant: 'danger', label: 'Payment: Unpaid' },
  REFUNDED: { variant: 'neutral', label: 'Payment: Refunded' },
}

const resolvedPaymentStatus = computed(() =>
  props.booking.paymentStatus ? paymentStatusMap[props.booking.paymentStatus] : undefined,
)

const detailRoute = computed(
  () => `/customer/bookings/${encodeURIComponent(props.booking.bookingId)}`,
)
</script>

<template>
  <article
    class="rounded-2xl border border-[#E2E6EC] bg-white p-5 shadow-xs transition-all hover:border-[#2B3543]/40 hover:shadow-md"
  >
    <!-- Top Row: Reference, Room Name, Statuses -->
    <div class="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E6EC] pb-4">
      <div>
        <div class="flex flex-wrap items-center gap-2">
          <span class="rounded bg-[#F8F7F4] px-2 py-0.5 font-mono text-xs font-semibold text-[#2B3543]">
            {{ booking.bookingReference }}
          </span>
          <span class="text-xs text-gray-400">•</span>
          <span class="text-xs text-gray-500">Booked on {{ booking.bookingDate }}</span>
        </div>
        <h3 class="mt-1.5 font-serif text-lg font-bold text-[#2B3543] sm:text-xl">
          {{ booking.roomName }}
        </h3>
        <p class="text-xs font-medium text-gray-500">{{ booking.roomType }}</p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <CommonStatusBadge
          :status="resolvedBookingStatus.status"
          :label="resolvedBookingStatus.label"
          :pulse="booking.bookingStatus === 'CHECKED_IN' || booking.bookingStatus === 'PENDING'"
        />
        <CommonStatusBadge
          v-if="resolvedPaymentStatus"
          :variant="resolvedPaymentStatus.variant"
          :label="resolvedPaymentStatus.label"
        />
      </div>
    </div>

    <!-- Middle Grid: Stay Dates & Guests -->
    <div class="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
      <div class="rounded-xl bg-[#F8F7F4] px-3.5 py-2.5">
        <span class="block text-[11px] font-semibold uppercase tracking-wider text-gray-400">
          Check-In
        </span>
        <span class="mt-0.5 block font-semibold text-[#2B3543]">{{ booking.checkInDate }}</span>
      </div>

      <div class="rounded-xl bg-[#F8F7F4] px-3.5 py-2.5">
        <span class="block text-[11px] font-semibold uppercase tracking-wider text-gray-400">
          Check-Out
        </span>
        <span class="mt-0.5 block font-semibold text-[#2B3543]">{{ booking.checkOutDate }}</span>
      </div>

      <div class="rounded-xl bg-[#F8F7F4] px-3.5 py-2.5">
        <span class="block text-[11px] font-semibold uppercase tracking-wider text-gray-400">
          Guests & Rooms
        </span>
        <span class="mt-0.5 block font-semibold text-[#2B3543]">
          {{ totalGuests }} {{ totalGuests > 1 ? 'Guests' : 'Guest' }} · {{ booking.roomsCount }}
          {{ booking.roomsCount > 1 ? 'Rooms' : 'Room' }}
        </span>
      </div>
    </div>

    <!-- Bottom Row: Total Amount & View Details Action -->
    <div class="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#E2E6EC] pt-4">
      <div>
        <span class="text-xs text-gray-500">Total Amount</span>
        <p class="font-serif text-xl font-bold text-[#2B3543]">{{ formattedTotal }}</p>
      </div>

      <CommonBaseButton
        :to="detailRoute"
        variant="primary"
        size="md"
        suffix-icon="lucide:arrow-right"
      >
        View Booking Details
      </CommonBaseButton>
    </div>
  </article>
</template>