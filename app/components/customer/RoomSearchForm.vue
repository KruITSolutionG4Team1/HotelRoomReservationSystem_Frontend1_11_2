
<template>
  <section class="min-h-screen bg-[#F7F5F0] px-4 py-10 sm:px-6 lg:px-10">
    <div class="mx-auto max-w-5xl">

      <!-- Page Heading -->
      <div class="mb-8">
        <p class="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#A58D68]">
          Modern Luxury Hotel
        </p>

        <h1 class="text-3xl font-bold tracking-tight text-[#26364A] sm:text-4xl">
          Find Your Perfect Stay
        </h1>

        <p class="mt-3 max-w-2xl text-sm leading-6 text-gray-500 sm:text-base">
          Search available rooms and discover a comfortable experience
          designed around your stay.
        </p>
      </div>

      <!-- Search Card -->
      <div class="overflow-hidden rounded-2xl border border-[#E8E3D9] bg-white shadow-sm">

        <!-- Card Header -->
        <div class="border-b border-[#EAE7E0] bg-[#26364A] px-6 py-5 sm:px-8">
          <div class="flex items-center gap-3">
            <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-[#D6C2A3]">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                stroke-width="1.7"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M3 7h18M5 7V5a2 2 0 012-2h10a2 2 0 012 2v2M5 7v12h14V7M9 11h6m-6 4h6"
                />
              </svg>
            </div>

            <div>
              <h2 class="text-lg font-semibold text-white">
                Room Availability Search
              </h2>
              <p class="text-sm text-gray-300">
                Select your dates and number of guests
              </p>
            </div>
          </div>
        </div>

        <!-- Search Form -->
        <form
          class="space-y-7 p-6 sm:p-8"
          @submit.prevent="handleSearch"
        >

          <!-- Date Selection -->
          <div>
            <h3 class="mb-4 text-sm font-bold uppercase tracking-wider text-[#26364A]">
              Stay Information
            </h3>

            <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">

              <!-- Check In -->
              <div>
                <label
                  for="checkIn"
                  class="mb-2 block text-sm font-semibold text-[#34495E]"
                >
                  Check-in Date
                </label>

                <input
                  id="checkIn"
                  v-model="criteria.checkIn"
                  type="date"
                  :min="today"
                  required
                  class="w-full rounded-xl border border-[#DDD8CF] bg-[#F7F5F0] px-4 py-3 text-sm text-[#26364A] outline-none transition focus:border-[#26364A] focus:ring-2 focus:ring-[#26364A]/10"
                />

                <p
                  v-if="fieldErrors.checkIn"
                  class="mt-2 text-xs text-red-600"
                >
                  {{ fieldErrors.checkIn }}
                </p>
              </div>

              <!-- Check Out -->
              <div>
                <label
                  for="checkOut"
                  class="mb-2 block text-sm font-semibold text-[#34495E]"
                >
                  Check-out Date
                </label>

                <input
                  id="checkOut"
                  v-model="criteria.checkOut"
                  type="date"
                  :min="minimumCheckout"
                  required
                  class="w-full rounded-xl border border-[#DDD8CF] bg-[#F7F5F0] px-4 py-3 text-sm text-[#26364A] outline-none transition focus:border-[#26364A] focus:ring-2 focus:ring-[#26364A]/10"
                />

                <p
                  v-if="fieldErrors.checkOut"
                  class="mt-2 text-xs text-red-600"
                >
                  {{ fieldErrors.checkOut }}
                </p>
              </div>
            </div>
          </div>

          <!-- Divider -->
          <div class="border-t border-[#EAE7E0]"></div>

          <!-- Guest Information -->
          <div>
            <h3 class="mb-4 text-sm font-bold uppercase tracking-wider text-[#26364A]">
              Guests & Rooms
            </h3>

            <div class="grid grid-cols-1 gap-5 sm:grid-cols-3">

              <!-- Adults -->
              <div>
                <label
                  for="adults"
                  class="mb-2 block text-sm font-semibold text-[#34495E]"
                >
                  Adults
                </label>

                <input
                  id="adults"
                  v-model.number="criteria.adults"
                  type="number"
                  min="1"
                  max="20"
                  required
                  class="w-full rounded-xl border border-[#DDD8CF] bg-[#F7F5F0] px-4 py-3 text-sm text-[#26364A] outline-none transition focus:border-[#26364A] focus:ring-2 focus:ring-[#26364A]/10"
                />

                <p
                  v-if="fieldErrors.adults"
                  class="mt-2 text-xs text-red-600"
                >
                  {{ fieldErrors.adults }}
                </p>
              </div>

              <!-- Children -->
              <div>
                <label
                  for="children"
                  class="mb-2 block text-sm font-semibold text-[#34495E]"
                >
                  Children
                </label>

                <input
                  id="children"
                  v-model.number="criteria.children"
                  type="number"
                  min="0"
                  max="20"
                  required
                  class="w-full rounded-xl border border-[#DDD8CF] bg-[#F7F5F0] px-4 py-3 text-sm text-[#26364A] outline-none transition focus:border-[#26364A] focus:ring-2 focus:ring-[#26364A]/10"
                />

                <p
                  v-if="fieldErrors.children"
                  class="mt-2 text-xs text-red-600"
                >
                  {{ fieldErrors.children }}
                </p>
              </div>

              <!-- Rooms -->
              <div>
                <label
                  for="rooms"
                  class="mb-2 block text-sm font-semibold text-[#34495E]"
                >
                  Rooms
                </label>

                <input
                  id="rooms"
                  v-model.number="criteria.rooms"
                  type="number"
                  min="1"
                  max="10"
                  required
                  class="w-full rounded-xl border border-[#DDD8CF] bg-[#F7F5F0] px-4 py-3 text-sm text-[#26364A] outline-none transition focus:border-[#26364A] focus:ring-2 focus:ring-[#26364A]/10"
                />

                <p
                  v-if="fieldErrors.rooms"
                  class="mt-2 text-xs text-red-600"
                >
                  {{ fieldErrors.rooms }}
                </p>
              </div>
            </div>
          </div>

          <!-- API Error -->
          <div
            v-if="error"
            class="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            role="alert"
          >
            <span class="font-bold">!</span>
            <p>{{ error }}</p>
          </div>

          <!-- Search Button -->
          <div class="border-t border-[#EAE7E0] pt-6">
            <button
              type="submit"
              :disabled="loading"
              class="flex w-full items-center justify-center gap-3 rounded-xl bg-[#26364A] px-6 py-4 text-sm font-semibold tracking-wide text-white shadow-md transition duration-200 hover:bg-[#34495E] hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-[#D6C2A3] focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-gray-400 sm:w-auto sm:min-w-[220px]"
            >
              <svg
                v-if="!loading"
                xmlns="http://www.w3.org/2000/svg"
                class="h-5 w-5 text-[#D6C2A3]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                stroke-width="2"
              >
                <circle cx="11" cy="11" r="7" />
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M20 20l-4-4"
                />
              </svg>

              <svg
                v-else
                class="h-5 w-5 animate-spin"
                viewBox="0 0 24 24"
                fill="none"
              >
                <circle
                  class="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  stroke-width="4"
                />
                <path
                  class="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                />
              </svg>

              {{ loading ? 'Searching Rooms...' : 'Search Available Rooms' }}
            </button>

            <p class="mt-3 text-xs text-gray-400">
              Availability and room prices are subject to confirmation by the hotel.
            </p>
          </div>

        </form>
      </div>

      <!-- Bottom Information -->
      <div class="mt-6 flex flex-wrap items-center justify-center gap-6 text-xs text-gray-500">
        <span class="flex items-center gap-2">
          <span class="h-2 w-2 rounded-full bg-[#2F7D5B]"></span>
          Secure Search
        </span>

        <span class="flex items-center gap-2">
          <span class="h-2 w-2 rounded-full bg-[#D6C2A3]"></span>
          Luxury Experience
        </span>

        <span class="flex items-center gap-2">
          <span class="h-2 w-2 rounded-full bg-[#26364A]"></span>
          Easy Reservation
        </span>
      </div>

    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

import { useRoomSearch } from '~/composables/useRoomSearch';
import { validateRoomSearch } from '~/utils/searchValidation';
import type { searchErrors } from '~/utils/searchValidation';

const {
  criteria,
  loading,
  error,
  searchRooms,
} = useRoomSearch();

const fieldErrors = ref<searchErrors>({});

// Get today's local date in YYYY-MM-DD format.
const today = computed(() => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
});

// Checkout must be at least one day after check-in.
const minimumCheckout = computed(() => {
  if (!criteria.value.checkIn) {
    return today.value;
  }

  const date = new Date(
    `${criteria.value.checkIn}T00:00:00`
  );

  date.setDate(date.getDate() + 1);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
});

async function handleSearch() {
  fieldErrors.value = {};

  const validationErrors = validateRoomSearch(criteria.value);

  if (Object.keys(validationErrors).length > 0) {
    fieldErrors.value = validationErrors;
    return;
  }

  await searchRooms();
}
</script>
