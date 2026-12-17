<script setup lang="ts">
interface Props {
  brandTitle?: string
  logoSrc?: string
  homeRoute?: string
  copyrightText?: string
  loading?: boolean
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  brandTitle: 'StayZen HOTEL',
  logoSrc: '/images/logo-no-bg.png',
  homeRoute: '/',
  copyrightText: '',
  loading: false,
  disabled: false,
})

const currentYear = new Date().getFullYear()
const resolvedCopyright = computed(
  () => props.copyrightText || `© ${currentYear} ${props.brandTitle}. All rights reserved.`,
)
</script>

<template>
  <footer
    :aria-busy="props.loading"
    :aria-disabled="props.disabled"
    :class="[
      'w-full border-t border-[#E2E6EC] bg-white text-[#2B3543]',
      props.disabled ? 'pointer-events-none select-none opacity-60' : '',
    ]"
  >
    <div
      class="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 sm:flex-row sm:px-6"
    >
      <template v-if="props.loading">
        <div class="flex items-center gap-2.5" role="status" aria-label="Loading footer">
          <span class="h-7 w-7 animate-pulse rounded-lg bg-[#E2E6EC]" />
          <span class="h-4 w-32 animate-pulse rounded bg-[#E2E6EC]" />
        </div>
        <span class="h-3.5 w-56 animate-pulse rounded bg-[#E2E6EC]" />
      </template>

      <template v-else>
        <slot name="brand">
          <NuxtLink :to="props.homeRoute" class="inline-flex items-center gap-2.5">
            <img
              :src="props.logoSrc"
              alt="StayZen HOTEL Logo"
              class="h-7 w-7 rounded-lg bg-[#2B3543] object-contain p-1"
            />
            <span class="font-serif text-sm font-bold text-[#2B3543]">
              {{ props.brandTitle }}
            </span>
          </NuxtLink>
        </slot>

        <slot name="right">
          <p class="text-center text-xs text-gray-500 sm:text-right">
            {{ resolvedCopyright }}
          </p>
        </slot>
      </template>
    </div>
  </footer>
</template>