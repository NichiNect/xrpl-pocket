import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2026-07-09',

  app: {
    head: {
      title: 'XRPLPocket',
      meta: [
        { name: 'description', content: 'A modern, non-custodial XRPL wallet.' },
        { name: 'theme-color', content: '#6366f1' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
      ],
    },
  },

  css: [
    '~/assets/css/main.css',
  ],

  modules: [
    '@pinia/nuxt',
    '@vueuse/nuxt',
  ],

  vite: {
    plugins: [
      tailwindcss(),
    ],
    optimizeDeps: {
      include: ['xrpl'],
    },
  },

  routeRules: {
    '/**': {
      headers: {
        'Content-Security-Policy':
          "default-src 'self'; "
          + "script-src 'self' 'unsafe-inline'; "
          + "style-src 'self' 'unsafe-inline'; "
          + "img-src 'self' data: https://xumm.app; "
          + "connect-src 'self' wss: https://xumm.app https://xrpscan.com; "
          + "font-src 'self' data:; "
          + "frame-src 'none'; "
          + "form-action 'none';",
      },
    },
  },
})
