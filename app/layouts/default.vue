<script setup lang="ts">
const route = useRoute()
const mobileOpen = ref(false)

const breadcrumbs = computed(() => route.meta.breadcrumbs ?? [])
const isFullBleed = computed(() => Boolean(route.meta.fullBleed))
</script>

<template>
  <div class="flex min-h-screen flex-col bg-[#F8F7F4] text-[#2B3543]">
    <NavigationAppHeader
      role="public"
      variant="public"
      @toggle-mobile-menu="mobileOpen = true"
    />

    <NavigationMobileNav
      v-model:open="mobileOpen"
      role="public"
      theme="light"
    />

    <main class="flex-1">
      <div
        v-if="breadcrumbs.length > 0"
        class="mx-auto w-full max-w-7xl px-4 pt-5 sm:px-6"
      >
        <NavigationAppBreadcrumbs
          home-label="Home"
          home-to="/"
          :items="breadcrumbs"
        />
      </div>

      <div
        :class="
          isFullBleed
            ? 'w-full'
            : 'mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8'
        "
      >
        <slot />
      </div>
    </main>

    <NavigationAppFooter />
  </div>
</template>