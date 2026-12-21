<script setup lang="ts">
import HeroSection from '~/components/home/heroSection.vue'
import FeaturedRooms from '~/components/home/featuredRooms.vue'
import FacilitiesSection from '~/components/home/facilitiesSection.vue'
import RoomSearchPreview from '~/components/home/roomSearchPreview.vue'
import HotelIntroduction from '~/components/home/hotelIntroduction.vue'
import ContactSection from '~/components/home/contactSection.vue'
definePageMeta({
  layout: 'default',
  fullBleed : true,
  public: true
})

useHead({
  title: 'Home | StayZen Hotel'
})
</script>

<template>
  <div class="w-full bg-[#f5f3ee]">

    <!-- Hero Section -->
    <HeroSection>
    <template #room-search>
      <RoomSearchPreview />
    </template>
   </HeroSection>

    <!-- Featured Rooms -->
    <FeaturedRooms />

    <!-- Facilities & Amenities -->
    <FacilitiesSection />
    <!-- Hotel Introduction -->
    <HotelIntroduction />
    <!-- Contact Section -->
    <ContactSection />
    

  </div>
</template>