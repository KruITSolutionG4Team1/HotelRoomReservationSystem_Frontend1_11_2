<script setup lang="ts">
interface Props {
  label?: string
  placeholder?: string
  hint?: string
  error?: string
  debounce?: number
  clearable?: boolean
  showButton?: boolean
  buttonText?: string
  disabled?: boolean
  loading?: boolean
  readonly?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: 'Search...',
  debounce: 300,
  clearable: true,
  showButton: false,
  buttonText: 'Search',
  disabled: false,
  loading: false,
  readonly: false,
})

const model = defineModel<string>({ default: '' })

const emit = defineEmits<{
  search: [query: string]
  clear: []
  blur: [event: FocusEvent]
  focus: [event: FocusEvent]
}>()

let debounceTimer: ReturnType<typeof setTimeout> | null = null

const isInactive = computed(() => props.disabled || props.loading)
const canClear = computed(
  () => props.clearable && Boolean(model.value) && !isInactive.value && !props.readonly,
)

const clearPendingDebounce = (): void => {
  if (debounceTimer) {
    clearTimeout(debounceTimer)
    debounceTimer = null
  }
}

const handleInput = (value: string | number): void => {
  if (isInactive.value || props.readonly) return

  const query = String(value)
  model.value = query
  clearPendingDebounce()

  if (props.debounce <= 0) {
    emit('search', query.trim())
    return
  }

  debounceTimer = setTimeout(() => {
    emit('search', query.trim())
  }, props.debounce)
}

const handleSubmit = (): void => {
  if (isInactive.value) return
  clearPendingDebounce()
  emit('search', model.value.trim())
}

const handleClear = (): void => {
  if (!canClear.value) return
  clearPendingDebounce()
  model.value = ''
  emit('clear')
  emit('search', '')
}

onUnmounted(() => {
  clearPendingDebounce()
})
</script>

<template>
<form
    role="search"
    class="flex w-full flex-col gap-1.5"
    @submit.prevent="handleSubmit"
  >
    <!-- Label & Hint -->
    <div
      v-if="props.label || props.hint"
      class="flex items-baseline justify-between gap-2"
    >
      <span
        v-if="props.label"
        :class="[
          'text-sm font-medium',
          isInactive ? 'cursor-not-allowed text-gray-400' : 'text-gray-700',
        ]"
      >
        {{ props.label }}
      </span>
      <span v-if="props.hint" class="text-xs text-gray-500">
        {{ props.hint }}
      </span>
    </div>

    <!-- Input + Find Button Row -->
    <div class="flex w-full items-stretch gap-2">
      <div class="min-w-0 flex-1">
        <CommonBaseInput
          :model-value="model"
          type="text"
          :placeholder="props.placeholder"
          :disabled="props.disabled || (props.loading && props.showButton)"
          :loading="props.loading && !props.showButton"
          :readonly="props.readonly"
          @update:model-value="handleInput"
          @blur="emit('blur', $event)"
          @focus="emit('focus', $event)"
        >
          <template #prefix>
            <slot name="icon">
              <Icon
                name="material-symbols:search-rounded"
                class="h-4 w-4 text-gray-400"
                aria-hidden="true"
              />
            </slot>
          </template>

          <template #suffix>
            <CommonBaseButton
              v-if="canClear"
              variant="outline"
              size="sm"
              aria-label="Clear search"
              class="-mr-1 px-1! py-1!"
              @click="handleClear"
            >
              <Icon name="material-symbols:close" class="h-4 w-4" aria-hidden="true" />
            </CommonBaseButton>
          </template>
        </CommonBaseInput>
      </div>

      <slot name="action" :submit="handleSubmit" :disabled="props.disabled" :loading="props.loading">
        <CommonBaseButton
          v-if="props.showButton"
          type="submit"
          variant="primary"
          size="md"
          :disabled="props.disabled"
          :loading="props.loading"
          class="shrink-0"
        >
          {{ props.buttonText }}
        </CommonBaseButton>
      </slot>
    </div>

    <!-- Error Message -->
    <p
      v-if="props.error"
      role="alert"
      class="text-xs text-[#DC2626]"
    >
      {{ props.error }}
    </p>
  </form>
</template>