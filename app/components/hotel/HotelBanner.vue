<script setup lang="ts">
// Temporary hotel mock data
const hotel = {
  name: 'StayZen HOTEL',
  title: 'About StayZen HOTEL',
  description:
    'Timeless elegance, exceptional hospitality, and unforgettable experiences.',
  image: '/images/hero.jpg'
}
</script>

<template>
  <section
    class="relative isolate w-full overflow-hidden bg-[#233548]"
    aria-labelledby="hotel-banner-heading"
  >

    <!-- Background Image -->
    <img
      :src="hotel.image"
      alt=""
      fetchpriority="high"
      class="absolute inset-0 -z-20 h-full w-full object-cover"
    />

    <!-- Dark Overlay -->
    <div
      class="absolute inset-0 -z-10 bg-[#233548]/70"
      aria-hidden="true"
    ></div>

    <!-- Content Container -->
    <div class="mx-auto max-w-7xl px-6 lg:px-10">

      <!-- Breadcrumb Navigation -->
      <nav
        class="flex items-center gap-2 pt-6 text-sm text-gray-200"
        aria-label="Breadcrumb"
      >
        <NuxtLink
          to="/customer/home"
          class="transition-colors hover:text-[#d6c3a0]"
        >
          Home
        </NuxtLink>

        <Icon
          name="lucide:chevron-right"
          size="14"
          aria-hidden="true"
        />

        <span
          class="text-[#d6c3a0]"
          aria-current="page"
        >
          About Us
        </span>
      </nav>

      <!-- Banner Content -->
      <div class="py-16 text-center sm:py-20 lg:py-24">

        <!-- Section Label -->
        <p
          class="mb-4 text-xs font-medium uppercase
                 tracking-[0.25em] text-[#d6c3a0]"
        >
          Discover Our Hotel
        </p>

        <!-- Main Heading -->
        <h1
          id="hotel-banner-heading"
          class="font-serif text-4xl font-semibold
                 leading-tight text-white
                 sm:text-5xl lg:text-6xl"
        >
          {{ hotel.title }}
        </h1>

        <!-- Hotel Description -->
        <p
          class="mx-auto mt-5 max-w-2xl
                 text-sm leading-relaxed
                 text-gray-200 sm:text-base"
        >
          {{ hotel.description }}
        </p>

        <!-- Decorative Gold Line -->
        <div
          class="mx-auto mt-6 h-1 w-16
                 rounded-full bg-[#d6c3a0]"
          aria-hidden="true"
        ></div>

      </div>

    </div>
  </section>
</template>