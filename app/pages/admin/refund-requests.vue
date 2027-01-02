<script setup lang="ts">
import { refundAdminService } from '~/services/admin/refundAdminService'
import { normalizeApiError } from '~/utils/normalizeApiError'
import type { AdminRefundRequest, RefundStatus } from '~/types/admin'

definePageMeta({
  layout: 'admin',
  roles: ['HOTEL_ADMIN', 'SUPER_ADMIN'],
})

const toast = useToast()

const rows = ref<AdminRefundRequest[]>([])
const loading = ref(true)
const error = ref<string | null>(null)
const busyId = ref<number | null>(null)

const searchQuery = ref('')
const statusFilter = ref<RefundStatus | ''>('')
const currentPage = ref(1)
const pageSize = 10
const totalPages = ref(1)
const totalItems = ref(0)

const decisionTarget = ref<{ refund: AdminRefundRequest; kind: 'approve' | 'reject' } | null>(null)
const decisionReason = ref('')

const statusOptions: { label: string; value: RefundStatus | '' }[] = [
  { label: 'All Statuses', value: '' },
  { label: 'Pending', value: 'PENDING' },
  { label: 'Approved', value: 'APPROVED' },
  { label: 'Rejected', value: 'REJECTED' },
  { label: 'Processed', value: 'PROCESSED' },
  { label: 'Failed', value: 'FAILED' },
]

function statusBadgeClass(status?: RefundStatus) {
  switch (status) {
    case 'PENDING':
      return 'bg-amber-50 text-amber-700'
    case 'APPROVED':
      return 'bg-blue-50 text-blue-700'
    case 'PROCESSED':
      return 'bg-emerald-50 text-emerald-700'
    case 'REJECTED':
      return 'bg-red-50 text-red-700'
    case 'FAILED':
      return 'bg-red-50 text-red-700'
    default:
      return 'bg-slate-100 text-slate-600'
  }
}

function formatDate(value?: string) {
  return value ? value.slice(0, 16).replace('T', ' ') : '—'
}

async function fetchRefunds() {
  loading.value = true
  error.value = null
  try {
    const page = await refundAdminService.list({
      bookingReference: searchQuery.value.trim() || undefined,
      page: currentPage.value - 1,
      size: pageSize,
      sort: 'createdAt,desc',
    })
    const items = page.items ?? []
    rows.value = statusFilter.value
      ? items.filter((item) => item.refundStatus === statusFilter.value)
      : items
    totalItems.value = page.totalItems ?? items.length
    totalPages.value = Math.max(1, page.totalPages ?? 1)
  } catch (err) {
    error.value = normalizeApiError(err).message
  } finally {
    loading.value = false
  }
}

function applyFilters() {
  currentPage.value = 1
  fetchRefunds()
}

watch(statusFilter, applyFilters)

function openDecision(refund: AdminRefundRequest, kind: 'approve' | 'reject') {
  decisionTarget.value = { refund, kind }
  decisionReason.value = ''
}

async function submitDecision() {
  const target = decisionTarget.value
  if (!target) return
  busyId.value = target.refund.id
  try {
    const payload = { reason: decisionReason.value.trim() || undefined }
    if (target.kind === 'approve') {
      await refundAdminService.approve(target.refund.id, payload)
      toast.success(`Refund ${target.refund.refundReference || target.refund.id} approved.`)
    } else {
      await refundAdminService.reject(target.refund.id, payload)
      toast.success(`Refund ${target.refund.refundReference || target.refund.id} rejected.`)
    }
    decisionTarget.value = null
    await fetchRefunds()
  } catch (err) {
    toast.error(normalizeApiError(err).message)
  } finally {
    busyId.value = null
  }
}

async function processRefund(refund: AdminRefundRequest) {
  busyId.value = refund.id
  try {
    await refundAdminService.process(refund.id, { refundReference: refund.refundReference })
    toast.success(`Refund ${refund.refundReference || refund.id} processed.`)
    await fetchRefunds()
  } catch (err) {
    toast.error(normalizeApiError(err).message)
  } finally {
    busyId.value = null
  }
}

onMounted(fetchRefunds)
</script>

