<script setup lang="ts">
import type {
  NavItem,
  NavSection,
  NavigationRole,
  UserMenuItem,
  UserNavProfile,
} from '~/types/navigation'
import { getRoleNavigation } from '~/utils/navigation'

export type HeaderVariant = 'public' | 'dashboard'

interface Props {
  role?: NavigationRole
  variant?: HeaderVariant
  sections?: NavSection[]
  user?: UserNavProfile | null
  userMenu?: UserMenuItem[]
  brandTitle?: string
  brandSubtitle?: string
  homeRoute?: string
  logoSrc?: string
  pageTitle?: string
  pageSubtitle?: string
  showSearch?: boolean
  searchPlaceholder?: string
  searchQuery?: string
  showNotifications?: boolean
  hasUnreadNotifications?: boolean
  sticky?: boolean
  showMobileMenuButton?: boolean
  loading?: boolean
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  role: 'public',
  variant: undefined,
  sections: undefined,
  user: null,
  userMenu: undefined,
  brandTitle: undefined,
  brandSubtitle: undefined,
  homeRoute: undefined,
  logoSrc: '/images/logo-no-bg.png',
  pageTitle: '',
  pageSubtitle: '',
  showSearch: false,
  searchPlaceholder: 'Booking ref, guest, room...',
  searchQuery: '',
  showNotifications: false,
  hasUnreadNotifications: false,
  sticky: true,
  showMobileMenuButton: true,
  loading: false,
  disabled: false,
})

const emit = defineEmits<{
  'toggle-mobile-menu': []
  'update:searchQuery': [value: string]
  search: [value: string]
  'notifications-click': []
  select: [item: NavItem]
  'user-select': [item: UserMenuItem]
  logout: []
}>()

const roleConfig = computed(() => getRoleNavigation(props.role))
const resolvedVariant = computed<HeaderVariant>(() => {
  if (props.variant) return props.variant
  return props.role === 'public' || props.role === 'customer' ? 'public' : 'dashboard'
})

const resolvedSections = computed(() => props.sections ?? roleConfig.value.sections)
const resolvedUserMenu = computed(() => props.userMenu ?? roleConfig.value.userMenu)
const resolvedTitle = computed(() => props.brandTitle ?? roleConfig.value.portalTitle)
const resolvedSubtitle = computed(() => props.brandSubtitle ?? roleConfig.value.portalSubtitle)
const resolvedHomeRoute = computed(() => props.homeRoute ?? roleConfig.value.homeRoute)

const onSearchInput = (event: Event): void => {
  const value = (event.target as HTMLInputElement).value
  emit('update:searchQuery', value)
}
</script>

