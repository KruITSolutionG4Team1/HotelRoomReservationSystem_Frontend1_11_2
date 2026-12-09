<script setup lang="ts">
definePageMeta(
    {layout: false}
)
const isLoadingData = ref(true)
const isDisabledSkeleton = ref(false)
</script>

<template>
<div class="space-y-6 p-6">
    <!-- Controls -->
    <div class="flex flex-wrap gap-3">
      <CommonBaseButton size="sm" @click="isLoadingData = !isLoadingData">
        Toggle Loading ({{ isLoadingData ? 'Loading' : 'Loaded' }})
      </CommonBaseButton>
      <CommonBaseButton
        size="sm"
        variant="outline"
        @click="isDisabledSkeleton = !isDisabledSkeleton"
      >
        Toggle Disabled ({{ isDisabledSkeleton ? 'On' : 'Off' }})
      </CommonBaseButton>
    </div>

    <!-- 1. Wrapper Mode: Card Skeleton -> Real Room Card -->
    <div class="grid gap-4 md:grid-cols-3">
      <CommonLoadingSkeleton
        v-for="item in 3"
        :key="item"
        variant="card"
        :loading="isLoadingData"
        :disabled="isDisabledSkeleton"
      >
        <div class="rounded-xl border border-[#E2E6EC] bg-white p-4 shadow-xs">
          <div class="mb-4 flex h-36 items-center justify-center rounded-lg bg-[#2B3543] text-sm font-medium text-white">
            Room 10{{ item }}
          </div>
          <h4 class="font-semibold text-[#2B3543]">Deluxe King Suite</h4>
          <p class="mt-1 text-xs text-gray-500">City view · Free Wi-Fi · Breakfast included</p>
          <div class="mt-4 flex items-center justify-between">
            <span class="font-bold text-[#1C7A3B]">$120 / night</span>
            <CommonBaseButton size="sm">Book Now</CommonBaseButton>
          </div>
        </div>
      </CommonLoadingSkeleton>
    </div>

    <!-- 2. Standalone List & Text & Shape Presets -->
    <div class="grid gap-6 rounded-xl border border-[#E2E6EC] bg-white p-6 md:grid-cols-2">
      <CommonLoadingSkeleton
        variant="list"
        :lines="3"
        :disabled="isDisabledSkeleton"
      />
      <div class="space-y-4">
        <div class="flex items-center gap-3">
          <CommonLoadingSkeleton variant="circle" width="48px" height="48px" :disabled="isDisabledSkeleton" />
          <div class="flex-1">
            <CommonLoadingSkeleton variant="text" :lines="2" :disabled="isDisabledSkeleton" />
          </div>
        </div>
        <CommonLoadingSkeleton variant="rect" height="80px" rounded="lg" :disabled="isDisabledSkeleton" />
      </div>
    </div>
  </div>
</template>