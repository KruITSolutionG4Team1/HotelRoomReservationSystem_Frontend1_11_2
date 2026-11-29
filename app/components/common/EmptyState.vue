<script setup lang="ts">
defineProps<{ title: string; description?: string }>()
</script>
<template><div class="empty-state"><span class="empty-icon" aria-hidden="true">✳</span><h2>{{ title }}</h2><p v-if="description">{{ description }}</p><slot /></div></template>
