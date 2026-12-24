import { tally } from './counting.js'
import { winter } from './season.js'

// People who saw the older card, with the controls only, get the choices once.
const seenKey = 'yerevan.firstWalk.v2'
// Walking and looking around do not answer the question. The card stays for a
// while longer, and comes back on the next visit if nobody answered it.
const strolling = /^(Key[WASDQ]|Arrow|Space|Shift)/
const patience = 15000
const icons = {
  drive: '<path d="M4.6 10.4 6.3 5.900A2.300 2.300 0 0 1 8.500 4.400h7a2.300 2.300 0 0 1 2.200 1.500l1.700 4.500a2.600 2.600 0 0 1 1.900 2.500v5.300a1.300 1.300 0 0 1-1.300 1.300h-1.400a1.300 1.300 0 0 1-1.300-1.300v-.9H6.700v.9a1.300 1.300 0 0 1-1.300 1.300H4a1.300 1.300 0 0 1-1.300-1.300v-5.300a2.600 2.600 0 0 1 1.900-2.500zm2.500-.2h9.800l-1.200-3.200a.6.600 0 0 0-.6-.4H8.900a.6.600 0 0 0-.6.400zM6.300 15a1.250 1.250 0 1 0 0-2.500 1.250 1.250 0 0 0 0 2.500zm11.400 0a1.250 1.250 0 1 0 0-2.500 1.250 1.250 0 0 0 0 2.500z"/>',
  vardavar: '<path d="M12 2.200c3.700 4.500 6.900 8.200 6.900 12a6.900 6.900 0 0 1-13.800 0c0-3.800 3.200-7.500 6.900-12z"/>',
  message: '<path fill-rule="evenodd" d="M12 .8a9.2 9.2 0 0 1 9.2 9.2c0 5.7-5 9.3-7.9 12.7a1.7 1.7 0 0 1-2.6 0C7.8 19.3 2.8 15.7 2.8 10A9.2 9.2 0 0 1 12 .8zM12 15.3l4.9-4.8a3.05 3.05 0 0 0-4.3-4.3l-.6.6-.6-.6a3.05 3.05 0 0 0-4.3 4.3z"/>',
}
const names = { drive: 'Drive around Yerevan', vardavar: 'Play Vardavar', message: 'Drop a message here' }

// An ordinary first arrival gets three things to begin with and the controls.
// Every game input goes through, so the welcome never costs a move or a click.
// choices: what each one does. A choice that is not possible returns null.
export function firstWalk(hud, choices) {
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
    <button type="button" class="close" aria-label="Close quick controls">
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
        <path d="M5 5l10 10M15 5L5 15"/>
      </svg>
    </button>
    <h2>Barev, <em>Yerevan!</em></h2>
    <p id="firstQuestion">Where to first?</p>
    <div class="choices" role="group" aria-labelledby="firstQuestion">${Object.entries(names)
      .map(([id, name]) => `<button type="button" data-first="${id}"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${icons[id]}</svg><span>${name}</span></button>`)
      .join('')}</div>
    <dl>
      <dt><kbd>WASD</kbd><span>Stick</span></dt><dd>Walk or drive</dd>
      <dt>Drag</dt><dd>Look around</dd>
      <dt class="keyed"><kbd>E</kbd></dt><dd class="keyed">Talk, drink or get in a car</dd>
      <dt class="keyed"><kbd>K</kbd></dt><dd class="keyed">Spray water</dd>
    </dl>
    <footer><kbd>M</kbd> Map <kbd>J</kbd> Missions</footer>`
  hud.classList.add('welcoming')
  hud.append(card)
  const close = card.querySelector('.close')
  const events = new AbortController()
  const capture = { capture: true, signal: events.signal }
  const panel = document.getElementById('panel')
  let looking, leaving
  // answered: chosen or closed on purpose, so it does not have to come back.
  function dismiss(choice, answered) {
    clearInterval(looking)
    clearTimeout(leaving)
    events.abort()
    card.remove()
    hud.classList.remove('welcoming')
    try {
      if (answered) localStorage.setItem(seenKey, '1')
    } catch {
      // The close button still works without persistent storage.
    }
    tally('first choice', { choice })
  }
  function stroll() {
    leaving ??= setTimeout(function leave() {
      if (!card.matches(':hover, :focus-within')) return dismiss('walk')
      leaving = setTimeout(leave, 2000)
    }, patience)
  }
  close.onclick = () => dismiss('closed', true)
  for (const button of card.querySelectorAll('[data-first]'))
    button.onclick = () => {
      // Not now, in the middle of a jump for example. The game says why and the card waits.
      if (choices[button.dataset.first]()?.() === false) return
      dismiss(button.dataset.first, true)
    }
  // A copy of the game without a message server has nowhere to keep one.
  card.querySelector('[data-first="message"]').hidden = !choices.message()
  const look = () => {
    // The player went for the map, the missions or something else by themselves.
    if (!panel.hidden || hud.hidden) dismiss('other')
  }
  // Browser add-ons send keys to the whole window, which is not a part of the page.
  const inside = (e) => !!e.target && e.target !== window && card.contains(e.target)
  looking = setInterval(look, 400)
  look()
  window.addEventListener(
    'pointerdown',
    (e) => {
      if (inside(e)) return
      // Run and Jump on a touch screen are walking too.
      const button = e.target?.closest?.('button, a')
      if (button && !strolling.test(button.dataset?.code)) dismiss('other')
      else stroll()
    },
    capture,
  )
  window.addEventListener(
    'keydown',
    (e) => {
      if (e.metaKey || e.altKey || e.ctrlKey || ['Tab', 'Meta', 'Alt', 'Control'].includes(e.key)) return
      // Enter and Space press the button they are on.
      if (inside(e) && ['Enter', 'Space'].includes(e.code)) return e.stopImmediatePropagation()
      if (strolling.test(e.code)) return stroll()
      if (e.key !== 'Escape') return dismiss('other')
      e.preventDefault()
      e.stopImmediatePropagation()
      dismiss('closed', true)
    },
    capture,
  )
}
