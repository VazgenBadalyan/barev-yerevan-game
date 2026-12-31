// Code of a sight that comes only when somebody gets near to it. Until then the city carries
// nothing but its place.
import { late } from './lateCode.js'

// So many metres before it can be seen the code is asked for.
export const ahead = 160
// Whoever travels to a place as close as this to a sight waits for it, but not long.
export const beside = 90
const patience = 4e3
const all = []
const atMost = (work, limit) => {
  let clock
  return Promise.race([work, new Promise((ok) => (clock = setTimeout(ok, limit)))]).finally(() => clearTimeout(clock))
}
// first: () => import('./file.js'), written out, so that the build finds it.
// away(p): how many metres it is to the sight, seen: from how far away it can be seen.
// start(code) builds the sight and gives back what it does in every picture: (p, t) => {}.
// Its prepare(), if it has one, makes everything ready to be drawn, see quietly() below.
export function nearCode(first, away, seen, start, { get = late(first), now = () => performance.now(), list = all } = {}) {
  let run = null, coming = null, wait = 0
  // Never throws. Without a connection the sight is simply not there yet.
  const bring = () => (coming ??= get().then((code) => {
    // An error in the drawing would be the same the next time, with a half built sight twice.
    run = () => {}
    try {
      run = start(code) ?? run
    } catch (error) {
      console.error(error)
    }
  }, (error) => {
    console.warn(error)
    coming = null
    wait = now() + 5e3
  }))
  list.push({
    missing: (p) => away(p) < beside && (run ? !!run.prepare && !run.done : now() >= wait),
    bring,
    prepare: () => run?.prepare?.(),
  })
  return (p, t) => {
    if (run) return run(p, t)
    if (!coming && now() >= wait && away(p) - seen <= ahead) bring()
  }
}
// A sight that is built, made ready for the graphics card while it is hidden, and only then
// shown. Otherwise the picture stands still when it comes into sight.
// places(): its groups. here(): are the streets here that it stands on. warm(group): a promise.
export function quietly(run, { places, away, seen, here, warm, limit = patience }) {
  let work = null
  const show = (p, t) => {
    if (show.done) return run(p, t)
    if (!work && away(p) - seen <= ahead) show.prepare()
  }
  show.done = false
  show.prepare = () => {
    if (work || !here()) return work
    for (const o of places) {
      o.visible = false
      o.userData.arrive?.()
    }
    work = atMost(Promise.all(places.map(warm)).catch((error) => console.warn(error)), limit).then(() => (show.done = true))
    return work
  }
  for (const o of places) o.visible = false
  return show
}
// For journeys (districtTravel.js): is everything here that stands beside the place, bring it,
// and make it ready once the streets are there. What takes too long comes after the arrival.
export const sightsBeside = (list = all, limit = patience) => {
  const missing = (p) => list.filter((q) => q.missing(p))
  return {
    ready: (p) => !missing(p).length,
    bring: (p) => atMost(Promise.all(missing(p).map((q) => q.bring())), limit),
    prepare: (p) => atMost(Promise.all(missing(p).map((q) => q.prepare())), limit),
  }
}
