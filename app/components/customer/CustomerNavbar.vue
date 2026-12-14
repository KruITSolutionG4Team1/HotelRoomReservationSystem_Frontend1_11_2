<script setup lang="ts">
import type { UserNavProfile } from '~/types/navigation'

const props = withDefaults(
  defineProps<{
    role?: 'public' | 'customer'
    user?: UserNavProfile | null
    loading?: boolean
    disabled?: boolean
  }>(),
  {
    role: 'customer',
    user: null,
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
    :loading="props.loading"
    :disabled="props.disabled"
    @toggle-mobile-menu="emit('toggle-mobile-menu')"
    @logout="emit('logout')"
  >
    <template v-if="$slots.actions" #actions>
      <slot name="actions" />
    </template>
  </NavigationAppHeader>
</template>