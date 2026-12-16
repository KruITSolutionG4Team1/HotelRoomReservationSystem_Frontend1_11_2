<script setup lang="ts">
import RoomFacilities from '~/components/customer/room-details/RoomFacilities.vue';
import RoomGallery from '~/components/customer/room-details/RoomGallery.vue'
import RoomOverview from '~/components/customer/room-details/RoomOverview.vue'
import RoomPolicies from '~/components/customer/room-details/RoomPolicies.vue';
definePageMeta({ layout: false })

const roomImages = [
  '/images/room1.png',
  '/images/secondRoom.png',
  '/images/room2.png',
  '/images/room3.png',
]
</script>

<template>
  <main class="min-h-screen bg-[#f7f5f0] px-4 py-10 text-slate-900 sm:px-6 lg:px-8">
    <article class="mx-auto max-w-6xl">
      <header class="mb-7">
        <p class="mb-2 text-xs font-semibold uppercase tracking-[0.24em] text-[#9a7847]">
          Room preview
        </p>
        <h1 class="font-display text-3xl font-semibold sm:text-4xl">
          Ocean View Deluxe Room
        </h1>
        <p class="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
          Explore the room, its seating area, and the details that make this stay
          feel comfortable.
        </p>
      </header>

      <div class="rounded-2xl bg-white p-3 shadow-sm ring-1 ring-black/5 sm:p-5">
        <RoomGallery
          :images="roomImages"
          room-name="Ocean View Deluxe Room"
        />
        <div class="mt-8">
          <RoomOverview />
        </div>

        <div class="mt-6">
          <RoomFacilities />
        </div>

        <div class="mt-6">
          <RoomPolicies />
        </div>
      </div>
    </article>
  </main>
</template>
