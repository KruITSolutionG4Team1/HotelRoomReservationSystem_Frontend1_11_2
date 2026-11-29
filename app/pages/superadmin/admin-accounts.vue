<script setup lang="ts">
definePageMeta({ layout: 'superadmin' })

const title = 'Admin Accounts'
</script>

<template>
  <section class="page-shell">
    <header class="page-heading">
      <p class="eyebrow">System</p>
      <h1>{{ title }}</h1>
      <p class="muted">This workspace is ready for the admin accounts workflow.</p>
    </header>
    <div class="content-panel">
      <CommonEmptyState title="Nothing to show yet" description="Connect this page to hotel data and actions to get started." />
    </div>
  </section>
</template>
