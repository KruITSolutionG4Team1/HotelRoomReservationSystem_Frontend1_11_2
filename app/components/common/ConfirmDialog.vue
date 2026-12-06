<script setup lang="ts">
const props = defineProps<{ open: boolean; title: string; message: string }>()
const emit = defineEmits<{ confirm: []; cancel: [] }>()

const visible = computed({
  get: () => props.open,
  set: (value: boolean) => {
    if (!value) emit('cancel')
  },
})
</script>

<template>
  <CommonBaseModal
    v-model="visible"
    :title="title"
  >
    <p>{{ message }}</p>

    <template #actions>
      <CommonBaseButton
        variant="secondary"
        @click="emit('cancel')"
      >
        Cancel
      </CommonBaseButton>
      <CommonBaseButton
        variant="danger"
        @click="emit('confirm')"
      >
        Confirm
      </CommonBaseButton>
    </template>
  </CommonBaseModal>
</template>
