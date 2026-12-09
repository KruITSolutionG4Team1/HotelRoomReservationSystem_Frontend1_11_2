<script setup lang="ts">
definePageMeta(
    {layout: false}
)
const roomQuery = ref('')
const guestQuery = ref('')
const isSearching = ref(false)
const lastSearch = ref('None')

const handleSearch = (query: string): void => {
  lastSearch.value = query || '(cleared)'
  isSearching.value = true
  setTimeout(() => {
    isSearching.value = false
  }, 500)
}
</script>

<template>

<div class="space-y-6 p-6">
    <p class="text-xs text-gray-500">
      Last emitted search: <strong class="text-[#2B3543]">{{ lastSearch }}</strong>
    </p>

    <!-- 1. Toolbar live-filter search bar (no button, 300ms debounce) -->
    <CommonSearchBar
      v-model="roomQuery"
      placeholder="Search by room number or type..."
      :loading="isSearching"
      @search="handleSearch"
    />

    <!-- 2. Search bar with label and submit button -->
    <CommonSearchBar
      v-model="guestQuery"
      label="Find Guest Booking"
      placeholder="Enter guest name or reservation ID..."
      show-button
      button-text="Find"
      :loading="isSearching"
      @search="handleSearch"
    />
  </div>

</template>