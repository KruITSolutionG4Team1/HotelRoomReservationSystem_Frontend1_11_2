
<script setup lang="ts">
import type { Payment } from '~/types/payment';

import {
  formatPaymentAmount,
  formatPaymentDate,
  getPaymentStatusLabel,
} from '~/utils/paymentHelpers';

defineProps<{
  payment: Payment;
}>();
</script>

<template>
  <section
    id="payment-receipt"
    class="mx-auto max-w-2xl overflow-hidden rounded-2xl border border-[#E8E5DE] bg-white shadow-sm"
  >
    <!-- Receipt Header -->
    <div class="bg-[#26364A] px-8 py-9 text-center">
      <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#D6C2A3] text-3xl text-[#26364A]">
        ✓
      </div>

      <h1 class="text-2xl font-extrabold text-white">
        Payment Receipt
      </h1>

      <p class="mt-2 text-sm text-gray-300">
        Payment successfully verified
      </p>
    </div>

    <!-- Amount -->
    <div class="border-b border-dashed border-[#D6C2A3] px-8 py-8 text-center">
      <p class="text-sm font-medium text-gray-500">
        Total Amount Paid
      </p>

      <p class="mt-3 text-4xl font-extrabold text-[#26364A]">
        {{ formatPaymentAmount(payment.amount, payment.currency) }}
      </p>

      <span class="mt-4 inline-flex rounded-full bg-green-50 px-4 py-2 text-xs font-bold text-green-700">
        ✓ {{ getPaymentStatusLabel(payment.status) }}
      </span>
    </div>

    <!-- Receipt Details -->
    <div class="space-y-5 px-8 py-8">
      <h2 class="mb-5 text-lg font-bold text-[#26364A]">
        Transaction Details
      </h2>

      <div class="flex justify-between gap-4">
        <span class="text-sm text-gray-500">
          Payment Reference
        </span>

        <span class="break-all text-right text-sm font-semibold text-[#26364A]">
          {{ payment.paymentId }}
        </span>
      </div>

      <div class="flex justify-between gap-4">
        <span class="text-sm text-gray-500">
          Booking Reference
        </span>

        <span class="text-right text-sm font-semibold text-[#26364A]">
          {{ payment.bookingReference }}
        </span>
      </div>

      <div class="flex justify-between gap-4">
        <span class="text-sm text-gray-500">
          Transaction Reference
        </span>

        <span class="break-all text-right text-sm font-medium text-[#34495E]">
          {{ payment.transactionReference || 'Not available' }}
        </span>
      </div>

      <div class="flex justify-between gap-4">
        <span class="text-sm text-gray-500">
          Payment Method
        </span>

        <span class="text-right text-sm font-medium text-[#34495E]">
          {{ payment.paymentMethod }}
        </span>
      </div>

      <div class="flex justify-between gap-4">
        <span class="text-sm text-gray-500">
          Payment Date
        </span>

        <span class="text-right text-sm font-medium text-[#34495E]">
          {{ formatPaymentDate(payment.paymentDate) }}
        </span>
      </div>

      <div class="flex justify-between gap-4">
        <span class="text-sm text-gray-500">
          Refund Status
        </span>

        <span class="text-right text-sm font-medium capitalize text-[#34495E]">
          {{ payment.refundStatus.replaceAll('_', ' ') }}
        </span>
      </div>
    </div>

    <!-- Footer -->
    <div class="border-t border-[#E8E5DE] bg-[#F7F5F0] px-8 py-6 text-center">
      <p class="font-semibold text-[#26364A]">
        Thank you for choosing our hotel.
      </p>

      <p class="mt-1 text-xs text-gray-500">
        Please keep this receipt for your records.
      </p>
    </div>
  </section>
</template>

<style>
@media print {
  body * {
    visibility: hidden;
  }

  #payment-receipt,
  #payment-receipt * {
    visibility: visible;
  }

  #payment-receipt {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    max-width: none;
    border: none;
    box-shadow: none;
  }

  @page {
    size: A4;
    margin: 15mm;
  }
}
</style>
