<script setup lang="ts">
import { roomAdminService } from '~/services/admin/roomAdminService'
import { normalizeApiError } from '~/utils/normalizeApiError'
import type { PhysicalRoom } from '~/types/admin'

definePageMeta({
  layout: 'admin',
  middleware: ['auth', 'role'],
  roles: ['HOTEL_ADMIN'],
})

const toast = useNotificationStore()

const rooms = ref<PhysicalRoom[]>([])
const loading = ref(true)
const error = ref<string | null>(null)
const statusFilter = ref('')
const searchQuery = ref('')

// Edit Notes Modal
const editingRoom = ref<PhysicalRoom | null>(null)
const notesInput = ref('')
const savingNotes = ref(false)

const filteredRooms = computed(() => {
  return rooms.value.filter((r) => {
    const matchesStatus = !statusFilter.value || r.operationalStatus === statusFilter.value
    const q = searchQuery.value.trim().toLowerCase()
    const matchesSearch =
      !q ||
      r.roomNumber.toLowerCase().includes(q) ||
      r.roomTypeName.toLowerCase().includes(q) ||
      r.floor.toLowerCase().includes(q)
    return matchesStatus && matchesSearch
  })
})

function statusBadgeClass(status: PhysicalRoom['operationalStatus']) {
  switch (status) {
    case 'AVAILABLE':
      return 'bg-emerald-50 text-emerald-700'
    case 'OCCUPIED':
      return 'bg-blue-50 text-blue-700'
    case 'MAINTENANCE':
      return 'bg-amber-50 text-amber-700'
    case 'OUT_OF_SERVICE':
      return 'bg-red-50 text-red-700'
    default:
      return 'bg-slate-100 text-slate-600'
  }
}

async function fetchRooms() {
  loading.value = true
  error.value = null
  try {
    rooms.value = await roomAdminService.getPhysicalRooms()
  } catch (err) {
    error.value = normalizeApiError(err).message
  } finally {
    loading.value = false
  }
}

async function handleStatusChange(room: PhysicalRoom, newStatus: PhysicalRoom['operationalStatus']) {
  const previous = room.operationalStatus
  room.operationalStatus = newStatus
  try {
    await roomAdminService.updatePhysicalRoom(room.id, { operationalStatus: newStatus })
    toast.success(`Room ${room.roomNumber} status updated to ${newStatus}.`)
  } catch (err) {
    room.operationalStatus = previous
    toast.error(normalizeApiError(err).message)
  }
}

function openNotesModal(room: PhysicalRoom) {
  editingRoom.value = room
  notesInput.value = room.notes || ''
}

async function saveNotes() {
  if (!editingRoom.value) return
  savingNotes.value = true
  try {
    await roomAdminService.updatePhysicalRoom(editingRoom.value.id, { notes: notesInput.value.trim() })
    editingRoom.value.notes = notesInput.value.trim()
    toast.success(`Room ${editingRoom.value.roomNumber} notes updated.`)
    editingRoom.value = null
  } catch (err) {
    toast.error(normalizeApiError(err).message)
  } finally {
    savingNotes.value = false
  }
}

onMounted(fetchRooms)
</script>

<template>
  <div class="min-h-screen bg-[#F7F5F0] p-6 space-y-6 font-sans">
    <!-- Header -->
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-semibold text-[#26364A]" style="font-family: 'Playfair Display', serif">
          Room Management
        </h1>
        <p class="text-sm text-[#34495E]">
          View physical room inventory and update permitted operational details.
        </p>
      </div>

      <div class="flex flex-wrap gap-3">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search room #, floor, type..."
          class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#26364A]"
        />
        <select
          v-model="statusFilter"
          class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#26364A]"
        >
          <option value="">All Statuses</option>
          <option value="AVAILABLE">Available</option>
          <option value="OCCUPIED">Occupied</option>
          <option value="MAINTENANCE">Maintenance</option>
          <option value="OUT_OF_SERVICE">Out of Service</option>
        </select>
      </div>
    </div>

    <ApiErrorState v-if="error" :message="error" @retry="fetchRooms" />

    <div v-else-if="loading" class="py-16 text-center text-sm text-[#34495E]">
      Loading physical room inventory...
    </div>

    <div v-else class="overflow-x-auto rounded-xl border border-[#D6C2A3]/40 bg-white shadow-sm">
      <table class="w-full text-left text-sm">
        <thead class="bg-[#F7F5F0] text-xs uppercase text-[#34495E]">
          <tr>
            <th class="px-4 py-3">Room #</th>
            <th class="px-4 py-3">Floor</th>
            <th class="px-4 py-3">Room Type</th>
            <th class="px-4 py-3">Status</th>
            <th class="px-4 py-3">Notes</th>
            <th class="px-4 py-3 text-right">Update Status</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          <tr v-for="room in filteredRooms" :key="room.id" class="hover:bg-[#F7F5F0]/50">
            <td class="px-4 py-3 font-semibold text-[#26364A]">{{ room.roomNumber }}</td>
            <td class="px-4 py-3 text-[#34495E]">{{ room.floor }}</td>
            <td class="px-4 py-3 text-[#26364A]">{{ room.roomTypeName }}</td>
            <td class="px-4 py-3">
              <span :class="['rounded-full px-2.5 py-0.5 text-xs font-medium', statusBadgeClass(room.operationalStatus)]">
                ● {{ room.operationalStatus.replace('_', ' ') }}
              </span>
            </td>
            <td class="px-4 py-3 max-w-xs truncate text-slate-600">
              {{ room.notes || '—' }}
            </td>
            <td class="px-4 py-3 text-right space-x-2">
              <select
                :value="room.operationalStatus"
                class="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs text-[#26364A]"
                @change="handleStatusChange(room, ($event.target as HTMLSelectElement).value as PhysicalRoom['operationalStatus'])"
              >
                <option value="AVAILABLE">Available</option>
                <option value="OCCUPIED">Occupied</option>
                <option value="MAINTENANCE">Maintenance</option>
                <option value="OUT_OF_SERVICE">Out of Service</option>
              </select>
              <button
                class="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-[#26364A] hover:bg-[#F7F5F0]"
                @click="openNotesModal(room)"
              >
                Notes
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Notes Modal -->
    <div v-if="editingRoom" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div class="w-full max-w-md rounded-xl bg-white p-6 shadow-xl space-y-4">
        <h2 class="text-lg font-semibold text-[#26364A]" style="font-family: 'Playfair Display', serif">
          Room {{ editingRoom.roomNumber }} Notes
        </h2>
        <textarea
          v-model="notesInput"
          rows="4"
          class="w-full rounded-lg border border-slate-300 p-2.5 text-sm"
          placeholder="Add maintenance or operational notes..."
        />
        <div class="flex justify-end gap-2">
          <button class="rounded-lg border border-slate-200 px-4 py-2 text-sm text-[#26364A]" @click="editingRoom = null">
            Cancel
          </button>
          <button
            class="rounded-lg bg-[#26364A] px-4 py-2 text-sm font-medium text-white hover:bg-[#34495E] disabled:opacity-50"
            :disabled="savingNotes"
            @click="saveNotes"
          >
            {{ savingNotes ? 'Saving...' : 'Save Notes' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>