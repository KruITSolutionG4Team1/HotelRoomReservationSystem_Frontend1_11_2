<script setup lang="ts">
withDefaults(defineProps<{ modelValue?: string; placeholder?: string }>(), { modelValue: '', placeholder: 'Search…' })
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()
</script>
<template><label class="search-field"><span aria-hidden="true">⌕</span><input :value="modelValue" :placeholder="placeholder" @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)" /></label></template>
