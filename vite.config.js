import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'https://gongo-server-164690127399.asia-south1.run.app',
        changeOrigin: true,
        secure: true,
      },
    },
  },
})

