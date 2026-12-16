
<script setup lang="ts">
import RoomCard from '~/components/customer/RoomCard.vue'
import { getRooms } from '~/services/roomService'

definePageMeta({
  layout: 'customer',
  public: true,
})

const rooms = await getRooms()
</script>

<template>
  <main class="min-h-screen bg-[#f5f4ec] px-5 py-10 sm:px-8 lg:px-12">
    <div class="mx-auto max-w-7xl">

      <div class="mb-10">
        <p class="text-sm font-semibold uppercase tracking-widest text-[#b08b52]">
          Discover Your Stay
        </p>

        <h1 class="mt-2 text-3xl font-bold text-[#172b43] sm:text-4xl">
          Explore Our Rooms
        </h1>

        <p class="mt-3 text-gray-500">
          Find the perfect room for your next stay.
        </p>
      </div>

      <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <RoomCard
          v-for="room in rooms"
          :key="room.id"
          :room="{
            id: room.id,
            name: room.name,
            price: room.price ?? 0,
            image: room.images?.[0],
          }"
        />
      </div>

    </div>
  </main>
</template>
