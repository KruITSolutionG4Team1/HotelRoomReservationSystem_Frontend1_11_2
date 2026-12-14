<script setup lang="ts">
export interface ErrorAction {
  label: string
  to?: string
  onClick?: () => void | Promise<void>
}

const props = defineProps<{
  statusCode: number
  title: string
  message: string
  icon?: 'shield' | 'search' | 'warning'
  primaryAction?: ErrorAction
  secondaryAction?: ErrorAction
}>()

const iconKey = computed(() => {
  if (props.icon) return props.icon
  if (props.statusCode === 403) return 'shield'
  if (props.statusCode === 404) return 'search'
  return 'warning'
})

const theme = computed(() => {
  if (props.statusCode === 403) {
    return {
      badge: 'bg-[#fff1f1] text-[#a6322a]',
      icon: 'bg-[#fff1f1] text-[#b42318]',
      label: 'Error 403 · Access denied',
    }
  }
  if (props.statusCode === 404) {
    return {
      badge: 'bg-[#eef4ff] text-[#315b91]',
      icon: 'bg-[#eef4ff] text-[#315b91]',
      label: 'Error 404 · Page not found',
    }
  }
  return {
    badge: 'bg-[#fff7ed] text-[#9a3412]',
    icon: 'bg-[#fff7ed] text-[#c2410c]',
    label: `Error ${props.statusCode}${props.statusCode >= 500 ? ' · Server error' : ''}`,
  }
})

const primaryClass =
  'inline-flex min-h-10 items-center justify-center rounded-md bg-[#27384d] px-5 text-sm font-semibold text-white transition hover:bg-[#1d2b3d] focus:outline-none focus:ring-2 focus:ring-[#27384d] focus:ring-offset-2'
const secondaryClass =
  'inline-flex min-h-10 items-center justify-center rounded-md border border-[#d9dee5] bg-white px-5 text-sm font-semibold text-[#253449] transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2'
</script>

<template>
  <main class="min-h-screen bg-[#f5f4f0] text-[#253449]">
    <header class="flex h-16 items-center border-b border-[#e7e5df] bg-white px-5 sm:px-8">
      <NuxtLink to="/" class="flex items-center gap-3" aria-label="Go to home">
        <img
          src="/images/logo-no-bg.png"
          alt="StayZen HOTEL Logo"
          class="h-10 w-10 rounded-xl bg-[#1d1e24] object-contain sm:h-12 sm:w-12 lg:h-[50px] lg:w-[45px]"
        />
        <span>
          <span class="block font-serif text-base font-bold leading-tight">The Aurelia Grand</span>
          <span class="block text-xs text-slate-500">System Route Guards</span>
        </span>
      </NuxtLink>
    </header>

    <section class="grid min-h-[calc(100vh-4rem)] place-items-center px-4 py-12">
      <article
        class="w-full max-w-md rounded-xl border border-[#e5e7eb] bg-white px-7 py-8 text-center shadow-sm sm:px-10"
      >
        <div
          class="mx-auto mb-4 grid size-12 place-items-center rounded-full"
          :class="theme.icon"
          aria-hidden="true"
        >
          <svg
            v-if="iconKey === 'shield'"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
            class="size-6"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M12 3 5.5 5.5v5.8c0 4.2 2.7 7.8 6.5 9.2 3.8-1.4 6.5-5 6.5-9.2V5.5L12 3Z"
            />
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4m0 3h.01" />
          </svg>
          <svg
            v-else-if="iconKey === 'search'"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
            class="size-6"
          >
            <circle cx="11" cy="11" r="7" />
            <path stroke-linecap="round" d="m16 16 4 4M8.5 9.5h5m-5 3h3" />
          </svg>
          <svg
            v-else
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
            class="size-6"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M12 9v4m0 3h.01M10.29 3.86 2.82 17a2 2 0 0 0 1.71 3h14.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"
            />
          </svg>
        </div>

        <p
          class="mb-3 inline-flex rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em]"
          :class="theme.badge"
        >
          {{ theme.label }}
        </p>

        <h1 class="font-serif text-2xl font-bold text-[#253449] sm:text-3xl">{{ title }}</h1>
        <p class="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-600">{{ message }}</p>

        <div
          v-if="primaryAction || secondaryAction"
          class="mt-7 flex flex-col justify-center gap-3 sm:flex-row"
        >
          <template v-if="primaryAction">
            <NuxtLink v-if="primaryAction.to" :to="primaryAction.to" :class="primaryClass">
              {{ primaryAction.label }}
            </NuxtLink>
            <button v-else type="button" :class="primaryClass" @click="primaryAction.onClick?.()">
              {{ primaryAction.label }}
            </button>
          </template>
          <template v-if="secondaryAction">
            <NuxtLink v-if="secondaryAction.to" :to="secondaryAction.to" :class="secondaryClass">
              {{ secondaryAction.label }}
            </NuxtLink>
            <button v-else type="button" :class="secondaryClass" @click="secondaryAction.onClick?.()">
              {{ secondaryAction.label }}
            </button>
          </template>
        </div>
      </article>
    </section>
  </main>
</template>
