import { frame } from './sites.js'
import { onLetterWalk, wallName } from './alphabetWallPlan.js'
import { mashtots, statueAt } from './matenadaranStatuesPlan.js'

// The Matenadaran and the ground before it, measured from three photographs with a worked
// out camera (see CREDITS.md) and from the open map. Numbers only.
// The frame of the court: u to the right of a visitor who looks at the museum, v towards
// the avenue, heights from the datum. "s" is the distance from the axis, both sides are alike.
export const museum = [501.75, -781.6, 0.768]
export const court = frame(-6000 + museum[0], 3000 + museum[1], museum[2])
export const datum = 38.2425
// Levels: the terrace before the museum, the court of the monument, the stage under Mashtots.
export const landing = 0.21,
  streetLevel = -6.32
export const stage = { half: 7.1, back: 4.7, from: 16.4, front: 20.5, rise: 0.24 }

// The front of the museum. "out" is the distance before the face of the wall.
export const face = -3.1
export const hall = { half: 16.7, back: -37.5, eaves: 21, top: 21.9 }
export const plinth = { half: 15.6, out: 1.4, high: 2.26 }
// The sill under the great frame. The pedestals of the scholars break forward from it.
export const ledge = { half: 13.64, out: 0.08, high: 3.31 }
export const wing = { from: 15.6, inner: 25.6, outer: 30.6, front: -1.2, back: -5.6, rear: -7.7, end: 10.3, high: 5.15, floor: 0.1 }
// Middles of the arches: three beside the hall, four along each arm.
export const arches = { r: 0.95, wide: 1.03, pitch: 2.36, spring: 2.44, short: [18.35, 20.9, 24.15], arm: [0.2, 2.56, 4.92, 7.28] }

// Sixteen steps between cheeks, a landing, five steps to the door. The first step is a wide
// plate, low cheeks stand on it before the high ones.
export const flights = {
  main: { half: 2.74, foot: 4.75, tread: 0.353, count: 16, base: 0, top: 2.26 },
  upper: { half: 1.88, foot: -3.13, tread: 0.32, count: 5, base: 2.26, top: 3.06 },
  cheek: { from: 2.74, to: 3.95, front: 2.9 },
  low: { from: 2.8, to: 4.05, front: 4.66, high: 0.7 },
  plate: 4.25,
  portal: -5.08,
  door: -5.65,
}
// Two lanes climb from the court to the terrace, each with one hairpin.
export const lanes = {
  open: 4, edge: [9.7, 10.2], wall: [15.1, 15.6], end: 25.3, turn: 15.35,
  low: -2.65, back: -3.05, bend: 13, foot: -4.88, centre: [13, 20.9], inner: 1.5,
}
export const wallLine = lanes.wall[1]
// The wall with the letters steps down outwards: [from, height of the coping].
export const steps = [[0, 0.93], [7.8, 0.37], [12.1, -0.19], [16.4, -0.75], [20.7, -1.31]]
// The outer wall of the lanes, on the inside, from the wing round to the pier at the court.
export const rim = [
  [30.3, 10.3], [30.6, 12], [31.7, 13.7], [31.75, 16.9], [30.4, 18.9], [27.6, 19.95], [13, 19.4],
  ...[1, 2, 3, 4].map((k) => { const a = (Math.PI / 2) * (k / 4); return [13 - 1.5 * Math.sin(a), 20.9 - 1.5 * Math.cos(a)] }),
]
export const pier = [11.45, 21.5, 1.3]
// The pale kerb between the lane and the bed beside the stage.
export const kerb = [[8.95, 15.6], [8.85, 16.8], [8.45, 18.1], [7.85, 19.4], [7.1, 20.5]]

// Thirty-eight steps from Koryun Street, a little right of the axis.
export const approach = { u: 1.1, half: 2.8, top: 40.2, foot: 60.2, count: 38, low: -10.22 }
const tread = (approach.foot - approach.top) / (approach.count - 1)
export const approachStep = (k) => streetLevel - ((streetLevel - approach.low) * (k + 1)) / approach.count
approach.tread = tread

