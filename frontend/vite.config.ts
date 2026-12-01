import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { BRAND } from './src/shared/lib/brand.ts'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // NADUDA_BACKEND in .env.local points the dev server to a backend on another address
  const backend = loadEnv(mode, process.cwd(), 'NADUDA_').NADUDA_BACKEND ?? 'http://localhost:8080'
  const proxy = { '/api': backend }

  return {
    plugins: [
      react(),
      // the product's name is written once, in src/shared/lib/brand.ts; the titles of the two HTML pages take it from there
      { name: 'brand-in-titles', transformIndexHtml: (html: string) => html.replaceAll('%BRAND%', BRAND) },
    ],
    // Two entries: the public pages (index.html) and the quest desk (admin.html, dev: /admin.html)
    build: {
      rollupOptions: {
        input: ['index.html', 'admin.html'],
        // The generated *.zod.ts files hold the limits of every input next to full validation schemas.
        // The pages only read the limits, so the schemas (and with them the zod library) are left out.
        treeshake: { manualPureFunctions: ['zod'] },
      },
    },
    // One copy of MapLibre GL for our code and for the layer that puts it into Leaflet (the worker address is set on it)
    optimizeDeps: { include: ['maplibre-gl', '@maplibre/maplibre-gl-leaflet'] },
    // The backend does not serve the pages; while developing and in the preview, /api is forwarded to it.
    server: { proxy },
    preview: { proxy },
  }
})
