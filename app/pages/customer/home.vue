<script setup lang="ts">
definePageMeta({ layout: 'customer' })

const features = [
  { title: 'Find your room', text: 'Browse comfortable rooms and plan your stay.' },
  { title: 'Manage bookings', text: 'Keep reservation details and requests together.' },
  { title: 'A smoother stay', text: 'Give every team a clear place to manage daily work.' },
]
</script>

<template>
  <main>
    <section class="hero">
      <p class="eyebrow">Welcome to Grand Harbor</p>
      <div>
        <Icon name="lucide:home" class="text-blue-500" />
        
      </div>
      <h1>A better stay<br /><span>starts here.</span></h1>
      <p class="hero-copy">Thoughtful rooms, simple reservations, and a warm welcome from arrival to checkout.</p>
      <NuxtLink class="button button-primary" to="/customer/room-list">Explore rooms <span aria-hidden="true">→</span></NuxtLink>
      <div class="hero-note"><span class="hero-dot"></span> Your next getaway is closer than you think</div>
    </section>
    <section class="feature-grid" aria-label="Hotel services">
      <article v-for="(feature, index) in features" :key="feature.title" class="feature-card">
        <span class="feature-number">0{{ index + 1 }}</span>
        <h2>{{ feature.title }}</h2><p>{{ feature.text }}</p>
      </article>
    </section>
  </main>
</template>
