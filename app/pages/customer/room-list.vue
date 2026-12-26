<script setup lang="ts">
import type { RoomSortOption } from '~/composables/useRoomSearchResults'

definePageMeta({
  layout: 'default',
  public: true,
  breadcrumbs: [{ label: 'Room Search Results' }],
})

const route = useRoute()

// Consume Issue #8 (Long's composable) directly without creating a second availability service
const { criteria, loading, error, results, searchRooms } = useRoomSearch()

const {
  activeCriteria,
  nightsCount,
  sortBy,
  currentPage,
  pageSize,
  filters,
  availableRoomTypes,
  availableAmenities,
  paginatedRooms,
  totalFiltered,
  totalPages,
  displayState,
  hasActiveFilters,
  toggleAmenity,
  resetFilters,
} = useRoomSearchResults(results, loading, error, criteria)

const mobileFiltersOpen = ref(false)

const sortOptions: { label: string; value: RoomSortOption }[] = [
  { label: 'Recommended', value: 'recommended' },
  { label: 'Price: Low to High', value: 'price-asc' },
  { label: 'Price: High to Low', value: 'price-desc' },
  { label: 'Guest Capacity: High to Low', value: 'capacity-desc' },
  { label: 'Availability: Most Rooms', value: 'availability-desc' },
]

const totalGuests = computed(
  () => (activeCriteria.value.adults || 0) + (activeCriteria.value.children || 0),
)

const paginationRangeText = computed(() => {
  if (totalFiltered.value === 0) return '0 rooms'
  const start = (currentPage.value - 1) * pageSize.value + 1
  const end = Math.min(currentPage.value * pageSize.value, totalFiltered.value)
  return `Showing ${start}–${end} of ${totalFiltered.value} rooms`
})

// Sync query params passed by Issue #8 router.push('/customer/room-list')
const syncFromRouteAndLoad = async (): Promise<void> => {
  const q = route.query
  if (q.checkIn) criteria.value.checkIn = String(q.checkIn)
  if (q.checkOut) criteria.value.checkOut = String(q.checkOut)
  if (q.adults) criteria.value.adults = Number(q.adults) || 1
  if (q.children) criteria.value.children = Number(q.children) || 0
  if (q.rooms) criteria.value.rooms = Number(q.rooms) || 1

  if (criteria.value.checkIn && criteria.value.checkOut && !results.value) {
    await searchRooms()
  }
}

onMounted(() => {
  syncFromRouteAndLoad()
})

watch(
  () => route.query,
  () => {
    results.value = null
    syncFromRouteAndLoad()
  },
)
</script>