<template>
  <header
    :aria-busy="props.loading"
    :aria-disabled="props.disabled"
    :class="[
      'z-30 h-16 w-full border-b border-[#E2E6EC] bg-white',
      props.sticky ? 'sticky top-0' : 'relative',
      props.disabled ? 'pointer-events-none select-none opacity-60' : '',
    ]"
  >
    <div
      :class="[
        'flex h-full items-center justify-between gap-4 px-4 sm:px-6',
        resolvedVariant === 'public' ? 'mx-auto max-w-7xl' : 'w-full',
      ]"
    >
      <div class="flex min-w-0 items-center gap-3">
        <button
          v-if="props.showMobileMenuButton"
          type="button"
          aria-label="Open navigation menu"
          :disabled="props.disabled || props.loading"
          class="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E2E6EC] text-[#2B3543] transition-colors hover:bg-[#F8F7F4] lg:hidden"
          @click="emit('toggle-mobile-menu')"
        >
          <Icon name="lucide:menu" class="h-5 w-5" aria-hidden="true" />
        </button>

        <slot v-if="resolvedVariant === 'public'" name="brand">
          <NuxtLink
            :to="resolvedHomeRoute"
            class="flex min-w-0 items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2B3543]/30"
          >
            <img
              :src="props.logoSrc"
              alt="StayZen HOTEL Logo"
              class="h-9 w-9 shrink-0 rounded-lg bg-[#2B3543] object-contain p-1"
            />
            <span class="min-w-0 leading-tight">
              <span class="block truncate font-serif text-base font-bold text-[#2B3543]">
                {{ resolvedTitle }}
              </span>
              <span class="hidden truncate text-[11px] text-gray-500 sm:block">
                {{ resolvedSubtitle }}
              </span>
            </span>
          </NuxtLink>
        </slot>

        <div v-else class="min-w-0 leading-tight">
          <slot name="left">
            <h1 v-if="props.pageTitle" class="truncate text-base font-bold text-[#2B3543]">
              {{ props.pageTitle }}
            </h1>
            <p v-if="props.pageSubtitle" class="truncate text-xs text-gray-500">
              {{ props.pageSubtitle }}
            </p>
          </slot>
        </div>
      </div>

      <div v-if="resolvedVariant === 'public'" class="hidden items-center justify-center lg:flex">
        <slot name="center">
          <NavigationNavMenu
            :sections="resolvedSections"
            orientation="horizontal"
            theme="light"
            :show-icons="false"
            :loading="props.loading"
            :disabled="props.disabled"
            @select="emit('select', $event)"
          />
        </slot>
      </div>

      <div class="flex shrink-0 items-center gap-2.5 sm:gap-3">
        <form
          v-if="resolvedVariant === 'dashboard' && props.showSearch"
          class="relative hidden md:block"
          @submit.prevent="emit('search', props.searchQuery)"
        >
          <Icon
            name="lucide:search"
            class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
            aria-hidden="true"
          />
          <input
            type="search"
            :value="props.searchQuery"
            :placeholder="props.searchPlaceholder"
            :disabled="props.disabled || props.loading"
            class="h-9 w-56 rounded-lg border border-[#E2E6EC] bg-[#F8F7F4] pl-9 pr-3 text-xs text-[#2B3543] placeholder:text-gray-400 focus:border-[#2B3543] focus:bg-white focus:outline-none lg:w-64"
            @input="onSearchInput"
          />
        </form>

        <button
          v-if="resolvedVariant === 'dashboard' && props.showNotifications"
          type="button"
          aria-label="Notifications"
          :disabled="props.disabled || props.loading"
          class="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E6EC] bg-white text-[#2B3543] transition-colors hover:bg-[#F8F7F4]"
          @click="emit('notifications-click')"
        >
          <Icon name="lucide:bell" class="h-4 w-4" aria-hidden="true" />
          <span
            v-if="props.hasUnreadNotifications"
            class="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#C8A97E]"
            aria-hidden="true"
          />
        </button>

        <slot name="actions" />

        <slot name="user" :user="props.user">
          <NavigationUserDropdown
            v-if="props.user || props.loading"
            :user="props.user"
            :items="resolvedUserMenu"
            :variant="resolvedVariant === 'public' ? 'pill' : 'staff'"
            :loading="props.loading"
            :disabled="props.disabled"
            @select="emit('user-select', $event)"
            @logout="emit('logout')"
          />

          <div v-else-if="resolvedVariant === 'public'" class="flex items-center gap-2">
            <NuxtLink
              to="/auth/login"
              class="inline-flex h-9 items-center justify-center rounded-lg border border-[#E2E6EC] bg-white px-4 text-xs font-semibold text-[#2B3543] transition-colors hover:bg-[#F8F7F4] sm:text-sm"
            >
              Login
            </NuxtLink>
            <NuxtLink
              to="/auth/register"
              class="inline-flex h-9 items-center justify-center rounded-lg bg-[#2B3543] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#1f2733] sm:text-sm"
            >
              Register
            </NuxtLink>
          </div>
        </slot>
      </div>
    </div>
  </header>
</template>