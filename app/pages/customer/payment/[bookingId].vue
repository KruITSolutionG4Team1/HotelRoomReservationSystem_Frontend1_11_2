
<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { paymentService } from '~/services/paymentService';

import type {
  BookingPaymentSummary,
  Payment,
  PaymentMethod,
  PaymentStatus,
} from '~/types/payment';

import {
  canInitiatePayment,
  isFinalPaymentStatus,
  formatPaymentAmount,
} from '~/utils/paymentHelpers';

const route = useRoute();
const router = useRouter();

const bookingId = String(route.params.bookingId);

const booking = ref<BookingPaymentSummary | null>(null);
const methods = ref<PaymentMethod[]>([]);
const selectedMethod = ref('');

const currentPayment = ref<Payment | null>(null);

const loading = ref(true);
const submitting = ref(false);
const verifying = ref(false);

const errorMessage = ref('');
const successMessage = ref('');

const instructions = ref<string[]>([]);

let pollingTimer: ReturnType<typeof setInterval> | undefined;
let pollAttempts = 0;

const MAX_POLL_ATTEMPTS = 24;

const amountDue = computed(() => booking.value?.amountDue ?? 0);

const displayedInstructions = computed(() => {
  if (instructions.value.length) {
    return instructions.value;
  }

  return methods.value.find(
    method => method.code === selectedMethod.value
  )?.instructions || [];
});

const canPay = computed(() => {
  return (
    !!booking.value &&
    !!selectedMethod.value &&
    !loading.value &&
    !submitting.value &&
    !currentPayment.value &&
    canInitiatePayment(amountDue.value)
  );
});

const paymentMessage = computed(() => {
  if (!currentPayment.value) return '';

  const messages: Record<PaymentStatus, string> = {
    pending: 'Your payment is waiting for confirmation.',
    processing: 'Your payment is being verified.',
    successful: 'Your payment has been verified successfully.',
    failed: 'Your payment could not be completed.',
    cancelled: 'The payment was cancelled.',
    expired: 'The payment session has expired.',
    refunded: 'This payment has been refunded.',
    partially_refunded: 'This payment has been partially refunded.',
  };

  return messages[currentPayment.value.status];
});

function getErrorMessage(error: unknown): string {
  const err = error as {
    response?: {
      data?: {
        message?: string;
      };
    };
    message?: string;
  };

  return (
    err.response?.data?.message ||
    err.message ||
    'Something went wrong. Please try again.'
  );
}

async function loadPaymentData() {
  loading.value = true;
  errorMessage.value = '';

  const firstMethod = methods.value[0];

  try {
    const [bookingData, paymentMethods] = await Promise.all([
      paymentService.getBookingPaymentSummary(bookingId),
      paymentService.getPaymentMethods(),
    ]);

    booking.value = bookingData;
    methods.value = paymentMethods.filter(method => method.enabled);

    if (firstMethod) {
      selectedMethod.value = firstMethod.code;
    }
  } catch (error) {
    errorMessage.value = getErrorMessage(error);
  } finally {
    loading.value = false;
  }
}

function createIdempotencyKey(): string {
  return crypto.randomUUID();
}

async function handlePayment() {
  const bookingData = booking.value;

  if (!canPay.value || !bookingData) return;

  submitting.value = true;
  errorMessage.value = '';
  successMessage.value = '';

  try {
    const response = await paymentService.initiatePayment(
      {
        bookingId,
        paymentMethod: selectedMethod.value,
        amount: bookingData.amountDue,
      },
      createIdempotencyKey()
    );

    currentPayment.value = response.payment;
    instructions.value = response.instructions || [];

    if (response.checkoutUrl) {
      const checkoutUrl = new URL(
        response.checkoutUrl,
        window.location.origin
      );

      const isLocalDevelopment = [
        'localhost',
        '127.0.0.1',
      ].includes(checkoutUrl.hostname);

      if (
        checkoutUrl.protocol !== 'https:' &&
        !(isLocalDevelopment && checkoutUrl.protocol === 'http:')
      ) {
        throw new Error('Invalid payment provider URL.');
      }

      window.location.assign(checkoutUrl.href);
      return;
    }

    successMessage.value =
      'Payment submitted. Waiting for backend verification.';

    startPaymentVerification(response.payment.paymentId);

  } catch (error) {
    errorMessage.value = getErrorMessage(error);
    currentPayment.value = null;
  } finally {
    submitting.value = false;
  }
}


