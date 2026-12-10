<script setup lang="ts">
export type SkeletonVariant = 'text' | 'rect' | 'circle' | 'card' | 'list'
export type SkeletonRounded = 'none' | 'sm' | 'md' | 'lg' | 'full'

interface Props {
  variant?: SkeletonVariant
  lines?: number
  width?: string
  height?: string
  rounded?: SkeletonRounded
  animated?: boolean
  loading?: boolean
  disabled?: boolean
  ariaLabel?: string
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'text',
  lines: 3,
  rounded: 'md',
  animated: true,
  loading: true,
  disabled: false,
  ariaLabel: 'Loading content...',
})

const shouldAnimate = computed(() => props.animated && !props.disabled)

const roundedClasses: Record<SkeletonRounded, string> = {
  none: 'rounded-none',
  sm: 'rounded',
  md: 'rounded-lg',
  lg: 'rounded-xl',
  full: 'rounded-full',
}

const blockBaseClass = computed(() => [
  'bg-[#E2E6EC]/90',
  shouldAnimate.value ? 'animate-pulse' : '',
  props.disabled ? 'opacity-50' : '',
])

const customSizeStyle = computed(() => ({
  width: props.width,
  height: props.height,
}))
</script>

<template>
  <!-- Wrapper Mode: renders real content when loading is false -->
  <slot v-if="!props.loading" />

  <!-- Skeleton Mode -->
  <div
    v-else
    role="status"
    aria-live="polite"
    :aria-busy="props.loading"
    :aria-disabled="props.disabled"
    :class="props.disabled ? 'pointer-events-none select-none' : ''"
  >
    <span class="sr-only">{{ props.ariaLabel }}</span>

    <slot name="skeleton">
      <!-- Text Lines -->
      <div v-if="props.variant === 'text'" class="space-y-2.5">
        <div
          v-for="line in props.lines"
          :key="line"
          :style="props.height ? { height: props.height } : undefined"
          :class="[
            'h-3.5',
            roundedClasses[props.rounded],
            blockBaseClass,
            line === props.lines && props.lines > 1 ? 'w-3/4' : 'w-full',
          ]"
        />
      </div>

      <!-- Circle (Avatar / Icon Placeholder) -->
      <div
        v-else-if="props.variant === 'circle'"
        :style="customSizeStyle"
        :class="['h-10 w-10 shrink-0 rounded-full', blockBaseClass]"
      />

      <!-- Rectangle (Image / Banner / Button Placeholder) -->
      <div
        v-else-if="props.variant === 'rect'"
        :style="customSizeStyle"
        :class="['h-32 w-full', roundedClasses[props.rounded], blockBaseClass]"
      />

      <!-- Card Preset (Matches StayZen Room / Booking Cards) -->
      <div
        v-else-if="props.variant === 'card'"
        class="overflow-hidden rounded-xl border border-[#E2E6EC] bg-white p-4 shadow-xs"
      >
        <div :class="['mb-4 h-36 w-full rounded-lg', blockBaseClass]" />
        <div class="space-y-2.5">
          <div :class="['h-4 w-2/3 rounded', blockBaseClass]" />
          <div :class="['h-3.5 w-full rounded', blockBaseClass]" />
          <div :class="['h-3.5 w-4/5 rounded', blockBaseClass]" />
        </div>
        <div class="mt-4 flex items-center justify-between pt-2">
          <div :class="['h-5 w-20 rounded', blockBaseClass]" />
          <div :class="['h-8 w-24 rounded-lg', blockBaseClass]" />
        </div>
      </div>

      <!-- List Preset (Avatar + Text Rows) -->
      <div v-else-if="props.variant === 'list'" class="space-y-4">
        <div
          v-for="row in props.lines"
          :key="row"
          class="flex items-center gap-3.5"
        >
          <div :class="['h-10 w-10 shrink-0 rounded-full', blockBaseClass]" />
          <div class="min-w-0 flex-1 space-y-2">
            <div :class="['h-3.5 w-1/3 rounded', blockBaseClass]" />
            <div :class="['h-3 w-2/3 rounded', blockBaseClass]" />
          </div>
        </div>
      </div>
    </slot>
  </div>
</template>