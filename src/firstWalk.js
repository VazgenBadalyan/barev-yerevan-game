import { tally } from './counting.js'

// People who saw the older card, with the controls only, get the button once.
const seenKey = 'yerevan.firstWalk.v2'
// Walking and looking around do not answer the question. The button stays for a
// while longer, and comes back on the next visit if nobody answered it.
const strolling = /^(Key[WASDQ]|Arrow|Space|Shift)/
const patience = 15000
// Longer than the hello takes, also on a slow phone. Then the button comes anyway.
const longest = 7000
const car = '<path d="M4.6 10.4 6.3 5.900A2.300 2.300 0 0 1 8.500 4.400h7a2.300 2.300 0 0 1 2.200 1.500l1.700 4.500a2.600 2.600 0 0 1 1.900 2.500v5.300a1.300 1.300 0 0 1-1.300 1.300h-1.400a1.300 1.300 0 0 1-1.300-1.300v-.9H6.700v.9a1.300 1.300 0 0 1-1.300 1.300H4a1.300 1.300 0 0 1-1.300-1.300v-5.300a2.600 2.600 0 0 1 1.900-2.500zm2.500-.2h9.800l-1.200-3.200a.6.600 0 0 0-.6-.4H8.900a.6.600 0 0 0-.6.400zM6.300 15a1.250 1.250 0 1 0 0-2.500 1.250 1.250 0 0 0 0 2.500zm11.400 0a1.250 1.250 0 1 0 0-2.500 1.250 1.250 0 0 0 0 2.500z"/>'

// An ordinary first arrival. The city has the screen to itself while the player's
// own character says hello. Then there is one thing to press.
// Every game input goes through, so the welcome never costs a move or a click.
// hello: turns, waves and tells when that is over. Returns what ends it early.
// drive: returns what to do, or null when that is not possible.
// chosen: what they already picked on the loading screen, see web/waiting.js.
export function firstWalk(hud, { hello, drive }, chosen = null) {
  let seen = null
  try {
    seen = localStorage.getItem(seenKey)
    if (chosen) localStorage.setItem(seenKey, '1')
  } catch {
    // Without persistent storage they are asked again next time.
  }
  if (chosen) {
    // Only the first visit counts as a first choice.
    if (!seen) tally('first choice', { choice: chosen === 'walk' ? 'look around' : chosen })
    if (chosen !== 'walk') return
  }
  if (new URLSearchParams(location.search).has('start') || location.hash || hud.hidden) return
  try {
    if (!chosen && localStorage.getItem(seenKey)) return
  } catch {
    // Playing from a local file can disable storage.
  }

  const card = document.createElement('aside')
  card.id = 'firstWalk'
  card.setAttribute('aria-label', 'Quick controls')
  card.innerHTML = `
    <button type="button" data-first="drive"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${car}</svg><span>Drive around Yerevan</span></button>
    <dl>
      <dt><kbd>WASD</kbd></dt><dd>Walk or drive</dd>
      <dt>Drag</dt><dd>Look around</dd>
    </dl>`
  // welcoming: the button is there or on its way. greeting: nobody has done
  // anything yet, so everything else keeps quiet.
  hud.classList.add('welcoming', 'greeting', 'hello')
  const events = new AbortController()
  const capture = { capture: true, signal: events.signal }
  const panel = document.getElementById('panel')
  const button = card.querySelector('[data-first="drive"]')
  let looking, leaving, coming, offered
  const offer = () => {
    clearTimeout(coming)
    if (offered || events.signal.aborted) return
    offered = true
    // They said what they want. Nothing more to ask.
    if (chosen) return dismiss()
    hud.classList.remove('hello')
    hud.append(card)
  }
  coming = setTimeout(() => {
    enough?.()
    offer()
  }, hello ? longest : 0)
  const enough = hello?.(offer)
  // answered: chosen or closed on purpose, so it does not have to come back.
  function dismiss(choice, answered) {
    clearInterval(looking)
    clearTimeout(leaving)
    clearTimeout(coming)
    events.abort()
    enough?.()
    card.remove()
    hud.classList.remove('welcoming', 'greeting', 'hello')
    try {
      if (answered) localStorage.setItem(seenKey, '1')
    } catch {
      // The button still works without persistent storage.
    }
    if (!chosen) tally('first choice', { choice })
  }
  function stroll() {
    if (leaving) return
    // Somebody who cannot wait does not have to.
    offer()
    if (chosen) return
    hud.classList.remove('greeting')
    leaving = setTimeout(function leave() {
      if (!card.matches(':hover, :focus-within')) return dismiss('walk')
      leaving = setTimeout(leave, 2000)
    }, patience)
  }
  button.onclick = () => {
    // Not now, in the middle of a jump for example. The game says why and the button waits.
    if (drive()?.() === false) return
    dismiss('drive', true)
  }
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
      const pressed = e.target?.closest?.('button, a')
      if (pressed && !strolling.test(pressed.dataset?.code)) dismiss('other')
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
