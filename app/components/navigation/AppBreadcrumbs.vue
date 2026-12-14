<script setup lang="ts">
import type { BreadcrumbItem } from '~/types/navigation'

interface Props {
  items?: BreadcrumbItem[]
  autoFromRoute?: boolean
  showHome?: boolean
  homeLabel?: string
  homeTo?: string
  homeIcon?: string
  separatorIcon?: string
  maxItems?: number
  loading?: boolean
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  items: () => [],
  autoFromRoute: false,
  showHome: true,
  homeLabel: 'Home',
  homeTo: '/',
  homeIcon: '',
  separatorIcon: 'lucide:chevron-right',
  maxItems: 4,
  loading: false,
  disabled: false,
})

const emit = defineEmits<{
  select: [item: BreadcrumbItem]
}>()

const route = useRoute()

interface RenderCrumb {
  key: string
  item?: BreadcrumbItem
  isEllipsis?: boolean
  isCurrent?: boolean
}

const formatSegment = (segment: string): string =>
  decodeURIComponent(segment)
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase())

const resolvedItems = computed<BreadcrumbItem[]>(() => {
  if (props.items.length > 0) return props.items
  if (!props.autoFromRoute) return []

  const segments = route.path.split('/').filter(Boolean)
  let currentPath = ''

  return segments.map((segment, index) => {
    currentPath += `/${segment}`
    return {
      label: formatSegment(segment),
      to: index === segments.length - 1 ? undefined : currentPath,
    }
  })
})

const allItems = computed<BreadcrumbItem[]>(() => {
  const list = [...resolvedItems.value]
  if (props.showHome && list[0]?.to !== props.homeTo) {
    list.unshift({
      label: props.homeLabel,
      to: props.homeTo,
      icon: props.homeIcon || undefined,
    })
  }
  return list
})

const displayedCrumbs = computed<RenderCrumb[]>(() => {
  const list = allItems.value
  const total = list.length
  if (total === 0) return []

  const toRender = (item: BreadcrumbItem, index: number): RenderCrumb => ({
    key: `${item.label}-${item.to ?? index}`,
    item,
    isCurrent: index === total - 1,
  })

  if (props.maxItems >= 3 && total > props.maxItems) {
    const tailCount = Math.max(1, props.maxItems - 2)
    return [
      toRender(list[0]!, 0),
      { key: 'ellipsis', isEllipsis: true },
      ...list.slice(total - tailCount).map((item, offset) =>
        toRender(item, total - tailCount + offset),
      ),
    ]
  }

  return list.map((item, index) => toRender(item, index))
})

const isInteractive = (crumb: RenderCrumb): boolean =>
  Boolean(
    crumb.item?.to &&
      !crumb.isCurrent &&
      !crumb.item.disabled &&
      !props.disabled &&
      !props.loading,
  )

const handleSelect = (crumb: RenderCrumb): void => {
  if (!crumb.item || !isInteractive(crumb)) return
  emit('select', crumb.item)
}
</script>

<template>
  <nav
    aria-label="Breadcrumb"
    :aria-busy="props.loading"
    :aria-disabled="props.disabled"
    :class="[
      'w-full overflow-x-auto',
      props.disabled ? 'pointer-events-none select-none opacity-60' : '',
    ]"
  >
    <ol v-if="props.loading" class="flex items-center gap-2 py-0.5" role="status" aria-label="Loading breadcrumb">
      <li class="h-3.5 w-14 animate-pulse rounded bg-[#E2E6EC]" />
      <li class="h-3 w-3 rounded-full bg-[#E2E6EC]/70" aria-hidden="true" />
      <li class="h-3.5 w-24 animate-pulse rounded bg-[#E2E6EC]" />
      <li class="h-3 w-3 rounded-full bg-[#E2E6EC]/70" aria-hidden="true" />
      <li class="h-3.5 w-28 animate-pulse rounded bg-[#E2E6EC]" />
    </ol>

    <ol v-else-if="displayedCrumbs.length > 0" class="flex flex-nowrap items-center gap-1.5 text-xs">
      <li
        v-for="(crumb, index) in displayedCrumbs"
        :key="crumb.key"
        class="flex min-w-0 shrink-0 items-center gap-1.5"
      >
        <span v-if="index > 0" class="inline-flex shrink-0 text-gray-400" aria-hidden="true">
          <slot name="separator">
            <Icon :name="props.separatorIcon" class="h-3.5 w-3.5" />
          </slot>
        </span>

        <span v-if="crumb.isEllipsis" class="px-1 text-gray-400" aria-hidden="true">
          ...
        </span>

        <NuxtLink
          v-else-if="crumb.item && isInteractive(crumb)"
          :to="crumb.item.to!"
          class="inline-flex max-w-44 items-center gap-1 rounded px-1 py-0.5 font-medium text-gray-500 transition-colors hover:text-[#2B3543] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2B3543]/30"
          @click="handleSelect(crumb)"
        >
          <Icon v-if="crumb.item.icon" :name="crumb.item.icon" class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span class="truncate">{{ crumb.item.label }}</span>
        </NuxtLink>

        <span
          v-else-if="crumb.item"
          :aria-current="crumb.isCurrent ? 'page' : undefined"
          :class="[
            'inline-flex max-w-56 items-center gap-1 px-1 py-0.5',
            crumb.isCurrent ? 'font-semibold text-[#2B3543]' : 'text-gray-400',
          ]"
        >
          <Icon v-if="crumb.item.icon" :name="crumb.item.icon" class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span class="truncate">{{ crumb.item.label }}</span>
        </span>
      </li>
    </ol>
  </nav>
</template>