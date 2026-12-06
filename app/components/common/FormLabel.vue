<script setup lang="ts">
export interface Props {
  forId?: string
  required?: boolean
  disabled?: boolean
  hint?: string
}

withDefaults(defineProps<Props>(), {
  required: false,
  disabled: false,
})
</script>

<template>
  <label
    :for="forId"
    :class="[
      'flex items-center gap-1 text-sm font-medium',
      disabled ? 'cursor-not-allowed text-gray-400' : 'text-[#2B3543]',
    ]"
  >
    <span><slot /></span>
    <span
      v-if="required"
      class="text-[#DC2626]"
      aria-hidden="true"
    >*</span>
    <span
      v-if="hint"
      class="ml-auto text-xs font-normal text-gray-400"
    >{{ hint }}</span>
  </label>
</template>
