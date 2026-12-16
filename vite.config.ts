import { createHash } from 'node:crypto'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  // Bootstrap commissioners are compiled in as SHA-256 hashes, so the site's code never contains an email address.
  define: {
    __COMMISSIONER_HASHES__: JSON.stringify(
      (loadEnv(mode, process.cwd()).VITE_COMMISSIONERS ?? '')
        .split(',')
        .map(s => s.trim().toLowerCase())
        .filter(Boolean)
        .map(s => createHash('sha256').update(s).digest('hex')),
    ),
  },
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
  },
  build: {
    // firebase alone is ~570 kB; it is needed on every page and is cached long-term.
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        // Keep the heavy vendor libraries in their own long-cached chunks.
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined
          if (id.includes('firebase') || id.includes('@firebase')) return 'firebase'
          if (id.includes('@mui') || id.includes('@emotion')) return 'mui'
          if (id.includes('/node_modules/react-router') || id.includes('/node_modules/react-dom/') || id.includes('/node_modules/react/') || id.includes('/node_modules/scheduler/')) return 'react'
          return undefined
        },
      },
    },
  },
}))
