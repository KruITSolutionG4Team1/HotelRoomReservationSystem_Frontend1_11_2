<script setup lang="ts">
import type { UserNavProfile } from '~/types/navigation'

const props = withDefaults(
  defineProps<{
    role?: 'public' | 'customer'
    user?: UserNavProfile | null
    brandSubtitle?: string
    loading?: boolean
    disabled?: boolean
  }>(),
  {
    role: 'customer',
    user: null,
    brandSubtitle: undefined,
    loading: false,
    disabled: false,
  },
)

const emit = defineEmits<{
  'toggle-mobile-menu': []
  logout: []
}>()
</script>

<template>
  <NavigationAppHeader
    :role="props.role"
    variant="public"
    :user="props.user"
    :brand-subtitle="props.brandSubtitle"
    :loading="props.loading"
    :disabled="props.disabled"
    @toggle-mobile-menu="emit('toggle-mobile-menu')"
    @logout="emit('logout')"
  >
    <template v-if="$slots.actions" #actions>
      <slot name="actions" />
    </template>
    <template v-if="$slots.user" #user="slotProps">
      <slot name="user" v-bind="slotProps" />
    </template>
  </NavigationAppHeader>
</template>