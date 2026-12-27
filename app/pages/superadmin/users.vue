<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { superAdminPreviewService } from '~/services/superAdminPreviewService'
import type { AccountStatus, GlobalUser, GlobalUserRole } from '~/types/superAdmin'

definePageMeta({
  layout: 'superadmin',
  
})

const users = ref<GlobalUser[]>(await superAdminPreviewService.listUsers())
const searchQuery = ref('')
const roleFilter = ref<GlobalUserRole | ''>('')
const statusFilter = ref<AccountStatus | ''>('')
const currentPage = ref(1)
const selectedUser = ref<GlobalUser | null>(null)
const statusNotice = ref('')
const pageSize = 8

const roleOptions: GlobalUserRole[] = [
  'Customer',
  'Hotel Admin',
  'Front Desk',
  'Housekeeping',
  'Super Admin',
]

const filteredUsers = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()

  return users.value.filter((user) => {
    const matchesSearch = !query || [user.id, user.fullName, user.email]
      .some((value) => value.toLowerCase().includes(query))
    const matchesRole = !roleFilter.value || user.role === roleFilter.value
    const matchesStatus = !statusFilter.value || user.status === statusFilter.value

    return matchesSearch && matchesRole && matchesStatus
  })
})

const activeCount = computed(() => users.value.filter((user) => user.status === 'Active').length)
const suspendedCount = computed(() => users.value.filter((user) => user.status === 'Suspended').length)
const pageCount = computed(() => Math.max(1, Math.ceil(filteredUsers.value.length / pageSize)))
const pageUsers = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return filteredUsers.value.slice(start, start + pageSize)
})

watch([searchQuery, roleFilter, statusFilter], () => {
  currentPage.value = 1
})

function clearFilters() {
  searchQuery.value = ''
  roleFilter.value = ''
  statusFilter.value = ''
  currentPage.value = 1
}

function toggleStatus(user: GlobalUser) {
  user.status = user.status === 'Active' ? 'Suspended' : 'Active'
  statusNotice.value = `Preview only: ${user.fullName} is now ${user.status}. This change is not saved.`
}
</script>

