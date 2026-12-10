<script setup lang="ts">
definePageMeta({
  layout: false,
})
</script>

<template>
  <CommonErrorState
    :status-code="404"
    title="We Couldn’t Find That Page"
    message="The page may have moved, or the address may be incorrect. Return home or sign in to continue."
    icon="search"
    :primary-action="{ label: 'Return to Home', to: '/' }"
    :secondary-action="{ label: 'Sign In', to: '/auth/login' }"
  />
</template>
