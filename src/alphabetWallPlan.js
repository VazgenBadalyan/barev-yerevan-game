import { letters } from './alphabetWallLetters.js'

// The wall with the letters of Mesrop Mashtots on the upper Mashtots Avenue, from the
// corner of Sarmen Street to the kiosk at the foot of the Matenadaran. No browser code
// here: the tests and the streets use the same numbers as the drawing. Metres, east is x.
export const wallName = ['The Eternal Alphabet', 'Հայոց գրերի երթ']

// One letter after the other: pilaster, strip of wall, the pale field, strip of wall.
export const bay = 1.86
export const field = { w: 1.06, h: 2.2, deep: 0.07 }
export const pier = { w: 0.38, out: 0.05 }
export const band = 0.52 // of tuff between a field and the cornice
export const crown = 0.27 // the cornice itself
export const thick = 0.42
const first = 0.74 // the wide pier with the big brass plate begins the wall
const gate = 1.57 * bay // a small green gate stands between two letters

// The avenue bends here and the wall follows it: straight up to the letter Յ, then seven
// letters in a curve towards the street, a corner, and six letters to the kiosk.
const start = [-5688.6, 2404.9]
const uphill = 41.7
const curve = [46, 51, 56, 61, 65, 69, 72]
const last = 41.4
// The plinth and the cornice climb in steps, mostly after every second letter.
const steps = [3, 2, 2, 2, 2, 2, 2, 3, 2, 2, 2, 2, 2, 2, 2, 2]

// From the wall to the kerb at the lower end of every bay, measured on the map.
const kerb = [8.5, 8.75, 8.75, 9, 9, 9.25, 9.25, 9.5, 9.5, 9.75, 9.75, 10, 10.25, 10.5, 10.75, 11, 11.25, 11.75, 12, 12.5, 13, 13.25, 13.5, 13.5, 13.75, 13.75, 13.5, 13.25, 10.5, 10, 9.5, 9, 9, 9]

const list = []
for (const [i, letter] of letters.entries()) {
  if (letter.hy === 'Մ') list.push({ gate: true, width: gate, angle: uphill })
  const k = i - letters.findIndex((q) => q.hy === 'Ն')
  list.push({ letter, width: bay, angle: k < 0 ? uphill : k < curve.length ? curve[k] : last })
}
let [x, z] = start,
  before = null
const go = (angle, far) => {
  const a = (angle * Math.PI) / 180
  x += Math.sin(a) * far
  z -= Math.cos(a) * far
}
// "a" and "b" are the ends of a bay in the line of the wall, "t" runs uphill, "n" points
// to the street.
let group = 0,
  left = steps[0]
export const bays = list.map((q, i) => {
  const lead = i ? 0 : first
  const a = [x, z]
  go(q.angle, q.width + lead)
  const r = (q.angle * Math.PI) / 180
  if (!left) left = steps[++group]
  left--
  const turn = before === null ? 0 : q.angle - before
  before = q.angle
  return { ...q, kerb: kerb[i], lead, a, b: [x, z], length: q.width + lead, t: [Math.sin(r), -Math.cos(r)], n: [Math.cos(r), Math.sin(r)], group, turn }
})
export const wallEnd = [x, z]
export const groups = group + 1

// A point of a bay: metres along it from its lower end, and metres before the wall.
export const at = (q, u, d = 0) => [q.a[0] + q.t[0] * u + q.n[0] * d, q.a[1] + q.t[1] * u + q.n[1] * d]

// The height of the ledge under the letters, of every group. "ground" knows the pavement.
export function ledges(ground) {
  const high = Array(groups).fill(-Infinity)
  for (const q of bays) for (const u of [0, q.length]) high[q.group] = Math.max(high[q.group], ground(...at(q, u, 0.3)))
  return high.map((y) => y + 0.34)
}
export const wallHeight = field.h + band + crown

