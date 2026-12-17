
<script setup lang="ts">
import { computed, ref, watch } from 'vue'

interface BookingSelection {
  checkIn: string
  checkOut: string
  guests: number
}

const props = withDefaults(
  defineProps<{
    price?: number
    currency?: string
    available?: boolean
    maxGuests?: number
  }>(),
  {
    price: 120,
    currency: 'USD',
    available: true,
    maxGuests: 2,
  },
)

const emit = defineEmits<{
  book: [booking: BookingSelection]
}>()

const checkIn = ref('')
const checkOut = ref('')
const guests = ref(1)

watch(checkIn, () => {
  checkOut.value = ''
  errorMessage.value = ''
})
const today = computed(() => {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
})

const minimumCheckOut = computed(() => {
  if (!checkIn.value) return today.value

  const date = new Date(`${checkIn.value}T00:00:00`)
  date.setDate(date.getDate() + 1)

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
})

const errorMessage = ref('')

const formattedPrice = computed(() => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: props.currency,
    maximumFractionDigits: 0,
  }).format(props.price)
})

const handleBooking = () => {
  errorMessage.value = ''

  if (!props.available) {
    errorMessage.value = 'This room is currently unavailable.'
    return
  }

  if (!checkIn.value || !checkOut.value) {
    errorMessage.value = 'Please select your check-in and check-out dates.'
    return
  }

  if (checkIn.value < today.value) {
    errorMessage.value = 'Check-in date cannot be in the past.'
    return
  }

  if (checkOut.value <= checkIn.value) {
    errorMessage.value = 'Check-out must be after check-in.'
    return
  }

  if (guests.value < 1 || guests.value > props.maxGuests) {
    errorMessage.value = `This room allows up to ${props.maxGuests} guests.`
    return
  }

  emit('book', {
    checkIn: checkIn.value,
    checkOut: checkOut.value,
    guests: guests.value,
  })
}
</script>

<template>
  <aside class="sticky top-24 rounded-2xl border border-[#eeeae1] bg-white p-6 shadow-lg">

    <div class="border-b border-[#e8e3d8] pb-5">
      <p class="text-sm text-gray-500">Room price starts from</p>

      <div class="mt-1 flex items-baseline gap-2">
        <h2 class="text-3xl font-bold text-[#172b43]">
          {{ formattedPrice }}
        </h2>

        <span class="text-sm text-gray-500">/ night</span>
      </div>

      <p class="mt-2 text-xs text-gray-400">
        Taxes and additional charges may apply.
      </p>
    </div>

    <div class="mt-5 space-y-4">

      <div>
        <label
          for="check-in"
          class="mb-2 block text-xs font-bold uppercase tracking-wider text-gray-500"
        >
          Check-in
        </label>

        <input
          id="check-in"
          v-model="checkIn"
          type="date"
          :min="today"
          class="w-full rounded-xl border border-[#e8e3d8] px-3 py-3 text-sm text-[#172b43] outline-none focus:border-[#b08b52] focus:ring-2 focus:ring-[#b08b52]/20"
        />
      </div>

      <div>
        <label
          for="check-out"
          class="mb-2 block text-xs font-bold uppercase tracking-wider text-gray-500"
        >
          Check-out
        </label>

        <input
          id="check-out"
          v-model="checkOut"
          type="date"
          :min="minimumCheckOut"
          :disabled="!checkIn"
          class="w-full rounded-xl border border-[#e8e3d8] px-3 py-3 text-sm text-[#172b43] outline-none focus:border-[#b08b52] focus:ring-2 focus:ring-[#b08b52]/20 disabled:bg-gray-50"
        />
      </div>

      <div>
        <label
          for="guests"
          class="mb-2 block text-xs font-bold uppercase tracking-wider text-gray-500"
        >
          Guests
        </label>

        <select
          id="guests"
          v-model.number="guests"
          class="w-full rounded-xl border border-[#e8e3d8] px-3 py-3 text-sm text-[#172b43] outline-none focus:border-[#b08b52] focus:ring-2 focus:ring-[#b08b52]/20"
        >
          <option
            v-for="number in maxGuests"
            :key="number"
            :value="number"
          >
            {{ number }} {{ number === 1 ? 'Guest' : 'Guests' }}
          </option>
        </select>
      </div>

    </div>

    <div
      v-if="available"
      class="mt-5 flex items-center gap-2 rounded-xl bg-green-50 px-3 py-3 text-sm font-medium text-green-700"
    >
      <Icon name="lucide:check-circle" class="h-4 w-4" />
      Room available
    </div>

    <div
      v-else
      class="mt-5 flex items-center gap-2 rounded-xl bg-red-50 px-3 py-3 text-sm font-medium text-red-700"
    >
      <Icon name="lucide:alert-circle" class="h-4 w-4" />
      Room unavailable
    </div>

    <p
      v-if="errorMessage"
      class="mt-3 text-xs leading-5 text-red-500"
      role="alert"
    >
      {{ errorMessage }}
    </p>

    <button
      type="button"
      :disabled="!available"
      class="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#172b43] px-5 py-4 text-sm font-bold text-white transition hover:bg-[#243e5d] disabled:cursor-not-allowed disabled:opacity-50"
      @click="handleBooking"
    >
      Book This Room
      <Icon name="lucide:arrow-right" class="h-4 w-4" />
    </button>

    <p class="mt-4 text-center text-xs text-gray-400">
      No payment is required at this stage.
    </p>

  </aside>
</template>
