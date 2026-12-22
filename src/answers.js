// Tells you when somebody answered or liked a message you left.
import { commentId, wishId } from './wishLink.js'

const storageKey = 'yerevan.answers.v1'

// What is new under one message, without the comments you wrote yourself.
export function whatIsNew(talk, seen, own = []) {
  const known = new Set([...(seen?.comments || []), ...own])
  return {
    comments: talk.comments.filter((q) => !known.has(q.id)),
    hearts: Math.max(0, talk.hearts - (seen?.hearts || 0)),
  }
}
export function answerBook(store) {
  let seen = {},
    changes = 0
  try {
    store ??= globalThis.localStorage
    const saved = JSON.parse(store?.getItem(storageKey) || '{}')
    for (const [id, q] of Object.entries(Object(saved)))
      if (wishId(id) && Array.isArray(q?.comments)) seen[id] = { hearts: Number(q.hearts) || 0, comments: q.comments.filter(commentId), waits: !!q.waits }
  } catch {}
  function write() {
    changes++
    try {
      store?.setItem(storageKey, JSON.stringify(seen))
    } catch {}
  }
  const note = (id, talk, waits) => (seen[id] = { hearts: talk.hearts, comments: talk.comments.map((q) => q.id), waits })
  return {
    get changes() {
      return changes
    },
    // A message with something new that you have not opened yet.
    waits: (id) => !!seen[id]?.waits,
    // What nobody told you yet, the liveliest message first.
    fresh: (talks, own) =>
      talks
        .map(([id, talk]) => ({ id, talk, ...whatIsNew(talk, seen[id], own(id)) }))
        .filter((q) => q.comments.length || q.hearts)
        .sort((a, b) => b.comments.length - a.comments.length || b.hearts - a.hearts),
    // The note was on screen. The bubble keeps its mark until you open it.
    told(news) {
      for (const { id, talk } of news) note(id, talk, true)
      write()
    },
    opened(id, talk) {
      if (talk) note(id, talk, false)
      else if (seen[id]?.waits) seen[id].waits = false
      else return
      write()
    },
    drop(id) {
      delete seen[id]
      write()
    },
  }
}
export const answers = answerBook()

const plural = (n, one, many = one + 's') => n + ' ' + (n === 1 ? one : many)
// The words on the note, for one message.
export function tellNews({ comments, hearts }, card, others = 0) {
  const last = comments.at(-1),
    place = card.place ? ' at ' + card.place : ''
  const rest = others ? ` ${plural(others, 'other message has', 'other messages have')} news too.` : ''
  if (!last) return { label: plural(hearts, 'new heart'), line: card.wish, detail: (hearts === 1 ? 'Somebody likes' : 'People like') + ` your message${place}.${rest}` }
  const more = [comments.length > 1 && plural(comments.length - 1, 'more answer'), hearts && plural(hearts, 'new heart')].filter(Boolean)
  return {
    label: (last.name || 'Somebody') + ' answered you',
    line: last.words,
    detail: `Under your message${place}: “${card.wish}”` + (more.length ? ` And ${more.join(' and ')}.` : '') + rest,
  }
}
