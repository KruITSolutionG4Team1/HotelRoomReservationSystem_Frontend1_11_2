
<script setup lang="ts">
// =========================================
// Component Imports
// =========================================

import CheckoutRoomSummary from '~/components/booking/checkoutRoomSummary.vue'
import BookingPriceSummary from '~/components/booking/bookingPriceSummary.vue'
import GuestInformationForm from '~/components/booking/guestInformationForm.vue'
import BookingReview from '~/components/booking/bookingReview.vue'
import BookingResult from '~/components/booking/bookingResult.vue'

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
  MockBookingCreationResult,
  CustomerRoomSelection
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
  title: 'Checkout | StayZen Hotel'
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

const reservation = computed<CheckoutReservationDetails>(() => {
  const selection = customerRoomSelection.value

  // Use incoming reservation data.
  if (selection) {
    return {
      checkInDate: selection.checkIn,
      checkOutDate: selection.checkOut,
      adults: selection.adults,
      children: selection.children,
      roomsCount: selection.rooms,
      nights: selectedNights.value
    }
  }

  // Temporary mock data for preview only.
  return {
    checkInDate: '2027-01-05',
    checkOutDate: '2027-01-08',
    adults: 2,
    children: 0,
    roomsCount: 1,
    nights: 3
  }
})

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
// Guest Information State
// =========================================

const guest = ref<BookingGuestInfo>({
  fullName: '',
  email: '',
  phone: '',
  specialRequests: ''
})

const guestErrors = ref<GuestInformationErrors>({})
const hasAttemptedReview = ref(false)

// =========================================
// Booking Submission State
// =========================================

const submissionStatus =
  ref<BookingSubmissionStatus>('idle')

const isSubmitting = ref(false)

const bookingReference = ref('')
const bookingError = ref('')

// =========================================
// Mock Testing Configuration
// =========================================

// Change to 'error' when testing failure.
// This must be removed during API integration.

const mockScenario = ref<MockBookingScenario>('success')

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

  // Optional Special Requests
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
const guestFormContainer = ref<HTMLElement | null>(null)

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

const focusInvalidField = async () => {
  await nextTick()

  const firstInvalidField =
    guestFormContainer.value?.querySelector<HTMLElement>(
      '[aria-invalid="true"]'
    )

  firstInvalidField?.focus()
}

// =========================================
// Continue to Booking Review
// =========================================

const handleContinueToReview = async () => {
  if (isSubmitting.value || hasSelectionError.value) return

  hasAttemptedReview.value = true

  if (!validateGuestInformation()) {
    await focusInvalidField()
    return
  }

  isConfirmed.value = false
  bookingError.value = ''

  currentStep.value = 'review'

  await scrollToTop()
}

// =========================================
// Return to Guest Information
// =========================================

const handleEditDetails = async () => {
  if (
    isSubmitting.value ||
    submissionStatus.value === 'success'
  ) {
    return
  }

  currentStep.value = 'details'
  isConfirmed.value = false

  submissionStatus.value = 'idle'
  bookingError.value = ''
  bookingReference.value = ''

  await scrollToTop()
}

// =========================================
// Confirmation Permission
// =========================================


const canConfirmReservation = computed(() => {
  return (
    currentStep.value === 'review' &&
    !hasIncomingSelection.value &&
    !hasSelectionError.value &&
    isConfirmed.value &&
    hotelPolicies.length > 0 &&
    submissionStatus.value === 'idle' &&
    !isSubmitting.value
  )
})

// =========================================
// Prepare Customer Booking Draft
// =========================================


const buildBookingDraft = (): CustomerBookingDraft => {
  return {
    roomTypeId: selectedRoom.value.roomTypeId,
    checkInDate: reservation.value.checkInDate,
    checkOutDate: reservation.value.checkOutDate,
    adults: reservation.value.adults,
    children: reservation.value.children,
    roomQuantity: reservation.value.roomsCount,

    guest: {
      fullName: guest.value.fullName.trim(),
      email: guest.value.email.trim(),
      phone: guest.value.phone?.trim() || undefined,
      specialRequests:
        guest.value.specialRequests?.trim() || undefined
    }
  }
}


// =========================================
// Temporary Mock Booking Submission
// =========================================

