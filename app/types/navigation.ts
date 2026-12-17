export type NavigationRole =
  | 'public'
  | 'customer'
  | 'front-desk'
  | 'housekeeping'
  | 'hotel-admin'
  | 'super-admin'

export type NavBadgeVariant = 'gold' | 'primary' | 'secondary' | 'danger' | 'neutral'

export interface NavItem {
  key: string
  label: string
  to?: string
  icon?: string
  badge?: string | number
  badgeVariant?: NavBadgeVariant
  exact?: boolean
  disabled?: boolean
  external?: boolean
  children?: NavItem[]
}

export interface NavSection {
  key: string
  title?: string
  items: NavItem[]
}

export interface BreadcrumbItem {
  label: string
  to?: string
  icon?: string
  disabled?: boolean
}

export interface UserNavProfile {
  name: string
  email?: string
  roleLabel?: string
  avatar?: string
}

export interface UserMenuItem {
  key: string
  label: string
  to?: string
  icon?: string
  danger?: boolean
  dividerBefore?: boolean
  disabled?: boolean
}

export interface RoleNavigationConfig {
  role: NavigationRole
  portalTitle: string
  portalSubtitle: string
  homeRoute: string
  sections: NavSection[]
  sidebarFooterItems: NavItem[]
  userMenu: UserMenuItem[]
}