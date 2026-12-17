<script setup lang="ts">
import type { UserNavProfile } from '~/types/navigation'

defineProps<{
  pageTitle?: string
  pageSubtitle?: string
  user?: UserNavProfile | null
  loading?: boolean
  disabled?: boolean
}>()

const emit = defineEmits<{
  'toggle-mobile-menu': []
  logout: []
}>()
</script>

<template>
  <NavigationAppHeader
    role="hotel-admin"
    variant="dashboard"
    :page-title="pageTitle"
    :page-subtitle="pageSubtitle"
    :user="user"
    :loading="loading"
    :disabled="disabled"
    @toggle-mobile-menu="emit('toggle-mobile-menu')"
    @logout="emit('logout')"
  >
    <template v-if="$slots.left" #left><slot name="left" /></template>
    <template v-if="$slots.actions" #actions><slot name="actions" /></template>
  </NavigationAppHeader>
</template>