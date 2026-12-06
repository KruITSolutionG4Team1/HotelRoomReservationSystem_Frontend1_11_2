<script setup lang="ts">
export type SelectSize = 'sm' | 'md' | 'lg'

export interface SelectOption<T extends string | number = string | number> {
  label: string
  value: T
  disabled?: boolean
}

export interface Props {
  options: SelectOption[]
  label?: string
  placeholder?: string
  error?: string
  hint?: string
  size?: SelectSize
  required?: boolean
  disabled?: boolean
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md',
  required: false,
  disabled: false,
  loading: false,
})

const model = defineModel<string | number>({ default: '' })

const emit = defineEmits<{
  change: [value: string | number]
  blur: [event: FocusEvent]
  focus: [event: FocusEvent]
}>()

const selectId = useId()
const errorId = `${selectId}-error`

const isInactive = computed(() => props.disabled || props.loading)

const sizeClasses: Record<SelectSize, string> = {
  sm: 'py-1.5 text-xs',
  md: 'py-2.5 text-sm',
  lg: 'py-3 text-base',
}

const handleChange = (): void => {
  if (isInactive.value) return
  emit('change', model.value)
}
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <!-- Label & Hint -->
    <div
      v-if="props.label || $slots.label || props.hint"
      class="flex items-baseline justify-between gap-2"
    >
      <label
        :for="selectId"
        :class="[
          'text-sm font-medium',
          isInactive ? 'cursor-not-allowed text-gray-400' : 'text-gray-700',
        ]"
      >
        <slot name="label">{{ props.label }}</slot>
        <span
          v-if="props.required"
          class="ml-0.5 text-[#DC2626]"
          aria-hidden="true"
        >
          *
        </span>
      </label>

      <span v-if="props.hint" class="text-xs text-gray-500">
        {{ props.hint }}
      </span>
    </div>

    <!-- Select Field -->
    <div class="relative flex items-center">
      <div
        v-if="$slots.prefix"
        class="pointer-events-none absolute left-3 text-gray-400"
      >
        <slot name="prefix" />
      </div>

      <select
        :id="selectId"
        v-model="model"
        :required="props.required"
        :disabled="isInactive"
        :aria-invalid="Boolean(props.error)"
        :aria-describedby="props.error ? errorId : undefined"
        :aria-busy="props.loading"
        :class="[
          'w-full appearance-none rounded-lg border pr-9 transition-colors focus:outline-none focus:ring-2',
          $slots.prefix ? 'pl-9' : 'pl-3',
          sizeClasses[props.size],
          props.error
            ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
            : 'border-[#E2E6EC] focus:border-[#2B3543] focus:ring-[#2B3543]/20',
          isInactive
            ? 'cursor-not-allowed bg-gray-100 text-gray-500'
            : 'cursor-pointer bg-white text-gray-900',
          model === '' && props.placeholder ? 'text-gray-400' : '',
        ]"
        @change="handleChange"
        @blur="emit('blur', $event)"
        @focus="emit('focus', $event)"
      >
        <option v-if="props.placeholder" value="" disabled>
          {{ props.placeholder }}
        </option>

        <option
          v-for="option in props.options"
          :key="String(option.value)"
          :value="option.value"
          :disabled="option.disabled"
        >
          {{ option.label }}
        </option>
      </select>

      <!-- Loading Spinner ឬ Chevron Icon -->
      <span
        v-if="props.loading"
        class="pointer-events-none absolute right-3 h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-[#2B3543]"
        aria-hidden="true"
      />
      <svg
        v-else
        class="pointer-events-none absolute right-3 h-4 w-4 text-gray-400"
        viewBox="0 0 20 20"
        fill="currentColor"
        aria-hidden="true"
      >
        <path
          fill-rule="evenodd"
          d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z"
          clip-rule="evenodd"
        />
      </svg>
    </div>

    <!-- Validation Message -->
    <p
      v-if="props.error || $slots.error"
      :id="errorId"
      role="alert"
      class="text-xs text-[#DC2626]"
    >
      <slot name="error">{{ props.error }}</slot>
    </p>
  </div>
</template>