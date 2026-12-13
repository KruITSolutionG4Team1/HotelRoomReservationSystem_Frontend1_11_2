<script setup lang="ts">
export type DividerOrientation = 'horizontal' | 'vertical'
export type DividerVariant = 'solid' | 'dashed' | 'dotted'
export type DividerTone = 'default' | 'subtle' | 'strong'
export type DividerSpacing = 'none' | 'sm' | 'md' | 'lg'
export type DividerLabelAlign = 'left' | 'center' | 'right'

interface Props {
  orientation?: DividerOrientation
  variant?: DividerVariant
  tone?: DividerTone
  spacing?: DividerSpacing
  label?: string
  labelAlign?: DividerLabelAlign
  disabled?: boolean
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  orientation: 'horizontal',
  variant: 'solid',
  tone: 'default',
  spacing: 'md',
  labelAlign: 'center',
  disabled: false,
  loading: false,
})

const slots = useSlots()

const isVertical = computed(() => props.orientation === 'vertical')
const hasLabel = computed(
  () => !isVertical.value && Boolean(props.label || slots.default),
)

const borderStyleClasses: Record<DividerVariant, string> = {
  solid: 'border-solid',
  dashed: 'border-dashed',
  dotted: 'border-dotted',
}

const toneClasses: Record<DividerTone, string> = {
  default: 'border-[#E2E6EC]',
  subtle: 'border-[#E2E6EC]/60',
  strong: 'border-[#2B3543]/25',
}

// Responsive spacing by orientation
const horizontalSpacingClasses: Record<DividerSpacing, string> = {
  none: 'my-0',
  sm: 'my-2 sm:my-3',
  md: 'my-4 sm:my-5',
  lg: 'my-6 sm:my-8',
}

const verticalSpacingClasses: Record<DividerSpacing, string> = {
  none: 'mx-0',
  sm: 'mx-1.5 sm:mx-2',
  md: 'mx-2.5 sm:mx-3.5',
  lg: 'mx-4 sm:mx-5',
}

const horizontalLineClass = computed(() => [
  'flex-1 border-t',
  borderStyleClasses[props.variant],
  toneClasses[props.tone],
])
</script>

<template>
  <!-- Vertical Divider -->
  <div
    v-if="isVertical"
    role="separator"
    aria-orientation="vertical"
    :aria-busy="props.loading"
    :aria-disabled="props.disabled"
    :class="[
      'inline-block min-h-4 shrink-0 self-stretch transition-opacity',
      verticalSpacingClasses[props.spacing],
      props.loading
        ? 'w-px animate-pulse bg-[#2B3543]/25'
        : ['border-l', borderStyleClasses[props.variant], toneClasses[props.tone]],
      props.disabled ? 'opacity-40' : '',
    ]"
  />

  <!-- Horizontal Divider (With Optional Label / Slot) -->
  <div
    v-else-if="hasLabel"
    role="separator"
    aria-orientation="horizontal"
    :aria-busy="props.loading"
    :aria-disabled="props.disabled"
    :class="[
      'flex w-full items-center transition-opacity',
      horizontalSpacingClasses[props.spacing],
      props.disabled ? 'select-none opacity-40' : '',
    ]"
  >
    <!-- Left Segment -->
    <span
      v-if="props.labelAlign !== 'left'"
      :class="
        props.loading
          ? 'h-px flex-1 animate-pulse bg-[#2B3543]/25'
          : horizontalLineClass
      "
      aria-hidden="true"
    />

    <!-- Label Content -->
    <span
      :class="[
        'shrink-0 text-xs font-medium tracking-wide text-gray-500 sm:text-sm',
        props.labelAlign === 'left'
          ? 'pr-3'
          : props.labelAlign === 'right'
            ? 'pl-3'
            : 'px-3',
      ]"
    >
      <span
        v-if="props.loading"
        class="inline-block h-3.5 w-14 animate-pulse rounded bg-[#E2E6EC] align-middle"
        aria-hidden="true"
      />
      <slot v-else>{{ props.label }}</slot>
    </span>

    <!-- Right Segment -->
    <span
      v-if="props.labelAlign !== 'right'"
      :class="
        props.loading
          ? 'h-px flex-1 animate-pulse bg-[#2B3543]/25'
          : horizontalLineClass
      "
      aria-hidden="true"
    />
  </div>

  <!-- Horizontal Divider (Plain Line) -->
  <div
    v-else
    role="separator"
    aria-orientation="horizontal"
    :aria-busy="props.loading"
    :aria-disabled="props.disabled"
    :class="[
      'w-full transition-opacity',
      horizontalSpacingClasses[props.spacing],
      props.loading
        ? 'h-px animate-pulse bg-[#2B3543]/25'
        : ['border-t', borderStyleClasses[props.variant], toneClasses[props.tone]],
      props.disabled ? 'opacity-40' : '',
    ]"
  />
</template>