import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  if (mode === 'production') {
    const apiBaseUrl = (env.VITE_API_BASE_URL ?? '').trim()
    if (!apiBaseUrl) {
      throw new Error('VITE_API_BASE_URL must be set to the deployed CarryGo backend URL for production builds.')
    }
    let parsedApiUrl: URL
    try {
      parsedApiUrl = new URL(apiBaseUrl)
    } catch {
      throw new Error('VITE_API_BASE_URL must be a valid backend origin, without an /api path.')
    }
    if (!['http:', 'https:'].includes(parsedApiUrl.protocol) || parsedApiUrl.pathname !== '/' || parsedApiUrl.search || parsedApiUrl.hash) {
      throw new Error('VITE_API_BASE_URL must be a backend origin, without an /api path, query, or fragment.')
    }
  }

  return {
    plugins: [react(), tailwindcss()],
    server: {
      host: '127.0.0.1',
      port: 5174,
      strictPort: true,
      proxy: {
        '/api': {
          target: 'http://localhost:8080',
          changeOrigin: true,
          configure: (proxy) => {
            proxy.on('proxyReq', (proxyRequest) => {
              proxyRequest.removeHeader('origin')
            })
          },
        },
      },
    },
  }
})
