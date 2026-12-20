
<script setup lang="ts">
import FacilitiesSection from '~/components/home/facilitiesSection.vue'
// Temporary Mock Data
const rooms = [
  {
    id: 1,
    name: 'Deluxe King Suite',
    price: 280,
    bedType: 'King Bed',
    capacity: 2,
    description:
      'Quiet courtyard views, elegant interiors and premium comfort.',
    image: '/images/rooms/deluxe-king.jpg'
  },
  {
    id: 2,
    name: 'Executive Terrace Suite',
    price: 420,
    bedType: 'King Bed',
    capacity: 3,
    description:
      'Spacious interiors with a separate lounge and private terrace.',
    image: '/images/rooms/executive-suite.jpg'
  },
  {
    id: 3,
    name: 'Garden Double Queen',
    price: 340,
    bedType: '2 Queen Beds',
    capacity: 4,
    description:
      'Family-friendly accommodation with beautiful garden views.',
    image: '/images/rooms/garden-double.jpg'
  }
]
</script>

<template>
  <section class="bg-[#f5f3ee] py-14">

    <div class="mx-auto max-w-7xl px-6 lg:px-10">

      <!-- Section Header -->
      <div
        class="mb-8 flex flex-wrap items-end
               justify-between gap-4"
      >
        <div>
          <p
            class="mb-2 text-xs uppercase
                   tracking-widest text-gray-500"
          >
            Accommodations
          </p>

          <h2
            class="font-serif text-3xl
                   font-semibold text-[#233548]"
          >
            Featured Rooms &amp; Suites
          </h2>
        </div>

        <NuxtLink
          to="/customer/room-list"
          class="inline-flex items-center gap-2
                 text-sm font-medium text-[#233548]
                 hover:underline"
        >
          Browse All Rooms

          <Icon
            name="lucide:arrow-right"
            size="16"
            aria-hidden="true"
          />
        </NuxtLink>
      </div>

      <!-- Room Grid -->
      <div
        class="grid grid-cols-1 gap-6
               md:grid-cols-2 lg:grid-cols-3"
      >

        <!-- Room Card -->
        <article
          v-for="room in rooms"
          :key="room.id"
          class="flex flex-col overflow-hidden rounded-xl
                 border border-gray-200 bg-white"
        >

          <!-- Image -->
          <img
            :src="room.image"
            :alt="room.name"
            loading="lazy"
            class="h-60 w-full object-cover"
          />

          <!-- Room Content -->
          <div class="flex-1 p-5">

            <!-- Name and Price -->
            <div
              class="flex flex-wrap items-start
                     justify-between gap-2"
            >
              <h3 class="font-semibold text-[#233548]">
                {{ room.name }}
              </h3>

              <p class="font-semibold text-[#233548]">
                ${{ room.price }}

                <span class="text-xs font-normal text-gray-500">
                  /night
                </span>
              </p>
            </div>

            <!-- Room Information -->
            <div
              class="mt-3 flex flex-wrap items-center
                     gap-4 text-xs text-gray-500"
            >
              <span class="flex items-center gap-1.5">
                <Icon name="lucide:bed-double" size="16" />

                {{ room.bedType }}
              </span>

              <span class="flex items-center gap-1.5">
                <Icon name="lucide:users" size="16" />

                {{ room.capacity }} Guests
              </span>
            </div>

            <!-- Description -->
            <p
              class="mt-4 text-sm leading-relaxed
                     text-gray-600"
            >
              {{ room.description }}
            </p>

          </div>

          <!-- Card Footer -->
          <div
            class="flex justify-end border-t
                   border-gray-200 bg-gray-50 p-4"
          >
            <NuxtLink
              to="/customer/room-list"
              class="rounded-md bg-[#233548] px-4 py-2
                     text-sm text-white hover:bg-[#354c63]"
            >
              Explore Rooms
            </NuxtLink>
          </div>

        </article>

      </div>
    </div>
  </section>
</template>
