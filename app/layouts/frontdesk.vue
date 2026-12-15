<script setup lang="ts">
import type { UserNavProfile } from '~/types/navigation'

const staffUser = useState<UserNavProfile>('front-desk-user', () => ({
  name: 'Front Desk Staff',
  roleLabel: 'Front Desk',
}))

const frontDeskBadges = useState<Record<string, number>>('front-desk-badges', () => ({
  'guest-requests': 3,
}))
</script>

<template>
  <NavigationDashboardShell
    role="front-desk"
    :user="staffUser"
    default-title="Front Desk Operations"
    default-subtitle="Daily Arrivals, Check-in & Settlement"
    :show-search="true"
    search-placeholder="Booking ref, guest, room..."
    :show-notifications="true"
    :has-unread-notifications="true"
    :badges="frontDeskBadges"
  >
    <slot />
  </NavigationDashboardShell>
</template>