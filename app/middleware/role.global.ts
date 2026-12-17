import { useAuthStore } from '~/stores/authStore'

const ROLE_HOME: Record<string, string> = {
  CUSTOMER: '/customer/home',
  FRONT_DESK: '/frontdesk/dashboard',
  HOUSEKEEPING: '/housekeeping/dashboard',
  HOTEL_ADMIN: '/admin/dashboard',
  SUPER_ADMIN: '/superadmin/dashboard',
}

const PATH_ROLES: Array<{ prefix: string; roles: string[] }> = [
  { prefix: '/superadmin', roles: ['SUPER_ADMIN'] },
  { prefix: '/admin', roles: ['HOTEL_ADMIN', 'SUPER_ADMIN'] },
  { prefix: '/frontdesk', roles: ['FRONT_DESK'] },
  { prefix: '/housekeeping', roles: ['HOUSEKEEPING'] },
  { prefix: '/customer', roles: ['CUSTOMER'] },
]

function normalizeRole(role?: string | null): string {
  return (role ?? '').toUpperCase().replace(/^ROLE_/, '')
}

function homeFor(role?: string | null): string {
  return ROLE_HOME[normalizeRole(role)] ?? '/customer/home'
}

function rolesForPath(path: string): string[] | undefined {
  return PATH_ROLES.find(
    (rule) => path === rule.prefix || path.startsWith(`${rule.prefix}/`),
  )?.roles
}

export default defineNuxtRouteMiddleware(async (to) => {
  // Never guard the error/fallback routes: prevents redirect loops.
  if (to.path === '/403' || to.path === '/404') return

  // Room details use local preview data and are available before login.
  if (to.meta.public === true) return

  const guestOnly = to.meta.guestOnly === true || to.path.startsWith('/auth')
  const metaRoles = to.meta.roles?.map(normalizeRole)
  const roles = metaRoles?.length ? metaRoles : rolesForPath(to.path)
  const requiresAuth = to.meta.requiresAuth === true || Boolean(roles?.length)

  // Public route without auth metadata.
  if (!guestOnly && !requiresAuth) return

  const auth = useAuthStore()

  // Hydrate the user from the token cookie on hard reload / direct URL.
  if (auth.accessToken && !auth.user) {
    await auth.fetchCurrentUser()
  }

  const isAuthed = Boolean(auth.accessToken && auth.user)
  const role = normalizeRole(auth.user?.role)

  // Guest-only routes (login/register): send logged-in users to their dashboard.
  if (guestOnly) {
    if (!isAuthed) return
    const home = homeFor(role)
    return to.path === home ? undefined : navigateTo(home)
  }

  // Authenticated-only routes.
  if (!isAuthed) {
    if (to.path === '/auth/login') return
    return navigateTo({ path: '/auth/login', query: { redirect: to.fullPath } })
  }

  // Role-specific routes: wrong role -> 403 (which is excluded above, so no loop).
  if (roles?.length && !roles.includes(role)) {
    return navigateTo('/403')
  }
})
