<script setup lang="ts">
import { useToast, type ToastItem, type ToastVariant } from '~/composables/useToast'

export type ToastPosition =
  | 'top-right'
  | 'top-left'
  | 'top-center'
  | 'bottom-right'
  | 'bottom-left'
  | 'bottom-center'

interface Props {
  position?: ToastPosition
  maxToasts?: number
  pauseOnHover?: boolean
  teleport?: boolean
  disabled?: boolean
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  position: 'top-right',
  maxToasts: 5,
  pauseOnHover: true,
  teleport: true,
  disabled: false,
  loading: false,
})

const emit = defineEmits<{
  dismiss: [id: string]
  action: [toast: ToastItem]
}>()

const { toasts, dismiss, pause, resume } = useToast()

const visibleToasts = computed<ToastItem[]>(() => {
  const sliced = toasts.value.slice(-props.maxToasts)
  return props.position.startsWith('top') ? [...sliced].reverse() : sliced
})

const isToastDisabled = (toast: ToastItem): boolean =>
  Boolean(props.disabled || toast.disabled)

const isToastLoading = (toast: ToastItem): boolean =>
  Boolean(props.loading || toast.loading)

const isToastLocked = (toast: ToastItem): boolean =>
  isToastDisabled(toast) || isToastLoading(toast)

const handleDismiss = (toast: ToastItem): void => {
  if (isToastDisabled(toast)) return
  dismiss(toast.id)
  emit('dismiss', toast.id)
}

const handleAction = (toast: ToastItem): void => {
  if (isToastLocked(toast)) return
  toast.onAction?.()
  emit('action', toast)
}

const handlePause = (toast: ToastItem): void => {
  if (!props.pauseOnHover || isToastLocked(toast)) return
  pause(toast.id)
}

const handleResume = (toast: ToastItem): void => {
  if (!props.pauseOnHover || isToastLocked(toast)) return
  resume(toast.id)
}

// Responsive: full-width with safe margins on mobile, anchored corner/center on sm+
const positionClasses: Record<ToastPosition, string> = {
  'top-right': 'top-4 inset-x-4 sm:left-auto sm:right-6 sm:w-96',
  'top-left': 'top-4 inset-x-4 sm:right-auto sm:left-6 sm:w-96',
  'top-center': 'top-4 inset-x-4 sm:left-1/2 sm:right-auto sm:w-96 sm:-translate-x-1/2',
  'bottom-right': 'bottom-4 inset-x-4 sm:left-auto sm:right-6 sm:w-96',
  'bottom-left': 'bottom-4 inset-x-4 sm:right-auto sm:left-6 sm:w-96',
  'bottom-center': 'bottom-4 inset-x-4 sm:left-1/2 sm:right-auto sm:w-96 sm:-translate-x-1/2',
}

const defaultIcons: Record<ToastVariant, string> = {
  info: 'material-symbols:info-outline-rounded',
  success: 'material-symbols:check-circle-outline-rounded',
  warning: 'material-symbols:warning-amber-rounded',
  error: 'material-symbols:error-outline-rounded',
}

const accentBarClasses: Record<ToastVariant, string> = {
  info: 'bg-[#2B3543]',
  success: 'bg-[#1C7A3B]',
  warning: 'bg-amber-500',
  error: 'bg-[#DC2626]',
}

const iconWrapperClasses: Record<ToastVariant, string> = {
  info: 'bg-[#2B3543]/10 text-[#2B3543]',
  success: 'bg-[#1C7A3B]/10 text-[#1C7A3B]',
  warning: 'bg-amber-100 text-amber-700',
  error: 'bg-[#DC2626]/10 text-[#DC2626]',
}
</script>

