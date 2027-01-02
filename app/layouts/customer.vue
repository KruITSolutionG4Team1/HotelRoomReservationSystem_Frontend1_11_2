<script setup lang="ts">
import type { NavigationRole, UserMenuItem, UserNavProfile } from '~/types/navigation'
import { PORTAL_ROLE_NAV, ROLE_LABELS, getRoleNavigation } from '~/utils/navigation'

const route = useRoute()
const mobileOpen = ref(false)
const auth = useAuthStore()

// Visitors get the public menu (no account links); signed-in users get the
// same main nav (Home · Rooms · About Us · Contact) with My Bookings and
// My Profile living in the account dropdown only.
const menuRole = computed<NavigationRole>(() => (auth.user ? 'customer' : 'public'))

const toast = useToast()

function handleNotificationsClick(): void {
  toast.info('Notifications', 'You have no new notifications right now.', {
    icon: 'lucide:bell',
  })
}

const customerUser = computed<UserNavProfile | null>(() => {
  if (!auth.user) return null
  return {
    name: auth.user.fullName,
    email: auth.user.email,
    roleLabel: ROLE_LABELS[auth.user.role] ?? 'Member',
  }
})

const customerUserMenu = computed<UserMenuItem[] | undefined>(() => {
  if (!auth.user) return undefined
  const navRole = PORTAL_ROLE_NAV[auth.user.role] ?? 'customer'
  return getRoleNavigation(navRole).userMenu
})

function handleUserSelect(item: UserMenuItem): void {
  if (item.key === 'logout') return
  mobileOpen.value = false
  if (item.to) navigateTo(item.to)
}

async function handleLogout(): Promise<void> {
  mobileOpen.value = false
  await auth.logout()
  await navigateTo('/customer/home')
}

const breadcrumbs = computed(() => route.meta.breadcrumbs ?? [])
const isSecureCheckout = computed(() => Boolean(route.meta.secureCheckout))
const resolvedSubtitle = computed(() =>
  route.meta.brandSubtitle ||
  (isSecureCheckout.value ? 'Secure Checkout' : 'Boutique Hotel & Suites'),
)
</script>

<template>
  <div class="flex min-h-screen flex-col bg-[#F8F7F4] text-[#2B3543]">
    <NavigationAppHeader
      :role="menuRole"
      variant="public"
      :user="customerUser"
      :user-menu="customerUserMenu"
      :loading="auth.loading"
      :brand-subtitle="resolvedSubtitle"
      :show-notifications="Boolean(auth.user)"
      @toggle-mobile-menu="mobileOpen = true"
      @notifications-click="handleNotificationsClick"
      @user-select="handleUserSelect"
      @logout="handleLogout"
    >
      <template v-if="isSecureCheckout" #user>
        <div
          class="inline-flex items-center gap-1.5 rounded-full border border-[#E2E6EC] bg-[#F8F7F4] px-3 py-1.5 text-xs font-medium text-[#2B3543]"
        >
          <Icon name="lucide:lock" class="h-3.5 w-3.5 text-[#1C7A3B]" aria-hidden="true" />
          <span>256-Bit Encrypted</span>
        </div>
      </template>
    </NavigationAppHeader>

    <NavigationMobileNav
      v-model:open="mobileOpen"
      :role="menuRole"
      :user="customerUser"
      :user-menu="customerUserMenu"
      theme="light"
      @user-select="handleUserSelect"
      @logout="handleLogout"
    />

    <main class="flex-1">
      <div class="mx-auto w-full max-w-7xl space-y-5 px-4 py-6 sm:px-6 sm:py-8">
        <NavigationAppBreadcrumbs
          v-if="breadcrumbs.length > 0"
          :show-home="false"
          :items="breadcrumbs"
        />

        <slot />
      </div>
    </main>

    <NavigationAppFooter />
  </div>
</template>
