
<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { paymentService } from '~/services/paymentService';
import type { Payment } from '~/types/payment';

const route = useRoute();
const router = useRouter();

const payment = ref<Payment | null>(null);
const loading = ref(true);
const errorMessage = ref('');

async function loadReceipt() {
  loading.value = true;
  errorMessage.value = '';

  try {
    const result = await paymentService.getPayment(
      String(route.params.paymentId)
    );

    if (result.status !== 'successful') {
      errorMessage.value =
        'Payment has not been successfully verified. Your receipt is not available yet.';
      payment.value = null;
      return;
    }

    payment.value = result;
  } catch (error) {
    const err = error as {
      response?: {
        data?: {
          message?: string;
        };
      };
      message?: string;
    };

    errorMessage.value =
      err.response?.data?.message ||
      err.message ||
      'Unable to load receipt.';
  } finally {
    loading.value = false;
  }
}



function printReceipt() {
  window.print();
}

onMounted(loadReceipt);
</script>

<template>
  <main class="min-h-screen bg-[#F7F5F0] px-4 py-10 sm:px-6">

    <div class="mx-auto max-w-4xl">

      <!-- Header -->
      <header class="mb-8 flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div>
          <div class="mb-2 flex items-center gap-2">
            <span class="h-1 w-7 rounded-full bg-[#D6C2A3]"></span>

            <span class="text-xs font-bold uppercase tracking-[0.2em] text-[#34495E]">
              Customer Account
            </span>
          </div>

          <h1 class="text-3xl font-extrabold text-[#26364A]">
            Payment Receipt
          </h1>

          <p class="mt-2 text-sm text-gray-500">
            Your confirmed payment information.
          </p>
        </div>

        <button
          @click="router.push('/customer/bookings')"
          class="rounded-lg border border-[#DCD8CE] bg-white px-5 py-3 text-sm font-semibold text-[#26364A] transition hover:bg-[#F7F3EB]"
        >
          My Bookings
        </button>
      </header>

      <!-- Loading -->
      <div
        v-if="loading"
        class="rounded-2xl border border-[#E8E5DE] bg-white p-12 text-center"
      >
        <div class="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-[#D6C2A3] border-t-[#26364A]"></div>

        <p class="font-semibold text-[#26364A]">
          Loading your receipt...
        </p>
      </div>

      <!-- Error -->
      <div
        v-else-if="errorMessage"
        class="rounded-2xl border border-[#E8E5DE] bg-white p-8 text-center"
      >
        <div class="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#F7F3EB] text-2xl">
          !
        </div>

        <h2 class="text-lg font-bold text-[#26364A]">
          Receipt Unavailable
        </h2>

        <p class="mt-2 text-sm text-gray-500">
          {{ errorMessage }}
        </p>

        <button
          @click="loadReceipt"
          class="mt-6 rounded-lg bg-[#26364A] px-6 py-3 font-semibold text-white hover:bg-[#34495E]"
        >
          Check Again
        </button>
      </div>

      <!-- Successful Receipt -->
      <template v-else-if="payment">

        <PaymentReceipt :payment="payment" />

        <div class="mt-7 flex flex-wrap justify-center gap-4 print:hidden">

          <button
            @click="printReceipt"
            class="rounded-xl bg-[#26364A] px-8 py-3.5 font-bold text-white shadow-sm transition hover:bg-[#34495E]"
          >
            Print / Save PDF
          </button>

          <button
            @click="router.push('/customer/bookings')"
            class="rounded-xl border border-[#D6C2A3] bg-[#D6C2A3] px-8 py-3.5 font-bold text-[#26364A] transition hover:brightness-95"
          >
            Back to Bookings
          </button>

        </div>

      </template>

    </div>
  </main>
</template>
