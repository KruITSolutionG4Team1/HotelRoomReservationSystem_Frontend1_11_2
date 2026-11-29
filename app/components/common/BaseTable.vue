<script setup lang="ts">
defineProps<{ columns: { key: string; label: string }[]; rows: Record<string, string | number>[] }>()
</script>
<template><div class="table-wrap"><table><thead><tr><th v-for="column in columns" :key="column.key">{{ column.label }}</th></tr></thead><tbody><tr v-for="(row, index) in rows" :key="index"><td v-for="column in columns" :key="column.key">{{ row[column.key] }}</td></tr><tr v-if="!rows.length"><td :colspan="columns.length" class="muted">No records found.</td></tr></tbody></table></div></template>
