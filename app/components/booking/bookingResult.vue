
<script setup lang="ts">
import type {
  BookingRoomInfo,
  BookingGuestInfo,
  BookingPriceBreakdown
} from '~/types/booking'

// =========================================
// Component Props
// =========================================

const props = defineProps<{
  status: 'loading' | 'success' | 'error'
  bookingReference?: string
  errorMessage?: string
  room: BookingRoomInfo
  guest: BookingGuestInfo
  price: BookingPriceBreakdown
  checkInDate: string
  checkOutDate: string
  adults: number
  children: number
  isMock?: boolean
  canRetry?: boolean
}>()

// =========================================
// Component Emits
// =========================================

const emit = defineEmits<{
  (e: 'retry'): void
  (e: 'back'): void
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
</script>

<template>
  <section
    class="rounded-2xl border border-[#E2E6EC]
           bg-white p-5 shadow-sm sm:p-8"
    :aria-busy="status === 'loading'"
  >

    <!-- ================================= -->
    <!-- Loading State -->
    <!-- ================================= -->

    <div
      v-if="status === 'loading'"
      class="flex flex-col items-center
             justify-center px-4 py-12 text-center"
      role="status"
    >

      <div
        class="mb-6 flex h-20 w-20 items-center
               justify-center rounded-full
               bg-[#F8F7F4]"
      >
        <Icon
          name="lucide:loader-circle"
          class="h-10 w-10 animate-spin
                 text-[#233548] motion-reduce:animate-none"
          aria-hidden="true"
        />
      </div>

      <h2
        class="font-serif text-2xl font-bold
               text-[#2B3543]"
      >
        Processing Your Reservation
      </h2>

      <p
        class="mt-3 max-w-md text-sm
               leading-relaxed text-gray-500"
      >
        Your reservation request is being processed.
        Please do not submit it again.
      </p>

      <button
        type="button"
        disabled
        class="mt-6 flex w-full max-w-xs
               cursor-not-allowed items-center
               justify-center gap-2 rounded-lg
               bg-[#233548] px-5 py-3
               text-sm font-semibold text-white
               opacity-60"
      >
        <Icon
          name="lucide:loader-circle"
          class="h-4 w-4 animate-spin
                 motion-reduce:animate-none"
          aria-hidden="true"
        />

        Processing...
      </button>

    </div>

    <!-- ================================= -->
    <!-- Success State -->
    <!-- ================================= -->

    <div
      v-else-if="status === 'success'"
      class="space-y-6"
    >

      <!-- Success Header -->

      <div class="flex flex-col items-center text-center">

        <div
          class="mb-5 flex h-20 w-20 items-center
                 justify-center rounded-full bg-green-50"
        >
          <Icon
            name="lucide:circle-check"
            class="h-10 w-10 text-green-600"
            aria-hidden="true"
          />
        </div>

        <h2
          class="font-serif text-2xl font-bold
                 text-[#2B3543] sm:text-3xl"
          role="status"
        >
          Reservation Created
        </h2>

        <p
          class="mt-3 max-w-md text-sm
                 leading-relaxed text-gray-500"
        >
          {{
            isMock
              ? 'Your demo reservation was created successfully.'
              : 'Your reservation has been created successfully.'
          }}
        </p>

      </div>

      <!-- Booking Reference -->

      <div
        v-if="bookingReference"
        class="rounded-xl border border-[#E2E6EC]
               bg-[#F8F7F4] p-5 text-center"
      >

        <p
          class="text-xs font-semibold uppercase
                 tracking-widest text-gray-500"
        >
          {{
            isMock
              ? 'Demo Booking Reference'
              : 'Booking Reference'
          }}
        </p>

        <p
          class="mt-2 break-all font-serif
                 text-2xl font-bold
                 tracking-wide text-[#233548]"
        >
          {{ bookingReference }}
        </p>

        <p class="mt-2 text-xs text-gray-500">
          {{
            isMock
              ? 'This reference is for testing only.'
              : 'Please keep this reference for your records.'
          }}
        </p>

      </div>

      <!-- Reservation Information -->

      <div class="border-t border-[#E2E6EC] pt-5">

        <h3
          class="mb-5 font-serif text-xl
                 font-semibold text-[#2B3543]"
        >
          Reservation Summary
        </h3>

        <dl class="grid grid-cols-1 gap-5 sm:grid-cols-2">

          <!-- Guest Name -->

          <div>
            <dt class="text-xs uppercase text-gray-500">
              Guest Name
            </dt>

            <dd
              class="mt-1 break-words text-sm
                     font-medium text-[#2B3543]"
            >
              {{ guest.fullName }}
            </dd>
          </div>

          <!-- Room -->

          <div>
            <dt class="text-xs uppercase text-gray-500">
              Selected Room
            </dt>

            <dd
              class="mt-1 break-words text-sm
                     font-medium text-[#2B3543]"
            >
              {{ room.roomName }}
            </dd>
          </div>

          <!-- Check-in -->

          <div>
            <dt class="text-xs uppercase text-gray-500">
              Check-in
            </dt>

            <dd
              class="mt-1 text-sm font-medium
                     text-[#2B3543]"
            >
              {{ formatDate(checkInDate) }}
            </dd>
          </div>

          <!-- Check-out -->

          <div>
            <dt class="text-xs uppercase text-gray-500">
              Check-out
            </dt>

            <dd
              class="mt-1 text-sm font-medium
                     text-[#2B3543]"
            >
              {{ formatDate(checkOutDate) }}
            </dd>
          </div>

          <!-- Duration -->

          <div>
            <dt class="text-xs uppercase text-gray-500">
              Duration
            </dt>

            <dd
              class="mt-1 text-sm font-medium
                     text-[#2B3543]"
            >
              {{ price.nights }}
              {{ price.nights === 1 ? 'Night' : 'Nights' }}
            </dd>
          </div>

          <!-- Number of Guests -->

          <div>
            <dt class="text-xs uppercase text-gray-500">
              Guests
            </dt>

            <dd
              class="mt-1 text-sm font-medium
                     text-[#2B3543]"
            >
              {{ adults }}
              {{ adults === 1 ? 'Adult' : 'Adults' }}

              <span v-if="children > 0">
                ,
                {{ children }}
                {{ children === 1 ? 'Child' : 'Children' }}
              </span>
            </dd>
          </div>

          <!-- Number of Rooms -->

          <div>
            <dt class="text-xs uppercase text-gray-500">
              Rooms
            </dt>

            <dd
              class="mt-1 text-sm font-medium
                     text-[#2B3543]"
            >
              {{ price.roomsCount }}
              {{ price.roomsCount === 1 ? 'Room' : 'Rooms' }}
            </dd>
          </div>

        </dl>

      </div>

      <!-- Total Amount -->

      <div
        class="flex flex-wrap items-center
               justify-between gap-3 border-t
               border-[#E2E6EC] pt-5"
      >

        <div>
          <p class="font-semibold text-[#2B3543]">
            Total Reservation Amount
          </p>

          <p class="mt-1 text-xs text-gray-500">
            {{ price.currency }}
          </p>
        </div>

        <p
          class="font-serif text-2xl font-bold
                 text-[#233548]"
        >
          {{ formatCurrency(price.totalAmount) }}
        </p>

      </div>

      <!-- Mock Booking Notice -->

      <div
        v-if="isMock"
        class="flex items-start gap-3 rounded-lg
               border border-amber-200
               bg-amber-50 p-4"
      >

        <Icon
          name="lucide:info"
          class="mt-0.5 h-5 w-5 shrink-0
                 text-amber-700"
          aria-hidden="true"
        />

        <p
          class="text-xs leading-relaxed
                 text-amber-800"
        >
          Mock booking only. No actual reservation,
          database record or payment has been created.
        </p>

      </div>

    </div>

    <!-- ================================= -->
    <!-- Failure State -->
    <!-- ================================= -->

    <div
      v-else
      class="flex flex-col items-center
             px-2 py-8 text-center sm:px-6"
    >

      <!-- Error Icon -->

      <div
        class="mb-5 flex h-20 w-20 items-center
               justify-center rounded-full bg-red-50"
      >
        <Icon
          name="lucide:circle-x"
          class="h-10 w-10 text-red-600"
          aria-hidden="true"
        />
      </div>

      <!-- Error Message -->

      <h2
        class="font-serif text-2xl font-bold
               text-[#2B3543]"
      >
        Reservation Unsuccessful
      </h2>

      <p
        class="mt-3 max-w-md text-sm
               leading-relaxed text-gray-500"
      >
        Your guest information has been preserved.
      </p>

      <div
        class="mt-5 w-full max-w-md rounded-lg
               border border-red-200 bg-red-50 p-4"
        role="alert"
      >
        <p class="text-sm text-red-700">
          {{
            errorMessage ||
            'Unable to confirm the reservation result.'
          }}
        </p>
      </div>

      <!-- Retry and Back Actions -->

      <div class="mt-6 w-full max-w-md space-y-3">

        <button
          v-if="canRetry"
          type="button"
          class="flex w-full items-center
                 justify-center gap-2 rounded-lg
                 bg-[#233548] px-5 py-3
                 text-sm font-semibold text-white
                 transition hover:bg-[#34495E]"
          @click="emit('retry')"
        >
          <Icon
            name="lucide:refresh-cw"
            class="h-4 w-4"
            aria-hidden="true"
          />

          Try Again
        </button>

        <button
          type="button"
          class="flex w-full items-center
                 justify-center gap-2 rounded-lg
                 border border-[#E2E6EC] px-5 py-3
                 text-sm font-medium text-[#233548]
                 transition hover:bg-[#F8F7F4]"
          @click="emit('back')"
        >
          <Icon
            name="lucide:arrow-left"
            class="h-4 w-4"
            aria-hidden="true"
          />

          Back to Review
        </button>

      </div>

    </div>

  </section>
</template>
