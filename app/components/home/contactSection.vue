<script setup lang="ts">
// Temporary hotel contact mock data
const contact = {
  title: 'Plan Your Stay With Us',
  address: 'Phnom Penh, Cambodia',
  phone: '+855 12 345 678',
  email: 'contact@example.com'
}

</script>

<template>
  <section
    id="contact"
  class="scroll-mt-24 bg-[#f5f3ee] pb-14"
  aria-labelledby="contact-heading"
  >
    <div class="mx-auto max-w-7xl px-6 lg:px-10">

      <!-- Contact Container -->
      <div
        class="flex flex-col gap-6 rounded-xl
               bg-[#233548] px-6 py-8 text-white
               md:flex-row md:items-center
               md:justify-between lg:px-12 lg:py-10"
      >

        <!-- Contact Information -->
        <div>

          <!-- Heading -->
          <h2
            id="contact-heading"
            class="font-serif text-2xl font-semibold
                   text-white"
          >
            {{ contact.title }}
          </h2>

          <!-- Address and Phone -->
          <div
            class="mt-3 flex flex-wrap items-center
                   gap-x-2 gap-y-1 text-sm
                   leading-relaxed text-gray-300"
          >
            <span>{{ contact.address }}</span>

            <span class="hidden sm:inline">·</span>

            <span>
              Reservations Desk: {{ contact.phone }}
            </span>
          </div>

          <!-- Hotel Email -->
          <p class="mt-1 text-sm text-gray-300">
            {{ contact.email }}
          </p>

        </div>

        <!-- Check Availability Button -->
        <NuxtLink
          to="/customer/room-list"
          class="inline-flex shrink-0 items-center
                 justify-center gap-3 rounded-md
                 bg-[#d6c3a0] px-6 py-3
                 text-sm font-medium text-[#233548]
                 transition-colors hover:bg-[#c5b08b]"
        >
          Check Availability

          <Icon
            name="lucide:arrow-right"
            size="16"
            aria-hidden="true"
          />
        </NuxtLink>

      </div>

    </div>
  </section>
</template>