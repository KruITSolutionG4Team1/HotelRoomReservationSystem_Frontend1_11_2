<script setup lang="ts">
import { computed } from 'vue'
import { useHousekeepingTasks } from '~/composables/useHousekeepingTasks'
import type { HousekeepingTask } from '~/types/housekeeping'

definePageMeta({
  layout: 'housekeeping',
  pageTitle: 'Housekeeping Dashboard',
  pageSubtitle: 'Your assigned rooms and cleaning queue',
})

const {
  tasks,
  pendingCount,
  inProgressCount,
  completedCount,
  startTask,
  statusLabel,
  priorityLabel,
} = useHousekeepingTasks()

const assignedCount = computed(() => tasks.value.length)
const currentTasks = computed(() => tasks.value.filter((task) => task.status !== 'COMPLETED'))
const urgentCount = computed(() => currentTasks.value.filter((task) => task.priority === 'URGENT').length)

const statCards = computed(() => [
  { label: 'Assigned tasks', value: assignedCount.value, icon: 'lucide:clipboard-list', tone: 'blue' },
  { label: 'Pending', value: pendingCount.value, icon: 'lucide:clock-3', tone: 'amber' },
  { label: 'In progress', value: inProgressCount.value, icon: 'lucide:refresh-cw', tone: 'violet' },
  { label: 'Completed', value: completedCount.value, icon: 'lucide:circle-check', tone: 'green' },
])

function statusClasses(status: HousekeepingTask['status']): string {
  return {
    PENDING: 'bg-slate-100 text-slate-700',
    IN_PROGRESS: 'bg-blue-50 text-blue-700',
    COMPLETED: 'bg-emerald-50 text-emerald-700',
  }[status]
}

function priorityClasses(priority: HousekeepingTask['priority']): string {
  return {
    LOW: 'bg-slate-100 text-slate-600',
    NORMAL: 'bg-blue-50 text-blue-700',
    HIGH: 'bg-amber-50 text-amber-800',
    URGENT: 'bg-rose-50 text-rose-700',
  }[priority]
}

function openTask(taskId: string) {
  return navigateTo(`/housekeeping/tasks/${taskId}`)
}

function reportProblem(roomNumber: string) {
  return navigateTo({ path: '/housekeeping/report-problem', query: { room: roomNumber } })
}
</script>

