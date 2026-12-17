<script setup lang="ts">
import type { NavItem, NavSection } from '~/types/navigation'

export type NavMenuOrientation = 'vertical' | 'horizontal'
export type NavMenuTheme = 'light' | 'dark'

interface Props {
  sections?: NavSection[]
  items?: NavItem[]
  orientation?: NavMenuOrientation
  theme?: NavMenuTheme
  collapsed?: boolean
  showIcons?: boolean
  loading?: boolean
  disabled?: boolean
  ariaLabel?: string
}

const props = withDefaults(defineProps<Props>(), {
  sections: () => [],
  items: () => [],
  orientation: 'vertical',
  theme: 'light',
  collapsed: false,
  showIcons: undefined,
  loading: false,
  disabled: false,
  ariaLabel: 'Main navigation',
})

const emit = defineEmits<{
  select: [item: NavItem]
}>()

const route = useRoute()
const expandedKeys = ref<Record<string, boolean>>({})

const resolvedShowIcons = computed(() =>
  props.showIcons !== undefined ? props.showIcons : props.orientation === 'vertical',
)

const normalizedSections = computed<NavSection[]>(() => {
  if (props.sections.length > 0) return props.sections
  if (props.items.length > 0) return [{ key: 'default', items: props.items }]
  return []
})

const isItemActive = (item: NavItem): boolean => {
  if (item.children?.some((child) => isItemActive(child))) return true
  if (!item.to || item.external) return false

  const currentPath = route.path
  if (item.exact || item.to === '/') {
    return currentPath === item.to
  }
  return currentPath === item.to || currentPath.startsWith(`${item.to}/`)
}

watch(
  () => [route.path, normalizedSections.value] as const,
  () => {
    for (const section of normalizedSections.value) {
      for (const item of section.items) {
        if (item.children?.some((child) => isItemActive(child))) {
          expandedKeys.value[item.key] = true
        }
      }
    }
  },
  { immediate: true },
)

const isExpanded = (key: string): boolean => Boolean(expandedKeys.value[key])

const toggleGroup = (item: NavItem): void => {
  if (props.disabled || props.loading || item.disabled) return
  expandedKeys.value[item.key] = !expandedKeys.value[item.key]
}

const handleSelect = (item: NavItem, event?: MouseEvent): void => {
  if (props.disabled || props.loading || item.disabled) {
    event?.preventDefault()
    return
  }
  emit('select', item)
}

const getHorizontalClasses = (item: NavItem): string[] => {
  const active = isItemActive(item)
  const locked = Boolean(props.disabled || item.disabled)

  return [
    'relative inline-flex items-center gap-1.5 border-b-2 px-1 py-2 text-sm transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2B3543]/30',
    active
      ? 'border-[#C8A97E] font-semibold text-[#2B3543]'
      : 'border-transparent font-medium text-[#2B3543]/75 hover:text-[#2B3543]',
    locked ? 'pointer-events-none cursor-not-allowed opacity-50' : 'cursor-pointer',
  ]
}

const getVerticalClasses = (item: NavItem, isChild = false): string[] => {
  const active = isItemActive(item)
  const locked = Boolean(props.disabled || item.disabled)
  const isDark = props.theme === 'dark'

  return [
    'group relative flex items-center gap-3 rounded-lg text-[13px] font-medium transition-colors focus:outline-none focus-visible:ring-2',
    isDark ? 'focus-visible:ring-white/30' : 'focus-visible:ring-[#2B3543]/30',
    props.collapsed
      ? 'justify-center px-2.5 py-2.5'
      : isChild
        ? 'py-2 pl-10 pr-3'
        : 'px-3 py-2.5',
    active
      ? isDark
        ? 'bg-white/12 text-white'
        : 'bg-[#2B3543] text-white'
      : isDark
        ? 'text-slate-300 hover:bg-white/8 hover:text-white'
        : 'text-[#2B3543]/80 hover:bg-[#F8F7F4] hover:text-[#2B3543]',
    locked ? 'pointer-events-none cursor-not-allowed opacity-50' : 'cursor-pointer',
  ]
}

const getBadgeClasses = (item: NavItem): string => {
  switch (item.badgeVariant) {
    case 'gold':
      return 'bg-[#E5D3B3] text-[#2B3543]'
    case 'secondary':
      return 'bg-[#1C7A3B]/20 text-[#1C7A3B]'
    case 'danger':
      return 'bg-[#DC2626]/20 text-[#DC2626]'
    case 'primary':
      return 'bg-white/20 text-white'
    default:
      return props.theme === 'dark'
        ? 'bg-[#E5D3B3] text-[#2B3543]'
        : 'bg-[#E2E6EC] text-[#2B3543]'
  }
}
</script>

