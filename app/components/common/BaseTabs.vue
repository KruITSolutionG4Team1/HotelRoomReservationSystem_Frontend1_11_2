<script setup lang="ts">
export type TabsVariant = 'underline' | 'pills' | 'bordered'
export type TabsSize = 'sm' | 'md' | 'lg'

export interface TabItem {
  key: string
  label: string
  icon?: string
  badge?: string | number
  disabled?: boolean
}

interface Props {
  tabs: TabItem[]
  variant?: TabsVariant
  size?: TabsSize
  fullWidth?: boolean
  lazy?: boolean
  disabled?: boolean
  loading?: boolean
  ariaLabel?: string
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'underline',
  size: 'md',
  fullWidth: false,
  lazy: false,
  disabled: false,
  loading: false,
  ariaLabel: 'Content tabs',
})

const model = defineModel<string>({ default: '' })

const emit = defineEmits<{
  change: [key: string, tab: TabItem]
}>()

const slots = useSlots()
const baseId = useId()
const tabButtonRefs = ref<Record<string, HTMLButtonElement | null>>({})

const isLocked = computed(() => props.disabled || props.loading)

const firstEnabledTab = computed<TabItem | undefined>(() =>
  props.tabs.find((tab) => !tab.disabled) ?? props.tabs[0],
)

const activeKey = computed<string>(() => {
  if (model.value && props.tabs.some((tab) => tab.key === model.value)) {
    return model.value
  }
  return firstEnabledTab.value?.key ?? ''
})

const activeTab = computed<TabItem | undefined>(() =>
  props.tabs.find((tab) => tab.key === activeKey.value),
)

const hasPanelContent = computed<boolean>(() =>
  Boolean(
    slots.default ||
      props.tabs.some((tab) => Boolean(slots[`panel-${tab.key}`])),
  ),
)

const setTabRef = (key: string, el: Element | ComponentPublicInstance | null): void => {
  tabButtonRefs.value[key] = el instanceof HTMLButtonElement ? el : null
}

const getTabId = (key: string): string => `${baseId}-tab-${key}`
const getPanelId = (key: string): string => `${baseId}-panel-${key}`

const isTabDisabled = (tab: TabItem): boolean =>
  Boolean(isLocked.value || tab.disabled)

const selectTab = (tab: TabItem, focusTab = false): void => {
  if (isTabDisabled(tab)) return
  if (tab.key !== activeKey.value) {
    model.value = tab.key
    emit('change', tab.key, tab)
  }
  if (focusTab) {
    nextTick(() => tabButtonRefs.value[tab.key]?.focus())
  }
}

const handleKeydown = (event: KeyboardEvent, currentIndex: number): void => {
  if (isLocked.value) return

  const enabledTabs = props.tabs
    .map((tab, index) => ({ tab, index }))
    .filter(({ tab }) => !tab.disabled)

  if (!enabledTabs.length) return

  const currentEnabledPos = enabledTabs.findIndex((item) => item.index === currentIndex)
  if (currentEnabledPos === -1) return

  let targetEntry: { tab: TabItem; index: number } | undefined

  if (event.key === 'ArrowRight') {
    event.preventDefault()
    targetEntry = enabledTabs[(currentEnabledPos + 1) % enabledTabs.length]
  } else if (event.key === 'ArrowLeft') {
    event.preventDefault()
    targetEntry =
      enabledTabs[(currentEnabledPos - 1 + enabledTabs.length) % enabledTabs.length]
  } else if (event.key === 'Home') {
    event.preventDefault()
    targetEntry = enabledTabs[0]
  } else if (event.key === 'End') {
    event.preventDefault()
    targetEntry = enabledTabs[enabledTabs.length - 1]
  }

  if (targetEntry) {
    selectTab(targetEntry.tab, true)
  }
}

const sizeClasses: Record<TabsSize, string> = {
  sm: 'gap-1.5 px-2.5 py-1.5 text-xs',
  md: 'gap-2 px-3.5 py-2.5 text-xs sm:text-sm',
  lg: 'gap-2 px-4 py-3 text-sm sm:text-base',
}

const iconSizeClasses: Record<TabsSize, string> = {
  sm: 'h-3.5 w-3.5',
  md: 'h-4 w-4',
  lg: 'h-4.5 w-4.5',
}

const tablistClasses = computed<string[]>(() => {
  const base = [
    'flex max-w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
    props.fullWidth ? 'w-full' : 'w-full sm:w-auto',
    props.disabled ? 'opacity-60' : '',
  ]

  if (props.variant === 'underline') {
    return [...base, 'border-b border-[#E2E6EC] gap-1 sm:gap-2']
  }

  if (props.variant === 'pills') {
    return [...base, 'inline-flex rounded-xl bg-[#F8F7F4] p-1 border border-[#E2E6EC] gap-1']
  }

  // bordered
  return [...base, 'inline-flex rounded-xl border border-[#E2E6EC] bg-white p-1 gap-1 shadow-xs']
})

