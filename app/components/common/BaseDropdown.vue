<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

export type DropdownAlign = 'left' | 'right'
export type DropdownPlacement = 'bottom' | 'top'
export type DropdownWidth = 'auto' | 'sm' | 'md' | 'lg' | 'full'
export type DropdownItemVariant = 'default' | 'danger'

export interface DropdownItem {
  key: string
  label?: string
  description?: string
  icon?: string
  badge?: string
  to?: RouteLocationRaw
  variant?: DropdownItemVariant
  disabled?: boolean
  divider?: boolean
}

interface Props {
  items?: DropdownItem[]
  label?: string
  align?: DropdownAlign
  placement?: DropdownPlacement
  width?: DropdownWidth
  closeOnSelect?: boolean
  disabled?: boolean
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  items: () => [],
  label: 'Options',
  align: 'left',
  placement: 'bottom',
  width: 'md',
  closeOnSelect: true,
  disabled: false,
  loading: false,
})

const isOpen = defineModel<boolean>({ default: false })

const emit = defineEmits<{
  select: [item: DropdownItem]
  open: []
  close: []
}>()

const menuId = useId()
const wrapperRef = ref<HTMLElement | null>(null)
const triggerRef = ref<HTMLElement | null>(null)
const menuRef = ref<HTMLElement | null>(null)

const isTriggerLocked = computed(() => props.disabled || (props.loading && !isOpen.value))

const alignClasses: Record<DropdownAlign, string> = {
  left: 'left-0 origin-top-left',
  right: 'right-0 origin-top-right',
}

const placementClasses: Record<DropdownPlacement, string> = {
  bottom: 'top-full mt-2',
  top: 'bottom-full mb-2',
}

const widthClasses: Record<DropdownWidth, string> = {
  auto: 'w-max min-w-40',
  sm: 'w-44',
  md: 'w-56',
  lg: 'w-72',
  full: 'w-full min-w-44',
}

const focusFirstTriggerChild = (): void => {
  const focusable = triggerRef.value?.querySelector<HTMLElement>(
    'button, [href], [tabindex]:not([tabindex="-1"])',
  )
  focusable?.focus()
}

const getMenuItems = (): HTMLElement[] => {
  if (!menuRef.value) return []
  return Array.from(
    menuRef.value.querySelectorAll<HTMLElement>(
      '[role="menuitem"]:not([disabled]):not([aria-disabled="true"])',
    ),
  )
}

const openMenu = (): void => {
  if (isTriggerLocked.value || isOpen.value) return
  isOpen.value = true
}

const closeMenu = (restoreFocus = false): void => {
  if (!isOpen.value) return
  isOpen.value = false
  if (restoreFocus) {
    nextTick(() => focusFirstTriggerChild())
  }
}

const toggleMenu = (): void => {
  if (isOpen.value) {
    closeMenu()
  } else {
    openMenu()
  }
}

const handleSelect = (item: DropdownItem): void => {
  if (props.disabled || props.loading || item.disabled || item.divider) return
  emit('select', item)
  if (props.closeOnSelect) {
    closeMenu(false)
  }
}

const handleTriggerKeydown = (event: KeyboardEvent): void => {
  if (isTriggerLocked.value) return

  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    if (!isOpen.value) {
      openMenu()
    }
    nextTick(() => {
      const items = getMenuItems()
      if (!items.length) return
      const target = event.key === 'ArrowDown' ? items[0] : items[items.length - 1]
      target?.focus()
    })
  }
}

const handleMenuKeydown = (event: KeyboardEvent): void => {
  if (!isOpen.value) return

  if (event.key === 'Escape') {
    event.preventDefault()
    closeMenu(true)
    return
  }

  if (event.key === 'Tab') {
    closeMenu(false)
    return
  }

  const items = getMenuItems()
  if (!items.length) return

  const currentIndex = items.indexOf(document.activeElement as HTMLElement)

  if (event.key === 'ArrowDown') {
    event.preventDefault()
    const nextIndex = currentIndex < items.length - 1 ? currentIndex + 1 : 0
    items[nextIndex]?.focus()
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    const prevIndex = currentIndex > 0 ? currentIndex - 1 : items.length - 1
    items[prevIndex]?.focus()
  } else if (event.key === 'Home') {
    event.preventDefault()
    items[0]?.focus()
  } else if (event.key === 'End') {
    event.preventDefault()
    items[items.length - 1]?.focus()
  }
}

const handleDocumentClick = (event: MouseEvent): void => {
  if (!isOpen.value) return
  const target = event.target as Node | null
  if (wrapperRef.value && target && !wrapperRef.value.contains(target)) {
    closeMenu(false)
  }
}

watch(
  () => props.disabled,
  (isDisabled) => {
    if (isDisabled) closeMenu(false)
  },
)

watch(isOpen, (open) => {
  if (open) {
    emit('open')
  } else {
    emit('close')
  }

  if (!import.meta.client) return
  if (open) {
    document.addEventListener('click', handleDocumentClick)
  } else {
    document.removeEventListener('click', handleDocumentClick)
  }
})

onUnmounted(() => {
  if (import.meta.client) {
    document.removeEventListener('click', handleDocumentClick)
  }
})

const getItemClasses = (item: DropdownItem): string[] => [
  'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors focus:outline-none',
  item.disabled || props.loading
    ? 'cursor-not-allowed opacity-50'
    : item.variant === 'danger'
      ? 'cursor-pointer text-[#DC2626] hover:bg-[#DC2626]/8 focus:bg-[#DC2626]/8'
      : 'cursor-pointer text-[#2B3543] hover:bg-[#F8F7F4] focus:bg-[#F8F7F4]',
]
</script>

