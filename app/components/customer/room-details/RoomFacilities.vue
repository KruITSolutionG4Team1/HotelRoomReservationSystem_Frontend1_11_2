
<script setup lang="ts">
interface Facility {
  name: string
  icon?: string
}

withDefaults(
  defineProps<{
    facilities?: Facility[]
  }>(),
  {
    facilities: () => [
      { name: 'High-Speed Wi-Fi', icon: 'lucide:wifi' },
      { name: 'Air Conditioning', icon: 'lucide:wind' },
      { name: 'Smart TV', icon: 'lucide:tv' },
      { name: 'Mini Bar', icon: 'lucide:glass-water' },
      { name: 'Room Service', icon: 'lucide:bell-ring' },
      { name: 'In-Room Safe', icon: 'lucide:lock-keyhole' },
      { name: 'Coffee & Tea', icon: 'lucide:coffee' },
      { name: 'Hair Dryer', icon: 'lucide:wind' },
    ],
  },
)
</script>

<template>
  <section class="rounded-2xl bg-white p-6 shadow-sm">
    <!-- Header -->
    <div class="mb-6">
      <p class="text-xs font-semibold uppercase tracking-[0.2em] text-[#b08b52]">
        Comfort & Convenience
      </p>

      <h2 class="mt-2 text-2xl font-semibold text-[#172b43]">
        Room Facilities
      </h2>

      <p class="mt-2 text-sm leading-6 text-gray-500">
        Everything you need for a comfortable and relaxing stay.
      </p>
    </div>
      <p
          v-if="facilities.length === 0"
          class="text-sm text-gray-500"
        >
          No facilities information available for this room.
      </p>
    <!-- Facilities Grid -->
    <div  
    v-else
    class="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
      <div
        v-for="facility in facilities"
        :key="facility.name"
        class="group flex items-center gap-3 rounded-xl
               border border-[#eeeae1] bg-[#faf9f6] p-3
               transition duration-300
               hover:border-[#c5a46d] hover:bg-[#f5f0e7]"
      >
        <div
          class="flex h-10 w-10 shrink-0 items-center justify-center
                 rounded-lg bg-white text-[#b08b52] shadow-sm
                 transition group-hover:bg-[#172b43]
                 group-hover:text-white"
        >
          <Icon
              v-if="facility.icon"
              :name="facility.icon"
              class="h-5 w-5"
            />
            <Icon
              v-else
              name="lucide:check"
              class="h-5 w-5"
            />
        </div>  

        <span class="text-xs font-medium leading-5 text-[#172b43] sm:text-sm">
          {{ facility.name }}
        </span>
      </div>
    </div>

    <!-- Footer -->
    <div class="mt-6 flex items-center gap-2 border-t border-[#eeeae1] pt-4">
      <Icon name="lucide:check-circle" class="h-4 w-4 text-[#b08b52]" />
      <p class="text-xs text-gray-500">
        All listed facilities are subject to room availability.
      </p>
    </div>
  </section>
</template>
