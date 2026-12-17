<script setup lang="ts">
import type {
  BreadcrumbItem,
  NavigationRole,
  UserNavProfile,
} from '~/types/navigation'
import { getRoleNavigation } from '~/utils/navigation'

export type TopBadgeVariant = 'gold' | 'success' | 'neutral'

interface Props {
  role: Exclude<NavigationRole, 'public' | 'customer'>
  user?: UserNavProfile | null
  defaultTitle?: string
  defaultSubtitle?: string
  showSearch?: boolean
  searchPlaceholder?: string
  showNotifications?: boolean
  hasUnreadNotifications?: boolean
  topBadge?: string
  topBadgeVariant?: TopBadgeVariant
  badges?: Record<string, string | number>
  mobileHeaderTheme?: 'light' | 'dark'
  mobileTitle?: string
  mobileSubtitle?: string
  collapsible?: boolean
  loading?: boolean
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  user: null,
  defaultTitle: '',
  defaultSubtitle: '',
  showSearch: false,
  searchPlaceholder: 'Search...',
  showNotifications: false,
  hasUnreadNotifications: false,
  topBadge: '',
  topBadgeVariant: 'gold',
  badges: () => ({}),
  mobileHeaderTheme: 'light',
  mobileTitle: '',
  mobileSubtitle: '',
  collapsible: false,
  loading: false,
  disabled: false,
})

const emit = defineEmits<{
  search: [query: string]
  'notifications-click': []
  logout: []
}>()

const route = useRoute()
const mobileOpen = ref(false)
const sidebarCollapsed = ref(false)
const searchQuery = ref('')

const roleConfig = computed(() => getRoleNavigation(props.role))

const resolvedTitle = computed(
  () => route.meta.pageTitle || props.defaultTitle || roleConfig.value.portalSubtitle,
)
const resolvedSubtitle = computed(
  () => route.meta.pageSubtitle ?? props.defaultSubtitle,
)
const resolvedShowSearch = computed(() =>
  route.meta.showSearch !== undefined ? route.meta.showSearch : props.showSearch,
)
const resolvedSearchPlaceholder = computed(
  () => route.meta.searchPlaceholder || props.searchPlaceholder,
)
const resolvedShowNotifications = computed(() =>
  route.meta.showNotifications !== undefined
    ? route.meta.showNotifications
    : props.showNotifications,
)
const resolvedTopBadge = computed(() => route.meta.topBadge ?? props.topBadge)
const resolvedTopBadgeVariant = computed<TopBadgeVariant>(
  () => route.meta.topBadgeVariant ?? props.topBadgeVariant,
)
const resolvedBreadcrumbs = computed<BreadcrumbItem[]>(
  () => route.meta.breadcrumbs ?? [],
)

const badgeVariantClasses: Record<TopBadgeVariant, string> = {
  gold: 'bg-[#F5EBD6] text-[#7A5B2B] border-[#E5D3B3]',
  success: 'bg-[#E7F5EC] text-[#1C7A3B] border-[#BBE5C8]',
  neutral: 'bg-[#F8F7F4] text-[#2B3543] border-[#E2E6EC]',
}
</script>

<template>
  <div class="flex h-screen w-full overflow-hidden bg-[#F8F7F4] text-[#2B3543]">
    <!-- Desktop Fixed Sidebar -->
    <div class="hidden h-full shrink-0 lg:block">
      <NavigationAppSidebar
        v-model:collapsed="sidebarCollapsed"
        :role="props.role"
        :badges="props.badges"
        :collapsible="props.collapsible"
        :loading="props.loading"
        :disabled="props.disabled"
        theme="dark"
        @logout="emit('logout')"
      />
    </div>

    <!-- Mobile Navigation Drawer -->
    <NavigationMobileNav
      v-model:open="mobileOpen"
      :role="props.role"
      :user="props.user"
      theme="dark"
      :loading="props.loading"
      :disabled="props.disabled"
      @logout="emit('logout')"
    />

    <!-- Right Workspace Column -->
    <div class="flex min-w-0 flex-1 flex-col overflow-hidden">
      <!-- Dedicated Dark Mobile Header (Housekeeping Mobile Figma Pattern) -->
      <header
        v-if="props.mobileHeaderTheme === 'dark'"
        class="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 bg-[#2B3543] px-4 text-white lg:hidden"
      >
        <div class="flex min-w-0 items-center gap-3">
          <button
            type="button"
            aria-label="Open navigation menu"
            class="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white transition-colors hover:bg-white/15"
            @click="mobileOpen = true"
          >
            <Icon name="lucide:menu" class="h-5 w-5" aria-hidden="true" />
          </button>
          <div class="min-w-0 leading-tight">
            <p class="truncate text-sm font-bold text-white">
              {{ props.mobileTitle || roleConfig.portalSubtitle }}
            </p>
            <p v-if="props.mobileSubtitle || resolvedSubtitle" class="truncate text-[11px] text-slate-300">
              {{ props.mobileSubtitle || resolvedSubtitle }}
            </p>
          </div>
        </div>

        <span
          v-if="resolvedTopBadge"
          class="inline-flex shrink-0 items-center rounded-full bg-[#E5D3B3] px-2.5 py-1 text-xs font-semibold text-[#2B3543]"
        >
          {{ resolvedTopBadge }}
        </span>
      </header>

      <!-- Main Topbar -->
      <NavigationAppHeader
        :class="props.mobileHeaderTheme === 'dark' ? 'hidden lg:block' : ''"
        :role="props.role"
        variant="dashboard"
        :user="props.user"
        :page-title="resolvedTitle"
        :page-subtitle="resolvedSubtitle"
        :show-search="resolvedShowSearch"
        :search-placeholder="resolvedSearchPlaceholder"
        v-model:search-query="searchQuery"
        :show-notifications="resolvedShowNotifications"
        :has-unread-notifications="props.hasUnreadNotifications"
        :loading="props.loading"
        :disabled="props.disabled"
        @toggle-mobile-menu="mobileOpen = true"
        @search="emit('search', $event)"
        @notifications-click="emit('notifications-click')"
        @logout="emit('logout')"
      >
        <template v-if="$slots['topbar-left']" #left>
          <slot name="topbar-left" />
        </template>

        <template #actions>
          <span
            v-if="resolvedTopBadge"
            :class="[
              'hidden items-center rounded-full border px-2.5 py-1 text-xs font-semibold sm:inline-flex',
              badgeVariantClasses[resolvedTopBadgeVariant],
            ]"
          >
            {{ resolvedTopBadge }}
          </span>
          <slot name="topbar-actions" />
        </template>
      </NavigationAppHeader>

      <!-- Scrollable Main Content Surface -->
      <main class="flex-1 overflow-y-auto px-4 py-5 sm:px-6 lg:px-8">
        <div class="mx-auto w-full max-w-7xl space-y-5">
          <div v-if="$slots.breadcrumbs || resolvedBreadcrumbs.length > 0">
            <slot name="breadcrumbs">
              <NavigationAppBreadcrumbs
                :home-label="roleConfig.portalSubtitle"
                :home-to="roleConfig.homeRoute"
                :items="resolvedBreadcrumbs"
              />
            </slot>
          </div>

          <slot />
        </div>
      </main>
    </div>
  </div>
</template>