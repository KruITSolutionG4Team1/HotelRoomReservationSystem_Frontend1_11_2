<script setup lang="ts">
interface Props {
  label?: string
  placeholder?: string
  hint?: string
  error?: string
  min?: string
  max?: string
  clearable?: boolean
  required?: boolean
  disabled?: boolean
  loading?: boolean
  readonly?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: 'dd/mm/yy',
  clearable: false,
  required: false,
  disabled: false,
  loading: false,
  readonly: false,
})

// Keeps ISO format (YYYY-MM-DD) for v-model, APIs, and min/max comparisons
const model = defineModel<string>({ default: '' })

const emit = defineEmits<{
  change: [value: string]
  clear: []
  blur: [event: FocusEvent]
  focus: [event: FocusEvent]
}>()

const nativeInputRef = ref<HTMLInputElement | null>(null)

const isInactive = computed(() => props.disabled || props.loading)
const canClear = computed(
  () => props.clearable && Boolean(model.value) && !isInactive.value && !props.readonly,
)

// Convert YYYY-MM-DD -> dd/mm/yy
const formatIsoToDisplay = (iso: string): string => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return ''
  const [year, month, day] = iso.split('-')
  return `${day}/${month}/${year!.slice(-2)}`
}

// Convert dd/mm/yy -> YYYY-MM-DD (returns null if invalid or outside min/max)
const parseDisplayToIso = (value: string): string | null => {
  const match = /^(\d{2})\/(\d{2})\/(\d{2})$/.exec(value.trim())
  if (!match) return null

  const day = Number(match[1])
  const month = Number(match[2])
  const fullYear = 2000 + Number(match[3])

  const date = new Date(fullYear, month - 1, day)
  const isRealDate =
    date.getFullYear() === fullYear &&
    date.getMonth() === month - 1 &&
    date.getDate() === day

  if (!isRealDate) return null

  const iso = `${fullYear}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  if (props.min && iso < props.min) return null
  if (props.max && iso > props.max) return null

  return iso
}

const displayValue = ref(formatIsoToDisplay(model.value))

watch(model, (newVal) => {
  displayValue.value = formatIsoToDisplay(newVal)
})

const handleDisplayUpdate = (value: string | number): void => {
  if (isInactive.value || props.readonly) return
  const raw = String(value)
  displayValue.value = raw

  if (!raw.trim()) {
    if (model.value !== '') {
      model.value = ''
      emit('change', '')
    }
    return
  }

  const parsed = parseDisplayToIso(raw)
  if (parsed && parsed !== model.value) {
    model.value = parsed
    emit('change', parsed)
  }
}

const handleBlur = (event: FocusEvent): void => {
  displayValue.value = formatIsoToDisplay(model.value)
  emit('blur', event)
}

const handleNativeChange = (event: Event): void => {
  if (isInactive.value || props.readonly) return
  const value = (event.target as HTMLInputElement).value
  model.value = value
  displayValue.value = formatIsoToDisplay(value)
  emit('change', value)
}

const openPicker = (): void => {
  if (isInactive.value || props.readonly || !nativeInputRef.value) return
  if (typeof nativeInputRef.value.showPicker === 'function') {
    nativeInputRef.value.showPicker()
  } else {
    nativeInputRef.value.focus()
    nativeInputRef.value.click()
  }
}

const handleClear = (): void => {
  if (!canClear.value) return
  model.value = ''
  displayValue.value = ''
  emit('clear')
  emit('change', '')
}
</script>

<template>
  <CommonBaseInput
    :model-value="displayValue"
    type="text"
    inputmode="numeric"
    :maxlength="8"
    :label="props.label"
    :placeholder="props.placeholder"
    :hint="props.hint"
    :error="props.error"
    :required="props.required"
    :disabled="props.disabled"
    :loading="props.loading"
    :readonly="props.readonly"
    @update:model-value="handleDisplayUpdate"
    @blur="handleBlur"
    @focus="emit('focus', $event)"
  >
    <template #suffix>
      <div class="relative flex items-center gap-0.5">
        <!-- Hidden native picker anchored to the calendar icon -->
        <input
          ref="nativeInputRef"
          type="date"
          :value="model"
          :min="props.min"
          :max="props.max"
          :disabled="isInactive || props.readonly"
          tabindex="-1"
          aria-hidden="true"
          class="pointer-events-none absolute inset-0 h-full w-full opacity-0"
          @change="handleNativeChange"
        />

        <CommonBaseButton
          v-if="canClear"
          variant="danger"
          size="sm"
          aria-label="Clear date"
          class="px-1! py-1!"
          @click="handleClear"
        >
          <Icon name="material-symbols:close" class="h-4 w-4" aria-hidden="true" />
        </CommonBaseButton>

        <CommonBaseButton
          variant="primary"
          size="sm"
          aria-label="Open calendar"
          :disabled="isInactive || props.readonly"
          class="px-1! py-1! text-gray-500"
          @click="openPicker"
        >
          <Icon
            name="material-symbols:calendar-month-outline-rounded"
            class="h-4 w-4"
            aria-hidden="true"
          />
        </CommonBaseButton>
      </div>
    </template>
  </CommonBaseInput>
</template>