import { useAuthStore } from '~/stores/authStore'
import { homeRouteForRole } from '~/utils/navigation'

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
  return homeRouteForRole(role)
}

function rolesForPath(path: string): string[] | undefined {
  return PATH_ROLES.find(
    (rule) =>
      path === rule.prefix ||
      path.startsWith(`${rule.prefix}/`),
  )?.roles
}

export default defineNuxtRouteMiddleware(async (to) => {
  // Prevent redirect loops on error pages.
  if (to.path === '/403' || to.path === '/404') return

  // Allow local preview of UI-only dashboards while the login API is unavailable.
  if (
    import.meta.dev &&
    (to.path === '/superadmin/dashboard' ||
      to.path === '/housekeeping' ||
      to.path.startsWith('/housekeeping/'))
  ) return

  // Hydrate user from token cookie on every route (public pages included),
  // so the public header can show the signed-in account after a reload.
  const auth = useAuthStore()
  if (auth.accessToken && !auth.user) {
    await auth.fetchCurrentUser()
  }

  // Room details use local preview data and are available before login.
  if (to.meta.public === true) return

  const guestOnly = to.meta.guestOnly === true || to.path.startsWith('/auth')
  const metaRoles = to.meta.roles?.map(normalizeRole)

  const roles = metaRoles?.length
    ? metaRoles
    : rolesForPath(to.path)

  const requiresAuth =
    to.meta.requiresAuth === true ||
    Boolean(roles?.length)

  // Public route without auth metadata.
  if (!guestOnly && !requiresAuth) return

  const isAuthed = Boolean(auth.accessToken && auth.user)
  const role = normalizeRole(auth.user?.role)

  // Guest-only routes.
  if (guestOnly) {
    if (!isAuthed) return

    const home = homeFor(role)

    return to.path === home
      ? undefined
      : navigateTo(home)
  }

  // Authenticated-only routes.
  if (!isAuthed) {
    if (to.path === '/auth/login') return

    return navigateTo({
      path: '/auth/login',
      query: {
        redirect: to.fullPath,
      },
    })
  }

  // Check role permissions.
  if (roles?.length && !roles.includes(role)) {
    return navigateTo('/403')
  }
})
