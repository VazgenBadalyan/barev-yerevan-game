import railLine from './railLine.json' with { type: 'json' }
import { frame } from './sites.js'

const at = (x, z) => ({ x: x - 6000, z: z + 3000 })
const lerp = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t })
const gap = (a, b) => Math.hypot(b.x - a.x, b.z - a.z)
const pose = (p, a, pitch = 0.09) => ({ ...p, yaw: a, pitch, visit: true })
const view = (f, x, z, pitch, turn = 0) => pose(f.world(x, z), f.angle + turn, pitch)
export const homeland = frame(-7235.95, 2827.83, -0.558)
export const joy = frame(-7638.51, 3237.94, -1.469)
export const pioneer = frame(-7393.89, 3612.67, 0.932)
export const portals = [frame(-6771.13, 3071.03, -0.82985), frame(-7100.38, 2769.81, Math.PI - 0.82985)]
export const passageLength = gap(...portals.map((f) => f.origin))
export const railHeights = new Map([
  [223848657, 20.86],
  [419019122, 5.84],
  [842336049, 6.4],
  [1150316341, 6.77],
])
// Round vertices of the mapped centre line with tangent arcs. Keep the
// tunnel straight, including short lengths of the approaches at either end.
const raw = railLine.map(([x, z]) => at(x, z))
const sample = [{ ...raw[0], s: 0 }]
function add(p) {
  const last = sample.at(-1),
    d = gap(p, last)
  if (d > 0.0001) sample.push({ ...p, s: last.s + d })
}
for (let j = 1; j < raw.length - 1; j++) {
  const a = raw[j - 1],
    b = raw[j],
    c = raw[j + 1]
  const cut = Math.min(26, gap(a, b) * 0.483, gap(b, c) * 0.483)
  const u = lerp(b, a, cut / gap(a, b)),
    v = lerp(b, c, cut / gap(b, c))
  for (let i = 0; i <= 36; i++) {
    const t = i / 36
    add(lerp(lerp(u, b, t), lerp(b, v, t), t))
  }
}
add(raw.at(-1))
export const trackLength = sample.at(-1).s
function spot(d) {
  let i = 0,
    j = sample.length - 1
  while (i + 1 < j) {
    const m = (i + j) >> 1
    if (sample[m].s <= d) i = m
    else j = m
  }
  const a = sample[i],
    b = sample[j]
  return lerp(a, b, (d - a.s) / (b.s - a.s))
}
// Forward is the direction of increasing chainage. Positive offset is to
// the right as seen from the locomotive at Hayrenik.
export function track(d, offset = 0) {
  const p = spot(d),
    a = spot(d - 0.32),
    b = spot(d + 0.32)
  const yaw = Math.atan2(b.x - a.x, a.z - b.z)
  return { x: p.x + offset * Math.cos(yaw), z: p.z + offset * Math.sin(yaw), yaw }
}
export function chainage(p) {
  let best = Infinity,
    s = 0
  for (let i = 1; i < sample.length; i++) {
    const a = sample[i - 1],
      b = sample[i]
    const t = Math.max(
      0,
      Math.min(1, ((p.x - a.x) * (b.x - a.x) + (p.z - a.z) * (b.z - a.z)) / (b.s - a.s) ** 2),
    )
    const d = gap(p, lerp(a, b, t))
    if (d < best) {
      s = a.s + (b.s - a.s) * t
      best = d
    }
  }
  return s
}
export const boreStart = chainage(raw[6]),
  boreEnd = chainage(raw[7])
