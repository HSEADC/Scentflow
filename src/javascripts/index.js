/* AI: Codex, перенос макетов ПШИК в код, README #1 */
const menu = document.querySelector('.toggle')
function closeMenu() {
  menu?.setAttribute('aria-expanded', 'false')
}
menu?.addEventListener('click', () => {
  menu.setAttribute(
    'aria-expanded',
    String(menu.getAttribute('aria-expanded') !== 'true'),
  )
})
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeMenu()
})
document.querySelector('nav')?.addEventListener('click', closeMenu)

const key = 'pshik:saved'
const saved = new Set(JSON.parse(localStorage.getItem(key) || '[]'))
const slug = (href) => new URL(href).pathname.split('/').pop()
const save = document.querySelector('.save')
if (save) {
  const name = slug(location.href)
  function render() {
    save.setAttribute('aria-pressed', String(saved.has(name)))
    save.textContent = saved.has(name) ? 'Сохранено ✓' : 'Сохранить'
  }
  render()
  save.addEventListener('click', () => {
    if (saved.has(name)) saved.delete(name)
    else saved.add(name)
    localStorage.setItem(key, JSON.stringify([...saved]))
    render()
  })
}
const library = document.querySelector('.saved')
if (library) {
  for (const link of library.querySelectorAll('a'))
    link.hidden = !saved.has(slug(link.href))
  library.querySelector('p').hidden = !!library.querySelector('a:not([hidden])')
}
document.querySelector('form')?.addEventListener('submit', (event) => {
  event.preventDefault()
  event.target.reset()
  document.querySelector('[role=status]').textContent =
    'Демо завершено. Рассылка пока не подключена, адрес не сохранён.'
})
