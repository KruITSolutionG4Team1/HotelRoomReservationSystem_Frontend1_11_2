import { useAuthStore } from '~/stores/authStore'
import type { AuthTokenProvider } from '~/types/api'

export default defineNuxtPlugin(() => {
  const authStore = useAuthStore()

  const auth: AuthTokenProvider = {
    getAccessToken: () => authStore.accessToken,
    onUnauthorized: async () => {
      await authStore.handleUnauthorized()
    },
  }

  return {
    provide: {
      auth,
    },
  }
})