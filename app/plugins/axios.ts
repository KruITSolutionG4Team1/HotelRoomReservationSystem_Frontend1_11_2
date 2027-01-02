import { useApi } from '~/services/api'

// Single API client for the whole app (base URL resolution, bearer token,
// 401 refresh-and-retry, normalized errors) — see app/services/api.ts.
export default defineNuxtPlugin(() => {
  const api = useApi()

  return {
    provide: {
      api,
    },
  }
})
