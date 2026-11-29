<script setup lang="ts">
definePageMeta({ layout: 'housekeeping' })

const title = 'Dashboard'
</script>

<template>
  <section class="page-shell">
    <header class="page-heading">
      <p class="eyebrow">housekeeping</p>
      <h1>{{ title }}</h1>
      <p class="muted">This workspace is ready for the dashboard workflow.</p>
    </header>
    <div class="content-panel">
      <CommonEmptyState title="Nothing to show yet" description="Connect this page to hotel data and actions to get started." />
    </div>
  </section>
</template>
