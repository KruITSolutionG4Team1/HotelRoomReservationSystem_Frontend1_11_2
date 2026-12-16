
<script setup lang="ts">
interface Policy {
  title: string
  description: string
  icon: string
}

withDefaults(
  defineProps<{
    checkIn?: string
    checkOut?: string
    cancellation?: string
    smoking?: string
    pets?: string
    children?: string
    policies?: Policy[]
  }>(),
  {
    checkIn: 'From 2:00 PM',
    checkOut: 'Before 12:00 PM',
    cancellation: 'Free cancellation up to 24 hours before check-in.',
    smoking: 'Smoking is not permitted inside the room.',
    pets: 'Pets are not allowed.',
    children: 'Children are welcome. Extra beds are subject to availability.',
    policies: () => [
      {
        title: 'Cancellation Policy',
        description: 'Free cancellation up to 24 hours before check-in.',
        icon: 'lucide:calendar-check',
      },
      {
        title: 'Smoking Policy',
        description: 'Smoking is not permitted inside the room.',
        icon: 'lucide:ban',
      },
      {
        title: 'Pet Policy',
        description: 'Pets are not allowed in this room.',
        icon: 'lucide:paw-print',
      },
      {
        title: 'Children Policy',
        description: 'Children are welcome. Extra beds are subject to availability.',
        icon: 'lucide:baby',
      },
    ],
  },
)
</script>

<template>
  <section class="rounded-2xl bg-white p-6 shadow-sm">
    <!-- Header -->
    <div class="mb-6">
      <p class="text-xs font-semibold uppercase tracking-[0.2em] text-[#b08b52]">
        Before Your Stay
      </p>

      <h2 class="mt-2 text-2xl font-semibold text-[#172b43]">
        Room Policies
      </h2>

      <p class="mt-2 text-sm leading-6 text-gray-500">
        Please review the important information and conditions
        before making your reservation.
      </p>
    </div>

    <!-- Check-in / Check-out -->
    <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <div class="flex items-center gap-4 rounded-xl bg-[#f8f7f2] p-4">
        <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#b08b52]">
          <Icon name="lucide:log-in" class="h-5 w-5" />
        </div>

        <div>
          <p class="text-xs text-gray-500">Check-in</p>
          <p class="mt-1 font-semibold text-[#172b43]">
            {{ checkIn }}
          </p>
        </div>
      </div>

      <div class="flex items-center gap-4 rounded-xl bg-[#f8f7f2] p-4">
        <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#b08b52]">
          <Icon name="lucide:log-out" class="h-5 w-5" />
        </div>

        <div>
          <p class="text-xs text-gray-500">Check-out</p>
          <p class="mt-1 font-semibold text-[#172b43]">
            {{ checkOut }}
          </p>
        </div>
      </div>
    </div>

    <!-- Other Policies -->
    <div class="mt-6 divide-y divide-[#eeeae1]">
      <div
        v-for="policy in policies"
        :key="policy.title"
        class="flex items-start gap-4 py-4 first:pt-0 last:pb-0"
      >
        <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#f8f7f2] text-[#b08b52]">
          <Icon :name="policy.icon" class="h-5 w-5" />
        </div>

        <div>
          <h3 class="text-sm font-semibold text-[#172b43]">
            {{ policy.title }}
          </h3>

          <p class="mt-1 text-sm leading-6 text-gray-500">
            {{ policy.description }}
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
