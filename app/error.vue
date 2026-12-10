<script setup lang="ts">
import ForbiddenPage from '~/pages/403.vue'
import NotFoundPage from '~/pages/404.vue'

const props = defineProps<{
  error: {
    statusCode?: number
    statusMessage?: string
    message?: string
  }
}>()

const errorPage = computed(() => props.error.statusCode === 403 ? ForbiddenPage : NotFoundPage)
</script>

<template>
  <component :is="errorPage" />
</template>