const clamp = (t, a = 0, b = 1) => Math.min(b, Math.max(a, t))
const mix = (a, b, t) => a + (b - a) * t
export function inside(ring, u, v) {
  let odd = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = ring[i], [c, d] = ring[j]
    if (b > v !== d > v && u < ((c - a) * (v - b)) / (d - b) + a) odd = !odd
  }
  return odd
}
const mirror = (list) => list.map(([a, b]) => [-a, b])
// Everything this file draws and one can walk on. The ground of the city is cut open here.
export const yard = { left: [[-31.4, 36.6], [-36.3, 38.6], [-37.4, 39.5]], wall: [[-37.4, 39.5], [-33.9, 10.6], [-30.6, 10.3]] }
export const outline = [
  [-30.6, -7.7], [30.6, -7.7], [30.6, 10.3], [31, 11.9], [32.2, 13.5], [32.25, 17.1], [31.3, 18.7],
  [37.6, 19.4], [36, 22.4], [27, 34], [14.5, 40.7], [4.1, 40.7], [4.1, 60.2], [-1.9, 60.2], [-1.9, 40.7], [-2.6, 40.7], [-2.6, 35.8],
  ...yard.left, ...yard.wall.slice(1),
]
const reach = outline.reduce(([a, b, c, d], [u, v]) => [Math.min(a, u), Math.max(b, u), Math.min(c, v), Math.max(d, v)], [99, -99, 99, -99])
export const onGround = (u, v) => u > reach[0] && u < reach[1] && v > reach[2] && v < reach[3] && inside(outline, u, v)
const laneRing = [[4, 9.95], [30.6, 9.95], ...rim.slice(1), [11.5, 21.2], [7.1, 21.2], ...kerb.slice(1).reverse(), [8.95, 15.35], [4, 15.35]]
const bedRing = [[4.7, 15.3], ...kerb.map(([a, b]) => [a, b]), [4.7 + 2.4, 20.5], [4.7, 16.4]]
export const stageEdge = (v) => clamp(stage.back + ((v - stage.from) / (stage.front - 0.2 - stage.from)) * (stage.half - stage.back), stage.back, stage.half)

// How high the lanes lie: s from the axis.
export function laneLevel(s, v) {
  const { open, end, turn, low, back, bend, foot, centre } = lanes
  if (s >= end) return mix(low, back, clamp((Math.atan2(v - turn, s - end) + Math.PI / 2) / Math.PI))
  if (v < turn) return mix(landing, low, clamp((s - open) / (end - open)))
  if (s >= bend) return mix(back, foot, (end - s) / (end - bend))
  const a = Math.atan2(centre[1] - v, centre[0] - s)
  return mix(streetLevel, foot, clamp(a / (Math.PI / 2) - 0.08, 0, 0.92) / 0.92)
}
// The height of the floor at a place, or null where the ground of the city goes on.
export function level(u, v) {
  if (!onGround(u, v)) return null
  const s = Math.abs(u)
  if (v < 9.95) {
    const { main, upper, cheek, low, plate } = flights
    if (s < upper.half && v < upper.foot) return landing + step(upper, v)
    if (v < face + ledge.out && s < ledge.half) return landing + ledge.high
    if (v < face + plinth.out && s < plinth.half) return landing + plinth.high
    if (s < main.half && v < main.foot) return landing + step(main, v)
    if (s < cheek.to && v < cheek.front) return landing + main.top
    if (s >= low.from && s < low.to && v < low.front) return landing + low.high
    if (s < plate && v > cheek.front && v < main.foot) return landing + main.top / main.count
    // The floor of the arcades lies one low kerb above the terrace.
    return landing + (s > wing.from && (v < wing.front || s > wing.inner) && v < 9.8 ? wing.floor : 0)
  }
  if (v < lanes.turn && s < lanes.open) return landing
  if (inside(laneRing, s, v)) return laneLevel(s, v)
  if (v > 60.2 || (v > approach.top && Math.abs(u - approach.u) < approach.half + 0.4)) {
    const k = Math.floor((v - approach.top) / tread)
    return approachStep(clamp(k, 0, approach.count - 1))
  }
  if (v > wallLine - 0.1 && v < stage.front && s < stageEdge(v)) return streetLevel + stage.rise
  if (inside(bedRing, s, v)) return laneLevel(s, v) + 0.12
  // The little bank of earth between the hairpin and the wall of the hill.
  if (u < -31 && v < bank.front) return bank.y
  return streetLevel
}
export const bank = { front: 18.6, y: -3.3 }
function step({ foot, tread, count, base, top }, v) {
  const k = clamp(Math.floor((foot - v) / tread), 0, count - 1)
  return base + ((top - base) * (k + 1)) / count
}
export const stepAt = step

