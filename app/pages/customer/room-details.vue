<script setup lang="ts">
import RoomGallery from '~/components/customer/room-details/RoomGallery.vue'
definePageMeta({ layout: 'customer', public: true })


const title = 'Room Details'
</script>

<template>
  <section class="page-shell">
    <header class="page-heading">
      <p class="eyebrow">customer</p>
      <h1>{{ title }}</h1>
      <p class="muted">This workspace is ready for the room details workflow.</p>
    </header>
    <div class="content-panel">
      <CommonEmptyState title="Nothing to show yet" description="Connect this page to hotel data and actions to get started." />
      <RoomGallery />
    </div>
      
  </section>
</template>
