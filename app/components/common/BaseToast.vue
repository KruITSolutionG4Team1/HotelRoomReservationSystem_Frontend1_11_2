<script setup lang="ts">
import type { Toast } from '~/types/toast'

defineProps<{
  toast: Toast
}>()

const emit = defineEmits<{
  close: [id: number]
}>()

const variantClasses: Record<Toast['type'], { card: string; dot: string; badge: string }> = {
  success: {
    card: 'border-emerald-200 bg-[#FAF9F6] text-slate-800',
    dot: 'bg-emerald-600',
    badge: 'text-emerald-700 bg-emerald-50',
  },
  error: {
    card: 'border-rose-200 bg-[#FAF9F6] text-slate-800',
    dot: 'bg-rose-600',
    badge: 'text-rose-700 bg-rose-50',
  },
  warning: {
    card: 'border-amber-200 bg-[#FAF9F6] text-slate-800',
    dot: 'bg-amber-500',
    badge: 'text-amber-800 bg-amber-50',
  },
  info: {
    card: 'border-slate-200 bg-[#FAF9F6] text-slate-800',
    dot: 'bg-slate-800',
    badge: 'text-slate-700 bg-slate-100',
  },
}
</script>

<template>
  <div
    role="status"
    :class="variantClasses[toast.type].card"
    class="pointer-events-auto flex items-start justify-between gap-3 rounded-xl border p-4 shadow-md"
  >
    <div class="flex items-start gap-2.5">
      <span
        :class="variantClasses[toast.type].dot"
        class="mt-1.5 h-2 w-2 shrink-0 rounded-full"
      />
      <div>
        <span
          :class="variantClasses[toast.type].badge"
          class="mb-1 inline-block rounded px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide"
        >
          {{ toast.type }}
        </span>
        <p class="text-sm font-medium leading-snug">{{ toast.message }}</p>
      </div>
    </div>

    <button
      type="button"
      aria-label="Close toast"
      class="rounded px-1.5 py-0.5 text-xs font-semibold text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
      @click="emit('close', toast.id)"
    >
      ✕
    </button>
  </div>
</template>