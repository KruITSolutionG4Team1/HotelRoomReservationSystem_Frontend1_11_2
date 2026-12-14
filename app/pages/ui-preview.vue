<script setup lang="ts">

import type { NavigationRole, UserNavProfile } from '~/types/navigation'

const previewStaffRole = ref<Exclude<NavigationRole, 'public' | 'customer'>>('front-desk')
const previewMobileOpen = ref(false)
const previewCollapsed = ref(false)

const previewUser: UserNavProfile = {
  name: 'Elena Vance',
  email: 'elena@stayzenhotel.com',
  roleLabel: 'Authorized Staff',
}

const previewRoles: { label: string; value: Exclude<NavigationRole, 'public' | 'customer'> }[] = [
  { label: 'Front Desk', value: 'front-desk' },
  { label: 'Housekeeping', value: 'housekeeping' },
  { label: 'Hotel Admin', value: 'hotel-admin' },
  { label: 'Super Admin', value: 'super-admin' },
]
</script>

<template>
 <!-- Add at the bottom of <template> in app/pages/ui-preview.vue -->
<section class="space-y-6 border-t border-[#E2E6EC] pt-8">
  <div class="flex flex-wrap items-center justify-between gap-3">
    <div>
      <h2 class="font-serif text-xl font-bold text-[#2B3543]">
        Navigation & Staff Dashboard Shell
      </h2>
      <p class="text-sm text-gray-500">
        Switch roles to verify sidebar items, topbar controls, and responsive behavior.
      </p>
    </div>

    <div class="flex flex-wrap gap-2">
      <button
        v-for="r in previewRoles"
        :key="r.value"
        type="button"
        :class="[
          'rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
          previewStaffRole === r.value
            ? 'bg-[#2B3543] text-white'
            : 'border border-[#E2E6EC] bg-white text-[#2B3543] hover:bg-[#F8F7F4]',
        ]"
        @click="previewStaffRole = r.value"
      >
        {{ r.label }}
      </button>
    </div>
  </div>

  <!-- Staff Sidebar + Topbar Preview -->
  <div class="flex h-120 overflow-hidden rounded-xl border border-[#E2E6EC] bg-[#F8F7F4] shadow-xs">
    <NavigationAppSidebar
      v-model:collapsed="previewCollapsed"
      :role="previewStaffRole"
      :collapsible="true"
      :badges="{ 'guest-requests': 3, 'refund-requests': 2 }"
    />
    <div class="flex min-w-0 flex-1 flex-col">
      <NavigationAppHeader
        :role="previewStaffRole"
        variant="dashboard"
        page-title="Portal Overview"
        page-subtitle="Interactive Preview"
        :user="previewUser"
        :show-search="true"
        :show-notifications="true"
        :has-unread-notifications="true"
        @toggle-mobile-menu="previewMobileOpen = true"
      />
      <div class="p-6">
        <NavigationAppBreadcrumbs
          :items="[
            { label: 'Operations', to: '#' },
            { label: 'Active View' },
          ]"
        />
      </div>
    </div>
  </div>

  <NavigationMobileNav
    v-model:open="previewMobileOpen"
    :role="previewStaffRole"
    :user="previewUser"
    theme="dark"
  />
</section>
</template>