<script setup lang="ts">
defineProps<{ page: number; pages: number }>()
const emit = defineEmits<{ change: [page: number] }>()
</script>
<template><nav class="pagination" aria-label="Pagination"><button class="button button-secondary" :disabled="page <= 1" @click="emit('change', page - 1)">Previous</button><span>Page {{ page }} of {{ pages }}</span><button class="button button-secondary" :disabled="page >= pages" @click="emit('change', page + 1)">Next</button></nav></template>
