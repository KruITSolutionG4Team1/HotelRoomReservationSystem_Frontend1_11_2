<script setup lang="ts">
definePageMeta({ layout: 'customer' })

const title = 'Booking Details'
</script>

<template>
  <section class="page-shell">
    <header class="page-heading">
      <p class="eyebrow">customer</p>
      <h1>{{ title }}</h1>
      <p class="muted">This workspace is ready for the booking details workflow.</p>
    </header>
    <div class="content-panel">
      <CommonEmptyState title="Nothing to show yet" description="Connect this page to hotel data and actions to get started." />
    </div>
  </section>
</template>
