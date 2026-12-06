<script setup lang="ts">
definePageMeta(
    {layout: false}
)
const currentPage = ref(1)
const pageLoading = ref(false)

const handlePageChange = (page: number) => {
  pageLoading.value = true
  setTimeout(() => {
    pageLoading.value = false
  }, 600)
}
</script>

<template>
<CommonBasePagination
    v-model="currentPage"
    :total-pages="12"
    :total-items="115"
    :page-size="10"
    :loading="pageLoading"
    @change="handlePageChange"
  />
 
</template>