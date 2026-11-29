<script setup lang="ts">
withDefaults(defineProps<{ label: string; modelValue?: string; type?: string; placeholder?: string; id?: string }>(), { type: 'text' })
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()
</script>
<template><label class="field"><span>{{ label }}</span><input :id="id" :type="type" :value="modelValue" :placeholder="placeholder" @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)" /></label></template>
