<script setup lang="ts">
import { paymentAdminService } from '~/services/admin/paymentAdminService'
import { normalizeApiError } from '~/utils/normalizeApiError'
import type { AdminPaymentRecord, AdminPaymentStatus } from '~/types/admin'

definePageMeta({
  layout: 'admin',
  roles: ['HOTEL_ADMIN'],
})

const payments = ref<AdminPaymentRecord[]>([])
const loading = ref(true)
const error = ref<string | null>(null)
const searchQuery = ref('')
const statusFilter = ref<AdminPaymentStatus | ''>('')
const selected = ref<AdminPaymentRecord | null>(null)

const filteredPayments = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return payments.value.filter((p) => {
    if (statusFilter.value && p.status !== statusFilter.value) return false
    if (!q) return true
    return (
      p.transactionRef.toLowerCase().includes(q) ||
      p.bookingCode.toLowerCase().includes(q) ||
      (p.receiptNumber ?? '').toLowerCase().includes(q) ||
      (p.recordedBy ?? '').toLowerCase().includes(q)
    )
  })
})

function statusBadgeClass(status: AdminPaymentStatus) {
  switch (status) {
    case 'PAID':
      return 'bg-emerald-50 text-emerald-700'
    case 'PENDING':
      return 'bg-amber-50 text-amber-700'
    case 'FAILED':
      return 'bg-red-50 text-red-700'
    case 'CANCELED':
      return 'bg-slate-100 text-slate-600'
    case 'REVERSED':
      return 'bg-orange-50 text-orange-700'
    case 'REFUNDED':
    case 'PARTIALLY_REFUNDED':
      return 'bg-purple-50 text-purple-700'
    default:
      return 'bg-slate-100 text-slate-600'
  }
}

async function fetchPayments() {
  loading.value = true
  error.value = null
  try {
    const res = await paymentAdminService.list()
    payments.value = res.items ?? []
  } catch (err) {
    error.value = normalizeApiError(err).message
  } finally {
    loading.value = false
  }
}

onMounted(fetchPayments)
</script>

