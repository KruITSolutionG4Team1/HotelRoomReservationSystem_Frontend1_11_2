<script setup lang="ts">
export type CardVariant = 'default' | 'subtle' | 'elevated'
export type CardPadding = 'none' | 'sm' | 'md' | 'lg'

interface Props {
  title?: string
  subtitle?: string
  variant?: CardVariant
  padding?: CardPadding
  divided?: boolean
  hoverable?: boolean
  clickable?: boolean
  disabled?: boolean
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'default',
  padding: 'md',
  divided: true,
  hoverable: false,
  clickable: false,
  disabled: false,
  loading: false,
})

const emit = defineEmits<{
  click: [event: MouseEvent | KeyboardEvent]
}>()

const slots = useSlots()

const isInactive = computed(() => props.disabled || props.loading)
const isInteractive = computed(() => props.clickable && !isInactive.value)
const hasHeader = computed(
  () => Boolean(props.title || props.subtitle || slots.header || slots['header-actions']),
)

const variantClasses: Record<CardVariant, string> = {
  default: 'border border-[#E2E6EC] bg-white shadow-xs',
  subtle: 'border border-[#E2E6EC] bg-[#F8F7F4]',
  elevated: 'border border-[#E2E6EC]/80 bg-white shadow-md',
}

// Responsive padding តាមទំហំអេក្រង់
const bodyPaddingClasses: Record<CardPadding, string> = {
  none: 'p-0',
  sm: 'p-3 sm:p-4',
  md: 'p-4 sm:p-5 lg:p-6',
  lg: 'p-5 sm:p-6 lg:p-8',
}

const sectionPaddingClasses: Record<CardPadding, string> = {
  none: 'px-4 py-3 sm:px-5',
  sm: 'px-3 py-2.5 sm:px-4 sm:py-3',
  md: 'px-4 py-3.5 sm:px-5 sm:py-4 lg:px-6',
  lg: 'px-5 py-4 sm:px-6 sm:py-5 lg:px-8',
}

const handleClick = (event: MouseEvent | KeyboardEvent): void => {
  if (!isInteractive.value) return
  emit('click', event)
}
</script>

<template>
  <article
    :role="props.clickable ? 'button' : undefined"
    :tabindex="isInteractive ? 0 : undefined"
    :aria-busy="props.loading"
    :aria-disabled="props.disabled"
    :class="[
      'flex flex-col overflow-hidden rounded-xl transition-all duration-200',
      variantClasses[props.variant],
      props.hoverable && !isInactive ? 'hover:-translate-y-0.5 hover:border-[#2B3543]/30 hover:shadow-md' : '',
      isInteractive
        ? 'cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#2B3543]/30'
        : '',
      props.disabled ? 'pointer-events-none select-none opacity-60' : '',
    ]"
    @click="handleClick"
    @keydown.enter.prevent="handleClick"
    @keydown.space.prevent="handleClick"
  >
    <!-- Loading State -->
    <template v-if="props.loading">
      <slot name="loading">
        <div :class="bodyPaddingClasses[props.padding === 'none' ? 'md' : props.padding]">
          <CommonLoadingSkeleton variant="text" :lines="3" />
        </div>
      </slot>
    </template>

    <!-- Loaded Content -->
    <template v-else>
      <!-- Media Slot (Full-bleed Cover Image) -->
      <div v-if="$slots.media" class="w-full overflow-hidden">
        <slot name="media" />
      </div>

      <!-- Header (Stacks neatly on mobile, side-by-side on sm+) -->
      <header
        v-if="hasHeader"
        :class="[
          'flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4',
          sectionPaddingClasses[props.padding],
          props.divided ? 'border-b border-[#E2E6EC]' : '',
        ]"
      >
        <div class="min-w-0 flex-1">
          <slot name="header">
            <h3
              v-if="props.title"
              class="truncate text-sm font-semibold text-[#2B3543] sm:text-base"
            >
              {{ props.title }}
            </h3>
            <p
              v-if="props.subtitle"
              class="mt-0.5 text-xs text-gray-500 sm:text-sm"
            >
              {{ props.subtitle }}
            </p>
          </slot>
        </div>

        <div
          v-if="$slots['header-actions']"
          class="flex shrink-0 flex-wrap items-center gap-2"
        >
          <slot name="header-actions" />
        </div>
      </header>

      <!-- Main Body -->
      <div :class="['flex-1', bodyPaddingClasses[props.padding]]">
        <slot />
      </div>

      <!-- Footer (Responsive wrap for mobile buttons/meta) -->
      <footer
        v-if="$slots.footer"
        :class="[
          'flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between',
          sectionPaddingClasses[props.padding],
          props.divided ? 'border-t border-[#E2E6EC] bg-[#F8F7F4]/60' : '',
        ]"
      >
        <slot name="footer" />
      </footer>
    </template>
  </article>
</template>