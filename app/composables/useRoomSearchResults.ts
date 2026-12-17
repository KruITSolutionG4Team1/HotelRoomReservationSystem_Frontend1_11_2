import type {
  AvailabilityResponse,
  AvailableRoom,
  RoomSearchCriteria,
} from '~/types/availability'

export type RoomSortOption =
  | 'recommended'
  | 'price-asc'
  | 'price-desc'
  | 'capacity-desc'
  | 'availability-desc'

export interface RoomFilterState {
  minPrice: number | null
  maxPrice: number | null
  roomType: string
  minGuests: number
  amenities: string[]
}

export type SearchDisplayState =
  | 'initial'
  | 'loading'
  | 'results'
  | 'no-results'
  | 'no-matching-filter'
  | 'error'

export const useRoomSearchResults = (
  results: Ref<AvailabilityResponse | null>,
  loading: Ref<boolean>,
  error: Ref<string>,
  criteria: Ref<RoomSearchCriteria>,
) => {
  const sortBy = ref<RoomSortOption>('recommended')
  const currentPage = ref<number>(1)
  const pageSize = ref<number>(6)

  const filters = reactive<RoomFilterState>({
    minPrice: null,
    maxPrice: null,
    roomType: 'ALL',
    minGuests: 1,
    amenities: [],
  })

  const rawRooms = computed<AvailableRoom[]>(() => results.value?.rooms ?? [])

  const activeCriteria = computed<RoomSearchCriteria>(
    () => results.value?.searchCriteria ?? criteria.value,
  )

  const nightsCount = computed<number>(() => {
    const { checkIn, checkOut } = activeCriteria.value
    if (!checkIn || !checkOut) return 1
    const start = new Date(checkIn)
    const end = new Date(checkOut)
    const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
    return diff > 0 ? diff : 1
  })

  const availableRoomTypes = computed<string[]>(() => {
    const types = new Set<string>()
    rawRooms.value.forEach((room) => {
      if (room.roomName) types.add(room.roomName)
    })
    return Array.from(types)
  })

  const availableAmenities = computed<string[]>(() => {
    const items = new Set<string>()
    rawRooms.value.forEach((room) => {
      room.amenities?.forEach((a) => items.add(a))
    })
    return Array.from(items).sort()
  })

  // 1. Client-Side Filtering (operates strictly on Issue #8 results)
  const filteredRooms = computed<AvailableRoom[]>(() => {
    return rawRooms.value.filter((room) => {
      const nightly = room.price?.perNight ?? room.price?.amount ?? 0

      if (filters.minPrice !== null && filters.minPrice > 0 && nightly < filters.minPrice) {
        return false
      }
      if (filters.maxPrice !== null && filters.maxPrice > 0 && nightly > filters.maxPrice) {
        return false
      }
      if (filters.roomType !== 'ALL' && room.roomName !== filters.roomType) {
        return false
      }
      if (filters.minGuests > 1 && room.maxGuests < filters.minGuests) {
        return false
      }
      if (filters.amenities.length > 0) {
        const roomAmenitySet = new Set(room.amenities ?? [])
        const hasAllAmenities = filters.amenities.every((a) => roomAmenitySet.has(a))
        if (!hasAllAmenities) return false
      }
      return true
    })
  })

  // 2. Client-Side Sorting
  const sortedRooms = computed<AvailableRoom[]>(() => {
    const list = [...filteredRooms.value]
    switch (sortBy.value) {
      case 'price-asc':
        return list.sort((a, b) => (a.price?.perNight ?? 0) - (b.price?.perNight ?? 0))
      case 'price-desc':
        return list.sort((a, b) => (b.price?.perNight ?? 0) - (a.price?.perNight ?? 0))
      case 'capacity-desc':
        return list.sort((a, b) => b.maxGuests - a.maxGuests)
      case 'availability-desc':
        return list.sort((a, b) => b.availableQuantity - a.availableQuantity)
      default:
        return list
    }
  })

  // 3. Pagination preserving filters and sorting
  const totalFiltered = computed<number>(() => sortedRooms.value.length)
  const totalPages = computed<number>(() =>
    Math.max(1, Math.ceil(totalFiltered.value / pageSize.value)),
  )

  const paginatedRooms = computed<AvailableRoom[]>(() => {
    const safePage = Math.min(currentPage.value, totalPages.value)
    const start = (safePage - 1) * pageSize.value
    return sortedRooms.value.slice(start, start + pageSize.value)
  })

  watch(
    [
      () => filters.minPrice,
      () => filters.maxPrice,
      () => filters.roomType,
      () => filters.minGuests,
      () => filters.amenities.length,
      sortBy,
    ],
    () => {
      currentPage.value = 1
    },
  )

  // 4. All 6 Required Display States
  const displayState = computed<SearchDisplayState>(() => {
    if (error.value) return 'error'
    if (loading.value) return 'loading'
    if (!results.value) return 'initial'
    if (rawRooms.value.length === 0) return 'no-results'
    if (filteredRooms.value.length === 0) return 'no-matching-filter'
    return 'results'
  })

  const hasActiveFilters = computed<boolean>(() => {
    return (
      (filters.minPrice !== null && filters.minPrice > 0) ||
      (filters.maxPrice !== null && filters.maxPrice > 0) ||
      filters.roomType !== 'ALL' ||
      filters.minGuests > 1 ||
      filters.amenities.length > 0
    )
  })

  const toggleAmenity = (amenity: string): void => {
    const index = filters.amenities.indexOf(amenity)
    if (index === -1) {
      filters.amenities.push(amenity)
    } else {
      filters.amenities.splice(index, 1)
    }
  }

  const resetFilters = (): void => {
    filters.minPrice = null
    filters.maxPrice = null
    filters.roomType = 'ALL'
    filters.minGuests = 1
    filters.amenities = []
    currentPage.value = 1
  }

  return {
    activeCriteria,
    nightsCount,
    sortBy,
    currentPage,
    pageSize,
    filters,
    availableRoomTypes,
    availableAmenities,
    filteredRooms,
    sortedRooms,
    paginatedRooms,
    totalFiltered,
    totalPages,
    displayState,
    hasActiveFilters,
    toggleAmenity,
    resetFilters,
  }
}