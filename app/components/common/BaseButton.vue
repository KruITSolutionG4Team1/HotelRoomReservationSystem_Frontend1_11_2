<script setup lang="ts">
export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

interface Props {
  variant?: ButtonVariant
  size?: ButtonSize
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
  loading?: boolean
  fullWidth?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'primary',
  size: 'md',
  type: 'button',
  disabled: false,
  loading: false,
  fullWidth: false,
})

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

const isInactive = computed(() => props.disabled || props.loading)

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-[#2B3543] text-white hover:bg-[#222A36] active:bg-[#1B222C] focus:ring-[#2B3543]/40',
  secondary: 'bg-[#1C7A3B] text-white hover:bg-[#166530] active:bg-[#125327] focus:ring-[#1C7A3B]/40',
  outline: 'border border-[#2B3543] bg-transparent text-[#2B3543] hover:bg-[#2B3543]/5 active:bg-[#2B3543]/10 focus:ring-[#2B3543]/30',
  danger: 'bg-[#DC2626] text-white hover:bg-[#B91C1C] active:bg-[#991B1B] focus:ring-[#DC2626]/40',
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs gap-1.5',
  md: 'px-4 py-2.5 text-sm gap-2',
  lg: 'px-5 py-3 text-base gap-2.5',
}

const handleClick = (event: MouseEvent): void => {
  if (isInactive.value) return
  emit('click', event)
}
</script>

<template>
  <button
    :type="props.type"
    :disabled="isInactive"
    :aria-busy="props.loading"
    :class="[
      'inline-flex items-center justify-center rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2',
      variantClasses[props.variant],
      sizeClasses[props.size],
      props.fullWidth ? 'w-full' : 'w-auto',
      isInactive ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
    ]"
    @click="handleClick"
  >
    <span
      v-if="props.loading"
      class="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
      aria-hidden="true"
    />
    <slot v-else name="leading" />
    <slot />
    <slot v-if="!props.loading" name="trailing" />
  </button>
</template>