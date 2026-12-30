import { frame } from './sites.js'
// The library is mapped on level -1, so omit its footprint from the street.
export const libraryId = 1302423821

// OSM fountain 1132931840. Axes run parallel to the Nalbandyan steps
// and the underground passage to the entrance at 82.74,727.09.
export const courtSite = frame(-5913.12, 3705.82, 0.366)
export const lower = -5.76
const pi = Math.PI
// The lower stair landings meet a 52 by 46 metre concourse. The third
// flight has a short covered extension towards the park.
// open: how far the stair lies under the sky. The rest goes down under the terrace.
export const metroFlights = [
  { x: -37.93, z: 21.7, dx: 1, dz: 0, length: 19.64, half: 3.06, count: 34, open: 11.5 },
  { x: -18.25, z: -31.15, dx: 0, dz: 1, length: 17.66, half: 2.12, count: 40, open: 11.3 },
  { x: 20.35, z: 43.7, dx: 0, dz: -1, length: 9.36, half: 2.38, count: 32, open: 6.4 },
]
export const pointOnFlight = (q, u, v = 0) => [q.x + q.dx * u - q.dz * v, q.z + q.dz * u + q.dx * v]
export function nearMetro(x, z) {
  return Math.abs(x - courtSite.origin.x) < 61 && Math.abs(z - courtSite.origin.z) < 60
}
export function metroClear(x, z) {
  if (!nearMetro(x - 6000, z + 3000)) return false
  const p = courtSite.local(x - 6000, z + 3000)
  return p.x > -44 && p.x < 32 && p.z > -36 && p.z < 48
}
// Below the terrace, away from the opening: no snow falls there. Metres of the city.
export function courtDry({ x, y, z }) {
  if (y > -2 || !nearMetro(x, z)) return false
  const p = courtSite.local(x, z)
  return Math.hypot(p.x, p.z) > 16.5
}
export function metroStep(x, z) {
  if (!nearMetro(x, z)) return null
  const p = courtSite.local(x, z)
  for (const q of metroFlights) {
    const dx = p.x - q.x,
      dz = p.z - q.z,
      u = dx * q.dx + dz * q.dz
    if (u < 0 || u >= q.length || Math.abs(dz * q.dx - dx * q.dz) > q.half) continue
    return { q, u, y: (lower * (1 + Math.floor((u * q.count) / q.length))) / q.count }
  }
  return null
}
// The edge of the hole in the ground. It lies hidden under the stone rim, which is wider
// to both sides.
export const petalCentre = 12.32,
  petalRadius = petalCentre * Math.tan(pi / 8)
