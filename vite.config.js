import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const siteUrl = (env.VITE_SITE_URL || 'https://www.patugofarms.com').replace(/\/$/, '')
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Fills __SITE_URL__ in index.html (canonical and social-share image need absolute URLs).
      { name: 'site-url', transformIndexHtml: (html) => html.replaceAll('__SITE_URL__', siteUrl) },
    ],
    resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
    build: { chunkSizeWarningLimit: 600 },
    test: { environment: 'jsdom', setupFiles: ['./src/test/setup.js'], include: ['src/**/*.test.{js,jsx}'], globals: true },
  }
})
