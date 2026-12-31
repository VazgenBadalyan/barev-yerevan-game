// The open part of the metro in the city: from the tunnel mouth beside Sevan street past
// Sasuntsi David to where it dips under Garegin Nzhdeh street. Numbers only, so tests and other files can ask
// where the tracks lie, how high the rails are and where nobody may plant a tree.
// The line runs from north (z 5037) to south, so every shape here is a function of z.
import { frame } from './sites.js'

const { hypot, max, min, floor, ceil, abs, atan2, atan, round } = Math

// Middle between the two tracks and the distance from track to track (OpenStreetMap, at the
// mouth and at the platform moved by about a metre: a platform of 10 m needs 13 m between
// the tracks, and Sevan street keeps its pavement).
const course = [
  [4960, -6545.5, 5.6], [5037, -6556.9, 5.6], [5150, -6559.8, 5.6], [5300, -6565, 5.7], [5420, -6569.3, 5.6], [5600, -6579.1, 5.2], [5800, -6597, 4.8], [5950, -6604.4, 4.6],
  [6050, -6616, 4.8], [6090, -6625.5, 5.1], [6170, -6646.6, 5.2], [6220, -6657, 7.2], [6260, -6662, 10.6], [6300, -6665.55, 13], [6309, -6665.9, 13], [6440, -6670.4, 13],
  [6480, -6672.4, 12.4], [6520, -6675.8, 9], [6560, -6678.7, 6], [6600, -6679.8, 5.3], [6660, -6673.4, 5.2], [6700, -6667.2, 5.2], [6750, -6659.8, 5.2], [6800, -6652, 5.2], [6860, -6646.9, 5.2], [6930, -6646.9, 5.2],
]
// Height of the rail heads above the street. No photo shows them: out of the tunnel, over
// Kristapor street, down under the sidings, up to the platform and down again before Garegin
// Nzhdeh street, never steeper than 1 in 24.
const climb = [
  [4960, -7.2], [5037, -6.3], [5152, -2.2], [5215, 0], [5385, 5], [5452, 5], [5670, 0.55], [5964, 0.55], [6088, -4.1], [6170, -4.1], [6304, 1.2], [6520, 1.2], [6560, 0.9], [6702, -4.2], [6740, -5.2], [6930, -5.4],
]
export const from = 4960, to = 6930, mouth = 5037, farEnd = 6714
export const gauge = 1.52, sill = 1.12

// A soft curve through the points: a tangent for each of them from its two neighbours.
function through(list, k) {
  const m = list.map((p, i) => {
    const a = list[max(0, i - 1)], b = list[min(list.length - 1, i + 1)]
    return (b[k] - a[k]) / (b[0] - a[0])
  })
  return (z) => {
    let i = 0
    while (i < list.length - 2 && list[i + 1][0] < z) i++
    const a = list[i], b = list[i + 1], h = b[0] - a[0], t = max(0, min(1, (z - a[0]) / h)), s = t * t, c = s * t
    return (2 * c - 3 * s + 1) * a[k] + (c - 2 * s + t) * h * m[i] + (3 * s - 2 * c) * b[k] + (c - s) * h * m[i + 1]
  }
}
const straight = (list, z) => {
  let i = 0
  while (i < list.length - 2 && list[i + 1][0] < z) i++
  const [a, u] = list[i], [b, v] = list[i + 1]
  return u + (v - u) * max(0, min(1, (z - a) / (b - a)))
}
// Everything is worked out once, every two metres.
const step = 2, size = (to - from) / step + 1
const table = (f) => {
  const values = Float32Array.from({ length: size }, (_, i) => f(from + i * step))
  return (z) => {
    const at = max(0, min(size - 1.001, (z - from) / step)), i = floor(at)
    return values[i] + (values[i + 1] - values[i]) * (at - i)
  }
}
export const middle = table(through(course, 1))
export const gap = table(through(course, 2))
// Rails bend softly from one slope into the next, within 36 metres.
export const rail = table((z) => {
  let sum = 0
  for (let k = -9; k <= 9; k++) sum += straight(climb, z + k * 2)
  return sum / 19
})
// side: 1 the eastern track (trains to the north), -1 the western one (to the south).
export const track = (z, side) => middle(z) + (side * gap(z)) / 2
// Heading of a track on its way south, as the compass of the game has it (PI is south).
export const heading = (z, side = 0) => {
  const f = (q) => (side ? track(q, side) : middle(q))
  return Math.PI - atan2(f(z + 2) - f(z - 2), 4)
}
// Top of the ballast between and beside the sleepers.
export const bed = (z) => rail(z) - 0.27

