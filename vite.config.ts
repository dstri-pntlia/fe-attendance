import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
  },
  test: {
    environment: 'jsdom',

    environmentOptions: { jsdom: { url: 'http://api.test/' } },
    setupFiles: ['./tests/setup.ts'],
    css: false,

    env: { VITE_API_BASE_URL: 'http://api.test/api/v1' },
  },
})
