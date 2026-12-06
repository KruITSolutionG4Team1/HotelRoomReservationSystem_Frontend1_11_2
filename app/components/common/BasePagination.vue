<script setup lang="ts">
export type PageItem = number | 'ellipsis'

interface Props {
  totalPages: number
  totalItems?: number
  pageSize?: number
  showInfo?: boolean
  disabled?: boolean
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  pageSize: 10,
  showInfo: true,
  disabled: false,
  loading: false,
})

const currentPage = defineModel<number>({ default: 1 })

const emit = defineEmits<{
  change: [page: number]
}>()

const isInactive = computed(() => props.disabled || props.loading)

const visiblePages = computed<PageItem[]>(() => {
  const total = props.totalPages
  const current = currentPage.value

  if (total <= 0) return []
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1)
  }

  if (current <= 3) {
    return [1, 2, 3, 4, 'ellipsis', total]
  }

  if (current >= total - 2) {
    return [1, 'ellipsis', total - 3, total - 2, total - 1, total]
  }

  return [1, 'ellipsis', current - 1, current, current + 1, 'ellipsis', total]
})

const startItem = computed(() => {
  if (!props.totalItems || props.totalItems <= 0) return 0
  return (currentPage.value - 1) * props.pageSize + 1
})

const endItem = computed(() => {
  if (!props.totalItems || props.totalItems <= 0) return 0
  return Math.min(currentPage.value * props.pageSize, props.totalItems)
})

const goToPage = (page: number): void => {
  if (isInactive.value) return
  if (page < 1 || page > props.totalPages || page === currentPage.value) return

  currentPage.value = page
  emit('change', page)
}
</script>

<template>
  <div
    v-if="props.totalPages > 1 || (props.showInfo && props.totalItems !== undefined)"
    :aria-busy="props.loading"
    class="flex flex-col items-center justify-between gap-3 sm:flex-row"
  >
    <!-- ព័ត៌មានសង្ខេបចំនួនទិន្នន័យ (Optional Info) -->
    <div
      v-if="props.showInfo && props.totalItems !== undefined"
      class="text-xs text-gray-500 sm:text-sm"
    >
      <slot
        name="info"
        :start="startItem"
        :end="endItem"
        :total="props.totalItems"
      >
        Showing <span class="font-medium text-[#2B3543]">{{ startItem }}</span>
        to <span class="font-medium text-[#2B3543]">{{ endItem }}</span>
        of <span class="font-medium text-[#2B3543]">{{ props.totalItems }}</span> results
      </slot>
    </div>

    <!-- ប៊ូតុងប្តូរទំព័រ (Pagination Controls) -->
    <nav
      v-if="props.totalPages > 1"
      aria-label="Pagination"
      class="flex items-center gap-1"
    >
      <!-- Previous -->
      <button
        type="button"
        :disabled="isInactive || currentPage <= 1"
        aria-label="Previous page"
        :class="[
          'inline-flex h-9 items-center justify-center rounded-lg border border-[#E2E6EC] bg-white px-3 text-sm font-medium text-[#2B3543] transition-colors focus:outline-none focus:ring-2 focus:ring-[#2B3543]/30',
          isInactive || currentPage <= 1
            ? 'cursor-not-allowed opacity-50'
            : 'cursor-pointer hover:bg-gray-50',
        ]"
        @click="goToPage(currentPage - 1)"
      >
        <slot name="prev">Previous</slot>
      </button>

      <!-- Page Numbers / Ellipsis -->
      <template v-for="(item, index) in visiblePages" :key="`${item}-${index}`">
        <span
          v-if="item === 'ellipsis'"
          class="inline-flex h-9 w-9 select-none items-center justify-center text-sm text-gray-400"
          aria-hidden="true"
        >
          ...
        </span>

        <button
          v-else
          type="button"
          :disabled="isInactive"
          :aria-current="item === currentPage ? 'page' : undefined"
          :class="[
            'inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-3 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#2B3543]/30',
            item === currentPage
              ? 'bg-[#2B3543] text-white'
              : 'border border-transparent text-gray-700 hover:bg-gray-100',
            isInactive ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
          ]"
          @click="goToPage(item)"
        >
          <span
            v-if="props.loading && item === currentPage"
            class="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent"
            aria-hidden="true"
          />
          <span v-else>{{ item }}</span>
        </button>
      </template>

      <!-- Next -->
      <button
        type="button"
        :disabled="isInactive || currentPage >= props.totalPages"
        aria-label="Next page"
        :class="[
          'inline-flex h-9 items-center justify-center rounded-lg border border-[#E2E6EC] bg-white px-3 text-sm font-medium text-[#2B3543] transition-colors focus:outline-none focus:ring-2 focus:ring-[#2B3543]/30',
          isInactive || currentPage >= props.totalPages
            ? 'cursor-not-allowed opacity-50'
            : 'cursor-pointer hover:bg-gray-50',
        ]"
        @click="goToPage(currentPage + 1)"
      >
        <slot name="next">Next</slot>
      </button>
    </nav>
  </div>
</template>