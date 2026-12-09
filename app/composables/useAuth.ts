import { useAuthStore } from '../stores/authStore'

export const useAuth = () => {
  const store = useAuthStore()
  const user = computed(() => store.user)
  const isAuthenticated = computed(() => store.isAuthenticated)
  return { user, isAuthenticated }
}
