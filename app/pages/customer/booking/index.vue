<script setup lang="ts">
import type { SelectOption } from '~/components/common/BaseSelect.vue'
import type { TabItem } from '~/components/common/BaseTabs.vue'
import { useBookingService } from '~/composables/useBookingService'
import type { BookingStatus, CustomerBookingSummary } from '~/types/booking'

definePageMeta({
  layout: 'customer',
})

const { getMyBookings } = useBookingService()

const bookings = ref<CustomerBookingSummary[]>([])
const loading = ref(true)
const apiError = ref<unknown | null>(null)
const isUsingMockData = ref(false)

const currentPage = ref(1)
const pageSize = ref(5)
const totalItems = ref(0)
const totalPages = ref(1)

type BookingTimeframe = 'ALL' | 'UPCOMING' | 'PAST'

const filters = reactive<{
  search: string
  status: BookingStatus | 'ALL'
  timeframe: BookingTimeframe
  checkInFrom: string
  checkOutTo: string
}>({
  search: '',
  status: 'ALL',
  timeframe: 'ALL',
  checkInFrom: '',
  checkOutTo: '',
})

const timeframeTabs: TabItem[] = [
  { key: 'ALL', label: 'All Bookings', icon: 'lucide:layers' },
  { key: 'UPCOMING', label: 'Upcoming Stays', icon: 'lucide:calendar-clock' },
  { key: 'PAST', label: 'Past Stays', icon: 'lucide:history' },
]

const statusOptions: SelectOption<BookingStatus | 'ALL'>[] = [
  { label: 'All Statuses', value: 'ALL' },
  { label: 'Confirmed', value: 'CONFIRMED' },
  { label: 'Pending', value: 'PENDING' },
  { label: 'Checked In', value: 'CHECKED_IN' },
  { label: 'Completed (Checked Out)', value: 'CHECKED_OUT' },
  { label: 'Cancelled', value: 'CANCELLED' },
]

const hasActiveFilters = computed(
  () =>
    Boolean(filters.search.trim()) ||
    filters.status !== 'ALL' ||
    filters.timeframe !== 'ALL' ||
    Boolean(filters.checkInFrom) ||
    Boolean(filters.checkOutTo),
)

const fetchBookings = async () => {
  loading.value = true
  apiError.value = null

  try {
    const result = await getMyBookings({
      page: currentPage.value,
      limit: pageSize.value,
      search: filters.search || undefined,
      status: filters.status,
      timeframe: filters.timeframe,
      checkInFrom: filters.checkInFrom || undefined,
      checkOutTo: filters.checkOutTo || undefined,
    })

    bookings.value = result.data.items
    totalItems.value = result.data.total
    totalPages.value = result.data.totalPages
    isUsingMockData.value = result.isMock
  } catch (err: unknown) {
    apiError.value = err
  } finally {
    loading.value = false
  }
}

const applyFilters = () => {
  currentPage.value = 1
  fetchBookings()
}

const resetFilters = () => {
  filters.search = ''
  filters.status = 'ALL'
  filters.timeframe = 'ALL'
  filters.checkInFrom = ''
  filters.checkOutTo = ''
  currentPage.value = 1
  fetchBookings()
}

watch(
  () => [filters.status, filters.timeframe, filters.checkInFrom, filters.checkOutTo],
  () => {
    applyFilters()
  },
)

onMounted(() => {
  fetchBookings()
})
</script>

