<script setup lang="ts">
import type { HousekeepingTask } from '~/types/housekeeping'

const props = defineProps<{ task: HousekeepingTask }>()
const emit = defineEmits<{
  open: [taskId: string]
  start: [taskId: string]
  complete: [taskId: string]
}>()

const priorityClasses = computed(() => ({
  LOW: 'bg-slate-100 text-slate-600',
  NORMAL: 'bg-blue-50 text-blue-700',
  HIGH: 'bg-amber-50 text-amber-800',
  URGENT: 'bg-rose-50 text-rose-700',
}[props.task.priority]))

const statusClasses = computed(() => ({
  PENDING: 'bg-slate-100 text-slate-700',
  IN_PROGRESS: 'bg-blue-50 text-blue-700',
  COMPLETED: 'bg-emerald-50 text-emerald-700',
}[props.task.status]))

const statusLabel = computed(() => ({
  PENDING: 'Pending',
  IN_PROGRESS: 'In progress',
  COMPLETED: 'Completed',
}[props.task.status]))
</script>

<template>
  <article class="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-slate-300 hover:shadow-md">
    <div class="flex items-start justify-between gap-3">
      <div class="min-w-0">
        <p class="text-xs font-semibold text-slate-400">{{ task.reference }}</p>
        <h3 class="mt-1 truncate text-base font-semibold text-[#172b43]">{{ task.taskType }}</h3>
      </div>
      <span class="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold" :class="priorityClasses">
        {{ task.priority }}
      </span>
    </div>

    <div class="mt-4 flex items-center gap-3 rounded-lg bg-[#f8f7f4] p-3">
      <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-[#203750] shadow-sm">
        <Icon name="lucide:door-open" class="h-5 w-5" />
      </span>
      <div class="min-w-0 flex-1">
        <p class="font-semibold text-slate-800">Room {{ task.roomNumber }}</p>
        <p class="truncate text-xs text-slate-500">{{ task.roomType }} · Floor {{ task.floor }}</p>
      </div>
      <span class="shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold" :class="statusClasses">
        {{ statusLabel }}
      </span>
    </div>

    <p class="mt-3 line-clamp-2 min-h-10 text-sm leading-5 text-slate-600">{{ task.description }}</p>

    <div class="mt-4 flex items-center justify-between text-xs text-slate-500">
      <span class="inline-flex items-center gap-1.5">
        <Icon name="lucide:clock-3" class="h-3.5 w-3.5" />
        Due by {{ task.dueBy }}
      </span>
      <span>{{ task.progressPercent }}% complete</span>
    </div>
    <div class="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
      <div
        class="h-full rounded-full bg-emerald-600 transition-all"
        :style="{ width: `${task.progressPercent}%` }"
      />
    </div>

    <div class="mt-4 flex gap-2 border-t border-slate-100 pt-3">
      <button
        type="button"
        class="flex-1 cursor-pointer rounded-md border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        @click="emit('open', task.id)"
      >
        View details
      </button>
      <button
        v-if="task.status === 'PENDING'"
        type="button"
        class="flex-1 cursor-pointer rounded-md bg-[#203750] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#172b43] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        @click="emit('start', task.id)"
      >
        Start task
      </button>
      <button
        v-else-if="task.status === 'IN_PROGRESS'"
        type="button"
        class="flex-1 cursor-pointer rounded-md bg-emerald-700 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
        @click="emit('complete', task.id)"
      >
        Complete
      </button>
      <span v-else class="flex flex-1 items-center justify-center gap-1 text-xs font-semibold text-emerald-700">
        <Icon name="lucide:check" class="h-4 w-4" />
        Finished
      </span>
    </div>
  </article>
</template>
