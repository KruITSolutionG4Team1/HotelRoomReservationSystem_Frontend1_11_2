<script setup lang="ts">
import type { UserNavProfile } from '~/types/navigation'
import { ROLE_LABELS } from '~/utils/navigation'

const auth = useAuthStore()

const adminUser = computed<UserNavProfile | null>(() => {
  if (!auth.user) return null
  return {
    name: auth.user.fullName,
    email: auth.user.email,
    roleLabel: ROLE_LABELS[auth.user.role] ?? 'Hotel Admin',
  }
})

async function handleLogout(): Promise<void> {
  await auth.logout()
  await navigateTo('/customer/home')
}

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
    @logout="handleLogout"
  >
    <slot />
  </NavigationDashboardShell>
</template>
