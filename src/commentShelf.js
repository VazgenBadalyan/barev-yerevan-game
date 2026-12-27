// The comments you wrote. They stay in this browser, with the lock that lets
// only you remove them, so you see yours before it has its yes.
import { commentId, commentLimit, tidyComment, wishId, wishLimit } from './wishLink.js'

const storageKey = 'yerevan.comments.v1'
const most = 80

function parse(q) {
  const { words, name } = tidyComment(q),
    id = commentId(q?.id),
    on = wishId(q?.on)
  return id && on && words ? { id, on, words, name, lock: typeof q.lock === 'string' ? q.lock.slice(0, 40) : '', ...(q.signed ? { signed: true } : {}) } : null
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
      const last = kept.at(-1)
      return last?.signed ? '' : last?.name || ''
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

// Words that were not sent yet survive walking away. While the window that signs in is in
// front, a phone may close the game to save memory, so this tab keeps them until then.
// A message that is not in the city yet has no id, so it goes by `fresh`.
export const fresh = 'new'
const draftKey = 'yerevan.draft.v1'
export function draftShelf(store) {
  const drafts = new Map()
  let held = ''
  try {
    store ??= globalThis.sessionStorage
    const q = JSON.parse(store?.getItem(draftKey) || 'null')
    if ((wishId(q?.on) || q?.on === fresh) && typeof q.words === 'string')
      drafts.set((held = q.on), Array.from(q.words).slice(0, held === fresh ? wishLimit : commentLimit).join(''))
  } catch {}
  function write() {
    try {
      if (drafts.get(held)) store?.setItem(draftKey, JSON.stringify({ on: held, words: drafts.get(held) }))
      else store?.removeItem(draftKey)
    } catch {}
  }
  return {
    get: (id) => drafts.get(id) || '',
    set(id, words) {
      drafts.set(id, words)
      if (id === held) write()
    },
    hold(id) {
      held = id
      write()
    },
    delete(id) {
      drafts.delete(id)
      if (id === held) write()
    },
  }
}

// What everybody sees, then your own that still wait for a yes.
export function together(shown, own) {
  const locks = new Map(own.map((q) => [q.id, q.lock]))
  return [
    ...shown.map((q) => ({ ...q, ...(locks.has(q.id) ? { mine: true, lock: locks.get(q.id) } : {}) })),
    ...own.filter((q) => !shown.some((s) => s.id === q.id)).map((q) => ({ ...q, mine: true, waits: true })),
  ]
}
