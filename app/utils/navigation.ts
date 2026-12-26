import type {
  NavItem,
  NavigationRole,
  RoleNavigationConfig,
} from '~/types/navigation'

export const PUBLIC_NAV_ITEMS: NavItem[] = [
  { key: 'home', label: 'Home', to: '/customer/home', exact: true },
  { key: 'rooms', label: 'Rooms', to: '/customer/room-list' },
  { key: 'about', label: 'About Us', to: '/about' },
 { key: 'contact', label: 'Contact', to: '/customer/home#contact' },
]

export const CUSTOMER_NAV_ITEMS: NavItem[] = [
  { key: 'home', label: 'Home', to: '/customer/home', exact: true },
  { key: 'rooms', label: 'Rooms', to: '/customer/room-list' },
  { key: 'bookings', label: 'My Bookings', to: '/customer/my-bookings' },
  { key: 'profile', label: 'My Profile', to: '/customer/my-profile' },
]

const createStaffFooterItems = (profileRoute: string): NavItem[] => [
  { key: 'profile', label: 'My Profile', to: profileRoute, icon: 'lucide:user-circle' },
  { key: 'logout', label: 'Logout', icon: 'lucide:power' },
]

export const ROLE_NAVIGATION: Record<NavigationRole, RoleNavigationConfig> = {
  public: {
    role: 'public',
    portalTitle: 'StayZen HOTEL',
    portalSubtitle: 'Boutique Hotel & Suites',
    homeRoute: '/customer/home',
    sections: [{ key: 'public-main', items: PUBLIC_NAV_ITEMS }],
    sidebarFooterItems: [],
    userMenu: [
      { key: 'login', label: 'Login', to: '/auth/login', icon: 'lucide:log-in' },
      { key: 'register', label: 'Register', to: '/auth/register', icon: 'lucide:user-plus' },
    ],
  },

  customer: {
    role: 'customer',
    portalTitle: 'StayZen HOTEL',
    portalSubtitle: 'Boutique Hotel & Suites',
    homeRoute: '/customer/home',
    sections: [{ key: 'customer-main', items: CUSTOMER_NAV_ITEMS }],
    sidebarFooterItems: [],
    userMenu: [
      { key: 'bookings', label: 'My Bookings', to: '/customer/my-bookings', icon: 'lucide:calendar-check' },
      { key: 'services', label: 'Pre-check-in & Services', to: '/customer/pre-check-in', icon: 'lucide:concierge-bell' },
      { key: 'notifications', label: 'Notifications & Reviews', to: '/customer/notifications', icon: 'lucide:bell' },
      { key: 'profile', label: 'My Profile', to: '/customer/my-profile', icon: 'lucide:user-circle' },
      { key: 'logout', label: 'Sign Out', icon: 'lucide:power', danger: true, dividerBefore: true },
    ],
  },

  'front-desk': {
    role: 'front-desk',
    portalTitle: 'StayZen HOTEL',
    portalSubtitle: 'Front Desk',
    homeRoute: '/frontdesk/dashboard',
    sections: [
      {
        key: 'front-desk-core',
        items: [
          { key: 'dashboard', label: 'Dashboard', to: '/frontdesk/dashboard', icon: 'lucide:layout-grid', exact: true },
          { key: 'room-availability', label: 'Room Availability', to: '/frontdesk/room-availability', icon: 'lucide:calendar-days' },
          { key: 'create-reservation', label: 'Create Reservation', to: '/frontdesk/create-reservation', icon: 'lucide:plus-circle' },
          { key: 'reservations', label: 'Reservations', to: '/frontdesk/reservations', icon: 'lucide:book-open' },
          { key: 'check-in', label: 'Check-in', to: '/frontdesk/check-in', icon: 'lucide:log-in' },
          { key: 'check-out', label: 'Check-out', to: '/frontdesk/check-out', icon: 'lucide:log-out' },
          { key: 'payments', label: 'Payments', to: '/frontdesk/payments', icon: 'lucide:credit-card' },
          { key: 'receipts', label: 'Receipts', to: '/frontdesk/receipts', icon: 'lucide:receipt' },
        ],
      },
      {
        key: 'front-desk-service',
        items: [
          { key: 'guest-requests', label: 'Guest Requests', to: '/frontdesk/guest-requests', icon: 'lucide:concierge-bell', badgeVariant: 'gold' },
        ],
      },
    ],
    sidebarFooterItems: createStaffFooterItems('/frontdesk/my-profile'),
    userMenu: [
      { key: 'profile', label: 'My Profile', to: '/frontdesk/my-profile', icon: 'lucide:user-circle' },
      { key: 'logout', label: 'Logout', icon: 'lucide:power', danger: true, dividerBefore: true },
    ],
  },

  housekeeping: {
    role: 'housekeeping',
    portalTitle: 'StayZen HOTEL',
    portalSubtitle: 'Housekeeping',
    homeRoute: '/housekeeping/dashboard',
    sections: [
      {
        key: 'housekeeping-core',
        items: [
          { key: 'dashboard', label: 'Dashboard', to: '/housekeeping/dashboard', icon: 'lucide:layout-grid', exact: true },
          { key: 'rooms', label: 'Room Status', to: '/housekeeping/room-status', icon: 'lucide:bed-double' },
          { key: 'tasks', label: 'Cleaning Tasks', to: '/housekeeping/cleaning-tasks', icon: 'lucide:columns-3', badge: 'P2', badgeVariant: 'gold' },
          { key: 'completed', label: 'Completed Tasks', to: '/housekeeping/completed-tasks', icon: 'lucide:check-square' },
        ],
      },
    ],
    sidebarFooterItems: createStaffFooterItems('/housekeeping/my-profile'),
    userMenu: [
      { key: 'profile', label: 'My Profile', to: '/housekeeping/my-profile', icon: 'lucide:user-circle' },
      { key: 'logout', label: 'Logout', icon: 'lucide:power', danger: true, dividerBefore: true },
    ],
  },

  'hotel-admin': {
    role: 'hotel-admin',
    portalTitle: 'StayZen HOTEL',
    portalSubtitle: 'Hotel Admin',
    homeRoute: '/admin/dashboard',
    sections: [
      {
        key: 'admin-core',
        items: [
          { key: 'dashboard', label: 'Dashboard', to: '/admin/dashboard', icon: 'lucide:layout-grid', exact: true },
          { key: 'hotel-info', label: 'Hotel Information', to: '/admin/hotel-information', icon: 'lucide:building-2' },
          { key: 'room-types', label: 'Room Types', to: '/admin/room-types', icon: 'lucide:layers' },
          { key: 'room-management', label: 'Room Management', to: '/admin/room-management', icon: 'lucide:bed-double' },
          { key: 'staff-management', label: 'Staff Management', to: '/admin/staff-management', icon: 'lucide:users' },
          { key: 'reservations', label: 'Reservations', to: '/admin/reservations', icon: 'lucide:book-open' },
          { key: 'payments', label: 'Payments', to: '/admin/payments', icon: 'lucide:credit-card' },
        ],
      },
      {
        key: 'admin-requests',
        items: [
          { key: 'refund-requests', label: 'Refund Requests', to: '/admin/refund-requests', icon: 'lucide:rotate-ccw', badgeVariant: 'gold' },
          { key: 'guest-requests', label: 'Guest Requests', to: '/admin/guest-requests', icon: 'lucide:concierge-bell' },
          { key: 'reports', label: 'Reports', to: '/admin/reports', icon: 'lucide:bar-chart-3' },
        ],
      },
    ],
    sidebarFooterItems: createStaffFooterItems('/admin/my-profile'),
    userMenu: [
      { key: 'profile', label: 'My Profile', to: '/admin/my-profile', icon: 'lucide:user-circle' },
      { key: 'logout', label: 'Logout', icon: 'lucide:power', danger: true, dividerBefore: true },
    ],
  },

  'super-admin': {
    role: 'super-admin',
    portalTitle: 'StayZen HOTEL',
    portalSubtitle: 'Super Admin',
    homeRoute: '/superadmin/dashboard',
    sections: [
      {
        key: 'super-core',
        items: [
          { key: 'dashboard', label: 'Dashboard', to: '/superadmin/dashboard', icon: 'lucide:layout-grid', exact: true },
          { key: 'admin-accounts', label: 'Admin Accounts', to: '/superadmin/admin-accounts', icon: 'lucide:user-cog' },
          { key: 'system-settings', label: 'System Settings', to: '/superadmin/system-settings', icon: 'lucide:settings' },
          { key: 'email-config', label: 'Email Configuration', to: '/superadmin/email-configuration', icon: 'lucide:mail' },
          { key: 'payment-config', label: 'Payment Configuration', to: '/superadmin/payment-configuration', icon: 'lucide:credit-card' },
          { key: 'audit-logs', label: 'Audit Logs', to: '/superadmin/audit-logs', icon: 'lucide:scroll-text' },
          { key: 'reports', label: 'Reports', to: '/superadmin/reports', icon: 'lucide:bar-chart-3' },
        ],
      },
    ],
    sidebarFooterItems: createStaffFooterItems('/superadmin/my-profile'),
    userMenu: [
      { key: 'profile', label: 'My Profile', to: '/superadmin/my-profile', icon: 'lucide:user-circle' },
      { key: 'logout', label: 'Logout', icon: 'lucide:power', danger: true, dividerBefore: true },
    ],
  },
}