<template>
  <section class="space-y-5">
    <header class="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p class="text-xs font-semibold uppercase tracking-widest text-[#b08b52]">System Administration</p>
        <h1 class="mt-2 text-2xl font-bold text-[#172b43] sm:text-3xl">Global User Management</h1>
        <p class="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
          Review accounts across all system roles, find users, and inspect account activity.
        </p>
      </div>
      <span class="inline-flex w-fit items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800">
        <Icon name="lucide:eye" class="h-3.5 w-3.5" />
        Preview data
      </span>
    </header>

    <div class="grid gap-4 sm:grid-cols-3">
      <article class="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <p class="text-xs font-medium text-slate-500">Accounts in sample data</p>
        <p class="mt-2 text-2xl font-bold text-[#172b43]">{{ users.length.toLocaleString() }}</p>
      </article>
      <article class="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <p class="text-xs font-medium text-slate-500">Active sample accounts</p>
        <p class="mt-2 text-2xl font-bold text-emerald-700">{{ activeCount.toLocaleString() }}</p>
      </article>
      <article class="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <p class="text-xs font-medium text-slate-500">Suspended sample accounts</p>
        <p class="mt-2 text-2xl font-bold text-slate-700">{{ suspendedCount.toLocaleString() }}</p>
      </article>
    </div>

    <p v-if="statusNotice" class="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900" role="status">
      {{ statusNotice }}
    </p>

    <section aria-label="Filter users" class="grid gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 xl:grid-cols-[minmax(16rem,1fr)_14rem_14rem_auto] xl:items-end">
      <label class="space-y-1.5">
        <span class="text-xs font-medium text-slate-700">Search users</span>
        <span class="relative block">
          <Icon name="lucide:search" class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            v-model="searchQuery"
            type="search"
            autocomplete="off"
            placeholder="Name, email, or user ID"
            class="w-full rounded-md border border-slate-200 py-2.5 pl-9 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/15"
          >
        </span>
      </label>

      <label class="space-y-1.5">
        <span class="text-xs font-medium text-slate-700">System role</span>
        <select
          v-model="roleFilter"
          class="w-full cursor-pointer rounded-md border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
        >
          <option value="">All roles</option>
          <option v-for="role in roleOptions" :key="role" :value="role">{{ role }}</option>
        </select>
      </label>

      <label class="space-y-1.5">
        <span class="text-xs font-medium text-slate-700">Account status</span>
        <select
          v-model="statusFilter"
          class="w-full cursor-pointer rounded-md border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
        >
          <option value="">All statuses</option>
          <option value="Active">Active</option>
          <option value="Suspended">Suspended</option>
        </select>
      </label>

      <button
        type="button"
        class="h-[42px] cursor-pointer rounded-md border border-slate-200 px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        @click="clearFilters"
      >
        Clear filters
      </button>
    </section>

    <div class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div class="flex flex-col gap-1 border-b border-slate-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 class="text-sm font-semibold text-slate-800">User accounts</h2>
        <p class="text-xs text-slate-500">{{ filteredUsers.length.toLocaleString() }} matching accounts</p>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full min-w-[900px] table-fixed text-left text-sm">
          <thead class="bg-slate-100 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th class="w-[10%] px-4 py-3.5">User ID</th>
              <th class="w-[23%] px-4 py-3.5">User</th>
              <th class="w-[15%] px-4 py-3.5">System role</th>
              <th class="w-[12%] px-4 py-3.5">Status</th>
              <th class="w-[13%] px-4 py-3.5">Created</th>
              <th class="w-[13%] px-4 py-3.5">Last activity</th>
              <th class="w-[14%] px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 text-slate-700">
            <tr v-for="user in pageUsers" :key="user.id" class="transition-colors hover:bg-slate-50/70">
              <td class="px-4 py-4 font-semibold text-[#24364b]">{{ user.id }}</td>
              <td class="px-4 py-4">
                <span class="block truncate font-medium text-slate-800">{{ user.fullName }}</span>
                <span class="mt-0.5 block truncate text-xs text-slate-500">{{ user.email }}</span>
              </td>
              <td class="px-4 py-4 text-slate-700">{{ user.role }}</td>
              <td class="px-4 py-4">
                <span
                  class="inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold"
                  :class="user.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'"
                >
                  {{ user.status }}
                </span>
              </td>
              <td class="px-4 py-4 text-slate-600">{{ user.createdAt }}</td>
              <td class="px-4 py-4 text-slate-600">{{ user.lastActivity }}</td>
              <td class="px-4 py-4">
                <div class="flex justify-end gap-2">
                  <button
                    type="button"
                    class="cursor-pointer rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    :aria-label="`View details for ${user.fullName}`"
                    @click="selectedUser = user"
                  >
                    Details
                  </button>
                  <button
                    type="button"
                    class="cursor-pointer rounded-md border px-2.5 py-1.5 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2"
                    :class="user.status === 'Active'
                      ? 'border-rose-100 bg-white text-rose-700 hover:bg-rose-50 focus-visible:outline-rose-500'
                      : 'border-emerald-200 bg-white text-emerald-700 hover:bg-emerald-50 focus-visible:outline-emerald-500'"
                    :aria-label="`${user.status === 'Active' ? 'Suspend' : 'Activate'} ${user.fullName}`"
                    @click="toggleStatus(user)"
                  >
                    {{ user.status === 'Active' ? 'Suspend' : 'Activate' }}
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="filteredUsers.length === 0">
              <td colspan="7" class="px-4 py-12 text-center">
                <Icon name="lucide:users-round" class="mx-auto h-8 w-8 text-slate-300" />
                <p class="mt-2 text-sm font-semibold text-slate-700">No users match these filters</p>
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
      <div v-if="filteredUsers.length > 0" class="flex flex-col gap-3 border-t border-slate-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p class="text-xs text-slate-500">
          Showing {{ (currentPage - 1) * pageSize + 1 }}–{{ Math.min(currentPage * pageSize, filteredUsers.length) }}
          of {{ filteredUsers.length }} accounts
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
          <span class="min-w-16 text-center text-xs text-slate-600">Page {{ currentPage }} of {{ pageCount }}</span>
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

    <p class="text-right text-xs text-slate-400">Preview only · Status changes are temporary and are not saved to a server.</p>

    <div
      v-if="selectedUser"
      class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"
      role="presentation"
      @click.self="selectedUser = null"
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-details-title"
        class="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl"
      >
        <div class="flex items-start justify-between gap-4">
          <div>
            <p class="text-xs font-semibold uppercase tracking-wide text-slate-400">Global account</p>
            <h2 id="user-details-title" class="mt-1 text-xl font-semibold text-[#24364b]">{{ selectedUser.fullName }}</h2>
            <p class="mt-1 break-all text-sm text-slate-500">{{ selectedUser.email }}</p>
          </div>
          <button
            type="button"
            class="rounded-md p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            aria-label="Close user details"
            @click="selectedUser = null"
          >
            <Icon name="lucide:x" class="h-5 w-5" />
          </button>
        </div>

        <dl class="mt-6 grid gap-x-5 gap-y-4 sm:grid-cols-2">
          <div>
            <dt class="text-xs font-medium text-slate-500">User ID</dt>
            <dd class="mt-1 text-sm font-semibold text-slate-800">{{ selectedUser.id }}</dd>
          </div>
          <div>
            <dt class="text-xs font-medium text-slate-500">System role</dt>
            <dd class="mt-1 text-sm font-semibold text-slate-800">{{ selectedUser.role }}</dd>
          </div>
          <div>
            <dt class="text-xs font-medium text-slate-500">Account status</dt>
            <dd class="mt-1 text-sm font-semibold text-slate-800">{{ selectedUser.status }}</dd>
          </div>
          <div>
            <dt class="text-xs font-medium text-slate-500">Created</dt>
            <dd class="mt-1 text-sm text-slate-800">{{ selectedUser.createdAt }}</dd>
          </div>
          <div class="sm:col-span-2">
            <dt class="text-xs font-medium text-slate-500">Last activity</dt>
            <dd class="mt-1 text-sm text-slate-800">{{ selectedUser.lastActivity }}</dd>
          </div>
        </dl>

        <div class="mt-6 flex flex-col-reverse gap-2 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            class="cursor-pointer rounded-md border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            @click="selectedUser = null"
          >
            Close
          </button>
          <button
            type="button"
            class="cursor-pointer rounded-md px-4 py-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2"
            :class="selectedUser.status === 'Active'
              ? 'bg-rose-600 text-white hover:bg-rose-700 focus-visible:outline-rose-600'
              : 'bg-emerald-700 text-white hover:bg-emerald-800 focus-visible:outline-emerald-700'"
            @click="toggleStatus(selectedUser)"
          >
            {{ selectedUser.status === 'Active' ? 'Suspend account' : 'Activate account' }}
          </button>
        </div>
      </section>
    </div>
  </section>
</template>
