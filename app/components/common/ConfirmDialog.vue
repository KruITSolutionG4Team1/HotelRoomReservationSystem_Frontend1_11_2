<script setup lang="ts">
import type { ButtonVariant } from './BaseButton.vue'

export type ConfirmDialogVariant = 'danger' | 'warning' | 'primary' | 'secondary'

interface Props {
  title?: string
  message?: string
  variant?: ConfirmDialogVariant
  confirmText?: string
  cancelText?: string
  showCloseButton?: boolean
  closeOnConfirm?: boolean
  closeOnBackdrop?: boolean
  disabled?: boolean
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Are you sure?',
  message: 'This action cannot be undone.',
  variant: 'danger',
  confirmText: 'Confirm',
  cancelText: 'Cancel',
  showCloseButton: true,
  closeOnConfirm: false,
  closeOnBackdrop: true,
  disabled: false,
  loading: false,
})

const isOpen = defineModel<boolean>({ default: false })

const emit = defineEmits<{
  confirm: []
  cancel: []
}>()

const isLocked = computed(() => props.disabled || props.loading)

const confirmButtonVariantMap: Record<ConfirmDialogVariant, ButtonVariant> = {
  danger: 'danger',
  warning: 'primary',
  primary: 'primary',
  secondary: 'secondary',
}

const iconWrapperClasses: Record<ConfirmDialogVariant, string> = {
  danger: 'bg-[#DC2626]/10 text-[#DC2626]',
  warning: 'bg-amber-100 text-amber-700',
  primary: 'bg-[#2B3543]/10 text-[#2B3543]',
  secondary: 'bg-[#1C7A3B]/10 text-[#1C7A3B]',
}

const handleCancel = (): void => {
  if (isLocked.value) return
  emit('cancel')
  isOpen.value = false
}

const handleConfirm = (): void => {
  if (isLocked.value) return
  emit('confirm')
  if (props.closeOnConfirm) {
    isOpen.value = false
  }
}

const handleModalClose = (): void => {
  emit('cancel')
}
</script>

<template>
  <CommonBaseModal
    v-model="isOpen"
    size="sm"
    :close-on-backdrop="props.closeOnBackdrop"
    :show-close-button="false"
    :disabled="isLocked"
    @close="handleModalClose"
  >
    <div class="flex items-start gap-4">
      <!-- Status Icon -->
      <div
        :class="[
          'flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
          iconWrapperClasses[props.variant],
        ]"
        aria-hidden="true"
      >
        <slot name="icon">
          <!-- Danger / Warning Icon -->
          <Icon
            v-if="props.variant === 'danger' || props.variant === 'warning'"
            name="material-symbols:warning-outline-rounded"
            class="h-5 w-5"
          />

          <!-- Secondary / Success Icon -->
          <Icon
            v-else-if="props.variant === 'secondary'"
            name="ix:success"
            class="h-5 w-5"
          />

          <!-- Primary / Info Icon -->
          <Icon
            v-else
            name="material-symbols:info-outline-rounded"
            class="h-5 w-5"
          />
        </slot>
      </div>

      <!-- Content -->
      <div class="min-w-0 flex-1">
        <div class="flex items-start justify-between gap-2">
          <h3 class="text-base font-semibold text-[#2B3543]">
            {{ props.title }}
          </h3>

          <button
            v-if="props.showCloseButton"
            type="button"
            aria-label="Close dialog"
            :disabled="isLocked"
            :class="[
              '-mr-1.5 -mt-1 inline-flex shrink-0 items-center justify-center rounded-lg p-1 text-gray-400 transition-colors focus:outline-none focus:ring-2 focus:ring-[#2B3543]/30',
              isLocked
                ? 'cursor-not-allowed opacity-40'
                : 'cursor-pointer hover:bg-gray-100 hover:text-[#2B3543]',
            ]"
            @click="handleCancel"
          >
            <Icon name="material-symbols:close" class="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div class="mt-1.5 text-sm leading-relaxed text-gray-600">
          <slot>{{ props.message }}</slot>
        </div>
      </div>
    </div>

    <template #actions>
      <CommonBaseButton
        variant="outline"
        size="md"
        :disabled="isLocked"
        @click="handleCancel"
      >
        {{ props.cancelText }}
      </CommonBaseButton>

      <CommonBaseButton
        :variant="confirmButtonVariantMap[props.variant]"
        size="md"
        :disabled="props.disabled"
        :loading="props.loading"
        @click="handleConfirm"
      >
        {{ props.confirmText }}
      </CommonBaseButton>
    </template>
  </CommonBaseModal>
</template>