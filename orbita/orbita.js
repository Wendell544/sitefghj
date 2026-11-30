/* Órbita · zero dependências. A rolagem escolhe; o JS troca classes; o CSS acende. */
const G = 500, MAX = 470, still = matchMedia('(prefers-reduced-motion: reduce)')
const glide = (top) => window.scrollTo({ top, behavior: still.matches ? 'auto' : 'smooth' })
// mount(seção, scrollTo?) → desliga()
export function mount(root, scrollTo = glide) {
  if (!root || root.dataset.orbita) return () => {}
  root.dataset.orbita = 1
  const items = [...root.querySelectorAll('.orbita__item')], stages = [...root.querySelectorAll('.o-stage')]
  const n = items.length, ac = new AbortController(), opt = { signal: ac.signal }
  const btn = (i) => items[i]?.querySelector('button')
  let cur = -1, ticking = false
  // a lista manda: data-h (altura %) e o nome desenham o SVG
  items.forEach((li, i) => {
    const s = stages[i], ry = ((parseFloat(li.dataset.h) || 100) * MAX) / 200, t = s?.querySelector('.o-name')
    li.classList.remove('is-on')
    s?.classList.remove('is-on')
    s?.querySelectorAll('ellipse:not(.o-pool)').forEach((e) => (e.setAttribute('ry', ry), e.setAttribute('cy', G - ry)))
    if (!t) return
    t.setAttribute('y', G - ry)
    t.textContent = li.querySelector('.orbita__label')?.textContent || t.textContent
  })
  const set = (i) => {
    if (i === cur) return
    for (const e of [items[cur], stages[cur]]) e?.classList.remove('is-on')
    btn(cur)?.removeAttribute('aria-current')
    for (const e of [items[i], stages[i]]) e?.classList.add('is-on')
    btn((cur = i))?.setAttribute('aria-current', 'step')
  }
  // mede só no requestAnimationFrame
  const box = () => {
    const r = root.getBoundingClientRect()
    return [r.top, Math.max(1, r.height - innerHeight)]
  }
  const update = () => {
    ticking = false
    const [top, travel] = box()
    set(Math.min(n - 1, Math.max(0, Math.floor((-top / travel) * n))))
  }
  const request = () => ticking || ((ticking = true), requestAnimationFrame(update))
  const go = (i) => {
    const [top, travel] = box()
    scrollTo(scrollY + top + (travel * (i + 0.5)) / n)
  }
  for (const type of ['scroll', 'resize']) addEventListener(type, request, { passive: true, ...opt })
  items.forEach((li, i) => {
    const b = btn(i)
    stages[i]?.addEventListener('click', () => go(i), opt)
    for (const type of ['click', 'focus']) b?.addEventListener(type, () => go(i), opt)
    // setas giram; do último volta ao primeiro
    b?.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
      if (!d) return
      e.preventDefault()
      btn((i + d + n) % n)?.focus()
    }, opt)
  })
  root.style.setProperty('--orbita-n', n)
  root.classList.add('is-live')
  update()
  return () => (ac.abort(), root.classList.remove('is-live'), delete root.dataset.orbita)
}
document.querySelectorAll('.orbita').forEach((el) => mount(el))