export const bore = frame(raw[6].x, raw[6].z, Math.atan2(raw[6].x - raw[7].x, raw[7].z - raw[6].z))
export const rails = Array.from({ length: Math.ceil(trackLength / 3) + 1 }, (_, i) =>
  track(Math.min(trackLength, 3 * i)),
)
export const stops = [
  {
    id: 223848657,
    name: 'Hayrenik',
    hy: 'Հայրենիք',
    s: 32,
    exit: view(homeland, 0, 4.78, 0.168),
    platform: view(homeland, 0, -22, 0.062, Math.PI),
  },
  {
    id: 419019122,
    name: 'Urakhutyun',
    hy: 'Ուրախություն',
    s: chainage(joy.origin),
    exit: view(joy, 0, 3.27, 0.103, Math.PI),
  },
  {
    id: 842336049,
    name: 'Pionerakan',
    hy: 'Պիոներական',
    s: trackLength - 22,
    exit: view(pioneer, 0, 3.56, 0.073, Math.PI),
  },
]
const picnic = track(stops[1].s, -3.22)
stops[1].platform = pose(picnic, picnic.yaw + Math.PI / 2, 0.065)
const endPlatform = track(stops[2].s + 9, -3.22)
stops[2].platform = pose(endPlatform, endPlatform.yaw + Math.PI - 0.48, 0.081)
export const mouth = portals.map((f) => view(f, 0, 2.53, 0.017))
export const arrival = portals.map((f) => view(f, 0, 2.53, 0.02, Math.PI))
export const fromPassage = [
  arrival[1],
  homeland.world(119, -6),
  homeland.world(66, 9),
  homeland.world(22, 14),
  homeland.world(0, 13),
  stops[0].exit,
]
arrival[1].yaw = Math.atan2(fromPassage[1].x - arrival[1].x, arrival[1].z - fromPassage[1].z)
export const stationSteps = (x, z) => {
  if (Math.abs(x - homeland.origin.x) > 12 || Math.abs(z - homeland.origin.z) > 13) return null
  const p = homeland.local(x, z)
  if (Math.abs(p.x) > 3.22 || p.z < 0 || p.z > 5.51) return null
  return Math.min(8, 1 + Math.floor((5.51 - p.z) / 0.397)) * 0.165
}
// Keep the curved consist and the on-foot collision test on the same bogie centres.
export const consist = [
  [-11.53, 6.83],
  [-4.37, 6.83],
  [2.79, 6.83],
  [11.25, 9.393],
]
const bays = stops.map((q) => consist.map(([d, length]) => ({ ...track(q.s + d), length })))
export function byTrain(x, z, index, r) {
  const bay = bays[index]
  if (Math.abs(bay[1].x - x) > 28 || Math.abs(bay[1].z - z) > 28) return false
  return bay.some((p) => {
    const u = x - p.x,
      v = z - p.z,
      c = Math.cos(p.yaw),
      s = Math.sin(p.yaw)
    return Math.abs(u * c + v * s) < 1.165 + r && Math.abs(u * s - v * c) < p.length / 2 + r
  })
}
// The same for a car, wherever the train is, see carWalls.js.
export const trainWalls = (s) => consist.map(([d, length]) => {
  const { x, z, yaw } = track(s + d)
  return { x, z, w: 1.165, d: length / 2, c: Math.cos(yaw), s: Math.sin(yaw), low: 0.4, top: 3 }
})
export function enterRail(p) {
  for (let i = 0; i < 2; i++) if (gap(p, mouth[i]) < 2.45) return { passage: i }
  for (let [i, b] of stops.entries()) {
    if (byTrain(p.x, p.z, i, 2.33) || gap(b.exit, p) < 3.38 || (b.platform && gap(b.platform, p) < 3.5))
      return { station: i }
  }
  return null
}
export function insideRailYard(x, z) {
  if (x < -7680 || x > -7050 || z < 2660 || z > 3660) return false
  for (let q of [homeland, joy, pioneer, bore]) {
    if (Math.abs(q.origin.x - x) > 63 || Math.abs(q.origin.z - z) > 63) continue
    const p = q.local(x, z)
    if (q === bore ? Math.abs(p.x) < 9 && p.z >= -6 && p.z <= 48 : Math.abs(p.x) < 20 && Math.abs(p.z) < 26)
      return true
  }
  return false
}
export function trackReserve(x, z) {
  if (x >= -7750 && x < -7170 && z >= 2750 && z < 3660) {
    if (insideRailYard(x, z)) return true
    for (const pt of rails) if (Math.abs(x - pt.x) < 6.6 && Math.abs(z - pt.z) < 6.6) return true
  }
  for (const m of mouth) if (Math.abs(m.x - x) < 8 && Math.abs(m.z - z) < 8) return true
  return false
}
const wall = (x, z, w, d, top) => ({ x, z, w: w / 2, d: d / 2, top, y: 0 })
export const fittings = stops.map((q, i) => {
  const side = i === 0 ? 1 : -1
  return {
    side,
    lights: [-14, -6, 6, 14].map((j) => ({
      j,
      lamp: track(q.s + j, side * 4.56),
      bench: Math.abs(j) === 6 ? track(q.s + j + 1.505, side * 4.346) : null,
    })),
  }
})
export const railwayWalls = [
  [bore, [-1, 1].map((s) => wall(4.18 * s, 20.4, 3.66, 40.85, 6.88))],
  ...portals.map((f) => [f, [wall(0, -0.906, 6.212, 1.771, 5.46)]]),
]
for (let { lights } of fittings)
  for (let { lamp, bench } of lights) {
    railwayWalls.push([frame(lamp.x, lamp.z, lamp.yaw), [wall(0, 0, 0.28, 0.28, 4.5)]])
    if (bench) railwayWalls.push([frame(bench.x, bench.z, bench.yaw), [wall(0, 0, 0.633, 2.17, 1.048)]])
  }
