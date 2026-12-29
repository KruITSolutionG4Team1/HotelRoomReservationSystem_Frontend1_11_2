<script setup lang="ts">
import { computed } from 'vue'
import { useHousekeepingTasks } from '~/composables/useHousekeepingTasks'

definePageMeta({
  layout: 'housekeeping',
  pageTitle: 'Completed Tasks',
  pageSubtitle: 'Finished work from your shift',
})

const { tasks } = useHousekeepingTasks()
const completedTasks = computed(() => tasks.value.filter((task) => task.status === 'COMPLETED'))

function openTask(taskId: string) {
  return navigateTo(`/housekeeping/tasks/${taskId}`)
}
</script>

<template>
  <section class="space-y-5">
    <header class="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p class="text-xs font-semibold uppercase tracking-widest text-[#b08b52]">Housekeeping · Shift history</p>
        <h1 class="mt-2 text-2xl font-bold text-[#172b43] sm:text-3xl">Completed tasks</h1>
        <p class="mt-2 text-sm text-slate-600">Review the rooms and work you have marked complete.</p>
      </div>
      <NuxtLink to="/housekeeping/cleaning-tasks" class="inline-flex w-fit items-center gap-2 rounded-md bg-[#203750] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#172b43]">
        <Icon name="lucide:columns-3" class="h-4 w-4" />
        Back to task board
      </NuxtLink>
    </header>

    <div class="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
      <p class="text-sm text-slate-600">Completed in this preview</p>
      <span class="rounded-full bg-emerald-50 px-3 py-1 text-sm font-bold text-emerald-800">{{ completedTasks.length }}</span>
    </div>

    <div v-if="completedTasks.length" class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      <HousekeepingCleaningTaskCard
        v-for="task in completedTasks"
        :key="task.id"
        :task="task"
        @open="openTask"
      />
    </div>
    <div v-else class="rounded-xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center">
      <Icon name="lucide:circle-check" class="mx-auto h-9 w-9 text-slate-300" />
      <h2 class="mt-3 font-semibold text-slate-800">No completed tasks yet</h2>
      <p class="mt-1 text-sm text-slate-500">Finished tasks will appear here.</p>
    </div>

    <p class="text-right text-xs text-slate-400">Preview data only · Completed status is not saved to a server.</p>
  </section>
</template>