<template>
  <ClientOnly>
    <Teleport to="body" :disabled="!props.teleport">
      <div
        aria-label="Notifications"
        :aria-busy="props.loading"
        :aria-disabled="props.disabled"
        :class="[
          'pointer-events-none fixed z-50 flex flex-col gap-2.5',
          positionClasses[props.position],
        ]"
      >
        <TransitionGroup
          enter-active-class="transition duration-200 ease-out"
          enter-from-class="translate-y-2 opacity-0 scale-95"
          enter-to-class="translate-y-0 opacity-100 scale-100"
          leave-active-class="transition duration-150 ease-in"
          leave-from-class="translate-y-0 opacity-100 scale-100"
          leave-to-class="translate-y-2 opacity-0 scale-95"
          move-class="transition-transform duration-200 ease-out"
        >
          <div
            v-for="toast in visibleToasts"
            :key="toast.id"
            :role="toast.variant === 'error' ? 'alert' : 'status'"
            :aria-live="toast.variant === 'error' ? 'assertive' : 'polite'"
            :aria-busy="isToastLoading(toast)"
            :aria-disabled="isToastDisabled(toast)"
            :class="[
              'pointer-events-auto relative flex w-full overflow-hidden rounded-xl border border-[#E2E6EC] bg-white shadow-lg transition-opacity',
              isToastDisabled(toast) ? 'pointer-events-none select-none opacity-60' : '',
            ]"
            @mouseenter="handlePause(toast)"
            @mouseleave="handleResume(toast)"
            @focusin="handlePause(toast)"
            @focusout="handleResume(toast)"
          >
            <!-- Left Semantic Accent Bar -->
            <span
              :class="['w-1 shrink-0', accentBarClasses[toast.variant]]"
              aria-hidden="true"
            />

            <!-- Toast Body -->
            <div class="flex min-w-0 flex-1 items-start gap-3 p-3.5 sm:p-4">
              <!-- Leading Icon or Loading Spinner -->
              <div
                :class="[
                  'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
                  iconWrapperClasses[toast.variant],
                ]"
                aria-hidden="true"
              >
                <span
                  v-if="isToastLoading(toast)"
                  class="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
                />
                <slot v-else name="icon" :toast="toast" :variant="toast.variant">
                  <Icon
                    :name="toast.icon || defaultIcons[toast.variant]"
                    class="h-4.5 w-4.5"
                  />
                </slot>
              </div>

              <!-- Title, Description & Optional Action -->
              <div class="min-w-0 flex-1">
                <slot
                  :toast="toast"
                  :dismiss="() => handleDismiss(toast)"
                  :disabled="isToastDisabled(toast)"
                  :loading="isToastLoading(toast)"
                >
                  <p class="text-sm font-semibold leading-snug text-[#2B3543]">
                    {{ toast.title }}
                  </p>
                  <p
                    v-if="toast.description"
                    class="mt-0.5 text-xs leading-relaxed text-gray-600"
                  >
                    {{ toast.description }}
                  </p>
                </slot>

                <div
                  v-if="toast.actionLabel || $slots.action"
                  class="mt-2.5 flex flex-wrap items-center gap-2"
                >
                  <slot
                    name="action"
                    :toast="toast"
                    :trigger-action="() => handleAction(toast)"
                    :dismiss="() => handleDismiss(toast)"
                    :disabled="isToastDisabled(toast)"
                    :loading="isToastLoading(toast)"
                  >
                    <CommonBaseButton
                      v-if="toast.actionLabel"
                      size="sm"
                      variant="outline"
                      :disabled="isToastDisabled(toast)"
                      :loading="isToastLoading(toast)"
                      @click="handleAction(toast)"
                    >
                      {{ toast.actionLabel }}
                    </CommonBaseButton>
                  </slot>
                </div>
              </div>

              <!-- Dismiss Button -->
              <CommonBaseButton
                v-if="toast.closable"
                variant="danger"
                size="sm"
                aria-label="Dismiss notification"
                :disabled="isToastDisabled(toast)"
                class="-mr-1.5 -mt-1 shrink-0 px-1.5! py-1.5! text-gray-400 hover:text-[#2B3543]"
                @click="handleDismiss(toast)"
              >
                <Icon name="material-symbols:close" class="h-4 w-4" aria-hidden="true" />
              </CommonBaseButton>
            </div>
          </div>
        </TransitionGroup>
      </div>
    </Teleport>
  </ClientOnly>
</template>