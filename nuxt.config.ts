export default defineNuxtConfig({
  compatibilityDate: '2026-07-09',

  app: {
    head: {
      title: 'XRPLPocket',
      meta: [
        { name: 'description', content: 'A modern, non-custodial XRPL wallet.' },
        { name: 'theme-color', content: '#ffffff' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
      ],
    },
  },

  modules: [
    '@pinia/nuxt',
    '@vueuse/nuxt',
  ],

  vite: {
    optimizeDeps: {
      include: ['xrpl'],
    },
  },
})
