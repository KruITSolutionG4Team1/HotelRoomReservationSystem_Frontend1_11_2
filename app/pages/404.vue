<script setup lang="ts">
definePageMeta({
  layout: false,
})
</script>

<template>
  <main class="min-h-screen bg-[#f5f4f0] text-[#253449]">
    <header class="flex h-16 items-center justify-between border-b border-[#e7e5df] bg-white px-5 sm:px-8">
      <NuxtLink to="/" class="flex items-center gap-3" aria-label="Go to home">
        <img
            src="/images/logo-no-bg.png"
            alt="StayZen HOTEL Logo"
            class="
              w-10 h-10
              sm:w-12 sm:h-12
              lg:w-[45px] lg:h-[50px]
              rounded-xl
              object-contain
              bg-[#1d1e24]
            "
          />
        <span>
          <span class="block font-serif text-base font-bold leading-tight">The Aurelia Grand</span>
          <span class="block text-xs text-slate-500">System Route Guards</span>
        </span>
      </NuxtLink>

      <nav class="flex items-center gap-2" aria-label="Error pages">
        <NuxtLink to="/403" class="rounded-full border border-[#e7e5df] px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50">
          403 Access Denied
        </NuxtLink>
        <span class="rounded-full bg-[#27384d] px-3 py-1.5 text-xs font-semibold text-white" aria-current="page">
          404 Not Found
        </span>
      </nav>
    </header>

    <section class="grid min-h-[calc(100vh-4rem)] place-items-center px-4 py-12">
      <article class="w-full max-w-md rounded-xl border border-[#e5e7eb] bg-white px-7 py-8 text-center shadow-sm sm:px-10">
        <div class="mx-auto mb-4 grid size-12 place-items-center rounded-full bg-[#eef4ff] text-[#315b91]" aria-hidden="true">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" class="size-6">
            <circle cx="11" cy="11" r="7" />
            <path stroke-linecap="round" d="m16 16 4 4M8.5 9.5h5m-5 3h3" />
          </svg>
        </div>

        <p class="mb-3 inline-flex rounded-full bg-[#eef4ff] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#315b91]">
          Error 404 · Page not found
        </p>
        <h1 class="font-serif text-2xl font-bold text-[#253449] sm:text-3xl">We Couldn’t Find That Page</h1>
        <p class="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-600">
          The page may have moved, or the address may be incorrect. Return home or sign in to continue.
        </p>

        <div class="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <NuxtLink to="/" class="inline-flex min-h-10 items-center justify-center rounded-md bg-[#27384d] px-5 text-sm font-semibold text-white transition hover:bg-[#1d2b3d] focus:outline-none focus:ring-2 focus:ring-[#27384d] focus:ring-offset-2">
            Return to Home
          </NuxtLink>
          <NuxtLink to="/auth/login" class="inline-flex min-h-10 items-center justify-center rounded-md border border-[#d9dee5] bg-white px-5 text-sm font-semibold text-[#253449] transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2">
            Sign In
          </NuxtLink>
        </div>
      </article>
    </section>
  </main>
</template>
