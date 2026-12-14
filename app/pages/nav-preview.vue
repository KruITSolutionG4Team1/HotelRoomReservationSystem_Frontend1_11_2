<script setup lang="ts">
import type { NavigationRole, UserNavProfile } from '~/types/navigation'

definePageMeta({
  layout: false,
})

const selectedRole = ref<Exclude<NavigationRole, 'public' | 'customer'>>('front-desk')
const mobileOpen = ref(false)
const sidebarCollapsed = ref(false)

const mockStaff: UserNavProfile = {
  name: 'Elena Vance',
  email: 'elena@stayzenhotel.com',
  roleLabel: 'Authorized Staff',
}

const staffRoles: { label: string; value: Exclude<NavigationRole, 'public' | 'customer'> }[] = [
  { label: 'Front Desk', value: 'front-desk' },
  { label: 'Housekeeping', value: 'housekeeping' },
  { label: 'Hotel Admin', value: 'hotel-admin' },
  { label: 'Super Admin', value: 'super-admin' },
]
</script>

<template>
  <div class="min-h-screen space-y-10 bg-[#F8F7F4] p-6 text-[#2B3543]">
    <!-- 1. Public Header -->
    <section class="space-y-2">
      <p class="text-xs font-bold uppercase tracking-wider text-gray-500">1. Public Header</p>
      <div class="overflow-hidden rounded-xl border border-[#E2E6EC] shadow-xs">
        <NavigationAppHeader role="public" variant="public" @toggle-mobile-menu="mobileOpen = true" />
      </div>
    </section>

    <!-- 2. Customer Header + Breadcrumbs -->
    <section class="space-y-2">
      <p class="text-xs font-bold uppercase tracking-wider text-gray-500">2. Customer Header & Breadcrumbs</p>
      <div class="overflow-hidden rounded-xl border border-[#E2E6EC] bg-white shadow-xs">
        <NavigationAppHeader
          role="customer"
          variant="public"
          :user="mockStaff"
          @toggle-mobile-menu="mobileOpen = true"
        />
        <div class="border-t border-[#E2E6EC] bg-[#F8F7F4] px-6 py-3">
          <NavigationAppBreadcrumbs
            :items="[
              { label: 'Rooms', to: '/customer/room-list' },
              { label: 'Deluxe King Suite', to: '/customer/room-details' },
              { label: 'Checkout & Payment' },
            ]"
          />
        </div>
      </div>
    </section>

    <!-- 3. Staff Sidebar + Dashboard Topbar -->
    <section class="space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <p class="text-xs font-bold uppercase tracking-wider text-gray-500">
          3. Staff Sidebar & Dashboard Topbar (សាកប្តូរ Role)
        </p>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="r in staffRoles"
            :key="r.value"
            type="button"
            :class="[
              'rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
              selectedRole === r.value
                ? 'bg-[#2B3543] text-white'
                : 'border border-[#E2E6EC] bg-white text-[#2B3543]',
            ]"
            @click="selectedRole = r.value"
          >
            {{ r.label }}
          </button>
        </div>
      </div>

      <div class="flex h-130 overflow-hidden rounded-xl border border-[#E2E6EC] bg-[#F8F7F4] shadow-xs">
        <NavigationAppSidebar
          v-model:collapsed="sidebarCollapsed"
          :role="selectedRole"
          :collapsible="true"
          :badges="{ 'guest-requests': 3, 'refund-requests': 2 }"
        />
        <div class="flex min-w-0 flex-1 flex-col">
          <NavigationAppHeader
            :role="selectedRole"
            variant="dashboard"
            page-title="Operations Overview"
            page-subtitle="Live Navigation Preview"
            :user="mockStaff"
            :show-search="true"
            :show-notifications="true"
            :has-unread-notifications="true"
            @toggle-mobile-menu="mobileOpen = true"
          />
          <div class="flex flex-1 items-center justify-center p-6 text-sm text-gray-500">
            កំពុងបង្ហាញម៉ឺនុយសម្រាប់ Role៖ <strong class="ml-1 text-[#2B3543]">{{ selectedRole }}</strong>
          </div>
        </div>
      </div>
    </section>

    <!-- 4. App Footer -->
    <section class="space-y-2">
      <p class="text-xs font-bold uppercase tracking-wider text-gray-500">4. Public / Customer Footer</p>
      <div class="overflow-hidden rounded-xl border border-[#E2E6EC] shadow-xs">
        <NavigationAppFooter />
      </div>
    </section>

    <NavigationMobileNav v-model:open="mobileOpen" :role="selectedRole" :user="mockStaff" theme="dark" />
  </div>
</template>