<template>
  <nav
    :aria-label="props.ariaLabel"
    :aria-busy="props.loading"
    :aria-disabled="props.disabled"
    :class="[
      props.disabled ? 'pointer-events-none select-none opacity-60' : '',
      props.orientation === 'horizontal' ? 'flex items-center' : 'flex flex-col',
    ]"
  >
    <template v-if="props.loading">
      <div v-if="props.orientation === 'horizontal'" class="flex items-center gap-5" role="status">
        <span v-for="n in 4" :key="n" class="h-4 w-16 animate-pulse rounded bg-[#E2E6EC]" />
      </div>
      <div v-else class="space-y-2" role="status">
        <div
          v-for="n in 6"
          :key="n"
          :class="[
            'h-9 animate-pulse rounded-lg',
            props.collapsed ? 'mx-auto w-10' : 'w-full',
            props.theme === 'dark' ? 'bg-white/10' : 'bg-[#E2E6EC]',
          ]"
        />
      </div>
    </template>

    <ul v-else-if="props.orientation === 'horizontal'" class="flex items-center gap-6">
      <li v-for="item in normalizedSections.flatMap((s) => s.items)" :key="item.key">
        <NuxtLink
          v-if="item.to && !item.disabled && !props.disabled"
          :to="item.to"
          :target="item.external ? '_blank' : undefined"
          :rel="item.external ? 'noopener noreferrer' : undefined"
          :aria-current="isItemActive(item) ? 'page' : undefined"
          :class="getHorizontalClasses(item)"
          @click="handleSelect(item, $event)"
        >
          <Icon
            v-if="resolvedShowIcons && item.icon"
            :name="item.icon"
            class="h-4 w-4 shrink-0"
            aria-hidden="true"
          />
          <span>{{ item.label }}</span>
        </NuxtLink>
        <button
          v-else
          type="button"
          :disabled="props.disabled || item.disabled"
          :class="getHorizontalClasses(item)"
          @click="handleSelect(item, $event)"
        >
          <span>{{ item.label }}</span>
        </button>
      </li>
    </ul>

    <div v-else class="flex flex-col">
      <div
        v-for="(section, sectionIndex) in normalizedSections"
        :key="section.key"
        :class="[
          sectionIndex > 0
            ? props.theme === 'dark'
              ? 'mt-3 border-t border-white/10 pt-3'
              : 'mt-3 border-t border-[#E2E6EC] pt-3'
            : '',
        ]"
      >
        <p
          v-if="section.title && !props.collapsed"
          :class="[
            'mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider',
            props.theme === 'dark' ? 'text-slate-400' : 'text-gray-400',
          ]"
        >
          {{ section.title }}
        </p>

        <ul class="space-y-1">
          <li v-for="item in section.items" :key="item.key">
            <template v-if="item.children?.length && !props.collapsed">
              <button
                type="button"
                :disabled="props.disabled || item.disabled"
                :aria-expanded="isExpanded(item.key)"
                :class="['w-full justify-between', ...getVerticalClasses(item)]"
                @click="toggleGroup(item)"
              >
                <span class="flex min-w-0 items-center gap-3">
                  <Icon
                    v-if="resolvedShowIcons && item.icon"
                    :name="item.icon"
                    class="h-4 w-4 shrink-0 opacity-85"
                    aria-hidden="true"
                  />
                  <span class="truncate">{{ item.label }}</span>
                </span>
                <Icon
                  name="lucide:chevron-down"
                  :class="['h-4 w-4 shrink-0 transition-transform', isExpanded(item.key) ? 'rotate-180' : '']"
                  aria-hidden="true"
                />
              </button>

              <ul v-if="isExpanded(item.key)" class="mt-1 space-y-1">
                <li v-for="child in item.children" :key="child.key">
                  <NuxtLink
                    v-if="child.to && !child.disabled && !props.disabled"
                    :to="child.to"
                    :aria-current="isItemActive(child) ? 'page' : undefined"
                    :class="getVerticalClasses(child, true)"
                    @click="handleSelect(child, $event)"
                  >
                    <span class="flex-1 truncate">{{ child.label }}</span>
                  </NuxtLink>
                </li>
              </ul>
            </template>

            <NuxtLink
              v-else-if="item.to && !item.disabled && !props.disabled"
              :to="item.to"
              :target="item.external ? '_blank' : undefined"
              :rel="item.external ? 'noopener noreferrer' : undefined"
              :title="props.collapsed ? item.label : undefined"
              :aria-label="props.collapsed ? item.label : undefined"
              :aria-current="isItemActive(item) ? 'page' : undefined"
              :class="getVerticalClasses(item)"
              @click="handleSelect(item, $event)"
            >
              <Icon
                v-if="resolvedShowIcons && item.icon"
                :name="item.icon"
                class="h-4 w-4 shrink-0 opacity-85"
                aria-hidden="true"
              />
              <span v-if="!props.collapsed" class="flex-1 truncate">
                {{ item.label }}
              </span>
              <span
                v-if="!props.collapsed && item.badge !== undefined"
                :class="[
                  'inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold leading-none',
                  getBadgeClasses(item),
                ]"
              >
                {{ item.badge }}
              </span>
            </NuxtLink>

            <button
              v-else
              type="button"
              :disabled="props.disabled || item.disabled"
              :title="props.collapsed ? item.label : undefined"
              :aria-label="props.collapsed ? item.label : undefined"
              :class="['w-full text-left', ...getVerticalClasses(item)]"
              @click="handleSelect(item, $event)"
            >
              <Icon
                v-if="resolvedShowIcons && item.icon"
                :name="item.icon"
                class="h-4 w-4 shrink-0 opacity-85"
                aria-hidden="true"
              />
              <span v-if="!props.collapsed" class="flex-1 truncate">
                {{ item.label }}
              </span>
            </button>
          </li>
        </ul>
      </div>
    </div>
  </nav>
</template>