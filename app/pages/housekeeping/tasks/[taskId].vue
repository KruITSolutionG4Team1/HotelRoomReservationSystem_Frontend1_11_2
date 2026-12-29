<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useHousekeepingTasks } from '~/composables/useHousekeepingTasks'

definePageMeta({
  layout: 'housekeeping',
  pageTitle: 'Task Details',
  pageSubtitle: 'Task execution and room information',
  public : true
})

const route = useRoute()
const taskId = computed(() => Array.isArray(route.params.taskId) ? route.params.taskId[0] ?? '' : String(route.params.taskId ?? ''))
const { getTask, startTask, updateProgress, completeTask, addTaskNote, statusLabel, priorityLabel } = useHousekeepingTasks()
const task = computed(() => getTask(taskId.value))
const progress = ref(task.value?.progressPercent ?? 0)
const noteDraft = ref('')
const noteMessage = ref('')
const progressMessage = ref('')

watch(() => task.value?.progressPercent, (value) => {
  if (value !== undefined) progress.value = value
}, { immediate: true })

function saveProgress() {
  if (!task.value) return
  updateProgress(task.value.id, progress.value)
  progressMessage.value = 'Progress updated in this preview.'
}

function saveNote() {
  if (!task.value || !noteDraft.value.trim()) return
  addTaskNote(task.value.id, noteDraft.value)
  noteDraft.value = ''
  noteMessage.value = 'Note added to this preview task.'
}

function reportProblem() {
  if (!task.value) return
  return navigateTo({ path: '/housekeeping/report-problem', query: { room: task.value.roomNumber } })
}
</script>