<template>
  <div class="space-y-6">
    <!-- Search Summary Header Bar -->
    <section
      class="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E2E6EC] bg-white p-5 shadow-xs"
    >
      <div>
        <h1 class="font-serif text-2xl font-bold text-[#2B3543] sm:text-3xl">
          Available Rooms & Suites
        </h1>
        <div class="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500 sm:text-sm">
          <span
            v-if="activeCriteria.checkIn && activeCriteria.checkOut"
            class="inline-flex items-center gap-1.5"
          >
            <Icon name="lucide:calendar" class="h-4 w-4 text-[#2B3543]" aria-hidden="true" />
            {{ activeCriteria.checkIn }} → {{ activeCriteria.checkOut }} ({{ nightsCount }}
            {{ nightsCount > 1 ? 'nights' : 'night' }})
          </span>
          <span v-else class="inline-flex items-center gap-1.5">
            <Icon name="lucide:calendar" class="h-4 w-4 text-[#2B3543]" aria-hidden="true" />
            No dates selected
          </span>

          <span class="inline-flex items-center gap-1.5">
            <Icon name="lucide:users" class="h-4 w-4 text-[#2B3543]" aria-hidden="true" />
            {{ totalGuests }} {{ totalGuests > 1 ? 'Guests' : 'Guest' }} ·
            {{ activeCriteria.rooms || 1 }} {{ (activeCriteria.rooms || 1) > 1 ? 'Rooms' : 'Room' }}
          </span>
        </div>
      </div>

      <div class="flex items-center gap-2">
        <NuxtLink
          to="/"
          class="inline-flex h-10 items-center gap-2 rounded-lg border border-[#E2E6EC] bg-white px-3.5 text-xs font-semibold text-[#2B3543] transition-colors hover:bg-[#F8F7F4]"
        >
          <Icon name="lucide:search" class="h-4 w-4" aria-hidden="true" />
          <span>Modify Search</span>
        </NuxtLink>

        <button
          type="button"
          class="inline-flex h-10 items-center gap-2 rounded-lg border border-[#E2E6EC] bg-[#F8F7F4] px-3.5 text-xs font-semibold text-[#2B3543] lg:hidden"
          @click="mobileFiltersOpen = !mobileFiltersOpen"
        >
          <Icon name="lucide:sliders-horizontal" class="h-4 w-4" aria-hidden="true" />
          <span>Filters</span>
          <span
            v-if="hasActiveFilters"
            class="rounded-full bg-[#2B3543] px-1.5 py-0.5 text-[10px] text-white"
          >
            Active
          </span>
        </button>
      </div>
    </section>

    <!-- Main 2-Column Layout -->
    <div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <!-- Left Column: Client-Side Filtering Panel -->
      <aside
        :class="[
          'space-y-5 lg:col-span-4 xl:col-span-3',
          mobileFiltersOpen ? 'block' : 'hidden lg:block',
        ]"
      >
        <div class="rounded-2xl border border-[#E2E6EC] bg-white p-5 shadow-xs">
          <div class="flex items-center justify-between border-b border-[#E2E6EC] pb-3.5">
            <h2 class="font-serif text-base font-bold text-[#2B3543]">Filter Results</h2>
            <button
              v-if="hasActiveFilters"
              type="button"
              class="text-xs font-semibold text-[#B45309] hover:underline"
              @click="resetFilters"
            >
              Reset All
            </button>
          </div>

          <div class="mt-4 space-y-5">
            <!-- 1. Price Range -->
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-gray-500">
                Nightly Price Range (USD)
              </label>
              <div class="mt-2 grid grid-cols-2 gap-2.5">
                <input
                  v-model.number="filters.minPrice"
                  type="number"
                  min="0"
                  placeholder="Min $"
                  aria-label="Minimum nightly price"
                  class="h-9 w-full rounded-lg border border-[#E2E6EC] bg-[#F8F7F4] px-3 text-sm text-[#2B3543] focus:border-[#2B3543] focus:bg-white focus:outline-none"
                />
                <input
                  v-model.number="filters.maxPrice"
                  type="number"
                  min="0"
                  placeholder="Max $"
                  aria-label="Maximum nightly price"
                  class="h-9 w-full rounded-lg border border-[#E2E6EC] bg-[#F8F7F4] px-3 text-sm text-[#2B3543] focus:border-[#2B3543] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <!-- 2. Room Type -->
            <div>
              <label
                for="filter-room-type"
                class="block text-xs font-semibold uppercase tracking-wider text-gray-500"
              >
                Room Type
              </label>
              <select
                id="filter-room-type"
                v-model="filters.roomType"
                class="mt-2 h-9 w-full rounded-lg border border-[#E2E6EC] bg-[#F8F7F4] px-3 text-sm text-[#2B3543] focus:border-[#2B3543] focus:bg-white focus:outline-none"
              >
                <option value="ALL">All Room Types</option>
                <option v-for="type in availableRoomTypes" :key="type" :value="type">
                  {{ type }}
                </option>
              </select>
            </div>

            <!-- 3. Guest Capacity -->
            <div>
              <label
                for="filter-guest-capacity"
                class="block text-xs font-semibold uppercase tracking-wider text-gray-500"
              >
                Minimum Guest Capacity
              </label>
              <select
                id="filter-guest-capacity"
                v-model.number="filters.minGuests"
                class="mt-2 h-9 w-full rounded-lg border border-[#E2E6EC] bg-[#F8F7F4] px-3 text-sm text-[#2B3543] focus:border-[#2B3543] focus:bg-white focus:outline-none"
              >
                <option :value="1">Any Capacity (1+ Guests)</option>
                <option :value="2">2+ Guests</option>
                <option :value="3">3+ Guests</option>
                <option :value="4">4+ Guests</option>
                <option :value="5">5+ Guests</option>
              </select>
            </div>

            <!-- 4. Amenities -->
            <div v-if="availableAmenities.length > 0">
              <span class="block text-xs font-semibold uppercase tracking-wider text-gray-500">
                Amenities
              </span>
              <div class="mt-2.5 max-h-52 space-y-2 overflow-y-auto pr-1">
                <label
                  v-for="amenity in availableAmenities"
                  :key="amenity"
                  class="flex cursor-pointer items-center gap-2.5 text-sm text-[#2B3543]"
                >
                  <input
                    type="checkbox"
                    :checked="filters.amenities.includes(amenity)"
                    class="h-4 w-4 rounded border-[#E2E6EC] text-[#2B3543] focus:ring-[#2B3543]"
                    @change="toggleAmenity(amenity)"
                  />
                  <span>{{ amenity }}</span>
                </label>
              </div>
            </div>
          </div>
        </div>
      </aside>

      <!-- Right Column: Sort Bar, Display States, Room Cards & Pagination -->
      <div class="space-y-5 lg:col-span-8 xl:col-span-9">
        <!-- Sort Toolbar -->
        <div
          class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E6EC] bg-white px-4 py-3 shadow-xs"
        >
          <p class="text-xs font-medium text-gray-500 sm:text-sm">
            {{ paginationRangeText }}
          </p>

          <div class="flex items-center gap-2">
            <label for="sort-rooms-select" class="text-xs font-semibold text-gray-500">
              Sort by:
            </label>
            <select
              id="sort-rooms-select"
              v-model="sortBy"
              class="h-9 rounded-lg border border-[#E2E6EC] bg-[#F8F7F4] px-3 text-xs font-semibold text-[#2B3543] focus:border-[#2B3543] focus:bg-white focus:outline-none sm:text-sm"
            >
              <option v-for="opt in sortOptions" :key="opt.value" :value="opt.value">
                {{ opt.label }}
              </option>
            </select>
          </div>
        </div>

        <!-- STATE 1: Initial State -->
        <div
          v-if="displayState === 'initial'"
          class="rounded-2xl border border-[#E2E6EC] bg-white p-10 text-center shadow-xs"
        >
          <div
            class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#2B3543]/10 text-[#2B3543]"
          >
            <Icon name="lucide:search" class="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 class="mt-4 font-serif text-xl font-bold text-[#2B3543]">
            Start Your Room Search
          </h2>
          <p class="mx-auto mt-2 max-w-md text-sm text-gray-500">
            Select your check-in and check-out dates along with guest preferences to view live room availability and rates.
          </p>
          <div class="mt-6 flex justify-center">
            <NuxtLink
              to="/"
              class="inline-flex h-10 items-center gap-2 rounded-lg bg-[#2B3543] px-5 text-xs font-semibold text-white hover:bg-[#1e2631]"
            >
              <span>Go to Search Form</span>
            </NuxtLink>
          </div>
        </div>

        <!-- STATE 2: Loading State -->
        <div v-else-if="displayState === 'loading'" class="space-y-4">
          <div
            v-for="n in 3"
            :key="n"
            class="flex flex-col overflow-hidden rounded-2xl border border-[#E2E6EC] bg-white p-5 shadow-xs md:flex-row md:gap-6"
          >
            <div class="h-48 w-full animate-pulse rounded-xl bg-gray-200 md:w-72" />
            <div class="mt-4 flex flex-1 flex-col justify-between space-y-4 md:mt-0">
              <div class="space-y-2.5">
                <div class="h-6 w-2/3 animate-pulse rounded bg-gray-200" />
                <div class="h-4 w-full animate-pulse rounded bg-gray-100" />
                <div class="h-4 w-4/5 animate-pulse rounded bg-gray-100" />
              </div>
              <div class="flex items-center justify-between border-t border-[#E2E6EC] pt-4">
                <div class="h-7 w-28 animate-pulse rounded bg-gray-200" />
                <div class="h-10 w-32 animate-pulse rounded-lg bg-gray-200" />
              </div>
            </div>
          </div>
        </div>

        <!-- STATE 3: Error State -->
        <div
          v-else-if="displayState === 'error'"
          class="rounded-2xl border border-[#DC2626]/20 bg-white p-10 text-center shadow-xs"
        >
          <div
            class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#DC2626]/10 text-[#DC2626]"
          >
            <Icon name="lucide:alert-circle" class="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 class="mt-4 font-serif text-xl font-bold text-[#2B3543]">
            Unable to Load Room Availability
          </h2>
          <p class="mx-auto mt-2 max-w-md text-sm text-gray-500">
            {{ error }}
          </p>
          <button
            type="button"
            class="mt-5 inline-flex h-10 items-center justify-center rounded-lg bg-[#2B3543] px-5 text-sm font-semibold text-white hover:bg-[#1e2631]"
            @click="searchRooms"
          >
            Try Again
          </button>
        </div>

        <!-- STATE 4: No Results State -->
        <div
          v-else-if="displayState === 'no-results'"
          class="rounded-2xl border border-[#E2E6EC] bg-white p-10 text-center shadow-xs"
        >
          <div
            class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#B45309]/10 text-[#B45309]"
          >
            <Icon name="lucide:calendar-x" class="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 class="mt-4 font-serif text-xl font-bold text-[#2B3543]">
            No Rooms Available for These Dates
          </h2>
          <p class="mx-auto mt-2 max-w-md text-sm text-gray-500">
            All suites are currently booked for your selected dates or guest count. Try modifying your check-in dates or reducing the number of rooms.
          </p>
        </div>

        <!-- STATE 5: No Matching Filter State -->
        <div
          v-else-if="displayState === 'no-matching-filter'"
          class="rounded-2xl border border-[#E2E6EC] bg-white p-10 text-center shadow-xs"
        >
          <div
            class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#2B3543]/10 text-[#2B3543]"
          >
            <Icon name="lucide:filter-x" class="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 class="mt-4 font-serif text-xl font-bold text-[#2B3543]">
            No Rooms Match Your Filters
          </h2>
          <p class="mx-auto mt-2 max-w-md text-sm text-gray-500">
            None of the available rooms match your selected price range, room type, or amenity filters.
          </p>
          <button
            type="button"
            class="mt-5 inline-flex h-10 items-center justify-center rounded-lg bg-[#2B3543] px-5 text-sm font-semibold text-white hover:bg-[#1e2631]"
            @click="resetFilters"
          >
            Clear All Filters
          </button>
        </div>

        <!-- STATE 6: Results State + Pagination -->
        <template v-else>
          <div class="space-y-4">
            <RoomsRoomResultCard
              v-for="room in paginatedRooms"
              :key="room.roomId"
              :room="room"
              :criteria="activeCriteria"
              :nights="nightsCount"
            />
          </div>

          <div
            v-if="totalPages > 1"
            class="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E2E6EC] bg-white px-4 py-3 shadow-xs"
          >
            <span class="text-xs text-gray-500">
              Page {{ currentPage }} of {{ totalPages }}
            </span>

            <div class="flex items-center gap-1.5">
              <button
                type="button"
                :disabled="currentPage <= 1"
                class="inline-flex h-9 items-center gap-1 rounded-lg border border-[#E2E6EC] bg-white px-3 text-xs font-semibold text-[#2B3543] transition-colors hover:bg-[#F8F7F4] disabled:cursor-not-allowed disabled:opacity-40"
                @click="currentPage--"
              >
                <Icon name="lucide:chevron-left" class="h-4 w-4" aria-hidden="true" />
                <span>Previous</span>
              </button>

              <button
                v-for="page in totalPages"
                :key="page"
                type="button"
                :class="[
                  'inline-flex h-9 w-9 items-center justify-center rounded-lg text-xs font-semibold transition-colors',
                  currentPage === page
                    ? 'bg-[#2B3543] text-white'
                    : 'border border-[#E2E6EC] bg-white text-[#2B3543] hover:bg-[#F8F7F4]',
                ]"
                @click="currentPage = page"
              >
                {{ page }}
              </button>

              <button
                type="button"
                :disabled="currentPage >= totalPages"
                class="inline-flex h-9 items-center gap-1 rounded-lg border border-[#E2E6EC] bg-white px-3 text-xs font-semibold text-[#2B3543] transition-colors hover:bg-[#F8F7F4] disabled:cursor-not-allowed disabled:opacity-40"
                @click="currentPage++"
              >
                <span>Next</span>
                <Icon name="lucide:chevron-right" class="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>