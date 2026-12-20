
<script setup lang="ts">
definePageMeta({
  layout: 'superadmin',
  public: true,
})

// Mock statistics - replace with API data later
const stats = [
  {
    title: 'Total User Accounts',
    value: '1,250',
    description: 'All registered users',
    icon: 'lucide:users',
    color: 'blue',
  },
  {
    title: 'Super Admins',
    value: '12',
    description: 'System administrators',
    icon: 'lucide:shield-check',
    color: 'purple',
  },
  {
    title: 'System Activities',
    value: '86',
    description: 'Activities in the last 7 days',
    icon: 'lucide:activity',
    color: 'green',
  },
  {
    title: 'Admin Activities',
    value: '24',
    description: 'Administrative actions this week',
    icon: 'lucide:clipboard-list',
    color: 'orange',
  },
]

const userRoles = [
  { name: 'Customer', count: 1125, percentage: 90, color: 'bg-blue-500' },
  { name: 'Hotel Admin', count: 38, percentage: 3, color: 'bg-amber-500' },
  { name: 'Front Desk', count: 50, percentage: 4, color: 'bg-emerald-500' },
  { name: 'Housekeeping', count: 25, percentage: 2, color: 'bg-purple-500' },
  { name: 'Super Admin', count: 12, percentage: 1, color: 'bg-rose-500' },
]

const systemActivities = [
  {
    actor: 'System',
    action: 'User account registered',
    target: 'New customer account',
    time: '10 minutes ago',
    status: 'Completed',
  },
  {
    actor: 'System',
    action: 'Account verification',
    target: 'Customer account',
    time: '35 minutes ago',
    status: 'Completed',
  },
  {
    actor: 'System',
    action: 'System notification sent',
    target: 'All users',
    time: '1 hour ago',
    status: 'Completed',
  },
]

const adminActivities = [
  {
    actor: 'Super Admin',
    action: 'Updated system settings',
    target: 'Global configuration',
    time: '20 minutes ago',
  },
  {
    actor: 'Super Admin',
    action: 'Reviewed admin account',
    target: 'Hotel Admin account',
    time: '2 hours ago',
  },
  {
    actor: 'Super Admin',
    action: 'Viewed audit logs',
    target: 'System activity records',
    time: 'Yesterday',
  },
]
</script>