// The street passes below here, and here the line lies under the sidings of the railway.
export const bridge = { from: 5402.5, to: 5435.5, deep: 0.62 }
export const cover = { from: 6092, to: 6166 }
export const platform = { from: 6309, to: 6440, half: 5.05, high: sill }
// The frame of the station: z runs south along the platform, x east.
export const station = frame(middle(6374.5), 6374.5, -atan((middle(6440) - middle(6309)) / 131))

// How far the inner side of a wall or fence stands from the middle of its track.
export const wallAt = 2.32, thick = 0.34
const within = (z, q) => z > q.from && z < q.to
export const atStation = (z) => z > 6262 && z < 6500
// How far it is from a place to the line, and from how far away the line is drawn at all.
export function toLine(p) {
  const z = max(mouth, min(farEnd, p.z))
  return hypot(p.x - middle(z), p.z - z)
}
export const seen = (phone) => (phone ? 420 : 900)
// The outer face of the line on one side: where it ends for people on the street.
export const reach = (z, side) => track(z, side) + side * (wallAt + thick)

// Where the ground is cut open. The walls stand on both edges of these.
export const cuts = [{ from: mouth, to: 5226 }, { from: 5966, to: cover.from }, { from: cover.to, to: 6287 }, { from: 6578, to: farEnd }]
export const inCut = (z) => cuts.some((q) => within(z, q))
const spacing = 8
const row = (q, side) => Array.from({ length: ceil((q.to - q.from) / spacing) + 1 }, (_, i) => track(q.from + i * spacing, side) + side * (wallAt + 0.12))
const text = (list) => `float[${list.length}](${list.map((v) => v.toFixed(2)).join(',')})`
// A piece of shader that leaves these holes in the ground. uv: city coordinates.
export const holes = cuts.map((q, i) => `
      if(streetUV.y>${q.from.toFixed(1)}&&streetUV.y<${q.to.toFixed(1)}){
        float railAt${i}=(streetUV.y-${q.from.toFixed(1)})/${spacing}.; int railN${i}=int(railAt${i}); float railT${i}=railAt${i}-float(railN${i});
        float railW${i}[${row(q, 1).length}]=${text(row(q, -1))}; float railE${i}[${row(q, 1).length}]=${text(row(q, 1))};
        if(streetUV.x>mix(railW${i}[railN${i}],railW${i}[railN${i}+1],railT${i})&&streetUV.x<mix(railE${i}[railN${i}],railE${i}[railN${i}+1],railT${i}))discard;
      }`).join('')
// Does a hole touch a square with this middle and half side?
export const touches = (x, z, r) => cuts.some((q) => {
  const a = max(q.from, z - r), b = min(q.to, z + r)
  if (a >= b) return false
  for (let u = a; ; u = min(b, u + 12)) {
    if (abs(middle(u) - x) < r + gap(u) / 2 + 3) return true
    if (u >= b) return false
  }
})

// Is a place inside the fences, with pad metres to spare? Nothing is planted or parked here.
export function onLine(x, z, pad = 0) {
  if (z < mouth - 3 - pad || z > farEnd || x < -6720 || x > -6540) return false
  const m = middle(z), half = gap(z) / 2 + wallAt + thick + pad
  return abs(x - m) < half
}
// The strip that stays free of trees, yards and garages. Under the bridge the street goes on.
export const keepsClear = (x, z) => onLine(x, z, atStation(z) ? 3 : z > 5380 && z < 5460 ? 4 : 1.6)

