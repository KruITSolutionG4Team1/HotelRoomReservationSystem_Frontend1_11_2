<script setup lang="ts">
const collapsed = defineModel<boolean>('collapsed', { default: false })
defineProps<{ loading?: boolean; disabled?: boolean }>()
</script>

<template>
  <NavigationAppSidebar
    v-model:collapsed="collapsed"
    role="housekeeping"
    :loading="loading"
    :disabled="disabled"
  />
</template>