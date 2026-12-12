<<script setup lang="ts">
import { type ToastPosition } from '~/components/common/ BaseToast.vue'

definePageMeta({
  layout: false,
})

const toast = useToast()

const position = ref<ToastPosition>('top-right')
const isToastDisabled = ref(false)
const isToastLoading = ref(false)

const positions: ToastPosition[] = [
  'top-right',
  'top-left',
  'top-center',
  'bottom-right',
  'bottom-left',
  'bottom-center',
]

const triggerSuccess = (): void => {
  toast.success(
    'Booking Confirmed',
    'Room 304 (Deluxe King Suite) has been assigned to Sokha Dara.',
  )
}

const triggerError = (): void => {
  toast.error(
    'Payment Failed',
    'Unable to verify card authorization. Please retry or switch payment method.',
    {
      actionLabel: 'Retry',
      onAction: () => {
        toast.info('Retrying Payment', 'Reconnecting to payment terminal...')
      },
    },
  )
}

const triggerWarning = (): void => {
  toast.warning(
    'Late Check-out Requested',
    'Room 208 requested a 2:00 PM check-out. Housekeeping schedule may shift.',
  )
}

const triggerInfo = (): void => {
  toast.info(
    'Shift Handover Ready',
    'Front Desk afternoon notes have been updated by the morning team.',
  )
}

const triggerAsyncLoading = (): void => {
  const id = toast.loading(
    'Updating Room Status...',
    'Syncing Floor 3 housekeeping updates.',
  )

  setTimeout(() => {
    toast.update(id, {
      title: 'Room Status Updated',
      description: 'All 6 rooms on Floor 3 are now marked Available.',
      variant: 'success',
      loading: false,
      closable: true,
      duration: 4000,
    })
  }, 1800)
}
</script>

<template>
  <main class="min-h-screen bg-[#F8F7F4] py-6">
    <!-- Global Toast Host (normally placed once in app/app.vue) -->
    <CommonBaseToast
      :position="position"
      :disabled="isToastDisabled"
      :loading="isToastLoading"
    />

    <section class="mx-auto max-w-5xl space-y-6 px-4 sm:px-6">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-lg font-semibold text-[#2B3543]">BaseToast Preview</h1>
          <p class="text-xs text-gray-500">
            Hover a toast to pause auto-dismiss; resize to mobile to verify full-width inset layout.
          </p>
        </div>

        <div class="flex flex-wrap gap-2">
          <CommonBaseButton
            size="sm"
            variant="outline"
            @click="isToastLoading = !isToastLoading"
          >
            Force Loading: {{ isToastLoading ? 'On' : 'Off' }}
          </CommonBaseButton>
          <CommonBaseButton
            size="sm"
            variant="outline"
            @click="isToastDisabled = !isToastDisabled"
          >
            Disabled: {{ isToastDisabled ? 'On' : 'Off' }}
          </CommonBaseButton>
          <CommonBaseButton
            size="sm"
            variant="danger"
            @click="toast.clear()"
          >
            Clear All
          </CommonBaseButton>
        </div>
      </div>

      <!-- Trigger Variants -->
      <CommonBaseCard
        title="Notification Triggers"
        subtitle="Test semantic variants, action buttons, and loading-to-success transitions"
      >
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <CommonBaseButton variant="secondary" @click="triggerSuccess">
            Success Toast
          </CommonBaseButton>
          <CommonBaseButton variant="danger" @click="triggerError">
            Error + Action
          </CommonBaseButton>
          <CommonBaseButton variant="outline" @click="triggerWarning">
            Warning Toast
          </CommonBaseButton>
          <CommonBaseButton variant="primary" @click="triggerInfo">
            Info Toast
          </CommonBaseButton>
          <CommonBaseButton variant="outline" @click="triggerAsyncLoading">
            Loading → Done
          </CommonBaseButton>
        </div>
      </CommonBaseCard>

      <!-- Position Switcher -->
      <CommonBaseCard
        title="Toast Position (sm+ Viewports)"
        subtitle="Current anchor position for desktop/tablet screens"
      >
        <div class="flex flex-wrap gap-2">
          <CommonBaseButton
            v-for="pos in positions"
            :key="pos"
            size="sm"
            :variant="position === pos ? 'primary' : 'outline'"
            @click="position = pos"
          >
            {{ pos }}
          </CommonBaseButton>
        </div>
      </CommonBaseCard>
    </section>
  </main>
</template>