<script setup lang="ts">
definePageMeta({
  layout: 'frontdesk',
  roles: ['FRONT_DESK'],
})

const title = 'Create Walk-In Reservation'
</script>

<template>
  <section class="page-shell">
    <header class="page-heading">
      <p class="eyebrow">Front desk</p>
      <h1>{{ title }}</h1>
    </header>

    <FrontdeskReservationWizard />
  </section>
</template>
