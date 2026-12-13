<script setup lang="ts">
import { computed } from 'vue'
import type { NormalizedApiError } from '~/types/api'
import { isNormalizedApiError, normalizeApiError } from '~/utils/normalizeApiError'

interface Props {
  error: NormalizedApiError | string | unknown | null
  title?: string
  retryable?: boolean
  dismissible?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Request Failed',
  retryable: false,
  dismissible: false,
})

const emit = defineEmits<{
  retry: []
  dismiss: []
}>()

const parsedError = computed(() => {
  if (!props.error) return null

  if (typeof props.error === 'string') {
    return {
      status: null as number | null,
      code: null as string | null,
      message: props.error,
      fieldErrors: [] as { field: string; messages: string[] }[],
    }
  }

  const normalized = isNormalizedApiError(props.error)
    ? props.error
    : normalizeApiError(props.error)

  const rawFields = normalized.errors ?? normalized.validationErrors
  const fieldErrors = rawFields
    ? Object.entries(rawFields).map(([field, messages]) => ({
        field,
        messages: Array.isArray(messages) ? messages : [String(messages)],
      }))
    : []

  return {
    status: normalized.status,
    code: normalized.code,
    message: normalized.message,
    fieldErrors,
  }
})
</script>

<template>
  <div
    v-if="parsedError"
    role="alert"
    class="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900"
  >
    <div class="flex items-start gap-3">
      <!-- Error Icon -->
      <svg
        class="mt-0.5 h-5 w-5 shrink-0 text-red-600"
        viewBox="0 0 20 20"
        fill="currentColor"
        aria-hidden="true"
      >
        <path
          fill-rule="evenodd"
          d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM8.28 7.22a.75.75 0 0 0-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 1 0 1.06 1.06L10 11.06l1.72 1.72a.75.75 0 1 0 1.06-1.06L11.06 10l1.72-1.72a.75.75 0 0 0-1.06-1.06L10 8.94 8.28 7.22Z"
          clip-rule="evenodd"
        />
      </svg>

      <!-- Error Details -->
      <div class="min-w-0 flex-1">
        <div class="flex flex-wrap items-center gap-2">
          <p class="font-semibold text-red-900">
            {{ title }}
          </p>
          <span
            v-if="parsedError.status"
            class="rounded bg-red-100 px-1.5 py-0.5 text-xs font-medium text-red-700"
          >
            {{ parsedError.status }}
          </span>
        </div>

        <p class="mt-1 wrap-break-word text-red-800">
          {{ parsedError.message }}
        </p>

        <!-- Field-level validation errors (e.g. 422) -->
        <ul
          v-if="parsedError.fieldErrors.length > 0"
          class="mt-2 list-disc space-y-1 pl-5 text-red-700"
        >
          <li v-for="item in parsedError.fieldErrors" :key="item.field">
            <span class="font-medium capitalize">{{ item.field.replace(/_/g, ' ') }}:</span>
            {{ item.messages.join(', ') }}
          </li>
        </ul>

        <!-- Optional Retry Action -->
        <div v-if="retryable" class="mt-3">
          <button
            type="button"
            class="rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
            @click="emit('retry')"
          >
            Try Again
          </button>
        </div>
      </div>

      <!-- Optional Dismiss Button -->
      <button
        v-if="dismissible"
        type="button"
        aria-label="Dismiss error"
        class="shrink-0 rounded p-1 text-red-600 opacity-70 transition hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-red-500"
        @click="emit('dismiss')"
      >
        <svg class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path
            d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z"
          />
        </svg>
      </button>
    </div>
  </div>
</template>