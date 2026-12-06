<script setup lang="ts">
// import FormLabel from './FormLabel.vue'
// import ValidationMessage from './ValidationMessage.vue'

export interface Props {
  label?: string
  placeholder?: string
  type?: 'text' | 'email' | 'number' | 'tel' | 'search' | 'url' | 'date' | 'time' | 'datetime-local' | 'month' | 'week' | 'password'
  error?: string
  hint?: string
  required?: boolean
  disabled?: boolean
  loading?: boolean
  readonly?: boolean
  autocomplete?: string
}

const props = withDefaults(defineProps<Props>(), {
  type: 'text',
  required: false,
  disabled: false,
  loading: false,
  readonly: false,
})

const model = defineModel<string | number>({ default: '' })

const emit = defineEmits<{
  blur: [event: FocusEvent]
  focus: [event: FocusEvent]
}>()

const inputId = useId()
const errorId = `${inputId}-error`
const isDisabled = computed(() => props.disabled || props.loading)
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <FormLabel
      v-if="props.label"
      :for-id="inputId"
      :required="props.required"
      :disabled="isDisabled"
      :hint="props.hint"
    >
      {{ props.label }}
    </FormLabel>

    <div class="relative flex items-center">
      <div v-if="$slots.prefix" class="pointer-events-none absolute left-3 text-gray-400">
        <slot name="prefix" />
      </div>

      <input
        :id="inputId"
        v-model="model"
        :type="props.type"
        :placeholder="props.placeholder"
        :required="props.required"
        :disabled="isDisabled"
        :readonly="props.readonly"
        :autocomplete="props.autocomplete"
        :aria-invalid="Boolean(props.error)"
        :aria-describedby="props.error ? errorId : undefined"
        :class="[
          'w-full rounded-lg border py-2.5 text-sm transition-colors focus:outline-none focus:ring-2',
          $slots.prefix ? 'pl-9' : 'pl-3',
          $slots.suffix || props.loading ? 'pr-9' : 'pr-3',
          props.error
            ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
            : 'border-[#E2E6EC] focus:border-[#2B3543] focus:ring-[#2B3543]/20',
          isDisabled ? 'cursor-not-allowed bg-gray-100 text-gray-500' : 'bg-white text-gray-900',
        ]"
        @blur="emit('blur', $event)"
        @focus="emit('focus', $event)"
      />

      <span
        v-if="props.loading"
        class="pointer-events-none absolute right-3 h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-[#2B3543]"
        aria-hidden="true"
      />
      <div v-else-if="$slots.suffix" class="absolute right-3 text-gray-400">
        <slot name="suffix" />
      </div>
    </div>

    <ValidationMessage :id="errorId" :message="props.error" />
  </div>
</template>