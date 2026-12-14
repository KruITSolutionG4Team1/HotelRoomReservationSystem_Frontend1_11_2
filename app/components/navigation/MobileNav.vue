<script setup lang="ts">
import type {
  NavItem,
  NavSection,
  NavigationRole,
  UserMenuItem,
  UserNavProfile,
} from '~/types/navigation'
import { getRoleNavigation } from '~/utils/navigation'

export type MobileNavSide = 'left' | 'right'
export type MobileNavTheme = 'light' | 'dark'

interface Props {
  open: boolean
  role?: NavigationRole
  sections?: NavSection[]
  user?: UserNavProfile | null
  userMenu?: UserMenuItem[]
  brandTitle?: string
  brandSubtitle?: string
  homeRoute?: string
  logoSrc?: string
  side?: MobileNavSide
  theme?: MobileNavTheme
  closeOnRouteChange?: boolean
  loading?: boolean
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  role: 'public',
  sections: undefined,
  user: null,
  userMenu: undefined,
  brandTitle: undefined,
  brandSubtitle: undefined,
  homeRoute: undefined,
  logoSrc: '/images/logo-no-bg.png',
  side: 'left',
  theme: 'light',
  closeOnRouteChange: true,
  loading: false,
  disabled: false,
})

const emit = defineEmits<{
  'update:open': [value: boolean]
  select: [item: NavItem]
  'user-select': [item: UserMenuItem]
  logout: []
}>()

const route = useRoute()
const roleConfig = computed(() => getRoleNavigation(props.role))
const resolvedSections = computed(() => props.sections ?? roleConfig.value.sections)
const resolvedUserMenu = computed(() => props.userMenu ?? roleConfig.value.userMenu)
const resolvedTitle = computed(() => props.brandTitle ?? roleConfig.value.portalTitle)
const resolvedSubtitle = computed(() => props.brandSubtitle ?? roleConfig.value.portalSubtitle)
const resolvedHomeRoute = computed(() => props.homeRoute ?? roleConfig.value.homeRoute)
const isDark = computed(() => props.theme === 'dark')

const closeDrawer = (): void => {
  emit('update:open', false)
}

const handleNavSelect = (item: NavItem): void => {
  emit('select', item)
  if (!item.children?.length) {
    closeDrawer()
  }
}

const handleUserAction = (item: UserMenuItem): void => {
  if (props.disabled || props.loading || item.disabled) return
  emit('user-select', item)
  if (item.key === 'logout') {
    emit('logout')
  }
  closeDrawer()
}

const handleKeydown = (event: KeyboardEvent): void => {
  if (event.key === 'Escape' && props.open) {
    closeDrawer()
  }
}

watch(
  () => route.fullPath,
  () => {
    if (props.open && props.closeOnRouteChange) {
      closeDrawer()
    }
  },
)

watch(
  () => props.open,
  (isOpen) => {
    if (import.meta.client) {
      document.body.style.overflow = isOpen ? 'hidden' : ''
    }
  },
)

