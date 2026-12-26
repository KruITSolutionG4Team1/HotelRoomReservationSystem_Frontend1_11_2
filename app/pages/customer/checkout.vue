<script setup lang="ts">
definePageMeta({
  layout: 'default',
})

useHead({
  title: 'Checkout | StayZen Hotel',
})
</script>

<template>
  <section class="page-shell">
    <header class="page-heading">
      <p class="eyebrow">customer</p>
      <h1>Checkout</h1>
      <p class="muted">Complete your reservation and payment.</p>
    </header>
    <div class="content-panel">
      <CommonEmptyState
        title="Checkout is not available yet"
        description="The checkout workflow is being finalized. Please try again later."
      />
    </div>
  </section>
</template>
