import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  css: ['~/assets/styles/main.css'],
  runtimeConfig: {
    public: {
      apiBase: '',
    },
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