// For feet and tyres: how high it is inside the fences. Null outside and on the street.
export function railFloor(x, z, y = 0) {
  if (!onLine(x, z, -thick)) return null
  if (within(z, cover) && y > -1.5) return null
  // Under the bridge is the street, also for those who ask without saying how high they are.
  if (within(z, { from: bridge.from - 1, to: bridge.to + 1 }) && !(y >= 3 && y < Infinity)) return null
  if (z > platform.from - 6 && z < platform.to + 6) {
    const p = station.local(x, z)
    if (abs(p.x) < platform.half) return rail(z) + platform.high
  }
  return bed(z)
}
// The nearest place outside the fences for somebody who got in, on the side he is nearer to:
// not on the street under the bridge, not in the house that stands close to the platform and
// not in the tunnel.
export function wayOut(x, z) {
  const side = x > middle(z) ? 1 : -1
  if (within(z, { from: bridge.from - 3, to: bridge.to + 3 })) z = z < (bridge.from + bridge.to) / 2 ? bridge.from - 4 : bridge.to + 4
  else if (side < 0 && z > 6408 && z < 6464) z = z < 6440 ? 6406 : 6466
  z = max(mouth + 2, min(farEnd - 4, z))
  return { x: reach(z, side) + side * 1.4, z, yaw: side > 0 ? Math.PI / 2 : -Math.PI / 2 }
}
// Has somebody got onto the tracks? Then "back" puts him down outside the fences at once.
export function strayed({ x, y, z }, back) {
  if (railFloor(x, z, y) === null) return
  const q = wayOut(x, z)
  back(q.x, q.z, q.yaw)
}

// Fences and walls that stop people and cars, as straight pieces: local to the city.
// top: height above the street. Under the bridge only the abutments stop anybody.
export const fenceTop = (z, side) => {
  const b = bed(z)
  return b > 1.1 ? b + 1.25 : b > 0.4 ? b + 1.6 : 2.05
}
export function barriers(long = 9) {
  const out = []
  for (const side of [-1, 1]) {
    for (let z = mouth; z < farEnd; ) {
      const next = min(farEnd, z < bridge.from && z + long > bridge.from ? bridge.from : z + long)
      if (z >= bridge.from && z < bridge.to) {
        z = bridge.to
        continue
      }
      const a = [track(z, side) + side * (wallAt + thick / 2), z], b = [track(next, side) + side * (wallAt + thick / 2), next]
      out.push({ x: (a[0] + b[0]) / 2, z: (z + next) / 2, w: thick / 2, d: hypot(b[0] - a[0], next - z) / 2 + 0.05, angle: -atan2(b[0] - a[0], next - z), y: 0, top: round(max(fenceTop(z, side), fenceTop(next, side)) * 100) / 100 })
      z = next
    }
  }
  // The two ends of the ramp at the street, and the parapets above the tunnel mouths.
  for (const [z, top] of [[bridge.from - 0.2, 3.9], [bridge.to + 0.2, 3.9], [mouth - 0.2, 1.1], [farEnd + 0.2, 1.1]]) {
    const w = track(z, -1) - wallAt - thick, e = track(z, 1) + wallAt + thick
    out.push({ x: (w + e) / 2, z, w: (e - w) / 2, d: 0.2, angle: 0, y: 0, top })
  }
  // The girders of the bridge, for somebody who got up there. The street passes below them.
  for (const side of [-1, 1]) out.push({ x: track(5419, side) + side * (wallAt + thick / 2), z: 5419, w: thick / 2, d: 16.6, angle: 0.045, y: 0, top: 6.2, ceiling: 4.3 })
  return out
}

