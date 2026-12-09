<script setup lang="ts">
definePageMeta(
    {layout: false}
)
import type { TableColumn } from '~/components/common/BaseTable.vue'

interface BookingRow {
  id: number
  guest: string
  room: string
  status: string
}

const isRefreshing = ref(false)

const columns: TableColumn<BookingRow>[] = [
  { key: 'guest', label: 'Guest' },
  { key: 'room', label: 'Room' },
  { key: 'status', label: 'Status' },
]

const handleCreateRoom = (): void => {
  isRefreshing.value = true
  setTimeout(() => {
    isRefreshing.value = false
  }, 1000)
}

const resetFilters = (): void => {
  console.log('Filters cleared')
}
</script>

<template>
<div class="space-y-6 p-6">
    <!-- Standalone bordered empty state with action -->
    <CommonEmptyState
      bordered
      icon="material-symbols:bed-outline-rounded"
      title="No rooms added yet"
      description="Start by adding your first room to manage availability and rates in StayZen HOTEL."
      action-label="Add First Room"
      :loading="isRefreshing"
      @action="handleCreateRoom"
    />

    <!-- Inside BaseTable #empty slot -->
    <CommonBaseTable :columns="columns" :rows="[]">
      <template #empty>
        <CommonEmptyState
          size="sm"
          icon="material-symbols:search-off-rounded"
          title="No bookings match your search"
          description="Try adjusting your date range or clearing the room filter."
          action-label="Clear Filters"
          action-variant="outline"
          @action="resetFilters"
        />
      </template>
    </CommonBaseTable>
  </div>
</template>