<template>
  <div class="min-h-screen bg-[#F7F5F0] p-6 space-y-6 font-sans">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-semibold text-[#26364A]" style="font-family: 'Playfair Display', serif">
          Payment Review
        </h1>
        <p class="text-sm text-[#34495E]">
          Review hotel payment records and transaction details.
        </p>
      </div>

      <div class="flex flex-wrap gap-3">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search booking, ref, receipt..."
          class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#26364A]"
          @keyup.enter="fetchPayments"
        />
        <select
          v-model="statusFilter"
          class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#26364A]"
        >
          <option value="">All Statuses</option>
          <option value="PAID">Paid</option>
          <option value="PENDING">Pending</option>
          <option value="FAILED">Failed</option>
          <option value="CANCELED">Canceled</option>
          <option value="REVERSED">Reversed</option>
          <option value="REFUNDED">Refunded</option>
          <option value="PARTIALLY_REFUNDED">Partially Refunded</option>
        </select>
        <button
          class="rounded-lg bg-[#26364A] px-4 py-2 text-sm font-medium text-white hover:bg-[#34495E]"
          @click="fetchPayments"
        >
          Search
        </button>
      </div>
    </div>

    <CommonApiError v-if="error" :error="error" retryable @retry="fetchPayments" />

    <div v-else-if="loading" class="py-16 text-center text-sm text-[#34495E]">
      Loading payment records...
    </div>

    <div v-else class="overflow-x-auto rounded-xl border border-[#D6C2A3]/40 bg-white shadow-sm">
      <table class="w-full text-left text-sm">
        <thead class="bg-[#F7F5F0] text-xs uppercase text-[#34495E]">
          <tr>
            <th class="px-4 py-3">Transaction Ref</th>
            <th class="px-4 py-3">Booking</th>
            <th class="px-4 py-3">Type</th>
            <th class="px-4 py-3">Method</th>
            <th class="px-4 py-3">Amount</th>
            <th class="px-4 py-3">Status</th>
            <th class="px-4 py-3 text-right">Details</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          <tr v-if="!filteredPayments.length">
            <td colspan="7" class="px-4 py-10 text-center text-sm text-slate-500">
              No payment records match your filters.
            </td>
          </tr>
          <tr v-for="item in filteredPayments" :key="item.id" class="hover:bg-[#F7F5F0]/50">
            <td class="px-4 py-3 font-mono text-xs font-medium text-[#26364A]">{{ item.transactionRef }}</td>
            <td class="px-4 py-3 font-medium text-[#26364A]">{{ item.bookingCode }}</td>
            <td class="px-4 py-3 text-[#34495E]">{{ item.paymentType ?? '—' }}</td>
            <td class="px-4 py-3 text-slate-600">{{ item.method }}</td>
            <td class="px-4 py-3 font-semibold text-[#26364A]">{{ item.currency }} {{ item.amount.toFixed(2) }}</td>
            <td class="px-4 py-3">
              <span :class="['rounded-full px-2.5 py-0.5 text-xs font-medium', statusBadgeClass(item.status)]">
                ● {{ item.status.replace('_', ' ') }}
              </span>
            </td>
            <td class="px-4 py-3 text-right">
              <button
                class="rounded-md border border-slate-200 px-3 py-1 text-xs font-medium text-[#26364A] hover:bg-[#F7F5F0]"
                @click="selected = item"
              >
                View
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Payment Detail Modal -->
    <div v-if="selected" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div class="w-full max-w-md rounded-xl bg-white p-6 shadow-xl space-y-4">
        <h2 class="text-xl font-semibold text-[#26364A]" style="font-family: 'Playfair Display', serif">
          Transaction Details
        </h2>
        <div class="space-y-2 rounded-lg bg-[#F7F5F0] p-4 text-sm">
          <div class="flex justify-between">
            <span class="text-slate-500">Reference</span>
            <span class="font-mono font-medium text-[#26364A]">{{ selected.transactionRef }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-slate-500">Booking</span>
            <span class="font-medium text-[#26364A]">{{ selected.bookingCode }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-slate-500">Type</span>
            <span class="font-medium text-[#26364A]">{{ selected.paymentType ?? '—' }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-slate-500">Amount</span>
            <span class="font-semibold text-[#26364A]">{{ selected.currency }} {{ selected.amount.toFixed(2) }}</span>
          </div>
          <div v-if="selected.refundedAmount" class="flex justify-between">
            <span class="text-slate-500">Refunded</span>
            <span class="font-medium text-purple-700">{{ selected.currency }} {{ selected.refundedAmount.toFixed(2) }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-slate-500">Method</span>
            <span class="font-medium text-[#26364A]">{{ selected.method }}</span>
          </div>
          <div v-if="selected.receiptNumber" class="flex justify-between">
            <span class="text-slate-500">Receipt</span>
            <span class="font-mono text-[#34495E]">{{ selected.receiptNumber }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-slate-500">Status</span>
            <span class="font-medium text-[#26364A]">{{ selected.status.replace('_', ' ') }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-slate-500">Paid At</span>
            <span class="text-[#34495E]">{{ selected.paidAt || '—' }}</span>
          </div>
          <div v-if="selected.recordedBy" class="flex justify-between">
            <span class="text-slate-500">Recorded By</span>
            <span class="text-[#34495E]">{{ selected.recordedBy }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-slate-500">Date</span>
            <span class="text-[#34495E]">{{ selected.createdAt }}</span>
          </div>
        </div>
        <div class="flex justify-end">
          <button class="rounded-lg border border-slate-200 px-4 py-2 text-sm text-[#26364A]" @click="selected = null">
            Close
          </button>
        </div>
      </div>
    </div>
  </div>
</template>