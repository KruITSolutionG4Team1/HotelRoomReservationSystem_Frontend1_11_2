<script setup lang="ts">
export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right'
export type TooltipVariant = 'dark' | 'light'
export type TooltipTrigger = 'hover' | 'click'

interface Props {
  content?: string
  placement?: TooltipPlacement
  variant?: TooltipVariant
  trigger?: TooltipTrigger
  delay?: number
  arrow?: boolean
  loadingText?: string
  disabled?: boolean
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  placement: 'top',
  variant: 'dark',
  trigger: 'hover',
  delay: 150,
  arrow: true,
  loadingText: 'Loading...',
  disabled: false,
  loading: false,
})

const emit = defineEmits<{
  show: []
  hide: []
}>()

const slots = useSlots()
const tooltipId = useId()
const wrapperRef = ref<HTMLElement | null>(null)
const isVisible = ref(false)

let openTimer: ReturnType<typeof setTimeout> | null = null

const hasContent = computed(() =>
  Boolean(props.loading || props.content || slots.content),
)
const canShow = computed(() => !props.disabled && hasContent.value)

const clearOpenTimer = (): void => {
  if (openTimer) {
    clearTimeout(openTimer)
    openTimer = null
  }
}

const openTooltip = (immediate = false): void => {
  if (!canShow.value) return
  clearOpenTimer()

  if (immediate || props.delay <= 0) {
    if (!isVisible.value) {
      isVisible.value = true
      emit('show')
    }
    return
  }

  openTimer = setTimeout(() => {
    if (canShow.value && !isVisible.value) {
      isVisible.value = true
      emit('show')
    }
  }, props.delay)
}

const closeTooltip = (): void => {
  clearOpenTimer()
  if (isVisible.value) {
    isVisible.value = false
    emit('hide')
  }
}

const toggleTooltip = (): void => {
  if (!canShow.value) return
  if (isVisible.value) {
    closeTooltip()
  } else {
    openTooltip(true)
  }
}

const handleMouseEnter = (): void => {
  if (props.trigger === 'hover') openTooltip()
}

const handleMouseLeave = (): void => {
  if (props.trigger === 'hover') closeTooltip()
}

const handleFocusIn = (): void => {
  if (props.trigger === 'hover') openTooltip(true)
}

const handleFocusOut = (event: FocusEvent): void => {
  if (props.trigger !== 'hover') return
  const nextTarget = event.relatedTarget as Node | null
  if (wrapperRef.value && nextTarget && wrapperRef.value.contains(nextTarget)) return
  closeTooltip()
}

const handleClick = (): void => {
  if (props.trigger === 'click') toggleTooltip()
}

const handleDocumentClick = (event: MouseEvent): void => {
  if (props.trigger !== 'click' || !isVisible.value) return
  const target = event.target as Node | null
  if (wrapperRef.value && target && !wrapperRef.value.contains(target)) {
    closeTooltip()
  }
}

const handleKeydown = (event: KeyboardEvent): void => {
  if (event.key === 'Escape' && isVisible.value) {
    closeTooltip()
  }
}

watch(
  () => props.disabled,
  (isDisabled) => {
    if (isDisabled) closeTooltip()
  },
)

watch(isVisible, (visible) => {
  if (!import.meta.client) return
  if (visible) {
    document.addEventListener('keydown', handleKeydown)
    if (props.trigger === 'click') {
      document.addEventListener('click', handleDocumentClick)
    }
  } else {
    document.removeEventListener('keydown', handleKeydown)
    document.removeEventListener('click', handleDocumentClick)
  }
})

onUnmounted(() => {
  clearOpenTimer()
  if (import.meta.client) {
    document.removeEventListener('keydown', handleKeydown)
    document.removeEventListener('click', handleDocumentClick)
  }
})

const placementClasses: Record<TooltipPlacement, string> = {
  top: 'bottom-full left-1/2 mb-2 -translate-x-1/2',
  bottom: 'top-full left-1/2 mt-2 -translate-x-1/2',
  left: 'right-full top-1/2 mr-2 -translate-y-1/2',
  right: 'left-full top-1/2 ml-2 -translate-y-1/2',
}

const variantClasses: Record<TooltipVariant, string> = {
  dark: 'bg-[#2B3543] text-white shadow-md',
  light: 'border border-[#E2E6EC] bg-white text-[#2B3543] shadow-lg',
}

const arrowPositionClasses: Record<TooltipPlacement, string> = {
  top: 'top-full left-1/2 -mt-1 -translate-x-1/2',
  bottom: 'bottom-full left-1/2 -mb-1 -translate-x-1/2',
  left: 'left-full top-1/2 -ml-1 -translate-y-1/2',
  right: 'right-full top-1/2 -mr-1 -translate-y-1/2',
}

const arrowVariantClasses = computed(() => {
  if (props.variant === 'dark') {
    return 'bg-[#2B3543]'
  }

  const lightBorders: Record<TooltipPlacement, string> = {
    top: 'border-r border-b border-[#E2E6EC] bg-white',
    bottom: 'border-t border-l border-[#E2E6EC] bg-white',
    left: 'border-t border-r border-[#E2E6EC] bg-white',
    right: 'border-b border-l border-[#E2E6EC] bg-white',
  }

  return lightBorders[props.placement]
})
</script>

<template>
  <span
    ref="wrapperRef"
    class="relative inline-flex max-w-full align-middle"
    :aria-describedby="isVisible && canShow ? tooltipId : undefined"
    @mouseenter="handleMouseEnter"
    @mouseleave="handleMouseLeave"
    @focusin="handleFocusIn"
    @focusout="handleFocusOut"
    @click="handleClick"
  >
    <!-- Trigger Element -->
    <slot />

    <!-- Tooltip Bubble -->
    <Transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="opacity-0 scale-95"
      enter-to-class="opacity-100 scale-100"
      leave-active-class="transition duration-100 ease-in"
      leave-from-class="opacity-100 scale-100"
      leave-to-class="opacity-0 scale-95"
    >
      <div
        v-if="isVisible && canShow"
        :id="tooltipId"
        role="tooltip"
        :aria-busy="props.loading"
        :class="[
          'pointer-events-none absolute z-50 w-max max-w-[min(16rem,calc(100vw-2rem))] rounded-lg px-2.5 py-1.5 text-xs font-medium leading-relaxed sm:max-w-xs',
          placementClasses[props.placement],
          variantClasses[props.variant],
        ]"
      >
        <!-- Loading Content -->
        <div v-if="props.loading" class="inline-flex items-center gap-1.5">
          <span
            class="h-3 w-3 shrink-0 animate-spin rounded-full border-[1.5px] border-current border-t-transparent"
            aria-hidden="true"
          />
          <span>{{ props.loadingText }}</span>
        </div>

        <!-- Default / Custom Content -->
        <slot v-else name="content">
          {{ props.content }}
        </slot>

        <!-- Pointer Arrow -->
        <span
          v-if="props.arrow"
          :class="[
            'absolute h-2 w-2 rotate-45',
            arrowPositionClasses[props.placement],
            arrowVariantClasses,
          ]"
          aria-hidden="true"
        />
      </div>
    </Transition>
  </span>
</template>