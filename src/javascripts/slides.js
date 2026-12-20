/* AI: Codex, перенос макетов ПШИК в код, README #1 */
const slides = [...document.querySelectorAll('.slides figure')]
const [prev, next] = document.querySelectorAll('.controls button')
let current = 0
function show(index) {
  current = (index + slides.length) % slides.length
  slides.forEach((slide, i) => {
    slide.hidden = current !== i
  })
  document.querySelector('output').textContent =
    current + 1 + ' / ' + slides.length
  history.replaceState(null, '', '#s' + (current + 1))
}
prev.onclick = () => show(current - 1)
next.onclick = () => show(current + 1)
document.querySelector('.slides').onclick = event => {
  if (!event.target.closest('a')) next.click()
}
document.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowRight') next.click()
  if (event.key === 'ArrowLeft') prev.click()
})
show(
  Math.max(
    0,
    slides.findIndex((slide) => '#' + slide.id === location.hash),
  ),
)
