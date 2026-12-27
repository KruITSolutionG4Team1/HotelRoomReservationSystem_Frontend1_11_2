<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { superAdminPreviewService } from '~/services/superAdminPreviewService'

definePageMeta({
  layout: 'superadmin',
  
})

const records = await superAdminPreviewService.listAuditLogs()

const actorFilter = ref('')
const actionFilter = ref('')
const moduleFilter = ref('')
const dateFilter = ref('')
const currentPage = ref(1)
const pageSize = 5

const filteredRecords = computed(() => {
  const actorQuery = actorFilter.value.trim().toLowerCase()

  return records.filter((record) => {
    const matchesActor = !actorQuery || record.actor.toLowerCase().includes(actorQuery)
    const matchesAction = !actionFilter.value || record.action === actionFilter.value
    const matchesModule = !moduleFilter.value || record.module === moduleFilter.value
    const matchesDate = !dateFilter.value || record.date === dateFilter.value

    return matchesActor && matchesAction && matchesModule && matchesDate
  })
})

const pageCount = computed(() => Math.max(1, Math.ceil(filteredRecords.value.length / pageSize)))
const pageRecords = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return filteredRecords.value.slice(start, start + pageSize)
})

watch([actorFilter, actionFilter, moduleFilter, dateFilter], () => {
  currentPage.value = 1
})

function clearFilters() {
  actorFilter.value = ''
  actionFilter.value = ''
  moduleFilter.value = ''
  dateFilter.value = ''
  currentPage.value = 1
}
</script>

<template>
  <section class="space-y-5">
    <section
      aria-label="Filter audit logs"
      class="grid gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 xl:grid-cols-4"
    >
      <label class="space-y-1.5">
        <span class="text-xs font-medium text-slate-700">Actor</span>
        <input
          v-model="actorFilter"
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
          <option value="Activate">Activate</option>
          <option value="Delete">Delete</option>
          <option value="Login">Login</option>
        </select>
      </label>

      <label class="space-y-1.5">
        <span class="text-xs font-medium text-slate-700">Area</span>
        <select
          v-model="moduleFilter"
          class="w-full cursor-pointer rounded-md border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
        >
          <option value="">All Areas</option>
          <option value="Email Config">Email Config</option>
          <option value="Staff Management">Staff Management</option>
          <option value="Admin Accounts">Admin Accounts</option>
          <option value="Authentication">Authentication</option>
          <option value="User Accounts">User Accounts</option>
          <option value="System Settings">System Settings</option>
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
        <table class="w-full min-w-[1080px] table-fixed text-left text-sm">
          <thead class="bg-slate-100 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th class="w-[13%] px-4 py-3.5">Actor</th>
              <th class="w-[10%] px-4 py-3.5">Role</th>
              <th class="w-[10%] px-4 py-3.5">Action</th>
              <th class="w-[13%] px-4 py-3.5">Area</th>
              <th class="w-[16%] px-4 py-3.5">Target resource</th>
              <th class="w-[16%] px-4 py-3.5">Timestamp</th>
              <th class="w-[22%] px-4 py-3.5">Details</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 text-slate-700">
            <tr
              v-for="record in pageRecords"
              :key="record.id"
              class="transition-colors hover:bg-slate-50/70"
            >
              <td class="whitespace-normal px-4 py-3.5 font-medium text-slate-800">{{ record.actor }}</td>
              <td class="whitespace-normal px-4 py-3.5 text-slate-700">{{ record.role }}</td>
              <td class="px-4 py-3.5">
                <span
                  class="inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold"
                  :class="{
                    'bg-blue-50 text-blue-700': record.action === 'Update',
                    'bg-emerald-50 text-emerald-700': record.action === 'Create',
                    'bg-rose-50 text-rose-700': record.action === 'Suspend' || record.action === 'Delete',
                    'bg-amber-50 text-amber-700': record.action === 'Activate',
                    'bg-slate-100 text-slate-700': record.action === 'Login',
                  }"
                >
                  {{ record.action }}
                </span>
              </td>
              <td class="whitespace-normal px-4 py-3.5 text-slate-700">{{ record.module }}</td>
              <td class="whitespace-normal px-4 py-3.5 font-medium text-slate-700">{{ record.targetResource }}</td>
              <td class="whitespace-nowrap px-4 py-3.5 text-slate-700">
                <span class="block">{{ record.dateLabel }}</span>
                <span class="mt-0.5 block text-xs text-slate-500">{{ record.time }}</span>
              </td>
              <td class="whitespace-normal px-4 py-3.5 leading-5 text-slate-700">{{ record.details }}</td>
            </tr>
            <tr v-if="filteredRecords.length === 0">
              <td colspan="7" class="px-4 py-12 text-center">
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
      <div
        v-if="filteredRecords.length > 0"
        class="flex flex-col gap-3 border-t border-slate-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <p class="text-xs text-slate-500">
          Showing {{ (currentPage - 1) * pageSize + 1 }}–{{ Math.min(currentPage * pageSize, filteredRecords.length) }}
          of {{ filteredRecords.length }} records
        </p>
        <div class="flex items-center gap-2">
          <button
            type="button"
            class="cursor-pointer rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            :disabled="currentPage <= 1"
            @click="currentPage -= 1"
          >
            Previous
          </button>
          <span class="min-w-16 text-center text-xs text-slate-600">
            Page {{ currentPage }} of {{ pageCount }}
          </span>
          <button
            type="button"
            class="cursor-pointer rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            :disabled="currentPage >= pageCount"
            @click="currentPage += 1"
          >
            Next
          </button>
        </div>
      </div>
    </div>

    <p class="text-right text-xs text-slate-400">Preview data only · Audit API integration pending</p>
  </section>
</template>
