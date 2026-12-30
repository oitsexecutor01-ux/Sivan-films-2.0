import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const file = (p) => fileURLToPath(new URL(p, import.meta.url))

// The tree generator ships with 4 MB of pictures. We only want its shapes, and bring our own leaves and bark.
const treeShapesOnly = {
  name: 'tree-shapes-only',
  enforce: 'pre',
  resolveId(id, from) {
    if (id === 'ez-tree-shapes') return file('./node_modules/@dgreenheck/ez-tree/src/lib/tree.js')
    if (id === './textures' && from?.replaceAll('\\', '/').includes('/ez-tree/src/lib/')) return file('./src/landscape/noTreeTextures.js')
  },
}

// Code and pictures of the building go to dist/app, with a new name whenever they change, so browsers may keep them.
// Photos, videos and the showroom stay in dist/assets under their own names.
export default defineConfig({
  base: './',
  plugins: [treeShapesOnly, react(), tailwindcss()],
  optimizeDeps: { exclude: ['ez-tree-shapes', '@dgreenheck/ez-tree'] },
  server: { proxy: { '/api': 'http://localhost:4000' } }, // the Sivan Films backend, for the forms
  build: { assetsDir: 'app', chunkSizeWarningLimit: 9000 },
})
