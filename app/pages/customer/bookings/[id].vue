<script setup lang="ts">
import type { BadgeVariant, HotelStatus } from '~/components/common/StatusBadge.vue'
import { useBookingService } from '~/composables/useBookingService'
import type { BookingStatus, CustomerBookingDetails, PaymentStatus } from '~/types/booking'

definePageMeta({
  layout: 'customer',
})

const route = useRoute()
const { getBookingById } = useBookingService()

const bookingId = computed(() => String(route.params.id || ''))
const booking = ref<CustomerBookingDetails | null>(null)
const loading = ref(true)
const apiError = ref<unknown | null>(null)
const isUsingMockData = ref(false)
const copiedRef = ref(false)

const errorStatus = computed<number | null>(() => {
  const err = apiError.value as { status?: number; response?: { status?: number } } | null
  return err?.status ?? err?.response?.status ?? null
})

const errorTitle = computed(() => {
  if (errorStatus.value === 403) return 'Access Denied'
  if (errorStatus.value === 404) return 'Booking Not Found'
  return 'Unable to Load Booking Details'
})

const canRetryError = computed(
  () => errorStatus.value !== 403 && errorStatus.value !== 404,
)

const formatCurrency = (amount: number, currency = 'USD') =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount)

const bookingStatusMap: Record<BookingStatus, { status: HotelStatus; label?: string }> = {
  CONFIRMED: { status: 'confirmed' },
  PENDING: { status: 'pending' },
  CHECKED_IN: { status: 'checked_in' },
  CHECKED_OUT: { status: 'checked_out', label: 'Completed' },
  CANCELLED: { status: 'cancelled' },
}

const resolvedBookingStatus = computed(() => {
  if (!booking.value) return null
  return bookingStatusMap[booking.value.bookingStatus]
})

const paymentStatusMap: Record<PaymentStatus, { variant: BadgeVariant; label: string }> = {
  PAID: { variant: 'success', label: 'Paid' },
  PARTIALLY_PAID: { variant: 'warning', label: 'Partially Paid' },
  UNPAID: { variant: 'danger', label: 'Unpaid' },
  REFUNDED: { variant: 'neutral', label: 'Refunded' },
}

const resolvedPaymentStatus = computed(() => {
  if (!booking.value?.paymentStatus) return null
  return paymentStatusMap[booking.value.paymentStatus]
})

const copyReference = async () => {
  if (!booking.value?.bookingReference || !import.meta.client) return
  try {
    await navigator.clipboard.writeText(booking.value.bookingReference)
    copiedRef.value = true
    setTimeout(() => {
      copiedRef.value = false
    }, 2000)
  } catch {
    // Ignore clipboard errors on restricted contexts
  }
}

const fetchBookingDetails = async () => {
  if (!bookingId.value) {
    apiError.value = 'No reservation identifier was provided in the URL.'
    loading.value = false
    return
  }

  loading.value = true
  apiError.value = null

  try {
    const result = await getBookingById(bookingId.value)
    booking.value = result.data
    isUsingMockData.value = result.isMock
  } catch (err: unknown) {
    apiError.value = err
  } finally {
    loading.value = false
  }
}

watch(bookingId, () => {
  fetchBookingDetails()
})

onMounted(() => {
  fetchBookingDetails()
})
</script>

