// Whose turn it is on the big screen. A name that somebody came for by a link, or has
// just put there, is seen first and then every second time.
import { invitation, wishOf, wordsOf } from './bigScreenWishes.js'

// Yerevan itself is greeted while nobody else is, in one language after another.
const own = { hy: 'Երևան', en: 'Yerevan', ru: 'Ереван' }
const yours = { hy: 'Քո անունը', en: 'Your name', ru: 'Твоё имя' }
// Until the old New Year, 14 January, people here still wish each other a happy one.
export const usual = (now = new Date()) => (now.getMonth() === 11 || (now.getMonth() === 0 && now.getDate() < 15) ? 'newyear' : 'barev')

export function screenTurns({ lang = 'en', now } = {}) {
  let names = [],
    guest = null,
    turn = 0,
    at = 0,
    free = 0
  const order = [lang, ...['hy', 'en', 'ru'].filter((q) => q !== lang)]
  const invite = () => ({ sky: 'night', top: invitation[lang], name: yours[lang] })
  function between() {
    const n = free++
    if (n % 2) return invite()
    const q = order[(n / 2) % 3]
    return wordsOf({ wish: usual(now), name: own[q], lang: q })
  }
  return {
    // Newest first, as the server sends them.
    set(list) {
      const before = names,
        had = new Set(before.map((q) => q.id))
      names = (Array.isArray(list) ? list : []).filter((q) => wishOf(q?.wish) && own[q.lang] && typeof q.name === 'string')
      // Whoever is new comes next, and then the round goes on where it was.
      const fresh = names.filter((q) => !had.has(q.id)),
        here = new Set(names.map((q) => q.id)),
        rest = before.filter((q) => here.has(q.id)),
        next = before.slice(0, at).filter((q) => here.has(q.id)).length
      names = [...rest.slice(0, next), ...fresh, ...rest.slice(next)]
      at = next
    },
    invite: (q) => (guest = q, (turn = 0)),
    next() {
      const n = turn++
      if (guest && n % 2 === 0) return wordsOf(guest)
      const others = names.filter((q) => q.id !== guest?.id)
      // After every five names the screen says that yours can be there too.
      if (!others.length || at >= others.length || (at && at % 5 === 0 && free % 2 === 1 && !between.told)) {
        if (at >= others.length) at = 0
        between.told = true
        return between()
      }
      between.told = false
      return wordsOf(others[at++])
    },
  }
}
