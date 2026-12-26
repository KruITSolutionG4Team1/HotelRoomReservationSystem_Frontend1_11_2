<script setup lang="ts">
import type {
  AdminReportFilters,
  AdminReportResponse,
  AdminReportType,
} from '~/types/hotelAdmin'
import { exportAdminReport, getAdminReport } from '~/services/hotelAdminService'
import { isNormalizedApiError } from '~/utils/normalizeApiError'

definePageMeta({
  layout: 'admin',
  requiresAuth: true,
  roles: ['HOTEL_ADMIN', 'SUPER_ADMIN'],
  pageTitle: 'Reports & Analytics',
  pageSubtitle: 'Admin / Reports',
})

const reportTabs: Array<{ value: AdminReportType; label: string }> = [
  { value: 'RESERVATIONS', label: 'Reservation Reports' },
  { value: 'OCCUPANCY', label: 'Occupancy Reports' },
  { value: 'REVENUE', label: 'Revenue Reports' },
  { value: 'ROOM_PERFORMANCE', label: 'Room Performance' },
]

const formatDateInput = (date: Date): string => {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

const getDefaultRange = () => {
  const end = new Date()
  const start = new Date(end)
  start.setDate(end.getDate() - 7)
  return {
    startDate: formatDateInput(start),
    endDate: formatDateInput(end),
  }
}

const defaultRange = getDefaultRange()

const filters = reactive<AdminReportFilters>({
  reportType: 'RESERVATIONS',
  startDate: defaultRange.startDate,
  endDate: defaultRange.endDate,
  status: 'ALL',
  bookingSource: 'ALL',
  roomType: 'ALL',
  granularity: 'DAILY',
  page: 1,
  pageSize: 5,
})

const loading = ref(false)
const exporting = ref(false)
const errorMessage = ref('')
const dateError = ref('')
const report = ref<AdminReportResponse | null>(null)

const extractError = (err: unknown, fallback: string): string => {
  if (isNormalizedApiError(err)) return err.message
  if (err instanceof Error) return err.message
  return fallback
}

const maxChartValue = computed(() => {
  const points = report.value?.chartPoints ?? []
  if (points.length === 0) return 1
  return Math.max(1, ...points.map((p) => p.value))
})

const validateDateRange = (): boolean => {
  dateError.value = ''
  if (!filters.startDate || !filters.endDate) {
    dateError.value = 'Both start date and end date are required.'
    return false
  }
  if (filters.startDate > filters.endDate) {
    dateError.value = 'Start date cannot be later than end date.'
    return false
  }
  return true
}

const fetchReport = async (): Promise<void> => {
  if (!validateDateRange()) return

  loading.value = true
  errorMessage.value = ''

  try {
    report.value = await getAdminReport({ ...filters })
  } catch (err: unknown) {
    errorMessage.value = extractError(
      err,
      'Unable to load report data. Please try again.',
    )
  } finally {
    loading.value = false
  }
}

const switchTab = (type: AdminReportType): void => {
  if (filters.reportType === type) return
  filters.reportType = type
  filters.page = 1
  fetchReport()
}

const applyFilters = (): void => {
  filters.page = 1
  fetchReport()
}

const resetFilters = (): void => {
  const fresh = getDefaultRange()
  filters.startDate = fresh.startDate
  filters.endDate = fresh.endDate
  filters.status = 'ALL'
  filters.bookingSource = 'ALL'
  filters.roomType = 'ALL'
  filters.granularity = 'DAILY'
  filters.page = 1
  fetchReport()
}

const changePage = (nextPage: number): void => {
  if (!report.value) return
  if (nextPage < 1 || nextPage > report.value.totalPages) return
  filters.page = nextPage
  fetchReport()
}

const handleExport = async (): Promise<void> => {
  if (!report.value?.exportSupported || exporting.value) return
  exporting.value = true
  errorMessage.value = ''

  try {
    const blob = await exportAdminReport({ ...filters })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${filters.reportType.toLowerCase()}-report-${filters.startDate}-to-${filters.endDate}.csv`
    link.click()
    URL.revokeObjectURL(url)
  } catch (err: unknown) {
    errorMessage.value = extractError(err, 'Failed to export report.')
  } finally {
    exporting.value = false
  }
}

onMounted(() => {
  fetchReport()
})
</script>

<template>
  <section class="page-shell space-y-5">
    <!-- Report Type Selector Tabs -->
    <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EAE6DF] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
      <div class="flex flex-wrap gap-2">
        <CommonBaseButton
          v-for="tab in reportTabs"
          :key="tab.value"
          size="sm"
          :variant="filters.reportType === tab.value ? 'primary' : 'outline'"
          @click="switchTab(tab.value)"
        >
          {{ tab.label }}
        </CommonBaseButton>
      </div>

      <CommonBaseButton
        v-if="report?.exportSupported"
        variant="outline"
        size="sm"
        :loading="exporting"
        @click="handleExport"
      >
        Export Report
      </CommonBaseButton>
    </div>

    <!-- Date Range & Contextual Filters -->
    <div class="rounded-2xl border border-[#EAE6DF] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <CommonBaseInput
          v-model="filters.startDate"
          label="Start Date"
          type="date"
          required
          :error="dateError"
        />

        <CommonBaseInput
          v-model="filters.endDate"
          label="End Date"
          type="date"
          required
        />

        <!-- Reservation-specific filters -->
        <template v-if="filters.reportType === 'RESERVATIONS'">
          <div>
            <CommonFormLabel for-id="report-status">Status</CommonFormLabel>
            <select
              id="report-status"
              v-model="filters.status"
              class="mt-1 w-full rounded-lg border border-[#E2E6EC] bg-white px-3.5 py-2.5 text-sm text-[#1E293B] focus:border-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#1E293B]/10"
            >
              <option value="ALL">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="CHECKED_IN">Checked In</option>
              <option value="CHECKED_OUT">Checked Out</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

          <div>
            <CommonFormLabel for-id="report-source">Booking Source</CommonFormLabel>
            <select
              id="report-source"
              v-model="filters.bookingSource"
              class="mt-1 w-full rounded-lg border border-[#E2E6EC] bg-white px-3.5 py-2.5 text-sm text-[#1E293B] focus:border-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#1E293B]/10"
            >
              <option value="ALL">All Sources</option>
              <option value="ONLINE">Online</option>
              <option value="WALK_IN">Walk-In</option>
              <option value="PHONE">Phone</option>
              <option value="DIRECT_MANUAL">Direct Manual</option>
            </select>
          </div>
        </template>

        <!-- Occupancy / Revenue / Room Performance filters -->
        <template v-else>
          <div v-if="filters.reportType !== 'ROOM_PERFORMANCE'">
            <CommonFormLabel for-id="report-granularity">Granularity</CommonFormLabel>
            <select
              id="report-granularity"
              v-model="filters.granularity"
              class="mt-1 w-full rounded-lg border border-[#E2E6EC] bg-white px-3.5 py-2.5 text-sm text-[#1E293B] focus:border-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#1E293B]/10"
            >
              <option value="DAILY">Daily</option>
              <option value="WEEKLY">Weekly</option>
              <option value="MONTHLY">Monthly</option>
            </select>
          </div>

          <div>
            <CommonFormLabel for-id="report-room-type">Room Type</CommonFormLabel>
            <select
              id="report-room-type"
              v-model="filters.roomType"
              class="mt-1 w-full rounded-lg border border-[#E2E6EC] bg-white px-3.5 py-2.5 text-sm text-[#1E293B] focus:border-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#1E293B]/10"
            >
              <option value="ALL">All Room Types</option>
              <option value="Deluxe King">Deluxe King</option>
              <option value="Family Suite">Family Suite</option>
              <option value="Executive Suite">Executive Suite</option>
              <option value="Standard Queen">Standard Queen</option>
            </select>
          </div>
        </template>
      </div>

      <div class="mt-4 flex flex-wrap items-center justify-end gap-2.5 border-t border-[#EFECE6] pt-4">
        <CommonBaseButton variant="outline" size="sm" @click="resetFilters">
          Reset
        </CommonBaseButton>
        <CommonBaseButton
          variant="primary"
          size="sm"
          :loading="loading"
          @click="applyFilters"
        >
          Apply Filters
        </CommonBaseButton>
      </div>
    </div>

    <!-- Error Alert -->
    <div
      v-if="errorMessage"
      class="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
      role="alert"
    >
      {{ errorMessage }}
    </div>

    <!-- Loading Skeleton -->
    <div v-if="loading && !report" class="space-y-4">
      <div class="h-28 animate-pulse rounded-2xl border border-[#EAE6DF] bg-white" />
      <div class="h-64 animate-pulse rounded-2xl border border-[#EAE6DF] bg-white" />
    </div>

    <template v-else-if="report">
      <!-- Summary Metrics -->
      <div
        v-if="report.summaryMetrics.length > 0"
        class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <article
          v-for="metric in report.summaryMetrics"
          :key="metric.key"
          class="rounded-2xl border border-[#EAE6DF] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]"
        >
          <p class="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            {{ metric.label }}
          </p>
          <p class="mt-2 font-serif text-2xl font-bold text-[#1E293B]">
            {{ metric.formattedValue }}
          </p>
          <p v-if="metric.sublabel" class="mt-1.5 text-xs text-[#64748B]">
            {{ metric.sublabel }}
          </p>
        </article>
      </div>

      <!-- Visual Chart (Driven strictly by backend chartPoints) -->
      <section
        v-if="report.chartPoints.length > 0"
        class="rounded-2xl border border-[#EAE6DF] bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.03)]"
      >
        <h3 class="font-serif text-lg font-bold text-[#1E293B]">
          {{ report.chartTitle }}
        </h3>
        <div class="mt-4 space-y-3">
          <div
            v-for="point in report.chartPoints"
            :key="point.label"
            class="space-y-1"
          >
            <div class="flex items-center justify-between text-xs">
              <span class="font-medium text-[#1E293B]">{{ point.label }}</span>
              <span class="font-semibold text-[#64748B]">{{ point.formattedValue }}</span>
            </div>
            <div class="h-2.5 w-full overflow-hidden rounded-full bg-[#F1EFEA]">
              <div
                class="h-full rounded-full bg-[#1E293B] transition-all duration-300"
                :style="{ width: `${Math.min(100, Math.round((point.value / maxChartValue) * 100))}%` }"
              />
            </div>
          </div>
        </div>
      </section>

      <!-- Summary Table & Pagination -->
      <section class="rounded-2xl border border-[#EAE6DF] bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
        <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 class="font-serif text-lg font-bold text-[#1E293B]">
            Detailed Breakdown
          </h3>
          <span class="text-xs text-[#64748B]">
            Total records: <strong class="text-[#1E293B]">{{ report.total }}</strong>
          </span>
        </div>

        <CommonEmptyState
          v-if="report.rows.length === 0"
          title="No report records found"
          description="Try adjusting the date range or report filters to view matching data."
        />

        <div v-else class="overflow-x-auto">
          <table class="min-w-full divide-y divide-[#EFECE6] text-sm">
            <thead>
              <tr class="bg-[#FAF9F6]">
                <th
                  v-for="col in report.columns"
                  :key="col.key"
                  :class="[
                    'px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#64748B]',
                    col.align === 'right'
                      ? 'text-right'
                      : col.align === 'center'
                        ? 'text-center'
                        : 'text-left',
                  ]"
                >
                  {{ col.label }}
                </th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#EFECE6]">
              <tr
                v-for="(row, rIdx) in report.rows"
                :key="rIdx"
                class="hover:bg-[#FAF9F6]/70"
              >
                <td
                  v-for="col in report.columns"
                  :key="col.key"
                  :class="[
                    'whitespace-nowrap px-4 py-3 text-[#1E293B]',
                    col.align === 'right'
                      ? 'text-right font-medium'
                      : col.align === 'center'
                        ? 'text-center'
                        : 'text-left',
                  ]"
                >
                  {{ row[col.key] ?? '—' }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination Controls -->
        <div
          v-if="report.totalPages > 1"
          class="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#EFECE6] pt-4 text-xs text-[#64748B]"
        >
          <span>
            Page <strong class="text-[#1E293B]">{{ report.page }}</strong> of
            <strong class="text-[#1E293B]">{{ report.totalPages }}</strong>
          </span>

          <div class="flex items-center gap-2">
            <CommonBaseButton
              variant="outline"
              size="sm"
              :disabled="report.page <= 1 || loading"
              @click="changePage(report.page - 1)"
            >
              Previous
            </CommonBaseButton>
            <CommonBaseButton
              variant="outline"
              size="sm"
              :disabled="report.page >= report.totalPages || loading"
              @click="changePage(report.page + 1)"
            >
              Next
            </CommonBaseButton>
          </div>
        </div>
      </section>
    </template>
  </section>
</template>
