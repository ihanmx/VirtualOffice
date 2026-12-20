/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import { defineConfig, loadEnv, type ProxyOptions } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Dev only: forward /api and /sanctum to the Laravel API so the browser sees one origin
  // (Sanctum's session + XSRF cookies are then first-party on localhost:5173).
  const apiProxyTarget = loadEnv(mode, import.meta.dirname, '').DEV_API_PROXY_TARGET
  const apiProxy: ProxyOptions = {
    target: apiProxyTarget,
    changeOrigin: true,
    secure: false,
    cookieDomainRewrite: '',
  }

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src'),
      },
    },
    server: {
      port: 5173,
      proxy: apiProxyTarget ? { '/api': apiProxy, '/sanctum': apiProxy } : undefined,
    },
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: ['./src/test/setup.ts'],
      css: false,
    },
  }
})
