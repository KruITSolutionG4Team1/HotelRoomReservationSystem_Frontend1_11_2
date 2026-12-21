<script setup lang="ts">
// Temporary mock data for check-in and check-out
const stayInformation = [
  {
    id: 1,
    icon: 'lucide:log-in',
    title: 'Check-in',
    time: '3:00 PM',
    description: 'From 3:00 PM onwards'
  },
  {
    id: 2,
    icon: 'lucide:log-out',
    title: 'Check-out',
    time: '12:00 PM',
    description: 'Before 12:00 PM'
  }
]

// Temporary hotel policy mock data
const policies = [
  {
    id: 1,
    icon: 'lucide:calendar-x',
    title: 'Cancellation Policy',
    description:
      'Free cancellation up to 48 hours before arrival. Late cancellation charges may apply.'
  },
  {
    id: 2,
    icon: 'lucide:cigarette-off',
    title: 'Smoking Policy',
    description:
      'Smoking is prohibited inside guest rooms and indoor public areas.'
  },
  {
    id: 3,
    icon: 'lucide:paw-print',
    title: 'Pet Policy',
    description:
      'Pets are not permitted inside guest rooms.'
  },
  {
    id: 4,
    icon: 'lucide:credit-card',
    title: 'Payment Policy',
    description:
      'Payment requirements depend on the selected room and reservation conditions.'
  },
  {
    id: 5,
    icon: 'lucide:bed-double',
    title: 'Children & Extra Beds',
    description:
      'Extra beds are subject to availability and may incur additional charges.'
  }
]
</script>

<template>
  <section
    class="bg-[#f5f3ee] py-14"
    aria-labelledby="policies-heading"
  >
    <div class="mx-auto max-w-7xl px-6 lg:px-10">

      <!-- Section Header -->
      <div class="mb-8">

        <p
          class="mb-2 text-xs uppercase
                 tracking-widest text-gray-500"
        >
          Guest Information
        </p>

        <h2
          id="policies-heading"
          class="font-serif text-3xl font-semibold
                 text-[#233548] lg:text-4xl"
        >
          Good to Know Before Your Stay
        </h2>

        <p class="mt-3 text-sm text-gray-600">
          Everything you need to know for a
          comfortable and seamless stay.
        </p>

      </div>

      <!-- Check-in and Check-out Information -->
      <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">

        <article
          v-for="item in stayInformation"
          :key="item.id"
          class="rounded-xl border border-gray-200
                 bg-white p-6"
        >

          <!-- Icon -->
          <div
            class="mb-4 flex h-12 w-12
                   items-center justify-center
                   rounded-lg bg-[#fcebd3]
                   text-[#927345]"
          >
            <Icon
              :name="item.icon"
              size="24"
              aria-hidden="true"
            />
          </div>

          <!-- Title -->
          <h3 class="text-sm font-medium text-gray-500">
            {{ item.title }}
          </h3>

          <!-- Time -->
          <p
            class="mt-2 font-serif text-3xl
                   font-semibold text-[#233548]"
          >
            {{ item.time }}
          </p>

          <!-- Description -->
          <p class="mt-2 text-sm text-gray-600">
            {{ item.description }}
          </p>

        </article>

      </div>

      <!-- Hotel Policies -->
      <div class="mt-10">

        <h3
          class="mb-5 font-serif text-2xl
                 font-semibold text-[#233548]"
        >
          Hotel Policies
        </h3>

        <!-- Policies Accordion -->
        <div class="space-y-3">

          <details
            v-for="policy in policies"
            :key="policy.id"
            class="group rounded-xl border
                   border-gray-200 bg-white"
          >

            <!-- Policy Heading -->
            <summary
              class="flex cursor-pointer list-none
                     items-center justify-between
                     gap-4 rounded-xl p-5
                     hover:bg-gray-50
                     focus-visible:outline-2
                     focus-visible:outline-[#233548]"
            >

              <div class="flex items-center gap-3">

                <Icon
                  :name="policy.icon"
                  size="20"
                  class="shrink-0 text-[#927345]"
                  aria-hidden="true"
                />

                <span
                  class="text-sm font-semibold
                         text-[#233548]"
                >
                  {{ policy.title }}
                </span>

              </div>

              <!-- Expand / Collapse Icon -->
              <Icon
                name="lucide:chevron-down"
                size="18"
                class="shrink-0 text-gray-500
                       transition-transform
                       group-open:rotate-180"
                aria-hidden="true"
              />

            </summary>

            <!-- Policy Description -->
            <div class="border-t border-gray-100 p-5">

              <p
                class="text-sm leading-relaxed
                       text-gray-600"
              >
                {{ policy.description }}
              </p>

            </div>

          </details>

        </div>

      </div>

    </div>
  </section>
</template>
