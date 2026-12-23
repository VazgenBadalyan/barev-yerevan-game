import { winter } from './season.js'

const seenKey = 'yerevan.firstWalk.v1'

// Show the controls on an ordinary first arrival only. Let the first game
// input through, so dismissing the welcome never costs a move or a click.
export function firstWalk(hud) {
  if (new URLSearchParams(location.search).has('start') || location.hash || hud.hidden) return
  try {
    if (localStorage.getItem(seenKey)) return
  } catch {
    // Playing from a local file can disable storage.
  }

  const card = document.createElement('aside')
  card.id = 'firstWalk'
  if (winter.value) card.className = 'winter'
  card.setAttribute('aria-label', 'Quick controls')
  card.innerHTML = `
    <button type="button" aria-label="Close quick controls">
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
        <path d="M5 5l10 10M15 5L5 15"/>
      </svg>
    </button>
    <h2>Barev, <em>Yerevan!</em></h2>
    <dl>
      <dt><kbd>WASD</kbd><span>Stick</span></dt><dd>Walk or drive</dd>
      <dt>Drag</dt><dd>Look around</dd>
      <dt><kbd>E</kbd><span>Use</span></dt><dd>Talk, drink or get in a car</dd>
      <dt><kbd>K</kbd><span>Spray</span></dt><dd>Spray water</dd>
    </dl>
    <footer><kbd>M</kbd> Map <kbd>J</kbd> Missions</footer>`
  hud.classList.add('welcoming')
  hud.append(card)
  const close = card.querySelector('button')
  const events = new AbortController()
  const capture = { capture: true, signal: events.signal }
  let timer
  function dismiss() {
    clearTimeout(timer)
    events.abort()
    card.remove()
    hud.classList.remove('welcoming')
    try {
      localStorage.setItem(seenKey, '1')
    } catch {
      // The close button still works without persistent storage.
    }
  }
  function schedule() {
    clearTimeout(timer)
    if (!document.hidden && document.activeElement !== close) timer = setTimeout(dismiss, 11000)
  }
  close.onclick = dismiss
  close.onfocus = close.onblur = schedule
  document.addEventListener('visibilitychange', schedule, capture)
  window.addEventListener(
    'pointerdown',
    (e) => {
      if (!card.contains(e.target)) dismiss()
    },
    capture,
  )
  window.addEventListener(
    'keydown',
    (e) => {
      if (e.metaKey || e.altKey || e.ctrlKey || ['Tab', 'Shift', 'Meta', 'Alt', 'Control'].includes(e.key))
        return
      if (e.key === 'Escape' || (e.target === close && ['Enter', 'Space'].includes(e.code))) {
        e.preventDefault()
        e.stopImmediatePropagation()
      }
      dismiss()
    },
    capture,
  )
  schedule()
}
