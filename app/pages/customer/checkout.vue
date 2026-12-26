<script setup lang="ts">
// =========================================
// Component Imports
// =========================================

import CheckoutRoomSummary from '~/components/booking/checkoutRoomSummary.vue'
import BookingPriceSummary from '~/components/booking/bookingPriceSummary.vue'
import GuestInformationForm from '~/components/booking/guestInformationForm.vue'
import BookingReview from '~/components/booking/bookingReview.vue'

// =========================================
// Type Imports
// =========================================

import type {
  BookingRoomInfo,
  BookingPriceBreakdown,
  BookingGuestInfo,
  CheckoutStep,
  CheckoutReservationDetails,
  BookingSubmissionStatus,
  GuestInformationErrors,
  CustomerBookingDraft,
  MockBookingScenario,
  MockBookingCreationResult
} from '~/types/booking'

// =========================================
// Page Configuration
// =========================================

definePageMeta({
  layout: 'customer',
  secureCheckout: true,
  breadcrumbs: [
    {
      label: 'Rooms',
      to: '/customer/room-list'
    },
    {
      label: 'Checkout'
    }
  ]
})

useHead({
  title: 'Checkout | StayZen Hotel',
})
const route = useRoute()

const getQueryValue = (value: unknown): string => {
  return typeof value === 'string' ? value : ''
}

const incomingRoomSelection = computed(() => ({
  roomId: getQueryValue(route.query.roomId),
  roomTypeId: getQueryValue(route.query.roomTypeId),
  checkIn: getQueryValue(route.query.checkIn),
  checkOut: getQueryValue(route.query.checkOut),
  guests: getQueryValue(route.query.guests),
  adults: getQueryValue(route.query.adults),
  children: getQueryValue(route.query.children),
  rooms: getQueryValue(route.query.rooms)
}))
const parseReservationDate = (value: string): number | null => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null
  }

  const date = new Date(`${value}T00:00:00Z`)

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    return null
  }

  return date.getTime()
}

  const customerRoomSelection = computed<CustomerRoomSelection | null>(() => {
  const selection = incomingRoomSelection.value

  if (
    !selection.roomId ||
    !selection.roomTypeId ||
    !selection.checkIn ||
    !selection.checkOut ||
    !selection.adults ||
    !selection.children ||
    !selection.rooms
  ) {
    return null
  }

  const adults = Number(selection.adults)
  const children = Number(selection.children)
  const rooms = Number(selection.rooms)
  const checkInDate = parseReservationDate(selection.checkIn)
  const checkOutDate = parseReservationDate(selection.checkOut)

if (
  checkInDate === null ||
  checkOutDate === null ||
  checkOutDate <= checkInDate
) {
  return null
}

  if (
    !Number.isSafeInteger(adults) ||
    !Number.isSafeInteger(children) ||
    !Number.isSafeInteger(rooms) ||
    adults < 1 ||
    children < 0 ||
    rooms < 1
  ) {
    return null
  }

  return {
    roomId: selection.roomId,
    roomTypeId: selection.roomTypeId,
    checkIn: selection.checkIn,
    checkOut: selection.checkOut,
    adults,
    children,
    rooms
  }
})
// =========================================
// Calculate Number of Nights
// =========================================

const selectedNights = computed<number>(() => {
  const selection = customerRoomSelection.value

  if (!selection) {
    return 0
  }

  const checkIn = parseReservationDate(selection.checkIn)
  const checkOut = parseReservationDate(selection.checkOut)

  if (checkIn === null || checkOut === null) {
    return 0
  }

  return (checkOut - checkIn) / (1000 * 60 * 60 * 24)
})
// =========================================
// Checkout Selection State
// =========================================

const hasIncomingSelection = computed(() => {
  return [
    'roomId',
    'roomTypeId',
    'checkIn',
    'checkOut',
    'guests',
    'adults',
    'children',
    'rooms'
  ].some(key => key in route.query)
})

