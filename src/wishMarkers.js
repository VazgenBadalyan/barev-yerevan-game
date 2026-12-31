import { Vector3 } from 'three'
import { storyYear } from './cityCards.js'
import { cardTitle, placeCards } from './wishShelf.js'
import { answers } from './answers.js'
import { heartIcon } from './hearts.js'
import { hears, quietMessages, reach } from './earshot.js'

const starIcon =
  '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2 2.6 6.9L22 9.3l-5.7 4.6 1.9 7.1L12 17l-6.2 4 1.9-7.1L2 9.3l7.4-.4z"/></svg>'
const bubbleIcon =
  '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5.5" cy="12" r="2.5"/><circle cx="12" cy="12" r="2.5"/><circle cx="18.5" cy="12" r="2.5"/></svg>'
const photoPin =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4.500" width="18" height="15" rx="2.500"/><path d="m4 17 5-5 4 4 2.500-2.500L20 17.500"/><circle cx="15.500" cy="9.500" r="1.500" fill="currentColor"/></svg>'
// A hidden highlight shows only when the player comes near. Messages are there to
// be read, so they show from further away, like the cards already opened.
const secret = 48,
  message = 90,
  known = 150

// Little markers above their places in the city: a gold card with the year for a
// highlight, a small violet bubble for somebody's message, a yellow one for your own.
// camera is a messageView: it also knows the ground and what hides a bubble.
export function wishMarkers(camera, shelf, stories, city, book, open) {
  const root = document.createElement('div')
  root.id = 'wishMarkers'
  root.hidden = true
  document.getElementById('buildingGuide').after(root)
  const view = new Vector3(),
    dir = new Vector3(),
    quiet = quietMessages()
  let version = '',
    region = null,
    items = [],
    close = null
  // In front of the camera and on the screen.
  const onScreen = (pos) => {
    view.copy(pos).project(camera)
    return view.z >= 0 && view.z < 1 && Math.abs(view.x) <= 1 && Math.abs(view.y) <= 1.5
  }
  const isKnown = (q) => q.from === 'mine' || q.from === 'friend' || book.has(q.id)
  function rebuild() {
    // Hidden cards keep their exact places. Wishes make room for them.
    items = placeCards([...stories, ...shelf.all(), ...city.all().filter((q) => !shelf.has(q.id))]).map(({ card, x, z }) => {
      const pin = document.createElement('button')
      const old = isKnown(card)
      const name =
        card.from === 'story' ? (old && book.get(card.id)?.title) || `A hidden ${storyYear} highlight` : card.wish ? 'A message, ' + cardTitle(card) : 'Somebody’s message'
      pin.className = card.from + (old && card.from !== 'mine' && card.from !== 'friend' ? ' read' : '')
      pin.title = name
      pin.setAttribute('aria-label', 'Open: ' + name)
      pin.setAttribute('aria-haspopup', 'dialog')
      pin.innerHTML = card.from === 'story' ? starIcon + `<b>${storyYear}</b>` : card.pictured || card.photo ? photoPin : bubbleIcon
      // Somebody answered you here.
      if (answers.waits(card.id)) pin.insertAdjacentHTML('beforeend', `<i class="news">${heartIcon}</i>`)
      pin.hidden = true
      pin.onclick = () => {
        pin.blur()
        open(card)
      }
      return { card, pin, range: old ? known : card.from === 'story' ? secret : message, old, rank: old ? 2 : card.from === 'story' ? 0 : 1, pos: new Vector3(x, camera.floor(x, z, card.spot.y) + 2.75, z) }
    })
    root.replaceChildren(...items.map((q) => q.pin))
  }
  return {
    // The nearest unopened highlight or message on screen, and the E prompt when a
    // highlight is in reach.
    get close() {
      return close?.q.card || null
    },
    get prompt() {
      return close && close.walk < reach && close.q.card.from === 'story' ? 'See the highlight' : ''
    },
    // The message that should be open now: the one the player asked for, wherever it
    // is (here: whether its own place can show it from where they stand), else the
    // nearest one in earshot that they can see and did not close. Those that were
    // already around them after loading keep to their icons.
    talking(p, open, held, hushed) {
      let best = null
      for (const q of items) {
        const { card, pos } = q
        if (card.from === 'story') continue
        const walk = Math.hypot(pos.x - p.x, pos.z - p.z)
        const silent = quiet(card.id, walk, card.id === held)
        if (card.id === held) return { card, pos, walk, here: hears(walk, { asked: true, seen: onScreen(pos) }) }
        if (walk > 30) {
          hushed.delete(card.id)
          continue
        }
        if (silent) continue
        if (!hears(walk, { open: card.id === open }) || hushed.has(card.id)) continue
        if (Math.abs(pos.y - 2.75 - p.y) > 3) continue
        if (best && walk > best.walk - (best.card.id === open ? 1.5 : 0)) continue
        if (!onScreen(pos)) continue
        const d = pos.distanceTo(camera.position)
        dir.subVectors(pos, camera.position).normalize()
        if (!camera.clear(dir, d)) continue
        best = { card, pos, walk }
      }
      return best
    },
    // The message that is speaking has its bubble open, so its pin is not needed.
    update(hidden, p, speaking = '') {
      if (root.hidden !== hidden) root.hidden = hidden
      close = null
      if (hidden) return
      const now = [shelf.changes, book.changes, city.changes, answers.changes, camera.onMountain].join(':')
      if (version !== now) {
        version = now
        rebuild()
      } else if (region !== camera.region) {
        // The exact ground of a district arrives with its streets.
        for (const { card, pos } of items) pos.y = camera.floor(pos.x, pos.z, card.spot.y) + 2.75
      }
      region = camera.region
      const visible = []
      for (const q of items) {
        const d = q.pos.distanceTo(camera.position)
        q.show = false
        if (speaking && q.card.id === speaking) continue
        // Within reach, a card opens even when the player looks the other way.
        if (!q.old && d < 30) {
          const walk = Math.hypot(q.pos.x - p.x, q.pos.z - p.z)
          if (walk < reach && Math.abs(q.pos.y - 2.75 - p.y) < 2.5 && (!close || walk < close.walk)) close = { q, walk }
        }
        if (d > q.range || d < 1.8) continue
        view.copy(q.pos).project(camera)
        if (view.z >= 1 || view.z < 0 || Math.abs(view.x) > 0.95 || view.y > 0.76 || view.y < -0.6) continue
        dir.subVectors(q.pos, camera.position).normalize()
        if (!camera.clear(dir, d)) continue
        visible.push({ q, d, x: ((view.x + 1) * innerWidth) / 2, y: ((1 - view.y) * innerHeight) / 2 })
      }
      const shown = []
      // Hidden cards come first when several want the same place on screen.
      for (const item of visible.sort((a, b) => a.q.rank - b.q.rank || a.d - b.d)) {
        const { q, d, x, y } = item
        if (shown.length === 8 || shown.some((m) => Math.abs(m.x - x) < 36 && Math.abs(m.y - y) < 36)) continue
        const scale = Math.max(0.62, Math.min(1.15, 1.25 - d / 110))
        q.pin.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${scale.toFixed(2)})`
        q.show = true
        shown.push(item)
        const walk = Math.hypot(q.pos.x - p.x, q.pos.z - p.z)
        if (!q.old && (!close || walk < close.walk)) close = { q, walk }
      }
      for (const q of items) if (q.pin.hidden === q.show) q.pin.hidden = !q.show
    },
  }
}