const createMockBooking = async (
  draft: CustomerBookingDraft
): Promise<MockBookingCreationResult> => {

  const scenario = mockScenario.value

  // Simulate a network request
  await new Promise<void>((resolve) => {
    setTimeout(resolve, 1500)
  })

  if (scenario === 'error') {
    throw new Error(
      'The simulated booking request failed. Please try again.'
    )
  }

  // Basic mock data check
  if (!draft.roomTypeId) {
    throw new Error('Room type is required.')
  }

  const reference =
    `DEMO-STZ-${Date.now().toString(36).toUpperCase()}`

  return {
    bookingReference: reference,
    isMock: true
  }
}

// =========================================
// Submit Reservation
// =========================================

const submitReservation = async () => {
  // Prevent incomplete integration and duplicate submissions.
  if (
    hasIncomingSelection.value ||
    hasSelectionError.value ||
    isSubmitting.value ||
    submissionStatus.value === 'loading' ||
    submissionStatus.value === 'success'
  ) {
    return
  }

  // Require the correct checkout step.


  // Keep existing code below.
  // Require the correct checkout step.
  const validStep =
    currentStep.value === 'review' ||
    (
      currentStep.value === 'result' &&
      submissionStatus.value === 'error'
    )

  if (!validStep) return

  // Require booking policy confirmation.
  if (
    !isConfirmed.value ||
    hotelPolicies.length === 0
  ) {
    return
  }

  // Validate guest information again.
  if (!validateGuestInformation()) {
    await handleEditDetails()
    await focusInvalidField()
    return
  }

  // Start submission.
  isSubmitting.value = true
  submissionStatus.value = 'loading'
  bookingError.value = ''
  bookingReference.value = ''

  currentStep.value = 'result'

  try {
    await scrollToTop()

    // Temporary mock request.
    // Replace with the approved booking service later.
    const bookingDraft = buildBookingDraft()
    const result = await createMockBooking(bookingDraft)

    bookingReference.value =
      result.bookingReference

    submissionStatus.value = 'success'

  } catch (error: unknown) {
    submissionStatus.value = 'error'

    bookingError.value =
      error instanceof Error
        ? error.message
        : 'Unable to create the reservation.'

  } finally {
    isSubmitting.value = false
  }
}

// =========================================
// Confirm Reservation Handler
// =========================================

const handleConfirmReservation = async () => {
  if (!canConfirmReservation.value) return

  await submitReservation()
}

// =========================================
// Retry Failed Booking
// =========================================

const handleRetryBooking = async () => {
  if (
    currentStep.value !== 'result' ||
    submissionStatus.value !== 'error' ||
    isSubmitting.value
  ) {
    return
  }

  await submitReservation()
}

// =========================================
// Return to Booking Review
// =========================================

const handleBackToReview = async () => {
  if (
    isSubmitting.value ||
    submissionStatus.value !== 'error'
  ) {
    return
  }

  submissionStatus.value = 'idle'
  bookingError.value = ''
  bookingReference.value = ''

  isConfirmed.value = false

  currentStep.value = 'review'

  await scrollToTop()
}

// =========================================
// Reset Confirmation After Guest Changes
// =========================================

watch(
  guest,
  () => {
    isConfirmed.value = false

    if (hasAttemptedReview.value) {
      validateGuestInformation()
    }
  },
  { deep: true }
)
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
        {{ pageTitle }}
      </h1>

      <p class="mt-2 text-sm text-gray-500">
        {{ pageDescription }}
      </p>
    </header>

    <!-- ================================= -->
    <!-- Checkout Progress -->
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

    <!-- ================================= -->
    <!-- Mock Data Notice -->
    <!-- ================================= -->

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

      <p>
        Preview only. Reservation details, prices,
        policies and booking submission are simulated.
        No actual booking or payment will be created.
      </p>
    </div>
    <!-- Invalid Room Selection -->
<div
  v-if="hasSelectionError"
  class="rounded-xl border border-red-200 bg-red-50 p-5"
  role="alert"