const hasValidSelection = computed(() => {
  return customerRoomSelection.value !== null
})

const hasSelectionError = computed(() => {
  return hasIncomingSelection.value && !hasValidSelection.value
})

// =========================================
// Temporary Selected Room Mock Data
// =========================================

const selectedRoom = computed<BookingRoomInfo>(() => {
  const selection = customerRoomSelection.value

  if (selection) {
    return {
      roomId: selection.roomId,
      roomTypeId: selection.roomTypeId,
      roomName: 'Selected Room'
    }
  }

  // Mock room for preview only.
  return {
    roomId: 'ROOM-001',
    roomTypeId: 'TYPE-001',
    roomName: 'Deluxe King Suite',
    bedConfiguration: 'King Bed',
    maxGuests: 2,
    amenities: [
      'Free Wi-Fi',
      'Air Conditioning',
      'Garden View'
    ]
  }
})

// =========================================
// Temporary Reservation Mock Data
// =========================================

const reservation = {
  checkInDate: '2027-01-05',
  checkOutDate: '2027-01-08',
  adults: 2,
  children: 0,
  roomsCount: 1,
  nights: 3
}

// =========================================
// Temporary Price Mock Data
// =========================================


// =========================================
// Temporary Mock Price Breakdown
// =========================================

const priceBreakdown = computed<BookingPriceBreakdown>(() => {
  const nightlyRate = 280
  const nights = reservation.value.nights
  const roomsCount = reservation.value.roomsCount

  // Simulated pricing for frontend testing only.
  const subtotal = nightlyRate * nights * roomsCount

  const taxesAndFees = Number(
    (subtotal * 0.10).toFixed(2)
  )

  return {
    currency: 'USD',
    nightlyRate,
    nights,
    roomsCount,
    subtotal,
    taxesAndFees,
    discountAmount: 0,
    totalAmount: Number(
      (subtotal + taxesAndFees).toFixed(2)
    )
  }
})


// =========================================
// Temporary Hotel Policies
// =========================================

const hotelPolicies: string[] = [
  'Check-in and check-out times follow hotel policies.',
  'Special requests are subject to availability and are not guaranteed.',
  'Applicable cancellation and payment terms must be reviewed before booking.'
]

// =========================================
// Checkout Step State
// =========================================

type CheckoutStep = 'details' | 'review' | 'result'

const currentStep = ref<CheckoutStep>('details')

const steps = [
  { value: 'details', label: 'Your Details' },
  { value: 'review', label: 'Review & Confirm' },
  { value: 'result', label: 'Booking Result' }
] as const

const currentStepIndex = computed(() =>
  steps.findIndex(step => step.value === currentStep.value)
)

const isConfirmed = ref(false)

// =========================================
// Temporary Hotel Policies
// =========================================

const hotelPolicies: string[] = [
  'Check-in and check-out times follow hotel policies.',
  'Special requests are subject to availability and are not guaranteed.',
  'Applicable cancellation and payment terms must be reviewed before booking.'
]

// =========================================
// Checkout State
// =========================================

type CheckoutStep = 'details' | 'review'

const currentStep = ref<CheckoutStep>('details')

const isReviewStep = computed(
  () => currentStep.value === 'review'
)

const isConfirmed = ref(false)

const reviewCompleted = ref(false)

// =========================================
// Guest Information State
// =========================================

const guest = ref<BookingGuestInfo>({
  fullName: '',
  email: '',
  phone: '',
  specialRequests: ''
})

type GuestErrors = Partial<
  Record<keyof BookingGuestInfo, string>
>

const guestErrors = ref<GuestErrors>({})

const hasAttemptedReview = ref(false)

// =========================================
// Booking Submission State
// =========================================

type SubmissionStatus =
  | 'idle'
  | 'loading'
  | 'success'
  | 'error'

const submissionStatus =
  ref<SubmissionStatus>('idle')

const isSubmitting = ref(false)

const bookingReference = ref('')
const bookingError = ref('')

// =========================================
// Mock Testing Configuration
// =========================================

