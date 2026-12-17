<script setup lang="ts">
import type { ButtonVariant } from './BaseButton.vue'

export type EmptyStateSize = 'sm' | 'md' | 'lg'

interface Props {
  title?: string
  description?: string
  icon?: string
  actionLabel?: string
  actionVariant?: ButtonVariant
  size?: EmptyStateSize
  bordered?: boolean
  disabled?: boolean
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  title: 'No data available',
  description: 'There are currently no items to display.',
  icon: 'material-symbols:inbox-outline-rounded',
  actionVariant: 'primary',
  size: 'md',
  bordered: false,
  disabled: false,
  loading: false,
})

const emit = defineEmits<{
  action: []
}>()

const isInactive = computed(() => props.disabled || props.loading)

const containerSizeClasses: Record<EmptyStateSize, string> = {
  sm: 'px-4 py-8',
  md: 'px-6 py-12',
  lg: 'px-8 py-16',
}

const iconWrapperSizeClasses: Record<EmptyStateSize, string> = {
  sm: 'h-10 w-10',
  md: 'h-12 w-12',
  lg: 'h-14 w-14',
}

const iconSizeClasses: Record<EmptyStateSize, string> = {
  sm: 'h-5 w-5',
  md: 'h-6 w-6',
  lg: 'h-7 w-7',
}

const handleAction = (): void => {
  if (isInactive.value) return
  emit('action')
}
</script>

<template>
  <div
    role="status"
    :aria-busy="props.loading"
    :aria-disabled="props.disabled"
    :class="[
      'flex flex-col items-center justify-center text-center transition-opacity',
      containerSizeClasses[props.size],
      props.bordered ? 'rounded-xl border border-dashed border-[#E2E6EC] bg-white' : '',
      props.disabled ? 'opacity-60' : '',
    ]"
  >
    <!-- Icon -->
    <div
      :class="[
        'mb-3.5 flex items-center justify-center rounded-full bg-[#F8F7F4] text-[#2B3543]/70',
        iconWrapperSizeClasses[props.size],
      ]"
      aria-hidden="true"
    >
      <slot name="icon">
        <Icon :name="props.icon" :class="iconSizeClasses[props.size]" />
      </slot>
    </div>

    <!-- Title & Description -->
    <h3 class="text-sm font-semibold text-[#2B3543] sm:text-base">
      <slot name="title">{{ props.title }}</slot>
    </h3>

    <p
      v-if="props.description || $slots.description"
      class="mt-1 max-w-sm text-xs leading-relaxed text-gray-500 sm:text-sm"
    >
      <slot name="description">{{ props.description }}</slot>
    </p>

    <!-- Action Button(s) -->
    <div
      v-if="props.actionLabel || $slots.actions"
      class="mt-5 flex flex-wrap items-center justify-center gap-3"
    >
      <slot name="actions" :disabled="props.disabled" :loading="props.loading">
        <CommonBaseButton
          v-if="props.actionLabel"
          :variant="props.actionVariant"
          size="md"
          :disabled="props.disabled"
          :loading="props.loading"
          @click="handleAction"
        >
          {{ props.actionLabel }}
        </CommonBaseButton>
      </slot>
    </div>
  </div>
</template>