<template>
  <section class="space-y-6">
    <header class="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p class="text-xs font-semibold uppercase tracking-widest text-[#b08b52]">Housekeeping · Morning shift</p>
        <h1 class="mt-2 text-2xl font-bold text-[#172b43] sm:text-3xl">Good morning, your task board is ready</h1>
        <p class="mt-2 text-sm text-slate-600">Review room priorities and keep today’s cleaning work moving.</p>
      </div>
      <NuxtLink
        to="/housekeeping/cleaning-tasks"
        class="inline-flex w-fit items-center gap-2 rounded-md bg-[#203750] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#172b43] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        Open task board
        <Icon name="lucide:arrow-right" class="h-4 w-4" />
      </NuxtLink>
    </header>

    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <article
        v-for="stat in statCards"
        :key="stat.label"
        class="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
      >
        <div class="flex items-center justify-between gap-3">
          <p class="text-sm font-medium text-slate-500">{{ stat.label }}</p>
          <span
            class="flex h-10 w-10 items-center justify-center rounded-xl"
            :class="{
              'bg-blue-50 text-blue-700': stat.tone === 'blue',
              'bg-amber-50 text-amber-700': stat.tone === 'amber',
              'bg-violet-50 text-violet-700': stat.tone === 'violet',
              'bg-emerald-50 text-emerald-700': stat.tone === 'green',
            }"
          >
            <Icon :name="stat.icon" class="h-5 w-5" />
          </span>
        </div>
        <p class="mt-3 text-3xl font-bold text-[#172b43]">{{ stat.value }}</p>
        <p class="mt-1 text-xs text-slate-400">For your assigned shift</p>
      </article>
    </div>

    <section class="grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(17rem,0.8fr)]">
      <article class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <header class="flex flex-col justify-between gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:p-5">
          <div>
            <h2 class="text-lg font-semibold text-[#172b43]">Assigned room tasks</h2>
            <p class="mt-1 text-sm text-slate-500">Work assigned to you for this shift.</p>
          </div>
          <NuxtLink to="/housekeeping/cleaning-tasks" class="text-sm font-semibold text-[#203750] hover:underline">
            View all tasks
          </NuxtLink>
        </header>

        <div class="overflow-x-auto">
          <table class="w-full min-w-[850px] text-left text-sm">
            <thead class="bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th class="px-4 py-3">Task / Room</th>
                <th class="px-4 py-3">Priority</th>
                <th class="px-4 py-3">Status</th>
                <th class="px-4 py-3">Progress</th>
                <th class="px-4 py-3">Due</th>
                <th class="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="task in currentTasks" :key="task.id" class="hover:bg-slate-50/70">
                <td class="px-4 py-3.5">
                  <button type="button" class="text-left" @click="openTask(task.id)">
                    <span class="block font-semibold text-slate-800">{{ task.taskType }}</span>
                    <span class="mt-0.5 block text-xs text-slate-500">Room {{ task.roomNumber }} · {{ task.roomType }} · {{ task.reference }}</span>
                  </button>
                </td>
                <td class="px-4 py-3.5">
                  <span class="rounded-full px-2.5 py-1 text-[11px] font-semibold" :class="priorityClasses(task.priority)">
                    {{ priorityLabel(task.priority) }}
                  </span>
                </td>
                <td class="px-4 py-3.5">
                  <span class="rounded-full px-2.5 py-1 text-[11px] font-semibold" :class="statusClasses(task.status)">
                    {{ statusLabel(task.status) }}
                  </span>
                </td>
                <td class="px-4 py-3.5">
                  <div class="flex items-center gap-2">
                    <div class="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100">
                      <div class="h-full rounded-full bg-emerald-600" :style="{ width: `${task.progressPercent}%` }" />
                    </div>
                    <span class="text-xs text-slate-500">{{ task.progressPercent }}%</span>
                  </div>
                </td>
                <td class="whitespace-nowrap px-4 py-3.5 text-slate-600">{{ task.dueBy }}</td>
                <td class="px-4 py-3.5 text-right">
                  <button
                    v-if="task.status === 'PENDING'"
                    type="button"
                    class="rounded-md bg-[#203750] px-3 py-2 text-xs font-semibold text-white hover:bg-[#172b43]"
                    @click="startTask(task.id)"
                  >
                    Start
                  </button>
                  <button
                    v-else
                    type="button"
                    class="rounded-md border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    @click="openTask(task.id)"
                  >
                    Continue
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </article>

      <aside class="space-y-4">
        <section class="rounded-xl border border-rose-200 bg-rose-50 p-4 sm:p-5">
          <div class="flex items-start gap-3">
            <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-rose-700">
              <Icon name="lucide:triangle-alert" class="h-5 w-5" />
            </span>
            <div>
              <h2 class="font-semibold text-rose-900">Priority attention</h2>
              <p class="mt-1 text-sm leading-5 text-rose-800">
                {{ urgentCount }} urgent task(s) need attention.
              </p>
            </div>
          </div>
          <NuxtLink to="/housekeeping/cleaning-tasks?priority=URGENT" class="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-rose-800 hover:underline">
            Review urgent tasks <Icon name="lucide:arrow-right" class="h-4 w-4" />
          </NuxtLink>
        </section>

        <section class="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div class="flex items-center justify-between gap-3">
            <div>
              <p class="text-xs font-semibold uppercase tracking-wide text-slate-400">Quick action</p>
              <h2 class="mt-1 font-semibold text-[#172b43]">Report a room problem</h2>
            </div>
            <Icon name="lucide:message-square-warning" class="h-5 w-5 text-amber-600" />
          </div>
          <p class="mt-2 text-sm leading-5 text-slate-500">Record damage, missing items, or a maintenance issue that blocks your task.</p>
          <button
            type="button"
            class="mt-4 w-full rounded-md border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            @click="reportProblem(tasks[0]?.roomNumber ?? '')"
          >
            Open problem report
          </button>
        </section>

        <section class="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <p class="text-xs font-semibold uppercase tracking-wide text-slate-400">Shift progress</p>
          <div class="mt-3 flex items-end justify-between gap-3">
            <p class="text-2xl font-bold text-[#172b43]">{{ completedCount }} / {{ assignedCount }}</p>
            <p class="text-xs text-slate-500">tasks completed</p>
          </div>
          <div class="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              class="h-full rounded-full bg-emerald-600 transition-all"
              :style="{ width: `${assignedCount ? (completedCount / assignedCount) * 100 : 0}%` }"
            />
          </div>
        </section>
      </aside>
    </section>

    <p class="text-right text-xs text-slate-400">Preview tasks · Progress and reports are kept only in this browser session.</p>
  </section>
</template>
