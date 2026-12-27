import { extraNames } from './phoneGraphics.js'

// A phone opens a small city. What it goes without comes afterwards, one thing at
// a time and with a rest in between, so the memory of one is free again before the
// next needs some. Each is written down before it begins, see phoneGraphics.js.
// Should the phone give up, the next visit stops before that one.
// People come over the network, which can hang. After a while the others go ahead.
const patience = 30e3

export function inTurn({ names = extraNames, most = Infinity, begin = () => {}, rest = 2000, now = () => performance.now() } = {}) {
  const wanted = names.slice(0, most)
  let next = 0,
    running = null,
    over = false,
    since = 0,
    free = -Infinity
  function done(name) {
    if (running !== name) return
    running = null
    next++
    free = now() + rest
    // All are here, and the city stands. That is worth writing down too.
    if (next === wanted.length) begin(names.length + 1)
  }
  return {
    // 'now' once it is the turn of this one, which begins it. 'never' for one that
    // this phone goes without.
    may(name) {
      const place = wanted.indexOf(name)
      if (place < 0 || (over && name !== 'people')) return 'never'
      if (place < next || running === name) return 'now'
      if (running === 'people' && now() - since > patience) done(running)
      if (running || place > next || now() < free) return 'later'
      running = name
      since = now()
      begin(place + 1)
      return 'now'
    },
    done,
    // The city is gone, see cityGone.js. Only the people still come: they walk on
    // Mount Aragats too.
    stop: () => (over = true),
  }
}
// A computer gets everything as soon as it is ready.
export const atOnce = { may: () => 'now', done() {}, stop() {} }

export async function whenItsTurn(turns, name, use, wait = () => new Promise((ok) => setTimeout(ok, 250))) {
  let answer
  while ((answer = turns.may(name)) === 'later') await wait()
  if (answer === 'never') return
  try {
    return await use()
  } finally {
    turns.done(name)
  }
}
