<script setup lang="ts">
export type LoadingIndicatorSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
export type LoadingIndicatorVariant = 'primary' | 'secondary' | 'neutral' | 'white'
export type LoadingIndicatorType = 'spinner' | 'dots'
export type LoadingLabelPosition = 'right' | 'bottom'

interface Props {
  type?: LoadingIndicatorType
  size?: LoadingIndicatorSize
  variant?: LoadingIndicatorVariant
  label?: string
  labelPosition?: LoadingLabelPosition
  ariaLabel?: string
  centered?: boolean
  overlay?: boolean
  fullscreen?: boolean
  loading?: boolean
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  type: 'spinner',
  size: 'md',
  variant: 'primary',
  labelPosition: 'right',
  ariaLabel: 'Loading...',
  centered: false,
  overlay: false,
  fullscreen: false,
  loading: true,
  disabled: false,
})

const slots = useSlots()

const hasDefaultSlot = computed(() => Boolean(slots.default))
const hasVisibleLabel = computed(() => Boolean(props.label || slots.label))
const shouldAnimate = computed(() => props.loading && !props.disabled)

const spinnerSizeClasses: Record<LoadingIndicatorSize, string> = {
  xs: 'h-3.5 w-3.5 border-[1.5px]',
  sm: 'h-4 w-4 border-2',
  md: 'h-6 w-6 border-2',
  lg: 'h-8 w-8 border-[3px]',
  xl: 'h-11 w-11 border-[3px]',
}

const dotSizeClasses: Record<LoadingIndicatorSize, string> = {
  xs: 'h-1 w-1',
  sm: 'h-1.5 w-1.5',
  md: 'h-2 w-2',
  lg: 'h-2.5 w-2.5',
  xl: 'h-3 w-3',
}

const labelSizeClasses: Record<LoadingIndicatorSize, string> = {
  xs: 'text-xs',
  sm: 'text-xs',
  md: 'text-xs sm:text-sm',
  lg: 'text-sm sm:text-base',
  xl: 'text-sm sm:text-base',
}

const spinnerVariantClasses: Record<LoadingIndicatorVariant, string> = {
  primary: 'border-[#2B3543]/20 border-t-[#2B3543]',
  secondary: 'border-[#1C7A3B]/20 border-t-[#1C7A3B]',
  neutral: 'border-gray-300 border-t-gray-600',
  white: 'border-white/30 border-t-white',
}

const dotVariantClasses: Record<LoadingIndicatorVariant, string> = {
  primary: 'bg-[#2B3543]',
  secondary: 'bg-[#1C7A3B]',
  neutral: 'bg-gray-500',
  white: 'bg-white',
}

const textVariantClasses: Record<LoadingIndicatorVariant, string> = {
  primary: 'text-[#2B3543]',
  secondary: 'text-[#1C7A3B]',
  neutral: 'text-gray-600',
  white: 'text-white',
}

const backdropVariantClasses = computed(() =>
  props.variant === 'white'
    ? 'bg-[#2B3543]/75 backdrop-blur-xs'
    : 'bg-white/80 backdrop-blur-xs',
)

const indicatorLayoutClasses = computed(() => [
  'inline-flex items-center justify-center',
  props.labelPosition === 'bottom' ? 'flex-col gap-2.5 text-center' : 'flex-row gap-2.5',
  props.disabled ? 'pointer-events-none select-none opacity-50' : '',
])
</script>

