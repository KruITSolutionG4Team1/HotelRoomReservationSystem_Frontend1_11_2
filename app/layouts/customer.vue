<script setup lang="ts">
import type { UserNavProfile } from '~/types/navigation'

const route = useRoute()
const mobileOpen = ref(false)

const customerUser = useState<UserNavProfile>('customer-user', () => ({
  name: 'Guest Account',
  email: 'guest@stayzenhotel.com',
  roleLabel: 'Verified Guest',
}))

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
      role="customer"
      variant="public"
      :user="customerUser"
      :brand-subtitle="resolvedSubtitle"
      @toggle-mobile-menu="mobileOpen = true"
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
      role="customer"
      :user="customerUser"
      theme="light"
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