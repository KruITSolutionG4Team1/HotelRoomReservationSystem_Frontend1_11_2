export const usePagination = (totalItems: Ref<number> | number, pageSize = 10) => {
  const page = ref(1)
  const totalPages = computed(() => Math.max(1, Math.ceil(unref(totalItems) / pageSize)))
  const setPage = (nextPage: number) => { page.value = Math.min(Math.max(1, nextPage), totalPages.value) }
  return { page, totalPages, setPage }
}
