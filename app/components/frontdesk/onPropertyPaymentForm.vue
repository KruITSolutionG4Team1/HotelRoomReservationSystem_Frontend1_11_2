<script setup lang="ts">
import { ref, computed } from 'vue';
import type { BookingPaymentSummary } from '~/types/payment';
import type { RecordOnPropertyPaymentResponse } from '~/types/frontDesk';
import { formatPaymentAmount, canInitiatePayment } from '~/utils/paymentHelpers';
import { frontDeskService } from '~/services/frontDeskService';

const props = defineProps<{
  summary: BookingPaymentSummary;
}>();

const emit = defineEmits<{
  (e: 'payment-recorded', response: RecordOnPropertyPaymentResponse): void;
}>();

const amount = ref<number>(props.summary.amountDue);
const paymentMethod = ref<string>('cash');
const transactionReference = ref<string>('');
const isSubmitting = ref<boolean>(false);
const errorMessage = ref<string | null>(null);
const successMessage = ref<string | null>(null);

// Unique key generated per form session; regenerated only after a successful submission
const idempotencyKey = ref<string>(crypto.randomUUID());

const requiresReference = computed(() =>
  ['card_terminal', 'bank_transfer'].includes(paymentMethod.value)
);

const isValid = computed(() => {
  if (!canInitiatePayment(amount.value)) return false;
  if (requiresReference.value && !transactionReference.value.trim()) return false;
  return true;
});

const handleSubmit = async (): Promise<void> => {
  if (isSubmitting.value || !isValid.value) return;

  isSubmitting.value = true;
  errorMessage.value = null;
  successMessage.value = null;

  try {
    const response = await frontDeskService.recordOnPropertyPayment({
      bookingId: props.summary.bookingId,
      bookingReference: props.summary.bookingReference,
      amount: Number(amount.value),
      paymentMethod: paymentMethod.value,
      transactionReference: transactionReference.value.trim() || undefined,
      idempotencyKey: idempotencyKey.value,
    });

    successMessage.value = response.message || 'Payment recorded successfully.';
    idempotencyKey.value = crypto.randomUUID();
    transactionReference.value = '';
    emit('payment-recorded', response);
  } catch (err: any) {
    errorMessage.value =
      err?.response?.data?.message || 'Failed to record payment. Please try again.';
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<template>
  <form
    @submit.prevent="handleSubmit"
    class="bg-white border border-stone-200 rounded-xl p-5 space-y-4 font-['Inter',sans-serif] text-[#26364A]"
  >
    <div class="flex items-center justify-between border-b border-stone-200 pb-3">
      <div>
        <h3 class="text-base font-semibold">Record On-Property Payment</h3>
        <p class="text-xs text-[#34495E]">Booking Ref: {{ summary.bookingReference }}</p>
      </div>
      <div class="text-right">
        <p class="text-xs text-[#34495E]">Balance Due</p>
        <p class="text-base font-semibold text-[#26364A]">
          {{ formatPaymentAmount(summary.amountDue, summary.currency) }}
        </p>
      </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <label class="block text-xs font-medium text-[#34495E] mb-1">Amount Received</label>
        <input
          v-model.number="amount"
          type="number"
          step="0.01"
          min="0.01"
          :disabled="isSubmitting"
          class="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:outline-none focus:border-[#26364A]"
          required
        />
      </div>

      <div>
        <label class="block text-xs font-medium text-[#34495E] mb-1">Payment Method</label>
        <select
          v-model="paymentMethod"
          :disabled="isSubmitting"
          class="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm bg-white focus:outline-none focus:border-[#26364A]"
        >
          <option value="cash">Cash</option>
          <option value="card_terminal">POS Card Terminal</option>
          <option value="bank_transfer">Bank Transfer</option>
        </select>
      </div>
    </div>

    <div>
      <label class="block text-xs font-medium text-[#34495E] mb-1">
        Transaction / Receipt Reference
        <span v-if="requiresReference" class="text-rose-600">*</span>
      </label>
      <input
        v-model="transactionReference"
        type="text"
        :required="requiresReference"
        :disabled="isSubmitting"
        placeholder="e.g. POS-88412 or Transfer Ref"
        class="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:outline-none focus:border-[#26364A]"
      />
    </div>

    <p v-if="errorMessage" class="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-2.5">
      {{ errorMessage }}
    </p>
    <p v-if="successMessage" class="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg p-2.5">
      {{ successMessage }}
    </p>

    <div class="flex justify-end pt-2">
      <button
        type="submit"
        :disabled="isSubmitting || !isValid"
        class="px-5 py-2.5 bg-[#26364A] text-white text-sm font-medium rounded-lg hover:bg-[#34495E] disabled:opacity-50 disabled:cursor-not-allowed transition"
      >
        {{ isSubmitting ? 'Recording Payment...' : 'Confirm Payment' }}
      </button>
    </div>
  </form>
</template>