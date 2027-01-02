<script setup lang="ts">
import { reservationAdminService } from '~/services/admin/reservationAdminService'
import type { ReservationAction } from '~/services/admin/reservationAdminService'
import { normalizeApiError } from '~/utils/normalizeApiError'
import type { AdminReservation, ReservationStatus } from '~/types/admin'

definePageMeta({
  layout: 'admin',
  roles: ['HOTEL_ADMIN', 'SUPER_ADMIN'],
})

const toast = useToast()

const rows = ref<AdminReservation[]>([])
const loading = ref(true)
const error = ref<string | null>(null)
const busyRef = ref<string | null>(null)

const searchQuery = ref('')
const statusFilter = ref<ReservationStatus | ''>('')
const currentPage = ref(1)
const pageSize = 10
const totalPages = ref(1)
const totalItems = ref(0)

const selected = ref<AdminReservation | null>(null)
const cancelTarget = ref<AdminReservation | null>(null)
const cancelReason = ref('')

const statusOptions: { label: string; value: ReservationStatus | '' }[] = [
  { label: 'All Statuses', value: '' },
  { label: 'Pending', value: 'PENDING' },
  { label: 'Confirmed', value: 'CONFIRMED' },
  { label: 'Checked In', value: 'CHECKED_IN' },
  { label: 'Checked Out', value: 'CHECKED_OUT' },
  { label: 'Canceled', value: 'CANCELED' },
  { label: 'Completed', value: 'COMPLETED' },
  { label: 'Expired', value: 'EXPIRED' },
]

function statusBadgeClass(status?: ReservationStatus) {
  switch (status) {
    case 'CONFIRMED':
      return 'bg-emerald-50 text-emerald-700'
    case 'PENDING':
      return 'bg-amber-50 text-amber-700'
    case 'CHECKED_IN':
      return 'bg-blue-50 text-blue-700'
    case 'CHECKED_OUT':
    case 'COMPLETED':
      return 'bg-slate-100 text-slate-600'
    case 'CANCELED':
    case 'EXPIRED':
      return 'bg-red-50 text-red-700'
    default:
      return 'bg-slate-100 text-slate-600'
  }
}

function actionsFor(status?: ReservationStatus): ReservationAction[] {
  switch (status) {
    case 'PENDING':
      return ['confirm', 'cancel']
    case 'CONFIRMED':
      return ['check-in', 'cancel']
    case 'CHECKED_IN':
      return ['check-out']
    default:
      return []
  }
}

function actionLabel(action: ReservationAction) {
  switch (action) {
    case 'confirm':
      return 'Confirm'
    case 'cancel':
      return 'Cancel'
    case 'check-in':
      return 'Check In'
    case 'check-out':
      return 'Check Out'
    case 'complete':
      return 'Complete'
  }
}

