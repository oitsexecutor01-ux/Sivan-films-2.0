import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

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

// singlefile: the code is one index.html. Pictures, videos and the showroom stay separate files in dist/assets.
export default defineConfig({
  base: './',
  plugins: [treeShapesOnly, react(), tailwindcss(), viteSingleFile()],
  optimizeDeps: { exclude: ['ez-tree-shapes', '@dgreenheck/ez-tree'] },
  server: { proxy: { '/api': 'http://localhost:4000' } }, // the Sivan Films backend, for the forms
  build: { chunkSizeWarningLimit: 9000 },
})
