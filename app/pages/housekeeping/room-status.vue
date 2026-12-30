<script setup lang="ts">
import { computed } from 'vue'
import { useHousekeepingTasks } from '~/composables/useHousekeepingTasks'

definePageMeta({
  layout: 'housekeeping',
  pageTitle: 'Room Overview',
  pageSubtitle: 'Assigned rooms and reported problems',
})

const { tasks, reports } = useHousekeepingTasks()

const rooms = computed(() => {
  const byRoom = new Map<string, typeof tasks.value[number][]>()
  for (const task of tasks.value) {
    const roomTasks = byRoom.get(task.roomNumber) ?? []
    roomTasks.push(task)
    byRoom.set(task.roomNumber, roomTasks)
  }

  return [...byRoom.entries()].map(([roomNumber, roomTasks]) => {
    const latest = [...roomTasks].sort((a, b) => b.assignedAt.localeCompare(a.assignedAt))[0]!
    return {
      roomNumber,
      roomType: latest.roomType,
      floor: latest.floor,
      taskCount: roomTasks.length,
      latestTask: latest.taskType,
      latestStatus: latest.status,
    }
  }).sort((a, b) => Number(a.roomNumber) - Number(b.roomNumber))
})

function reportProblem(roomNumber: string) {
  return navigateTo({ path: '/housekeeping/report-problem', query: { room: roomNumber } })
}
</script>

<template>
  <section class="space-y-5">
    <header class="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p class="text-xs font-semibold uppercase tracking-widest text-[#b08b52]">Housekeeping · Room readiness</p>
        <h1 class="mt-2 text-2xl font-bold text-[#172b43] sm:text-3xl">Assigned room overview</h1>
        <p class="mt-2 text-sm text-slate-600">Rooms in your current preview assignment list.</p>
      </div>
      <NuxtLink to="/housekeeping/report-problem" class="inline-flex w-fit items-center gap-2 rounded-md border border-rose-200 bg-white px-4 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-50">
        <Icon name="lucide:triangle-alert" class="h-4 w-4" />
        Report room problem
      </NuxtLink>
    </header>

    <div v-if="rooms.length" class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <HousekeepingRoomCard
        v-for="room in rooms"
        :key="room.roomNumber"
        :room-number="room.roomNumber"
        :room-type="room.roomType"
        :floor="room.floor"
        :task-count="room.taskCount"
        :latest-task="room.latestTask"
        :latest-status="room.latestStatus"
        @report="reportProblem"
      />
    </div>
    <div v-else class="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
      No assigned rooms are available in this preview.
    </div>

    <section class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <header class="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-4 sm:px-5">
        <div>
          <h2 class="font-semibold text-[#172b43]">Recent problem reports</h2>
          <p class="mt-1 text-xs text-slate-500">Reports submitted from this browser preview.</p>
        </div>
        <span class="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">{{ reports.length }}</span>
      </header>
      <div v-if="reports.length" class="divide-y divide-slate-100">
        <article v-for="report in reports" :key="report.reference" class="grid gap-2 px-4 py-4 sm:grid-cols-[1fr_auto] sm:items-center sm:px-5">
          <div>
            <p class="text-sm font-semibold text-slate-800">Room {{ report.roomNumber }} · {{ report.category }}</p>
            <p class="mt-1 text-sm text-slate-600">{{ report.description }}</p>
            <p class="mt-1 text-xs text-slate-400">{{ report.reference }} · {{ report.submittedAt }}</p>
          </div>
          <span class="w-fit rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">{{ report.priority }}</span>
        </article>
      </div>
      <p v-else class="px-5 py-8 text-center text-sm text-slate-500">No room problems have been reported in this preview.</p>
    </section>

    <p class="text-right text-xs text-slate-400">Preview only · Room and report information is not sent to a server.</p>
  </section>
</template>
