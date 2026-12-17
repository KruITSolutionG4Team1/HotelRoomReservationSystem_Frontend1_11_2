<script setup lang="ts">
import type { UserMenuItem, UserNavProfile } from '~/types/navigation'

export type DropdownPlacement = 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'
export type UserDropdownVariant = 'staff' | 'pill'

interface Props {
  user?: UserNavProfile | null
  items?: UserMenuItem[]
  variant?: UserDropdownVariant
  placement?: DropdownPlacement
  hideDetailsOnMobile?: boolean
  loading?: boolean
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  user: null,
  items: () => [],
  variant: 'staff',
  placement: 'bottom-right',
  hideDetailsOnMobile: true,
  loading: false,
  disabled: false,
})

const emit = defineEmits<{
  select: [item: UserMenuItem]
  logout: []
}>()

const isOpen = ref(false)
const containerRef = ref<HTMLElement | null>(null)
const isLocked = computed(() => props.disabled || props.loading)

const initials = computed(() => {
  const name = props.user?.name?.trim()
  if (!name) return 'SZ'
  const parts = name.split(/\s+/).filter(Boolean)
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase()
  return `${parts[0]![0] ?? ''}${parts[parts.length - 1]![0] ?? ''}`.toUpperCase()
})

const placementClasses: Record<DropdownPlacement, string> = {
  'bottom-right': 'right-0 top-full mt-2 origin-top-right',
  'bottom-left': 'left-0 top-full mt-2 origin-top-left',
  'top-right': 'right-0 bottom-full mb-2 origin-bottom-right',
  'top-left': 'left-0 bottom-full mb-2 origin-bottom-left',
}

const toggleMenu = (): void => {
  if (isLocked.value) return
  isOpen.value = !isOpen.value
}

const closeMenu = (): void => {
  isOpen.value = false
}

const handleItemClick = (item: UserMenuItem): void => {
  if (isLocked.value || item.disabled) return
  closeMenu()
  emit('select', item)
  if (item.key === 'logout') {
    emit('logout')
  }
}

const handleOutsideClick = (event: MouseEvent): void => {
  if (!isOpen.value || !containerRef.value) return
  if (!containerRef.value.contains(event.target as Node)) {
    closeMenu()
  }
}

const handleKeydown = (event: KeyboardEvent): void => {
  if (event.key === 'Escape' && isOpen.value) {
    closeMenu()
  }
}

watch(isLocked, (locked) => {
  if (locked) closeMenu()
})

