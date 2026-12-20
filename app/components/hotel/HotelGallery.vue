<script setup lang="ts">
// Temporary hotel gallery mock data
const gallery = [
  {
    id: 1,
    title: 'Hotel Exterior',
    image: '/images/gallery/hotel-exterior.jpg'
  },
  {
    id: 2,
    title: 'Hotel Lobby',
    image: '/images/gallery/hotel-lobby.jpg'
  },
  {
    id: 3,
    title: 'Swimming Pool',
    image: '/images/gallery/swimming-pool.jpg'
  },
  {
    id: 4,
    title: 'Hotel Restaurant',
    image: '/images/gallery/restaurant.jpg'
  },
  {
    id: 5,
    title: 'Rooms & Suites',
    image: '/images/gallery/hotel-room.jpg'
  },
  {
    id: 6,
    title: 'Fitness Studio',
    image: '/images/gallery/fitness-studio.jpg'
  }
]

// Track images that fail to load
const failedImages = ref<number[]>([])

function handleImageError(id: number) {
  if (!failedImages.value.includes(id)) {
    failedImages.value.push(id)
  }
}
</script>

<template>
  <section
    class="bg-white py-14"
    aria-labelledby="gallery-heading"
  >
    <div class="mx-auto max-w-7xl px-6 lg:px-10">

      <!-- Section Header -->
      <div class="mb-10 text-center">

        <p
          class="mb-3 text-xs uppercase
                 tracking-widest text-gray-500"
        >
          Hotel Gallery
        </p>

        <h2
          id="gallery-heading"
          class="font-serif text-3xl font-semibold
                 text-[#233548] lg:text-4xl"
        >
          Explore Our Hotel
        </h2>

        <p
          class="mx-auto mt-4 max-w-2xl text-sm
                 leading-relaxed text-gray-600"
        >
          Discover the beautiful spaces and experiences
          that await you at StayZen HOTEL.
        </p>

      </div>

      <!-- Gallery Grid -->
      <div
        class="grid grid-cols-1 gap-6
               sm:grid-cols-2 lg:grid-cols-3"
      >

        <!-- Gallery Card -->
        <figure
          v-for="item in gallery"
          :key="item.id"
          class="group overflow-hidden rounded-xl
                 border border-gray-200 bg-[#f5f3ee]"
        >

          <!-- Image Container -->
          <div
            class="relative aspect-[4/3]
                   overflow-hidden bg-gray-200"
          >

            <!-- Hotel Image -->
            <img
              v-if="!failedImages.includes(item.id)"
              :src="item.image"
              :alt="item.title"
              loading="lazy"
              class="h-full w-full object-cover
                     transition-transform duration-500
                     group-hover:scale-105"
              @error="handleImageError(item.id)"
            />

            <!-- Image Placeholder -->
            <div
              v-else
              class="flex h-full w-full flex-col
                     items-center justify-center
                     gap-3 text-gray-400"
            >
              <Icon
                name="lucide:image"
                size="40"
                aria-hidden="true"
              />

              <span class="text-sm">
                Image coming soon
              </span>
            </div>

          </div>

          <!-- Image Caption -->
          <figcaption class="px-5 py-4">

            <h3
              class="text-sm font-semibold
                     text-[#233548]"
            >
              {{ item.title }}
            </h3>

          </figcaption>

        </figure>

      </div>

    </div>
  </section>
</template>