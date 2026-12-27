// Signing in with Google or Telegram puts a name and a photo beside your messages and
// comments. Nobody has to. The city keeps no accounts: this browser holds a card with your
// name, sealed by the server, and shows it when you send something. See server/signIn.js.
import { nameLimit, tidy } from './wishLink.js'

const meKey = 'yerevan.me.v1',
  wayKey = 'yerevan.signing.v1',
  failedKey = 'yerevan.failed.v1',
  askedKey = 'yerevan.asked.v1'

function parse(q) {
  const name = tidy(q?.name, nameLimit)
  if (!name || typeof q.card !== 'string' || !/^[\w-]+\.[0-9a-f]{64}$/.test(q.card)) return null
  return { name, via: String(q.via), card: q.card, face: typeof q.face === 'string' && /^[\w+/]+=*$/.test(q.face) ? q.face : '' }
}
export function signBook(store, page = globalThis) {
  try {
    store ??= globalThis.localStorage
  } catch {}
  let pending
  const read = (key) => {
    try {
      return JSON.parse(store?.getItem(key) || 'null')
    } catch {
      return null
    }
  }
  const write = (key, value) => {
    try {
      if (value === null) store?.removeItem(key)
      else store?.setItem(key, JSON.stringify(value))
      return !!store
    } catch {
      return false
    }
  }
  return {
    // { name, via, card, face }, or null.
    get me() {
      return parse(read(meKey))
    },
    out() {
      pending = null
      write(wayKey, null)
      return write(meKey, null)
    },
    // The city asks for a name only once.
    get asked() {
      return !!read(askedKey)
    },
    ask: () => write(askedKey, 1),
    // Opens the window of Google or Telegram. Call it straight from a tap, or the browser
    // keeps the window closed. Returns false when it did.
    start(server, way, failed) {
      const state = Array.from(crypto.getRandomValues(new Uint8Array(30)), (n) => (n % 36).toString(36)).join('')
      if (!write(wayKey, { state, way })) return false
      pending = { state, way, failed }
      if (page.open(`${server}/sign/${way}?state=${state}`, 'yerevan-sign', 'popup,width=500,height=680')) return true
      if (read(wayKey)?.state === state) write(wayKey, null)
      pending = null
      return false
    },
    // Tells when somebody signed in or out in another window. Some phones say nothing while
    // the game waits behind that window, so look again when it comes back.
    watch(changed) {
      let last = JSON.stringify(read(meKey))
      const look = () => {
        const next = JSON.stringify(read(meKey))
        const failure = read(failedKey)
        if (pending && failure?.state === pending.state && failure.way === pending.way) {
          const { failed } = pending
          pending = null
          write(failedKey, null)
          failed?.()
        }
        if (pending && read(wayKey)?.state !== pending.state) pending = null
        if (next !== last) changed()
        last = next
      }
      page.addEventListener('storage', look)
      page.addEventListener('focus', look)
      page.document?.addEventListener('visibilitychange', look)
    },
  }
}
export const signed = signBook()
