
<script setup lang="ts">
definePageMeta({
  layout: 'customer',
  public: true,
})

const route = useRoute()

const roomId = computed(() => String(route.query.roomId || ''))
const checkIn = computed(() => String(route.query.checkIn || ''))
const checkOut = computed(() => String(route.query.checkOut || ''))
const guests = computed(() => String(route.query.guests || '1'))
</script>

<template>
  <main class="min-h-screen bg-[#f5f4ec] px-5 py-16">
    <div class="mx-auto max-w-2xl rounded-2xl bg-white p-8 shadow-sm">
      <h1 class="text-3xl font-bold text-[#172b43]">
        Checkout
      </h1>

      <p class="mt-3 text-gray-500">
        This is a checkout placeholder page.
      </p>

      <div class="mt-6 space-y-3 text-sm text-gray-700">
        <p>Room ID: {{ roomId }}</p>
        <p>Check-in: {{ checkIn }}</p>
        <p>Check-out: {{ checkOut }}</p>
        <p>Guests: {{ guests }}</p>
      </div>

      <p class="mt-6 text-sm text-gray-400">
        Booking and payment functionality will be handled separately.
      </p>

      <NuxtLink
        to="/customer/rooms"
        class="mt-6 inline-block rounded-xl bg-[#172b43] px-6 py-3 text-white"
      >
        Back to Rooms
      </NuxtLink>
    </div>
  </main> 
</template>
