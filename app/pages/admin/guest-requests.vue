<script setup lang="ts">
import { serviceRequestAdminService } from '~/services/admin/serviceRequestAdminService'
import { normalizeApiError } from '~/utils/normalizeApiError'
import type { AdminServiceRequest, ServiceRequestStatus } from '~/types/admin'

definePageMeta({
  layout: 'admin',
  roles: ['HOTEL_ADMIN', 'SUPER_ADMIN'],
})

const toast = useToast()

const rows = ref<AdminServiceRequest[]>([])
const loading = ref(true)
const error = ref<string | null>(null)
const busyId = ref<number | null>(null)

const statusFilter = ref<ServiceRequestStatus | ''>('')
const currentPage = ref(1)
const pageSize = 10
const totalPages = ref(1)
const totalItems = ref(0)

const notesTarget = ref<{ request: AdminServiceRequest; kind: 'complete' | 'cancel' } | null>(null)
const notes = ref('')

const statusOptions: { label: string; value: ServiceRequestStatus | '' }[] = [
  { label: 'All Statuses', value: '' },
  { label: 'Requested', value: 'REQUESTED' },
  { label: 'Acknowledged', value: 'ACKNOWLEDGED' },
  { label: 'In Progress', value: 'IN_PROGRESS' },
  { label: 'Completed', value: 'COMPLETED' },
  { label: 'Canceled', value: 'CANCELED' },
]

function statusBadgeClass(status?: ServiceRequestStatus) {
  switch (status) {
    case 'REQUESTED':
      return 'bg-amber-50 text-amber-700'
    case 'ACKNOWLEDGED':
      return 'bg-blue-50 text-blue-700'
    case 'IN_PROGRESS':
      return 'bg-indigo-50 text-indigo-700'
    case 'COMPLETED':
      return 'bg-emerald-50 text-emerald-700'
    case 'CANCELED':
      return 'bg-slate-100 text-slate-500'
    default:
      return 'bg-slate-100 text-slate-600'
  }
}

function nextActions(status?: ServiceRequestStatus): ('acknowledge' | 'start' | 'complete' | 'cancel')[] {
  switch (status) {
    case 'REQUESTED':
      return ['acknowledge', 'cancel']
    case 'ACKNOWLEDGED':
      return ['start', 'cancel']
    case 'IN_PROGRESS':
      return ['complete', 'cancel']
    default:
      return []
  }
}

function actionLabel(action: string) {
  switch (action) {
    case 'acknowledge':
      return 'Acknowledge'
    case 'start':
      return 'Start'
    case 'complete':
      return 'Complete'
    case 'cancel':
      return 'Cancel'
    default:
      return action
  }
}

function formatDate(value?: string) {
  return value ? value.slice(0, 16).replace('T', ' ') : '—'
}

async function fetchRequests() {
  loading.value = true
  error.value = null
  try {
    const page = await serviceRequestAdminService.list({
      status: statusFilter.value || undefined,
      page: currentPage.value - 1,
      size: pageSize,
      sort: 'createdAt,desc',
    })
    rows.value = page.items ?? []
    totalItems.value = page.totalItems ?? rows.value.length
    totalPages.value = Math.max(1, page.totalPages ?? 1)
  } catch (err) {
    error.value = normalizeApiError(err).message
  } finally {
    loading.value = false
  }
}

function applyFilters() {
  currentPage.value = 1
  fetchRequests()
}

watch(statusFilter, applyFilters)

async function runAction(
  request: AdminServiceRequest,
  action: 'acknowledge' | 'start' | 'complete' | 'cancel',
) {
  if (action === 'complete' || action === 'cancel') {
    notesTarget.value = { request, kind: action }
    notes.value = ''
    return
  }

  busyId.value = request.id
  try {
    if (action === 'acknowledge') await serviceRequestAdminService.acknowledge(request.id)
    if (action === 'start') await serviceRequestAdminService.start(request.id)
    const pastTense =
      action === 'acknowledge' ? 'acknowledged' : action === 'start' ? 'started' : 'updated'
    toast.success(`Request #${request.id} ${pastTense}.`)
    await fetchRequests()
  } catch (err) {
    toast.error(normalizeApiError(err).message)
  } finally {
    busyId.value = null
  }
}

async function submitNotes() {
  const target = notesTarget.value
  if (!target) return
  busyId.value = target.request.id
  try {
    if (target.kind === 'complete') {
      if (!notes.value.trim()) {
        toast.error('Resolution notes are required to complete a request.')
        return
      }
      await serviceRequestAdminService.complete(target.request.id, notes.value.trim())
      toast.success(`Request #${target.request.id} completed.`)
    } else {
      await serviceRequestAdminService.cancel(target.request.id, notes.value.trim() || undefined)
      toast.success(`Request #${target.request.id} canceled.`)
    }
    notesTarget.value = null
    await fetchRequests()
  } catch (err) {
    toast.error(normalizeApiError(err).message)
  } finally {
    busyId.value = null
  }
}

onMounted(fetchRequests)
</script>

