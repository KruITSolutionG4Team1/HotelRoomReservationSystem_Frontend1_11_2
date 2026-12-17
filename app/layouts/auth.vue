<script setup lang="ts">
const route = useRoute()

const headline = computed(
  () => route.meta.authHeadline || 'Hospitality crafted with quiet precision.',
)
const description = computed(
  () =>
    route.meta.authDescription ||
    'Sign in to manage your reservations, complete pre-check-in, or access your authorized hotel operations workspace.',
)
const cardMaxWidth = computed(() => route.meta.maxWidthClass || 'max-w-md')
</script>

<template>
  <div class="flex min-h-screen w-full flex-col bg-[#F8F7F4] text-[#2B3543] lg:flex-row">
    <!-- Desktop Brand Side Panel -->
    <aside
      class="relative hidden shrink-0 flex-col justify-between bg-[#2B3543] p-10 text-white lg:flex lg:w-[42%] xl:w-[44%] xl:p-14"
    >
      <div>
        <NuxtLink
          to="/"
          class="inline-flex items-center gap-3 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
        >
          <img
            src="/images/logo-no-bg.png"
            alt="StayZen HOTEL Logo"
            class="h-9 w-9 rounded-lg bg-[#E5D3B3] object-contain p-1"
          />
          <span class="font-serif text-lg font-bold tracking-tight text-white">
            StayZen HOTEL
          </span>
        </NuxtLink>
      </div>

      <div class="max-w-sm space-y-3">
        <h2 class="font-serif text-3xl font-bold leading-snug text-white xl:text-4xl">
          {{ headline }}
        </h2>
        <p class="text-sm leading-relaxed text-slate-300">
          {{ description }}
        </p>
      </div>
    </aside>

    <!-- Mobile Auth Topbar -->
    <header class="flex h-16 shrink-0 items-center justify-between bg-[#2B3543] px-4 text-white lg:hidden">
      <NuxtLink to="/" class="inline-flex items-center gap-2.5">
        <img
          src="/images/logo-no-bg.png"
          alt="StayZen HOTEL Logo"
          class="h-8 w-8 rounded-lg bg-[#E5D3B3] object-contain p-1"
        />
        <span class="font-serif text-base font-bold text-white">StayZen HOTEL</span>
      </NuxtLink>
      <NuxtLink
        to="/"
        class="text-xs font-medium text-slate-300 transition-colors hover:text-white"
      >
        Back to Home
      </NuxtLink>
    </header>

    <!-- Main Form Card Area -->
    <main class="flex flex-1 flex-col items-center justify-center px-4 py-8 sm:px-6 lg:px-12">
      <div
        :class="[
          'w-full rounded-2xl border border-[#E2E6EC] bg-white p-6 shadow-sm sm:p-8',
          cardMaxWidth,
        ]"
      >
        <slot />
      </div>
    </main>
  </div>
</template>