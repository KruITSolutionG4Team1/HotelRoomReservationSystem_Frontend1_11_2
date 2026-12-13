<script setup lang="ts">
export interface Props {
  id?: string
  message?: string
}

defineProps<Props>()
</script>

<template>
  <p
    v-if="message"
    :id="id"
    role="alert"
    class="text-xs text-[#DC2626]"
  >
    {{ message }}
  </p>
</template>
