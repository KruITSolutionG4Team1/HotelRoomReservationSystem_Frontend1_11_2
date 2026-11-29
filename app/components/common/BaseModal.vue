<script setup lang="ts">
defineProps<{ open: boolean; title: string }>()
const emit = defineEmits<{ close: [] }>()
</script>
<template><Teleport to="body"><div v-if="open" class="modal-backdrop" @click.self="emit('close')"><section class="modal" role="dialog" aria-modal="true" :aria-label="title"><header><h2>{{ title }}</h2><button class="icon-button" aria-label="Close" @click="emit('close')">×</button></header><slot /></section></div></Teleport></template>
