<script setup lang="ts">
export type ModalSize = 'sm' | 'md' | 'lg' | 'xl'

export interface Props {
  title?: string
  description?: string
  size?: ModalSize
  closeOnBackdrop?: boolean
  closeOnEsc?: boolean
  showCloseButton?: boolean
  disabled?: boolean
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md',
  closeOnBackdrop: true,
  closeOnEsc: true,
  showCloseButton: true,
  disabled: false,
  loading: false,
})

const isOpen = defineModel<boolean>({ default: false })

const emit = defineEmits<{
  close: []
}>()

const titleId = useId()
const descriptionId = useId()

const isLocked = computed(() => props.disabled || props.loading)

const sizeClasses: Record<ModalSize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
}

const close = (): void => {
  if (isLocked.value || !isOpen.value) return
  isOpen.value = false
  emit('close')
}

const handleBackdropClick = (): void => {
  if (!props.closeOnBackdrop) return
  close()
}

const handleKeydown = (event: KeyboardEvent): void => {
  if (event.key === 'Escape' && props.closeOnEsc && isOpen.value) {
    close()
  }
}

watch(isOpen, (open) => {
  if (!import.meta.client) return
  document.body.style.overflow = open ? 'hidden' : ''
})

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
  if (import.meta.client) {
    document.body.style.overflow = ''
  }
})
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="isOpen"
        class="fixed inset-0 z-50 flex items-center justify-center bg-[#2B3543]/50 p-4 backdrop-blur-[1px]"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="props.title || $slots.header ? titleId : undefined"
        :aria-describedby="props.description ? descriptionId : undefined"
        :aria-busy="props.loading"
        @click.self="handleBackdropClick"
      >
        <div
          :class="[
            'relative flex max-h-[90vh] w-full flex-col overflow-hidden rounded-xl border border-[#E2E6EC] bg-white shadow-xl',
            sizeClasses[props.size],
          ]"
        >
          <!-- Header -->
          <div
            v-if="props.title || props.description || $slots.header || props.showCloseButton"
            class="flex items-start justify-between gap-4 border-b border-[#E2E6EC] px-6 py-4"
          >
            <div class="min-w-0 flex-1">
              <slot name="header" :title-id="titleId">
                <h3
                  v-if="props.title"
                  :id="titleId"
                  class="text-base font-semibold text-[#2B3543]"
                >
                  {{ props.title }}
                </h3>
                <p
                  v-if="props.description"
                  :id="descriptionId"
                  class="mt-1 text-sm text-gray-500"
                >
                  {{ props.description }}
                </p>
              </slot>
            </div>

            <button
              v-if="props.showCloseButton"
              type="button"
              aria-label="Close modal"
              :disabled="isLocked"
              :class="[
                'rounded-lg p-1.5 text-gray-400 transition-colors focus:outline-none focus:ring-2 focus:ring-[#2B3543]/30',
                isLocked
                  ? 'cursor-not-allowed opacity-40'
                  : 'cursor-pointer hover:bg-gray-100 hover:text-[#2B3543]',
              ]"
              @click="close"
            >
              <svg class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path
                  d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z"
                />
              </svg>
            </button>
          </div>

          <!-- Body -->
          <div class="relative flex-1 overflow-y-auto px-6 py-5 text-sm text-gray-700">
            <slot />

            <!-- Loading Overlay -->
            <div
              v-if="props.loading"
              class="absolute inset-0 z-10 flex items-center justify-center bg-white/75 backdrop-blur-[1px]"
              role="status"
              aria-label="Loading"
            >
              <span
                class="h-6 w-6 animate-spin rounded-full border-2 border-[#E2E6EC] border-t-[#2B3543]"
              />
            </div>
          </div>

          <!-- Actions / Footer -->
          <div
            v-if="$slots.actions"
            class="flex flex-wrap items-center justify-end gap-3 border-t border-[#E2E6EC] bg-[#F8F7F4]/60 px-6 py-4"
          >
            <slot name="actions" :close="close" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>