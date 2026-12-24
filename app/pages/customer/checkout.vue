
<script setup lang="ts">
import CheckoutRoomSummary from '~/components/booking/checkoutRoomSummary.vue'
import BookingPriceSummary from '~/components/booking/bookingPriceSummary.vue'

import type {
  BookingRoomInfo,
  BookingPriceBreakdown
} from '~/types/booking'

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
</script>

<template>
  <div class="space-y-6">

    <!-- Page Heading -->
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

    <!-- Mock Data Notice -->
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

    <!-- Main Checkout Layout -->
    <div
      class="grid grid-cols-1 items-start
             gap-6 lg:grid-cols-12"
    >

      <!-- Left Column -->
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

        <!-- Guest Information Form -->
        <!-- Implement in Requirement 2 -->

        <!-- Booking Review -->
        <!-- Implement in Requirement 3 -->

      </div>

      <!-- Right Column -->
      <aside class="min-w-0 lg:col-span-4">

        <div class="lg:sticky lg:top-24">

          <!-- Booking Price Summary -->
          <BookingPriceSummary
            :price="priceBreakdown"
          />

        </div>

      </aside>

    </div>

  </div>
</template>
