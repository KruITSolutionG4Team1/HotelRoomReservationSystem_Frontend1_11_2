<script setup lang="ts">
withDefaults(defineProps<{ label: string; modelValue?: string; options: { label: string; value: string }[] }>(), { modelValue: '' })
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()
</script>
<template><label class="field"><span>{{ label }}</span><select :value="modelValue" @change="emit('update:modelValue', ($event.target as HTMLSelectElement).value)"><option v-for="option in options" :key="option.value" :value="option.value">{{ option.label }}</option></select></label></template>
