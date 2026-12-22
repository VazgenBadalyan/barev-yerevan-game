// The comments you wrote. They stay in this browser, with the lock that lets
// only you remove them, so you see yours before it has its yes.
import { commentId, tidyComment, wishId } from './wishLink.js'

const storageKey = 'yerevan.comments.v1'
const most = 80

function parse(q) {
  const { words, name } = tidyComment(q),
    id = commentId(q?.id),
    on = wishId(q?.on)
  return id && on && words ? { id, on, words, name, lock: typeof q.lock === 'string' ? q.lock.slice(0, 40) : '' } : null
}
export function commentShelf(store) {
  let kept = []
  try {
    store ??= globalThis.localStorage
    const saved = JSON.parse(store?.getItem(storageKey) || '[]')
    if (Array.isArray(saved)) kept = saved.slice(-most).map(parse).filter(Boolean)
  } catch {}
  function write() {
    try {
      store?.setItem(storageKey, JSON.stringify(kept))
    } catch {}
  }
  return {
    on: (id) => kept.filter((q) => q.on === id),
    get name() {
      return kept.at(-1)?.name || ''
    },
    save(comment) {
      const q = parse(comment)
      if (!q) return null
      kept = [...kept, q].slice(-most)
      write()
      return q
    },
    remove(id) {
      kept = kept.filter((q) => q.id !== id)
      write()
    },
  }
}
export const said = commentShelf()

// What everybody sees, then your own that still wait for a yes.
export function together(shown, own) {
  const locks = new Map(own.map((q) => [q.id, q.lock]))
  return [
    ...shown.map((q) => ({ ...q, ...(locks.has(q.id) ? { mine: true, lock: locks.get(q.id) } : {}) })),
    ...own.filter((q) => !shown.some((s) => s.id === q.id)).map((q) => ({ ...q, mine: true, waits: true })),
  ]
}