export const getRoleNavigation = (role: NavigationRole): RoleNavigationConfig => {
  return ROLE_NAVIGATION[role]
}

// Portal role → display label used in header user menus
export const ROLE_LABELS: Record<string, string> = {
  CUSTOMER: 'Guest',
  FRONT_DESK: 'Front Desk',
  HOUSEKEEPING: 'Housekeeping',
  HOTEL_ADMIN: 'Hotel Admin',
  SUPER_ADMIN: 'Super Admin',
  STAFF: 'Staff',
}

// Portal role (as shown in auth/role guards) → navigation config key
export const PORTAL_ROLE_NAV: Record<string, NavigationRole> = {
  CUSTOMER: 'customer',
  FRONT_DESK: 'front-desk',
  HOUSEKEEPING: 'housekeeping',
  HOTEL_ADMIN: 'hotel-admin',
  SUPER_ADMIN: 'super-admin',
}

// Home route for an authenticated user's role (accepts ROLE_-prefixed values too)
export const homeRouteForRole = (role?: string | null): string => {
  const normalized = (role ?? '').toUpperCase().replace(/^ROLE_/, '')
  const navKey = PORTAL_ROLE_NAV[normalized]
  return navKey ? ROLE_NAVIGATION[navKey].homeRoute : '/customer/home'
}