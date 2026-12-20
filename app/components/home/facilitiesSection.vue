<script setup lang="ts">
// Temporary Mock Data
const facilities = [
  {
    id: 1,
    icon: 'lucide:wifi',
    name: 'High-Speed Wi-Fi',
    description:
      'Complimentary fiber connectivity throughout every suite and lounge.'
  },
  {
    id: 2,
    icon: 'lucide:utensils',
    name: 'Hotel Restaurant',
    description:
      'Seasonal breakfast, afternoon tea, and exceptional evening dining.'
  },
  {
    id: 3,
    icon: 'lucide:waves',
    name: 'Heated Courtyard Pool',
    description:
      'Relax in our beautiful outdoor swimming pool surrounded by quiet cabanas.'
  },
  {
    id: 4,
    icon: 'lucide:car',
    name: 'Valet & Private Parking',
    description:
      'Convenient and secure parking facilities for all hotel guests.'
  },
  {
    id: 5,
    icon: 'lucide:dumbbell',
    name: 'Fitness Studio',
    description:
      'Modern cardio equipment, free weights, and private workout spaces.'
  },
  {
    id: 6,
    icon: 'lucide:concierge-bell',
    name: '24/7 Front Desk & Service',
    description:
      'Dedicated reception, guest assistance, and in-room services.'
  }
]
</script>

<template>
  <section
    class="bg-white py-14"
    aria-labelledby="facilities-heading"
  >
    <div class="mx-auto max-w-7xl px-6 lg:px-10">

      <!-- Section Header -->
      <div class="mb-8">

        <p
          class="mb-2 text-xs uppercase
                 tracking-widest text-gray-500"
        >
          Amenities
        </p>

        <h2
          id="facilities-heading"
          class="font-serif text-3xl
                 font-semibold text-[#233548]"
        >
          Thoughtful Hotel Facilities
        </h2>

      </div>

      <!-- Facilities Grid -->
      <div
        class="grid grid-cols-1 gap-5
               md:grid-cols-2 lg:grid-cols-3"
      >

        <!-- Facility Card -->
        <article
          v-for="facility in facilities"
          :key="facility.id"
          class="flex items-start gap-4
                 rounded-xl border border-gray-200
                 bg-[#f5f3ee] p-5"
        >

          <!-- Facility Icon -->
          <div
            class="flex h-11 w-11 shrink-0
                   items-center justify-center
                   rounded-lg bg-[#fcebd3]
                   text-[#927345]"
          >
            <Icon
              :name="facility.icon"
              size="22"
              aria-hidden="true"
            />
          </div>

          <!-- Facility Information -->
          <div>

            <h3
              class="text-sm font-semibold
                     text-[#233548]"
            >
              {{ facility.name }}
            </h3>

            <p
              class="mt-2 text-sm leading-relaxed
                     text-gray-600"
            >
              {{ facility.description }}
            </p>

          </div>

        </article>

      </div>

    </div>
  </section>
</template>
<FacilitiesSection />

<!-- Add new component here -->
<HotelIntroduction />