// Change to 'error' when testing failure.
// This must be removed during API integration.

const mockScenario = ref<'success' | 'error'>('success')

// =========================================
// Dynamic Page Heading
// =========================================

const pageTitle = computed(() => {
  switch (currentStep.value) {
    case 'review':
      return 'Review Your Reservation'

    case 'result':
      return 'Reservation Result'

    default:
      return 'Complete Your Reservation'
  }
})

const pageDescription = computed(() => {
  switch (currentStep.value) {
    case 'review':
      return 'Verify all details before confirming your reservation.'

    case 'result':
      return 'View the result of your reservation request.'

    default:
      return 'Review your stay details and enter guest information.'
  }
})

// =========================================
// Guest Information Validation
// =========================================

const validateGuestInformation = (): boolean => {
 const errors: GuestInformationErrors = {}

  // Full Name
  if (!guest.value.fullName.trim()) {
    errors.fullName = 'Full name is required.'
  }

  // Email Address
  const email = guest.value.email.trim()
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

  if (!email) {
    errors.email = 'Email address is required.'
  } else if (!emailPattern.test(email)) {
    errors.email = 'Please enter a valid email address.'
  }

  // Optional Phone Number
  const phone = guest.value.phone?.trim() ?? ''

  if (phone) {
    const phonePattern = /^\+?[\d\s()-]+$/
    const digits = phone.replace(/\D/g, '')

    if (
      !phonePattern.test(phone) ||
      digits.length < 7 ||
      digits.length > 15
    ) {
      errors.phone = 'Please enter a valid phone number.'
    }
  }

  // Validate Special Requests
  if ((guest.value.specialRequests?.length ?? 0) > 500) {
    errors.specialRequests =
      'Special requests cannot exceed 500 characters.'
  }

  guestErrors.value = errors

  return Object.keys(errors).length === 0
}

// =========================================
// Scroll and Focus Helpers
// =========================================

const pageHeading = ref<HTMLElement | null>(null)

const scrollToTop = async () => {
  await nextTick()

  pageHeading.value?.focus({
    preventScroll: true
  })

  if (import.meta.client) {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }
}

// =========================================
// Continue to Booking Review
// =========================================

const handleContinueToReview = async () => {
  hasAttemptedReview.value = true

  if (!validateGuestInformation()) {
    await nextTick()

    if (import.meta.client) {
      const firstInvalidField =
        document.querySelector<HTMLElement>(
          '[aria-invalid="true"]'
        )

      firstInvalidField?.focus()
    }

    return
  }

  // Reset previous confirmation
  isConfirmed.value = false
  reviewCompleted.value = false

  // Move to review step
  currentStep.value = 'review'

  await scrollToTop()
}

// =========================================
// Return to Guest Information
// =========================================

const handleEditDetails = async () => {
  currentStep.value = 'details'

  isConfirmed.value = false
  reviewCompleted.value = false

  await scrollToTop()
}

// =========================================
// Booking Review Confirmation
// =========================================

const canConfirmReservation = computed(() => {
  return (
    isReviewStep.value &&
    isConfirmed.value &&
    hotelPolicies.length > 0 &&
    !reviewCompleted.value
  )
})

const handleConfirmReservation = async () => {
  if (!canConfirmReservation.value) {
    return
  }

  // Validate again before proceeding
  if (!validateGuestInformation()) {
    await handleEditDetails()
    return
  }

  // Temporary confirmation for Requirement 3
  reviewCompleted.value = true

  // Actual booking submission will be
  // implemented in Requirement 4.
}

// =========================================
// Reset Confirmation When Guest Data Changes
// =========================================

watch(
  guest,
  () => {
    isConfirmed.value = false
    reviewCompleted.value = false

    if (hasAttemptedReview.value) {
      validateGuestInformation()
    }
  },
  { deep: true }
)

watch(isConfirmed, () => {
  reviewCompleted.value = false
})
</script>

