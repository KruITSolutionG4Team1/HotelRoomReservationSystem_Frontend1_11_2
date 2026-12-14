<script setup lang="ts">
import type { UserNavProfile } from '~/types/navigation'

const adminUser = useState<UserNavProfile>('hotel-admin-user', () => ({
  name: 'Hotel Administrator',
  roleLabel: 'Hotel Admin',
}))

const adminBadges = useState<Record<string, number>>('hotel-admin-badges', () => ({
  'refund-requests': 2,
}))
</script>

<template>
  <NavigationDashboardShell
    role="hotel-admin"
    :user="adminUser"
    default-title="Admin Dashboard"
    default-subtitle="Admin / Overview"
    :show-search="true"
    search-placeholder="Search bookings, rooms, staff..."
    :show-notifications="true"
    :has-unread-notifications="true"
    :badges="adminBadges"
  >
    <slot />
  </NavigationDashboardShell>
</template>