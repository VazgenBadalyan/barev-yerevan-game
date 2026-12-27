// The year's highlights, hidden where they happened. Only their spots ship with
// the game. The words download when somebody opens one, so a long list costs
// almost nothing.
import pins from './cardPins.json' with { type: 'json' }
import { tidy } from './wishLink.js'
import { city } from './cityWishes.js'
import { cardTitle, shelf } from './wishShelf.js'
import { onAragats, toAragats } from './aragatsSpot.js'

export const storyYear = 2026
const storageKey = 'yerevan.cards.v1'
const radians = (a) => (a * Math.PI) / 180

export const stories = pins.map(([id, x, z, yaw, pitch, y]) => ({
  id,
  from: 'story',
  spot: { x, z, yaw: radians(yaw), pitch: radians(pitch), ...(y === undefined ? {} : { y }) },
}))
export const storyPin = (id) => stories.find((q) => q.id === id)

// One file per card. A failed download can be tried again.
const opened = new Map()
export function loadStory(id, get = (path) => fetch(globalThis.window?.bundleFiles?.[path] || './' + path)) {
  if (!opened.has(id)) {
    const file = Promise.resolve()
      .then(() => get('cards/' + id + '.json'))
      .then((r) => {
        if (!r.ok) throw new Error('Card ' + id + ' did not load')
        return r.json()
      })
      .then((q) => ({ ...storyPin(id), ...q, id }))
    opened.set(id, file)
    file.catch(() => opened.delete(id))
  }
  return opened.get(id)
}

// On the site every card has its own page with a picture for chat previews.
export function storyLink(href, id) {
  const url = new URL(href)
  url.hash = ''
  if (/\/play(?:\.html)?$/.test(url.pathname)) {
    url.search = ''
    return new URL('cards/' + id + '/', url).href
  }
  url.search = '?start=card&card=' + id
  return url.href
}
export function readStory(search) {
  const query = new URLSearchParams(search)
  return query.get('start') === 'card' ? storyPin(query.get('card')) || null : null
}

// The cards this browser has opened, with enough to list them again.
export function cardBook(store) {
  const found = new Map()
  let changes = 0
  try {
    store ??= globalThis.localStorage
    const saved = JSON.parse(store?.getItem(storageKey) || '[]')
    if (Array.isArray(saved))
      for (const q of saved.slice(0, 2000))
        if (Array.isArray(q) && typeof q[0] === 'string' && q[0])
          found.set(q[0].slice(0, 600), { title: tidy(q[1], 80), place: tidy(q[2], 60) })
  } catch {}
  return {
    get changes() {
      return changes
    },
    has: (id) => found.has(id),
    get: (id) => found.get(id),
    // True the first time a card is opened.
    add(id, title = '', place = '') {
      const fresh = !found.has(id)
      const old = found.get(id)
      if (!fresh && old.title === title && old.place === place) return false
      found.set(id, { title, place })
      changes++
      try {
        store?.setItem(storageKey, JSON.stringify([...found].map(([k, q]) => [k, q.title, q.place])))
      } catch {}
      return fresh
    },
    count: (cards) => cards.reduce((n, q) => n + found.has(q.id), 0),
  }
}
export const book = cardBook()

// The nearest card that is still hidden from this player.
export function nearestHidden(cards, seen, p) {
  let best = Infinity,
    result
  for (const q of cards) {
    if (seen.has(q.id)) continue
    const d = Math.hypot(q.spot.x - p.x, q.spot.z - p.z)
    if (d < best) {
      best = d
      result = q
    }
  }
  return result && { card: result, distance: best }
}

// Dots for the radar, and the list on the city map. The radar asks on every
// frame, so both are built only when a card is added or opened.
const guide = 'Click the marker to open it'
let version = '',
  dots = [],
  high = [],
  listed = []
function build() {
  const now = [shelf.changes, book.changes, city.changes].join(':')
  if (version === now) return
  version = now
  // Messages from Mount Aragats are only on the maps you have up there.
  const all = [...shelf.all(), ...city.all().filter((q) => !shelf.has(q.id))]
  const wishes = shelf.all().filter((q) => !onAragats(q.spot))
  // A secret is brighter than a card you already opened. Wishes are violet, because
  // the parked car is blue.
  const dot = (q, color) => ({ x: q.spot.x, z: q.spot.z, color: shelf.has(q.id) || book.has(q.id) ? '#b9b4a5' : color })
  const messages = (up) => all.filter((q) => onAragats(q.spot) === up).map((q) => dot(q, '#c4a2ff'))
  dots = [...messages(false), ...stories.map((q) => dot(q, '#ffcf50'))]
  high = messages(true).map(toAragats)
  listed = [...wishes, ...stories.filter((q) => book.has(q.id))].map((q) => ({
    name: q.from === 'story' ? book.get(q.id).title || 'Highlight' : cardTitle(q),
    x: q.spot.x,
    z: q.spot.z,
    walk: [{ ...q.spot, visit: true }],
    card: true,
    guide,
  }))
}
export function cardDots() {
  build()
  return dots
}
export function aragatsDots() {
  build()
  return high
}
// Cards nobody has told you about stay off the map. It only offers the nearest.
export function cardStops(p) {
  build()
  const next = nearestHidden(stories, book, p)
  if (!next) return listed
  const { x, z, y } = next.card.spot
  return [{ name: 'Nearest hidden highlight', x, z, walk: [{ x, z, ...(y === undefined ? {} : { y }) }], card: true, guide: `It happened here in ${storyYear}` }, ...listed]
}
