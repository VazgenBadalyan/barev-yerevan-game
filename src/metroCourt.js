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
export const metroFlights = [
  { x: -37.93, z: 21.7, dx: 1, dz: 0, length: 19.64, half: 3.06, count: 34 },
  { x: -18.25, z: -31.15, dx: 0, dz: 1, length: 17.66, half: 2.12, count: 40 },
  { x: 20.35, z: 43.7, dx: 0, dz: -1, length: 9.36, half: 2.38, count: 32 },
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
export const petalCentre = 12.32,
  petalRadius = petalCentre * Math.tan(pi / 8)
export function petalPoint(i, t, r = petalRadius) {
  const theta = (i * pi) / 4,
    a = theta + pi * (t - 0.5)
  return [petalCentre * Math.cos(theta) + r * Math.cos(a), petalCentre * Math.sin(theta) + r * Math.sin(a)]
}
export function metroFloor(x, z, y = 0) {
  if (!nearMetro(x, z)) return null
  const stair = metroStep(x, z)
  if (stair) return stair.y
  const p = courtSite.local(x, z)
  if (
    y < -2.64 &&
    ((Math.abs(p.x) < 26.5 && p.z > -20.7 && p.z < 26.7) ||
      (Math.abs(p.x - 20.35) < 2.92 && p.z > 25 && p.z < 34.92))
  )
    return lower
  return null
}

// Use the same aperture as the eight masonry arches. Only discard
// pavement in the relevant tiles. The road outside remains at grade.
export const metroOpening = `
 vec2 courtDelta=streetUV-vec2(${courtSite.origin.x},${courtSite.origin.z});
 vec2 courtUV=mat2(${Math.cos(0.366)},${-Math.sin(0.366)},${Math.sin(0.366)},${Math.cos(0.366)})*courtDelta;
 ${metroFlights.map((q) => `if(abs(courtUV.x-${(q.x + (q.dx * q.length) / 2).toFixed(4).replace(/^-(.*)$/, '(-$1)')})<${q.dx ? q.length / 2 : q.half}&&abs(courtUV.y-(${q.z + (q.dz * q.length) / 2}))<${q.dz ? q.length / 2 : q.half})discard;`).join('\n')}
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
  [-26, 25.39, 0.38, 1.22],
  [-4.015, 26, 43.97, 0.38],
  [24.365, 26, 3.27, 0.38],
  [17.78, 30.17, 0.31, 8.34],
  [22.92, 30.17, 0.31, 8.34],
])
  wall(x, z, w, d)
// Leave the floor under the upper rim free for walking.
for (let i = 0; i < 8; i++) {
  for (let j = 0; j < 16; j++) {
    const [x, z] = petalPoint(i, j / 16, petalRadius + 0.34),
      [X, Z] = petalPoint(i, (j + 1) / 16, petalRadius + 0.34)
    wall(
      (x + X) / 2,
      (z + Z) / 2,
      Math.hypot(x - X, z - Z) + 0.035,
      0.63,
      1.34,
      true,
      Math.atan2(Z - z, X - x),
    )
  }
  const [x, z] = petalPoint(i, 0)
  wall(x, z, 1.21, 1.21)
}
for (let j = 0; j < 64; j++) {
  const a = ((j + 0.5) * pi) / 32
  wall(11.47 * Math.cos(a), 11.47 * Math.sin(a), 1.22, 0.49, lower + 0.6, false, a + pi / 2)
}
for (const q of metroFlights) {
  const [x, z] = pointOnFlight(q, 0)
  wall(x, z, 0.26, q.half * 2, 0.63, false, Math.atan2(q.dz, q.dx))
  undergroundWalls.at(-1).carsOnly = true
  for (const side of [-1, 1]) {
    const [x, z] = pointOnFlight(q, q.length / 2, side * (q.half + 0.115))
    wall(x, z, q.length, 0.27, 1.11, false, Math.atan2(q.dz, q.dx))
  }
  const [u, v] = pointOnFlight(q, q.length)
  wall(u, v, 0.33, q.half * 2, 1.04, true, Math.atan2(q.dz, q.dx))
}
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
