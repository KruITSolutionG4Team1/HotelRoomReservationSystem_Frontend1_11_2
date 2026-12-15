<script setup lang="ts">
import type { UserNavProfile } from '~/types/navigation'

const superAdminUser = useState<UserNavProfile>('super-admin-user', () => ({
  name: 'System Owner',
  roleLabel: 'Super Admin',
}))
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
  >
    <slot />
  </NavigationDashboardShell>
</template>