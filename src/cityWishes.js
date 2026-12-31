// Wishes to find in the city: the first ones, written for the game, and those
// other people left. The game asks the server for their spots when it starts and
// again every few minutes, and reads a wish only when somebody opens it. Without a server the first ones still work.
import firstPins from './wishPins.json' with { type: 'json' }
import { signNames } from './signWays.js'
import { commentId, readSpot, tidy, tidyComment, tidyWish, wishId, wishLimit } from './wishLink.js'

const place = ([id, ...at]) => {
  const pictured = at.at(-1) === 'photo'
  return { id: wishId(id), from: 'city', spot: readSpot(pictured ? at.slice(0, -1) : at), ...(/^first-/.test(id) ? { first: true } : {}), ...(pictured ? { pictured } : {}) }
}
// The width and height of a photo, so the bubble keeps its shape while it loads.
export const readShape = (q) => (Array.isArray(q) && q.length === 2 && q.every((n) => Number.isInteger(n) && n > 0 && n < 5000) ? q : null)
const many = (n) => Math.max(0, Math.floor(Number(n)) || 0)
const readTalk = (q) => ({
  hearts: many(q?.hearts),
  comments: (Array.isArray(q?.comments) ? q.comments : [])
    .map((c) => ({ id: commentId(c?.id), ...tidyComment(c), hearts: many(c?.hearts), ...(c?.signed ? { signed: true } : {}), ...(c?.face ? { face: true } : {}) }))
    .filter((c) => c.id && c.words),
})
const file = 'notes/first.json'