async function fetchReservations() {
  loading.value = true
  error.value = null
  try {
    const page = await reservationAdminService.list({
      bookingReference: searchQuery.value.trim() || undefined,
      guestName: searchQuery.value.trim() || undefined,
      status: statusFilter.value || undefined,
      page: currentPage.value - 1,
      size: pageSize,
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

async function runAction(row: AdminReservation, action: ReservationAction) {
  if (action === 'cancel') {
    cancelTarget.value = row
    cancelReason.value = ''
    return
  }

  busyRef.value = `${row.bookingReference}:${action}`
  try {
    await reservationAdminService.performAction(row.bookingReference, action)
    toast.success(`${actionLabel(action)} succeeded for ${row.bookingReference}.`)
    await fetchReservations()
  } catch (err) {
    toast.error(normalizeApiError(err).message)
  } finally {
    busyRef.value = null
  }
}

async function confirmCancel() {
  const row = cancelTarget.value
  if (!row) return
  busyRef.value = `${row.bookingReference}:cancel`
  try {
    await reservationAdminService.performAction(row.bookingReference, 'cancel', {
      reason: cancelReason.value.trim() || undefined,
    })
    toast.success(`Reservation ${row.bookingReference} canceled.`)
    cancelTarget.value = null
    await fetchReservations()
  } catch (err) {
    toast.error(normalizeApiError(err).message)
  } finally {
    busyRef.value = null
  }
}

function applyFilters() {
  currentPage.value = 1
  fetchReservations()
}

watch(statusFilter, applyFilters)

onMounted(fetchReservations)
</script>

<template>
  <div class="min-h-screen bg-[#F7F5F0] p-6 space-y-6 font-sans">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-semibold text-[#26364A]" style="font-family: 'Playfair Display', serif">
          Reservations
        </h1>
        <p class="text-sm text-[#34495E]">Search reservations and run front-desk actions.</p>
      </div>

      <div class="flex flex-wrap gap-3">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Booking ref or guest..."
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

    <CommonApiError v-if="error" :error="error" retryable @retry="fetchReservations" />

    <div v-else-if="loading" class="py-16 text-center text-sm text-[#34495E]">
      Loading reservations...
    </div>

    <div
      v-else-if="rows.length === 0"
      class="rounded-xl border border-[#D6C2A3]/40 bg-white p-10 text-center text-sm text-[#34495E]"
    >
      No reservations match your search.
    </div>

    <div v-else class="space-y-4">
      <div class="overflow-x-auto rounded-xl border border-[#D6C2A3]/40 bg-white shadow-sm">
        <table class="w-full text-left text-sm">
          <thead class="bg-[#F7F5F0] text-xs uppercase text-[#34495E]">
            <tr>
              <th class="px-4 py-3">Booking</th>
              <th class="px-4 py-3">Guest</th>
              <th class="px-4 py-3">Room Type</th>
              <th class="px-4 py-3">Stay</th>
              <th class="px-4 py-3">Status</th>
              <th class="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="row in rows" :key="row.bookingReference" class="hover:bg-[#F7F5F0]/50">
              <td class="px-4 py-3 font-mono text-xs font-medium text-[#26364A]">
                {{ row.bookingReference }}
              </td>
              <td class="px-4 py-3">
                <div class="font-medium text-[#26364A]">{{ row.primaryGuestName || '—' }}</div>
                <div class="text-xs text-slate-500">{{ row.primaryGuestEmail }}</div>
              </td>
              <td class="px-4 py-3 text-[#34495E]">
                {{ row.roomTypeName || '—' }}
                <span v-if="row.assignedRoomNumber" class="text-xs text-slate-500">
                  · Room {{ row.assignedRoomNumber }}
                </span>
              </td>
              <td class="px-4 py-3 text-xs text-[#34495E]">
                {{ row.checkInDate || '—' }} → {{ row.checkOutDate || '—' }}
              </td>
              <td class="px-4 py-3">
                <span
                  :class="['rounded-full px-2.5 py-0.5 text-xs font-medium', statusBadgeClass(row.status)]"
                >
                  ● {{ (row.status || 'UNKNOWN').replace('_', ' ') }}
                </span>
              </td>
              <td class="px-4 py-3 text-right">
                <div class="flex flex-wrap justify-end gap-2">
                  <button
                    class="rounded-md border border-slate-200 px-3 py-1 text-xs font-medium text-[#26364A] hover:bg-[#F7F5F0]"
                    @click="selected = row"
                  >
                    View
                  </button>
                  <button
                    v-for="action in actionsFor(row.status)"
                    :key="action"
                    :disabled="busyRef === `${row.bookingReference}:${action}`"
                    class="rounded-md px-3 py-1 text-xs font-medium text-white disabled:opacity-50"
                    :class="
                      action === 'cancel'
                        ? 'bg-red-600 hover:bg-red-700'
                        : 'bg-[#26364A] hover:bg-[#34495E]'
                    "
                    @click="runAction(row, action)"
                  >
                    {{ busyRef === `${row.bookingReference}:${action}` ? 'Working…' : actionLabel(action) }}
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
        @change="fetchReservations"
      />
    </div>

    <!-- Reservation Detail Modal -->
    <div v-if="selected" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div class="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        <h2 class="text-xl font-semibold text-[#26364A]" style="font-family: 'Playfair Display', serif">
          Reservation Details
        </h2>
        <div class="mt-4 space-y-2 rounded-lg bg-[#F7F5F0] p-4 text-sm">
          <div class="flex justify-between gap-4">
            <span class="text-slate-500">Booking</span>
            <span class="font-mono font-medium text-[#26364A]">{{ selected.bookingReference }}</span>
          </div>
          <div class="flex justify-between gap-4">
            <span class="text-slate-500">Guest</span>
            <span class="font-medium text-[#26364A]">{{ selected.primaryGuestName || '—' }}</span>
          </div>
          <div class="flex justify-between gap-4">
            <span class="text-slate-500">Contact</span>
            <span class="text-[#34495E]">{{ selected.primaryGuestPhone || selected.primaryGuestEmail || '—' }}</span>
          </div>
          <div class="flex justify-between gap-4">
            <span class="text-slate-500">Room Type</span>
            <span class="text-[#34495E]">{{ selected.roomTypeName || '—' }}</span>
          </div>
          <div class="flex justify-between gap-4">
            <span class="text-slate-500">Stay</span>
            <span class="text-[#34495E]">{{ selected.checkInDate }} → {{ selected.checkOutDate }}</span>
          </div>
          <div class="flex justify-between gap-4">
            <span class="text-slate-500">Guests / Rooms</span>
            <span class="text-[#34495E]">{{ selected.guestCount ?? '—' }} / {{ selected.roomQuantity ?? '—' }}</span>
          </div>
          <div class="flex justify-between gap-4">
            <span class="text-slate-500">Source</span>
            <span class="text-[#34495E]">{{ selected.source || '—' }}</span>
          </div>
          <div class="flex justify-between gap-4">
            <span class="text-slate-500">Status</span>
            <span class="font-medium text-[#26364A]">{{ selected.status }}</span>
          </div>
        </div>
        <div class="mt-4 flex justify-end">
          <button
            class="rounded-lg border border-slate-200 px-4 py-2 text-sm text-[#26364A]"
            @click="selected = null"
          >
            Close
          </button>
        </div>
      </div>
    </div>

    <!-- Cancel Modal -->
    <div
      v-if="cancelTarget"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div class="w-full max-w-md rounded-xl bg-white p-6 shadow-xl space-y-4">
        <h2 class="text-xl font-semibold text-[#26364A]" style="font-family: 'Playfair Display', serif">
          Cancel Reservation
        </h2>
        <p class="text-sm text-[#34495E]">
          Cancel <span class="font-mono">{{ cancelTarget.bookingReference }}</span> for
          {{ cancelTarget.primaryGuestName || 'this guest' }}? This cannot be undone.
        </p>
        <textarea
          v-model="cancelReason"
          rows="3"
          placeholder="Reason (optional)"
          class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#26364A]"
        />
        <div class="flex justify-end gap-2">
          <button
            class="rounded-lg border border-slate-200 px-4 py-2 text-sm text-[#26364A]"
            @click="cancelTarget = null"
          >
            Keep Reservation
          </button>
          <button
            class="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
            :disabled="busyRef === `${cancelTarget.bookingReference}:cancel`"
            @click="confirmCancel"
          >
            {{
              busyRef === `${cancelTarget.bookingReference}:cancel` ? 'Canceling…' : 'Cancel Reservation'
            }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
