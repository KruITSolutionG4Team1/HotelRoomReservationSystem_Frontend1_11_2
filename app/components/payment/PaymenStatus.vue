
<script setup lang="ts">
import type { PaymentStatus } from '~/types/payment';
import { getPaymentStatusLabel } from '~/utils/paymentHelpers';

defineProps<{
  status: PaymentStatus;
  message?: string;
}>();

const statusClasses: Record<PaymentStatus, string> = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  processing: 'bg-blue-50 text-blue-700 border-blue-200',
  successful: 'bg-green-50 text-green-700 border-green-200',
  failed: 'bg-red-50 text-red-700 border-red-200',
  cancelled: 'bg-gray-100 text-gray-700 border-gray-200',
  expired: 'bg-orange-50 text-orange-700 border-orange-200',
  refunded: 'bg-purple-50 text-purple-700 border-purple-200',
  partially_refunded: 'bg-purple-50 text-purple-700 border-purple-200',
};

const statusIcons: Record<PaymentStatus, string> = {
  pending: '◷',
  processing: '↻',
  successful: '✓',
  failed: '✕',
  cancelled: '−',
  expired: '!',
  refunded: '↩',
  partially_refunded: '↩',
};
</script>

<template>
  <section class="rounded-2xl border border-[#E8E5DE] bg-white p-5 shadow-sm">
    <div class="flex items-center justify-between gap-4">
      <div>
        <h3 class="font-bold text-[#26364A]">
          Payment Status
        </h3>

        <p class="mt-1 text-xs text-gray-500">
          Current transaction status
        </p>
      </div>

      <span
        class="inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-bold"
        :class="statusClasses[status]"
      >
        <span>{{ statusIcons[status] }}</span>
        {{ getPaymentStatusLabel(status) }}
      </span>
    </div>

    <p v-if="message" class="mt-4 text-sm leading-6 text-[#34495E]">
      {{ message }}
    </p>
  </section>
</template>