export function cityWishes(get = (...q) => fetch(...q), pinned = firstPins) {
  let first = pinned.map(place)
  const opened = new Map(),
    talks = new Map(),
    photos = new Map(),
    reported = new Set()
  let server = '',
    pins = [],
    listed = '[]',
    changes = 0,
    ways = []
  const sameOrigin = () => !!server && !!globalThis.location && new URL(server, location.href).origin === location.origin
  const learn = (q) => (ways = (Array.isArray(q?.sign) ? q.sign : []).filter((way) => Object.hasOwn(signNames, way)))
  // What a server needs to know that a name is real. It goes to no other address.
  const carded = (by) => (by && sameOrigin() ? { card: by.card, face: by.face } : null)
  async function ask(path, options = {}, patience = 10000) {
    const r = await get(server + path, { ...options, signal: AbortSignal.timeout(patience) })
    const q = await r.json().catch(() => ({}))
    if (!r.ok) throw Object.assign(new Error(q.error || 'The city did not answer'), { status: r.status, told: !!q.error, sign: q.sign })
    return q
  }
  // All the first ones are in one small file.
  let text
  const words = () =>
    (text ??= Promise.resolve()
      .then(() => get(globalThis.window?.bundleFiles?.[file] || './' + file))
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('The first wishes did not load'))))
      .catch((error) => {
        text = null
        throw error
      }))
  return {
    get on() {
      return !!server
    },
    // The site that has the pages of the messages.
    get home() {
      return new URL(server || './', location.href).href
    },
    get changes() {
      return changes
    },
    // Where people can sign in, as far as the city has said. The window that signs in and
    // the game share a browser's storage, so both have to be at one address.
    get canSignIn() {
      return sameOrigin()
    },
    get ways() {
      return sameOrigin() ? ways : []
    },
    // The comments under a message say it too. Somebody who writes first has not seen any.
    async findWays() {
      if (sameOrigin() && !ways.length) learn(await ask('/sign'))
      return this.ways
    },
    get address() {
      return server
    },
    all: () => [...first, ...pins.filter((q) => !reported.has(q.id))],
    async open(address) {
      server = address || ''
      await this.renew()
    },
    // The markers are built again only when the city really changed.
    async renew() {
      if (!server) return
      try {
        const list = await ask('')
        const now = JSON.stringify(list)
        if (now === listed) return
        listed = now
        pins = (Array.isArray(list) ? list.slice(0, 1000) : [])
          .filter(Array.isArray)
          .map(place)
          .filter((q) => q.id && q.spot)
        // On the maker's own computer the server also sends the first ones,
        // with the latest edits and those still waiting for a yes.
        first = pinned.map(place).filter((q) => !pins.some((m) => m.id === q.id))
        changes++
      } catch {
        // The city simply has no news from others this time.
      }
    },
    // One request per wish. A failed one can be tried again.
    read(id) {
      if (!opened.has(id)) {
        const own = first.find((q) => q.id === id)
        const wish = (own ? words().then((q) => ({ ...own, ...q[id] })) : ask('/' + id).then((q) => ({ ...place([id, ...q.at]), ...tidyWish(q), ...(q.also ? { also: tidy(q.also, wishLimit) } : {}), ...(readShape(q.photo) ? { photo: q.photo } : {}), ...(q.signed === true ? { signed: true, face: q.face === true } : {}) }))).then((card) => {
          if (!card.spot || !card.wish) throw new Error('This wish did not load')
          return card
        })
        opened.set(id, wish)
        wish.catch(() => opened.delete(id))
      }
      return opened.get(id)
    },
    // Returns the name the city gave the wish, and the lock only its writer has.
    // `me` is the random name of this browser, so that one person who only insults
    // others can be stopped. `by` is the card of somebody who signed in.
    send(q, at, photo, me, by) {
      const card = carded(by)
      const words = tidyWish(by && !card ? { ...q, name: '' } : q)
      return ask('', {
        method: 'POST',
        ...(card ? { redirect: 'error' } : {}),
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...words, at, ...(me ? { me } : {}), ...(photo ? { photo } : {}), ...card }),
      }, photo ? 40000 : card ? 20000 : 10000)
    },
    // Anybody can write any words in a link. True when the city has the same ones. A
    // copy of the game without a server knows only the link.
    async same(q) {
      if (!server) return true
      if (!wishId(q.id)) return false
      return (await ask('/' + q.id + '/same', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(tidyWish(q)) })).same === true
    },
    // An address for the photo of a message. Your own needs its lock until it
    // has a yes.
    async photo(id, lock) {
      if (!lock) return server + '/' + id + '/photo'
      if (!photos.has(id)) {
        const url = get(server + '/' + id + '/photo', { headers: { 'x-wish-lock': lock } }).then(async (r) => {
          if (!r.ok) throw new Error('The photo did not load')
          return URL.createObjectURL(await r.blob())
        })
        photos.set(id, url)
        url.catch(() => photos.delete(id))
      }
      return photos.get(id)
    },
    // The hearts and comments under a message. Walking past it again within a
    // minute asks nothing.
    talk(id) {
      const none = { hearts: 0, comments: [] }
      if (!server || !wishId(id)) return Promise.resolve(none)
      const last = talks.get(id)
      if (last && Date.now() - last.at < 60000) return last.talk
      const talk = ask('/' + id + '/comments').then((q) => (learn(q), readTalk(q)), (error) => {
        // A message that waits for its yes has nothing to show yet, but people can answer it.
        if (error.status === 404) {
          learn(error)
          return none
        }
        talks.delete(id)
        throw error
      })
      talks.set(id, { at: Date.now(), talk })
      return talk
    },
    // The same for your own messages, all in one question.
    async news(ids) {
      const wanted = ids.filter(wishId).slice(-20)
      if (!server || !wanted.length) return []
      const list = await ask('/news?of=' + wanted.join(','))
      const found = (Array.isArray(list) ? list : []).filter((q) => Array.isArray(q) && wanted.includes(q[0])).map(([id, q]) => (learn(q), [id, readTalk(q)]))
      for (const [id, talk] of found) talks.set(id, { at: Date.now(), talk: Promise.resolve(talk) })
      return found
    },
    // `under` is the message, when the heart is for a comment.
    async heart(id, me, on, under = id) {
      talks.delete(under)
      const { hearts } = await ask('/' + id + '/heart', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ me, on }) })
      return { hearts: many(hearts) }
    },
    // `by` is the card of somebody who signed in.
    comment(id, q, me, by) {
      const card = carded(by)
      const words = tidyComment(by && !card ? { words: q.words, name: '' } : q)
      return ask('/' + id + '/comments', {
        method: 'POST',
        ...(card ? { redirect: 'error' } : {}),
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...words, ...(me ? { me } : {}), ...card }),
      }, card ? 20000 : 10000)
    },
    // First names on the big screen of Republic Square, the newest first, or one of them.
    screen: () => ask('/screen'),
    onScreen: (id) => (commentId(id) ? ask('/screen/' + id) : Promise.reject(new Error('Unknown name'))),
    putUp: ({ name, wish, lang, me }) => ask('/screen', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name, wish, lang, me }) }),
    // Who hears about answers to your own message, and where. The lock shows it is yours.
    listeners: (id, lock) => ask('/' + id + '/tell', { headers: { 'x-wish-lock': lock } }),
    // q: { way: 'telegram' or 'email', email, me, lang }. Sending an email takes a while.
    listen: (id, lock, q) => ask('/' + id + '/tell', { method: 'POST', headers: { 'content-type': 'application/json', 'x-wish-lock': lock }, body: JSON.stringify(q) }, 20000),
    hush: (id, lock) => ask('/' + id + '/tell', { method: 'DELETE', headers: { 'x-wish-lock': lock } }),
    // The photo of who signed in to write it. A message can have one of its own as well.
    face: (id) => server + '/' + id + (wishId(id) ? '/face' : '/photo'),
    forget: (id) => talks.delete(id),
    async remove(id, lock) {
      try {
        await ask('/' + id, { method: 'DELETE', headers: { 'x-wish-lock': lock } })
      } catch (error) {
        // Already gone is as good as removed.
        if (error.status !== 404) throw error
      }
    },
    async report(id) {
      await ask('/' + id + '/report', { method: 'POST' })
      reported.add(id)
      changes++
    },
    async shown(id) {
      try {
        await ask('/' + id)
        return true
      } catch (error) {
        if (error.status === 404) return false
        throw error
      }
    },
  }
}
export const city = cityWishes()
