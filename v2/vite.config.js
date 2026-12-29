import { originDefinition } from './pwa/origin.js'
import { defineConfig } from 'vite'
import tailwind from '@tailwindcss/vite'

export default defineConfig({
  define: originDefinition(),
  plugins: [tailwind()],
  server: { host: '127.0.0.1', port: 5174, strictPort: true },
  preview: {
    host: '127.0.0.1', port: 4174, strictPort: true,
    headers: {
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "frame-ancestors 'none'",
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    },
  },
  build: { assetsInlineLimit: 0, license: { fileName: 'third-party.txt' } },
})
