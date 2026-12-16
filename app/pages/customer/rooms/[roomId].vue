
<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import RoomGallery from '~/components/customer/room-details/RoomGallery.vue'
import RoomOverview from '~/components/customer/room-details/RoomOverview.vue'
import RoomFacilities from '~/components/customer/room-details/RoomFacilities.vue'
import RoomPolicies from '~/components/customer/room-details/RoomPolicies.vue'
import BookingCard from '~/components/customer/BookingCard.vue'

import { getRoomById } from '~/services/roomService'
import type { RoomDetails } from '~/services/roomService'

definePageMeta({
  layout: 'customer',
  public: true,
})

const route = useRoute()
const router = useRouter()


interface Facility {
  name: string
  icon: string
}

interface Room {
  id: string
  name: string
  description: string
  price: number
  currency: string
  maxGuests: number
  bedType: string
  roomSize: string
  view: string
  images: string[]
  available: boolean
  facilities: Facility[]
}

interface BookingSelection {
  checkIn: string
  checkOut: string
  guests: number
}

// -------------------------------------
// Page states
// -------------------------------------

const room = ref<Room | null>(null)
const loading = ref(true)
const errorMessage = ref('')
const roomNotFound = ref(false)

const roomId = computed(() => {
  const id = route.params.roomId

  return Array.isArray(id) ? String(id[0] || '') : String(id || '')
})

console.log('Current URL:', route.fullPath)
console.log('Route params:', route.params)
console.log('Room ID:', roomId.value)

// -------------------------------------
// Convert API response to page format
// -------------------------------------

const mapRoomResponse = (data: RoomDetails): Room => {
  return {
    id: String(data.id),
    name: data.name,
    description: data.description || '',
    price: Number(data.price ?? 0),
    currency: data.currency || 'USD',
    maxGuests: Number(data.maxGuests ?? 2),
    bedType: data.bedType || 'Not specified',
    roomSize: String(data.roomSize ?? 'Not specified'),
    view: data.view || 'Not specified',
    images: data.images || [],
    available: data.available ?? false,
    facilities: (data.facilities || []).map((facility) => ({
      name: facility.name,
      icon: facility.icon || 'lucide:check',
    })),
  }
}

// -------------------------------------
// Load room details from API
// -------------------------------------

const fetchRoomDetails = async () => {
  if (!roomId.value) {
    console.log('Room ID is empty:', roomId.value)
    roomNotFound.value = true
    loading.value = false
    return
  }

  loading.value = true
  errorMessage.value = ''
  roomNotFound.value = false
  room.value = null

  try {
    console.log('Fetching Room ID:', roomId.value)

    const response = await getRoomById(roomId.value)

    console.log('Room Service Response:', response)

    room.value = mapRoomResponse(response)

    console.log('Mapped Room:', room.value)
  } catch (error: any) {
    console.error('Failed to load room:', error)
    console.log('Error status:', error?.response?.status)

    if (error?.response?.status === 404) {
      roomNotFound.value = true
    } else {
      errorMessage.value =
        'Unable to load room information. Please try again.'
    }
  } finally {
    loading.value = false
  }
}

// -------------------------------------
// Navigate back
// -------------------------------------

const goBack = () => {
  if (route.query.returnUrl) {
    router.push(String(route.query.returnUrl))
  } else {
    router.push('/customer/rooms')
  }
}

// -------------------------------------
// Retry API request
// -------------------------------------

const retryLoading = () => {
  fetchRoomDetails()
}

// -------------------------------------
// Booking action
// -------------------------------------

const handleBooking = (booking: BookingSelection) => {
  if (!room.value || !room.value.available) return

  router.push({
    path: '/customer/checkout',
    query: {
      roomId: room.value.id,
      checkIn: booking.checkIn,
      checkOut: booking.checkOut,
      guests: String(booking.guests),
      returnUrl: route.fullPath,
    },
  })
}

// -------------------------------------
// Watch room ID
// -------------------------------------

