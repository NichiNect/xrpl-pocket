import { defineConfig } from 'vitest/config'
import { resolve } from 'path'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '~': resolve(__dirname, 'app'),
      '@': resolve(__dirname, 'app'),
    },
  },
  test: {
    globals: true,
    environment: 'happy-dom',
    setupFiles: ['./test/setup.ts'],
    include: ['test/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['app/services/**', 'app/stores/**', 'app/composables/**', 'app/components/**', 'app/types/**'],
      exclude: [
        'app/services/connector/types.ts',
        'app/services/connector/index.ts',
        'app/services/encryption/index.ts',
        'app/services/storage/index.ts',
        'app/services/wallet/index.ts',
        'app/types/index.ts',
      ],
      thresholds: {
        lines: 50,
        functions: 50,
        branches: 40,
        statements: 50,
      },
    },
  },
})