<template>
  <!-- Mode 1: Overlay Wrapper around Default Slot -->
  <div
    v-if="hasDefaultSlot && props.overlay && !props.fullscreen"
    class="relative"
    :aria-busy="props.loading"
  >
    <div :class="props.loading ? 'pointer-events-none select-none' : ''">
      <slot />
    </div>

    <Transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="props.loading"
        role="status"
        aria-live="polite"
        :aria-busy="props.loading"
        :aria-disabled="props.disabled"
        :class="[
          'absolute inset-0 z-20 flex items-center justify-center rounded-[inherit] p-4',
          backdropVariantClasses,
        ]"
      >
        <div :class="indicatorLayoutClasses">
          <slot name="indicator">
            <span
              v-if="props.type === 'spinner'"
              :class="[
                'inline-block shrink-0 rounded-full',
                shouldAnimate ? 'animate-spin' : '',
                spinnerSizeClasses[props.size],
                spinnerVariantClasses[props.variant],
              ]"
              aria-hidden="true"
            />
            <span
              v-else
              class="inline-flex items-center gap-1.5"
              aria-hidden="true"
            >
              <span
                :class="[
                  'rounded-full',
                  shouldAnimate ? 'animate-bounce [animation-delay:-0.3s]' : '',
                  dotSizeClasses[props.size],
                  dotVariantClasses[props.variant],
                ]"
              />
              <span
                :class="[
                  'rounded-full',
                  shouldAnimate ? 'animate-bounce [animation-delay:-0.15s]' : '',
                  dotSizeClasses[props.size],
                  dotVariantClasses[props.variant],
                ]"
              />
              <span
                :class="[
                  'rounded-full',
                  shouldAnimate ? 'animate-bounce' : '',
                  dotSizeClasses[props.size],
                  dotVariantClasses[props.variant],
                ]"
              />
            </span>
          </slot>

          <span
            v-if="hasVisibleLabel"
            :class="['font-medium', labelSizeClasses[props.size], textVariantClasses[props.variant]]"
          >
            <slot name="label">{{ props.label }}</slot>
          </span>
          <span v-else class="sr-only">{{ props.ariaLabel }}</span>
        </div>
      </div>
    </Transition>
  </div>

  <!-- Mode 2: Content Swap Wrapper (renders real content when loading is false) -->
  <slot v-else-if="hasDefaultSlot && !props.loading && !props.fullscreen" />

  <!-- Mode 3: Standalone, Centered Block, or Fullscreen Overlay -->
  <Transition
    v-else
    enter-active-class="transition duration-150 ease-out"
    enter-from-class="opacity-0"
    enter-to-class="opacity-100"
    leave-active-class="transition duration-150 ease-in"
    leave-from-class="opacity-100"
    leave-to-class="opacity-0"
  >
    <div
      v-if="props.loading"
      role="status"
      aria-live="polite"
      :aria-busy="props.loading"
      :aria-disabled="props.disabled"
      :class="[
        props.fullscreen
          ? ['fixed inset-0 z-50 flex items-center justify-center p-4', backdropVariantClasses]
          : props.overlay
            ? ['absolute inset-0 z-20 flex items-center justify-center rounded-[inherit] p-4', backdropVariantClasses]
            : props.centered
              ? 'flex w-full items-center justify-center px-4 py-8 sm:py-12'
              : 'inline-flex items-center',
      ]"
    >
      <div :class="indicatorLayoutClasses">
        <slot name="indicator">
          <!-- Spinner -->
          <span
            v-if="props.type === 'spinner'"
            :class="[
              'inline-block shrink-0 rounded-full',
              shouldAnimate ? 'animate-spin' : '',
              spinnerSizeClasses[props.size],
              spinnerVariantClasses[props.variant],
            ]"
            aria-hidden="true"
          />

          <!-- Bouncing Dots -->
          <span
            v-else
            class="inline-flex items-center gap-1.5"
            aria-hidden="true"
          >
            <span
              :class="[
                'rounded-full',
                shouldAnimate ? 'animate-bounce [animation-delay:-0.3s]' : '',
                dotSizeClasses[props.size],
                dotVariantClasses[props.variant],
              ]"
            />
            <span
              :class="[
                'rounded-full',
                shouldAnimate ? 'animate-bounce [animation-delay:-0.15s]' : '',
                dotSizeClasses[props.size],
                dotVariantClasses[props.variant],
              ]"
            />
            <span
              :class="[
                'rounded-full',
                shouldAnimate ? 'animate-bounce' : '',
                dotSizeClasses[props.size],
                dotVariantClasses[props.variant],
              ]"
            />
          </span>
        </slot>

        <span
          v-if="hasVisibleLabel"
          :class="['font-medium', labelSizeClasses[props.size], textVariantClasses[props.variant]]"
        >
          <slot name="label">{{ props.label }}</slot>
        </span>
        <span v-else class="sr-only">{{ props.ariaLabel }}</span>
      </div>
    </div>
  </Transition>
</template>