async function verifyPayment(paymentId: string) {
  if (verifying.value) return;

  verifying.value = true;

  try {
    const payment = await paymentService.getPayment(paymentId);

    currentPayment.value = payment;

    if (payment.status === 'successful') {
      stopPaymentVerification();

      await router.replace(
        `/customer/receipts/${payment.paymentId}`
      );

      return;
    }

    if (isFinalPaymentStatus(payment.status)) {
      stopPaymentVerification();

      if (payment.status === 'failed') {
        errorMessage.value = 'Payment failed. Please try again.';
        currentPayment.value = null;
      } else if (payment.status === 'cancelled') {
        errorMessage.value = 'Payment was cancelled.';
        currentPayment.value = null;
      } else if (payment.status === 'expired') {
        errorMessage.value = 'Payment session expired. Please try again.';
        currentPayment.value = null;
      }
    }
  } catch (error) {
    errorMessage.value = getErrorMessage(error);
  } finally {
    verifying.value = false;
  }
}

function startPaymentVerification(paymentId: string) {
  stopPaymentVerification();
  pollAttempts = 0;

  pollingTimer = setInterval(async () => {
    pollAttempts++;

    await verifyPayment(paymentId);

    if (pollAttempts >= MAX_POLL_ATTEMPTS) {
      stopPaymentVerification();

      errorMessage.value =
        'Verification is taking longer than expected. Please check again.';
    }
  }, 5000);
}

function stopPaymentVerification() {
  if (pollingTimer) {
    clearInterval(pollingTimer);
    pollingTimer = undefined;
  }
}

async function checkPaymentAgain() {
  if (!currentPayment.value) return;

  errorMessage.value = '';

  await verifyPayment(currentPayment.value.paymentId);

  if (
    currentPayment.value &&
    !isFinalPaymentStatus(currentPayment.value.status)
  ) {
    startPaymentVerification(currentPayment.value.paymentId);
  }
}

onMounted(async () => {
  await loadPaymentData();

  const returnedPaymentId =
    typeof route.query.paymentId === 'string'
      ? route.query.paymentId
      : '';

  if (returnedPaymentId) {
    currentPayment.value = {
      paymentId: returnedPaymentId,
      bookingId,
      bookingReference: booking.value?.bookingReference || '',
      amount: 0,
      currency: booking.value?.currency || 'USD',
      paymentMethod: '',
      status: 'pending',
      transactionReference: null,
      paymentDate: null,
      refundStatus: 'none',
    };

    await verifyPayment(returnedPaymentId);

    if (
      currentPayment.value &&
      !isFinalPaymentStatus(currentPayment.value.status)
    ) {
      startPaymentVerification(returnedPaymentId);
    }
  }
});

onUnmounted(stopPaymentVerification);
</script>

