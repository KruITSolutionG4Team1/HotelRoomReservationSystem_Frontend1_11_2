<script setup lang="ts">
definePageMeta({
  layout: 'frontdesk',
  roles: ['FRONT_DESK'],
})

const title = 'Create Walk-In Reservation'
</script>

<template>
  <section class="page-shell">

    <FrontdeskReservationWizard />
  </section>
</template>