// Where the metro runs through tunnels, what belongs to the halls, and which part of the
// line is under the sky. Pure numbers: no pictures here.
import { routes, stops } from './metroLine.js'
import { halls } from './metroHalls.js'

const { abs, exp, max, min } = Math
// The mouths, in metres of a route. The short tunnel beside the railway belongs to the
// open part: it is one of its boxes.
export const mouths = { main: [5261, 8874], shuttle: [9936] }
export const nameOf = (route) => (route === routes.shuttle ? 'shuttle' : 'main')
export const dug = (route) => (nameOf(route) === 'main' ? [[-400, mouths.main[0]], [mouths.main[1], route.way.length + 400]] : [[mouths.main[1], mouths.shuttle[0]]])
export const inOpen = (route, s) => !dug(route).some(([a, b]) => s >= a && s <= b)
// A hall reaches from here to there: ends are [the way to Shengavit, the way to Barekamutyun].
export function hallSpan(route, stop) {
  const { ends } = halls[stops[stop.i].id]
  return [stop.s - ends[1], stop.s + ends[0]]
}
// The tunnel pieces between a and b, each with what lies at its two ends: 'hall', 'sky' or
// null where it only goes on.
export function tubes(route, a, b) {
  const out = []
  for (const [from, to] of dug(route)) {
    let start = from, first = from < 0 ? null : 'sky'
    const spans = route.stops.map((q) => hallSpan(route, q)).filter(([u, v]) => v > from && u < to).sort((p, q) => p[0] - q[0])
    for (const [u, v] of [...spans, [to, Infinity]]) {
      if (u > start && u > a && start < b) out.push({ from: start, to: u, first, last: v === Infinity ? (to > route.way.length ? null : 'sky') : 'hall' })
      start = v
      first = 'hall'
    }
  }
  return out
}
// How much of the light of day reaches a train here, 0..1. It comes suddenly at a mouth.
const short = [6319, 6396]
export function dayAt(route, s) {
  let d = 0
  if (inOpen(route, s)) {
    d = 1
    if (nameOf(route) === 'main' && s > short[0] && s < short[1]) d = 0.12 + 0.88 * exp(-min(s - short[0], short[1] - s) / 9)
  } else for (const m of mouths[nameOf(route)]) d = max(d, 0.75 * exp(-abs(s - m) / 11))
  // The change is as long as a car, not a line.
  return d
}
// Metres to the nearest place under the sky.
export const toOpen = (route, s) => (inOpen(route, s) ? 0 : min(...mouths[nameOf(route)].map((m) => abs(m - s))))
