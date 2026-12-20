/* AI: Codex, адаптация структуры Vite и проверок, README #2 */
import { readdirSync } from 'node:fs'

const files = readdirSync(new URL('../src/', import.meta.url), {
  recursive: true,
})
export const pages = Object.fromEntries(
  files
    .filter((file) => file.endsWith('.html'))
    .map((file) => [
      file.replaceAll('\\', '/'),
      [
        '/javascripts/allStyles.js',
        file.endsWith('presentation.html')
          ? '/javascripts/slides.js'
          : '/javascripts/index.js',
      ],
    ]),
)
