import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api/auth': {
        target: 'http://localhost:8086',
        changeOrigin: true
      },
      '/api/v1/auth': {
        target: 'http://localhost:8086',
        changeOrigin: true
      },
      '/api/v1/flights': {
        target: 'http://localhost:8082',
        changeOrigin: true,
        rewrite: (path) => path.replace('/api/v1/flights', '/flights')
      },
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true
      }
    }
  }
})
