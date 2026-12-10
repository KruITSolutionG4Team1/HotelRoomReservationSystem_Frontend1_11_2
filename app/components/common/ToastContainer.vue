<script setup lang="ts">
import type { ToastType } from '~/types/toast'

const { toasts, remove } = useToast()

const stylesByType: Record<
  ToastType,
  {
    card: string
    accentBar: string
    badge: string
    label: string
  }
> = {
  success: {
    card: 'border-emerald-200/80 bg-[#FAF9F6] text-slate-800',
    accentBar: 'bg-emerald-600',
    badge: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
    label: 'Confirmed',
  },
  error: {
    card: 'border-rose-200/80 bg-[#FAF9F6] text-slate-800',
    accentBar: 'bg-rose-600',
    badge: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200',
    label: 'Error',
  },
  warning: {
    card: 'border-amber-200/90 bg-[#FAF9F6] text-slate-800',
    accentBar: 'bg-amber-500',
    badge: 'bg-amber-50 text-amber-800 ring-1 ring-amber-200',
    label: 'Notice',
  },
  info: {
    card: 'border-slate-200 bg-[#FAF9F6] text-slate-800',
    accentBar: 'bg-slate-800',
    badge: 'bg-slate-100 text-slate-700 ring-1 ring-slate-200',
    label: 'Update',
  },
}
</script>

<template>
  <Teleport to="body">
    <div
      class="pointer-events-none fixed top-5 right-5 z-50 flex w-full max-w-sm flex-col gap-3"
      aria-live="polite"
      aria-atomic="false"
    >
      <TransitionGroup
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="translate-y-2 opacity-0 sm:translate-x-4 sm:translate-y-0"
        enter-to-class="translate-y-0 opacity-100 sm:translate-x-0"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div
          v-for="toast in toasts"
          :key="toast.id"
          role="status"
          :class="stylesByType[toast.type].card"
          class="pointer-events-auto relative flex items-start gap-3 overflow-hidden rounded-xl border p-4 shadow-lg backdrop-blur-sm"
        >
          <!-- Left luxury accent strip -->
          <span
            :class="stylesByType[toast.type].accentBar"
            class="mt-0.5 h-10 w-1 shrink-0 rounded-full"
          />

          <div class="min-w-0 flex-1">
            <div class="mb-1 flex items-center gap-2">
              <span
                :class="stylesByType[toast.type].badge"
                class="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium tracking-wide uppercase"
              >
                {{ stylesByType[toast.type].label }}
              </span>
            </div>
            <p class="text-sm leading-snug font-medium text-slate-800">
              {{ toast.message }}
            </p>
          </div>

          <button
            type="button"
            aria-label="Dismiss notification"
            class="rounded-md px-1.5 py-0.5 text-sm font-medium text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            @click="remove(toast.id)"
          >
            ✕
          </button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>