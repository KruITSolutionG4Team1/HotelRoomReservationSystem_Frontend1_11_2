
<script setup lang="ts">
withDefaults(
  defineProps<{
    roomName?: string
    description?: string
    maxGuests?: number
    bedType?: string
    roomSize?: string
    view?: string
  }>(),
  {
    roomName: 'Ocean View Deluxe Room',
    description:
      'Experience comfort and elegance in our beautiful deluxe room. Enjoy a relaxing atmosphere, modern interior, and stunning ocean views.',
    maxGuests: 2,
    bedType: '1 King Size Bed',
    roomSize: '45 m²',
    view: 'Ocean View',
  },
)
</script>

<template>
  <section class="space-y-5 rounded-2xl bg-white p-6 shadow-sm">
    <div>
      <p class="text-xs font-semibold uppercase tracking-[0.2em] text-[#b08b52]">
        Room Overview
      </p>

      <h2 class="mt-2 text-2xl font-semibold text-[#172b43]">
        {{ roomName }}
      </h2>

      <p class="mt-3 text-sm leading-7 text-gray-600">
        {{ description }}
      </p>
    </div>

    <div class="grid grid-cols-2 gap-4 sm:grid-cols-4">
      <div class="rounded-xl bg-[#f8f7f2] p-4">
        <span class="text-xs text-gray-500">Guests</span>
        <p class="mt-2 font-semibold text-[#172b43]">
          {{ maxGuests }} Guests
        </p>
      </div>

      <div class="rounded-xl bg-[#f8f7f2] p-4">
        <span class="text-xs text-gray-500">Bed Type</span>
        <p class="mt-2 font-semibold text-[#172b43]">
          {{ bedType }}
        </p>
      </div>

      <div class="rounded-xl bg-[#f8f7f2] p-4">
        <span class="text-xs text-gray-500">Room Size</span>
        <p class="mt-2 font-semibold text-[#172b43]">
          {{ roomSize }}
        </p>
      </div>

      <div class="rounded-xl bg-[#f8f7f2] p-4">
        <span class="text-xs text-gray-500">Room View</span>
        <p class="mt-2 font-semibold text-[#172b43]">
          {{ view }}
        </p>
      </div>
    </div>
  </section>
</template>