<template>
  <div class="min-h-screen bg-[#F7F5F0] p-6 space-y-6 font-sans">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-semibold text-[#26364A]" style="font-family: 'Playfair Display', serif">
          Refund Requests
        </h1>
        <p class="text-sm text-[#34495E]">Review, approve and process guest refund requests.</p>
      </div>

      <div class="flex flex-wrap gap-3">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Booking reference..."
          class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#26364A]"
          @keyup.enter="applyFilters"
        />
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

    <CommonApiError v-if="error" :error="error" retryable @retry="fetchRefunds" />

    <div v-else-if="loading" class="py-16 text-center text-sm text-[#34495E]">
      Loading refund requests...
    </div>

    <div
      v-else-if="rows.length === 0"
      class="rounded-xl border border-[#D6C2A3]/40 bg-white p-10 text-center text-sm text-[#34495E]"
    >
      No refund requests found.
    </div>

    <div v-else class="space-y-4">
      <div class="overflow-x-auto rounded-xl border border-[#D6C2A3]/40 bg-white shadow-sm">
        <table class="w-full text-left text-sm">
          <thead class="bg-[#F7F5F0] text-xs uppercase text-[#34495E]">
            <tr>
              <th class="px-4 py-3">Refund Ref</th>
              <th class="px-4 py-3">Booking</th>
              <th class="px-4 py-3">Amount</th>
              <th class="px-4 py-3">Reason</th>
              <th class="px-4 py-3">Status</th>
              <th class="px-4 py-3">Requested</th>
              <th class="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="refund in rows" :key="refund.id" class="hover:bg-[#F7F5F0]/50">
              <td class="px-4 py-3 font-mono text-xs font-medium text-[#26364A]">
                {{ refund.refundReference || `#${refund.id}` }}
              </td>
              <td class="px-4 py-3 font-mono text-xs text-[#34495E]">
                {{ refund.bookingReference || '—' }}
              </td>
              <td class="px-4 py-3 font-semibold text-[#26364A]">
                {{ refund.currency || 'USD' }} {{ Number(refund.amount || 0).toFixed(2) }}
              </td>
              <td class="max-w-[220px] truncate px-4 py-3 text-[#34495E]" :title="refund.reason">
                {{ refund.reason || '—' }}
              </td>
              <td class="px-4 py-3">
                <span
                  :class="[
                    'rounded-full px-2.5 py-0.5 text-xs font-medium',
                    statusBadgeClass(refund.refundStatus),
                  ]"
                >
                  ● {{ (refund.refundStatus || 'UNKNOWN').replace('_', ' ') }}
                </span>
              </td>
              <td class="px-4 py-3 text-xs text-slate-500">{{ formatDate(refund.createdAt) }}</td>
              <td class="px-4 py-3 text-right">
                <div class="flex flex-wrap justify-end gap-2">
                  <button
                    v-if="refund.refundStatus === 'PENDING'"
                    class="rounded-md bg-emerald-600 px-3 py-1 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                    :disabled="busyId === refund.id"
                    @click="openDecision(refund, 'approve')"
                  >
                    Approve
                  </button>
                  <button
                    v-if="refund.refundStatus === 'PENDING'"
                    class="rounded-md bg-red-600 px-3 py-1 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50"
                    :disabled="busyId === refund.id"
                    @click="openDecision(refund, 'reject')"
                  >
                    Reject
                  </button>
                  <button
                    v-if="refund.refundStatus === 'APPROVED'"
                    class="rounded-md bg-[#26364A] px-3 py-1 text-xs font-medium text-white hover:bg-[#34495E] disabled:opacity-50"
                    :disabled="busyId === refund.id"
                    @click="processRefund(refund)"
                  >
                    {{ busyId === refund.id ? 'Working…' : 'Process' }}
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
        @change="fetchRefunds"
      />
    </div>

    <!-- Decision Modal -->
    <div
      v-if="decisionTarget"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div class="w-full max-w-md rounded-xl bg-white p-6 shadow-xl space-y-4">
        <h2 class="text-xl font-semibold text-[#26364A]" style="font-family: 'Playfair Display', serif">
          {{ decisionTarget.kind === 'approve' ? 'Approve Refund' : 'Reject Refund' }}
        </h2>
        <p class="text-sm text-[#34495E]">
          {{ decisionTarget.kind === 'approve' ? 'Approve' : 'Reject' }}
          refund
          <span class="font-mono">{{
            decisionTarget.refund.refundReference || `#${decisionTarget.refund.id}`
          }}</span>
          for
          {{ decisionTarget.refund.currency || 'USD' }}
          {{ Number(decisionTarget.refund.amount || 0).toFixed(2) }}?
        </p>
        <div>
          <label class="mb-1 block text-sm text-slate-500">Reason (optional)</label>
          <textarea
            v-model="decisionReason"
            rows="3"
            class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#26364A]"
            placeholder="Internal note for this decision"
          />
        </div>
        <div class="flex justify-end gap-2">
          <button
            class="rounded-lg border border-slate-200 px-4 py-2 text-sm text-[#26364A]"
            @click="decisionTarget = null"
          >
            Cancel
          </button>
          <button
            class="rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
            :class="
              decisionTarget.kind === 'approve'
                ? 'bg-emerald-600 hover:bg-emerald-700'
                : 'bg-red-600 hover:bg-red-700'
            "
            :disabled="busyId === decisionTarget.refund.id"
            @click="submitDecision"
          >
            {{
              busyId === decisionTarget.refund.id
                ? 'Submitting…'
                : decisionTarget.kind === 'approve'
                  ? 'Approve'
                  : 'Reject'
            }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
