<script setup lang="ts">
export type BadgeVariant = 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral'
export type BadgeSize = 'sm' | 'md' | 'lg'
export type BadgeRounded = 'full' | 'md'

export type HotelStatus =
  | 'available'
  | 'occupied'
  | 'cleaning'
  | 'maintenance'
  | 'confirmed'
  | 'pending'
  | 'checked_in'
  | 'checked_out'
  | 'cancelled'
  | 'paid'
  | 'unpaid'
  | 'refunded'

interface StatusPreset {
  label: string
  variant: BadgeVariant
}

interface Props {
  label?: string
  status?: HotelStatus
  variant?: BadgeVariant
  size?: BadgeSize
  rounded?: BadgeRounded
  dot?: boolean
  pulse?: boolean
  icon?: string
  disabled?: boolean
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md',
  rounded: 'full',
  dot: true,
  pulse: false,
  disabled: false,
  loading: false,
})

const statusPresets: Record<HotelStatus, StatusPreset> = {
  available: { label: 'Available', variant: 'success' },
  occupied: { label: 'Occupied', variant: 'primary' },
  cleaning: { label: 'Cleaning', variant: 'warning' },
  maintenance: { label: 'Maintenance', variant: 'danger' },
  confirmed: { label: 'Confirmed', variant: 'success' },
  pending: { label: 'Pending', variant: 'warning' },
  checked_in: { label: 'Checked In', variant: 'info' },
  checked_out: { label: 'Checked Out', variant: 'neutral' },
  cancelled: { label: 'Cancelled', variant: 'danger' },
  paid: { label: 'Paid', variant: 'success' },
  unpaid: { label: 'Unpaid', variant: 'danger' },
  refunded: { label: 'Refunded', variant: 'neutral' },
}

const resolvedVariant = computed<BadgeVariant>(() => {
  if (props.variant) return props.variant
  if (props.status) return statusPresets[props.status].variant
  return 'neutral'
})

const resolvedLabel = computed<string>(() => {
  if (props.label) return props.label
  if (props.status) return statusPresets[props.status].label
  return ''
})

const variantClasses: Record<BadgeVariant, string> = {
  primary: 'border-[#2B3543]/20 bg-[#2B3543]/10 text-[#2B3543]',
  success: 'border-[#1C7A3B]/20 bg-[#1C7A3B]/10 text-[#1C7A3B]',
  warning: 'border-amber-200 bg-amber-50 text-amber-800',
  danger: 'border-[#DC2626]/20 bg-[#DC2626]/10 text-[#DC2626]',
  info: 'border-sky-200 bg-sky-50 text-sky-700',
  neutral: 'border-[#E2E6EC] bg-gray-100 text-gray-600',
}

const dotClasses: Record<BadgeVariant, string> = {
  primary: 'bg-[#2B3543]',
  success: 'bg-[#1C7A3B]',
  warning: 'bg-amber-500',
  danger: 'bg-[#DC2626]',
  info: 'bg-sky-500',
  neutral: 'bg-gray-400',
}

const sizeClasses: Record<BadgeSize, string> = {
  sm: 'gap-1 px-2 py-0.5 text-[11px]',
  md: 'gap-1.5 px-2.5 py-0.5 text-xs',
  lg: 'gap-1.5 px-3 py-1 text-sm',
}

const iconSizeClasses: Record<BadgeSize, string> = {
  sm: 'h-3 w-3',
  md: 'h-3.5 w-3.5',
  lg: 'h-4 w-4',
}

const dotSizeClasses: Record<BadgeSize, string> = {
  sm: 'h-1.5 w-1.5',
  md: 'h-1.5 w-1.5',
  lg: 'h-2 w-2',
}

const roundedClasses: Record<BadgeRounded, string> = {
  full: 'rounded-full',
  md: 'rounded-md',
}
</script>

<template>
  <span
    role="status"
    :aria-busy="props.loading"
    :aria-disabled="props.disabled"
    :class="[
      'inline-flex shrink-0 items-center whitespace-nowrap border font-medium leading-tight transition-opacity',
      variantClasses[resolvedVariant],
      sizeClasses[props.size],
      roundedClasses[props.rounded],
      props.disabled ? 'select-none opacity-50 grayscale' : '',
    ]"
  >
    <!-- Leading Indicator: Spinner > Custom Slot / Icon > Status Dot -->
    <span
      v-if="props.loading"
      :class="[
        'shrink-0 animate-spin rounded-full border-[1.5px] border-current border-t-transparent',
        iconSizeClasses[props.size],
      ]"
      aria-hidden="true"
    />

    <slot v-else-if="$slots.icon" name="icon" />

    <Icon
      v-else-if="props.icon"
      :name="props.icon"
      :class="['shrink-0', iconSizeClasses[props.size]]"
      aria-hidden="true"
    />

    <span
      v-else-if="props.dot"
      :class="['relative flex shrink-0', dotSizeClasses[props.size]]"
      aria-hidden="true"
    >
      <span
        v-if="props.pulse && !props.disabled"
        :class="[
          'absolute inline-flex h-full w-full animate-ping rounded-full opacity-75',
          dotClasses[resolvedVariant],
        ]"
      />
      <span
        :class="[
          'relative inline-flex h-full w-full rounded-full',
          dotClasses[resolvedVariant],
        ]"
      />
    </span>

    <!-- Label -->
    <span>
      <slot>{{ resolvedLabel }}</slot>
    </span>
  </span>
</template>