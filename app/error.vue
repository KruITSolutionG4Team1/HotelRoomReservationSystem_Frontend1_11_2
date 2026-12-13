<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()

const view = computed(() => {
  const code = props.error.statusCode ?? 500

  if (code === 403) {
    return {
      statusCode: 403,
      title: 'Access Restricted',
      message: 'You do not have permission to view this page.',
      icon: 'shield' as const,
    }
  }

  if (code === 404) {
    return {
      statusCode: 404,
      title: 'We Couldn’t Find That Page',
      message: 'The page may have moved, or the address may be incorrect.',
      icon: 'search' as const,
    }
  }

  return {
    statusCode: code,
    title: 'Something Went Wrong',
    message:
      import.meta.dev && props.error.message
        ? props.error.message
        : 'An unexpected error occurred. Please try again or return home.',
    icon: 'warning' as const,
  }
})

function go(path: string) {
  clearError({ redirect: path })
}
</script>

<template>
  <CommonErrorState
    :status-code="view.statusCode"
    :title="view.title"
    :message="view.message"
    :icon="view.icon"
    :primary-action="{ label: 'Return to Home', onClick: () => go('/') }"
    :secondary-action="{ label: 'Sign In', onClick: () => go('/auth/login') }"
  />
</template>
