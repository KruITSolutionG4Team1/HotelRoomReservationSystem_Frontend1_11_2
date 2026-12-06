<script setup lang="ts">
definePageMeta({ layout: 'auth' })

const title = 'Forgot Password'
</script>

<templateq>
  <section class="page-shell">
    <header class="page-heading">
      <p class="eyebrow">auth</p>
      <h1>{{ title }}</h1>
      <p class="muted">This workspace is ready for the forgot password workflow.</p>
    </header>
    <div class="content-panel">
      <CommonEmptyState title="Nothing to show yet" description="Connect this page to hotel data and actions to get started." />
    </div>
  </section>
</templateq>
