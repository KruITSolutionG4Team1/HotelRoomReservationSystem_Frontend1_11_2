<script setup lang="ts">
import type { AvailableRoom, RoomSearchCriteria } from '~/types/availability'

const props = defineProps<{
  room: AvailableRoom
  criteria?: RoomSearchCriteria
  nights?: number
}>()

const primaryImage = computed(() => {
  const first = props.room.images?.[0]
  return {
    url: first?.url || '',
    alt: first?.alt || props.room.roomName,
  }
})

const imageFailed = ref(false)

const formattedBeds = computed(() => {
  if (!props.room.beds || props.room.beds.length === 0) {
    return 'Standard Bedding'
  }
  return props.room.beds
    .map((b) => `${b.quantity} ${b.bedType}${b.quantity > 1 && !b.bedType.endsWith('s') ? 's' : ''}`)
    .join(' · ')
})

const roomSummaryDescription = computed(() => {
  const topAmenities = props.room.amenities?.slice(0, 3).join(', ')
  const base = `Spacious accommodation designed for up to ${props.room.maxGuests} guests featuring ${formattedBeds.value.toLowerCase()}.`
  return topAmenities ? `${base} Includes ${topAmenities}.` : base
})

const visibleAmenities = computed(() => (props.room.amenities ?? []).slice(0, 5))
const remainingAmenitiesCount = computed(() =>
  Math.max(0, (props.room.amenities?.length ?? 0) - 5),
)

const availabilityMeta = computed(() => {
  switch (props.room.availabilityStatus) {
    case 'AVAILABLE':
      return {
        label: `${props.room.availableQuantity} Rooms Available`,
        badgeClass: 'bg-[#1C7A3B]/10 text-[#1C7A3B] border-[#1C7A3B]/20',
        dotClass: 'bg-[#1C7A3B]',
      }
    case 'LIMITED':
      return {
        label: `Only ${props.room.availableQuantity} Left`,
        badgeClass: 'bg-[#B45309]/10 text-[#B45309] border-[#B45309]/20',
        dotClass: 'bg-[#B45309]',
      }
    default:
      return {
        label: 'Sold Out for Selected Dates',
        badgeClass: 'bg-[#DC2626]/10 text-[#DC2626] border-[#DC2626]/20',
        dotClass: 'bg-[#DC2626]',
      }
  }
})

const formattedPerNight = computed(() => {
  const currency = props.room.price?.currency || 'USD'
  const amount = props.room.price?.perNight ?? 0
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount)
})

const formattedTotalAmount = computed(() => {
  const currency = props.room.price?.currency || 'USD'
  const total =
    props.room.price?.amount ?? (props.room.price?.perNight ?? 0) * (props.nights ?? 1)
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(total)
})

// Destination route owned by Issue #9 (Customer Room Details Page)
const roomDetailsLocation = computed(() => ({
  path: `/rooms/${props.room.roomId}`,
  query: {
    roomId: String(props.room.roomId),
    roomTypeId: String(props.room.roomTypeId),
    ...(props.criteria?.checkIn ? { checkIn: props.criteria.checkIn } : {}),
    ...(props.criteria?.checkOut ? { checkOut: props.criteria.checkOut } : {}),
    ...(props.criteria?.adults ? { adults: String(props.criteria.adults) } : {}),
    ...(props.criteria?.children ? { children: String(props.criteria.children) } : {}),
    ...(props.criteria?.rooms ? { rooms: String(props.criteria.rooms) } : {}),
  },
}))
</script>

