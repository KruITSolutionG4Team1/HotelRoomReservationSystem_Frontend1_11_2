<script setup lang="ts">
import type { UserMenuItem, UserNavProfile } from '~/types/navigation'
import { PORTAL_ROLE_NAV, ROLE_LABELS, getRoleNavigation } from '~/utils/navigation'

const route = useRoute()
const mobileOpen = ref(false)
const auth = useAuthStore()

const breadcrumbs = computed(() => route.meta.breadcrumbs ?? [])
const isFullBleed = computed(() => Boolean(route.meta.fullBleed))

const headerUser = computed<UserNavProfile | null>(() => {
  if (!auth.user) return null
  return {
    name: auth.user.fullName,
    email: auth.user.email,
    roleLabel: ROLE_LABELS[auth.user.role] ?? 'Member',
  }
})

const headerUserMenu = computed<UserMenuItem[] | undefined>(() => {
  if (!auth.user) return undefined
  const navRole = PORTAL_ROLE_NAV[auth.user.role] ?? 'customer'
  return getRoleNavigation(navRole).userMenu
})

const toast = useToast()

function handleNotificationsClick(): void {
  toast.info('Notifications', 'You have no new notifications right now.', {
    icon: 'lucide:bell',
  })
}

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
</script>

<template>
  <div class="flex min-h-screen flex-col bg-[#F8F7F4] text-[#2B3543]">
    <NavigationAppHeader
      role="public"
      variant="public"
      :user="headerUser"
      :user-menu="headerUserMenu"
      :loading="auth.loading"
      :show-notifications="Boolean(auth.user)"
      @toggle-mobile-menu="mobileOpen = true"
      @notifications-click="handleNotificationsClick"
      @user-select="handleUserSelect"
      @logout="handleLogout"
    />

    <NavigationMobileNav
      v-model:open="mobileOpen"
      role="public"
      theme="light"
      :user="headerUser"
      :user-menu="headerUserMenu"
      @user-select="handleUserSelect"
      @logout="handleLogout"
    />

    <main class="flex-1">
      <div
        v-if="breadcrumbs.length > 0"
        class="mx-auto w-full max-w-7xl px-4 pt-5 sm:px-6"
      >
        <NavigationAppBreadcrumbs
          home-label="Home"
          home-to="/customer/home"
          :items="breadcrumbs"
        />
      </div>

      <div
        :class="
          isFullBleed
            ? 'w-full'
            : 'mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8'
        "
      >
        <slot />
      </div>
    </main>

    <NavigationAppFooter />
  </div>
</template>
