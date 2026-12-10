<script setup lang="ts">
definePageMeta({
  layout: false,
})
</script>

<template>
  <CommonErrorState
    :status-code="403"
    title="Access Restricted"
    message="Your current account role does not have permission to open this staff or administrative route. Return to your dashboard or sign in with an authorized role."
    icon="shield"
    :primary-action="{ label: 'Return to Home', to: '/' }"
    :secondary-action="{ label: 'Switch Account', to: '/auth/login' }"
  />
</template>
