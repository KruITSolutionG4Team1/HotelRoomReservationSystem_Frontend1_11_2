<script setup lang="ts">
import type { UserNavProfile } from '~/types/navigation'

const housekeepingUser = useState<UserNavProfile>('housekeeping-user', () => ({
  name: 'Housekeeping Staff',
  roleLabel: 'Housekeeping',
}))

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
    :mobile-subtitle="`${housekeepingUser.name} · Morning Shift`"
    :top-badge="dueBadge"
    top-badge-variant="gold"
  >
    <slot />
  </NavigationDashboardShell>
</template>