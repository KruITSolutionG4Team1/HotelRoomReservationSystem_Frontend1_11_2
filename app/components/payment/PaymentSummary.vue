
<script setup lang="ts">
import type { BookingPaymentSummary } from '~/types/payment';
import { formatPaymentAmount } from '~/utils/paymentHelpers';

defineProps<{
  booking: BookingPaymentSummary;
}>();
</script>

<template>
  <section class="rounded-2xl border border-[#E8E5DE] bg-white p-6 shadow-sm">
    <div class="mb-6 flex items-center gap-3">
      <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F7F3EB]">
        <span class="text-xl">🏨</span>
      </div>

      <div>
        <h2 class="text-lg font-bold text-[#26364A]">
          Booking Summary
        </h2>
        <p class="text-sm text-gray-500">
          Review your reservation details
        </p>
      </div>
    </div>

    <div class="space-y-5">
      <div class="flex justify-between gap-4">
        <span class="text-sm text-gray-500">
          Booking Reference
        </span>

        <span class="font-semibold text-[#26364A]">
          {{ booking.bookingReference }}
        </span>
      </div>

      <div class="flex justify-between">
        <span class="text-sm text-gray-500">
          Total Amount
        </span>

        <span class="font-medium text-[#34495E]">
          {{ formatPaymentAmount(booking.totalAmount, booking.currency) }}
        </span>
      </div>

      <div class="flex justify-between">
        <span class="text-sm text-gray-500">
          Amount Paid
        </span>

        <span class="font-semibold text-green-700">
          {{ formatPaymentAmount(booking.amountPaid, booking.currency) }}
        </span>
      </div>

      <div class="border-t border-dashed border-[#DCD8CE] pt-5">
        <div class="flex items-center justify-between gap-3">
          <div>
            <p class="font-bold text-[#26364A]">
              Amount Due
            </p>
            <p class="text-xs text-gray-500">
              Remaining balance
            </p>
          </div>

          <span class="text-2xl font-extrabold text-[#26364A]">
            {{ formatPaymentAmount(booking.amountDue, booking.currency) }}
          </span>
        </div>
      </div>
    </div>
  </section>
</template>
