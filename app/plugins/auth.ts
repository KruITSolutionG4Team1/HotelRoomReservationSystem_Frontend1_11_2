import { useAuthStore } from '~/stores/authStore'
import type { AuthTokenProvider } from '~/types/api'
import { registerAuthSession } from '~/services/api'

export default defineNuxtPlugin(() => {
  const authStore = useAuthStore()

  const auth: AuthTokenProvider = {
    getAccessToken: () => authStore.accessToken,
    refreshSession: () => authStore.refreshSession(),
    onUnauthorized: async () => {
      await authStore.handleUnauthorized()
    },
  }

  registerAuthSession(auth)

  return {
    provide: {
      auth,
    },
  }
})
