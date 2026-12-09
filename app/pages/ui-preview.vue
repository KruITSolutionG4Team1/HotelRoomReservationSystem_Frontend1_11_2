<script setup lang="ts">
definePageMeta(
    {layout: false}
)
const today = new Date().toISOString().split('T')[0]
const checkIn = ref(today)
const checkOut = ref('')

// Automatically reset check-out if check-in moves past it
watch(checkIn, (newCheckIn) => {
  if (checkOut.value && newCheckIn && checkOut.value < newCheckIn) {
    checkOut.value = ''
  }
})
</script>

<template>

<div class="grid gap-4 md:grid-cols-2 w-100">
    <CommonDatePicker
      v-model="checkIn"
      label="Check-in Date"
      hint="From 2:00 PM"
      :min="today"
      clearable
      required
    />

    <CommonDatePicker
      v-model="checkOut"
      label="Check-out Date"
      hint="Before 12:00 PM"
      :min="checkIn || today"
      clearable
      required
      :error="!checkOut ? 'Please select a check-out date.' : ''"
    />
  </div>
</template>