// The entry in the list of metroCuts.js: the holes, the floor, the walls and the ground of the
// strip. The passage to the station lies below the street, so its path is taken off the map.
const spanOf = (z, r) => max(mouth - 4, z - r) < min(farEnd, z + r)
export const railCut = {
  name: 'rails',
  near: (x, z, r) => {
    if (x < -6720 - r || x > -6530 + r || !spanOf(z, r)) return false
    for (let u = max(mouth, z - r), b = min(farEnd, z + r); ; u = min(b, u + 12)) {
      if (abs(middle(u) - x) < r + gap(u) / 2 + 5) return true
      if (u >= b) return false
    }
  },
  glsl: `
      if(streetUV.x>-6700.&&streetUV.x<-6545.){${holes}
      }`,
  floor: railFloor,
  clear: (x, z) => keepsClear(x, z),
  // The way of the map from the passage up to the platform: only passengers take it.
  hides: (pts) => pts.every((p) => railFloor(p.x, p.z) !== null),
  site: frame(0, 0, 0),
  walls: barriers(),
  roofs: [{ top: 4.62, ceiling: 4.3, pts: [[-1, bridge.from], [1, bridge.from], [1, bridge.to], [-1, bridge.to]].map(([s, z]) => ({ x: reach(z, s), z })) }],
  paint(c) {
    c.fillStyle = '#709947'
    for (const [a, b] of [[-6692, -6676], [-6655, -6600]]) c.fillRect(a, 6291.6, b - a, 6)
    c.fillStyle = '#8a8378'
    for (const [a, b] of [[mouth, bridge.from], [bridge.to, cover.from], [cover.to, farEnd]]) {
      c.beginPath()
      for (let z = a; z < b + 8; z += 8) c.lineTo(reach(min(z, b), -1) + 0.1, min(z, b))
      for (let z = b; z > a - 8; z -= 8) c.lineTo(reach(max(z, a), 1) - 0.1, max(z, a))
      c.closePath()
      c.fill()
    }
  },
}

// ------------------------------------------------------------------ trains
// One train on each track comes by from time to time. Everything follows from the clock,
// so nothing has to be kept up while nobody is near.
export const pitch = 19.2
export const looks = ['orange', 'sky', 'orange', 'lime', 'orange', 'royal']
export const carsOf = { orange: 2, sky: 3, lime: 2, royal: 3 }
const speed = 15.5, brake = 0.95, start = 0.85, dwell = 15
const stopAt = (platform.from + platform.to) / 2
// Metres from the far point to the stop and from there out of the picture again.
const legs = { 1: [stopAt - 4985, 6900 - stopAt], '-1': [6900 - stopAt, stopAt - 4985] }
const slow = (far, t) => {
  // Runs at full speed and brakes in front of the platform.
  const b = speed / brake, run = (far - (speed * b) / 2) / speed
  if (t < run) return [speed * t, speed]
  const left = max(0, run + b - t)
  return [far - (brake * left * left) / 2, brake * left]
}
const fast = (t) => {
  const a = speed / start
  return t < a ? [(start * t * t) / 2, start * t] : [(speed * a) / 2 + speed * (t - a), speed]
}
const arrive = (far) => far / speed + speed / brake / 2
const leave = (far) => far / speed + speed / start / 2
// dir: 1 southwards on the western track, -1 northwards on the eastern one.
export const every = 96
export function trainAt(t, dir) {
  const [here, away] = legs[dir], shift = dir > 0 ? 0 : 57, n = floor((t + shift) / every), q = (t + shift) - n * every
  // The run may be longer than the time between two trains: the older one is asked for too.
  const out = []
  for (const [k, u] of [[n, q], [n - 1, q + every]]) {
    const a = arrive(here), whole = a + dwell + leave(away)
    if (u >= whole) continue
    const [d, v] = u < a ? slow(here, u) : u < a + dwell ? [here, 0] : fast(u - a - dwell).map((w, i) => (i ? w : w + here))
    if (d > here + away) continue
    out.push({ n: k, dir, look: looks[(((k * 5 + (dir > 0 ? 0 : 2)) % looks.length) + looks.length) % looks.length], z: dir > 0 ? 4985 + d : 6900 - d, v, doors: u >= a + 1 && u < a + dwell - 3 ? 1 : 0, phase: u < a ? 'comes' : u < a + dwell ? 'stands' : 'goes', since: u < a ? a - u : u - a - dwell })
  }
  return out
}
