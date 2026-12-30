<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useHousekeepingTasks } from '~/composables/useHousekeepingTasks'
import type { HousekeepingTaskPriority, RoomProblemCategory, RoomProblemReport } from '~/types/housekeeping'

definePageMeta({
  layout: 'housekeeping',
  pageTitle: 'Report Room Problem',
  pageSubtitle: 'Record an issue affecting room readiness',
})

const route = useRoute()
const { tasks, reportRoomProblem } = useHousekeepingTasks()
const roomOptions = computed(() => [...new Set(tasks.value.map((task) => task.roomNumber))].sort((a, b) => Number(a) - Number(b)))
const roomNumber = ref(typeof route.query.room === 'string' ? route.query.room : '')
const category = ref<RoomProblemCategory>('Maintenance')
const priority = ref<HousekeepingTaskPriority>('NORMAL')
const description = ref('')
const selectedImage = ref<File | null>(null)
const imagePreviewUrl = ref<string | null>(null)
const imageError = ref('')
const submittedReport = ref<RoomProblemReport | null>(null)

function handleImageChange(event: Event) {
  const input = event.target
  if (!(input instanceof HTMLInputElement)) return

  const file = input.files?.[0]
  if (!file) return

  imageError.value = ''
  if (!file.type.startsWith('image/')) {
    imageError.value = 'Choose an image file.'
    input.value = ''
    return
  }
  if (file.size > 5 * 1024 * 1024) {
    imageError.value = 'Choose an image smaller than 5 MB.'
    input.value = ''
    return
  }

  if (imagePreviewUrl.value) URL.revokeObjectURL(imagePreviewUrl.value)
  selectedImage.value = file
  imagePreviewUrl.value = URL.createObjectURL(file)
  input.value = ''
}

function removeImage() {
  if (imagePreviewUrl.value) URL.revokeObjectURL(imagePreviewUrl.value)
  imagePreviewUrl.value = null
  selectedImage.value = null
  imageError.value = ''
}

function submitReport() {
  if (!roomNumber.value || !description.value.trim()) return

  submittedReport.value = reportRoomProblem({
    roomNumber: roomNumber.value,
    category: category.value,
    priority: priority.value,
    description: description.value.trim(),
    imageName: selectedImage.value?.name,
  })
}

function resetForm() {
  submittedReport.value = null
  roomNumber.value = ''
  category.value = 'Maintenance'
  priority.value = 'NORMAL'
  description.value = ''
  removeImage()
}

onBeforeUnmount(() => {
  if (imagePreviewUrl.value) URL.revokeObjectURL(imagePreviewUrl.value)
})
</script>

