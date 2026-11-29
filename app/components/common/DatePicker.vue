<script setup lang="ts">
const props = defineProps<{ label: string; modelValue?: string }>()
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()
</script>
<template><label class="field"><span>{{ label }}</span><input type="date" :value="props.modelValue" @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)" /></label></template>
