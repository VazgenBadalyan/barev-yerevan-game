// Your own wishes and the ones from links you opened. They stay in this browser.
import { readWish, wishLink } from './wishLink.js'

const storageKey = 'yerevan.wishes.v1'
export const shelfLimit = 80
const base = 'https://barev.invalid/'

// Every wish is kept as its own link, so one reader checks them all.
function parse({ link, id, from, lock, made, photo, live, signed }) {
  try {
    const url = new URL(link, base)
    const card = readWish(url.search, url.hash)
    if (!card?.spot || !card.wish) return null
    return {
      ...card,
      id: card.id || String(id || '').slice(0, 40) || url.search + url.hash,
      from: from === 'friend' ? 'friend' : 'mine',
      lock: typeof lock === 'string' ? lock.slice(0, 40) : '',
      made: Number(made) || 0,
      ...(live ? { live: true } : {}),
      ...(signed ? { signed: true } : {}),
      ...(Array.isArray(photo) && photo.length === 2 && photo.every((n) => n > 0 && n < 5000) ? { photo } : {}),
    }
  } catch {
    return null
  }
}
const pack = (card) => wishLink(base, card).slice(base.length)

export function wishShelf(store, now = Date.now) {
  let kept = [],
    changes = 0
  try {
    store ??= globalThis.localStorage
    const saved = JSON.parse(store?.getItem(storageKey) || '[]')
    if (Array.isArray(saved))
      kept = saved
        .slice(-shelfLimit)
        .map((q) => q && parse(q))
        .filter(Boolean)
  } catch {}
  function write() {
    changes++
    try {
      if (!store) return false
      store.setItem(storageKey, JSON.stringify(kept.map((q) => ({ id: q.id, from: q.from, lock: q.lock, made: q.made, link: pack(q), photo: q.photo, live: q.live, signed: q.signed }))))
      return true
    } catch {
      return false
    }
  }
  return {
    get changes() {
      return changes
    },
    all: () => [...kept],
    has: (id) => kept.some((q) => q.id === id),
    // The card a link opens, when it is already here.
    find(card) {
      const next = parse({ ...card, link: pack(card) })
      return (next && kept.find((q) => q.id === next.id || pack(q) === pack(next))) || null
    },
    // Returns the card on the shelf and whether the browser kept it. A link can
    // never replace a wish that is already here.
    save(card, from = 'mine') {
      const next = parse({ ...card, from, made: now(), link: pack(card) })
      if (!next) return null
      const same = this.find(card)
      if (same) return { card: same, stored: true }
      kept.push(next)
      // Make room by dropping the oldest card from a link, never one of yours.
      while (kept.length > shelfLimit) {
        const old = kept.findIndex((q) => q.from === 'friend')
        kept.splice(old < 0 ? 0 : old, 1)
      }
      return { card: next, stored: write() }
    },
    // One of yours is out for everybody. True only the first time.
    approve(id) {
      const q = kept.find((q) => q.id === id && q.from === 'mine' && !q.live)
      if (!q) return false
      q.live = true
      write()
      return true
    },
    remove(id) {
      const before = kept.length
      kept = kept.filter((q) => q.id !== id)
      if (kept.length < before) write()
      return kept.length < before
    },
  }
}

export const shelf = wishShelf()

export const cardTitle = (q) => (q.place || 'Yerevan') + (q.name ? ' · ' + q.name : '')
// Several people can pick the same view. Fan their cards out side by side.
export function placeCards(cards) {
  const placed = []
  for (const card of cards) {
    const { x, z, yaw } = card.spot
    const n = placed.filter((q) => Math.hypot(q.card.spot.x - x, q.card.spot.z - z) < 2.5).length
    const side = Math.ceil(n / 2) * (n % 2 ? 1.5 : -1.5)
    placed.push({ card, x: x + Math.cos(yaw) * side, z: z + Math.sin(yaw) * side })
  }
  return placed
}
