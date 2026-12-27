<script setup lang="ts">
import type { NavItem, NavSection, NavigationRole } from '~/types/navigation'
import { getRoleNavigation } from '~/utils/navigation'

export type SidebarTheme = 'dark' | 'light'

interface Props {
  role?: NavigationRole
  sections?: NavSection[]
  footerItems?: NavItem[]
  badges?: Record<string, string | number>
  brandTitle?: string
  brandSubtitle?: string
  homeRoute?: string
  logoSrc?: string
  theme?: SidebarTheme
  collapsed?: boolean
  collapsible?: boolean
  loading?: boolean
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  role: 'hotel-admin',
  sections: undefined,
  footerItems: undefined,
  badges: () => ({}),
  brandTitle: undefined,
  brandSubtitle: undefined,
  homeRoute: undefined,
  logoSrc: '/images/logo-no-bg.png',
  theme: 'dark',
  collapsed: false,
  collapsible: false,
  loading: false,
  disabled: false,
})

const emit = defineEmits<{
  'update:collapsed': [value: boolean]
  select: [item: NavItem]
  logout: []
}>()

const roleConfig = computed(() => getRoleNavigation(props.role))
const resolvedTitle = computed(() => props.brandTitle ?? roleConfig.value.portalTitle)
const resolvedSubtitle = computed(() => props.brandSubtitle ?? roleConfig.value.portalSubtitle)
const resolvedHomeRoute = computed(() => props.homeRoute ?? roleConfig.value.homeRoute)
const resolvedFooterItems = computed(() => props.footerItems ?? roleConfig.value.sidebarFooterItems)
const isDark = computed(() => props.theme === 'dark')

const resolvedSections = computed<NavSection[]>(() => {
  const base = props.sections ?? roleConfig.value.sections
  return base.map((section) => ({
    ...section,
    items: section.items.map((item) => ({
      ...item,
      badge: props.badges[item.key] !== undefined ? props.badges[item.key] : item.badge,
    })),
  }))
})

const handleFooterSelect = (item: NavItem): void => {
  emit('select', item)
  if (item.key === 'logout') {
    emit('logout')
  }
}

const toggleCollapse = (): void => {
  if (props.disabled || props.loading || !props.collapsible) return
  emit('update:collapsed', !props.collapsed)
}
</script>

<template>
  <aside
    aria-label="Sidebar navigation"
    :aria-busy="props.loading"
    :aria-disabled="props.disabled"
    :class="[
      'flex h-full shrink-0 flex-col border-r transition-[width] duration-200 ease-in-out',
      props.collapsed ? 'w-20' : 'w-60',
      isDark
        ? 'border-white/10 bg-[#2B3543] text-white'
        : 'border-[#E2E6EC] bg-white text-[#2B3543]',
      props.disabled ? 'pointer-events-none select-none opacity-60' : '',
    ]"
  >
    <div
      :class="[
        'flex h-16 shrink-0 items-start border-b px-1',
        props.collapsed ? 'justify-center' : 'justify-between gap-2',
        isDark ? 'border-white/10' : 'border-[#E2E6EC]',
      ]"
    >
      <NuxtLink
        :to="resolvedHomeRoute"
        class="flex min-w-0 items-center gap-0 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
      >
        <img
          src="/images/logo-no-bg.png"
          alt="StayZen HOTEL Logo"
          :class="[
            'h-[60px] w-[60px] shrink-0 rounded-lg object-contain',
            isDark ? 'bg-[#00000000]' : 'bg-[#2B3543]',
          ]"
        />
        <div v-if="!props.collapsed" class="min-w-0 leading-tight">
          <span
            :class="[
              'block truncate font-serif text-sm font-bold tracking-tight',
              isDark ? 'text-white' : 'text-[#2B3543]',
            ]"
          >
            {{ resolvedTitle }}
          </span>
          <span
            :class="[
              'block truncate text-[11px]',
              isDark ? 'text-slate-300' : 'text-gray-500',
            ]"
          >
            {{ resolvedSubtitle }}
          </span>
        </div>
      </NuxtLink>

      <button
        v-if="props.collapsible && !props.collapsed"
        type="button"
        aria-label="Collapse sidebar"
        class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
        @click="toggleCollapse"
      >
        <Icon name="lucide:panel-left-close" class="h-4 w-4" aria-hidden="true" />
      </button>
    </div>

    <div class="flex-1 overflow-y-auto px-3 py-4">
      <NavigationNavMenu
        :sections="resolvedSections"
        orientation="vertical"
        :theme="props.theme"
        :collapsed="props.collapsed"
        :loading="props.loading"
        :disabled="props.disabled"
        @select="emit('select', $event)"
      />
    </div>

    <div
      v-if="$slots.footer || resolvedFooterItems.length > 0"
      :class="[
        'shrink-0 border-t px-3 py-3',
        isDark ? 'border-white/10' : 'border-[#E2E6EC]',
      ]"
    >
      <slot name="footer" :collapsed="props.collapsed">
        <NavigationNavMenu
          :items="resolvedFooterItems"
          orientation="vertical"
          :theme="props.theme"
          :collapsed="props.collapsed"
          :disabled="props.disabled"
          aria-label="Account navigation"
          @select="handleFooterSelect"
        />
      </slot>
    </div>
  </aside>
</template>