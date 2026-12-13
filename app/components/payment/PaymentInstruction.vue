
<script setup lang="ts">
defineProps<{
  instructions: string[];
}>();
</script>

<template>
  <section
    v-if="instructions.length"
    class="rounded-2xl border border-[#D6C2A3] bg-[#F7F3EB] p-6"
  >
    <div class="mb-4 flex items-center gap-3">
      <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D6C2A3]">
        <span class="text-lg">ℹ</span>
      </div>

      <div>
        <h3 class="font-bold text-[#26364A]">
          Payment Instructions
        </h3>

        <p class="text-xs text-[#34495E]">
          Please follow these steps to complete your payment.
        </p>
      </div>
    </div>

    <ol class="space-y-3">
      <li
        v-for="(instruction, index) in instructions"
        :key="index"
        class="flex items-start gap-3 text-sm leading-6 text-[#34495E]"
      >
        <span
          class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#26364A] text-xs font-bold text-white"
        >
          {{ index + 1 }}
        </span>

        <span>{{ instruction }}</span>
      </li>
    </ol>
  </section>
</template>