<template>
  <div
    ref="wrapperRef"
    :class="['relative inline-block max-w-full', props.width === 'full' ? 'w-full' : '']"
  >
    <!-- Trigger -->
    <div
      ref="triggerRef"
      class="inline-flex w-full"
      @keydown="handleTriggerKeydown"
    >
      <slot
        name="trigger"
        :is-open="isOpen"
        :toggle="toggleMenu"
        :open="openMenu"
        :close="closeMenu"
        :disabled="props.disabled"
        :loading="props.loading"
      >
        <CommonBaseButton
          variant="outline"
          size="md"
          :disabled="props.disabled"
          :loading="props.loading"
          :aria-expanded="isOpen"
          :aria-controls="menuId"
          aria-haspopup="menu"
          :class="props.width === 'full' ? 'w-full justify-between' : ''"
          @click="toggleMenu"
        >
          <span>{{ props.label }}</span>
          <Icon
            name="material-symbols:keyboard-arrow-down-rounded"
            :class="[
              'h-4 w-4 transition-transform duration-150',
              isOpen ? 'rotate-180' : '',
            ]"
            aria-hidden="true"
          />
        </CommonBaseButton>
      </slot>
    </div>

    <!-- Dropdown Menu Panel -->
    <Transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="opacity-0 scale-95"
      enter-to-class="opacity-100 scale-100"
      leave-active-class="transition duration-100 ease-in"
      leave-from-class="opacity-100 scale-100"
      leave-to-class="opacity-0 scale-95"
    >
      <div
        v-if="isOpen && !props.disabled"
        :id="menuId"
        ref="menuRef"
        role="menu"
        :aria-busy="props.loading"
        :class="[
          'absolute z-50 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-[#E2E6EC] bg-white shadow-lg focus:outline-none',
          alignClasses[props.align],
          placementClasses[props.placement],
          widthClasses[props.width],
        ]"
        @keydown="handleMenuKeydown"
      >
        <!-- Optional Header Slot (e.g., User Profile Summary) -->
        <div
          v-if="$slots.header"
          class="border-b border-[#E2E6EC] bg-[#F8F7F4]/60 px-3.5 py-2.5"
        >
          <slot name="header" :close="closeMenu" />
        </div>

        <!-- Loading Panel State (if loading while menu is open) -->
        <div v-if="props.loading" class="p-3">
          <CommonLoadingSkeleton variant="text" :lines="3" />
        </div>

        <!-- Menu Body -->
        <div v-else class="max-h-72 overflow-y-auto p-1.5">
          <slot :close="closeMenu">
            <template v-for="item in props.items" :key="item.key">
              <CommonBaseDivider
                v-if="item.divider"
                spacing="none"
                class="my-1.5"
              />

              <!-- Navigation Link Item -->
              <NuxtLink
                v-else-if="item.to && !item.disabled"
                :to="item.to"
                role="menuitem"
                :class="getItemClasses(item)"
                @click="handleSelect(item)"
              >
                <slot name="item" :item="item" :close="closeMenu">
                  <Icon
                    v-if="item.icon"
                    :name="item.icon"
                    :class="[
                      'h-4 w-4 shrink-0',
                      item.variant === 'danger' ? 'text-[#DC2626]' : 'text-gray-400',
                    ]"
                    aria-hidden="true"
                  />
                  <span class="min-w-0 flex-1">
                    <span class="block truncate font-medium">{{ item.label }}</span>
                    <span
                      v-if="item.description"
                      class="block truncate text-xs text-gray-500"
                    >
                      {{ item.description }}
                    </span>
                  </span>
                  <span
                    v-if="item.badge"
                    class="shrink-0 rounded-full bg-[#F8F7F4] px-2 py-0.5 text-[11px] font-medium text-[#2B3543]"
                  >
                    {{ item.badge }}
                  </span>
                </slot>
              </NuxtLink>

              <!-- Action Button Item -->
              <button
                v-else
                type="button"
                role="menuitem"
                :disabled="item.disabled"
                :aria-disabled="item.disabled"
                :class="getItemClasses(item)"
                @click="handleSelect(item)"
              >
                <slot name="item" :item="item" :close="closeMenu">
                  <Icon
                    v-if="item.icon"
                    :name="item.icon"
                    :class="[
                      'h-4 w-4 shrink-0',
                      item.variant === 'danger' ? 'text-[#DC2626]' : 'text-gray-400',
                    ]"
                    aria-hidden="true"
                  />
                  <span class="min-w-0 flex-1">
                    <span class="block truncate font-medium">{{ item.label }}</span>
                    <span
                      v-if="item.description"
                      class="block truncate text-xs text-gray-500"
                    >
                      {{ item.description }}
                    </span>
                  </span>
                  <span
                    v-if="item.badge"
                    class="shrink-0 rounded-full bg-[#F8F7F4] px-2 py-0.5 text-[11px] font-medium text-[#2B3543]"
                  >
                    {{ item.badge }}
                  </span>
                </slot>
              </button>
            </template>
          </slot>
        </div>

        <!-- Optional Footer Slot -->
        <div
          v-if="$slots.footer"
          class="border-t border-[#E2E6EC] bg-[#F8F7F4]/60 p-1.5"
        >
          <slot name="footer" :close="closeMenu" />
        </div>
      </div>
    </Transition>
  </div>
</template>