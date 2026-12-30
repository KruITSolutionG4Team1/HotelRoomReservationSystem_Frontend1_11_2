<script setup lang="ts">
import { computed, ref } from 'vue'
import { useHousekeepingTasks } from '~/composables/useHousekeepingTasks'
import type { HousekeepingTaskPriority, HousekeepingTaskStatus } from '~/types/housekeeping'

definePageMeta({
  layout: 'housekeeping',
  pageTitle: 'Cleaning Tasks',
  pageSubtitle: 'Your assigned cleaning queue',
})

const route = useRoute()
const { tasks, startTask, completeTask } = useHousekeepingTasks()
const searchQuery = ref('')
const statusFilter = ref<HousekeepingTaskStatus | 'ALL'>('ALL')
const initialPriority = typeof route.query.priority === 'string' ? route.query.priority : 'ALL'
const priorityFilter = ref<HousekeepingTaskPriority | 'ALL'>(
  ['LOW', 'NORMAL', 'HIGH', 'URGENT'].includes(initialPriority)
    ? initialPriority as HousekeepingTaskPriority
    : 'ALL',
)

const filteredTasks = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()

  return tasks.value.filter((task) => {
    const matchesSearch = !query || [task.reference, task.roomNumber, task.roomType, task.taskType]
      .some((value) => value.toLowerCase().includes(query))
    const matchesStatus = statusFilter.value === 'ALL' || task.status === statusFilter.value
    const matchesPriority = priorityFilter.value === 'ALL' || task.priority === priorityFilter.value

    return matchesSearch && matchesStatus && matchesPriority
  })
})

function clearFilters() {
  searchQuery.value = ''
  statusFilter.value = 'ALL'
  priorityFilter.value = 'ALL'
}

function openTask(taskId: string) {
  return navigateTo(`/housekeeping/tasks/${taskId}`)
}
</script>

<template>
  <section class="space-y-5">
    <header class="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p class="text-xs font-semibold uppercase tracking-widest text-[#b08b52]">Housekeeping · Assigned to you</p>
        <h1 class="mt-2 text-2xl font-bold text-[#172b43] sm:text-3xl">Cleaning Tasks</h1>
        <p class="mt-2 text-sm text-slate-600">Open a task to review room details, add notes, and update progress.</p>
      </div>
      <NuxtLink
        to="/housekeeping/report-problem"
        class="inline-flex w-fit items-center gap-2 rounded-md border border-rose-200 bg-white px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
      >
        <Icon name="lucide:triangle-alert" class="h-4 w-4" />
        Report room problem
      </NuxtLink>
    </header>

    <section aria-label="Filter assigned tasks" class="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 xl:grid-cols-[minmax(18rem,1fr)_13rem_13rem_auto] xl:items-end">
      <label class="space-y-1.5">
        <span class="text-xs font-medium text-slate-700">Search tasks</span>
        <span class="relative block">
          <Icon name="lucide:search" class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            v-model="searchQuery"
            type="search"
            placeholder="Task ref, room, or task type"
            class="w-full rounded-md border border-slate-200 py-2.5 pl-9 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/15"
          >
        </span>
      </label>
      <label class="space-y-1.5">
        <span class="text-xs font-medium text-slate-700">Status</span>
        <select v-model="statusFilter" class="w-full rounded-md border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-primary focus:ring-2 focus:ring-primary/15">
          <option value="ALL">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="IN_PROGRESS">In progress</option>
          <option value="COMPLETED">Completed</option>
        </select>
      </label>
      <label class="space-y-1.5">
        <span class="text-xs font-medium text-slate-700">Priority</span>
        <select v-model="priorityFilter" class="w-full rounded-md border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-primary focus:ring-2 focus:ring-primary/15">
          <option value="ALL">All priorities</option>
          <option value="URGENT">Urgent</option>
          <option value="HIGH">High</option>
          <option value="NORMAL">Normal</option>
          <option value="LOW">Low</option>
        </select>
      </label>
      <button type="button" class="h-[42px] rounded-md border border-slate-200 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50" @click="clearFilters">
        Clear filters
      </button>
    </section>

    <div class="flex items-center justify-between gap-3">
      <p class="text-sm text-slate-600"><span class="font-semibold text-slate-800">{{ filteredTasks.length }}</span> assigned tasks</p>
      <NuxtLink to="/housekeeping/completed-tasks" class="text-sm font-semibold text-[#203750] hover:underline">
        View completed tasks
      </NuxtLink>
    </div>

    <HousekeepingTaskKanban
      v-if="filteredTasks.length"
      :tasks="filteredTasks"
      @open="openTask"
      @start="startTask"
      @complete="completeTask"
    />
    <div v-else class="rounded-xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center">
      <Icon name="lucide:clipboard-list" class="mx-auto h-9 w-9 text-slate-300" />
      <h2 class="mt-3 font-semibold text-slate-800">No tasks match these filters</h2>
      <p class="mt-1 text-sm text-slate-500">Clear the filters to see your assigned work.</p>
      <button type="button" class="mt-3 text-sm font-semibold text-[#203750] hover:underline" @click="clearFilters">Clear filters</button>
    </div>

    <p class="text-right text-xs text-slate-400">Preview tasks · Task changes are temporary and are not sent to a server.</p>
  </section>
</template>