<template>
  <section v-if="task" class="space-y-5">
    <header class="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
      <div>
        <NuxtLink to="/housekeeping/cleaning-tasks" class="inline-flex items-center gap-1 text-sm font-semibold text-[#203750] hover:underline">
          <Icon name="lucide:arrow-left" class="h-4 w-4" />
          Back to cleaning tasks
        </NuxtLink>
        <p class="mt-4 text-xs font-semibold uppercase tracking-widest text-[#b08b52]">Task reference · {{ task.reference }}</p>
        <h1 class="mt-1 text-2xl font-bold text-[#172b43] sm:text-3xl">{{ task.taskType }} · Room {{ task.roomNumber }}</h1>
        <p class="mt-2 text-sm text-slate-600">Review the assignment and update work progress as you go.</p>
      </div>
      <span
        class="inline-flex w-fit items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold"
        :class="{
          'bg-slate-100 text-slate-700': task.status === 'PENDING',
          'bg-blue-50 text-blue-700': task.status === 'IN_PROGRESS',
          'bg-emerald-50 text-emerald-700': task.status === 'COMPLETED',
        }"
      >
        <span class="h-2 w-2 rounded-full bg-current" />
        {{ statusLabel(task.status) }}
      </span>
    </header>

    <section class="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(18rem,0.8fr)]">
      <div class="space-y-5">
        <HousekeepingRoomCard
          :room-number="task.roomNumber"
          :room-type="task.roomType"
          :floor="task.floor"
          :task-count="1"
          :latest-task="task.taskType"
          :latest-status="task.status"
          @report="reportProblem"
        />

        <article class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div class="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p class="text-xs font-semibold uppercase tracking-wide text-slate-400">Cleaning instructions</p>
              <h2 class="mt-1 text-lg font-semibold text-[#172b43]">Task description</h2>
            </div>
            <span
              class="rounded-full px-2.5 py-1 text-xs font-semibold"
              :class="{
                'bg-slate-100 text-slate-600': task.priority === 'LOW',
                'bg-blue-50 text-blue-700': task.priority === 'NORMAL',
                'bg-amber-50 text-amber-800': task.priority === 'HIGH',
                'bg-rose-50 text-rose-700': task.priority === 'URGENT',
              }"
            >
              {{ priorityLabel(task.priority) }} priority
            </span>
          </div>
          <p class="mt-4 text-sm leading-6 text-slate-600">{{ task.description }}</p>
          <div class="mt-5 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
            <div>
              <p class="text-xs text-slate-400">Task type</p>
              <p class="mt-1 text-sm font-semibold text-slate-800">{{ task.taskType }}</p>
            </div>
            <div>
              <p class="text-xs text-slate-400">Due by</p>
              <p class="mt-1 text-sm font-semibold text-slate-800">Today, {{ task.dueBy }}</p>
            </div>
          </div>
        </article>

        <article class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div class="flex items-start justify-between gap-3">
            <div>
              <h2 class="text-lg font-semibold text-[#172b43]">Task progress</h2>
              <p class="mt-1 text-sm text-slate-500">Update the percentage as work proceeds.</p>
            </div>
            <span class="text-xl font-bold text-[#172b43]">{{ task.progressPercent }}%</span>
          </div>
          <div class="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-100">
            <div class="h-full rounded-full bg-emerald-600 transition-all" :style="{ width: `${task.progressPercent}%` }" />
          </div>
          <label v-if="task.status !== 'COMPLETED'" class="mt-5 block space-y-2">
            <span class="flex justify-between text-xs font-medium text-slate-600">
              <span>Progress update</span>
              <span>{{ progress }}%</span>
            </span>
            <input v-model.number="progress" type="range" min="0" max="99" step="5" class="w-full accent-emerald-700">
          </label>
          <p v-if="progressMessage" class="mt-3 text-xs text-emerald-700" role="status">{{ progressMessage }}</p>
          <div class="mt-5 flex flex-wrap gap-2">
            <button
              v-if="task.status === 'PENDING'"
              type="button"
              class="rounded-md bg-[#203750] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#172b43]"
              @click="startTask(task.id)"
            >
              <Icon name="lucide:play" class="mr-1 inline h-4 w-4" />
              Start task
            </button>
            <button
              v-if="task.status !== 'COMPLETED'"
              type="button"
              class="rounded-md border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              @click="saveProgress"
            >
              Save progress
            </button>
            <button
              v-if="task.status === 'IN_PROGRESS'"
              type="button"
              class="rounded-md bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
              @click="completeTask(task.id)"
            >
              <Icon name="lucide:check" class="mr-1 inline h-4 w-4" />
              Mark completed
            </button>
            <span v-if="task.status === 'COMPLETED'" class="inline-flex items-center gap-2 rounded-md bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-800">
              <Icon name="lucide:circle-check" class="h-4 w-4" />
              Task completed
            </span>
            <button
              type="button"
              class="rounded-md border border-rose-200 px-4 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-50"
              @click="reportProblem"
            >
              Report a problem
            </button>
          </div>
        </article>
      </div>

      <aside class="space-y-5">
        <article class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 class="text-base font-semibold text-[#172b43]">Assignment details</h2>
          <dl class="mt-4 space-y-4">
            <div class="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <dt class="text-xs text-slate-500">Assigned to</dt>
              <dd class="text-right text-sm font-semibold text-slate-800">{{ task.assignedTo }}</dd>
            </div>
            <div class="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <dt class="text-xs text-slate-500">Assigned by</dt>
              <dd class="text-right text-sm font-semibold text-slate-800">{{ task.assignedBy }}</dd>
            </div>
            <div class="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <dt class="text-xs text-slate-500">Assigned at</dt>
              <dd class="text-right text-sm font-semibold text-slate-800">{{ task.assignedAt }}</dd>
            </div>
            <div class="flex items-start justify-between gap-3">
              <dt class="text-xs text-slate-500">Task reference</dt>
              <dd class="text-right text-sm font-semibold text-slate-800">{{ task.reference }}</dd>
            </div>
          </dl>
        </article>

        <article class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <h2 class="text-base font-semibold text-[#172b43]">Task notes</h2>
            <p class="mt-1 text-sm text-slate-500">Record progress or room observations for this task.</p>
          </div>
          <form class="mt-4 space-y-3" @submit.prevent="saveNote">
            <label class="block space-y-1.5">
              <span class="text-xs font-medium text-slate-700">Add a note</span>
              <textarea v-model="noteDraft" rows="3" maxlength="500" placeholder="Write a short task note..." class="w-full resize-y rounded-md border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" />
            </label>
            <button type="submit" class="w-full rounded-md bg-[#203750] px-3 py-2.5 text-sm font-semibold text-white hover:bg-[#172b43]">
              Add note
            </button>
          </form>
          <p v-if="noteMessage" class="mt-3 text-xs text-emerald-700" role="status">{{ noteMessage }}</p>
          <div v-if="task.notes.length" class="mt-5 space-y-3 border-t border-slate-100 pt-4">
            <article v-for="note in task.notes" :key="note.id" class="rounded-lg bg-slate-50 p-3">
              <div class="flex justify-between gap-3 text-xs">
                <span class="font-semibold text-slate-700">{{ note.author }}</span>
                <time class="text-slate-400">{{ note.createdAt }}</time>
              </div>
              <p class="mt-1.5 text-sm leading-5 text-slate-600">{{ note.message }}</p>
            </article>
          </div>
          <p v-else class="mt-4 text-xs text-slate-400">No notes added yet.</p>
        </article>
      </aside>
    </section>

    <p class="text-right text-xs text-slate-400">Preview only · Task status, notes, and progress aren’t saved to a server.</p>
  </section>

  <section v-else class="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
    <Icon name="lucide:clipboard-x" class="mx-auto h-9 w-9 text-slate-300" />
    <h1 class="mt-3 text-lg font-semibold text-slate-800">Task not found</h1>
    <p class="mt-1 text-sm text-slate-500">This task is not in the current preview assignment list.</p>
    <NuxtLink to="/housekeeping/cleaning-tasks" class="mt-4 inline-flex text-sm font-semibold text-[#203750] hover:underline">Back to tasks</NuxtLink>
  </section>
</template>