<template>
  <div class="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
    <!-- Top Back Navigation & Mock Badge -->
    <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
      <CommonBaseButton
        to="/customer/bookings"
        variant="outline"
        size="sm"
        prefix-icon="lucide:arrow-left"
      >
        Back to My Bookings
      </CommonBaseButton>

      <CommonBaseTooltip
        v-if="isUsingMockData"
        content="Displaying preview data while the backend API is unreachable."
        placement="bottom"
      >
        <CommonStatusBadge
          variant="warning"
          label="Offline Sample Data (API Pending)"
        />
      </CommonBaseTooltip>
    </div>

    <!-- Loading Skeleton State -->
    <div v-if="loading" class="space-y-6">
      <CommonLoadingSkeleton variant="rect" height="128px" rounded="lg" />
      <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div class="space-y-6 lg:col-span-2">
          <CommonLoadingSkeleton variant="rect" height="220px" rounded="lg" />
          <CommonLoadingSkeleton variant="rect" height="180px" rounded="lg" />
        </div>
        <div class="space-y-6">
          <CommonLoadingSkeleton variant="rect" height="240px" rounded="lg" />
          <CommonLoadingSkeleton variant="rect" height="160px" rounded="lg" />
        </div>
      </div>
    </div>

    <!-- Error / Not Found / Access Denied State -->
    <div v-else-if="apiError" class="space-y-4">
      <CommonApiError
        :title="errorTitle"
        :error="apiError"
        :retryable="canRetryError"
        @retry="fetchBookingDetails"
      />

      <div>
        <CommonBaseButton
          to="/customer/bookings"
          variant="primary"
          size="md"
          prefix-icon="lucide:arrow-left"
        >
          Return to My Bookings
        </CommonBaseButton>
      </div>
    </div>

    <!-- Main Booking Details Content -->
    <div v-else-if="booking" class="space-y-6">
      <!-- Header Summary Card -->
      <section class="rounded-2xl border border-[#E2E6EC] bg-white p-6 shadow-xs">
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <span class="rounded bg-[#F8F7F4] px-2.5 py-1 font-mono text-xs font-semibold text-[#2B3543]">
                {{ booking.bookingReference }}
              </span>

              <CommonBaseTooltip
                :content="copiedRef ? 'Copied!' : 'Copy booking reference'"
                placement="top"
              >
                <CommonBaseButton
                  variant="outline"
                  size="sm"
                  :prefix-icon="copiedRef ? 'lucide:check' : 'lucide:copy'"
                  class="px-2! py-1! text-xs"
                  @click="copyReference"
                >
                  {{ copiedRef ? 'Copied' : 'Copy' }}
                </CommonBaseButton>
              </CommonBaseTooltip>

              <span class="text-xs text-gray-400">•</span>
              <span class="text-xs text-gray-500">Booked on {{ booking.bookingDate }}</span>
            </div>

            <h1 class="mt-2 font-serif text-2xl font-bold text-[#2B3543] sm:text-3xl">
              {{ booking.roomName }}
            </h1>
            <p class="mt-0.5 text-sm text-gray-500">
              {{ booking.roomType }}
              <span v-if="booking.room.roomNumber"> · Room #{{ booking.room.roomNumber }}</span>
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <CommonStatusBadge
              v-if="resolvedBookingStatus"
              :status="resolvedBookingStatus.status"
              :label="resolvedBookingStatus.label"
              size="lg"
              :pulse="booking.bookingStatus === 'CHECKED_IN' || booking.bookingStatus === 'PENDING'"
            />
            <CommonStatusBadge
              v-if="resolvedPaymentStatus"
              :variant="resolvedPaymentStatus.variant"
              :label="`Payment: ${resolvedPaymentStatus.label}`"
              size="lg"
            />
          </div>
        </div>

        <!-- Check-In / Check-Out / Duration Highlight Bar -->
        <div class="mt-6 grid grid-cols-1 gap-3 border-t border-[#E2E6EC] pt-5 sm:grid-cols-3">
          <div class="rounded-xl bg-[#F8F7F4] p-3.5">
            <span class="block text-[11px] font-semibold uppercase tracking-wider text-gray-400">
              Check-In Date
            </span>
            <span class="mt-1 block text-base font-bold text-[#2B3543]">
              {{ booking.checkInDate }}
            </span>
            <span class="text-xs text-gray-500">From 2:00 PM</span>
          </div>

          <div class="rounded-xl bg-[#F8F7F4] p-3.5">
            <span class="block text-[11px] font-semibold uppercase tracking-wider text-gray-400">
              Check-Out Date
            </span>
            <span class="mt-1 block text-base font-bold text-[#2B3543]">
              {{ booking.checkOutDate }}
            </span>
            <span class="text-xs text-gray-500">Until 12:00 PM</span>
          </div>

          <div class="rounded-xl bg-[#F8F7F4] p-3.5">
            <span class="block text-[11px] font-semibold uppercase tracking-wider text-gray-400">
              Stay Summary
            </span>
            <span class="mt-1 block text-base font-bold text-[#2B3543]">
              {{ booking.nights }} {{ booking.nights > 1 ? 'Nights' : 'Night' }} ·
              {{ booking.roomsCount }} {{ booking.roomsCount > 1 ? 'Rooms' : 'Room' }}
            </span>
            <span class="text-xs text-gray-500">
              {{ booking.adults }} {{ booking.adults > 1 ? 'Adults' : 'Adult' }}
              <template v-if="booking.children > 0">
                , {{ booking.children }} {{ booking.children > 1 ? 'Children' : 'Child' }}
              </template>
            </span>
          </div>
        </div>
      </section>

      <!-- Two-Column Details Layout -->
      <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <!-- Left Column: Room & Guest Information -->
        <div class="space-y-6 lg:col-span-2">
          <!-- Room Details Card -->
          <section class="rounded-2xl border border-[#E2E6EC] bg-white p-6 shadow-xs">
            <h2 class="font-serif text-lg font-bold text-[#2B3543]">
              Room & Accommodation Details
            </h2>

            <dl class="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt class="text-xs font-medium text-gray-500">Room Category</dt>
                <dd class="mt-0.5 font-semibold text-[#2B3543]">{{ booking.room.roomName }}</dd>
              </div>
              <div v-if="booking.room.bedConfiguration">
                <dt class="text-xs font-medium text-gray-500">Bed Configuration</dt>
                <dd class="mt-0.5 font-semibold text-[#2B3543]">
                  {{ booking.room.bedConfiguration }}
                </dd>
              </div>
              <div v-if="booking.room.maxGuests">
                <dt class="text-xs font-medium text-gray-500">Maximum Occupancy</dt>
                <dd class="mt-0.5 font-semibold text-[#2B3543]">
                  Up to {{ booking.room.maxGuests }} Guests
                </dd>
              </div>
              <div>
                <dt class="text-xs font-medium text-gray-500">Assigned Room Number</dt>
                <dd class="mt-0.5 font-semibold text-[#2B3543]">
                  {{ booking.room.roomNumber ? `Room ${booking.room.roomNumber}` : 'Assigned upon check-in' }}
                </dd>
              </div>
            </dl>

            <div v-if="booking.room.amenities?.length" class="mt-5 border-t border-[#E2E6EC] pt-4">
              <span class="block text-xs font-semibold uppercase tracking-wider text-gray-400">
                Included Amenities
              </span>
              <div class="mt-2.5 flex flex-wrap gap-2">
                <span
                  v-for="amenity in booking.room.amenities"
                  :key="amenity"
                  class="inline-flex items-center gap-1.5 rounded-lg bg-[#F8F7F4] px-3 py-1.5 text-xs font-medium text-[#2B3543]"
                >
                  <Icon name="lucide:check" class="h-3.5 w-3.5 text-[#1C7A3B]" aria-hidden="true" />
                  {{ amenity }}
                </span>
              </div>
            </div>
          </section>

          <!-- Guest Information Card -->
          <section class="rounded-2xl border border-[#E2E6EC] bg-white p-6 shadow-xs">
            <h2 class="font-serif text-lg font-bold text-[#2B3543]">
              Primary Guest Information
            </h2>

            <dl class="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt class="text-xs font-medium text-gray-500">Full Name</dt>
                <dd class="mt-0.5 font-semibold text-[#2B3543]">{{ booking.guest.fullName }}</dd>
              </div>
              <div>
                <dt class="text-xs font-medium text-gray-500">Email Address</dt>
                <dd class="mt-0.5 font-semibold text-[#2B3543]">{{ booking.guest.email }}</dd>
              </div>
              <div v-if="booking.guest.phone">
                <dt class="text-xs font-medium text-gray-500">Phone Number</dt>
                <dd class="mt-0.5 font-semibold text-[#2B3543]">{{ booking.guest.phone }}</dd>
              </div>
            </dl>

            <div
              v-if="booking.guest.specialRequests"
              class="mt-4 rounded-xl border border-[#E2E6EC] bg-[#F8F7F4] p-3.5"
            >
              <span class="block text-xs font-semibold text-[#2B3543]">Special Requests</span>
              <p class="mt-1 text-xs leading-relaxed text-gray-600">
                {{ booking.guest.specialRequests }}
              </p>
            </div>
          </section>

          <!-- Hotel Policies Card -->
          <section
            v-if="booking.hotelPolicies?.length"
            class="rounded-2xl border border-[#E2E6EC] bg-white p-6 shadow-xs"
          >
            <h2 class="font-serif text-lg font-bold text-[#2B3543]">
              Hotel & Cancellation Policies
            </h2>
            <ul class="mt-3 space-y-2 text-xs leading-relaxed text-gray-600 sm:text-sm">
              <li
                v-for="(policy, idx) in booking.hotelPolicies"
                :key="idx"
                class="flex items-start gap-2"
              >
                <Icon
                  name="lucide:info"
                  class="mt-0.5 h-4 w-4 shrink-0 text-[#2B3543]/70"
                  aria-hidden="true"
                />
                <span>{{ policy }}</span>
              </li>
            </ul>
          </section>
        </div>

        <!-- Right Column: Price Breakdown & Payment Summary -->
        <div class="space-y-6">
          <!-- Price Breakdown Card -->
          <section class="rounded-2xl border border-[#E2E6EC] bg-white p-6 shadow-xs">
            <h2 class="font-serif text-lg font-bold text-[#2B3543]">
              Price Breakdown
            </h2>

            <div class="mt-4 space-y-3 text-sm">
              <div class="flex items-center justify-between text-gray-600">
                <span>
                  {{ formatCurrency(booking.priceBreakdown.nightlyRate, booking.priceBreakdown.currency) }}
                  × {{ booking.priceBreakdown.nights }}
                  {{ booking.priceBreakdown.nights > 1 ? 'nights' : 'night' }}
                  <template v-if="booking.priceBreakdown.roomsCount > 1">
                    × {{ booking.priceBreakdown.roomsCount }} rooms
                  </template>
                </span>
                <span class="font-medium text-[#2B3543]">
                  {{ formatCurrency(booking.priceBreakdown.subtotal, booking.priceBreakdown.currency) }}
                </span>
              </div>

              <div
                v-if="booking.priceBreakdown.discountAmount && booking.priceBreakdown.discountAmount > 0"
                class="flex items-center justify-between text-[#1C7A3B]"
              >
                <span>Discount</span>
                <span class="font-medium">
                  -{{ formatCurrency(booking.priceBreakdown.discountAmount, booking.priceBreakdown.currency) }}
                </span>
              </div>

              <div class="flex items-center justify-between text-gray-600">
                <span>Taxes & Service Fees</span>
                <span class="font-medium text-[#2B3543]">
                  {{ formatCurrency(booking.priceBreakdown.taxesAndFees, booking.priceBreakdown.currency) }}
                </span>
              </div>

              <div class="flex items-center justify-between border-t border-[#E2E6EC] pt-3">
                <span class="font-semibold text-[#2B3543]">Total Amount</span>
                <span class="font-serif text-xl font-bold text-[#2B3543]">
                  {{ formatCurrency(booking.priceBreakdown.totalAmount, booking.priceBreakdown.currency) }}
                </span>
              </div>
            </div>
          </section>

          <!-- Payment Summary Card -->
          <section
            v-if="booking.paymentSummary"
            class="rounded-2xl border border-[#E2E6EC] bg-white p-6 shadow-xs"
          >
            <div class="flex items-center justify-between gap-2">
              <h2 class="font-serif text-lg font-bold text-[#2B3543]">
                Payment Summary
              </h2>
              <CommonStatusBadge
                v-if="resolvedPaymentStatus"
                :variant="resolvedPaymentStatus.variant"
                :label="resolvedPaymentStatus.label"
                size="sm"
              />
            </div>

            <dl class="mt-4 space-y-3 text-sm">
              <div v-if="booking.paymentSummary.paymentMethod" class="flex justify-between gap-2">
                <dt class="text-gray-500">Payment Method</dt>
                <dd class="font-semibold text-[#2B3543]">
                  {{ booking.paymentSummary.paymentMethod }}
                </dd>
              </div>

              <div
                v-if="booking.paymentSummary.transactionReference"
                class="flex justify-between gap-2"
              >
                <dt class="text-gray-500">Transaction ID</dt>
                <dd class="font-mono text-xs font-semibold text-[#2B3543]">
                  {{ booking.paymentSummary.transactionReference }}
                </dd>
              </div>

              <div v-if="booking.paymentSummary.paidAt" class="flex justify-between gap-2">
                <dt class="text-gray-500">Paid Date</dt>
                <dd class="font-medium text-[#2B3543]">{{ booking.paymentSummary.paidAt }}</dd>
              </div>

              <div class="flex justify-between gap-2 border-t border-[#E2E6EC] pt-3">
                <dt class="text-gray-500">Amount Paid</dt>
                <dd class="font-semibold text-[#1C7A3B]">
                  {{ formatCurrency(booking.paymentSummary.paidAmount, booking.currency) }}
                </dd>
              </div>

              <div class="flex justify-between gap-2">
                <dt class="text-gray-500">Balance Due</dt>
                <dd
                  :class="[
                    'font-bold',
                    booking.paymentSummary.balanceDue > 0 ? 'text-[#DC2626]' : 'text-[#2B3543]',
                  ]"
                >
                  {{ formatCurrency(booking.paymentSummary.balanceDue, booking.currency) }}
                </dd>
              </div>
            </dl>
          </section>
        </div>
      </div>
    </div>
  </div>
</template>