const getTabClasses = (tab: TabItem): string[] => {
  const active = tab.key === activeKey.value
  const disabled = isTabDisabled(tab)

  const common = [
    'relative inline-flex shrink-0 items-center justify-center whitespace-nowrap font-medium transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2B3543]/30',
    sizeClasses[props.size],
    props.fullWidth ? 'flex-1' : '',
    disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
  ]

  if (props.variant === 'underline') {
    return [
      ...common,
      '-mb-px border-b-2 rounded-t-lg',
      active
        ? 'border-[#2B3543] text-[#2B3543]'
        : 'border-transparent text-gray-500 hover:border-[#E2E6EC] hover:text-[#2B3543]',
    ]
  }

  if (props.variant === 'pills') {
    return [
      ...common,
      'rounded-lg',
      active
        ? 'bg-[#2B3543] text-white shadow-xs'
        : 'text-gray-600 hover:bg-white/80 hover:text-[#2B3543]',
    ]
  }

  // bordered
  return [
    ...common,
    'rounded-lg',
    active
      ? 'bg-[#F8F7F4] text-[#2B3543] ring-1 ring-inset ring-[#E2E6EC]'
      : 'text-gray-500 hover:bg-gray-50 hover:text-[#2B3543]',
  ]
}
</script>

<template>
  <div
    :aria-busy="props.loading"
    :aria-disabled="props.disabled"
    class="w-full"
  >
    <!-- Tab Navigation List -->
    <div
      role="tablist"
      :aria-label="props.ariaLabel"
      aria-orientation="horizontal"
      :class="tablistClasses"
    >
      <button
        v-for="(tab, index) in props.tabs"
        :id="getTabId(tab.key)"
        :key="tab.key"
        :ref="(el) => setTabRef(tab.key, el)"
        type="button"
        role="tab"
        :aria-selected="tab.key === activeKey"
        :aria-controls="getPanelId(tab.key)"
        :aria-disabled="isTabDisabled(tab)"
        :disabled="isTabDisabled(tab)"
        :tabindex="tab.key === activeKey && !isTabDisabled(tab) ? 0 : -1"
        :class="getTabClasses(tab)"
        @click="selectTab(tab)"
        @keydown="handleKeydown($event, index)"
      >
        <slot
          name="tab"
          :tab="tab"
          :is-active="tab.key === activeKey"
          :disabled="isTabDisabled(tab)"
        >
          <span
            v-if="props.loading && tab.key === activeKey"
            :class="[
              'shrink-0 animate-spin rounded-full border-[1.5px] border-current border-t-transparent',
              iconSizeClasses[props.size],
            ]"
            aria-hidden="true"
          />
          <Icon
            v-else-if="tab.icon"
            :name="tab.icon"
            :class="['shrink-0', iconSizeClasses[props.size]]"
            aria-hidden="true"
          />

          <span>{{ tab.label }}</span>

          <span
            v-if="tab.badge !== undefined && tab.badge !== ''"
            :class="[
              'inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-semibold leading-none',
              tab.key === activeKey && props.variant === 'pills'
                ? 'bg-white/20 text-white'
                : tab.key === activeKey
                  ? 'bg-[#2B3543]/10 text-[#2B3543]'
                  : 'bg-gray-200/80 text-gray-600',
            ]"
          >
            {{ tab.badge }}
          </span>
        </slot>
      </button>
    </div>

    <!-- Tab Panel Area -->
    <div v-if="hasPanelContent || props.loading" class="mt-4">
      <!-- Loading State -->
      <div
        v-if="props.loading"
        role="tabpanel"
        :aria-labelledby="activeKey ? getTabId(activeKey) : undefined"
      >
        <slot name="loading">
          <CommonLoadingSkeleton variant="text" :lines="4" />
        </slot>
      </div>

      <!-- Named Per-Tab Panels (`#panel-{key}`) -->
      <template v-else-if="props.tabs.some((tab) => Boolean($slots[`panel-${tab.key}`]))">
        <template v-for="tab in props.tabs" :key="tab.key">
          <div
            v-if="!props.lazy || tab.key === activeKey"
            v-show="tab.key === activeKey"
            :id="getPanelId(tab.key)"
            role="tabpanel"
            :aria-labelledby="getTabId(tab.key)"
            tabindex="0"
            class="focus:outline-none"
          >
            <slot :name="`panel-${tab.key}`" :tab="tab" :is-active="tab.key === activeKey" />
          </div>
        </template>
      </template>

      <!-- Single Dynamic Default Panel Slot -->
      <div
        v-else-if="$slots.default"
        :id="activeKey ? getPanelId(activeKey) : undefined"
        role="tabpanel"
        :aria-labelledby="activeKey ? getTabId(activeKey) : undefined"
        tabindex="0"
        class="focus:outline-none"
      >
        <slot :active-tab="activeKey" :tab="activeTab" />
      </div>
    </div>
  </div>
</template>
