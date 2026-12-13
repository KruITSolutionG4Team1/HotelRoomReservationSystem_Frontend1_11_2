<script setup lang="ts">
import ToastContainer from '~/components/common/ToastContainer.vue'
import RoomSearchForm from './components/customer/RoomSearchForm.vue';
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <ToastContainer />
  <RoomSearchForm/>
</template>