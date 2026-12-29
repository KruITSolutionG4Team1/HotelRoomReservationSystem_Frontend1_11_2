<script setup lang="ts">
import type { HousekeepingTask, HousekeepingTaskStatus } from '~/types/housekeeping'

const props = defineProps<{ tasks: HousekeepingTask[] }>()
const emit = defineEmits<{
  open: [taskId: string]
  start: [taskId: string]
  complete: [taskId: string]
}>()

const columns: Array<{ status: HousekeepingTaskStatus; title: string; tone: string }> = [
  { status: 'PENDING', title: 'Pending', tone: 'bg-slate-200' },
  { status: 'IN_PROGRESS', title: 'In progress', tone: 'bg-blue-200' },
  { status: 'COMPLETED', title: 'Completed', tone: 'bg-emerald-200' },
]

const tasksFor = (status: HousekeepingTaskStatus) =>
  props.tasks.filter((task) => task.status === status)
</script>

<template>
  <section class="grid gap-4 xl:grid-cols-3">
    <div v-for="column in columns" :key="column.status" class="min-w-0 rounded-xl bg-slate-100/70 p-3 sm:p-4">
      <header class="mb-3 flex items-center justify-between gap-3 px-1">
        <h2 class="flex items-center gap-2 text-sm font-semibold text-[#172b43]">
          <span class="h-2.5 w-2.5 rounded-full" :class="column.tone" />
          {{ column.title }}
        </h2>
        <span class="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-slate-600">
          {{ tasksFor(column.status).length }}
        </span>
      </header>

      <div v-if="tasksFor(column.status).length" class="space-y-3">
        <HousekeepingCleaningTaskCard
          v-for="task in tasksFor(column.status)"
          :key="task.id"
          :task="task"
          @open="emit('open', $event)"
          @start="emit('start', $event)"
          @complete="emit('complete', $event)"
        />
      </div>
      <div v-else class="rounded-lg border border-dashed border-slate-300 bg-white/70 px-4 py-8 text-center text-xs text-slate-500">
        No {{ column.title.toLowerCase() }} tasks
      </div>
    </div>
  </section>
</template>
