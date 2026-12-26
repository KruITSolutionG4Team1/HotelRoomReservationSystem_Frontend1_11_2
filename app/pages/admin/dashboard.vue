<script setup lang="ts">
import type { HotelAdminDashboardSummary, OperationalStatusItem } from '~/types/hotelAdmin'
import { getHotelAdminDashboard } from '~/services/hotelAdminService'
import { isNormalizedApiError } from '~/utils/normalizeApiError'

definePageMeta({
  layout: 'admin',
  requiresAuth: true,
  roles: ['HOTEL_ADMIN', 'SUPER_ADMIN'],
  pageTitle: 'Admin Dashboard',
  pageSubtitle: 'Admin / Overview',
})

const loading = ref(false)
const errorMessage = ref('')
const summary = ref<HotelAdminDashboardSummary | null>(null)

const extractError = (err: unknown, fallback: string): string => {
  if (isNormalizedApiError(err)) return err.message
  if (err instanceof Error) return err.message
  return fallback
}

const formatCurrency = (amount: number, currency = 'USD'): string => {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount)
  } catch {
    return `${currency} ${amount.toFixed(2)}`
  }
}

const getStatusBadgeClass = (tone?: OperationalStatusItem['tone']): string => {
  if (tone === 'success') return 'bg-emerald-50 text-emerald-700'
  if (tone === 'warning') return 'bg-amber-50 text-amber-700'
  if (tone === 'danger') return 'bg-red-50 text-red-700'
  return 'bg-slate-100 text-slate-700'
}

const loadDashboard = async (): Promise<void> => {
  loading.value = true
  errorMessage.value = ''

  try {
    summary.value = await getHotelAdminDashboard()
  } catch (err: unknown) {
    errorMessage.value = extractError(
      err,
      'Unable to load Hotel Admin dashboard summary. Please try again.',
    )
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadDashboard()
})
</script>

