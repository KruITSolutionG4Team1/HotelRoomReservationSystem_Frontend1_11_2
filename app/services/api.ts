export const apiFetch = <T>(path: string, options: Parameters<typeof $fetch<T>>[1] = {}) => {
  const config = useRuntimeConfig()
  return $fetch<T>(path, { baseURL: config.public.apiBase || undefined, ...options })
}