export function petalPoint(i, t, r = petalRadius) {
  const theta = (i * pi) / 4,
    a = theta + pi * (t - 0.5)
  return [petalCentre * Math.cos(theta) + r * Math.cos(a), petalCentre * Math.sin(theta) + r * Math.sin(a)]
}
// The rim is a funnel of eight arcs around the same eight middles, measured in the picture
// from the air: how far they are from the fountain, and the inner and the outer edge.
export const rim = { centre: 10.04, inner: 4.16, outer: 7.7, high: 0.9, low: -0.42, foot: -1.15 }
export const notch = pi / 8
const cusp = (r) => rim.centre * Math.cos(notch) + Math.sqrt(r * r - (rim.centre * Math.sin(notch)) ** 2)
// t from -1 to 1 along one arc, s from 0 at the inner edge to 1 at the outer one.
const open = [rim.inner, rim.outer].map((r) => Math.atan2(cusp(r) * Math.sin(notch), cusp(r) * Math.cos(notch) - rim.centre))
export function rimPoint(i, t, s) {
  const a = (i * pi) / 4
  const [p, q] = [rim.inner, rim.outer].map((r, k) => [rim.centre * Math.cos(a) + r * Math.cos(a + t * open[k]), rim.centre * Math.sin(a) + r * Math.sin(a + t * open[k])])
  return [p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s]
}
export const cusps = [cusp(rim.inner), cusp(rim.outer)]
// Eight columns stand under the notches of the rim.
export const columns = Array.from({ length: 8 }, (_, i) => {
  const a = notch + (i * pi) / 4
  return { a, x: 15.7 * Math.cos(a), z: 15.7 * Math.sin(a) }
})
// The flower: rings of eight shells, by how far their tips reach. It stands on a low round step.
export const shells = [
  { tip: 9.5, turn: 0, low: 0.15, lip: 0.78 },
  { tip: 7.05, turn: 1, low: 0.37, lip: 0.99 },
  { tip: 5.05, turn: 0, low: 0.61, lip: 1.15 },
  { tip: 3.6, turn: 1, low: 0.82, lip: 1.25 },
].map((q) => {
  const r = (q.tip * Math.sin(notch)) / (1 + Math.sin(notch))
  return { ...q, r, middle: q.tip - r }
})
export const dais = { r: 10.35, high: 0.14 }
// The walls beside the stairs: from, to, height, width, side. At the wide stair to Nalbandyan
// Street they are blocks as high as seats that climb while the steps go down.
const climb = (side, wide, from, step, tops) => tops.map((top, k) => ({ side, wide, top, from: from + k * step, to: k === tops.length - 1 ? 11.95 : from + (k + 1) * step }))
export const cheeks = [
  [...climb(-1, 1.25, -1.3, 1.25, [0.45, 0.88, 1.3]), ...climb(1, 0.62, -2.4, 1.05, [0.22, 0.42, 0.62, 0.84, 1.06, 1.3])],
  ...[11.75, 6.85].map((to) => [-1, 1].map((side) => ({ side, wide: 0.46, top: 0.72, from: -0.05, to }))),
]
// In the court the same walls come down in blocks beside the last steps.
const descend = (q, side, wide, n) => {
  const from = q.open + 0.45, step = (q.length - from) / n
  return Array.from({ length: n }, (_, k) => ({ side, wide, from: from + k * step, to: from + (k + 1) * step, top: (lower * (from + k * step)) / q.length + 1.22 }))
}
export const buttress = [descend(metroFlights[0], -1, 1.25, 6), [-1, 1].flatMap((side) => descend(metroFlights[1], side, 0.8, 5)), []]
export const beams = [1.3, 0.72, 0.72]
export function metroFloor(x, z, y = 0) {
  if (!nearMetro(x, z)) return null
  const stair = metroStep(x, z)
  if (stair) return stair.u < stair.q.open || y < -1.7 ? stair.y : null
  const p = courtSite.local(x, z)
  if (
    y < -2.64 &&
    ((Math.abs(p.x) < 26.5 && p.z > -20.7 && p.z < 26.7) ||
      (Math.abs(p.x - 20.35) < 2.92 && p.z > 25 && p.z < 34.92))
  )
    return p.x * p.x + p.z * p.z < dais.r * dais.r ? lower + dais.high : lower
  return null
}

// Use the same aperture as the eight masonry arches. Only discard
// pavement in the relevant tiles. The road outside remains at grade.
export const metroOpening = `
 vec2 courtDelta=streetUV-vec2(${courtSite.origin.x},${courtSite.origin.z});
 vec2 courtUV=mat2(${Math.cos(0.366)},${-Math.sin(0.366)},${Math.sin(0.366)},${Math.cos(0.366)})*courtDelta;
 ${metroFlights.map((q) => `if(abs(courtUV.x-${(q.x + (q.dx * q.open) / 2).toFixed(4).replace(/^-(.*)$/, '(-$1)')})<${q.dx ? q.open / 2 : q.half}&&abs(courtUV.y-(${q.z + (q.dz * q.open) / 2}))<${q.dz ? q.open / 2 : q.half})discard;`).join('\n')}
 if(dot(courtUV,courtUV)<340.){
 float theta=atan(courtUV.y,courtUV.x);
 float a=floor(theta*1.273239545+.5)*.7853981634;
 if(length(courtUV)<${petalCentre}||length(courtUV-${petalCentre}*vec2(cos(a),sin(a)))<${petalRadius + 0.018})discard;
 }
`
export const undergroundWalls = []
function wall(x, z, w, d, top = -0.42, deck = false, angle = 0) {
  undergroundWalls.push({ x, z, w: w / 2, d: d / 2, y: deck ? -0.3 : lower, top, deck, angle })
}
// Outer walls are split at the three mapped entrances.
for (const [x, z, w, d] of [
  [-23.185, -20, 5.63, 0.38],
  [4.935, -20, 42.13, 0.38],
  [26, 3, 0.38, 46],
  [-26, -0.68, 0.38, 38.64],
  [-22.2, 25.38, 7.8, 1.24],
  [-4.015, 26, 43.97, 0.38],
  [24.365, 26, 3.27, 0.38],
  [17.78, 30.17, 0.31, 8.34],
  [22.92, 30.17, 0.31, 8.34],
])
  wall(x, z, w, d)
