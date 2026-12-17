<script setup lang="ts">
export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
export type AvatarShape = 'circle' | 'rounded'
export type AvatarStatus = 'online' | 'offline' | 'busy' | 'away'
export type AvatarVariant = 'primary' | 'secondary' | 'neutral' | 'subtle'

interface Props {
  src?: string
  alt?: string
  name?: string
  size?: AvatarSize
  shape?: AvatarShape
  variant?: AvatarVariant
  status?: AvatarStatus
  bordered?: boolean
  clickable?: boolean
  disabled?: boolean
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md',
  shape: 'circle',
  variant: 'primary',
  bordered: false,
  clickable: false,
  disabled: false,
  loading: false,
})

const emit = defineEmits<{
  click: [event: MouseEvent | KeyboardEvent]
  error: [event: Event]
}>()

const hasImageError = ref(false)

watch(
  () => props.src,
  () => {
    hasImageError.value = false
  },
)

const isInactive = computed(() => props.disabled || props.loading)
const isInteractive = computed(() => props.clickable && !isInactive.value)
const showImage = computed(() => Boolean(props.src) && !hasImageError.value)

const initials = computed<string>(() => {
  const cleaned = props.name?.trim()
  if (!cleaned) return ''

  const parts = cleaned.split(/\s+/).filter(Boolean)
  if (parts.length === 1) {
    return parts[0]!.slice(0, 2).toUpperCase()
  }
  return `${parts[0]![0] ?? ''}${parts[parts.length - 1]![0] ?? ''}`.toUpperCase()
})

const accessibleLabel = computed(
  () => props.alt || props.name || 'User avatar',
)

const sizeClasses: Record<AvatarSize, string> = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
  xl: 'h-16 w-16 text-lg',
}

const iconSizeClasses: Record<AvatarSize, string> = {
  xs: 'h-3.5 w-3.5',
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-6 w-6',
  xl: 'h-8 w-8',
}

const statusSizeClasses: Record<AvatarSize, string> = {
  xs: 'h-1.5 w-1.5 ring-1',
  sm: 'h-2 w-2 ring-2',
  md: 'h-2.5 w-2.5 ring-2',
  lg: 'h-3 w-3 ring-2',
  xl: 'h-3.5 w-3.5 ring-2',
}

const shapeClasses: Record<AvatarShape, string> = {
  circle: 'rounded-full',
  rounded: 'rounded-lg',
}

const variantClasses: Record<AvatarVariant, string> = {
  primary: 'bg-[#2B3543] text-white',
  secondary: 'bg-[#1C7A3B] text-white',
  neutral: 'bg-[#E2E6EC] text-[#2B3543]',
  subtle: 'bg-[#F8F7F4] text-[#2B3543] border border-[#E2E6EC]',
}

const statusColorClasses: Record<AvatarStatus, string> = {
  online: 'bg-[#1C7A3B]',
  offline: 'bg-gray-400',
  busy: 'bg-[#DC2626]',
  away: 'bg-amber-500',
}

const handleImageError = (event: Event): void => {
  hasImageError.value = true
  emit('error', event)
}

const handleClick = (event: MouseEvent | KeyboardEvent): void => {
  if (!isInteractive.value) return
  emit('click', event)
}
</script>

<template>
  <span
    :role="props.clickable ? 'button' : 'img'"
    :tabindex="isInteractive ? 0 : undefined"
    :aria-label="accessibleLabel"
    :aria-busy="props.loading"
    :aria-disabled="props.disabled"
    :class="[
      'relative inline-flex shrink-0 select-none items-center justify-center transition-all',
      sizeClasses[props.size],
      shapeClasses[props.shape],
      isInteractive
        ? 'cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#2B3543]/40 focus:ring-offset-2'
        : '',
      props.disabled ? 'pointer-events-none opacity-50 grayscale' : '',
    ]"
    @click="handleClick"
    @keydown.enter.prevent="handleClick"
    @keydown.space.prevent="handleClick"
  >
    <!-- Loading Skeleton State -->
    <span
      v-if="props.loading"
      :class="[
        'h-full w-full animate-pulse bg-[#E2E6EC]',
        shapeClasses[props.shape],
      ]"
      aria-hidden="true"
    />

    <!-- Avatar Surface -->
    <span
      v-else
      :class="[
        'flex h-full w-full items-center justify-center overflow-hidden font-semibold tracking-tight',
        shapeClasses[props.shape],
        showImage ? 'bg-[#F8F7F4]' : variantClasses[props.variant],
        props.bordered ? 'ring-2 ring-white shadow-xs' : '',
      ]"
    >
      <img
        v-if="showImage"
        :src="props.src"
        :alt="accessibleLabel"
        class="h-full w-full object-cover"
        @error="handleImageError"
      />

      <slot v-else>
        <span v-if="initials" aria-hidden="true">{{ initials }}</span>
        <Icon
          v-else
          name="material-symbols:person-rounded"
          :class="iconSizeClasses[props.size]"
          aria-hidden="true"
        />
      </slot>
    </span>

    <!-- Status Indicator or Custom Badge Slot -->
    <span
      v-if="!props.loading && ($slots.badge || props.status)"
      :class="[
        'absolute bottom-0 right-0 flex items-center justify-center',
        props.shape === 'rounded' ? 'translate-x-1/4 translate-y-1/4' : '',
      ]"
    >
      <slot name="badge">
        <span
          v-if="props.status"
          :title="props.status"
          :class="[
            'block rounded-full ring-white',
            statusSizeClasses[props.size],
            statusColorClasses[props.status],
          ]"
          aria-hidden="true"
        />
      </slot>
    </span>
  </span>
</template>