const forecourt = view(homeland, 0, 29.3, 0.235)
const stationWalk = [homeland.world(-10, 63), forecourt, stops[0].exit]
const eastMouth = view(portals[0], -4.6, 11.85, 0.13, Math.atan2(4.6, 11.85 - 2.53))
const westMouth = view(portals[1], 0, 17.66, 0.114)
const ticket = (name, hy, id, lookout, walk, extra = {}) => ({
  id,
  name,
  hy,
  ...lookout,
  aliases: [],
  lookout,
  walk,
  guide: 'E to ride the train',
  ...extra,
})
export const railTour = [
  ticket('Hayrenik', 'Հայրենիք', 223848657, forecourt, stationWalk, {
    tour: 'Walk to the station',
    guide: 'Up the steps · E to board',
    aliases: ['Children’s Railway', "Children's railway", 'Railway Park'],
  }),
  ticket('Station stairs', 'Կայարանի աստիճաններ', 223848657, stops[0].exit, stationWalk),
  ticket('Train platform', 'Կառամատույց', 223848657, stops[0].platform, [stops[0].platform]),
  ticket('Saryan tunnel', 'Սարյանի թունել', 41219382, eastMouth, [eastMouth, mouth[0]], {
    tour: 'Walk to tunnel',
    guide: 'E under the arch · W to walk underground',
    aliases: ['Kond tunnel', 'Pedestrian tunnel'],
  }),
  ticket('Gorge entrance', 'Հրազդանի թունել', 41219382, westMouth, [westMouth, mouth[1]], {
    tour: 'Walk to tunnel',
    guide: 'E to head back to Saryan',
  }),
  ticket(
    'Railway tunnel',
    'Երկաթուղու թունել',
    1150316341,
    view(bore, 0, -19, 0.153, Math.PI),
    [view(bore, 0, -19, 0.153, Math.PI)],
    { guide: 'Walk through the stone arch' },
  ),
  ticket(
    'Urakhutyun',
    'Ուրախություն',
    419019122,
    view(joy, 0, 19.1, 0.131),
    [view(joy, 0, 19.1, 0.131), stops[1].platform],
    { tour: 'Walk to station', aliases: ['Joy', 'Uraxutyun'] },
  ),
  ticket(
    'Pionerakan',
    'Պիոներական',
    842336049,
    view(pioneer, 0, 25.81, 0.169),
    [view(pioneer, 0, 25.81, 0.169), stops[2].exit],
    { tour: 'Walk to station', aliases: ['Pioneer'] },
  ),
]

