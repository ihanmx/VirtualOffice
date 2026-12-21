/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import { defineConfig, loadEnv, type ProxyOptions } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Dev only: forward /api and /sanctum to the Laravel API so the browser sees one origin
  // (Sanctum's session + XSRF cookies are then first-party on localhost:5173).
  const devEnv = loadEnv(mode, import.meta.dirname, '')
  const apiProxyTarget = devEnv.DEV_API_PROXY_TARGET
  const apiProxy: ProxyOptions = {
    target: apiProxyTarget,
    changeOrigin: true,
    secure: false,
    cookieDomainRewrite: '',
  }
  // Dev only: the world server accepts WebSockets only from the web app's own origin, so
  // ws://localhost:5173/world is forwarded with that Origin (set VITE_WORLD_WS_URL to it).
  const worldProxyTarget = devEnv.DEV_WORLD_PROXY_TARGET
  const worldProxy: ProxyOptions = {
    target: worldProxyTarget,
    ws: true,
    changeOrigin: true,
    secure: false,
    rewrite: (url) => url.replace(/^\/world\/?/, '/'),
    configure: (proxy) => {
      proxy.on('proxyReqWs', (request) => {
        if (apiProxyTarget) request.setHeader('Origin', new URL(apiProxyTarget).origin)
      })
    },
  }
  const proxy: Record<string, ProxyOptions> = {
    ...(apiProxyTarget ? { '/api': apiProxy, '/sanctum': apiProxy } : {}),
    ...(worldProxyTarget ? { '/world': worldProxy } : {}),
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
      proxy,
    },
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: ['./src/test/setup.ts'],
      css: false,
    },
  }
})