// The same for everybody who walks or drives: metres above the sea.
const near = (x, z) => Math.abs(x - court.origin.x) < 62 && Math.abs(z - court.origin.z) < 62
export function courtFloor(x, z, wheel) {
  if (!near(x, z)) return null
  const p = court.local(x, z), y = level(p.x, p.z)
  if (y === null) return null
  if (wheel) {
    // The lanes are slopes, and over the steps a tyre rolls as if on a slope.
    const at = (a, b) => level(a, b) ?? y, soft = (d) => clamp(d, -0.32, 0.32)
    const du = soft((at(p.x + 0.4, p.z) - at(p.x - 0.4, p.z)) / 0.8), dv = soft((at(p.x, p.z + 0.4) - at(p.x, p.z - 0.4)) / 0.8)
    const c = Math.cos(court.angle), s = Math.sin(court.angle)
    wheel.gradeX = -(du * c - dv * s)
    wheel.grade = -(du * s + dv * c)
  }
  return datum + y
}
export function courtHeight(x, z) {
  if (!near(x, z)) return null
  const p = court.local(x, z)
  return level(p.x, p.z)
}

// ------------------------------------------------------- the ground of the city around it

const smooth = (t) => t * t * (3 - 2 * t)
const away = (ring, u, v) => {
  if (inside(ring, u, v)) return 0
  let best = Infinity
  for (let i = 0; i < ring.length; i++) {
    const [a, b] = ring[i], [c, d] = ring[(i + 1) % ring.length], l = (c - a) ** 2 + (d - b) ** 2
    const t = clamp(((u - a) * (c - a) + (v - b) * (d - b)) / l)
    best = Math.min(best, Math.hypot(u - a - t * (c - a), v - b - t * (d - b)))
  }
  return best
}
// The court is level up to its edge and falls to Koryun Street from there.
const plateau = [[-4, 36], [-4, 41.4], [14.8, 41.4], [27.6, 34.4], [36.6, 22.6], [38.2, 19], [33, 12], [12, 19]]
function around(u, v, base) {
  // Beside the gate of the west arm the lane is as high as the terrace.
  if (u > -54 && u < -20 && v > -12 && v < 17) {
    const t = Math.min(1, (u + 54) / 13, (v + 11) / 11.6, (17 - v) / 7.4)
    if (t > 0) base += (datum + landing - 0.028 - base) * smooth(t)
  }
  // The pavement of Koryun Street falls to the right, before the steps it is level.
  if (v > 59 && Math.abs(u - approach.u) < 6) {
    const t = Math.min(1, (63 - v) / 2.6) * clamp((6 - Math.abs(u - approach.u)) / 2.8)
    if (t > 0) base += (datum + approach.low - base) * smooth(t)
  }
  if (u > -13 && u < 47 && v > 8 && v < 51) {
    const d = away(plateau, u, v)
    if (d < 8.6) base += (datum + streetLevel - base) * smooth(1 - d / 8.6)
  }
  return base
}
// The city was cut into the hill here: a lane as high as a man over the terrace runs along
// the left side of the hall, and the new building stands on a shelf over Koryun Street. The
// relief of the open data is smooth and knows neither. [u, v, height]
const lane = [[-54.4, 47.4, 0.5], [-42.7, 13.2, 1.1], [-38, -4, 1.8], [-31, -12, 3.2], [-24, -22, 4.4], [-22.6, -38, 4.4]]
// Its corner by the round tower, the way of its long side, and how high the ground may
// stand inside its walls and on the street side.
export const annex = {
  at: [62.5, -103.3], along: [0.2297, -0.9733], deep: 29, long: 72, high: 19, shelf: 0.2,
  garage: [[29, -41], [36.7, -40.5], [57.8, -61.8], [49.7, -69.8], [29.7, -49.7]],
}
function cutHill(u, v) {
  let best = Infinity
  if (u < -8 && u > -75 && v < 60 && v > -75) {
    for (let i = 1; i < lane.length; i++) {
      const [a, b, p] = lane[i - 1], [c, d, q] = lane[i], t = clamp(((u - a) * (c - a) + (v - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))
      const far = Math.hypot(u - a - t * (c - a), v - b - t * (d - b))
      best = Math.min(best, mix(p, q, t) + 1.05 * Math.max(0, far - (v < -9 ? 6 : 4)))
    }
  }
  if (u > 5 && u < 125 && v < -60 && v > -225) {
    const { at, along: [a, b], deep, long, high, shelf } = annex, s = (u - at[0]) * a + (v - at[1]) * b, e = (at[0] - u) * b + (v - at[1]) * a
    const west = Math.max(0, -e - mix(deep + 9, deep, clamp((s - 4) / 10))), north = Math.max(0, s - long), south = Math.max(0, -26 - s)
    const up = high + 1.2 * Math.hypot(west, north, south), down = shelf + 0.02 * Math.max(0, s) + 0.5 * Math.max(0, e - 3) + 0.6 * north + 2 * Math.max(0, -s - 20)
    best = Math.min(best, mix(up, Math.min(up, down), smooth(clamp((e + 11) / 8))))
  }
  if (u > 15 && u < 75 && v < -25 && v > -85) best = Math.min(best, 3.1 + 1.2 * away(annex.garage, u, v))
  return best
}
export function gradeCourt(x, z, base, wheel) {
  if (Math.abs(x - court.origin.x - 50) > 160 || Math.abs(z - court.origin.z + 60) > 190) return base
  const p = court.local(x, z), u = p.x, v = p.z, cap = datum + cutHill(u, v)
  if (cap < base) {
    base = cap
    if (wheel) {
      const c = Math.cos(court.angle), s = Math.sin(court.angle), du = cutHill(u + 0.5, v) - cutHill(u - 0.5, v), dv = cutHill(u, v + 0.5) - cutHill(u, v - 0.5)
      wheel.gradeX = -(du * c - dv * s)
      wheel.grade = -(du * s + dv * c)
    }
  }
  if (!near(x, z)) return base
  if (u < -54 || u > 47 || v < -12 || v > 63) return base
  if (onGround(u, v)) {
    if (wheel) wheel.grade = wheel.gradeX = 0
    // Cars cross the lower court, there the road is the floor itself.
    if (level(u, v) === streetLevel) return datum + streetLevel
    // Plain bottoms under the floors: the steps and the terrace stand on them.
    return datum + (v < 9.95 ? (Math.abs(u) > 11 ? landing - 0.03 : 0) : Math.min(landing, level(u, v)) - 0.03)
  }
  const y = around(u, v, base)
  if (wheel && y !== base) {
    const c = Math.cos(court.angle), s = Math.sin(court.angle)
    const du = around(u + 0.5, v, base) - around(u - 0.5, v, base), dv = around(u, v + 0.5, base) - around(u, v - 0.5, base)
    wheel.gradeX -= du * c - dv * s
    wheel.grade -= du * s + dv * c
  }
  return y
}
// The drawn ground runs on under the walls as high as it is just outside of them, and the
// shader cuts it off along the outline. "elevation" is the ground of the city.
export function drawnCourt(x, z, elevation) {
  if (near(x, z)) {
    const p = court.local(x, z)
    if (onGround(p.x, p.z)) {
      let best = Infinity, spot = null
      for (let i = 0; i < outline.length; i++) {
        const [a, b] = outline[i], [c, d] = outline[(i + 1) % outline.length], l = Math.hypot(c - a, d - b)
        const t = clamp(((p.x - a) * (c - a) + (p.z - b) * (d - b)) / (l * l)), q = [a + t * (c - a), b + t * (d - b)]
        const far = Math.hypot(p.x - q[0], p.z - q[1])
        if (far < best) { best = far; spot = [q[0] + ((d - b) / l) * 0.08, q[1] - ((c - a) / l) * 0.08] }
      }
      const q = court.world(...spot)
      return elevation(q.x, q.z)
    }
  }
  return elevation(x, z)
}
export const courtOpening = `
  vec2 atCourt=streetUV-vec2(${court.origin.x.toFixed(3)},${court.origin.z.toFixed(3)});
  if(max(abs(atCourt.x),abs(atCourt.y))<62.){
    atCourt=vec2(dot(atCourt,vec2(${Math.cos(court.angle).toFixed(6)},${Math.sin(court.angle).toFixed(6)})),dot(atCourt,vec2(${(-Math.sin(court.angle)).toFixed(6)},${Math.cos(court.angle).toFixed(6)})));
    if(atCourt.x>${reach[0].toFixed(2)}&&atCourt.x<${reach[1].toFixed(2)}&&atCourt.y>${reach[2].toFixed(2)}&&atCourt.y<${reach[3].toFixed(2)}){
      const vec2 rim[${outline.length}]=vec2[${outline.length}](${outline.map(([a, b]) => `vec2(${a.toFixed(3)},${b.toFixed(3)})`).join(',')});
      bool within=false;
      for(int i=0;i<${outline.length};i++){
        vec2 a=rim[i], b=rim[(i+1)%${outline.length}];
        if((a.y>atCourt.y)!=(b.y>atCourt.y)&&atCourt.x<(b.x-a.x)*(atCourt.y-a.y)/(b.y-a.y)+a.x)within=!within;
      }
      if(within)discard;
    }
  }
`
// No grass, no planted trees and no posts here: x and z as on the map of Kentron.
export function onMuseumGround(x, z, pad = 1.2) {
  if (Math.abs(x - court.origin.x) > 64 || Math.abs(z - court.origin.z) > 64) return false
  const p = court.local(x, z)
  return onGround(p.x, p.z) || away(outline, p.x, p.z) < pad
}

// ------------------------------------------------------------------------ what is solid

// Upright walls along a line: [points, half thickness, bottom, top]. Tops may fall.
const both = (list) => [...list, ...list.map((o) => ({ ...o, u: -o.u, way: -(o.way || 0) }))]
export function wallsAlong(line, thick, low, high) {
  return line.slice(1).map(([c, d], i) => {
    const [a, b] = line[i], l = Math.hypot(c - a, d - b)
    const top = typeof high === 'function' ? Math.max(high(a, b), high(c, d)) : high
    return { u: (a + c) / 2, v: (b + d) / 2, w: l + thick, d: thick, low, top, way: Math.atan2(d - b, c - a) }
  })
}
const box = (u0, u1, v0, v1, low, top) => ({ u: (u0 + u1) / 2, v: (v0 + v1) / 2, w: u1 - u0, d: v1 - v0, low, top, way: 0 })
export const parapet = 0.9
// The wall along the edge of the terrace is only a seat high.
export const ledgeWall = 0.55
const T = landing
// Piers and columns of the arcades, as [u, v, wide, deep] on the right side.
export const piers = [
  [16.5, -1.7, 1.8, 1], [22.8, -1.5, 0.9, 0.6], [25.3, -1.6, 0.6, 0.8], [26.1, -1.2, 1, 0.6], [26.1, 9.3, 1, 2],
]
const half = arches.pitch / 2
export const columns = [
  // The third arch stands apart behind a pier.
  [(arches.short[0] + arches.short[1]) / 2, wing.front - 0.3], [arches.short[1] + arches.r + 0.3, wing.front - 0.3],
  ...arches.arm.slice(1).map((v) => [wing.inner + 0.5, v - half]),
]
// Old stones along the walls of the arcades: [side, u, v, turn, kind, size].
export const relics = [
  [-1, 29.35, 7.9, 'arch', 1.5], [-1, 29.4, 1.6, 'khachkar', 1.85], [-1, 29.3, -1.6, 'tomb', 1.4], [-1, 27.6, -5.05, 'khachkar', 1.7],
  [-1, 24.15, -5.05, 'capital', 1], [-1, 20.9, -5.05, 'khachkar', 1.95], [-1, 18.35, -5.1, 'base', 0.8],
  [1, 20.9, -5.05, 'capital', 1], [1, 24.15, -5.05, 'khachkar', 1.6], [1, 27.6, -5.05, 'arch', 1.5],
  [1, 29.35, -1.4, 'base', 0.8], [1, 29.4, 0.9, 'khachkar', 1.9], [1, 29.35, 3.2, 'tomb', 1.4], [1, 29.35, 5.6, 'capital', 1], [1, 29.4, 7.9, 'khachkar', 1.75],
]
export const gate = { v: 4.56, half: 1.1 }
export const flag = [20.6, 21.3]
export const bushes = [[13.7, 20.9, 0.95, 1.7], [15.1, 21, 1.1, 2.05], [16.7, 20.9, 1.2, 2.2], [18.4, 20.8, 1, 1.8], [22.6, 20.8, 1.2, 2.1], [24.5, 20.9, 1.25, 2.25], [26.5, 21, 0.95, 1.7], [28, 21, 1.1, 1.9], [29.3, 20.7, 0.7, 1.4]]
export const bollards = [-1, 1].map((k) => [approach.u + k * (approach.half + 0.55), approach.top + 0.75])
export const cheeks = [0, 1, 2, 3].map((k) => {
  const from = approach.top + 0.1 + k * 5.1, to = k === 3 ? approach.foot + 0.3 : from + 5.1
  return { from, to, top: approachStep(clamp(Math.floor((from - approach.top) / tread), 0, approach.count - 1)) + 0.62 }
})
export const rails = [
  ...[-0.86, 0.86].map((d) => [approach.u + d, approach.top - 0.7, approach.top + 4.6]),
  [approach.u, approach.top + 6.2, approach.foot - 0.6],
]
export function solidBlocks() {
  const { main, cheek, low: foot, portal, door } = flights
  const low = streetLevel - 1
  const out = [
    box(-hall.half, hall.half, hall.back, door - 0.05, low, T + hall.top),
    ...both([
      box(flights.upper.half, hall.half, door - 0.05, face, low, T + hall.top),
      box(1, flights.upper.half, door - 0.05, portal, low, T + hall.top),
      box(hall.half, wing.outer, wing.rear, wing.back, low, T + wing.high),
      box(cheek.to, plinth.half, face, face + plinth.out, low, T + plinth.high),
      box(cheek.from, cheek.to, face, cheek.front, low, T + main.top),
      box(foot.from, foot.to, cheek.front, foot.front, low, T + foot.high),
      box(wing.inner, wing.outer, 9.8, wing.end, low, T + wing.high),
      ...piers.map(([u, v, w, d]) => ({ u, v, w, d, low, top: T + wing.high, way: 0 })),
      ...columns.map(([u, v]) => ({ u, v, w: 0.56, d: 0.56, low, top: T + wing.high, way: 0 })),
      box(lanes.open, wing.outer, ...lanes.edge, low, T + ledgeWall),
      ...wallsAlong(rim.map(([a, b], i) => [a + (i < 5 ? 0.25 : 0), b + (i > 2 ? 0.25 : 0)]), 0.5, low, (u, v) => laneLevel(u, v) + parapet - 0.1),
      ...steps.map(([a, y], i) => box(a, steps[i + 1]?.[0] ?? 26, ...lanes.wall, low, y)),
      { u: pier[0], v: pier[1], w: pier[2], d: pier[2], low, top: streetLevel + 1.12, way: 0 },
    ]),
    box(wing.outer - 0.7, wing.outer, wing.back, wing.end, low, T + wing.high),
    box(-wing.outer, 0.7 - wing.outer, wing.back, gate.v - gate.half, low, T + wing.high),
    box(-wing.outer, 0.7 - wing.outer, gate.v + gate.half, wing.end, low, T + wing.high),
    ...relics.map(([k, u, v, , size]) => ({ u: k * u, v, w: 0.75, d: 0.75, low: T, top: T + size, way: 0 })),
    ...wallsAlong(yard.wall.slice(0, 2), 0.5, low, 4.6), ...wallsAlong(yard.wall.slice(1), 0.5, low, T + 0.9),
    ...wallsAlong([[-2.6, 35.8], ...yard.left], 0.5, low, (u) => -5.35 - u * 0.16),
    box(-33.4, -31.9, bank.front - 0.5, bank.front, low, bank.y + 0.35),
    ...cheeks.flatMap(({ from, to, top }) => [-1, 1].map((k) => ({ u: approach.u + k * (approach.half + 0.55), v: (from + to) / 2, w: 1.1, d: to - from, low: low - 6, top, way: 0 }))),
    ...rails.map(([u, a, b]) => ({ u, v: (a + b) / 2, w: 0.12, d: b - a, low: low - 5, top: levelAlong((a + b) / 2) + 1.4, way: 0 })),
    ...bushes.map(([u, v, r]) => ({ u, v, w: r * 1.5, d: r * 1.5, low, top: streetLevel + 1.6, way: 0 })),
    { u: flag[0], v: flag[1], w: 0.3, d: 0.3, low, top: 5, way: 0 },
  ]
  return out
}
const levelAlong = (v) => (v < approach.top ? streetLevel : approachStep(clamp(Math.floor((v - approach.top) / tread), 0, approach.count - 1)))
export function courtWalls(y) {
  return solidBlocks().map(({ u, v, w, d, low, top, way }) => ({ x: u, z: v, w: w / 2, d: d / 2, y: y + low, top: y + top, angle: way }))
}
// The front block of the map is one closed shape. Here one walks through its arcades: the
// solid parts come from courtWalls, and the way from the west has no walls beside it.
export function frontHall(id, pts, passage) {
  if (id !== 20960090) return false
  const p = court.world(0, -5)
  if (!inside(pts.map((q) => [q.x, q.z]), p.x, p.z)) return false
  if (passage) passage.sides = []
  return true
}

// ------------------------------------------------------------------------------ names

export function museumName(x, z) {
  if (onLetterWalk(x, z, 0.3)) return wallName[0]
  if (!near(x, z)) return ''
  const p = court.local(x, z)
  if (!onGround(p.x, p.z) || p.z > approach.top) return ''
  if (p.z > wallLine && p.z < 27 && Math.abs(p.x) < 8) return 'Mashtots & Koryun'
  const stone = statueAt(p.x, p.z)
  return stone && stone !== mashtots ? stone.name[0] : 'Matenadaran'
}
