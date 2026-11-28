import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // In dev mode, all requests to /api are forwarded to the FastAPI backend.
    proxy: {
      '/api': 'http://localhost:8000',
    },
  },
})
