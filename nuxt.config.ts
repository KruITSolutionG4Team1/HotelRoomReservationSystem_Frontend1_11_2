import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  modules: ['@pinia/nuxt', '@nuxt/icon/module'],
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  css: ['~/assets/styles/main.css'],
  runtimeConfig: {
    public: {
      apiBaseUrl: process.env.NUXT_PUBLIC_API_BASE_URL || 'http://localhost:8000',
      apiAuthMode: process.env.NUXT_PUBLIC_API_AUTH_MODE || 'bearer',
    }
  },
  routeRules: {
    '/': { redirect: '/customer/home' },
  },
  vite: {
    plugins: [
      tailwindcss(),
    ],
  },
});
