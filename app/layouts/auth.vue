<script setup lang="ts">
const route = useRoute()

const headline = computed(
  () => (route.meta.authHeadline as string) || 'Hospitality crafted with quiet precision.',
)
const description = computed(
  () =>
    (route.meta.authDescription as string) ||
    'Sign in to manage your reservations, complete pre-check-in, or access your authorized hotel operations workspace.',
)
const maxWidthClass = computed(() => (route.meta.maxWidthClass as string) || 'max-w-[500px]')
</script>

<template>
  <main
    class="
      login-page
      min-h-screen
      grid
      grid-cols-1
      lg:grid-cols-2
      content-start lg:content-stretch
      bg-[#f0e0e0]
    "
  >
    <!-- LEFT SIDE -->
    <section
      class="
        left-side
        relative
        min-h-[230px]
        sm:min-h-[270px]
        lg:min-h-screen
        bg-[url('/images/login-bg.png')]
        bg-cover bg-center
        flex flex-col justify-between
        overflow-hidden
      "
    >
      <!-- Background Overlay -->
      <div class="absolute inset-0 bg-[#172d45]/60"></div>

      <!-- Logo -->
      <div
        class="
          relative z-10
          p-4
          sm:p-6
          lg:p-8
          xl:p-12
        "
      >
        <div class="flex items-center gap-2 sm:gap-3">
          <img
            src="/images/logo-no-bg.png"
            alt="StayZen HOTEL Logo"
            class="
              w-10 h-10
              sm:w-12 sm:h-12
              lg:w-[65px] lg:h-[70px]
              rounded-xl
              object-contain
              bg-[#1d1e24]
            "
          />

          <span
            class="
              font-bold
              font-display
              text-lg
              sm:text-xl
              lg:text-2xl
              tracking-wide
              text-white
            "
          >
            StayZen HOTEL
          </span>
        </div>
      </div>

      <!-- Welcome Text -->
      <div
        class="
          relative z-10
          p-4
          sm:p-6
          lg:p-8
          xl:p-12
        "
      >
        <h1
          class="
            text-white
            font-display
            font-semibold
            text-2xl
            sm:text-3xl
            lg:text-4xl
            2xl:text-5xl
            leading-tight
          "
        >
          <template v-if="route.meta.authHeadline">{{ headline }}</template>
          <template v-else>
            Hospitality crafted
            <br />
            with quiet precision.
          </template>
        </h1>

        <p
          class="
            mt-3
            sm:mt-5
            max-w-lg
            text-gray-200
            text-xs
            sm:text-sm
            lg:text-base
            leading-relaxed
          "
        >
          {{ description }}
        </p>

        <p
          class="
            mt-4
            sm:mt-8
            text-gray-300
            text-[10px]
            sm:text-xs
          "
        >
          © 2026 StayZen HOTEL. All rights reserved.
        </p>
      </div>
    </section>

    <!-- RIGHT SIDE -->
    <section
      class="
        right-side
        w-full
        min-h-screen
        flex
        flex-col
        lg:justify-center
        items-center

        px-4
        py-8
        sm:px-6
        lg:px-8
        xl:px-12
        bg-[#dbdbe9]
      "
    >
      <div :class="['w-full', maxWidthClass]">
        <slot />
      </div>
    </section>
  </main>
</template>