<template>
  <main class="min-h-screen space-y-6 bg-[#f5f6f8] p-4 sm:p-6 lg:p-8">

    <!-- Dashboard Header -->
    <header class="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div>
        <p class="text-xs font-semibold uppercase tracking-widest text-[#b08b52]">
          System Administration
        </p>

        <h1 class="mt-2 text-2xl font-bold text-[#172b43] sm:text-3xl">
          Super Admin Dashboard
        </h1>

        <p class="mt-2 text-sm text-gray-500">
          Monitor your system, users and administrative activities.
        </p>
      </div>

      <div class="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5">
        <Icon name="lucide:calendar-days" class="h-4 w-4 text-gray-500" />
        <span class="text-sm text-gray-600">Last 7 days</span>
      </div>
    </header>

    <!-- Statistics Cards -->
    <section>
      <div class="mb-4">
        <h2 class="text-lg font-semibold text-[#172b43]">
          System Overview
        </h2>
        <p class="mt-1 text-sm text-gray-500">
          Overview of global system information.
        </p>
      </div>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <article
          v-for="stat in stats"
          :key="stat.title"
          class="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
        >
          <div class="flex items-center justify-between">
            <p class="text-sm font-medium text-gray-500">
              {{ stat.title }}
            </p>

            <div
              class="flex h-10 w-10 items-center justify-center rounded-lg"
              :class="{
                'bg-blue-50 text-blue-600': stat.color === 'blue',
                'bg-purple-50 text-purple-600': stat.color === 'purple',
                'bg-green-50 text-green-600': stat.color === 'green',
                'bg-orange-50 text-orange-600': stat.color === 'orange',
              }"
            >
              <Icon :name="stat.icon" class="h-5 w-5" />
            </div>
          </div>

          <h3 class="mt-4 text-3xl font-bold text-[#172b43]">
            {{ stat.value }}
          </h3>

          <p class="mt-2 text-xs text-gray-400">
            {{ stat.description }}
          </p>
        </article>
      </div>
    </section>

    <!-- User Roles and Activity Summary -->
    <section class="grid grid-cols-1 gap-6 xl:grid-cols-2">

      <!-- User Role Distribution -->
      <article class="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-lg font-semibold text-[#172b43]">
              User Role Distribution
            </h2>
            <p class="mt-1 text-sm text-gray-500">
              Accounts grouped by system role.
            </p>
          </div>

          <Icon name="lucide:users" class="h-5 w-5 text-gray-400" />
        </div>

        <div class="mt-6 space-y-5">
          <div v-for="role in userRoles" :key="role.name">
            <div class="mb-2 flex items-center justify-between">
              <span class="text-sm font-medium text-gray-700">
                {{ role.name }}
              </span>

              <span class="text-sm text-gray-500">
                {{ role.count.toLocaleString() }} ({{ role.percentage }}%)
              </span>
            </div>

            <div class="h-2.5 overflow-hidden rounded-full bg-gray-100">
              <div
                class="h-full rounded-full"
                :class="role.color"
                :style="{ width: `${role.percentage}%` }"
              />
            </div>
          </div>
        </div>

        <div class="mt-6 border-t border-gray-100 pt-4">
          <div class="flex items-center justify-between">
            <span class="text-sm font-medium text-gray-500">
              Total Accounts
            </span>
            <span class="text-lg font-bold text-[#172b43]">
              1,250
            </span>
          </div>
        </div>
      </article>

      <!-- Activity Summary -->
      <article class="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div>
          <h2 class="text-lg font-semibold text-[#172b43]">
            Activity Summary
          </h2>
          <p class="mt-1 text-sm text-gray-500">
            System and administrative activity overview.
          </p>
        </div>

        <div class="mt-6 space-y-4">
          <div class="flex items-center gap-4 rounded-lg bg-blue-50 p-4">
            <div class="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
              <Icon name="lucide:activity" class="h-5 w-5" />
            </div>

            <div class="flex-1">
              <p class="text-sm font-semibold text-gray-800">
                System Activities
              </p>
              <p class="mt-1 text-xs text-gray-500">
                General system events
              </p>
            </div>

            <span class="text-2xl font-bold text-[#172b43]">86</span>
          </div>

          <div class="flex items-center gap-4 rounded-lg bg-amber-50 p-4">
            <div class="flex h-11 w-11 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
              <Icon name="lucide:shield-check" class="h-5 w-5" />
            </div>

            <div class="flex-1">
              <p class="text-sm font-semibold text-gray-800">
                Administrative Activities
              </p>
              <p class="mt-1 text-xs text-gray-500">
                Actions performed by administrators
              </p>
            </div>

            <span class="text-2xl font-bold text-[#172b43]">24</span>
          </div>
        </div>

        <NuxtLink
          to="/superadmin/audit-logs"
          class="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#b08b52] hover:text-[#172b43]"
        >
          View Audit Logs
          <Icon name="lucide:arrow-right" class="h-4 w-4" />
        </NuxtLink>
      </article>
    </section>

    <!-- Recent System Activities -->
    <section class="rounded-xl border border-gray-200 bg-white shadow-sm">
      <div class="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
        <div>
          <h2 class="text-lg font-semibold text-[#172b43]">
            Recent System Activities
          </h2>
          <p class="mt-1 text-sm text-gray-500">
            Latest system-wide events.
          </p>
        </div>

        <NuxtLink
          to="/superadmin/audit-logs"
          class="text-sm font-semibold text-[#b08b52] hover:text-[#172b43]"
        >
          View All
        </NuxtLink>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full min-w-[650px] text-left text-sm">
          <thead class="bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th class="px-5 py-4 font-semibold">Actor</th>
              <th class="px-5 py-4 font-semibold">Action</th>
              <th class="px-5 py-4 font-semibold">Target Resource</th>
              <th class="px-5 py-4 font-semibold">Date / Time</th>
              <th class="px-5 py-4 font-semibold">Status</th>
            </tr>
          </thead>

          <tbody class="divide-y divide-gray-100">
            <tr v-for="(activity, index) in systemActivities" :key="index">
              <td class="whitespace-nowrap px-5 py-4 font-medium text-gray-800">
                {{ activity.actor }}
              </td>
              <td class="whitespace-nowrap px-5 py-4 text-gray-600">
                {{ activity.action }}
              </td>
              <td class="whitespace-nowrap px-5 py-4 text-gray-600">
                {{ activity.target }}
              </td>
              <td class="whitespace-nowrap px-5 py-4 text-gray-500">
                {{ activity.time }}
              </td>
              <td class="whitespace-nowrap px-5 py-4">
                <span class="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                  {{ activity.status }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Recent Administrative Activities -->
    <section class="rounded-xl border border-gray-200 bg-white shadow-sm">
      <div class="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
        <div>
          <h2 class="text-lg font-semibold text-[#172b43]">
            Recent Administrative Activities
          </h2>
          <p class="mt-1 text-sm text-gray-500">
            Recent actions performed by administrators.
          </p>
        </div>

        <NuxtLink
          to="/superadmin/audit-logs"
          class="text-sm font-semibold text-[#b08b52] hover:text-[#172b43]"
        >
          View All
        </NuxtLink>
      </div>

      <div class="divide-y divide-gray-100">
        <div
          v-for="(activity, index) in adminActivities"
          :key="index"
          class="flex flex-col gap-3 p-5 sm:flex-row sm:items-center"
        >
          <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f5f0e7] text-[#b08b52]">
            <Icon name="lucide:shield-check" class="h-5 w-5" />
          </div>

          <div class="min-w-0 flex-1">
            <p class="text-sm font-semibold text-gray-800">
              {{ activity.action }}
            </p>
            <p class="mt-1 text-xs text-gray-500">
              {{ activity.actor }} · {{ activity.target }}
            </p>
          </div>

          <span class="text-xs text-gray-400">
            {{ activity.time }}
          </span>
        </div>
      </div>
    </section>

    <!-- Mock Data Notice -->
    <p class="text-center text-xs text-gray-400">
      Dashboard preview · Sample data only · Backend integration pending
    </p>

  </main>
</template>
