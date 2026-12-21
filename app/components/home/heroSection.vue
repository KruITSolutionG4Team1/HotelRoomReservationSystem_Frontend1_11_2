<script setup lang="ts">
const highlights = [
  'Best Rate Guaranteed',
  'Free Cancellation 48h Prior',
  'Instant Reservation Confirmation'
]
</script>

<template>
  <section
    class="relative isolate w-full overflow-hidden bg-[#233548]"
    aria-labelledby="hero-heading"
  >
    <!-- Background Image -->
    <img
      src="/images/hero.jpg"
      alt=""
      fetchpriority="high"
      class="absolute inset-0 -z-20 h-full w-full object-cover"
    />

    <!-- Dark Overlay -->
    <div
      class="absolute inset-0 -z-10 bg-[#233548]/65"
      aria-hidden="true"
    ></div>

    <!-- Hero Content -->
    <div
      class="mx-auto max-w-7xl px-6 py-16
             sm:px-8 lg:px-12 lg:py-20"
    >

      <!-- Hotel Label -->
      <div
        class="mb-5 inline-flex items-center gap-2
               rounded-full bg-[#d6c3a0]
               px-3 py-1.5 text-xs font-medium
               text-[#233548]"
      >
        <Icon
          name="lucide:sparkles"
          size="14"
          aria-hidden="true"
        />

        Single-Property Luxury Sanctuary
      </div>

      <!-- Main Heading -->
      <h1
        id="hero-heading"
        class="font-[Georgia,serif] text-4xl
               font-semibold leading-tight text-white
               sm:text-5xl lg:text-6xl"
      >
        Your Stay, Your Comfort.
      </h1>

      <!-- Hotel Description -->
      <p
        class="mt-4 max-w-2xl text-sm
               leading-relaxed text-gray-200
               sm:text-base"
      >
        Experience timeless elegance, exceptional
        hospitality and quiet comfort at StayZen HOTEL.
        Discover a memorable stay designed around you.
      </p>

      <!-- Shared Room Search Area -->
      <div
        class="mt-8 rounded-xl border border-gray-200
               bg-white p-5 shadow-lg sm:p-6"
      >
        <slot name="room-search">

          <!-- Temporary fallback -->
          <div
            class="flex flex-col gap-4
                   sm:flex-row sm:items-center
                   sm:justify-between"
          >
            <div>
              <h2 class="text-lg font-semibold text-[#233548]">
                Find Your Perfect Stay
              </h2>

              <p class="mt-1 text-sm text-gray-500">
                Discover our rooms and suites.
              </p>
            </div>

            <NuxtLink
              to="/customer/room-list"
              class="inline-flex items-center justify-center
                     gap-2 rounded-md bg-[#233548]
                     px-6 py-3 text-sm font-medium
                     text-white transition-colors
                     hover:bg-[#354c63]
                     focus-visible:outline-2
                     focus-visible:outline-offset-2
                     focus-visible:outline-[#233548]"
            >
              <Icon
                name="lucide:search"
                size="16"
                aria-hidden="true"
              />

              Explore Rooms
            </NuxtLink>
          </div>

        </slot>
      </div>

      <!-- Hotel Highlights -->
      <ul
        class="mt-5 flex flex-wrap items-center
               gap-x-6 gap-y-3 text-xs text-gray-200
               sm:text-sm"
      >
        <li
          v-for="highlight in highlights"
          :key="highlight"
          class="flex items-center gap-2"
        >
          <Icon
            name="lucide:check"
            size="16"
            class="shrink-0 text-[#d6c3a0]"
            aria-hidden="true"
          />

          {{ highlight }}
        </li>
      </ul>

    </div>
  </section>
</template>