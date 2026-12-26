
<script setup lang="ts">
import type { BookingGuestInfo } from '~/types/booking'

type GuestField = keyof BookingGuestInfo

type GuestErrors = Partial<Record<GuestField, string>>

// =========================================
// Props
// =========================================

const props = defineProps<{
  modelValue: BookingGuestInfo
  errors?: GuestErrors
  disabled?: boolean
}>()

// =========================================
// Emits
// =========================================

const emit = defineEmits<{
  (e: 'update:modelValue', value: BookingGuestInfo): void
}>()

// =========================================
// Update Guest Information
// =========================================

const updateField = (
  field: GuestField,
  event: Event
) => {
  const target = event.target as
    HTMLInputElement | HTMLTextAreaElement

  emit('update:modelValue', {
    ...props.modelValue,
    [field]: target.value
  })
}

// =========================================
// Shared Input Styles
// =========================================

const inputClass = (field: GuestField) => [
  'w-full rounded-lg border bg-white px-4 py-3',
  'text-sm text-[#2B3543] outline-none transition',
  'placeholder:text-gray-400',
  'focus:ring-2 disabled:cursor-not-allowed',
  'disabled:bg-gray-100',
  props.errors?.[field]
    ? 'border-red-500 focus:ring-red-100'
    : 'border-[#E2E6EC] focus:border-[#2B3543] focus:ring-gray-100'
]
</script>

<template>
  <section
    class="rounded-2xl border border-[#E2E6EC]
           bg-white p-5 shadow-sm sm:p-6"
  >
    <!-- Section Heading -->
    <div class="mb-2 flex items-center gap-3">
      <Icon
        name="lucide:user-round"
        class="h-6 w-6 text-[#2B3543]"
        aria-hidden="true"
      />

      <h2 class="font-serif text-xl font-bold text-[#2B3543]">
        Guest Information
      </h2>
    </div>

    <p class="text-sm leading-relaxed text-gray-500">
      Please provide the details of the primary
      guest for this reservation.
    </p>

    <div
      class="mt-5 grid grid-cols-1 gap-5
             border-t border-[#E2E6EC] pt-5
             sm:grid-cols-2"
    >

      <!-- Full Name -->
      <div class="sm:col-span-2">
        <label
          for="guest-full-name"
          class="mb-2 block text-sm font-medium text-[#2B3543]"
        >
          Full Name
          <span class="text-red-500">*</span>
        </label>

        <input
          id="guest-full-name"
          type="text"
          autocomplete="name"
          placeholder="Enter your full name"
          :value="modelValue.fullName"
          :class="inputClass('fullName')"
          :disabled="disabled"
          :aria-invalid="Boolean(errors?.fullName)"
          :aria-describedby="errors?.fullName
            ? 'guest-name-error'
            : undefined"
          required
          @input="updateField('fullName', $event)"
        />

        <p
          v-if="errors?.fullName"
          id="guest-name-error"
          class="mt-1 text-xs text-red-600"
          role="alert"
        >
          {{ errors.fullName }}
        </p>
      </div>

      <!-- Email Address -->
      <div>
        <label
          for="guest-email"
          class="mb-2 block text-sm font-medium text-[#2B3543]"
        >
          Email Address
          <span class="text-red-500">*</span>
        </label>

        <input
          id="guest-email"
          type="email"
          autocomplete="email"
          placeholder="you@example.com"
          :value="modelValue.email"
          :class="inputClass('email')"
          :disabled="disabled"
          :aria-invalid="Boolean(errors?.email)"
          :aria-describedby="errors?.email
            ? 'guest-email-error'
            : undefined"
          required
          @input="updateField('email', $event)"
        />

        <p
          v-if="errors?.email"
          id="guest-email-error"
          class="mt-1 text-xs text-red-600"
          role="alert"
        >
          {{ errors.email }}
        </p>
      </div>

      <!-- Phone Number -->
      <div>
        <label
          for="guest-phone"
          class="mb-2 block text-sm font-medium text-[#2B3543]"
        >
          Phone Number

          <span class="ml-1 text-xs font-normal text-gray-400">
            (Optional)
          </span>
        </label>

        <input
          id="guest-phone"
          type="tel"
          autocomplete="tel"
          placeholder="+855 XX XXX XXX"
          :value="modelValue.phone ?? ''"
          :class="inputClass('phone')"
          :disabled="disabled"
          :aria-invalid="Boolean(errors?.phone)"
          :aria-describedby="errors?.phone
            ? 'guest-phone-error'
            : undefined"
          @input="updateField('phone', $event)"
        />

        <p
          v-if="errors?.phone"
          id="guest-phone-error"
          class="mt-1 text-xs text-red-600"
          role="alert"
        >
          {{ errors.phone }}
        </p>
      </div>

      <!-- Special Requests -->
      <div class="sm:col-span-2">
        <label
          for="guest-special-requests"
          class="mb-2 block text-sm font-medium text-[#2B3543]"
        >
          Special Requests

          <span class="ml-1 text-xs font-normal text-gray-400">
            (Optional)
          </span>
        </label>

        <textarea
          id="guest-special-requests"
          rows="4"
          maxlength="500"
          placeholder="Early check-in, airport transfer, dietary requirements..."
          :value="modelValue.specialRequests ?? ''"
          :class="inputClass('specialRequests')"
          :disabled="disabled"
          :aria-invalid="Boolean(errors?.specialRequests)"
          :aria-describedby="errors?.specialRequests
            ? 'guest-requests-count guest-requests-error'
            : 'guest-requests-count'"
          @input="updateField('specialRequests', $event)"
        />

        <p
          id="guest-requests-count"
          class="mt-1 text-right text-xs text-gray-400"
        >
          {{ modelValue.specialRequests?.length ?? 0 }}/500 characters
        </p>

        <p
          v-if="errors?.specialRequests"
          id="guest-requests-error"
          class="mt-1 text-xs text-red-600"
          role="alert"
        >
          {{ errors.specialRequests }}
        </p>
      </div>
    </div>

    <!-- Special Requests Notice -->
    <div
      class="mt-5 flex items-start gap-2
             rounded-lg bg-[#F8F7F4] p-3"
    >
      <Icon
        name="lucide:info"
        class="mt-0.5 h-4 w-4 shrink-0 text-gray-500"
        aria-hidden="true"
      />

      <p class="text-xs leading-relaxed text-gray-500">
        Special requests are subject to availability
        and are not guaranteed.
      </p>
    </div>
  </section>
</template>
