<script setup lang="ts">
import { ref } from 'vue';
import ReceiptCard from '~/components/payment/ReceiptCard.vue';
import type { ReceiptData } from '~/types/payment';

const receipt = ref<ReceiptData>({
  receiptId: 'RCP-2026-8841',
  paymentId: 'PAY-5521',
  bookingId: 'BK-9042',
  bookingReference: 'REF-9042',
  transactionReference: 'TXN-9981234',
  transactionDate: '2026-12-13T10:30:00Z',
  status: 'successful',
  currency: 'USD',
  customerName: 'Alex Rivera',
  customerEmail: 'alex@example.com',
  roomName: 'Deluxe Ocean View Suite',
  checkIn: '2026-12-20',
  checkOut: '2026-12-23',
  nights: 3,
  roomSubtotal: 450.0,
  taxAmount: 45.0,
  totalPaid: 495.0,
  paymentMethod: 'Visa •••• 4242',
});
</script>

<template>
  <div class="min-h-screen bg-[#F7F5F0] py-10 px-4">
    <ReceiptCard :receipt="receipt" />
  </div>
</template>