<template>
  <section class="mx-auto max-w-4xl space-y-5">
    <header class="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <NuxtLink to="/housekeeping/cleaning-tasks" class="inline-flex items-center gap-1 text-sm font-semibold text-[#203750] hover:underline">
          <Icon name="lucide:arrow-left" class="h-4 w-4" />
          Back to cleaning tasks
        </NuxtLink>
        <p class="mt-4 text-xs font-semibold uppercase tracking-widest text-[#b08b52]">Room readiness</p>
        <h1 class="mt-1 text-2xl font-bold text-[#172b43] sm:text-3xl">Report a room problem</h1>
        <p class="mt-2 text-sm leading-6 text-slate-600">Tell the team what is preventing a room from being ready.</p>
      </div>
      <span class="inline-flex w-fit items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800">
        <Icon name="lucide:eye" class="h-3.5 w-3.5" />
        Preview report
      </span>
    </header>

    <section v-if="submittedReport" class="rounded-xl border border-emerald-200 bg-white p-6 shadow-sm sm:p-8">
      <span class="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
        <Icon name="lucide:circle-check" class="h-6 w-6" />
      </span>
      <h2 class="mt-4 text-xl font-semibold text-[#172b43]">Problem report recorded in preview</h2>
      <p class="mt-2 text-sm leading-6 text-slate-600">
        Report {{ submittedReport.reference }} for Room {{ submittedReport.roomNumber }} has been added to this browser session.
      </p>
      <div class="mt-5 grid gap-3 rounded-lg bg-slate-50 p-4 text-sm sm:grid-cols-3">
        <p><span class="block text-xs text-slate-400">Category</span><span class="mt-1 block font-semibold text-slate-700">{{ submittedReport.category }}</span></p>
        <p><span class="block text-xs text-slate-400">Priority</span><span class="mt-1 block font-semibold text-slate-700">{{ submittedReport.priority }}</span></p>
        <p><span class="block text-xs text-slate-400">Image</span><span class="mt-1 block font-semibold text-slate-700">{{ submittedReport.imageName || 'None attached' }}</span></p>
      </div>
      <div class="mt-5 flex flex-wrap gap-2">
        <button type="button" class="rounded-md bg-[#203750] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#172b43]" @click="resetForm">Report another problem</button>
        <NuxtLink to="/housekeeping/room-status" class="rounded-md border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">View room overview</NuxtLink>
      </div>
    </section>

    <form v-else class="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7" @submit.prevent="submitReport">
      <div class="grid gap-4 sm:grid-cols-2">
        <label class="space-y-1.5">
          <span class="text-sm font-semibold text-slate-700">Room reference <span class="text-rose-600">*</span></span>
          <select v-model="roomNumber" required class="w-full rounded-md border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-primary focus:ring-2 focus:ring-primary/15">
            <option value="" disabled>Select an assigned room</option>
            <option v-for="room in roomOptions" :key="room" :value="room">Room {{ room }}</option>
          </select>
        </label>
        <label class="space-y-1.5">
          <span class="text-sm font-semibold text-slate-700">Problem category <span class="text-rose-600">*</span></span>
          <select v-model="category" required class="w-full rounded-md border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-primary focus:ring-2 focus:ring-primary/15">
            <option value="Maintenance">Maintenance</option>
            <option value="Damage">Damage</option>
            <option value="Missing item">Missing item</option>
            <option value="Cleanliness">Cleanliness</option>
            <option value="Other">Other</option>
          </select>
        </label>
        <label class="space-y-1.5 sm:col-span-2">
          <span class="text-sm font-semibold text-slate-700">Problem description <span class="text-rose-600">*</span></span>
          <textarea v-model.trim="description" required minlength="10" maxlength="1000" rows="5" placeholder="Describe what you found and how it affects room readiness..." class="w-full resize-y rounded-md border border-slate-200 px-3 py-2.5 text-sm leading-6 text-slate-800 outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" />
          <span class="block text-right text-xs text-slate-400">{{ description.length }} / 1000</span>
        </label>
        <label class="space-y-1.5">
          <span class="text-sm font-semibold text-slate-700">Priority</span>
          <select v-model="priority" class="w-full rounded-md border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-primary focus:ring-2 focus:ring-primary/15">
            <option value="LOW">Low</option>
            <option value="NORMAL">Normal</option>
            <option value="HIGH">High</option>
            <option value="URGENT">Urgent</option>
          </select>
          <span class="block text-xs text-slate-400">Preview field; priority support depends on the agreed report model.</span>
        </label>
        <div class="space-y-1.5">
          <span class="block text-sm font-semibold text-slate-700">Photo <span class="font-normal text-slate-400">(optional)</span></span>
          <label class="flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-600 transition hover:border-primary hover:text-slate-800">
            <Icon name="lucide:image-plus" class="h-4 w-4" />
            Choose image
            <input type="file" accept="image/*" class="sr-only" @change="handleImageChange">
          </label>
          <p class="text-xs text-slate-400">Image stays in this browser preview; no file is uploaded.</p>
          <p v-if="imageError" class="text-xs font-medium text-rose-600" role="alert">{{ imageError }}</p>
          <div v-if="selectedImage" class="flex items-center justify-between gap-3 rounded-md bg-slate-50 p-2.5">
            <span class="truncate text-xs text-slate-600">{{ selectedImage.name }}</span>
            <button type="button" class="shrink-0 text-xs font-semibold text-rose-700 hover:underline" @click="removeImage">Remove</button>
          </div>
          <img v-if="imagePreviewUrl" :src="imagePreviewUrl" alt="Selected room problem attachment preview" class="mt-2 max-h-44 rounded-lg border border-slate-200 object-contain">
        </div>
      </div>

      <div class="flex flex-col-reverse justify-between gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center">
        <p class="text-xs leading-5 text-slate-400">This UI uses local preview data. The final report fields and submission will need to match the agreed backend model.</p>
        <button type="submit" class="inline-flex items-center justify-center gap-2 rounded-md bg-rose-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700">
          <Icon name="lucide:send" class="h-4 w-4" />
          Submit preview report
        </button>
      </div>
    </form>
  </section>
</template>