onMounted(() => {
  document.addEventListener('click', handleOutsideClick)
  document.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleOutsideClick)
  document.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <div
    ref="containerRef"
    class="relative inline-block text-left"
    :aria-busy="props.loading"
    :aria-disabled="props.disabled"
  >
    <div
      v-if="props.loading"
      class="flex items-center gap-2 rounded-full border border-[#E2E6EC] bg-white px-2.5 py-1.5"
      role="status"
      aria-label="Loading user menu"
    >
      <span class="h-7 w-7 animate-pulse rounded-full bg-[#E2E6EC]" />
      <span class="hidden h-3 w-20 animate-pulse rounded bg-[#E2E6EC] sm:block" />
    </div>

    <button
      v-else-if="props.variant === 'pill'"
      type="button"
      aria-haspopup="menu"
      :aria-expanded="isOpen"
      :disabled="isLocked"
      :class="[
        'inline-flex h-9 items-center gap-2 rounded-full border border-[#E2E6EC] bg-white px-4 text-xs font-semibold text-[#2B3543] transition-colors hover:bg-[#F8F7F4] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2B3543]/30 sm:text-sm',
        props.disabled ? 'pointer-events-none cursor-not-allowed opacity-60' : 'cursor-pointer',
      ]"
      @click="toggleMenu"
    >
      <span class="max-w-32 truncate">{{ props.user?.name || 'Guest' }}</span>
      <Icon
        name="lucide:chevron-down"
        :class="['h-4 w-4 shrink-0 text-gray-500 transition-transform duration-150', isOpen ? 'rotate-180' : '']"
        aria-hidden="true"
      />
    </button>

    <button
      v-else
      type="button"
      aria-haspopup="menu"
      :aria-expanded="isOpen"
      :disabled="isLocked"
      :class="[
        'inline-flex items-center gap-2.5 rounded-lg px-2 py-1 text-left transition-colors hover:bg-[#F8F7F4] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2B3543]/30',
        props.disabled ? 'pointer-events-none cursor-not-allowed opacity-60' : 'cursor-pointer',
      ]"
      @click="toggleMenu"
    >
      <img
        v-if="props.user?.avatar"
        :src="props.user.avatar"
        :alt="props.user.name"
        class="h-8 w-8 shrink-0 rounded-full border border-[#E2E6EC] object-cover"
      />
      <span
        v-else
        class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#2B3543] text-xs font-semibold text-white"
        aria-hidden="true"
      >
        {{ initials }}
      </span>

      <span
        v-if="props.user?.name"
        :class="[
          'max-w-36 truncate text-xs font-semibold text-[#2B3543] sm:text-sm',
          props.hideDetailsOnMobile ? 'hidden sm:inline' : 'inline',
        ]"
      >
        {{ props.user.name }}
      </span>
    </button>

    <Transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="scale-95 opacity-0"
      enter-to-class="scale-100 opacity-100"
      leave-active-class="transition duration-100 ease-in"
      leave-from-class="scale-100 opacity-100"
      leave-to-class="scale-95 opacity-0"
    >
      <div
        v-if="isOpen"
        role="menu"
        aria-orientation="vertical"
        :class="[
          'absolute z-40 w-56 rounded-xl border border-[#E2E6EC] bg-white py-1.5 shadow-lg',
          placementClasses[props.placement],
        ]"
      >
        <div v-if="props.user" class="border-b border-[#E2E6EC] px-3.5 py-2.5">
          <p class="truncate text-sm font-semibold text-[#2B3543]">
            {{ props.user.name }}
          </p>
          <p v-if="props.user.email || props.user.roleLabel" class="truncate text-xs text-gray-500">
            {{ props.user.email || props.user.roleLabel }}
          </p>
        </div>

        <div class="py-1">
          <template v-for="item in props.items" :key="item.key">
            <div v-if="item.dividerBefore" class="my-1 border-t border-[#E2E6EC]" role="separator" />

            <NuxtLink
              v-if="item.to && !item.disabled"
              :to="item.to"
              role="menuitem"
              :class="[
                'flex w-full items-center gap-2.5 px-3.5 py-2 text-sm font-medium transition-colors',
                item.danger
                  ? 'text-[#DC2626] hover:bg-[#DC2626]/5'
                  : 'text-[#2B3543] hover:bg-[#F8F7F4]',
              ]"
              @click="handleItemClick(item)"
            >
              <Icon v-if="item.icon" :name="item.icon" class="h-4 w-4 shrink-0" aria-hidden="true" />
              <span class="truncate">{{ item.label }}</span>
            </NuxtLink>

            <button
              v-else
              type="button"
              role="menuitem"
              :disabled="item.disabled"
              :class="[
                'flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-sm font-medium transition-colors',
                item.disabled
                  ? 'cursor-not-allowed text-gray-400 opacity-50'
                  : item.danger
                    ? 'cursor-pointer text-[#DC2626] hover:bg-[#DC2626]/5'
                    : 'cursor-pointer text-[#2B3543] hover:bg-[#F8F7F4]',
              ]"
              @click="handleItemClick(item)"
            >
              <Icon v-if="item.icon" :name="item.icon" class="h-4 w-4 shrink-0" aria-hidden="true" />
              <span class="truncate">{{ item.label }}</span>
            </button>
          </template>
        </div>
      </div>
    </Transition>
  </div>
</template>