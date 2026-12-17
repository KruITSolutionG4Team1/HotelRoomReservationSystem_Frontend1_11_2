<script setup lang="ts">
import { computed } from 'vue';
import type { ReceiptData } from '~/types/payment';
import {
  formatPaymentAmount,
  formatPaymentDate,
  formatReceiptDate,
  getPaymentStatusLabel,
  getPaymentStatusBadgeStyle,
} from '~/utils/paymentHelpers';

const props = defineProps<{
  receipt: ReceiptData;
}>();

const badgeStyle = computed(() => getPaymentStatusBadgeStyle(props.receipt.status));

const handlePrint = (): void => {
  window.print();
};
</script>

<template>
  <div
    class="max-w-2xl mx-auto bg-white border border-[#D6C2A3]/40 rounded-2xl shadow-sm overflow-hidden font-['Inter',sans-serif] text-[#26364A]"
  >
    <!-- Top Champagne Accent Bar -->
    <div class="h-1.5 bg-[#D6C2A3]" />

    <div class="p-6 sm:p-10">
      <!-- Header -->
      <div class="flex flex-wrap justify-between items-start border-b border-stone-200/80 pb-6 gap-4">
        <div>
          <p class="text-xs uppercase tracking-widest text-[#34495E] font-medium">
            Official Payment Receipt
          </p>
          <h1
            class="text-3xl font-semibold text-[#26364A] mt-1 font-['Playfair_Display',serif]"
          >
            Receipt #{{ receipt.receiptId }}
          </h1>
          <p v-if="receipt.transactionReference" class="text-xs text-[#34495E] mt-2">
            Transaction Ref: <span class="font-medium">{{ receipt.transactionReference }}</span>
          </p>
          <p class="text-xs text-[#34495E] mt-0.5">
            Issued: {{ formatPaymentDate(receipt.transactionDate) }}
          </p>
        </div>

        <!-- Status Badge matching Design System -->
        <span
          class="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-full"
          :class="badgeStyle.pill"
        >
          <span class="w-1.5 h-1.5 rounded-full" :class="badgeStyle.dot" />
          {{ getPaymentStatusLabel(receipt.status) }}
        </span>
      </div>

      <!-- Guest & Reservation Info -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6 border-b border-stone-200/80 text-sm">
        <div class="bg-[#F7F5F0] rounded-xl p-4">
          <p class="text-xs uppercase tracking-wider text-[#34495E] font-medium">Billed To</p>
          <p class="font-semibold text-[#26364A] mt-1.5 text-base">{{ receipt.customerName }}</p>
          <p class="text-[#34495E] text-xs mt-0.5">{{ receipt.customerEmail }}</p>
        </div>

        <div class="bg-[#F7F5F0] rounded-xl p-4">
          <p class="text-xs uppercase tracking-wider text-[#34495E] font-medium">
            Reservation Details
          </p>
          <p class="font-semibold text-[#26364A] mt-1.5 text-base">{{ receipt.roomName }}</p>
          <p class="text-[#34495E] text-xs mt-0.5">
            Booking Ref: <span class="font-medium text-[#26364A]">{{ receipt.bookingReference }}</span>
          </p>
          <p class="text-[#34495E] text-xs mt-0.5">
            {{ formatReceiptDate(receipt.checkIn) }} → {{ formatReceiptDate(receipt.checkOut) }}
            ({{ receipt.nights }} nights)
          </p>
        </div>
      </div>

      <!-- Price Breakdown -->
      <div class="py-6 border-b border-stone-200/80 space-y-3 text-sm">
        <div class="flex justify-between text-[#34495E]">
          <span>Room Charge ({{ receipt.nights }} nights)</span>
          <span class="font-medium text-[#26364A]">
            {{ formatPaymentAmount(receipt.roomSubtotal, receipt.currency) }}
          </span>
        </div>

        <div class="flex justify-between text-[#34495E]">
          <span>Taxes &amp; Service Fees</span>
          <span class="font-medium text-[#26364A]">
            {{ formatPaymentAmount(receipt.taxAmount, receipt.currency) }}
          </span>
        </div>

        <div v-if="receipt.discountAmount" class="flex justify-between text-emerald-700">
          <span>Discount Applied</span>
          <span class="font-medium">
            -{{ formatPaymentAmount(receipt.discountAmount, receipt.currency) }}
          </span>
        </div>

        <div
          class="flex justify-between items-baseline pt-4 border-t border-stone-200/80"
        >
          <span class="text-sm font-semibold text-[#26364A]">Total Paid</span>
          <span class="text-2xl font-semibold text-[#26364A] font-['Playfair_Display',serif]">
            {{ formatPaymentAmount(receipt.totalPaid, receipt.currency) }}
          </span>
        </div>
      </div>

      <!-- Payment Method & Design System Buttons -->
      <div class="pt-6 flex flex-wrap items-center justify-between gap-4">
        <p class="text-sm text-[#34495E]">
          Paid via <span class="font-semibold text-[#26364A]">{{ receipt.paymentMethod }}</span>
        </p>

        <div class="flex items-center gap-3 print:hidden">
          <NuxtLink
            to="/customer/payment"
            class="px-4 py-2.5 bg-white border border-stone-200 text-[#26364A] text-sm font-medium rounded-lg hover:bg-[#F7F5F0] transition"
          >
            View Payments
          </NuxtLink>

          <button
            type="button"
            @click="handlePrint"
            class="px-5 py-2.5 bg-[#26364A] text-white text-sm font-medium rounded-lg hover:bg-[#34495E] transition cursor-pointer"
          >
            Print / Save PDF
          </button>
        </div>
      </div>
    </div>
  </div>
</template>