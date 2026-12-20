/* AI: Codex, адаптация структуры Vite и проверок, README #2 */
import { fileURLToPath } from 'node:url'
import { resolve, relative, sep } from 'node:path'
import { defineConfig } from 'vite'
import { pages } from './scripts/pages.mjs'

const root = fileURLToPath(new URL('./src/', import.meta.url))
const outDir = resolve(root, '../docs')

function pageChunksPlugin() {
  return {
    name: 'page-chunks',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const file = relative(root, ctx.filename).split(sep).join('/')
        const chunks = pages[file]
        if (!chunks) return html
        return {
          html,
          tags: chunks.map((src) => ({
            tag: 'script',
            attrs: { type: 'module', src },
            injectTo: 'body',
          })),
        }
      },
    },
  }
}

export default defineConfig({
  root,
  base: process.env.VITE_BASE || './',
  plugins: [pageChunksPlugin()],
  build: {
    outDir,
    emptyOutDir: true,
    rollupOptions: {
      input: Object.keys(pages).map((file) => resolve(root, file)),
    },
  },
})