<template>
  <div class="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
    <!-- Page Header -->
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 class="font-serif text-2xl font-bold text-[#2B3543] sm:text-3xl">
          My Bookings
        </h1>
        <p class="mt-1 text-sm text-gray-600">
          Review your upcoming stays, past reservations, and payment records.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <CommonBaseTooltip
          v-if="isUsingMockData"
          content="Displaying preview records while the backend API is unreachable."
          placement="bottom"
        >
          <CommonStatusBadge
            variant="warning"
            label="Offline Sample Data (API Pending)"
          />
        </CommonBaseTooltip>

        <CommonBaseButton
          to="/customer/rooms"
          variant="primary"
          size="md"
          prefix-icon="lucide:plus"
        >
          Book a Room
        </CommonBaseButton>
      </div>
    </div>

    <!-- Filter Panel -->
    <section
      aria-label="Booking Filters"
      class="mt-6 rounded-2xl border border-[#E2E6EC] bg-white p-4 shadow-xs sm:p-5"
    >
      <!-- Timeframe Tabs -->
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E6EC] pb-4">
        <div class="w-full sm:w-auto">
          <CommonBaseTabs
            v-model="filters.timeframe"
            variant="pills"
            size="md"
            :tabs="timeframeTabs"
            :disabled="loading && bookings.length === 0"
          />
        </div>

        <CommonBaseButton
          v-if="hasActiveFilters"
          variant="outline"
          size="sm"
          prefix-icon="lucide:rotate-ccw"
          :disabled="loading"
          @click="resetFilters"
        >
          Reset Filters
        </CommonBaseButton>
      </div>

      <!-- Search, Status & Date Range Inputs -->
      <div class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <CommonSearchBar
          v-model="filters.search"
          label="Search Booking"
          placeholder="Reference or room name..."
          :debounce="350"
          @search="applyFilters"
        />

        <CommonBaseSelect
          v-model="filters.status"
          label="Booking Status"
          :options="statusOptions"
        />

        <CommonDatePicker
          v-model="filters.checkInFrom"
          label="Check-In From"
          clearable
        />

        <CommonDatePicker
          v-model="filters.checkOutTo"
          label="Check-Out To"
          :min="filters.checkInFrom || undefined"
          clearable
        />
      </div>
    </section>

    <!-- Results Area -->
    <section class="mt-6" aria-live="polite">
      <!-- Initial Loading Skeleton State -->
      <div v-if="loading && bookings.length === 0" class="space-y-4">
        <CommonLoadingSkeleton
          v-for="n in 3"
          :key="n"
          variant="rect"
          height="196px"
          rounded="lg"
        />
      </div>

      <!-- Error State -->
      <CommonApiError
        v-else-if="apiError"
        title="Could Not Load Bookings"
        :error="apiError"
        retryable
        @retry="fetchBookings"
      />

      <!-- Empty State -->
      <CommonEmptyState
        v-else-if="bookings.length === 0"
        bordered
        icon="lucide:calendar-x"
        title="No Bookings Found"
        :description="
          hasActiveFilters
            ? 'No reservations match your selected filter criteria.'
            : 'You have not made any room reservations yet.'
        "
        :action-label="hasActiveFilters ? 'Clear Filters' : 'Explore Available Rooms'"
        :action-variant="hasActiveFilters ? 'outline' : 'primary'"
        @action="hasActiveFilters ? resetFilters() : navigateTo('/customer/rooms')"
      />

      <!-- Booking Cards List with Loading Overlay on Filter/Page Change -->
      <div v-else class="space-y-4">
        <div class="flex items-center justify-between text-xs text-gray-500">
          <span>
            Showing <strong class="text-[#2B3543]">{{ bookings.length }}</strong> of
            <strong class="text-[#2B3543]">{{ totalItems }}</strong>
            {{ totalItems === 1 ? 'reservation' : 'reservations' }}
          </span>
          <span>Page {{ currentPage }} of {{ totalPages }}</span>
        </div>

        <CommonLoadingIndicator
          :loading="loading"
          overlay
          label="Updating reservations..."
        >
          <div class="space-y-4">
            <BookingHistoryCard
              v-for="booking in bookings"
              :key="booking.bookingId"
              :booking="booking"
            />
          </div>
        </CommonLoadingIndicator>

        <!-- Pagination -->
        <div v-if="totalPages > 1" class="pt-4">
          <CommonBasePagination
            v-model:current-page="currentPage"
            :total-pages="totalPages"
            :total-items="totalItems"
            :page-size="pageSize"
            :loading="loading"
            @change="fetchBookings"
          />
        </div>
      </div>
    </section>
  </div>
</template>