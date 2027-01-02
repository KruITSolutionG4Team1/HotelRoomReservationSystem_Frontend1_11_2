<script setup lang="ts">
import { staffAdminService } from '~/services/admin/staffAdminService'
import { normalizeApiError } from '~/utils/normalizeApiError'
import type { CreateStaffRequest, HotelStaff, StaffDuty, UpdateStaffRequest } from '~/types/admin'

definePageMeta({
  layout: 'admin',
  roles: ['HOTEL_ADMIN', 'SUPER_ADMIN'],
})

const toast = useToast()

const rows = ref<HotelStaff[]>([])
const loading = ref(true)
const error = ref<string | null>(null)
const busyId = ref<number | null>(null)

const searchQuery = ref('')
const dutyFilter = ref<StaffDuty | ''>('')
const currentPage = ref(1)
const pageSize = 10
const totalPages = ref(1)
const totalItems = ref(0)

const showCreate = ref(false)
const creating = ref(false)
const createError = ref<string | null>(null)
const createForm = ref<CreateStaffRequest>({
  fullName: '',
  email: '',
  phone: '',
  password: '',
  role: 'STAFF',
  staffDuty: 'FRONT_DESK',
})

const editing = ref<HotelStaff | null>(null)
const saving = ref(false)
const editForm = ref<UpdateStaffRequest>({ fullName: '', phone: '', staffDuty: 'FRONT_DESK' })

const dutyOptions: { label: string; value: StaffDuty | '' }[] = [
  { label: 'All Duties', value: '' },
  { label: 'Front Desk', value: 'FRONT_DESK' },
  { label: 'Housekeeping', value: 'HOUSEKEEPING' },
]

function dutyLabel(duty?: StaffDuty) {
  if (duty === 'FRONT_DESK') return 'Front Desk'
  if (duty === 'HOUSEKEEPING') return 'Housekeeping'
  return '—'
}

