import { useAuthStore } from '../stores/authStore'

export const useAuth = () => {
  const user = useAuthStore()
  const isAuthenticated = computed(() => Boolean(user.value))
  return { user, isAuthenticated }
}
