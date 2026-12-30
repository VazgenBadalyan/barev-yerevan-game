// When trains come and go at a station, and how a ride goes from one stop to the next.
// Pure rules without pictures: tests wait for trains here.
import { ride, routes, stops } from './metroLine.js'

const { abs, max, min } = Math
// Seconds. The interval is shorter than the real one (about five minutes at noon), so
// that nobody has to wait longer than a red light.
export const times = { first: 6, wait: 26, dwell: 13, opens: 1.5, closes: 1.9, hush: 1.2, leaves: 9 }
// How far out a train is first heard and seen.
export const reach = 190

// Which trains stop at a station: { dir: 1 southwards or -1, route, to: last stop }.
export function services(i) {
  const out = []
  for (const dir of [-1, 1])
    for (const [route, { calls }] of Object.entries(routes)) {
      const at = calls.indexOf(i)
      if (at < 0) continue
      out.push({ dir, route, to: calls[dir > 0 ? calls.length - 1 : 0], next: calls[at + dir] ?? null, ends: calls[at + dir] === undefined })
    }
  return out
}

// The trains of one track. They come one after the other; the destinations take turns.
export function timetable(list, first = times.first) {
  let n = 0, phase = 'away', t = first
  const self = {
    get now() {
      return list[n % list.length]
    },
    get phase() {
      return phase
    },
    get t() {
      return t
    },
    // Seconds until the doors open. What the clock on the platform shows.
    get due() {
      return phase === 'away' ? t + coming : phase === 'coming' ? max(0, coming - t) : 0
    },
    // From 0 closed to 1 open.
    get door() {
      if (phase === 'open') return min(1, t / times.opens)
      if (phase === 'closing') return max(0, 1 - max(0, t - times.hush) / (times.closes - times.hush))
      return 0
    },
    // Where the train is along its way: 0 at the stop, below zero before it.
    get along() {
      if (phase === 'coming') return -reach + ride(reach, t, arriving).s
      if (phase === 'going') return ride(900, t).s
      return phase === 'away' ? null : 0
    },
    get speed() {
      if (phase === 'coming') return ride(reach, t, arriving).v
      return phase === 'going' ? ride(900, t).v : 0
    },
    // held: somebody stands in the door, or sits in a train that ends here.
    tick(dt, held = false) {
      const before = phase
      if (phase === 'away') {
        if ((t -= dt) <= 0) [phase, t] = ['coming', 0]
      } else {
        t += dt
        if (phase === 'coming' && t >= coming) [phase, t] = ['open', 0]
        else if (phase === 'open' && t >= times.dwell && !held) [phase, t] = ['closing', 0]
        else if (phase === 'closing' && held && t < times.closes) [phase, t] = ['open', times.opens]
        else if (phase === 'closing' && t >= times.closes) [phase, t] = ['going', 0]
        else if (phase === 'going' && t >= times.leaves + 6) {
          n++
          ;[phase, t] = ['away', times.wait]
        }
      }
      return phase === before ? null : phase
    },
    // A train stands here with open doors, for example the one you came with.
    stands(which = list[n % list.length]) {
      n = max(0, list.indexOf(which))
      ;[phase, t] = ['open', 0]
    },
    after: (seconds) => ([phase, t] = ['away', seconds]),
  }
  return self
}
const arriving = { speed: 15, start: 60, brake: 0.95 }
const coming = ride(reach, 0, arriving).whole

// A ride between two stops. Long tunnels look the same everywhere, so their middle is left
// out in the dark; everything in the open is ridden to the last metre.
const dark = 330
export function journey(route, from, to) {
  const { way, stops: calls } = routes[route], a = calls.find((q) => q.i === from).s, b = calls.find((q) => q.i === to).s, dir = b > a ? 1 : -1, far = abs(b - a)
  // Pieces that are kept, measured from the start.
  let cut = null
  const kind = (d) => way.at(a + dir * d).kind
  let run = 0, best = [0, 0]
  for (let d = 0; d <= far; d += 8) {
    if (kind(d) === 'tunnel') {
      run += 8
      if (run > best[1] - best[0]) best = [d + 8 - run, d]
    } else run = 0
  }
  if (best[1] - best[0] > 2 * dark) cut = [best[0] + dark, best[1] - dark]
  const length = far - (cut ? cut[1] - cut[0] : 0)
  return {
    route, from, to, dir, far, length, cut,
    whole: ride(length, 0).whole,
    at(t) {
      const q = ride(length, t), d = cut && q.s > cut[0] ? q.s + cut[1] - cut[0] : q.s
      return { s: a + dir * d, v: q.v, d, left: far - d, done: q.done }
    },
  }
}
export const lastStop = (i) => stops[i].name
