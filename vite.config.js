import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const root = path.dirname(fileURLToPath(import.meta.url))
const siteBase = process.env.VITE_BASE || '/'

// GitHub Pages отдаёт 404.html по любому несуществующему адресу, например /Scentflow/a/b.
// Относительные ссылки там сломаются, поэтому при абсолютной базе пишем их от корня сайта.
const errorPageLinks = {
  name: 'error-page-links',
  transformIndexHtml: {
    order: 'post',
    handler(html, { path: pagePath }) {
      if (!pagePath.endsWith('/404.html') || !siteBase.startsWith('/')) return html
      return html.replace(/(<a\b[^>]*?\shref=")(?![a-z][a-z\d+.-]*:|\/|#)([^"]*)"/gi, `$1${siteBase}$2"`)
    }
  }
}

export default defineConfig({
  root,
  base: siteBase,
  plugins: [react(), errorPageLinks],
  build: {
    rollupOptions: {
      input: [
        path.join(root, 'index.html'),
        path.join(root, 'guide.html'),
        path.join(root, 'article.html'),
        path.join(root, 'trend.html'),
        path.join(root, 'aroma.html'),
        path.join(root, 'about.html'),
        path.join(root, '404.html'),
        path.join(root, 'styleguide-pshik.html')
      ]
    }
  },
  server: { open: true, port: 5173, strictPort: true }
})