watch(
  roomId,
  () => {
    fetchRoomDetails()
  },
  { immediate: true },
)


</script>

<template>
  <main class="min-h-screen bg-[#f5f4ec]">

    <!-- Loading -->
    <div
      v-if="loading"
      class="flex min-h-[70vh] flex-col items-center justify-center"
    >
      <div
        class="h-12 w-12 animate-spin rounded-full border-4 border-[#e8e3d8] border-t-[#b08b52]"
      />

      <p class="mt-5 text-sm text-[#172b43]">
        Loading room details...
      </p>
    </div>

    <!-- Room not found -->
    <div
      v-else-if="roomNotFound"
      class="flex min-h-[70vh] flex-col items-center justify-center px-5 text-center"
    >
      <Icon
        name="lucide:bed-double"
        class="h-14 w-14 text-[#b08b52]"
      />

      <h1 class="mt-5 text-2xl font-bold text-[#172b43]">
        Room Not Found
      </h1>

      <p class="mt-3 text-sm text-gray-500">
        Sorry, we could not find this room.
      </p>

      <button
        type="button"
        class="mt-6 rounded-xl bg-[#172b43] px-6 py-3 text-sm font-semibold text-white"
        @click="goBack"
      >
        Go Back
      </button>
    </div>

    <!-- API error -->
    <div
      v-else-if="errorMessage"
      class="flex min-h-[70vh] flex-col items-center justify-center px-5 text-center"
    >
      <Icon
        name="lucide:alert-circle"
        class="h-14 w-14 text-red-500"
      />

      <h1 class="mt-5 text-2xl font-bold text-[#172b43]">
        Something Went Wrong
      </h1>

      <p class="mt-3 text-sm text-gray-500">
        {{ errorMessage }}
      </p>

      <button
        type="button"
        class="mt-6 rounded-xl bg-[#172b43] px-6 py-3 text-sm font-semibold text-white"
        @click="retryLoading"
      >
        Try Again
      </button>
    </div>

    <!-- Room details -->
    <div
      v-else-if="room"
      class="mx-auto w-full max-w-[1728px] px-5 py-7 sm:px-8 sm:py-9 xl:px-12"
    >

      <!-- Back button -->
      <button
        type="button"
        class="mb-6 flex items-center gap-2 text-sm font-medium text-[#172b43] hover:text-[#b08b52]"
        @click="goBack"
      >
        <Icon name="lucide:arrow-left" class="h-4 w-4" />
        Back to search results
      </button>

      <!-- Heading -->
      <div class="mb-8 border-b border-[#e8e3d8] pb-7">
        <p class="text-xs font-semibold uppercase tracking-[0.22em] text-[#b08b52]">
          Discover Your Stay
        </p>

        <h1 class="mt-2 text-3xl font-bold text-[#172b43] sm:text-4xl lg:text-5xl">
          {{ room.name }}
        </h1>

        <p class="mt-3 max-w-2xl text-sm leading-6 text-gray-500 sm:text-base">
          {{ room.description }}
        </p>
      </div>

      <!-- Main content -->
      <div class="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">

        <!-- Left content -->
        <div class="min-w-0 space-y-6 lg:col-span-8">

          <RoomGallery
            :images="room.images"
            :room-name="room.name"
          />

          <RoomOverview
            :room-name="room.name"
            :description="room.description"
            :max-guests="room.maxGuests"
            :bed-type="room.bedType"
            :room-size="room.roomSize"
            :view="room.view"
          />

          <RoomFacilities
            :facilities="room.facilities"
          />

          <RoomPolicies />

        </div>

        <!-- Right booking card -->
        <aside class="min-w-0 lg:col-span-4">
          <BookingCard
            :price="room.price"
            :currency="room.currency"
            :available="room.available"
            :max-guests="room.maxGuests"
            @book="handleBooking"
          />
        </aside>

      </div>
    </div>

  </main>
</template>
