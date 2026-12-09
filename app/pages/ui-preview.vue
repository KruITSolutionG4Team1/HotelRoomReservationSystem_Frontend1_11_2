<script setup lang="ts">
definePageMeta(
    {layout: false}
)
const isUpdatingStatus = ref(false)
</script>

<template>
<div class="space-y-6 p-6">
    <!-- 1. Hotel Room & Booking Status Presets -->
    <div class="flex flex-wrap items-center gap-2.5">
      <CommonStatusBadge status="available" />
      <CommonStatusBadge status="occupied" />
      <CommonStatusBadge status="cleaning" pulse />
      <CommonStatusBadge status="maintenance" />
      <CommonStatusBadge status="confirmed" />
      <CommonStatusBadge status="pending" />
      <CommonStatusBadge status="checked_in" />
      <CommonStatusBadge status="checked_out" />
      <CommonStatusBadge status="cancelled" />
      <CommonStatusBadge status="paid" />
      <CommonStatusBadge status="unpaid" />
      <CommonStatusBadge status="refunded" />
    </div>

    <!-- 2. Custom Icons, Sizes, and Rounded Style -->
    <div class="flex flex-wrap items-center gap-2.5">
      <CommonStatusBadge
        variant="success"
        size="sm"
        icon="material-symbols:check-circle-outline-rounded"
        label="Verified"
      />
      <CommonStatusBadge
        variant="primary"
        size="md"
        rounded="md"
        :dot="false"
        label="VIP Guest"
      />
      <CommonStatusBadge
        variant="warning"
        size="lg"
        icon="material-symbols:schedule-rounded"
        label="Late Check-out"
      />
    </div>

    <!-- 3. Loading & Disabled States -->
    <div class="flex flex-wrap items-center gap-3">
      <CommonStatusBadge
        status="pending"
        :loading="isUpdatingStatus"
        :label="isUpdatingStatus ? 'Syncing...' : 'Pending Sync'"
      />
      <CommonStatusBadge status="available" disabled />
      <CommonBaseButton size="sm" variant="outline" @click="isUpdatingStatus = !isUpdatingStatus">
        Toggle Loading
      </CommonBaseButton>
    </div>
  </div>

</template>