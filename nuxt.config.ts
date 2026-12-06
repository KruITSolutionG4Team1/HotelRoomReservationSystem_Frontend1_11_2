
import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  modules: ['@pinia/nuxt', '@nuxt/icon/module'],
  compatibilityDate: "2025-07-15",

  devtools: {
    enabled: true,
  },

  modules: ["@nuxt/icon"],

  // API Configuration
  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || "",
    },
  },

  // Google Fonts
  app: {
    head: {
      link: [
        {
          rel: "preconnect",
          href: "https://fonts.googleapis.com",
        },
        {
          rel: "preconnect",
          href: "https://fonts.gstatic.com",
          crossorigin: "",
        },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Playfair+Display:wght@600;700&display=swap",
        },
      ],
    },
  },

  // CSS
  css: ["~/assets/styles/main.css"],

  // Route Rules
  routeRules: {
    "/": {
      redirect: "/auth/login",
    },
  },

  // Tailwind CSS
  vite: {
    plugins: [tailwindcss()],
  },
});
