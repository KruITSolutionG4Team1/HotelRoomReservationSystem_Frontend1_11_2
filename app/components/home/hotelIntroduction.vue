<script setup lang="ts">
// Temporary hotel mock data
const hotel = {
  name: 'StayZen HOTEL',

  title: 'Restrained Luxury Designed Around Quiet Comfort',

  description:
    'With 64 thoughtfully appointed rooms and suites, StayZen HOTEL offers the intimacy of a private residence with the reliability of a modern hospitality house.',

  image: '/images/hotel-introduction.jpg',

  checkIn: '3:00 PM',

  checkOut: '12:00 PM',

  policy:
    'Guests enjoy flexible modification policies and direct online pre-check-in before arrival.'
}

// Temporary hotel highlights
const highlights = [
  {
    id: 1,
    value: '64',
    label: 'Rooms & Suites'
  },
  {
    id: 2,
    value: '4.9/5',
    label: 'Guest Rating'
  },
  {
    id: 3,
    value: '24/7',
    label: 'Reception Care'
  }
]
</script>

<template>
  <section
    class="bg-[#f5f3ee] py-14"
    aria-labelledby="hotel-introduction-heading"
  >
    <div
      class="mx-auto grid max-w-7xl grid-cols-1
             items-center gap-8 px-6
             lg:grid-cols-2 lg:gap-12 lg:px-10"
    >

      <!-- Hotel Image -->
      <div>
        <img
          :src="hotel.image"
          :alt="hotel.name"
          loading="lazy"
          class="h-[300px] w-full rounded-xl
                 bg-gray-200 object-cover
                 sm:h-[380px] lg:h-[420px]"
        />
      </div>

      <!-- Hotel Information -->
      <div>

        <!-- Section Label -->
        <p
          class="mb-4 text-xs uppercase
                 tracking-widest text-gray-500"
        >
          About {{ hotel.name }}
        </p>

        <!-- Section Heading -->
        <h2
          id="hotel-introduction-heading"
          class="font-serif text-3xl font-semibold
                 leading-tight text-[#233548]
                 lg:text-4xl"
        >
          {{ hotel.title }}
        </h2>

        <!-- Hotel Description -->
        <p
          class="mt-5 text-sm leading-relaxed
                 text-gray-600 sm:text-base"
        >
          {{ hotel.description }}
        </p>

        <!-- Check-in and Check-out -->
        <p
          class="mt-4 text-sm leading-relaxed
                 text-gray-500"
        >
          Check-in begins at {{ hotel.checkIn }}
          and check-out is at {{ hotel.checkOut }}.

          {{ hotel.policy }}
        </p>

        <!-- Hotel Highlights -->
        <div
          class="mt-6 grid grid-cols-3 gap-4
                 border-t border-gray-200 pt-6"
        >

          <div
            v-for="highlight in highlights"
            :key="highlight.id"
          >

            <!-- Highlight Value -->
            <p
              class="font-serif text-2xl
                     font-semibold text-[#233548]"
            >
              {{ highlight.value }}
            </p>

            <!-- Highlight Label -->
            <p class="mt-1 text-xs text-gray-500">
              {{ highlight.label }}
            </p>

          </div>

        </div>

      </div>

    </div>
  </section>
</template>