<script setup lang="ts">
import type { UserNavProfile } from '~/types/navigation'
import { ROLE_LABELS } from '~/utils/navigation'

const auth = useAuthStore()

const staffUser = computed<UserNavProfile | null>(() => {
  if (!auth.user) return null
  return {
    name: auth.user.fullName,
    email: auth.user.email,
    roleLabel: ROLE_LABELS[auth.user.role] ?? 'Front Desk',
  }
})

async function handleLogout(): Promise<void> {
  await auth.logout()
  await navigateTo('/customer/home')
}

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
    @logout="handleLogout"
  >
    <slot />
  </NavigationDashboardShell>
</template>
