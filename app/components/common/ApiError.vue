<script setup lang="ts">
withDefaults(
  defineProps<{
    title?: string
    message: string
    statusCode?: number | string
    retryable?: boolean
  }>(),
  {
    title: 'Unable to complete request',
    retryable: true,
  }
)

const emit = defineEmits<{
  retry: []
}>()
</script>

<template>
  <div
    role="alert"
    class="rounded-xl border border-rose-200 bg-rose-50/70 p-4 text-slate-800"
  >
    <div class="flex items-start justify-between gap-4">
      <div class="space-y-1">
        <div class="flex items-center gap-2">
          <h3 class="text-sm font-semibold text-rose-900">
            {{ title }}
          </h3>
          <span
            v-if="statusCode !== undefined"
            class="rounded bg-rose-100 px-2 py-0.5 text-xs font-medium text-rose-800"
          >
            {{ statusCode }}
          </span>
        </div>
        <p class="text-sm text-rose-800/90">
          {{ message }}
        </p>
      </div>

      <button
        v-if="retryable"
        type="button"
        class="shrink-0 rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-medium text-rose-900 transition hover:bg-rose-100"
        @click="emit('retry')"
      >
        Retry
      </button>
    </div>
  </div>
</template>