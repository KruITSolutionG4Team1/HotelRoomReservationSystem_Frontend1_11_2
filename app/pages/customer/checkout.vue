
<script setup lang="ts">
// =========================================
// Component Imports
// =========================================

import CheckoutRoomSummary from '~/components/booking/checkoutRoomSummary.vue'
import BookingPriceSummary from '~/components/booking/bookingPriceSummary.vue'
import GuestInformationForm from '~/components/booking/guestInformationForm.vue'

// =========================================
// Type Imports
// =========================================

import type {
  BookingRoomInfo,
  BookingPriceBreakdown,
  BookingGuestInfo
} from '~/types/booking'

// =========================================
// Page Configuration
// =========================================

definePageMeta({
  layout: 'customer',
  secureCheckout: true,
  public: import.meta.dev,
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

// =========================================
// Temporary Selected Room Mock Data
// =========================================

const selectedRoom: BookingRoomInfo = {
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

// =========================================
// Temporary Reservation Mock Data
// =========================================

const reservation = {
  checkInDate: '2026-12-25',
  checkOutDate: '2026-12-28',
  adults: 2,
  children: 0,
  roomsCount: 1,
  nights: 3
}

// =========================================
// Temporary Price Mock Data
// =========================================

const priceBreakdown: BookingPriceBreakdown = {
  currency: 'USD',
  nightlyRate: 280,
  nights: reservation.nights,
  roomsCount: reservation.roomsCount,
  subtotal: 840,
  taxesAndFees: 84,
  discountAmount: 0,
  totalAmount: 924
}

// =========================================
// Guest Information State
// =========================================

const guest = ref<BookingGuestInfo>({
  fullName: '',
  email: '',
  phone: '',
  specialRequests: ''
})

// =========================================
// Guest Validation State
// =========================================

type GuestErrors = Partial<
  Record<keyof BookingGuestInfo, string>
>

const guestErrors = ref<GuestErrors>({})

const guestValidationPassed = ref(false)

const hasAttemptedReview = ref(false)

// =========================================
// Validate Guest Information
// =========================================

const validateGuestInformation = (): boolean => {
  const errors: GuestErrors = {}

  // Validate Full Name
  if (!guest.value.fullName.trim()) {
    errors.fullName = 'Full name is required.'
  }

  // Validate Email Address
  const email = guest.value.email.trim()
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

  if (!email) {
    errors.email = 'Email address is required.'
  } else if (!emailPattern.test(email)) {
    errors.email = 'Please enter a valid email address.'
  }

  // Validate Optional Phone Number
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

  // Validate Optional Special Requests
  if ((guest.value.specialRequests?.length ?? 0) > 500) {
    errors.specialRequests =
      'Special requests cannot exceed 500 characters.'
  }

  // Update Validation Errors
  guestErrors.value = errors

  // Return Validation Result
  return Object.keys(errors).length === 0
}

// =========================================
// Continue to Booking Review
// =========================================

const handleContinueToReview = () => {
  hasAttemptedReview.value = true

  guestValidationPassed.value =
    validateGuestInformation()

  if (!guestValidationPassed.value) {
    return
  }

  // Booking Review will be implemented
  // in Requirement 3.
}

// =========================================
// Reset Validation When Guest Data Changes
// =========================================

watch(
  guest,
  () => {
    guestValidationPassed.value = false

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
        class="font-serif text-3xl font-bold
               text-[#2B3543] sm:text-4xl"
      >
        Complete Your Reservation
      </h1>

      <p class="mt-2 text-sm text-gray-500">
        Review your stay details before confirming
        your reservation.
      </p>
    </header>

    <!-- ================================= -->
    <!-- Mock Data Notice -->
    <!-- ================================= -->

    <div
      class="flex items-center gap-2 rounded-lg
             border border-amber-200 bg-amber-50
             p-3 text-sm text-amber-800"
    >
      <Icon
        name="lucide:info"
        class="h-4 w-4 shrink-0"
        aria-hidden="true"
      />

      Preview only. Reservation details and prices
      are temporary mock data.
    </div>

    <!-- ================================= -->
    <!-- Main Checkout Layout -->
    <!-- ================================= -->

    <div
      class="grid grid-cols-1 items-start
             gap-6 lg:grid-cols-12"
    >

      <!-- ================================= -->
      <!-- Left Column -->
      <!-- ================================= -->

      <div class="min-w-0 space-y-6 lg:col-span-8">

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

        <!-- ================================= -->
        <!-- Guest Information Form -->
        <!-- ================================= -->

        <GuestInformationForm
          v-model="guest"
          :errors="guestErrors"
        />

        <!-- ================================= -->
        <!-- Guest Validation Success Message -->
        <!-- ================================= -->

        <div
          v-if="guestValidationPassed"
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
              Guest information is valid.
            </p>

            <p class="mt-1 text-xs text-green-700">
              Your guest details are ready for booking review.
            </p>
          </div>
        </div>

        <!-- ================================= -->
        <!-- Guest Validation Error Message -->
        <!-- ================================= -->

        <div
          v-if="hasAttemptedReview &&
                Object.keys(guestErrors).length > 0"
          class="flex items-start gap-3 rounded-xl
                 border border-red-200 bg-red-50
                 p-4"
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
              Correct the highlighted fields before continuing.
            </p>
          </div>
        </div>

        <!-- ================================= -->
        <!-- Booking Review -->
        <!-- Implement in Requirement 3 -->
        <!-- ================================= -->

      </div>

      <!-- ================================= -->
      <!-- Right Column -->
      <!-- ================================= -->

      <aside class="min-w-0 lg:col-span-4">

        <div class="space-y-4 lg:sticky lg:top-24">

          <!-- Booking Price Summary -->

          <BookingPriceSummary
            :price="priceBreakdown"
          />

          <!-- ================================= -->
          <!-- Continue to Review -->
          <!-- ================================= -->

          <div
            class="rounded-2xl border border-[#E2E6EC]
                   bg-white p-5 shadow-sm"
          >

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
              class="mt-3 text-center text-xs
                     leading-relaxed text-gray-500"
            >
              You can review your reservation details
              before confirming your booking.
            </p>

          </div>

        </div>

      </aside>

    </div>

  </div>
</template>