<template>
  <article
    class="group overflow-hidden rounded-2xl border border-[#E2E6EC] bg-white shadow-xs transition-all hover:border-[#2B3543]/30 hover:shadow-md"
  >
    <div class="flex flex-col md:flex-row">
      <!-- Room Image -->
      <div class="relative h-56 w-full shrink-0 overflow-hidden bg-[#2B3543]/5 md:h-auto md:w-72 lg:w-80">
        <img
          v-if="primaryImage.url && !imageFailed"
          :src="primaryImage.url"
          :alt="primaryImage.alt"
          class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          @error="imageFailed = true"
        />
        <div
          v-else
          class="flex h-full min-h-56 w-full flex-col items-center justify-center bg-gradient-to-br from-[#2B3543] to-[#1e2631] p-6 text-center text-white"
        >
          <Icon name="lucide:bed-double" class="h-9 w-9 text-[#E5D3B3]" aria-hidden="true" />
          <span class="mt-2 font-serif text-sm font-semibold text-[#E5D3B3]">
            StayZen HOTEL
          </span>
          <span class="mt-0.5 text-xs text-slate-300">{{ room.roomName }}</span>
        </div>

        <span
          class="absolute left-3 top-3 rounded-full bg-[#2B3543]/90 px-3 py-1 text-[11px] font-semibold tracking-wide text-[#E5D3B3] backdrop-blur-xs"
        >
          {{ room.roomTypeId }}
        </span>
      </div>

      <!-- Room Information & Pricing -->
      <div class="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div>
          <div class="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 class="font-serif text-xl font-bold text-[#2B3543]">
                {{ room.roomName }}
              </h3>
              <p class="mt-1 text-sm leading-relaxed text-gray-500">
                {{ roomSummaryDescription }}
              </p>
            </div>

            <span
              :class="[
                'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold',
                availabilityMeta.badgeClass,
              ]"
            >
              <span :class="['h-1.5 w-1.5 rounded-full', availabilityMeta.dotClass]" />
              {{ availabilityMeta.label }}
            </span>
          </div>

          <div class="mt-4 flex flex-wrap items-center gap-4 text-xs font-medium text-[#2B3543]">
            <span class="inline-flex items-center gap-1.5 rounded-lg bg-[#F8F7F4] px-2.5 py-1.5">
              <Icon name="lucide:users" class="h-4 w-4 text-[#2B3543]" aria-hidden="true" />
              Max {{ room.maxGuests }} {{ room.maxGuests > 1 ? 'Guests' : 'Guest' }}
            </span>

            <span class="inline-flex items-center gap-1.5 rounded-lg bg-[#F8F7F4] px-2.5 py-1.5">
              <Icon name="lucide:bed" class="h-4 w-4 text-[#2B3543]" aria-hidden="true" />
              {{ formattedBeds }}
            </span>
          </div>

          <div v-if="visibleAmenities.length > 0" class="mt-4 flex flex-wrap items-center gap-1.5">
            <span
              v-for="amenity in visibleAmenities"
              :key="amenity"
              class="rounded-md border border-[#E2E6EC] bg-white px-2.5 py-1 text-xs text-gray-600"
            >
              {{ amenity }}
            </span>
            <span
              v-if="remainingAmenitiesCount > 0"
              class="rounded-md bg-[#F8F7F4] px-2.5 py-1 text-xs font-semibold text-[#2B3543]"
            >
              +{{ remainingAmenitiesCount }} more
            </span>
          </div>
        </div>

        <div
          class="mt-5 flex flex-wrap items-end justify-between gap-4 border-t border-[#E2E6EC] pt-4"
        >
          <div>
            <div class="flex items-baseline gap-1.5">
              <span class="font-serif text-2xl font-bold text-[#2B3543]">
                {{ formattedPerNight }}
              </span>
              <span class="text-xs text-gray-500">/ night</span>
            </div>
            <p class="mt-0.5 text-xs text-gray-500">
              Total {{ formattedTotalAmount }} for {{ nights || 1 }}
              {{ (nights || 1) > 1 ? 'nights' : 'night' }} · Taxes & fees included
            </p>
          </div>

          <NuxtLink
            :to="roomDetailsLocation"
            :class="[
              'inline-flex h-10 items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2B3543]/30',
              room.availabilityStatus === 'UNAVAILABLE'
                ? 'border border-[#E2E6EC] bg-[#F8F7F4] text-[#2B3543] hover:bg-[#E2E6EC]/60'
                : 'bg-[#2B3543] text-white hover:bg-[#1e2631]',
            ]"
          >
            <span>View Details</span>
            <Icon name="lucide:arrow-right" class="h-4 w-4" aria-hidden="true" />
          </NuxtLink>
        </div>
      </div>
    </div>
  </article>
</template>