// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  // Modules
  modules: [
    '@pinia/nuxt',
    '@nuxtjs/tailwindcss'
  ],

  // CSS
  css: [
    'vuetify/lib/styles/main.sass',
    '@mdi/font/css/materialdesignicons.min.css',
    '~/assets/css/main.css'
  ],

  // Build configuration
  build: {
    transpile: ['vuetify']
  },

  // Runtime configuration
  runtimeConfig: {
    // Private keys (only available on server-side)
    stripeSecretKey: process.env.STRIPE_SECRET_KEY,
    jwtSecret: process.env.JWT_SECRET || 'your-secret-key',

    // Public keys (exposed to client-side)
    public: {
      stripePublishableKey: process.env.STRIPE_PUBLISHABLE_KEY
    }
  },

  // Vite configuration
  vite: {
    define: {
      'process.env.DEBUG': false,
    },
  },

  // Nitro configuration for server-side features
  nitro: {
    plugins: ['~/server/plugins/database.ts']
  }
})
