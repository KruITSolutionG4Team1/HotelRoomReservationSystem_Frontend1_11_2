
<script setup lang="ts">
import type { PaymentMethod } from '~/types/payment';

defineProps<{
  methods: PaymentMethod[];
  modelValue: string;
  disabled?: boolean;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: string];
}>();
</script>

<template>
  <section class="rounded-2xl border border-[#E8E5DE] bg-white p-6 shadow-sm">
    <div class="mb-6">
      <h2 class="text-lg font-bold text-[#26364A]">
        Payment Method
      </h2>

      <p class="mt-1 text-sm text-gray-500">
        Choose your preferred payment method.
      </p>
    </div>

    <div v-if="methods.length" class="space-y-3">
      <button
        v-for="method in methods"
        :key="method.code"
        type="button"
        :disabled="disabled || !method.enabled"
        @click="emit('update:modelValue', method.code)"
        class="flex w-full items-center justify-between gap-4 rounded-xl border p-4 text-left transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50"
        :class="modelValue === method.code
          ? 'border-[#D6C2A3] bg-[#F7F3EB] ring-1 ring-[#D6C2A3]'
          : 'border-[#E8E5DE] bg-white hover:border-[#34495E]'"
      >
        <div class="flex items-center gap-3">
          <div
            class="flex h-11 w-11 items-center justify-center rounded-lg"
            :class="modelValue === method.code
              ? 'bg-[#D6C2A3]'
              : 'bg-[#F7F5F0]'"
          >
            <span class="text-lg">💳</span>
          </div>

          <div>
            <p class="font-semibold text-[#26364A]">
              {{ method.name }}
            </p>

            <p
              v-if="method.description"
              class="mt-1 text-xs text-gray-500"
            >
              {{ method.description }}
            </p>
          </div>
        </div>

        <div
          class="flex h-5 w-5 items-center justify-center rounded-full border"
          :class="modelValue === method.code
            ? 'border-[#26364A] bg-[#26364A]'
            : 'border-gray-300'"
        >
          <span
            v-if="modelValue === method.code"
            class="text-xs text-white"
          >
            ✓
          </span>
        </div>
      </button>
    </div>

    <div
      v-else
      class="rounded-xl bg-[#F7F5F0] p-6 text-center"
    >
      <p class="font-medium text-[#26364A]">
        No payment methods available
      </p>

      <p class="mt-1 text-sm text-gray-500">
        Please try again later.
      </p>
    </div>
  </section>
</template>
