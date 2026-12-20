<script setup lang="ts">
import { computed, ref } from 'vue'

definePageMeta({
  layout: 'superadmin',
  public: true,
})

type AuditAction = 'Update' | 'Create' | 'Suspend'

interface AuditRecord {
  id: string
  user: string
  role: string
  action: AuditAction
  module: string
  date: string
  dateLabel: string
  time: string
  details: string
}

const records: AuditRecord[] = [
  {
    id: 'log-001',
    user: 'System Owner',
    role: 'Super Admin',
    action: 'Update',
    module: 'Email Config',
    date: '2026-11-23',
    dateLabel: 'Nov 23, 2026',
    time: '09:42',
    details: 'Verified SMTP connection on port 587',
  },
  {
    id: 'log-002',
    user: 'Arthur Lin',
    role: 'Admin',
    action: 'Create',
    module: 'Staff Management',
    date: '2026-11-23',
    dateLabel: 'Nov 23, 2026',
    time: '08:15',
    details: 'Provisioned Housekeeping account STF-109',
  },
  {
    id: 'log-003',
    user: 'System Owner',
    role: 'Super Admin',
    action: 'Suspend',
    module: 'Admin Accounts',
    date: '2026-11-22',
    dateLabel: 'Nov 22, 2026',
    time: '17:30',
    details: 'Suspended ADM-003 (Victor Sterling)',
  },
]

const userFilter = ref('')
const actionFilter = ref('')
const moduleFilter = ref('')
const dateFilter = ref('')

const visibleRecords = computed(() => {
  const userQuery = userFilter.value.trim().toLowerCase()

  return records.filter((record) => {
    const matchesUser = !userQuery || record.user.toLowerCase().includes(userQuery)
    const matchesAction = !actionFilter.value || record.action === actionFilter.value
    const matchesModule = !moduleFilter.value || record.module === moduleFilter.value
    const matchesDate = !dateFilter.value || record.date === dateFilter.value

    return matchesUser && matchesAction && matchesModule && matchesDate
  })
})

function clearFilters() {
  userFilter.value = ''
  actionFilter.value = ''
  moduleFilter.value = ''
  dateFilter.value = ''
}
</script>

<template>
  <section class="space-y-5">
    <section
      aria-label="Filter audit logs"
      class="grid gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 xl:grid-cols-4"
    >
      <label class="space-y-1.5">
        <span class="text-xs font-medium text-slate-700">User</span>
        <input
          v-model="userFilter"
          type="search"
          placeholder="Filter by user..."
          class="w-full rounded-md border border-slate-200 px-3 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/15"
        >
      </label>

      <label class="space-y-1.5">
        <span class="text-xs font-medium text-slate-700">Action Type</span>
        <select
          v-model="actionFilter"
          class="w-full cursor-pointer rounded-md border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
        >
          <option value="">All Actions</option>
          <option value="Create">Create</option>
          <option value="Update">Update</option>
          <option value="Suspend">Suspend</option>
        </select>
      </label>

      <label class="space-y-1.5">
        <span class="text-xs font-medium text-slate-700">Module</span>
        <select
          v-model="moduleFilter"
          class="w-full cursor-pointer rounded-md border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
        >
          <option value="">All Modules</option>
          <option value="Email Config">Email Config</option>
          <option value="Staff Management">Staff Management</option>
          <option value="Admin Accounts">Admin Accounts</option>
        </select>
      </label>

      <label class="space-y-1.5">
        <span class="text-xs font-medium text-slate-700">Date</span>
        <input
          v-model="dateFilter"
          type="date"
          class="w-full rounded-md border border-slate-200 px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
        >
      </label>
    </section>

    <div class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div class="overflow-x-auto">
        <table class="w-full min-w-[760px] table-fixed text-left text-sm">
          <thead class="bg-slate-100 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th class="w-[13%] px-4 py-3.5">User</th>
              <th class="w-[12%] px-4 py-3.5">Role</th>
              <th class="w-[12%] px-4 py-3.5">Action</th>
              <th class="w-[17%] px-4 py-3.5">Module</th>
              <th class="w-[17%] px-4 py-3.5">Timestamp</th>
              <th class="w-[29%] px-4 py-3.5">Details</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 text-slate-700">
            <tr
              v-for="record in visibleRecords"
              :key="record.id"
              class="transition-colors hover:bg-slate-50/70"
            >
              <td class="whitespace-normal px-4 py-3.5 font-medium text-slate-800">{{ record.user }}</td>
              <td class="whitespace-normal px-4 py-3.5 text-slate-700">{{ record.role }}</td>
              <td class="px-4 py-3.5">
                <span
                  class="inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold"
                  :class="{
                    'bg-blue-50 text-blue-700': record.action === 'Update',
                    'bg-emerald-50 text-emerald-700': record.action === 'Create',
                    'bg-rose-50 text-rose-700': record.action === 'Suspend',
                  }"
                >
                  {{ record.action }}
                </span>
              </td>
              <td class="whitespace-normal px-4 py-3.5 text-slate-700">{{ record.module }}</td>
              <td class="whitespace-nowrap px-4 py-3.5 text-slate-700">
                <span class="block">{{ record.dateLabel }}</span>
                <span class="mt-0.5 block text-xs text-slate-500">{{ record.time }}</span>
              </td>
              <td class="whitespace-normal px-4 py-3.5 leading-5 text-slate-700">{{ record.details }}</td>
            </tr>
            <tr v-if="visibleRecords.length === 0">
              <td colspan="6" class="px-4 py-12 text-center">
                <p class="text-sm font-semibold text-slate-700">No audit logs match these filters</p>
                <button
                  type="button"
                  class="mt-2 cursor-pointer text-sm font-medium text-primary underline-offset-2 hover:underline"
                  @click="clearFilters"
                >
                  Clear filters
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <p class="text-right text-xs text-slate-400">Preview data only · Audit API integration pending</p>
  </section>
</template>
