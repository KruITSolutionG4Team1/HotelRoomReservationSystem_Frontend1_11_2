<script setup lang="ts">
const props = defineProps<{
  room: {
    id: number | string
    name: string
    price: number
    image?: string
  }
}>()

const roomDetailsLink = computed(
  () => `/customer/rooms/${props.room.id}`,
)
</script>


<template>
  <div class="overflow-hidden rounded-2xl bg-white shadow-sm">
    <!-- Room Image -->
    <NuxtLink :to="roomDetailsLink">
      <img
        v-if="room.image"
        :src="room.image"
        :alt="room.name"
        class="h-52 w-full object-cover transition duration-300 hover:scale-105"
      />
    </NuxtLink>

    <div class="p-4">
      <h3 class="font-bold text-[#172b43]">
        {{ room.name }}
      </h3>

      <p class="mt-2 text-sm text-gray-500">
        ${{ room.price }} / night
      </p>

      <NuxtLink
        :to="roomDetailsLink"
        class="mt-4 inline-flex items-center rounded-xl bg-[#172b43] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#b08b52]"
      >
        View Details
        <Icon name="lucide:arrow-right" class="ml-2 h-4 w-4" />
      </NuxtLink>
    </div>
  </div>
</template>
