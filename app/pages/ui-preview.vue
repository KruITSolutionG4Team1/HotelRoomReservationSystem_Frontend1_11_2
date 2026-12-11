<script setup lang="ts">
definePageMeta(
    {layout: false}
)
const isDividerLoading = ref(false)
const isDividerDisabled = ref(false)
</script>

<template>
<section class="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
    <!-- Controls -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <h2 class="text-lg font-semibold text-[#2B3543]">BaseDivider Preview</h2>
      <div class="flex flex-wrap gap-2">
        <CommonBaseButton
          size="sm"
          variant="outline"
          @click="isDividerLoading = !isDividerLoading"
        >
          Loading: {{ isDividerLoading ? 'On' : 'Off' }}
        </CommonBaseButton>
        <CommonBaseButton
          size="sm"
          variant="outline"
          @click="isDividerDisabled = !isDividerDisabled"
        >
          Disabled: {{ isDividerDisabled ? 'On' : 'Off' }}
        </CommonBaseButton>
      </div>
    </div>

    <!-- 1. Horizontal Variants & Label Alignments -->
    <CommonBaseCard
      title="Horizontal Dividers"
      subtitle="Solid, dashed, dotted, and labeled section breaks"
    >
      <p class="text-sm text-gray-600">Guest Contact Information</p>
      <CommonBaseDivider
        :loading="isDividerLoading"
        :disabled="isDividerDisabled"
      />

      <CommonBaseDivider
        label="OR"
        variant="solid"
        :loading="isDividerLoading"
        :disabled="isDividerDisabled"
      />

      <CommonBaseDivider
        label="Room Preferences"
        label-align="left"
        variant="dashed"
        tone="strong"
        :loading="isDividerLoading"
        :disabled="isDividerDisabled"
      />

      <CommonBaseDivider
        label="End of Summary"
        label-align="right"
        variant="dotted"
        :loading="isDividerLoading"
        :disabled="isDividerDisabled"
      />

      <!-- Custom Slot Divider -->
      <CommonBaseDivider
        :loading="isDividerLoading"
        :disabled="isDividerDisabled"
      >
        <span class="inline-flex items-center gap-1.5 text-xs font-medium text-[#2B3543]">
          <Icon name="material-symbols:hotel-outline-rounded" class="h-4 w-4" aria-hidden="true" />
          StayZen Policies
        </span>
      </CommonBaseDivider>
    </CommonBaseCard>

    <!-- 2. Responsive Booking Strip: Horizontal on Mobile -> Vertical on sm+ -->
    <CommonBaseCard
      title="Responsive Orientation Pattern"
      subtitle="Stacks cleanly on mobile and splits vertically on larger screens"
    >
      <div class="flex flex-col sm:flex-row sm:items-center">
        <div class="flex-1 py-1">
          <p class="text-xs text-gray-500">Check-in</p>
          <p class="text-sm font-semibold text-[#2B3543]">12 Dec 2026 · 2:00 PM</p>
        </div>

        <CommonBaseDivider
          orientation="horizontal"
          spacing="sm"
          class="sm:hidden"
          :loading="isDividerLoading"
          :disabled="isDividerDisabled"
        />
        <CommonBaseDivider
          orientation="vertical"
          spacing="md"
          class="hidden sm:inline-block"
          :loading="isDividerLoading"
          :disabled="isDividerDisabled"
        />

        <div class="flex-1 py-1">
          <p class="text-xs text-gray-500">Check-out</p>
          <p class="text-sm font-semibold text-[#2B3543]">15 Dec 2026 · 12:00 PM</p>
        </div>

        <CommonBaseDivider
          orientation="horizontal"
          spacing="sm"
          class="sm:hidden"
          :loading="isDividerLoading"
          :disabled="isDividerDisabled"
        />
        <CommonBaseDivider
          orientation="vertical"
          spacing="md"
          class="hidden sm:inline-block"
          :loading="isDividerLoading"
          :disabled="isDividerDisabled"
        />

        <div class="flex-1 py-1">
          <p class="text-xs text-gray-500">Total Stay</p>
          <p class="text-sm font-semibold text-[#1C7A3B]">3 Nights · $840</p>
        </div>
      </div>
    </CommonBaseCard>
  </section>
</template>