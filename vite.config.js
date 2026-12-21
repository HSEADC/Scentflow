import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const root = path.dirname(fileURLToPath(import.meta.url))
const siteBase = process.env.VITE_BASE || '/'

export default defineConfig({
  root,
  base: siteBase,
  plugins: [react()],
  build: {
    rollupOptions: {
      input: [
        path.join(root, 'index.html'),
        path.join(root, 'guide.html'),
        path.join(root, 'about.html'),
        path.join(root, 'styleguide-pshik.html'),
        path.join(root, 'styleguide.html')
      ]
    }
  },
  server: { open: true, port: 5173, strictPort: true }
})
