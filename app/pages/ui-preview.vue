<script setup lang="ts">
import type { TableColumn } from '~/components/common/BaseTable.vue'

definePageMeta(
    {layout: false}
)
interface RoomRow {
  id: number
  roomNumber: string
  type: string
  price: number
  status: 'Available' | 'Occupied' | 'Cleaning'
}

const tableLoading = ref(false)
const showEmpty = ref(false)

const columns: TableColumn<RoomRow>[] = [
  { key: 'roomNumber', label: 'Room', width: '100px' },
  { key: 'type', label: 'Room Type' },
  { key: 'price', label: 'Rate / Night', align: 'right' },
  { key: 'status', label: 'Status', align: 'center' },
  { key: 'actions', label: 'Actions', align: 'right' },
]

const rooms = ref<RoomRow[]>([
  { id: 1, roomNumber: '101', type: 'Deluxe King', price: 120, status: 'Available' },
  { id: 2, roomNumber: '204', type: 'Executive Suite', price: 240, status: 'Occupied' },
  { id: 3, roomNumber: '305', type: 'Standard Twin', price: 85, status: 'Cleaning' },
])

const displayedRooms = computed(() => (showEmpty.value ? [] : rooms.value))

const handleRowClick = (row: RoomRow) => {
  console.log('Selected room:', row.roomNumber)
}
</script>

<template>
<CommonBaseTable
    :columns="columns"
    :rows="displayedRooms"
    row-key="id"
    :loading="tableLoading"
    clickable
    striped
    empty-title="No rooms match your filter"
    empty-description="Try clearing your filters or add a new room."
    @row-click="handleRowClick"
  >
    <template #cell-price="{ row }">
      <span class="font-medium text-[#2B3543]">${{ row.price.toFixed(2) }}</span>
    </template>

    <template #cell-status="{ row }">
      <span
        :class="[
          'inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium',
          row.status === 'Available'
            ? 'bg-[#1C7A3B]/10 text-[#1C7A3B]'
            : row.status === 'Occupied'
              ? 'bg-[#2B3543]/10 text-[#2B3543]'
              : 'bg-amber-100 text-amber-800',
        ]"
      >
        {{ row.status }}
      </span>
    </template>

    <template #cell-actions="{ row }">
      <BaseButton size="sm" variant="outline" @click.stop="console.log('Edit', row.id)">
        Edit
      </BaseButton>
    </template>
  </CommonBaseTable>
</template>