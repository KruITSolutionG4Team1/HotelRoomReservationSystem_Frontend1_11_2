<script setup lang="ts">
const token = defineModel<string>({ default: '' })

const props = withDefaults(
  defineProps<{
    theme?: 'light' | 'dark'
    action?: string
    label?: string
  }>(),
  {
    theme: 'light',
    action: undefined,
    label: 'Verification',
  },
)

const { siteKey, isConfigured, render, reset: resetWidget } = useTurnstile()

const container = ref<HTMLElement | null>(null)
const widgetId = ref('')
const errorMessage = ref('')

onMounted(async () => {
  if (!isConfigured.value || !container.value) return

  try {
    widgetId.value = await render(container.value, {
      sitekey: siteKey.value,
      theme: props.theme,
      action: props.action,
      callback: (value: string) => {
        token.value = value
        errorMessage.value = ''
      },
      'expired-callback': () => {
        token.value = ''
        errorMessage.value = 'Verification expired. Please verify again.'
      },
      'error-callback': () => {
        token.value = ''
        errorMessage.value = 'Verification failed. Please try again.'
      },
    })
  } catch (error: unknown) {
    errorMessage.value = error instanceof Error ? error.message : 'Unable to load verification.'
  }
})

function reset(): void {
  token.value = ''
  errorMessage.value = ''
  if (widgetId.value) resetWidget(widgetId.value)
}

defineExpose({ reset })
</script>

<template>
  <div v-if="isConfigured" class="space-y-1.5">
    <span class="block text-sm font-semibold text-slate-700">
      {{ label }} <span class="font-normal text-slate-400">(required)</span>
    </span>
    <div ref="container" />
    <p v-if="errorMessage" class="text-xs font-medium text-rose-600" role="alert">
      {{ errorMessage }}
    </p>
  </div>
</template>
