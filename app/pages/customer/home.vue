<script setup lang="ts">
definePageMeta({ layout: 'customer' })

const features = [
  { title: 'Find your room', text: 'Browse comfortable rooms and plan your stay.' },
  { title: 'Manage bookings', text: 'Keep reservation details and requests together.' },
  { title: 'A smoother stay', text: 'Give every team a clear place to manage daily work.' },
]
</script>

<template>
  <main class="mx-auto max-w-7xl px-6 pb-8 sm:px-10">
    <section class="relative overflow-hidden rounded-3xl bg-[#e9eee5] px-7 py-14 sm:px-14 sm:py-20">
      <div class="max-w-2xl">
        <p class="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-[#52655f]">Welcome to Grand Harbor</p>
        <h1 class="font-serif text-5xl font-semibold leading-[1.08] tracking-tight text-[#19362f] sm:text-7xl">A better stay<br /><span class="italic text-[#557461]">starts here.</span></h1>
        <p class="mt-6 max-w-xl text-base leading-7 text-[#52655f] sm:text-lg">Thoughtful rooms, simple reservations, and a warm welcome from arrival to checkout.</p>
        <NuxtLink class="mt-8 inline-flex items-center gap-3 rounded-full bg-[#234d40] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#183a31]" to="/customer/room-list">Explore rooms <span aria-hidden="true">→</span></NuxtLink>
        <div class="mt-8 flex items-center gap-2 text-sm text-[#52655f]"><span class="size-2 rounded-full bg-[#78936f]"></span> Your next getaway is closer than you think</div>
      </div>
    </section>
    <section class="mt-8 grid gap-4 sm:grid-cols-3" aria-label="Hotel services">
      <article v-for="(feature, index) in features" :key="feature.title" class="rounded-2xl border border-[#e7e9e1] bg-white p-6 sm:p-7">
        <span class="text-xs font-semibold tracking-[0.15em] text-[#82908a]">0{{ index + 1 }}</span>
        <h2 class="mt-6 font-serif text-2xl font-semibold text-[#19362f]">{{ feature.title }}</h2><p class="mt-2 text-sm leading-6 text-[#52655f]">{{ feature.text }}</p>
      </article>
    </section>
  </main>
</template>
