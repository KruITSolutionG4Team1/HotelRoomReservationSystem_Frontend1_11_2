import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  modules: ['@pinia/nuxt', '@nuxt/icon/module'],
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  css: ['~/assets/styles/main.css'],
  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || 'http://localhost:8000/api/v1',
      apiWithCredentials: process.env.NUXT_PUBLIC_API_WITH_CREDENTIALS === 'true',    },
  },
  typescript: {
    strict: true,
  },
  routeRules: {
    '/': { redirect: '/customer/home' },
  },
  vite: {
    plugins: [
      tailwindcss(),
    ],
  },
})