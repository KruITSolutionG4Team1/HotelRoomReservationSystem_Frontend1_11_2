import type { BreadcrumbItem } from '~/types/navigation'

declare module '#app' {
  interface PageMeta {
    roles?: string[]
    pageTitle?: string
    pageSubtitle?: string
    showSearch?: boolean
    searchPlaceholder?: string
    showNotifications?: boolean
    topBadge?: string
    topBadgeVariant?: 'gold' | 'success' | 'neutral'
    breadcrumbs?: BreadcrumbItem[]
    fullBleed?: boolean
    secureCheckout?: boolean
    brandSubtitle?: string
    authHeadline?: string
    authDescription?: string
    maxWidthClass?: string
  }
}

export {}