<template>
  <div class="space-y-6">

    <!-- ================================= -->
    <!-- Page Heading -->
    <!-- ================================= -->

    <header>
      <p
        class="mb-2 text-xs font-semibold uppercase
               tracking-widest text-gray-500"
      >
        Reservation Checkout
      </p>

      <h1
        ref="pageHeading"
        tabindex="-1"
        class="font-serif text-3xl font-bold
               text-[#2B3543] outline-none sm:text-4xl"
      >
        {{
          isReviewStep
            ? 'Review Your Reservation'
            : 'Complete Your Reservation'
        }}
      </h1>

      <p class="mt-2 text-sm text-gray-500">
        {{
          isReviewStep
            ? 'Verify all details before confirming your reservation.'
            : 'Review your stay details and enter guest information.'
        }}
      </p>
    </header>

    <!-- ================================= -->
    <!-- Checkout Progress -->
    <!-- ================================= -->

    <div
      class="flex items-center justify-center gap-3
             rounded-xl border border-[#E2E6EC]
             bg-white p-4 sm:gap-6"
    >

      <!-- Step 1 -->

      <div class="flex items-center gap-2">

        <span
          class="flex h-8 w-8 shrink-0 items-center
                 justify-center rounded-full text-sm
                 font-semibold"
          :class="isReviewStep
            ? 'bg-green-100 text-green-700'
            : 'bg-[#233548] text-white'"
        >
          <Icon
            v-if="isReviewStep"
            name="lucide:check"
            class="h-4 w-4"
            aria-hidden="true"
          />

          <span v-else>1</span>
        </span>

        <span
          class="text-xs font-medium
                 text-[#2B3543] sm:text-sm"
          :aria-current="!isReviewStep
            ? 'step'
            : undefined"
        >
          Your Details
        </span>

      </div>

      <!-- Connector -->

      <div
        class="h-px w-8 bg-[#E2E6EC] sm:w-20"
        aria-hidden="true"
      />

      <!-- Step 2 -->

      <div class="flex items-center gap-2">

        <span
          class="flex h-8 w-8 shrink-0 items-center
                 justify-center rounded-full text-sm
                 font-semibold"
          :class="isReviewStep
            ? 'bg-[#233548] text-white'
            : 'bg-gray-100 text-gray-500'"
        >
          2
        </span>

        <span
          class="text-xs font-medium sm:text-sm"
          :class="isReviewStep
            ? 'text-[#2B3543]'
            : 'text-gray-500'"
          :aria-current="isReviewStep
            ? 'step'
            : undefined"
        >
          Review &amp; Confirm
        </span>

      </div>

    </div>

    <!-- ================================= -->
    <!-- Mock Data Notice -->
    <!-- ================================= -->

    <nav
      aria-label="Checkout progress"
      class="rounded-xl border border-[#E2E6EC]
             bg-white p-4 sm:p-5"
    >

      <ol class="grid grid-cols-3 gap-2 sm:gap-6">

        <li
          v-for="(step, index) in steps"
          :key="step.value"
          class="flex flex-col items-center
                 justify-center gap-2 text-center
                 sm:flex-row"
          :aria-current="currentStep === step.value
            ? 'step'
            : undefined"
        >

          <!-- Step Number / Completed Icon -->

          <span
            class="flex h-9 w-9 shrink-0
                   items-center justify-center
                   rounded-full text-sm font-semibold"
            :class="[
              index < currentStepIndex
                ? 'bg-green-100 text-green-700'
                : index === currentStepIndex
                  ? 'bg-[#233548] text-white'
                  : 'bg-gray-100 text-gray-500'
            ]"
          >

            <Icon
              v-if="index < currentStepIndex"
              name="lucide:check"
              class="h-4 w-4"
              aria-hidden="true"
            />

            <span v-else>
              {{ index + 1 }}
            </span>

          </span>

          <span
            class="text-xs font-medium sm:text-sm"
            :class="index <= currentStepIndex
              ? 'text-[#2B3543]'
              : 'text-gray-400'"
          >
            {{ step.label }}
          </span>

        </li>

      </ol>

    </nav>

    <div>
      <h3 class="font-semibold text-red-800">
        Incomplete Reservation Details
      </h3>

    <div
      class="flex items-start gap-2 rounded-lg
             border border-amber-200 bg-amber-50
             p-3 text-sm text-amber-800"
    >
      <Icon
        name="lucide:info"
        class="mt-0.5 h-4 w-4 shrink-0"
        aria-hidden="true"
      />

      Preview only. Reservation details, prices and
      policies are temporary mock data.
    </div>
  </div>
</div>

    <!-- ================================= -->
    <!-- STEP 1 & STEP 2 -->
    <!-- Details and Review -->
    <!-- ================================= -->

    <div
      v-if="currentStep !== 'result'"
      class="grid grid-cols-1 items-start
             gap-6 lg:grid-cols-12"
    >

      <!-- Left Column -->

      <div class="min-w-0 space-y-6 lg:col-span-8">

        <!-- STEP 1: CHECKOUT DETAILS -->

        <template v-if="currentStep === 'details'">

          <!-- Selected Room Summary -->

          <CheckoutRoomSummary
            :room="selectedRoom"
            :check-in-date="reservation.checkInDate"
            :check-out-date="reservation.checkOutDate"
            :adults="reservation.adults"
            :children="reservation.children"
            :rooms-count="reservation.roomsCount"
            :nights="reservation.nights"
          />

          <!-- Guest Information Form -->

          <GuestInformationForm
            v-model="guest"
            :errors="guestErrors"
          />

          <!-- Validation Error -->

          <div
            v-if="hasAttemptedReview &&
                  Object.keys(guestErrors).length > 0"
            class="flex items-start gap-3 rounded-xl
                   border border-red-200 bg-red-50 p-4"
            role="alert"
          >
            <Icon
              name="lucide:alert-circle"
              class="mt-0.5 h-5 w-5 shrink-0
                     text-red-600"
              aria-hidden="true"
            />

            <div>
              <p class="text-sm font-semibold text-red-800">
                Please check your guest information.
              </p>

              <p class="mt-1 text-xs text-red-700">
                Correct the highlighted fields
                before continuing.
              </p>
            </div>
          </div>

        </template>

        <!-- STEP 2: BOOKING REVIEW -->

        <template v-else>

          <BookingReview
            v-model:confirmed="isConfirmed"
            :room="selectedRoom"
            :guest="guest"
            :price="priceBreakdown"
            :check-in-date="reservation.checkInDate"
            :check-out-date="reservation.checkOutDate"
            :adults="reservation.adults"
            :children="reservation.children"
            :hotel-policies="hotelPolicies"
            @edit="handleEditDetails"
          />

          <!-- Temporary Review Success -->

          <div
            v-if="reviewCompleted"
            class="flex items-start gap-3 rounded-xl
                   border border-green-200 bg-green-50
                   p-4"
            role="status"
          >
            <Icon
              name="lucide:circle-check"
              class="mt-0.5 h-5 w-5 shrink-0
                     text-green-600"
              aria-hidden="true"
            />

            <div>
              <p class="text-sm font-semibold text-green-800">
                Reservation review completed.
              </p>

              <p class="mt-1 text-xs text-green-700">
                Your details have been reviewed and
                confirmed. No booking has been created yet.
              </p>
            </div>
          </div>

        </template>

      </div>

      <!-- ================================= -->
      <!-- Right Column -->
      <!-- ================================= -->

      <aside class="min-w-0 lg:col-span-4">

        <div class="space-y-4 lg:sticky lg:top-24">

          <!-- Price Summary -->

          <BookingPriceSummary
            :price="priceBreakdown"
          />

          <!-- Checkout Actions -->

          <div
            class="space-y-3 rounded-2xl border
                   border-[#E2E6EC] bg-white
                   p-5 shadow-sm"
          >

            <!-- STEP 1: Continue to Review -->

            <template v-if="currentStep === 'details'">

              <button
                type="button"
                class="flex w-full items-center
                       justify-center gap-2 rounded-lg
                       bg-[#233548] px-5 py-3.5
                       text-sm font-semibold text-white
                       transition hover:bg-[#34495E]
                       focus-visible:outline-2
                       focus-visible:outline-offset-2
                       focus-visible:outline-[#233548]"
                @click="handleContinueToReview"
              >
                Continue to Review

                <Icon
                  name="lucide:arrow-right"
                  class="h-4 w-4"
                  aria-hidden="true"
                />
              </button>

              <p
                class="text-center text-xs
                       leading-relaxed text-gray-500"
              >
                You can review your reservation details
                before confirming your booking.
              </p>

            </template>

            <!-- STEP 2: Confirm Reservation -->

            <template v-else>

              <button
                type="button"
                :disabled="!canConfirmReservation"
                class="flex w-full items-center
                       justify-center gap-2 rounded-lg
                       bg-[#233548] px-5 py-3.5
                       text-sm font-semibold text-white
                       transition enabled:hover:bg-[#34495E]
                       disabled:cursor-not-allowed
                       disabled:opacity-50"
                @click="handleConfirmReservation"
              >
                <Icon
                  name="lucide:check-circle"
                  class="h-4 w-4"
                  aria-hidden="true"
                />

                {{
                  reviewCompleted
                    ? 'Review Confirmed'
                    : 'Confirm Reservation'
                }}
              </button>

              <!-- Confirmation Requirement -->

              <p
                v-if="!isConfirmed"
                class="text-center text-xs
                       leading-relaxed text-gray-500"
              >
                Please acknowledge the booking policies
                before confirming your reservation.
              </p>

              <!-- Back Button -->

              <button
                type="button"
                class="flex w-full items-center
                       justify-center gap-2 rounded-lg
                       border border-[#E2E6EC]
                       px-5 py-3 text-sm font-medium
                       text-[#233548] transition
                       hover:bg-[#F8F7F4]"
                @click="handleEditDetails"
              >
                <Icon
                  name="lucide:arrow-left"
                  class="h-4 w-4"
                  aria-hidden="true"
                />

                Back to Details
              </button>

            </template>

          </div>

        </div>

      </aside>

    </div>

    <!-- ================================= -->
    <!-- STEP 3: Booking Result -->
    <!-- ================================= -->

    <div
      v-else
      class="mx-auto w-full max-w-3xl space-y-4"
    >

      <BookingResult
        v-if="submissionStatus !== 'idle'"
        :status="submissionStatus"
        :booking-reference="bookingReference"
        :error-message="bookingError"
        :room="selectedRoom"
        :guest="guest"
        :price="priceBreakdown"
        :check-in-date="reservation.checkInDate"
        :check-out-date="reservation.checkOutDate"
        :adults="reservation.adults"
        :children="reservation.children"
        :is-mock="true"
        :can-retry="submissionStatus === 'error' &&
                    !isSubmitting"
        @retry="handleRetryBooking"
        @back="handleBackToReview"
      />

      <!-- Change Scenario for Retry Testing -->

      <div
        v-if="submissionStatus === 'error'"
        class="rounded-xl border border-dashed
               border-gray-300 bg-white p-4"
      >

        <label
          for="retry-scenario"
          class="mb-2 block text-xs
                 font-semibold text-gray-600"
        >
          Mock Retry Scenario
        </label>

        <select
          id="retry-scenario"
          v-model="mockScenario"
          class="w-full rounded-lg border
                 border-[#E2E6EC] bg-white
                 px-3 py-2 text-sm
                 text-[#2B3543]"
        >
          <option value="success">
            Simulate Success
          </option>

          <option value="error">
            Simulate Failure
          </option>
        </select>

        <p class="mt-2 text-xs text-gray-500">
          Change to Simulate Success and click
          Try Again to test recovery.
        </p>

      </div>

    </div>

  </div>
</template>