// How far a place is before the wall (more than 0 on the side of the street) and how far
// the kerb is there, or null where the wall ends.
export function ahead(px, pz) {
  let best = null
  for (const [i, q] of bays.entries()) {
    const dx = px - q.a[0],
      dz = pz - q.a[1],
      u = dx * q.t[0] + dz * q.t[1],
      d = dx * q.n[0] + dz * q.n[1],
      // Before a bend that opens to the street two bays leave a wedge between them.
      wide = 0.6 + Math.max(0, d) * 0.2
    if (u < -wide || u > q.length + wide || (best && Math.abs(d) >= Math.abs(best.d))) continue
    const s = Math.min(1, Math.max(0, u / q.length))
    best = { d, kerb: q.kerb + ((bays[i + 1]?.kerb ?? q.kerb) - q.kerb) * s }
  }
  return best
}
// The pavement before the wall: stones up to the kerb, no lawn, no hedge, no tree in the
// middle of the way. The trees at the kerb keep their place.
const frame = [-5694, -5630, 2350, 2418]
export function onLetterWalk(px, pz, rim = 2.1) {
  if (px < frame[0] || px > frame[1] || pz < frame[2] || pz > frame[3]) return false
  const q = ahead(px, pz)
  return q !== null && q.d > -1.4 && q.d < q.kerb - rim
}
// The same pavement as an outline for the painter of the ground.
export function letterWalk(rim = 0.25) {
  const front = [],
    foot = []
  for (const [i, q] of bays.entries()) {
    if (!i) {
      foot.push(at(q, -0.8, -0.2))
      front.push(at(q, -0.8, q.kerb - rim))
      continue
    }
    const p = bays[i - 1],
      [a, b] = [at(p, p.length, q.kerb - rim), at(q, 0, q.kerb - rim)]
    foot.push(at(q, 0, -0.2))
    // The corner opens a wedge towards the street, the bends before it close one.
    if (q.turn < -20) front.push(at(p, p.length, p.kerb - rim), b)
    else front.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2])
  }
  const q = bays.at(-1)
  foot.push(at(q, q.length, -0.2))
  front.push(at(q, q.length, q.kerb - rim))
  return [...foot, ...front.reverse()]
}
export const letterGround = letterWalk().map(([a, b], i) => (i ? 'L' : 'M') + a.toFixed(2) + ' ' + b.toFixed(2)).join('') + 'Z'
// A bed of bare earth runs along the wall from the green gate to the corner. Old trees
// stand in it, some of them lean, and all have white feet.
const bay0 = (hy) => bays.findIndex((q) => (hy === 'gate' ? q.gate : q.letter?.hy === hy))
const bed = [bay0('gate') + 1, bay0('Վ')]
export function bedOutline(from = 0.1, to = 1.35) {
  const line = bays.slice(...bed)
  const q = line.at(-1)
  const edge = (d) => [...line.map((q) => at(q, 0, d)), at(q, q.length - 0.4, d)]
  return [...edge(from), ...edge(to).reverse()]
}
export const letterBed = bedOutline().map(([a, b], i) => (i ? 'L' : 'M') + a.toFixed(2) + ' ' + b.toFixed(2)).join('') + 'Z'
const spot = (hy, u, d) => at(bays[bay0(hy)], u, d)
// [x, z, height, kind (see treeShapes.js), white foot]
const ash = 7, plane = 1, poplar = 2
export const wallTrees = [
  [...spot('Յ', 0, 0.86), 13.2, ash, 1],
  [...spot('Ն', 0, 0.92), 13.8, ash, 1],
  [...spot('Պ', 0, 0.84), 12.4, ash, 1],
  [...spot('Ռ', 0, 0.86), 11.8, ash, 1],
  [...spot('Խ', 1.8, 5.6), 5.9, plane, 1],
  // Old ones out on the pavement, seen in a photograph from across the avenue.
  [...spot('Ա', 1.7, 5), 15.5, plane, 0],
  [...spot('Է', 0.4, 4.4), 15, plane, 0],
  [...spot('Ը', 1.5, 4.4), 13.5, ash, 0],
  [...spot('Ղ', 0.2, 2.5), 16, plane, 1],
]
// Behind the wall white poplars look over it, a close row on the slope.
export const poplars = [['Է', 6.2, 15], ['Թ', 5, 17.5], ['ԺԻ', 6.6, 16], ['Խ', 4.6, 18.5], ['Կ', 6, 19.5], ['Հ', 4.4, 17], ['Ղ', 5.6, 20], ['gate', 4.2, 18.5], ['Մ', 6, 19], ['Ն', 4.4, 17.5], ['Չ', 5.4, 19], ['Ռ', 4.2, 16.5]].map(([hy, d, h]) => [...spot(hy, 0.7, -d), h, poplar, 1])
// The square bed of the young plane at the edge of the way, and two grey cabinets of the
// telephone company to the right of the gate.
export const pit = { at: spot('Խ', 1.8, 5.6), half: 0.95 }
export const cabinets = [['Մ', -0.62, 0.42, 0.95, 1.42], ['Մ', 0.55, 0.44, 0.7, 1.24]].map(([hy, u, d, w, h]) => ({ q: bays[bay0(hy)], u, d, w, h }))
export const bins = [spot('Կ', 0.4, 6.9)]
// The kiosk of black glass at the upper end: id of the block on the map, height of its walls.
export const kiosk = { id: 1303472489, h: 3.3, pts: [[-5645.1, 2357.5], [-5642.2, 2359.8], [-5637.3, 2353.5], [-5640.2, 2351.3]] }

// The boxes of the wall are written in metres of the city already.
export const letterSite = { name: wallName[0], world: (a, b) => ({ x: a, z: b }) }
// What nobody walks or drives through: boxes for streets.registerSite, one for a bay.
export function solids(ground) {
  const y = ledges(ground)
  const small = ([x, z], r, high) => ({ x, z, w: r, d: r, y: ground(x, z) - 0.3, top: ground(x, z) + high })
  const things = [
    ...wallTrees.map((t) => small(t, 0.17, 4)),
    ...bins.map((p) => small(p, 0.24, 0.8)),
    ...cabinets.map(({ q, u, d, w, h }) => ({ ...small(at(q, u, d), w / 2, h), d: 0.24, angle: Math.atan2(q.t[1], q.t[0]) })),
  ]
  return [...things, ...bays.map((q) => {
    const [cx, cz] = at(q, q.length / 2, -thick / 2 + 0.11)
    return { x: cx, z: cz, w: q.length / 2 + 0.03, d: thick / 2 + 0.1, y: Math.min(...[0, q.length].map((u) => ground(...at(q, u)))) - 0.5, top: y[q.group] + wallHeight, angle: Math.atan2(q.t[1], q.t[0]) }
  })]
}
