/* AI: Codex, адаптация структуры Vite и проверок, README #2 */
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { pages } from './pages.mjs'
import postcss from 'postcss'

const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../src',
)

// Собираем файлы папки, включая вложенные папки.
function getFiles(directory) {
  const files = []
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name)
    if (entry.isDirectory()) files.push(...getFiles(file))
    else files.push(file)
  }
  return files
}

function checkLink(file, reference) {
  if (!reference || /^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(reference)) return
  const local = decodeURIComponent(reference.split(/[?#]/)[0])
  const target = local.startsWith('/')
    ? path.join(root, local)
    : path.resolve(path.dirname(file), local)
  if (!existsSync(target))
    throw new Error(`Нет файла: ${path.relative(root, file)} → ${reference}`)
}

for (const name of Object.keys(pages)) {
  const file = path.join(root, name)
  const source = readFileSync(file, 'utf8')
  for (const match of source.matchAll(/(?:src|href)="([^"]+)"/g))
    checkLink(file, match[1])
}
for (const file of getFiles(path.join(root, 'stylesheets'))) {
  if (!file.endsWith('.css')) continue
  const source = readFileSync(file, 'utf8')
  postcss.parse(source, { from: file })
  for (const match of source.matchAll(/url\(\s*['"]?([^'"\s)]+)/g))
    checkLink(file, match[1])
}
console.log(
  `Готово: ${Object.keys(pages).length} страниц, CSS и локальные ссылки проверены.`,
)
