<script setup lang="ts">
// Temporary Mock Data for UI preview only
const quickOptions = [
  'This Weekend',
  'Next Week',
  '3-Night Escape'
]

const searchPreview = {
  selectedOption: 'This Weekend',
  checkIn: '12/18/2026',
  checkOut: '12/21/2026',
  guests: 2,
  nights: 3
}
</script>

<template>
  <div class="w-full text-[#233548]">

    <!-- Quick Select Section -->
    <div
      class="flex flex-wrap items-center
             justify-between gap-4 border-b
             border-gray-500 pb-4"
    >
      <div class="flex flex-wrap items-center gap-2">

        <span
          class="mr-2 text-xs uppercase
                 tracking-wider text-gray-500"
        >
          Quick Select:
        </span>

        <!-- Quick Select Buttons -->
        <button
          v-for="option in quickOptions"
          :key="option"
          type="button"
          disabled
          :class="[
            'rounded-full border px-4 py-1.5 text-xs',
            searchPreview.selectedOption === option
              ? 'border-[#233548] bg-[#233548] text-white'
              : 'border-gray-200 bg-[#f5f3ee] text-[#233548]'
          ]"
        >
          {{ option }}
        </button>

      </div>

      <!-- Number of Nights -->
      <div
        class="inline-flex items-center gap-2
               rounded-full bg-[#fcebd3]
               px-3 py-1.5 text-xs"
      >
        <Icon name="lucide:moon" size="14" />

        {{ searchPreview.nights }} nights
      </div>
    </div>

    <!-- Search Fields -->
    <div
      class="mt-5 grid grid-cols-1 items-end
             gap-4 sm:grid-cols-2 lg:grid-cols-4"
    >

      <!-- Check-in Date -->
      <div>
        <label
          for="preview-check-in"
          class="mb-2 block text-xs uppercase
                 tracking-wider text-gray-500"
        >
          Check-in Date
        </label>

        <div class="relative">
          <Icon
            name="lucide:calendar-days"
            size="18"
            class="absolute left-3 top-1/2
                   -translate-y-1/2 text-gray-500"
          />

          <input
            id="preview-check-in"
            type="text"
            :value="searchPreview.checkIn"
            readonly
            class="h-12 w-full rounded-lg
                   border border-gray-200 bg-white
                   pl-10 pr-3 text-sm outline-none"
          />
        </div>
      </div>

      <!-- Check-out Date -->
      <div>
        <label
          for="preview-check-out"
          class="mb-2 block text-xs uppercase
                 tracking-wider text-gray-500"
        >
          Check-out Date
        </label>

        <div class="relative">
          <Icon
            name="lucide:calendar-days"
            size="18"
            class="absolute left-3 top-1/2
                   -translate-y-1/2 text-gray-500"
          />

          <input
            id="preview-check-out"
            type="text"
            :value="searchPreview.checkOut"
            readonly
            class="h-12 w-full rounded-lg
                   border border-gray-200 bg-white
                   pl-10 pr-3 text-sm outline-none"
          />
        </div>
      </div>

      <!-- Guests -->
      <div>
        <p
          class="mb-2 text-xs uppercase
                 tracking-wider text-gray-500"
        >
          Guests
        </p>

        <div
          class="flex h-12 items-center justify-between
                 rounded-lg border border-gray-200 px-3"
        >

          <div class="flex items-center gap-2">
            <Icon
              name="lucide:users"
              size="18"
              class="text-gray-500"
            />

            <span class="text-sm">
              {{ searchPreview.guests }} Guests
            </span>
          </div>

          <!-- Guest Controls -->
          <div class="flex items-center gap-2">

            <button
              type="button"
              disabled
              aria-label="Decrease guests"
              class="flex h-7 w-7 items-center
                     justify-center rounded-md
                     border border-gray-200 bg-[#f5f3ee]"
            >
              <Icon name="lucide:minus" size="16" />
            </button>

            <button
              type="button"
              disabled
              aria-label="Increase guests"
              class="flex h-7 w-7 items-center
                     justify-center rounded-md
                     border border-gray-200 bg-[#f5f3ee]"
            >
              <Icon name="lucide:plus" size="16" />
            </button>

          </div>
        </div>
      </div>

      <!-- Search Button -->
      <NuxtLink
        to="/customer/room-list"
        class="flex h-12 items-center justify-center
               gap-2 rounded-lg bg-[#233548]
               px-4 text-sm font-medium text-white
               transition-colors hover:bg-[#354c63]"
      >
        <Icon name="lucide:search" size="18" />

        Search Available Rooms
      </NuxtLink>

    </div>
  </div>
</template>