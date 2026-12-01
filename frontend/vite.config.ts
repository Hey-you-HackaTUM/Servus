import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // NADUDA_BACKEND in .env.local points the dev server to a backend on another address
  const backend = loadEnv(mode, process.cwd(), 'NADUDA_').NADUDA_BACKEND ?? 'http://localhost:8080'
  const proxy = { '/api': backend }

  return {
    plugins: [react()],
    // Two entries: the public pages (index.html) and the quest desk (admin.html, dev: /admin.html)
    build: {
      rollupOptions: {
        input: ['index.html', 'admin.html'],
        // The generated *.zod.ts files hold the limits of every input next to full validation schemas.
        // The pages only read the limits, so the schemas (and with them the zod library) are left out.
        treeshake: { manualPureFunctions: ['zod'] },
      },
    },
    // The backend does not serve the pages; while developing and in the preview, /api is forwarded to it.
    server: { proxy },
    preview: { proxy },
  }
})
