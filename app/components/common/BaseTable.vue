<script setup lang="ts" generic="T extends object">
export type ColumnAlign = 'left' | 'center' | 'right'

export interface TableColumn<TItem = Record<string, unknown>> {
  key: (keyof TItem & string) | (string & {})
  label: string
  align?: ColumnAlign
  width?: string
  headerClass?: string
  cellClass?: string
}

interface Props {
  columns: TableColumn<T>[]
  rows: T[]
  rowKey?: keyof T & string
  loading?: boolean
  skeletonRows?: number
  disabled?: boolean
  clickable?: boolean
  striped?: boolean
  emptyTitle?: string
  emptyDescription?: string
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  skeletonRows: 5,
  disabled: false,
  clickable: false,
  striped: false,
  emptyTitle: 'No records found',
  emptyDescription: 'There are currently no items to display.',
})

const emit = defineEmits<{
  rowClick: [row: T, index: number]
}>()

const isInactive = computed(() => props.disabled || props.loading)

const alignClasses: Record<ColumnAlign, string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
}

const getRowKey = (row: T, index: number): string | number => {
  if (!props.rowKey) return index
  const value = (row as Record<string, unknown>)[props.rowKey]
  return typeof value === 'string' || typeof value === 'number' ? value : index
}

const getCellValue = (row: T, key: string): unknown => {
  const value = (row as Record<string, unknown>)[key]
  return value ?? '—'
}

const handleRowClick = (row: T, index: number): void => {
  if (!props.clickable || isInactive.value) return
  emit('rowClick', row, index)
}
</script>

<template>
  <div
    :aria-busy="props.loading"
    :aria-disabled="props.disabled"
    :class="[
      'overflow-hidden rounded-xl border border-[#E2E6EC] bg-white shadow-xs transition-opacity',
      props.disabled ? 'pointer-events-none opacity-60' : '',
    ]"
  >
    <div class="overflow-x-auto">
      <table class="min-w-full divide-y divide-[#E2E6EC] text-sm">
        <!-- Header -->
        <thead class="bg-[#F8F7F4]">
          <tr>
            <th
              v-for="col in props.columns"
              :key="col.key"
              scope="col"
              :style="col.width ? { width: col.width } : undefined"
              :class="[
                'whitespace-nowrap px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#2B3543]',
                alignClasses[col.align ?? 'left'],
                col.headerClass,
              ]"
            >
              <slot :name="`header-${col.key}`" :column="col">
                {{ col.label }}
              </slot>
            </th>
          </tr>
        </thead>

        <!-- Body -->
        <tbody class="divide-y divide-[#E2E6EC] bg-white">
          <!-- Loading State -->
          <template v-if="props.loading">
            <slot name="loading" :columns="props.columns" :rows="props.skeletonRows">
              <tr
                v-for="rowIndex in props.skeletonRows"
                :key="`skeleton-${rowIndex}`"
                aria-hidden="true"
              >
                <td
                  v-for="(col, colIndex) in props.columns"
                  :key="col.key"
                  class="px-4 py-3.5"
                >
                  <div
                    :class="[
                      'h-4 animate-pulse rounded bg-gray-200',
                      colIndex === 0 ? 'w-3/4' : 'w-full',
                    ]"
                  />
                </td>
              </tr>
            </slot>
          </template>

          <!-- Empty State -->
          <tr v-else-if="!props.rows.length">
            <td :colspan="props.columns.length" class="px-6 py-12 text-center">
              <slot name="empty">
                <div class="flex flex-col items-center justify-center">
                  <div class="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#F8F7F4] text-[#2B3543]/60">
                    <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 9.776c.112-.017.227-.026.344-.026h15.812c.117 0 .232.009.344.026m-16.5 0a2.25 2.25 0 0 0-1.883 2.542l.857 6a2.25 2.25 0 0 0 2.227 1.932H19.05a2.25 2.25 0 0 0 2.227-1.932l.857-6a2.25 2.25 0 0 0-1.883-2.542m-16.5 0V6A2.25 2.25 0 0 1 6 3.75h3.879a1.5 1.5 0 0 1 1.06.44l2.122 2.12a1.5 1.5 0 0 0 1.06.44H18A2.25 2.25 0 0 1 20.25 9v.776" />
                    </svg>
                  </div>
                  <p class="text-sm font-semibold text-[#2B3543]">{{ props.emptyTitle }}</p>
                  <p class="mt-1 max-w-sm text-xs text-gray-500">{{ props.emptyDescription }}</p>
                </div>
              </slot>
            </td>
          </tr>

          <!-- Data Rows -->
          <tr
            v-for="(row, rowIndex) in props.rows"
            v-else
            :key="getRowKey(row, rowIndex)"
            :class="[
              'transition-colors',
              props.striped && rowIndex % 2 === 1 ? 'bg-[#F8F7F4]/50' : 'bg-white',
              props.clickable && !isInactive
                ? 'cursor-pointer hover:bg-[#F8F7F4]'
                : 'hover:bg-gray-50/70',
            ]"
            @click="handleRowClick(row, rowIndex)"
          >
            <td
              v-for="col in props.columns"
              :key="col.key"
              :class="[
                'whitespace-nowrap px-4 py-3.5 text-gray-700',
                alignClasses[col.align ?? 'left'],
                col.cellClass,
              ]"
            >
              <slot
                :name="`cell-${col.key}`"
                :row="row"
                :value="getCellValue(row, col.key)"
                :index="rowIndex"
              >
                {{ getCellValue(row, col.key) }}
              </slot>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>