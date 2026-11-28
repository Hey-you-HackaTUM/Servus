import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Two entries: public pages (index.html) and the admin app (admin.html, dev: /admin.html)
  build: {
    rollupOptions: {
      input: ['index.html', 'admin.html'],
    },
  },
  // One shared copy of maplibre-gl for our code and the Leaflet bridge
  optimizeDeps: {
    include: ['maplibre-gl', '@maplibre/maplibre-gl-leaflet'],
  },
  server: {
    // In dev mode, all requests to /api are forwarded to the FastAPI backend.
    proxy: {
      '/api': 'http://localhost:8000',
    },
  },
})