<template>
  <div class="min-h-screen bg-[#F7F5F0] p-6 space-y-6 font-sans">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-semibold text-[#26364A]" style="font-family: 'Playfair Display', serif">
          Guest Requests
        </h1>
        <p class="text-sm text-[#34495E]">Service requests raised by guests during their stay.</p>
      </div>

      <div class="flex flex-wrap gap-3">
        <select
          v-model="statusFilter"
          class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#26364A]"
        >
          <option v-for="option in statusOptions" :key="option.value" :value="option.value">
            {{ option.label }}
          </option>
        </select>
        <button
          class="rounded-lg bg-[#26364A] px-4 py-2 text-sm font-medium text-white hover:bg-[#34495E]"
          @click="applyFilters"
        >
          Search
        </button>
      </div>
    </div>

    <CommonApiError v-if="error" :error="error" retryable @retry="fetchRequests" />

    <div v-else-if="loading" class="py-16 text-center text-sm text-[#34495E]">
      Loading guest requests...
    </div>

    <div
      v-else-if="rows.length === 0"
      class="rounded-xl border border-[#D6C2A3]/40 bg-white p-10 text-center text-sm text-[#34495E]"
    >
      No guest requests found.
    </div>

    <div v-else class="space-y-4">
      <div class="overflow-x-auto rounded-xl border border-[#D6C2A3]/40 bg-white shadow-sm">
        <table class="w-full text-left text-sm">
          <thead class="bg-[#F7F5F0] text-xs uppercase text-[#34495E]">
            <tr>
              <th class="px-4 py-3">#</th>
              <th class="px-4 py-3">Booking</th>
              <th class="px-4 py-3">Request</th>
              <th class="px-4 py-3">Assigned To</th>
              <th class="px-4 py-3">Status</th>
              <th class="px-4 py-3">Created</th>
              <th class="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="request in rows" :key="request.id" class="hover:bg-[#F7F5F0]/50">
              <td class="px-4 py-3 font-mono text-xs font-medium text-[#26364A]">#{{ request.id }}</td>
              <td class="px-4 py-3 font-mono text-xs text-[#34495E]">
                {{ request.bookingReference || '—' }}
              </td>
              <td class="px-4 py-3">
                <div class="font-medium text-[#26364A]">{{ request.title || request.category || 'Request' }}</div>
                <div class="max-w-[280px] truncate text-xs text-slate-500" :title="request.description">
                  {{ request.description }}
                </div>
              </td>
              <td class="px-4 py-3 text-[#34495E]">{{ request.assignedToName || 'Unassigned' }}</td>
              <td class="px-4 py-3">
                <span
                  :class="[
                    'rounded-full px-2.5 py-0.5 text-xs font-medium',
                    statusBadgeClass(request.status),
                  ]"
                >
                  ● {{ (request.status || 'UNKNOWN').replace('_', ' ') }}
                </span>
              </td>
              <td class="px-4 py-3 text-xs text-slate-500">{{ formatDate(request.createdAt) }}</td>
              <td class="px-4 py-3 text-right">
                <div class="flex flex-wrap justify-end gap-2">
                  <button
                    v-for="action in nextActions(request.status)"
                    :key="action"
                    class="rounded-md px-3 py-1 text-xs font-medium text-white disabled:opacity-50"
                    :class="
                      action === 'cancel'
                        ? 'bg-red-600 hover:bg-red-700'
                        : 'bg-[#26364A] hover:bg-[#34495E]'
                    "
                    :disabled="busyId === request.id"
                    @click="runAction(request, action)"
                  >
                    {{
                      busyId === request.id && action !== 'complete' && action !== 'cancel'
                        ? 'Working…'
                        : actionLabel(action)
                    }}
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <CommonBasePagination
        v-model:current-page="currentPage"
        :total-pages="totalPages"
        :total-items="totalItems"
        :page-size="pageSize"
        :loading="loading"
        @change="fetchRequests"
      />
    </div>

    <!-- Notes Modal (complete / cancel) -->
    <div
      v-if="notesTarget"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div class="w-full max-w-md rounded-xl bg-white p-6 shadow-xl space-y-4">
        <h2 class="text-xl font-semibold text-[#26364A]" style="font-family: 'Playfair Display', serif">
          {{ notesTarget.kind === 'complete' ? 'Complete Request' : 'Cancel Request' }}
        </h2>
        <p class="text-sm text-[#34495E]">
          Request <span class="font-mono">#{{ notesTarget.request.id }}</span> —
          {{ notesTarget.request.title || notesTarget.request.category || 'Guest request' }}
        </p>
        <div>
          <label class="mb-1 block text-sm text-slate-500">
            {{ notesTarget.kind === 'complete' ? 'Resolution notes (required)' : 'Notes (optional)' }}
          </label>
          <textarea
            v-model="notes"
            rows="3"
            class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#26364A]"
            :placeholder="
              notesTarget.kind === 'complete'
                ? 'What was done to resolve this request?'
                : 'Why is this request being canceled?'
            "
          />
        </div>
        <div class="flex justify-end gap-2">
          <button
            class="rounded-lg border border-slate-200 px-4 py-2 text-sm text-[#26364A]"
            @click="notesTarget = null"
          >
            Back
          </button>
          <button
            class="rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
            :class="
              notesTarget.kind === 'complete'
                ? 'bg-emerald-600 hover:bg-emerald-700'
                : 'bg-red-600 hover:bg-red-700'
            "
            :disabled="busyId === notesTarget.request.id"
            @click="submitNotes"
          >
            {{
              busyId === notesTarget.request.id
                ? 'Submitting…'
                : notesTarget.kind === 'complete'
                  ? 'Complete'
                  : 'Cancel Request'
            }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