onMounted(() => {
  document.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', handleKeydown)
  if (import.meta.client) {
    document.body.style.overflow = ''
  }
})
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="props.open"
        class="fixed inset-0 z-50 lg:hidden"
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
      >
        <div
          class="fixed inset-0 bg-[#2B3543]/50 backdrop-blur-xs"
          aria-hidden="true"
          @click="closeDrawer"
        />

        <div
          :class="[
            'fixed inset-y-0 z-10 flex w-72 max-w-[85vw] flex-col shadow-xl',
            props.side === 'right' ? 'right-0' : 'left-0',
            isDark ? 'bg-[#2B3543] text-white' : 'bg-white text-[#2B3543]',
            props.disabled ? 'pointer-events-none select-none opacity-60' : '',
          ]"
        >
          <div
            :class="[
              'flex h-16 shrink-0 items-center justify-between gap-2 border-b px-4',
              isDark ? 'border-white/10' : 'border-[#E2E6EC]',
            ]"
          >
            <NuxtLink :to="resolvedHomeRoute" class="flex min-w-0 items-center gap-3" @click="closeDrawer">
              <img
                :src="props.logoSrc"
                alt="StayZen HOTEL Logo"
                :class="[
                  'h-8 w-8 shrink-0 rounded-lg object-contain p-1',
                  isDark ? 'bg-[#E5D3B3]' : 'bg-[#2B3543]',
                ]"
              />
              <div class="min-w-0 leading-tight">
                <span :class="['block truncate font-serif text-sm font-bold', isDark ? 'text-white' : 'text-[#2B3543]']">
                  {{ resolvedTitle }}
                </span>
                <span :class="['block truncate text-[11px]', isDark ? 'text-slate-300' : 'text-gray-500']">
                  {{ resolvedSubtitle }}
                </span>
              </div>
            </NuxtLink>

            <button
              type="button"
              aria-label="Close navigation menu"
              :class="[
                'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors focus:outline-none focus-visible:ring-2',
                isDark
                  ? 'text-slate-300 hover:bg-white/10 hover:text-white focus-visible:ring-white/40'
                  : 'text-gray-500 hover:bg-[#F8F7F4] hover:text-[#2B3543] focus-visible:ring-[#2B3543]/30',
              ]"
              @click="closeDrawer"
            >
              <Icon name="lucide:x" class="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div
            v-if="props.user"
            :class="[
              'shrink-0 border-b px-4 py-3',
              isDark ? 'border-white/10 bg-white/5' : 'border-[#E2E6EC] bg-[#F8F7F4]',
            ]"
          >
            <p class="truncate text-sm font-semibold">{{ props.user.name }}</p>
            <p
              v-if="props.user.email || props.user.roleLabel"
              :class="['truncate text-xs', isDark ? 'text-slate-300' : 'text-gray-500']"
            >
              {{ props.user.roleLabel || props.user.email }}
            </p>
          </div>

          <div class="flex-1 overflow-y-auto px-3 py-4">
            <NavigationNavMenu
              :sections="resolvedSections"
              orientation="vertical"
              :theme="props.theme"
              :loading="props.loading"
              :disabled="props.disabled"
              @select="handleNavSelect"
            />
          </div>

          <div
            v-if="$slots.footer || resolvedUserMenu.length > 0"
            :class="[
              'shrink-0 border-t px-3 py-3',
              isDark ? 'border-white/10' : 'border-[#E2E6EC]',
            ]"
          >
            <slot name="footer" :close="closeDrawer">
              <div class="space-y-1">
                <template v-for="item in resolvedUserMenu" :key="item.key">
                  <NuxtLink
                    v-if="item.to && !item.disabled"
                    :to="item.to"
                    :class="[
                      'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                      item.danger
                        ? 'text-[#DC2626] hover:bg-[#DC2626]/10'
                        : isDark
                          ? 'text-slate-200 hover:bg-white/10 hover:text-white'
                          : 'text-[#2B3543] hover:bg-[#F8F7F4]',
                    ]"
                    @click="handleUserAction(item)"
                  >
                    <Icon v-if="item.icon" :name="item.icon" class="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span class="truncate">{{ item.label }}</span>
                  </NuxtLink>

                  <button
                    v-else
                    type="button"
                    :disabled="item.disabled || props.disabled || props.loading"
                    :class="[
                      'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors',
                      item.danger
                        ? 'text-[#DC2626] hover:bg-[#DC2626]/10'
                        : isDark
                          ? 'text-slate-200 hover:bg-white/10 hover:text-white'
                          : 'text-[#2B3543] hover:bg-[#F8F7F4]',
                    ]"
                    @click="handleUserAction(item)"
                  >
                    <Icon v-if="item.icon" :name="item.icon" class="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span class="truncate">{{ item.label }}</span>
                  </button>
                </template>
              </div>
            </slot>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>