




<script setup lang="ts">
definePageMeta(
    {layout: false}
)


const showModal = ref(false)
const modalLoading = ref(false)
const roomNumber = ref('')

const handleSave = () => {
  modalLoading.value = true
  setTimeout(() => {
    modalLoading.value = false
    showModal.value = false
  }, 1500)
}
</script>

<template>
<CommonBaseButton @click="showModal = true">Open Modal</CommonBaseButton>

  <CommonBaseModal
    v-model="showModal"
    title="Add New Room"
    description="Enter the room details for StayZen HOTEL."
    size="md"
    :loading="modalLoading"
  >
    <div class="space-y-4">
      <BaseInput
        v-model="roomNumber"
        label="Room Number"
        placeholder="e.g. 304"
        required
      />
    </div>

    <template #actions="{ close }">
      <CommonBaseButton variant="outline" :disabled="modalLoading" @click="close">
        Cancel
      </CommonBaseButton>
      <CommonBaseButton variant="primary" :loading="modalLoading" @click="handleSave">
        Save Room
      </CommonBaseButton>
    </template>
  </CommonBaseModal>
</template>