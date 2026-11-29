<script setup lang="ts">
defineProps<{ open: boolean; title: string; message: string }>()
const emit = defineEmits<{ confirm: []; cancel: [] }>()
</script>
<template><CommonBaseModal :open="open" :title="title" @close="emit('cancel')"><p>{{ message }}</p><div class="dialog-actions"><CommonBaseButton variant="secondary" @click="emit('cancel')">Cancel</CommonBaseButton><CommonBaseButton variant="danger" @click="emit('confirm')">Confirm</CommonBaseButton></div></CommonBaseModal></template>