// Three advance whistle boards. Distances are to the train centre, with a
// second set of trigger positions in the reverse direction.
export const whistles = [185, 503, 874]
export const signals = (direction) =>
  whistles.map((d) => d - direction * 12).sort((a, b) => (a - b) * direction)
export function nextBoard({ direction, s, target }, marked) {
  return signals(direction).find(
    (d) => (d - s) * direction >= -14 && (stops[target].s - d) * direction > 0 && !marked.has(d),
  )
}
export function advance(state, dt, fast, brake) {
  const remaining = Math.abs(stops[state.target].s - state.s)
  // Brake automatically for the platform. A stopped train can be restarted.
  const max = Math.min(fast ? 19.2 : 11.84, Math.sqrt(2 * 2.09 * remaining))
  const target = brake ? 0 : max
  state.speed += Math.max(-(brake ? 4.5 : 2.66) * dt, Math.min(2.29 * dt, target - state.speed))
  const distance = state.speed * dt
  if (remaining < distance + 0.008) {
    state.s = stops[state.target].s
    state.speed = 0
    return true
  }
  state.s += state.direction * distance
  return false
}
// The paved places before the stations and the path to the underpass, where no grass grows.
const railStone = [
  [homeland, [-17, -23, 34, 37], [-3.7, 7, 7.4, 48], [-32, -21.6, 66, 6.83]],
  [joy, [-18, -2, 36, 12]],
  [pioneer, [-44, -9, 61, 32]],
]
export function railFloor(x, z) {
  if (x < -7740 || x > -7065 || z < 2610 || z > 3790) return false
  for (const [site, ...rects] of railStone) {
    const p = site.local(x, z)
    if (rects.some(([a, b, w, d]) => p.x > a - 0.35 && p.x < a + w + 0.35 && p.z > b - 0.35 && p.z < b + d + 0.35)) return true
  }
  for (let i = 1; i < fromPassage.length; i++) {
    const a = fromPassage[i - 1], b = fromPassage[i], u = b.x - a.x, v = b.z - a.z,
      t = Math.max(0, Math.min(1, ((x - a.x) * u + (z - a.z) * v) / (u * u + v * v || 1)))
    if (Math.hypot(x - a.x - u * t, z - a.z - v * t) < 1.9) return true
  }
  return rails.some((p) => Math.abs(p.x - x) < 3 && Math.abs(p.z - z) < 3 && Math.hypot(p.x - x, p.z - z) < 2.4)
}
export function railPaving(c, cx, cz, pad) {
  if (cx + pad < -7740 || cx - pad > -7065 || cz + pad < 2610 || cz - pad > 3790) return
  c.save()
  c.beginPath()
  for (let p of rails) c.lineTo(p.x, p.z)
  for (let [w, color] of [
    [33, '#667f3c'],
    [9.5, '#839255'],
    [3.85, '#998a73'],
    [2.4, '#706559'],
  ]) {
    c.lineWidth = w
    c.strokeStyle = color
    c.stroke()
  }
  // Break up the ballast, with a loose shoulder outside the sleepers.
  for (let [k, p] of rails.entries()) {
    if (Math.abs(p.x - cx) > pad || Math.abs(p.z - cz) > pad) continue
    let seed = 9104 + k * 313
    const change = () => (seed = (seed * 48271) % 2147483647) / 2147483647
    for (let i = 0; i < 63; i++) {
      const r = change() * 0.23 + 0.046
      c.fillStyle = ['#69584b', '#867567', '#554f46', '#968878'][i % 4]
      c.fillRect(p.x - 1.61 + change() * 3.22, p.z - 1.61 + change() * 3.22, r, r)
    }
  }
  for (const [site, ...rects] of railStone) {
    c.save()
    c.translate(site.origin.x, site.origin.z)
    c.rotate(site.angle)
    c.fillStyle = '#c4b59f'
    for (const q of rects) c.fillRect(...q)
    c.restore()
  }
  c.beginPath()
  for (let p of fromPassage) c.lineTo(p.x, p.z)
  c.strokeStyle = '#b8ab93'
  c.lineWidth = 3.26
  c.stroke()
  c.restore()
}