<template>
  <main class="min-h-screen bg-[#F7F5F0] px-4 py-10 sm:px-6 lg:px-8">

    <div class="mx-auto max-w-6xl">

      <!-- Page Header -->
      <header class="mb-8">
        <div class="mb-3 flex items-center gap-2">
          <span class="h-1 w-8 rounded-full bg-[#D6C2A3]"></span>

          <span class="text-xs font-bold uppercase tracking-[0.2em] text-[#34495E]">
            Customer Payment
          </span>
        </div>

        <h1 class="text-3xl font-extrabold tracking-tight text-[#26364A] sm:text-4xl">
          Complete Your Payment
        </h1>

        <p class="mt-2 text-sm text-gray-500">
          Securely complete your reservation payment.
        </p>
      </header>

      <!-- Loading -->
      <div
        v-if="loading"
        class="rounded-2xl border border-[#E8E5DE] bg-white p-12 text-center"
      >
        <div class="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-[#D6C2A3] border-t-[#26364A]"></div>

        <p class="font-semibold text-[#26364A]">
          Loading payment information...
        </p>
      </div>

      <!-- Error -->
      <div
        v-else-if="errorMessage && !booking"
        class="rounded-2xl border border-red-200 bg-white p-8"
      >
        <h2 class="font-bold text-[#26364A]">
          Unable to Load Payment
        </h2>

        <p class="mt-2 text-sm text-red-600">
          {{ errorMessage }}
        </p>

        <button
          @click="loadPaymentData"
          class="mt-5 rounded-lg bg-[#26364A] px-6 py-3 font-semibold text-white hover:bg-[#34495E]"
        >
          Try Again
        </button>
      </div>

      <!-- Payment Content -->
      <div
        v-else-if="booking"
        class="grid gap-6 lg:grid-cols-3"
      >

        <!-- Left -->
        <div class="space-y-6 lg:col-span-2">

          <PaymentSummary :booking="booking" />

          <PaymentMethodSelector
            v-model="selectedMethod"
            :methods="methods"
            :disabled="submitting || !!currentPayment"
          />

          <PaymentInstructions
            :instructions="displayedInstructions"
          />

          <PaymentStatus
            v-if="currentPayment"
            :status="currentPayment.status"
            :message="paymentMessage"
          />

          <div
            v-if="successMessage"
            class="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700"
          >
            {{ successMessage }}
          </div>

          <div
            v-if="errorMessage"
            class="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {{ errorMessage }}
          </div>

        </div>

        <!-- Right -->
        <aside class="lg:col-span-1">
          <div class="sticky top-6 overflow-hidden rounded-2xl border border-[#E8E5DE] bg-white shadow-sm">

            <div class="bg-[#26364A] p-6">
              <p class="text-sm font-medium text-gray-300">
                Payment Overview
              </p>

              <p class="mt-3 text-3xl font-extrabold text-white">
                {{ formatPaymentAmount(booking.amountDue, booking.currency) }}
              </p>

              <p class="mt-2 text-xs text-gray-300">
                Outstanding booking balance
              </p>
            </div>

            <div class="space-y-5 p-6">

              <div class="flex justify-between gap-3 text-sm">
                <span class="text-gray-500">
                  Booking Reference
                </span>

                <span class="font-semibold text-[#26364A]">
                  {{ booking.bookingReference }}
                </span>
              </div>

              <div class="flex justify-between gap-3 text-sm">
                <span class="text-gray-500">
                  Payment Method
                </span>

                <span class="font-semibold text-[#26364A]">
                  {{
                    methods.find(m => m.code === selectedMethod)?.name
                    || 'Not selected'
                  }}
                </span>
              </div>

              <div class="border-t border-[#E8E5DE] pt-5">
                <div class="flex justify-between items-center">
                  <span class="font-bold text-[#26364A]">
                    Total Due
                  </span>

                  <span class="text-xl font-extrabold text-[#26364A]">
                    {{ formatPaymentAmount(booking.amountDue, booking.currency) }}
                  </span>
                </div>
              </div>

              <button
                v-if="!currentPayment"
                @click="handlePayment"
                :disabled="!canPay"
                class="w-full rounded-xl bg-[#26364A] px-6 py-4 font-bold text-white shadow-sm transition hover:bg-[#34495E] disabled:cursor-not-allowed disabled:bg-gray-300"
              >
                {{ submitting ? 'Processing...' : 'Pay Now' }}
              </button>

              <button
                v-else
                @click="checkPaymentAgain"
                :disabled="verifying"
                class="w-full rounded-xl bg-[#26364A] px-6 py-4 font-bold text-white transition hover:bg-[#34495E] disabled:opacity-50"
              >
                {{ verifying ? 'Checking...' : 'Check Payment Status' }}
              </button>

              <div class="rounded-xl bg-[#F7F5F0] p-4">
                <div class="flex items-center gap-2">
                  <span class="text-lg">🔒</span>

                  <span class="text-sm font-bold text-[#26364A]">
                    Secure Payment
                  </span>
                </div>

                <p class="mt-2 text-xs leading-5 text-gray-500">
                  Payment confirmation is verified by our secure backend.
                  Never share your OTP or payment credentials.
                </p>
              </div>

              <p class="text-center text-xs text-gray-400">
                Thank you for choosing our hotel.
              </p>

            </div>
          </div>
        </aside>

      </div>
    </div>
  </main>
</template>