<template>
  <section class="page-shell space-y-5">
    <!-- Top Header & Refresh Action -->
    <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EAE6DF] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
      <div>
        <h2 class="font-serif text-2xl font-bold text-[#1E293B]">
          Property Overview
        </h2>
        <p class="mt-0.5 text-sm text-[#64748B]">
          Official reservation, occupancy, room availability, and revenue metrics
          <span v-if="summary?.asOfDate" class="font-medium text-[#1E293B]">
            · As of {{ summary.asOfDate }}
          </span>
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2.5">
        <CommonBaseButton
          variant="outline"
          size="sm"
          @click="navigateTo('/admin/reports')"
        >
          View Reports
        </CommonBaseButton>
        <CommonBaseButton
          variant="outline"
          size="sm"
          :loading="loading"
          @click="loadDashboard"
        >
          Refresh
        </CommonBaseButton>
      </div>
    </div>

    <!-- Error State -->
    <div
      v-if="errorMessage"
      class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
      role="alert"
    >
      <span>{{ errorMessage }}</span>
      <CommonBaseButton variant="outline" size="sm" @click="loadDashboard">
        Retry
      </CommonBaseButton>
    </div>

    <!-- Loading Skeleton -->
    <div
      v-if="loading && !summary"
      class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      <div
        v-for="i in 4"
        :key="i"
        class="h-32 animate-pulse rounded-2xl border border-[#EAE6DF] bg-white"
      />
    </div>

    <!-- Empty State -->
    <div
      v-else-if="!loading && !summary && !errorMessage"
      class="rounded-2xl border border-[#EAE6DF] bg-white p-6"
    >
      <CommonEmptyState
        title="No dashboard metrics available"
        description="Backend dashboard summary data is not available yet."
      />
    </div>

    <!-- Dashboard Content (Backend-provided values only) -->
    <template v-else-if="summary">
      <!-- Primary KPI Cards -->
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <!-- Total Reservations -->
        <article class="rounded-2xl border border-[#EAE6DF] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
          <p class="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Total Reservations
          </p>
          <p class="mt-2 font-serif text-3xl font-bold text-[#1E293B]">
            {{ summary.totalReservations.total }}
          </p>
          <p class="mt-2 text-xs text-[#64748B]">
            <span class="font-semibold text-[#1E293B]">
              {{ summary.totalReservations.activeCount }}
            </span>
            active stays · {{ summary.totalReservations.periodLabel }}
          </p>
        </article>

        <!-- Occupancy Summary -->
        <article class="rounded-2xl border border-[#EAE6DF] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
          <p class="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Occupancy Summary
          </p>
          <p class="mt-2 font-serif text-3xl font-bold text-[#1E293B]">
            {{ summary.occupancySummary.occupancyRate }}%
          </p>
          <p class="mt-2 text-xs text-[#64748B]">
            <span class="font-semibold text-[#1E293B]">
              {{ summary.occupancySummary.occupiedRooms }}
            </span>
            / {{ summary.occupancySummary.totalRooms }} rooms ·
            {{ summary.occupancySummary.periodLabel }}
          </p>
        </article>

        <!-- Available Room Summary -->
        <article class="rounded-2xl border border-[#EAE6DF] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
          <p class="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Available Rooms
          </p>
          <p class="mt-2 font-serif text-3xl font-bold text-emerald-700">
            {{ summary.availableRoomSummary.availableRooms }}
          </p>
          <p class="mt-2 text-xs text-[#64748B]">
            {{ summary.availableRoomSummary.reservedRooms }} occupied ·
            {{ summary.availableRoomSummary.maintenanceRooms }} maintenance
          </p>
        </article>

        <!-- Revenue Summary -->
        <article class="rounded-2xl border border-[#EAE6DF] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
          <p class="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Revenue Summary
          </p>
          <p class="mt-2 font-serif text-3xl font-bold text-[#1E293B]">
            {{ formatCurrency(summary.revenueSummary.totalRevenue, summary.currency) }}
          </p>
          <p class="mt-2 text-xs text-[#64748B]">
            {{ formatCurrency(summary.revenueSummary.pendingAmount, summary.currency) }} pending ·
            {{ summary.revenueSummary.periodLabel }}
          </p>
        </article>
      </div>

      <!-- Today's Movements & Operational Status Summaries -->
      <div class="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <!-- Today's Arrivals & Departures -->
        <section class="rounded-2xl border border-[#EAE6DF] bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
          <div class="border-b border-[#EFECE6] pb-3.5">
            <h3 class="font-serif text-lg font-bold text-[#1E293B]">
              Today's Arrivals &amp; Departures
            </h3>
            <p class="mt-0.5 text-xs text-[#64748B]">
              Daily front-desk check-in and check-out progress
            </p>
          </div>

          <div class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div class="rounded-xl border border-[#ECE8E0] bg-[#FAF9F6] p-4">
              <p class="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Today's Arrivals
              </p>
              <p class="mt-2 text-2xl font-bold text-[#1E293B]">
                {{ summary.todayMovements.arrivalsCheckedIn }}
                <span class="text-sm font-normal text-[#64748B]">
                  / {{ summary.todayMovements.arrivalsTotal }}
                </span>
              </p>
              <p class="mt-1 text-xs text-[#64748B]">
                Guests checked in today
              </p>
            </div>

            <div class="rounded-xl border border-[#ECE8E0] bg-[#FAF9F6] p-4">
              <p class="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Today's Departures
              </p>
              <p class="mt-2 text-2xl font-bold text-[#1E293B]">
                {{ summary.todayMovements.departuresCompleted }}
                <span class="text-sm font-normal text-[#64748B]">
                  / {{ summary.todayMovements.departuresTotal }}
                </span>
              </p>
              <p class="mt-1 text-xs text-[#64748B]">
                Guests checked out today
              </p>
            </div>
          </div>
        </section>

        <!-- Operational Status Summaries -->
        <section class="rounded-2xl border border-[#EAE6DF] bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
          <div class="border-b border-[#EFECE6] pb-3.5">
            <h3 class="font-serif text-lg font-bold text-[#1E293B]">
              Operational Status Summaries
            </h3>
            <p class="mt-0.5 text-xs text-[#64748B]">
              Current housekeeping, guest request, and settlement queues
            </p>
          </div>

          <CommonEmptyState
            v-if="summary.operationalStatuses.length === 0"
            title="No operational status items"
            description="Status counts will appear here when provided by the backend."
          />

          <ul v-else class="mt-4 divide-y divide-[#EFECE6]">
            <li
              v-for="item in summary.operationalStatuses"
              :key="item.key"
              class="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
            >
              <span class="text-sm font-medium text-[#1E293B]">
                {{ item.label }}
              </span>
              <span
                :class="[
                  'inline-flex min-w-[2.25rem] justify-center rounded-full px-2.5 py-0.5 text-xs font-semibold',
                  getStatusBadgeClass(item.tone),
                ]"
              >
                {{ item.count }}
              </span>
            </li>
          </ul>
        </section>
      </div>
    </template>
  </section>
</template>
