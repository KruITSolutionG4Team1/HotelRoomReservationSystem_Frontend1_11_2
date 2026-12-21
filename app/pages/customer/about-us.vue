<script setup lang="ts">
import HotelBanner from '~/components/hotel/HotelBanner.vue'
import HotelIntroduction from '~/components/home/hotelIntroduction.vue'
import FacilitiesSection from '~/components/home/facilitiesSection.vue'
import HotelPolicies from '~/components/hotel/HotelPolicies.vue'
import HotelGallery from '~/components/hotel/HotelGallery.vue'
import ContactSection from '~/components/home/contactSection.vue'
definePageMeta({
  layout: 'default',
  fullBleed : true,
  public: true
})

useHead({
  title: 'About Us | StayZen Hotel',
  meta: [
    {
      name: 'description',
      content:
        'Discover StayZen Hotel, our facilities, amenities, policies and exceptional hospitality.'
    }
  ]
})
</script>

<template>
  <div class="w-full bg-[#f5f3ee]">

    <!-- 1. Hotel Banner -->
    <HotelBanner />

    <!-- 2. Hotel Introduction -->
    <HotelIntroduction />

    <!-- 3. Facilities & Amenities -->
    <FacilitiesSection />

    <!-- 4. Hotel Policies -->
    <HotelPolicies />
    <!-- 5. Hotel Gallery -->
    <HotelGallery />
   

    <!-- 6. Location & Contact -->
    <ContactSection />

  </div>
</template>