<script setup lang="ts">
interface Props {
  roomNumber: string
  roomType: string
  floor: string
  taskCount: number
  latestTask?: string
  latestStatus?: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED'
}

const props = withDefaults(defineProps<Props>(), {
  latestTask: '',
  latestStatus: 'PENDING',
})

const statusLabel = computed(() => ({
  PENDING: 'Pending',
  IN_PROGRESS: 'In progress',
  COMPLETED: 'Completed',
}[props.latestStatus]))

const emit = defineEmits<{
  report: [roomNumber: string]
}>()
</script>

<template>
  <article class="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
    <div class="flex items-start justify-between gap-3">
      <div class="flex items-center gap-3">
        <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f4efe6] text-[#203750]">
          <Icon name="lucide:bed-double" class="h-5 w-5" />
        </span>
        <div>
          <h2 class="font-semibold text-[#172b43]">Room {{ roomNumber }}</h2>
          <p class="mt-0.5 text-xs text-slate-500">{{ roomType }} · Floor {{ floor }}</p>
        </div>
      </div>
      <span class="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
        {{ taskCount }} {{ taskCount === 1 ? 'task' : 'tasks' }}
      </span>
    </div>

    <div v-if="latestTask" class="mt-4 rounded-lg bg-slate-50 p-3">
      <p class="text-[11px] font-medium uppercase tracking-wide text-slate-400">Latest task</p>
      <p class="mt-1 text-sm font-medium text-slate-700">{{ latestTask }}</p>
      <p class="mt-1 text-xs text-slate-500">Status: {{ statusLabel }}</p>
    </div>

    <button
      type="button"
      class="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
      @click="emit('report', roomNumber)"
    >
      <Icon name="lucide:triangle-alert" class="h-4 w-4" />
      Report room problem
    </button>
  </article>
</template>
