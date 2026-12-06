<script setup lang="ts">
import type { SelectOption } from '~/components/common/BaseSelect.vue';

definePageMeta(
    {layout: false}
)
const roomStatus = ref('')
const isLoadingOptions = ref(false)

const statusOptions: SelectOption[] = [
  { label: 'Available', value: 'available' },
  { label: 'Occupied', value: 'occupied' },
  { label: 'Cleaning', value: 'cleaning' },
  { label: 'Maintenance (Unavailable)', value: 'maintenance', disabled: true },
]
</script>

<template>
    <div class="w-100">
<CommonBaseSelect
    v-model="roomStatus"
    label="Room Status"
    placeholder="Select room status"
    :options="statusOptions"
    :loading="isLoadingOptions"
    
  />
    </div>
</template>