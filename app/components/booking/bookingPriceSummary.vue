
<script setup lang="ts">
import type { BookingPriceBreakdown } from '~/types/booking'

const props = defineProps<{
  price: BookingPriceBreakdown
}>()

// Format currency amounts
const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: props.price.currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount)
}
</script>

<template>
  <section
    class="rounded-2xl border border-[#E2E6EC]
           bg-white p-5 shadow-sm sm:p-6"
  >

    <!-- Section Heading -->
    <div class="mb-5 flex items-center gap-3">
      <Icon
        name="lucide:receipt"
        class="h-6 w-6 text-[#2B3543]"
        aria-hidden="true"
      />

      <h2 class="font-serif text-xl font-bold text-[#2B3543]">
        Price Summary
      </h2>
    </div>

    <!-- Reservation Price Information -->
    <div
      class="space-y-4 border-t
             border-[#E2E6EC] pt-5 text-sm"
    >

      <!-- Price Per Night -->
      <div class="flex items-center justify-between gap-3">
        <span class="text-gray-600">
          Price per night
        </span>

        <span class="font-medium text-[#2B3543]">
          {{ formatCurrency(price.nightlyRate) }}
        </span>
      </div>

      <!-- Number of Nights -->
      <div class="flex items-center justify-between gap-3">
        <span class="text-gray-600">
          Number of nights
        </span>

        <span class="font-medium text-[#2B3543]">
          {{ price.nights }}
          {{ price.nights === 1 ? 'night' : 'nights' }}
        </span>
      </div>

      <!-- Number of Rooms -->
      <div class="flex items-center justify-between gap-3">
        <span class="text-gray-600">
          Number of rooms
        </span>

        <span class="font-medium text-[#2B3543]">
          {{ price.roomsCount }}
          {{ price.roomsCount === 1 ? 'room' : 'rooms' }}
        </span>
      </div>

    </div>

    <!-- Price Breakdown -->
    <div
      class="mt-5 space-y-4 border-t
             border-[#E2E6EC] pt-5 text-sm"
    >

      <!-- Subtotal -->
      <div class="flex items-center justify-between gap-3">
        <span class="text-gray-600">
          Room subtotal
        </span>

        <span class="font-medium text-[#2B3543]">
          {{ formatCurrency(price.subtotal) }}
        </span>
      </div>

      <!-- Taxes and Fees -->
      <div class="flex items-center justify-between gap-3">
        <span class="text-gray-600">
          Taxes &amp; fees
        </span>

        <span class="font-medium text-[#2B3543]">
          {{ formatCurrency(price.taxesAndFees) }}
        </span>
      </div>

      <!-- Optional Discount -->
      <div
        v-if="(price.discountAmount ?? 0) > 0"
        class="flex items-center justify-between gap-3"
      >
        <span class="text-gray-600">
          Discount
        </span>

        <span class="font-medium text-green-700">
          -{{ formatCurrency(price.discountAmount ?? 0) }}
        </span>
      </div>

    </div>

    <!-- Total Amount -->
    <div
      class="mt-5 flex flex-wrap items-center
             justify-between gap-3 border-t
             border-[#E2E6EC] pt-5"
    >
      <div>
        <h3 class="font-semibold text-[#2B3543]">
          Total Amount
        </h3>

        <p class="mt-1 text-xs text-gray-500">
          {{ price.currency }}
        </p>
      </div>

      <p
        class="font-serif text-2xl
               font-bold text-[#2B3543]"
      >
        {{ formatCurrency(price.totalAmount) }}
      </p>
    </div>

    <!-- Pricing Notice -->
    <div
      class="mt-5 flex items-start gap-2
             rounded-lg bg-[#F8F7F4] p-3"
    >
      <Icon
        name="lucide:info"
        class="mt-0.5 h-4 w-4 shrink-0 text-gray-500"
        aria-hidden="true"
      />

      <p class="text-xs leading-relaxed text-gray-500">
        Final pricing will be confirmed before
        reservation submission.
      </p>
    </div>

  </section>
</template>
