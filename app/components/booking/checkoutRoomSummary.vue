
<script setup lang="ts">
import type { BookingRoomInfo } from '~/types/booking'

defineProps<{
  room: BookingRoomInfo
  checkInDate: string
  checkOutDate: string
  adults: number
  children: number
  roomsCount: number
  nights: number
}>()
</script>

<template>
  <section
    class="rounded-2xl border border-[#E2E6EC]
           bg-white p-5 shadow-sm sm:p-6"
  >
    <!-- Section Heading -->
    <div class="mb-5 flex items-center gap-3">
      <Icon
        name="lucide:bed-double"
        class="h-6 w-6 text-[#2B3543]"
        aria-hidden="true"
      />

      <h2 class="font-serif text-xl font-bold text-[#2B3543]">
        Your Selected Room
      </h2>
    </div>

    <!-- Selected Room Information -->
    <div class="flex flex-col gap-5 sm:flex-row">

      <!-- Room Image -->
      <img
        v-if="room.image"
        :src="room.image"
        :alt="room.roomName"
        class="h-44 w-full rounded-xl object-cover
               sm:w-52"
      />

      <!-- Image Placeholder -->
      <div
        v-else
        class="flex h-44 w-full items-center
               justify-center rounded-xl
               bg-gray-100 sm:w-52"
      >
        <Icon
          name="lucide:image"
          class="h-10 w-10 text-gray-400"
          aria-hidden="true"
        />
      </div>

      <!-- Room Details -->
      <div class="flex-1">
        <h3 class="font-serif text-xl font-semibold text-[#2B3543]">
          {{ room.roomName }}
        </h3>

        <div class="mt-3 space-y-2 text-sm text-gray-600">

          <div
            v-if="room.bedConfiguration"
            class="flex items-center gap-2"
          >
            <Icon
              name="lucide:bed-double"
              class="h-4 w-4"
              aria-hidden="true"
            />

            {{ room.bedConfiguration }}
          </div>

          <div
            v-if="room.maxGuests"
            class="flex items-center gap-2"
          >
            <Icon
              name="lucide:users"
              class="h-4 w-4"
              aria-hidden="true"
            />

            Up to {{ room.maxGuests }} guests per room
          </div>

          <!-- Amenities -->
          <div
            v-if="room.amenities?.length"
            class="flex flex-wrap gap-2 pt-2"
          >
            <span
              v-for="amenity in room.amenities"
              :key="amenity"
              class="rounded-full bg-[#F8F7F4]
                     px-3 py-1 text-xs text-[#2B3543]"
            >
              {{ amenity }}
            </span>
          </div>

        </div>
      </div>
    </div>

    <!-- Reservation Details -->
    <div
      class="mt-6 grid grid-cols-2 gap-5
             border-t border-[#E2E6EC] pt-5
             lg:grid-cols-3"
    >
      <!-- Check-in -->
      <div>
        <p class="text-xs uppercase text-gray-500">
          Check-in
        </p>

        <p class="mt-1 text-sm font-semibold text-[#2B3543]">
          {{ checkInDate }}
        </p>
      </div>

      <!-- Check-out -->
      <div>
        <p class="text-xs uppercase text-gray-500">
          Check-out
        </p>

        <p class="mt-1 text-sm font-semibold text-[#2B3543]">
          {{ checkOutDate }}
        </p>
      </div>

      <!-- Number of Nights -->
      <div>
        <p class="text-xs uppercase text-gray-500">
          Duration
        </p>

        <p class="mt-1 text-sm font-semibold text-[#2B3543]">
          {{ nights }} {{ nights === 1 ? 'Night' : 'Nights' }}
        </p>
      </div>

      <!-- Adults -->
      <div>
        <p class="text-xs uppercase text-gray-500">
          Adults
        </p>

        <p class="mt-1 text-sm font-semibold text-[#2B3543]">
          {{ adults }}
        </p>
      </div>

      <!-- Children -->
      <div>
        <p class="text-xs uppercase text-gray-500">
          Children
        </p>

        <p class="mt-1 text-sm font-semibold text-[#2B3543]">
          {{ children }}
        </p>
      </div>

      <!-- Number of Rooms -->
      <div>
        <p class="text-xs uppercase text-gray-500">
          Rooms
        </p>

        <p class="mt-1 text-sm font-semibold text-[#2B3543]">
          {{ roomsCount }}
        </p>
      </div>

    </div>
  </section>
</template>
