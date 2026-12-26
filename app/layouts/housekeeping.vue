<script setup lang="ts">
import type { UserNavProfile } from '~/types/navigation'
import { ROLE_LABELS } from '~/utils/navigation'

const auth = useAuthStore()

const housekeepingUser = computed<UserNavProfile | null>(() => {
  if (!auth.user) return null
  return {
    name: auth.user.fullName,
    email: auth.user.email,
    roleLabel: ROLE_LABELS[auth.user.role] ?? 'Housekeeping',
  }
})

async function handleLogout(): Promise<void> {
  await auth.logout()
  await navigateTo('/customer/home')
}

const dueBadge = useState<string>('housekeeping-due-badge', () => '5 Due')
</script>

<template>
  <NavigationDashboardShell
    role="housekeeping"
    :user="housekeepingUser"
    default-title="Housekeeping Dashboard"
    default-subtitle="Morning Shift · Room Readiness & Tasks"
    mobile-header-theme="dark"
    mobile-title="Housekeeping"
    :mobile-subtitle="`${housekeepingUser?.name || 'Housekeeping'} · Morning Shift`"
    :top-badge="dueBadge"
    top-badge-variant="gold"
    @logout="handleLogout"
  >
    <slot />
  </NavigationDashboardShell>
</template>
