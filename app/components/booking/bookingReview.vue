
<script setup lang="ts">
import type {
  BookingRoomInfo,
  BookingGuestInfo,
  BookingPriceBreakdown
} from '~/types/booking'

// =========================================
// Props
// =========================================

const props = defineProps<{
  room: BookingRoomInfo
  guest: BookingGuestInfo
  price: BookingPriceBreakdown
  checkInDate: string
  checkOutDate: string
  adults: number
  children: number
  hotelPolicies: string[]
  confirmed: boolean
  disabled?: boolean
}>()

// =========================================
// Emits
// =========================================

const emit = defineEmits<{
  (e: 'edit'): void
  (e: 'update:confirmed', value: boolean): void
}>()

// =========================================
// Format Currency
// =========================================

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: props.price.currency
  }).format(amount)
}

// =========================================
// Format Date
// =========================================

const formatDate = (date: string): string => {
  const parsedDate = new Date(`${date}T00:00:00Z`)

  if (Number.isNaN(parsedDate.getTime())) {
    return date
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC'
  }).format(parsedDate)
}

// =========================================
// Update Confirmation
// =========================================

const handleConfirmation = (event: Event) => {
  const target = event.target as HTMLInputElement

  emit('update:confirmed', target.checked)
}
</script>

<template>
  <section class="space-y-6">

    <!-- ================================= -->
    <!-- Review Heading -->
    <!-- ================================= -->

    <div>
      <h2
        class="font-serif text-2xl font-bold
               text-[#2B3543]"
      >
        Review Your Reservation
      </h2>

      <p class="mt-2 text-sm text-gray-500">
        Please ensure all reservation details are
        correct before confirming your booking.
      </p>
    </div>

    <!-- ================================= -->
    <!-- Reservation Details -->
    <!-- ================================= -->

    <section
      class="rounded-2xl border border-[#E2E6EC]
             bg-white p-5 shadow-sm sm:p-6"
    >

      <div class="mb-5 flex items-center gap-3">
        <Icon
          name="lucide:bed-double"
          class="h-6 w-6 text-[#2B3543]"
          aria-hidden="true"
        />

        <h3
          class="font-serif text-xl font-bold
                 text-[#2B3543]"
        >
          Reservation Details
        </h3>
      </div>

      <!-- Room Name -->

      <div class="border-t border-[#E2E6EC] pt-5">

        <h4
          class="font-serif text-lg font-semibold
                 text-[#2B3543]"
        >
          {{ room.roomName }}
        </h4>

        <p
          v-if="room.bedConfiguration"
          class="mt-1 text-sm text-gray-500"
        >
          {{ room.bedConfiguration }}
        </p>

      </div>

      <!-- Stay Information -->

      <div
        class="mt-5 grid grid-cols-2 gap-5
               sm:grid-cols-3"
      >

        <div>
          <p class="text-xs uppercase text-gray-500">
            Check-in
          </p>

          <p class="mt-1 text-sm font-medium text-[#2B3543]">
            {{ formatDate(checkInDate) }}
          </p>
        </div>

        <div>
          <p class="text-xs uppercase text-gray-500">
            Check-out
          </p>

          <p class="mt-1 text-sm font-medium text-[#2B3543]">
            {{ formatDate(checkOutDate) }}
          </p>
        </div>

        <div>
          <p class="text-xs uppercase text-gray-500">
            Duration
          </p>

          <p class="mt-1 text-sm font-medium text-[#2B3543]">
            {{ price.nights }}
            {{ price.nights === 1 ? 'Night' : 'Nights' }}
          </p>
        </div>

        <div>
          <p class="text-xs uppercase text-gray-500">
            Adults
          </p>

          <p class="mt-1 text-sm font-medium text-[#2B3543]">
            {{ adults }}
          </p>
        </div>

        <div>
          <p class="text-xs uppercase text-gray-500">
            Children
          </p>

          <p class="mt-1 text-sm font-medium text-[#2B3543]">
            {{ children }}
          </p>
        </div>

        <div>
          <p class="text-xs uppercase text-gray-500">
            Rooms
          </p>

          <p class="mt-1 text-sm font-medium text-[#2B3543]">
            {{ price.roomsCount }}
          </p>
        </div>

      </div>
    </section>

    <!-- ================================= -->
    <!-- Guest Information Review -->
    <!-- ================================= -->

    <section
      class="rounded-2xl border border-[#E2E6EC]
             bg-white p-5 shadow-sm sm:p-6"
    >

      <div
        class="mb-5 flex flex-wrap items-center
               justify-between gap-3"
      >

        <div class="flex items-center gap-3">
          <Icon
            name="lucide:user-round"
            class="h-6 w-6 text-[#2B3543]"
            aria-hidden="true"
          />

          <h3
            class="font-serif text-xl font-bold
                   text-[#2B3543]"
          >
            Guest Information
          </h3>
        </div>

        <!-- Edit Button -->

        <button
          type="button"
          :disabled="disabled"
          class="flex items-center gap-2 rounded-lg
                 border border-[#E2E6EC] px-3 py-2
                 text-sm font-medium text-[#233548]
                 transition hover:bg-[#F8F7F4]
                 disabled:cursor-not-allowed
                 disabled:opacity-50"
          @click="emit('edit')"
        >
          <Icon
            name="lucide:pencil"
            class="h-4 w-4"
            aria-hidden="true"
          />

          Edit
        </button>

      </div>

      <div
        class="grid grid-cols-1 gap-5 border-t
               border-[#E2E6EC] pt-5 sm:grid-cols-2"
      >

        <!-- Full Name -->

        <div>
          <p class="text-xs uppercase text-gray-500">
            Full Name
          </p>

          <p
            class="mt-1 break-words text-sm
                   font-medium text-[#2B3543]"
          >
            {{ guest.fullName }}
          </p>
        </div>

        <!-- Email -->

        <div>
          <p class="text-xs uppercase text-gray-500">
            Email Address
          </p>

          <p
            class="mt-1 break-all text-sm
                   font-medium text-[#2B3543]"
          >
            {{ guest.email }}
          </p>
        </div>

        <!-- Phone -->

        <div>
          <p class="text-xs uppercase text-gray-500">
            Phone Number
          </p>

          <p class="mt-1 break-words text-sm text-[#2B3543]">
            {{ guest.phone?.trim() || 'Not provided' }}
          </p>
        </div>

        <!-- Special Requests -->

        <div class="sm:col-span-2">
          <p class="text-xs uppercase text-gray-500">
            Special Requests
          </p>

          <p
            class="mt-1 whitespace-pre-wrap break-words
                   text-sm leading-relaxed text-[#2B3543]"
          >
            {{ guest.specialRequests?.trim() || 'None' }}
          </p>
        </div>

      </div>

    </section>

    <!-- ================================= -->
    <!-- Hotel and Booking Policies -->
    <!-- ================================= -->

    <section
      class="rounded-2xl border border-[#E2E6EC]
             bg-white p-5 shadow-sm sm:p-6"
    >

      <div class="mb-5 flex items-center gap-3">
        <Icon
          name="lucide:clipboard-list"
          class="h-6 w-6 text-[#2B3543]"
          aria-hidden="true"
        />

        <h3
          class="font-serif text-xl font-bold
                 text-[#2B3543]"
        >
          Hotel &amp; Booking Policies
        </h3>
      </div>

      <!-- Dynamic Policies -->

      <ul
        v-if="hotelPolicies.length"
        class="space-y-4 border-t
               border-[#E2E6EC] pt-5"
      >

        <li
          v-for="(policy, index) in hotelPolicies"
          :key="index"
          class="flex items-start gap-3"
        >

          <Icon
            name="lucide:info"
            class="mt-0.5 h-4 w-4 shrink-0
                   text-gray-500"
            aria-hidden="true"
          />

          <p
            class="text-sm leading-relaxed
                   text-gray-600"
          >
            {{ policy }}
          </p>

        </li>

      </ul>

      <!-- Missing Policies -->

      <p
        v-else
        class="text-sm text-amber-700"
        role="status"
      >
        Booking policies are currently unavailable.
      </p>

      <!-- Confirmation Checkbox -->

      <div
        class="mt-5 rounded-xl border
               border-[#E2E6EC] bg-[#F8F7F4]
               p-4"
      >

        <label
          for="booking-confirmation"
          class="flex cursor-pointer items-start gap-3"
        >

          <input
            id="booking-confirmation"
            type="checkbox"
            :checked="confirmed"
            :disabled="disabled || !hotelPolicies.length"
            required
            class="mt-1 h-4 w-4 shrink-0
                   accent-[#233548]"
            @change="handleConfirmation"
          />

          <span
            class="text-sm leading-relaxed
                   text-[#2B3543]"
          >
            I have reviewed my reservation details
            and acknowledge the displayed hotel
            and booking policies.
          </span>

        </label>

      </div>

    </section>

    <!-- ================================= -->
    <!-- Final Amount Review -->
    <!-- ================================= -->

    <section
      class="flex flex-wrap items-center
             justify-between gap-4 rounded-2xl
             border border-[#E2E6EC] bg-white
             p-5 shadow-sm sm:p-6"
    >

      <div>
        <p class="text-sm font-medium text-[#2B3543]">
          Total Reservation Amount
        </p>

        <p class="mt-1 text-xs text-gray-500">
          Including applicable taxes and fees
        </p>
      </div>

      <div class="text-right">
        <p
          class="font-serif text-2xl font-bold
                 text-[#2B3543]"
        >
          {{ formatCurrency(price.totalAmount) }}
        </p>

        <p class="mt-1 text-xs text-gray-500">
          {{ price.currency }}
        </p>
      </div>

    </section>

  </section>
</template>
