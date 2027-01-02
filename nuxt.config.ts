import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  modules: ['@pinia/nuxt', '@nuxt/icon/module'],
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  css: ['~/assets/styles/main.css'],
  runtimeConfig: {
    public: {
      apiBaseUrl: process.env.NUXT_PUBLIC_API_BASE_URL || 'http://localhost:8000/api/v1',
      apiTimeout: Number(process.env.NUXT_PUBLIC_API_TIMEOUT || 30000),
      apiWithCredentials: process.env.NUXT_PUBLIC_API_WITH_CREDENTIALS === 'true',
      roomSearchMock: process.env.NUXT_PUBLIC_ROOM_SEARCH_MOCK === 'true',
      hotelAdminMock: process.env.NUXT_PUBLIC_HOTEL_ADMIN_MOCK === 'true',
      turnstileSiteKey: process.env.NUXT_PUBLIC_TURNSTILE_SITE_KEY || '',
    },
  },
  typescript: {
    strict: true,
    tsConfig: {
      compilerOptions: {
        skipLibCheck: true,
      },
    },
  },
  routeRules: {
    '/': { redirect: '/customer/home' },
    '/customer/my-bookings': { redirect: '/customer/bookings' },
  },
  vite: {
    plugins: [
      tailwindcss(),
    ],
  },
})