async function fetchStaff() {
  loading.value = true
  error.value = null
  try {
    const page = await staffAdminService.list({
      search: searchQuery.value.trim() || undefined,
      staffDuty: dutyFilter.value || undefined,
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
  fetchStaff()
}

watch(dutyFilter, applyFilters)

function isValidPhone(value: string) {
  const raw = value.replace(/[\s().-]/g, '')
  return /^\+?\d{8,15}$/.test(raw)
}

async function submitCreate() {
  creating.value = true
  createError.value = null
  try {
    const fullName = createForm.value.fullName.trim()
    const email = createForm.value.email.trim()
    const phone = createForm.value.phone.trim()
    if (!fullName || !email || !phone || !createForm.value.password) {
      createError.value = 'Full name, email, phone and password are required.'
      return
    }
    if (!isValidPhone(phone)) {
      createError.value = 'Enter a valid phone number.'
      return
    }
    await staffAdminService.create({
      ...createForm.value,
      fullName,
      email,
      phone,
      staffDuty: createForm.value.role === 'STAFF' ? createForm.value.staffDuty : undefined,
    })
    toast.success(`${createForm.value.fullName} added to the team.`)
    showCreate.value = false
    createForm.value = {
      fullName: '',
      email: '',
      phone: '',
      password: '',
      role: 'STAFF',
      staffDuty: 'FRONT_DESK',
    }
    await fetchStaff()
  } catch (err) {
    createError.value = normalizeApiError(err).message
  } finally {
    creating.value = false
  }
}

function openEdit(staff: HotelStaff) {
  editing.value = staff
  editForm.value = {
    fullName: staff.fullName,
    phone: staff.phone ?? '',
    staffDuty: staff.staffDuty ?? 'FRONT_DESK',
  }
}

async function submitEdit() {
  if (!editing.value) return
  const fullName = editForm.value.fullName?.trim() ?? ''
  const phone = editForm.value.phone?.trim() ?? ''
  if (!fullName) {
    toast.error('Full name is required.')
    return
  }
  if (phone && !isValidPhone(phone)) {
    toast.error('Enter a valid phone number.')
    return
  }
  const payload: UpdateStaffRequest = { fullName }
  if (phone) payload.phone = phone
  if (editing.value.role === 'STAFF' && editForm.value.staffDuty) {
    payload.staffDuty = editForm.value.staffDuty
  }
  saving.value = true
  try {
    await staffAdminService.update(editing.value.id, payload)
    toast.success('Staff member updated.')
    editing.value = null
    await fetchStaff()
  } catch (err) {
    toast.error(normalizeApiError(err).message)
  } finally {
    saving.value = false
  }
}

async function toggleActive(staff: HotelStaff) {
  busyId.value = staff.id
  try {
    await staffAdminService.setActive(staff.id, !staff.active)
    toast.success(
      `${staff.fullName} ${staff.active ? 'deactivated' : 'activated'}.`,
    )
    await fetchStaff()
  } catch (err) {
    toast.error(normalizeApiError(err).message)
  } finally {
    busyId.value = null
  }
}

async function resetPassword(staff: HotelStaff) {
  busyId.value = staff.id
  try {
    await staffAdminService.triggerPasswordReset(staff.id)
    toast.success(`Password reset email sent to ${staff.email}.`)
  } catch (err) {
    toast.error(normalizeApiError(err).message)
  } finally {
    busyId.value = null
  }
}

onMounted(fetchStaff)
</script>

<template>
  <div class="min-h-screen bg-[#F7F5F0] p-6 space-y-6 font-sans">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-semibold text-[#26364A]" style="font-family: 'Playfair Display', serif">
          Staff Management
        </h1>
        <p class="text-sm text-[#34495E]">Front desk and housekeeping accounts.</p>
      </div>

      <div class="flex flex-wrap gap-3">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search name or email..."
          class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#26364A]"
          @keyup.enter="applyFilters"
        />
        <select
          v-model="dutyFilter"
          class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#26364A]"
        >
          <option v-for="option in dutyOptions" :key="option.value" :value="option.value">
            {{ option.label }}
          </option>
        </select>
        <button
          class="rounded-lg bg-[#26364A] px-4 py-2 text-sm font-medium text-white hover:bg-[#34495E]"
          @click="applyFilters"
        >
          Search
        </button>
        <button
          class="rounded-lg border border-[#26364A] px-4 py-2 text-sm font-medium text-[#26364A] hover:bg-white"
          @click="showCreate = true"
        >
          + Add Staff
        </button>
      </div>
    </div>

    <CommonApiError v-if="error" :error="error" retryable @retry="fetchStaff" />

    <div v-else-if="loading" class="py-16 text-center text-sm text-[#34495E]">Loading staff...</div>

    <div
      v-else-if="rows.length === 0"
      class="rounded-xl border border-[#D6C2A3]/40 bg-white p-10 text-center text-sm text-[#34495E]"
    >
      No staff members found.
    </div>

    <div v-else class="space-y-4">
      <div class="overflow-x-auto rounded-xl border border-[#D6C2A3]/40 bg-white shadow-sm">
        <table class="w-full text-left text-sm">
          <thead class="bg-[#F7F5F0] text-xs uppercase text-[#34495E]">
            <tr>
              <th class="px-4 py-3">Name</th>
              <th class="px-4 py-3">Email</th>
              <th class="px-4 py-3">Phone</th>
              <th class="px-4 py-3">Duty</th>
              <th class="px-4 py-3">Status</th>
              <th class="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="staff in rows" :key="staff.id" class="hover:bg-[#F7F5F0]/50">
              <td class="px-4 py-3 font-medium text-[#26364A]">{{ staff.fullName }}</td>
              <td class="px-4 py-3 text-[#34495E]">{{ staff.email }}</td>
              <td class="px-4 py-3 text-slate-600">{{ staff.phone || '—' }}</td>
              <td class="px-4 py-3 text-[#34495E]">{{ dutyLabel(staff.staffDuty) }}</td>
              <td class="px-4 py-3">
                <span
                  :class="[
                    'rounded-full px-2.5 py-0.5 text-xs font-medium',
                    staff.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500',
                  ]"
                >
                  ● {{ staff.active ? 'Active' : 'Inactive' }}
                </span>
              </td>
              <td class="px-4 py-3 text-right">
                <div class="flex flex-wrap justify-end gap-2">
                  <button
                    class="rounded-md border border-slate-200 px-3 py-1 text-xs font-medium text-[#26364A] hover:bg-[#F7F5F0]"
                    @click="openEdit(staff)"
                  >
                    Edit
                  </button>
                  <button
                    class="rounded-md border border-slate-200 px-3 py-1 text-xs font-medium text-[#26364A] hover:bg-[#F7F5F0]"
                    :disabled="busyId === staff.id"
                    @click="resetPassword(staff)"
                  >
                    Reset Password
                  </button>
                  <button
                    class="rounded-md px-3 py-1 text-xs font-medium text-white disabled:opacity-50"
                    :class="
                      staff.active
                        ? 'bg-red-600 hover:bg-red-700'
                        : 'bg-emerald-600 hover:bg-emerald-700'
                    "
                    :disabled="busyId === staff.id"
                    @click="toggleActive(staff)"
                  >
                    {{ busyId === staff.id ? '…' : staff.active ? 'Deactivate' : 'Activate' }}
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
        @change="fetchStaff"
      />
    </div>

    <!-- Create Staff Modal -->
    <div v-if="showCreate" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div class="w-full max-w-md rounded-xl bg-white p-6 shadow-xl space-y-4">
        <h2 class="text-xl font-semibold text-[#26364A]" style="font-family: 'Playfair Display', serif">
          Add Staff Member
        </h2>

        <CommonApiError v-if="createError" :error="createError" />

        <div class="space-y-3 text-sm">
          <div>
            <label class="mb-1 block text-slate-500">Full Name</label>
            <input
              v-model="createForm.fullName"
              type="text"
              class="w-full rounded-lg border border-slate-300 px-3 py-2"
              placeholder="Jane Doe"
            />
          </div>
          <div>
            <label class="mb-1 block text-slate-500">Email</label>
            <input
              v-model="createForm.email"
              type="email"
              class="w-full rounded-lg border border-slate-300 px-3 py-2"
              placeholder="jane@stayhotel.com"
            />
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="mb-1 block text-slate-500">Phone</label>
              <input
                v-model="createForm.phone"
                type="text"
                class="w-full rounded-lg border border-slate-300 px-3 py-2"
                placeholder="+855..."
              />
            </div>
            <div>
              <label class="mb-1 block text-slate-500">Password</label>
              <input
                v-model="createForm.password"
                type="password"
                class="w-full rounded-lg border border-slate-300 px-3 py-2"
                placeholder="Min. 8 characters"
              />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="mb-1 block text-slate-500">Role</label>
              <select v-model="createForm.role" class="w-full rounded-lg border border-slate-300 px-3 py-2">
                <option value="STAFF">Staff</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>
            <div v-if="createForm.role === 'STAFF'">
              <label class="mb-1 block text-slate-500">Duty</label>
              <select
                v-model="createForm.staffDuty"
                class="w-full rounded-lg border border-slate-300 px-3 py-2"
              >
                <option value="FRONT_DESK">Front Desk</option>
                <option value="HOUSEKEEPING">Housekeeping</option>
              </select>
            </div>
          </div>
        </div>

        <div class="flex justify-end gap-2">
          <button
            class="rounded-lg border border-slate-200 px-4 py-2 text-sm text-[#26364A]"
            @click="showCreate = false"
          >
            Cancel
          </button>
          <button
            class="rounded-lg bg-[#26364A] px-4 py-2 text-sm font-medium text-white hover:bg-[#34495E] disabled:opacity-50"
            :disabled="creating"
            @click="submitCreate"
          >
            {{ creating ? 'Creating…' : 'Create Staff' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Edit Staff Modal -->
    <div v-if="editing" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div class="w-full max-w-md rounded-xl bg-white p-6 shadow-xl space-y-4">
        <h2 class="text-xl font-semibold text-[#26364A]" style="font-family: 'Playfair Display', serif">
          Edit Staff
        </h2>
        <div class="space-y-3 text-sm">
          <div>
            <label class="mb-1 block text-slate-500">Full Name</label>
            <input v-model="editForm.fullName" type="text" class="w-full rounded-lg border border-slate-300 px-3 py-2" />
          </div>
          <div>
            <label class="mb-1 block text-slate-500">Phone</label>
            <input v-model="editForm.phone" type="text" class="w-full rounded-lg border border-slate-300 px-3 py-2" />
          </div>
          <div v-if="editing.role === 'STAFF'">
            <label class="mb-1 block text-slate-500">Duty</label>
            <select v-model="editForm.staffDuty" class="w-full rounded-lg border border-slate-300 px-3 py-2">
              <option value="FRONT_DESK">Front Desk</option>
              <option value="HOUSEKEEPING">Housekeeping</option>
            </select>
          </div>
        </div>
        <div class="flex justify-end gap-2">
          <button
            class="rounded-lg border border-slate-200 px-4 py-2 text-sm text-[#26364A]"
            @click="editing = null"
          >
            Cancel
          </button>
          <button
            class="rounded-lg bg-[#26364A] px-4 py-2 text-sm font-medium text-white hover:bg-[#34495E] disabled:opacity-50"
            :disabled="saving"
            @click="submitEdit"
          >
            {{ saving ? 'Saving…' : 'Save Changes' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
