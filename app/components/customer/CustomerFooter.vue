<script setup lang="ts">
withDefaults(
  defineProps<{
    loading?: boolean
    disabled?: boolean
  }>(),
  {
    loading: false,
    disabled: false,
  },
)
</script>

<template>
  <NavigationAppFooter :loading="loading" :disabled="disabled" />
</template>