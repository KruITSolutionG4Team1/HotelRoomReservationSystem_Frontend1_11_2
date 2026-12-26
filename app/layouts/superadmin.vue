<script setup lang="ts">
import type { UserNavProfile } from '~/types/navigation'
import { ROLE_LABELS } from '~/utils/navigation'

const auth = useAuthStore()

const superAdminUser = computed<UserNavProfile | null>(() => {
  if (!auth.user) return null
  return {
    name: auth.user.fullName,
    email: auth.user.email,
    roleLabel: ROLE_LABELS[auth.user.role] ?? 'Super Admin',
  }
})

async function handleLogout(): Promise<void> {
  await auth.logout()
  await navigateTo('/customer/home')
}
</script>

<template>
  <NavigationDashboardShell
    role="super-admin"
    :user="superAdminUser"
    default-title="System Administration"
    default-subtitle="Super Admin / Platform Governance"
    :show-search="false"
    :show-notifications="false"
    top-badge="System Level"
    top-badge-variant="gold"
    @logout="handleLogout"
  >
    <slot />
  </NavigationDashboardShell>
</template>