// Leave the floor under the upper rim free for walking.
for (let i = 0; i < 8; i++)
  for (let j = 0; j < 10; j++) {
    const [x, z] = rimPoint(i, j / 5 - 1, 0.93),
      [X, Z] = rimPoint(i, (j + 1) / 5 - 1, 0.93)
    wall((x + X) / 2, (z + Z) / 2, Math.hypot(x - X, z - Z) + 0.04, 0.52, 1.34, true, Math.atan2(Z - z, X - x))
  }
for (const { x, z, a } of columns) wall(x, z, 0.96, 0.96, -0.42, false, a)
// Around the outer shells, and in the gaps between them around the second ring.
for (let j = 0; j < 40; j++) {
  const a = ((j + 0.5) * pi) / 20
  const r = Math.max(
    ...shells.slice(0, 2).map((q) => {
      const from = pi / 4, b = ((((a - (q.turn * from) / 2) % from) + from * 1.5) % from) - from / 2, d = q.r ** 2 - (q.middle * Math.sin(b)) ** 2
      return d > 0 ? q.middle * Math.cos(b) + Math.sqrt(d) : q.middle
    }),
  )
  wall((r - 0.4) * Math.cos(a), (r - 0.4) * Math.sin(a), 1.5, 0.7, lower + 1.3, false, a + pi / 2)
}
for (const [i, q] of metroFlights.entries()) {
  const along = Math.atan2(q.dz, q.dx)
  const [x, z] = pointOnFlight(q, 0)
  wall(x, z, 0.26, q.half * 2, 0.63, false, along)
  undergroundWalls.at(-1).carsOnly = true
  for (const { side, wide, top, from, to } of cheeks[i]) {
    const [x, z] = pointOnFlight(q, (from + to) / 2, side * (q.half + wide / 2))
    wall(x, z, to - from, wide, top, to <= 0, along)
  }
  for (const { side, wide, from, to } of buttress[i]) {
    const [x, z] = pointOnFlight(q, (from + to) / 2, side * (q.half + wide / 2))
    wall(x, z, to - from, wide, -0.42, false, along)
  }
  const [u, v] = pointOnFlight(q, q.open + 0.225)
  wall(u, v, 0.45, q.half * 2, beams[i], true, along)
}
// Two bins with wooden slats stand by the columns, a glazed stall at the wall to the right.
export const bins = [[6.95, 14.75], [-6.95, 14.75]]
export const booth = { x: 25, z: 14.9, w: 1.5, d: 3.6, high: 2.5 }
for (const [x, z] of bins) wall(x, z, 0.52, 0.52, lower + 0.8)
wall(booth.x, booth.z, booth.w, booth.d, lower + booth.high)
export const metroPoint = (x, z) => courtSite.world(x, z)
export function stationView(x, z, tx, tz, pitch = 0.03, y = 0) {
  const p = metroPoint(x, z),
    d = metroPoint(tx, tz)
  return { ...p, y, yaw: Math.atan2(d.x - p.x, p.z - d.z), pitch, visit: true }
}
export function metroStops() {
  const street = stationView(-41.36, 21.7, -18, 21.7, -0.217)
  const court = stationView(-17.31, 21.7, 1.5, -1, 0.082, lower)
  const overlook = stationView(-23.15, 5.33, 0, 0, -0.336)
  return [
    {
      ...street,
      name: 'Metro fountain',
      hy: 'Հանրապետության հրապարակի շատրվան',
      aliases: ['Republic Square Metro', 'Hanrapetutyan Hraparak'],
      tour: 'Start descent',
      lookout: street,
      walk: [street, metroPoint(-37.93, 21.7), court],
    },
    {
      ...court,
      name: 'Lower courtyard',
      hy: 'Մետրոյի բակ',
      curb: street,
      walk: [street, metroPoint(-37.93, 21.7), court],
    },
    { ...overlook, name: 'Eight petals', hy: 'Ութ թերթիկ', walk: [overlook] },
  ]
}