>
  <div class="flex items-start gap-3">
    <Icon
      name="lucide:alert-circle"
      class="mt-0.5 h-5 w-5 shrink-0 text-red-600"
    />

    <div>
      <h3 class="font-semibold text-red-800">
        Incomplete Reservation Details
      </h3>

      <p class="mt-1 text-sm text-red-700">
        Your room selection is incomplete or invalid.
        Please return to the room selection page and
        select your reservation details again.
      </p>

      <NuxtLink
        to="/customer/room-list"
        class="mt-4 inline-flex items-center gap-2
               rounded-lg bg-[#233548] px-4 py-2
               text-sm font-medium text-white"
      >
        <Icon name="lucide:arrow-left" class="h-4 w-4" />
        Back to Room Selection
      </NuxtLink>
    </div>
  </div>
</div>

    <!-- ================================= -->
    <!-- STEP 1 & STEP 2 -->
    <!-- Details and Review -->
    <!-- ================================= -->

   <div
  v-if="!hasSelectionError && currentStep !== 'result'"
  class="grid grid-cols-1 items-start
         gap-6 lg:grid-cols-12"
>

      <!-- Left Column -->

      <div class="min-w-0 space-y-6 lg:col-span-8">

        <!-- STEP 1: Your Details -->

        <template v-if="currentStep === 'details'">

          <CheckoutRoomSummary
            :room="selectedRoom"
            :check-in-date="reservation.checkInDate"
            :check-out-date="reservation.checkOutDate"
            :adults="reservation.adults"
            :children="reservation.children"
            :rooms-count="reservation.roomsCount"
            :nights="reservation.nights"
          />

          <div ref="guestFormContainer">

            <GuestInformationForm
              v-model="guest"
              :errors="guestErrors"
              :disabled="isSubmitting"
            />

          </div>

          <!-- Validation Error -->

          <div
            v-if="hasAttemptedReview &&
                  Object.keys(guestErrors).length > 0"
            class="flex items-start gap-3
                   rounded-xl border border-red-200
                   bg-red-50 p-4"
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

        <!-- STEP 2: Booking Review -->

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
            :disabled="isSubmitting"
            @edit="handleEditDetails"
          />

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
            class="space-y-3 rounded-2xl
                   border border-[#E2E6EC]
                   bg-white p-5 shadow-sm"
          >

            <!-- Continue to Review -->

            <template v-if="currentStep === 'details'">

              <button
                type="button"
                :disabled="isSubmitting || hasSelectionError"
                class="flex w-full items-center
                      justify-center gap-2 rounded-lg
                      bg-[#233548] px-5 py-3.5
                      text-sm font-semibold text-white
                      transition hover:bg-[#34495E]
                      disabled:cursor-not-allowed
                      disabled:opacity-50"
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
                v-if="hasValidSelection"
                class="rounded-lg border border-amber-200
                      bg-amber-50 p-3 text-xs
                      leading-relaxed text-amber-800"
                role="status"
              >
                Room selection has been received.
                Booking confirmation will be available
                after room and pricing integration is complete.
              </p>

              <p
                class="text-center text-xs
                       leading-relaxed text-gray-500"
              >
                Review your reservation before
                confirming your booking.
              </p>

            </template>

            <!-- Confirm Reservation -->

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

                Confirm Reservation

              </button>

              <p
                v-if="!isConfirmed"
                class="text-center text-xs
                       leading-relaxed text-gray-500"
              >
                Please acknowledge the booking policies
                before confirming your reservation.
              </p>

              <!-- Back to Details -->

              <button
                type="button"
                :disabled="isSubmitting"
                class="flex w-full items-center
                       justify-center gap-2 rounded-lg
                       border border-[#E2E6EC]
                       px-5 py-3 text-sm font-medium
                       text-[#233548] transition
                       hover:bg-[#F8F7F4]
                       disabled:opacity-50"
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

          <!-- Development-only Mock Test Control -->

          <div
            v-if="currentStep === 'review'"
            class="rounded-xl border border-dashed
                   border-gray-300 bg-[#F8F7F4] p-4"
          >

            <label
              for="mock-scenario"
              class="mb-2 block text-xs
                     font-semibold text-gray-600"
            >
              Mock Submission Scenario
            </label>

            <select
              id="mock-scenario"
              v-model="mockScenario"
              :disabled="isSubmitting"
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
              Temporary testing control.
              Remove during API integration.
            </p>

          </div>

        </div>

      </aside>

    </div>

    <!-- ================================= -->
    <!-- STEP 3: Booking Result -->
    <!-- ================================= -->

    <div
  v-else-if="!hasSelectionError && currentStep === 'result'"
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
