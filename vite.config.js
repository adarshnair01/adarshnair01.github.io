import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages skips files whose names start with "_" (a Jekyll rule), so build
// output must never use such names. public/.nojekyll turns the rule off as well;
// this keeps things working even if that file is ever lost.
const fileName = (chunk) => (chunk.name || 'chunk').replace(/^_+/, '') || 'chunk'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      // Two pages: the work site at / and the personal page at /life/.
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        life: resolve(import.meta.dirname, 'life/index.html'),
      },
      output: {
        chunkFileNames: (chunk) => `assets/${fileName(chunk)}-[hash].js`,
        assetFileNames: (asset) => {
          const base = (asset.names?.[0] || asset.name || 'asset').replace(/^_+/, '')
          return `assets/${base.replace(/\.[^.]+$/, '')}-[hash][extname]`
        },
      },
    },
  },
})
