import { elevation } from './elevation.js'
import { frame } from './sites.js'
import { threshold, trench } from './metroTrench.js'

// Yeritasardakan: a tube of concrete slants out of the ground to the south-east and ends in a
// great round window over the entrance. The doors lie below the pavement: two stairs lead down
// to them, one from each side of a planter. Places from OpenStreetMap (way 398907695 and the
// steps beside it), the rest measured in photos.
// In this frame x runs to the right for somebody who comes from the street, z towards the
// street. All heights of this file are above the pavement at the middle of the doors.
const { sin, cos, tan, sqrt, hypot, atan2, max, min } = Math
export const stationId = 398907695
export const youth = frame(-5457.9, 2738.9, -2.31)
export const base = elevation(youth.origin.x, youth.origin.z)
export const street = (x, z) => {
  const p = youth.world(x, z)
  return elevation(p.x, p.z) - base
}
export const low = -1.35
export const doorLine = -0.9
// The sunken floor before the doors, in rectangles [x0, x1, z0, z1], and the two stairs into
// it: a wide one from the right, a narrow one along the wall from the left. at: middle of the
// upper edge, way: down.
// The front of glass goes on to the right behind the wide stair, as far as glassTo.
export const glassTo = 8.3
export const pit = [[-6, 5.1, doorLine - 2.6, 1.7], [-4.6, 5.1, 1.7, 3.55], [3.3, 5.1, 3.5, 4.85], [5.1, 5.7, doorLine, -0.6], [5.1, glassTo, doorLine - 2.6, doorLine], [5.7, glassTo, doorLine, -0.3]]
export const flights = [
  { at: [8.85, 2.55], way: [-0.99, -0.139], half: 2.85, count: 12, tread: 0.3, flat: 1 },
  { at: [-5.55, 4.21], way: [0.797, -0.604], half: 1.4, count: 8, tread: 0.31, flat: 1.6 },
].map((q) => ({ ...q, y0: street(...q.at) + 0.01, run: q.count * q.tread, turn: atan2(q.way[0], -q.way[1]) }))
// u metres down the stair, v to the side (to the left of somebody who walks down for v > 0).
export const onFlight = (q, u, v = 0) => [q.at[0] + q.way[0] * u - q.way[1] * v, q.at[1] + q.way[1] * u + q.way[0] * v]
// Between the stairs: a planter with a wall of basalt. sunk: this many of its sides, from the
// first on, go down to the floor before the doors.
export const planter = [[-4.6, 5.3], [-2.3, 3.55], [3.3, 3.55], [4.5, 4.8], [8.5, 5.45], [7.3, 6.1], [-2.6, 7.05]]
export const sunk = 4
// The street climbs to the right here, and the wall climbs with it.
export const brim = (x) => 0.95 + 0.055 * (x + 2.6)
export const soil = (x) => brim(x) - 0.2
// The books are sold at the left end of the doors.
export const stall = { x0: -6, x1: -4.62, z0: doorLine, z1: 0.75, top: 1.35 }
// The stone band over the entrance, from left to right, in five flat pieces: a wall, the small
// letters, the name, a short piece, the lamp. Its corners were reckoned from five photos.
export const band = { line: [[-8.7, -1.44], [-6.17, 2.9], [-3.4, 0.8], [3.35, 0.9], [5.6, 2.85], [9.25, -0.3]], low: 2.2, high: 4.05 }
// Below the small letters the stone goes on down to the floor, as far as here.
export const solidTo = [-4.6, 1.71]
// Taller walls on both sides, with the height of their upper edge.
export const walls = {
  left: [[-15.55, -4.02, 5.4], [-11.45, 0.39, 5.05], [-8.5, -1.57, 4.55]],
  right: [[8.95, -0.45, 4.55], [11.65, 0.88, 5.05], [16.3, -3.8, 5.4]],
}
// The tube. Its axis meets the height 0 at x, z, rises by tilt and goes a little to the left.
// It is not cut square: the ring at its end looks up more steeply than the axis (lean).
export const tube = { x: 1.05, z: -18.3, tilt: 0.483, turn: 0.061, lean: 0.829, r: 3.62, end: 18.4 }
const ct = cos(tube.tilt), st = sin(tube.tilt), cn = cos(tube.turn), sn = sin(tube.turn)
// A point of the tube: angle round the axis (90 degrees is the top), radius, way along it.
export const onTube = (a, r, s) => {
  const x = r * cos(a), up = r * sin(a), z = s * ct - up * st
  return [tube.x + x * cn - z * sn, s * st + up * ct, tube.z + x * sn + z * cn]
}
export const endOf = (a, r) => tube.end - r * sin(a) * tan(tube.lean - tube.tilt)
// How far along the axis the skin at this angle has the height y.
export const alongAt = (a, r, y) => (y - r * ct * sin(a)) / st
// Four walls hold it at the back. Each is a line on the ground with the height of its upper
// edge at every corner, from the street backwards.
const foot = (x, z) => [x, z, street(x, z) + 0.3]
export const fins = [
  [[16.3, -3.8, 5.4], [13.1, -17.6, 5.3], foot(12, -26.2)],
  [[8.45, -14.1, 5.2], foot(6.35, -26.2)],
  [[-6.95, -14.4, 5.2], foot(-3.4, -26)],
  [[-15.55, -4.02, 5.4], [-11.25, -17.8, 5.2], foot(-9.5, -26)],
]
export const thick = 0.76
// Dark roofs slope down behind and end in beams of concrete; below them lie barred openings,
// and short paved ramps lead up to these.
export const eaves = { z: -19.35, low: 1.5, high: 2.42, top: 3.8, back: -15.8, gate: -18.95 }
export const ramp = { z0: -23.1, z1: -19.5, high: 0.08 }
export const rampY = (x, z) => {
  const t = min(1, max(0, (z - ramp.z0) / (ramp.z1 - ramp.z0)))
  return street(x, ramp.z0) + (ramp.high - street(x, ramp.z0)) * t
}
export const finX = (i, z) => {
  const line = fins[i].slice(-2)
  return line[0][0] + ((line[1][0] - line[0][0]) * (z - line[0][1])) / (line[1][1] - line[0][1])
}
// The middle of the tube and half its width where it has the height y, at z.
export const tubeX = (z) => tube.x - ((z - tube.z) * sn) / cn
export const tubeHalf = (z, y = -0.5) => {
  const dz = (z - tube.z) / cn, along = y * st + dz * ct, up = y * ct - dz * st
  return along > tube.end || Math.abs(up) >= tube.r ? 0 : sqrt(tube.r ** 2 - up ** 2)
}
export const onRamp = (x, z) => {
  if (z < ramp.z0 || z > eaves.gate) return null
  const m = tubeX(z), half = tubeHalf(z)
  const sides = [[finX(0, z), finX(1, z)], [finX(1, z), m + half], [m - half, finX(2, z)], [finX(2, z), finX(3, z)]]
  return sides.some(([a, b]) => x < a && x > b) ? rampY(x, z) : null
}

const H = (y) => base + y
const line = (a, b, wide, top, more) => ({ x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, w: hypot(b[0] - a[0], b[1] - a[1]) + wide * 0.5, d: wide, turn: atan2(b[1] - a[1], b[0] - a[0]), top: H(top), y: H(-3), ...more })
const chain = (points, wide, top, more) => points.slice(1).map((p, i) => line(points[i], p, wide, top, more))
const E = band.line.at(-1)
export const inner = [E, [glassTo, doorLine]] // from the end of the glass to the end of the band
// The low wall beside the wide stair, from its foot up to the band. It hides the ground
// between the steps and the glass.
export const string = [[5.68, -0.78, low + 0.2], [9.25, -0.29, flights[0].y0 + 0.2]]
const solids = [
  // the doors, the wall along the stair, the wall below the small letters
  line([-6, doorLine], [glassTo, doorLine], 0.24, 4),
  line(string[0], string[1], 0.1, 1.2),
  ...chain(inner, 0.24, 4),
  line(band.line[1], solidTo, 0.24, 4),
  line(solidTo, [stall.x1, stall.z1], 0.2, 4),
  { x: (stall.x0 + stall.x1) / 2, z: (stall.z0 + stall.z1) / 2, w: stall.x1 - stall.x0, d: stall.z1 - stall.z0, top: H(stall.top), y: H(-3) },
  ...planter.map((p, i) => { const q = planter[(i + 1) % planter.length]; return line(p, q, 0.3, max(brim(p[0]), brim(q[0]))) }),
  // the stone walls towards the street
  ...chain([...walls.left.slice(0, 2), ...band.line.slice(0, 2)], 0.4, 4),
  ...chain([E, ...walls.right.slice(1)], 0.4, 4.6),
  // the walls at the back
  ...fins.flatMap((fin) => fin.slice(1).flatMap((p, i) => {
    const q = fin[i], n = q[2] - p[2] > 4 ? 6 : 1
    return Array.from({ length: n }, (_, k) => {
      const at = (t) => q.map((v, j) => v + (p[j] - v) * t)
      return line(at(k / n), at((k + 1) / n), thick, max(at(k / n)[2], 0.4))
    })
  })),
  // barred openings, and the round foot of the tube
  line([13.4, eaves.gate + 0.15], [-11.1, eaves.gate + 0.15], 0.3, 4),
  ...Array.from({ length: 8 }, (_, i) => {
    const z = eaves.gate - i * 1.15, a = tubeHalf(z), b = tubeHalf(z - 1.15)
    return a ? { x: tubeX(z - 0.57), z: z - 0.57, w: 2 * max(b, (a + b) / 2), d: 1.17, top: H(3.2), y: H(-3) } : null
  }).filter(Boolean),
]
const g = youth
const stairCut = (q, i) =>
  trench({
    name: 'youthstair' + i,
    ...(() => { const [x, z] = onFlight(q, 0); return g.world(x, z) })(),
    angle: g.angle + q.turn,
    // down the stair is -z in its own frame
    parts: [
      { x: 0, z: -q.run / 2, w: q.half * 2, d: q.run, down: 'z-', y0: H(q.y0), y1: H(low), count: q.count },
      { x: 0, z: -q.run - q.flat / 2, w: q.half * 2, d: q.flat, y: H(low) },
    ],
    walls: [threshold({ x: 0, z: -q.run / 2, w: q.half * 2, d: q.run, down: 'z-' }, H(q.y0 + 1))],
    clear: 1.5,
  })
const floorCut = trench({
  name: 'youthcourt',
  x: g.origin.x,
  z: g.origin.z,
  angle: g.angle,
  parts: pit.map(([a, b, c, d]) => ({ x: (a + b) / 2, z: (c + d) / 2, w: b - a, d: d - c, y: H(low) })),
  walls: solids,
  roofs: [],
  clear: 1.5,
  paint,
})
export const youthCuts = [
  ...flights.map(stairCut),
  {
    ...floorCut,
    floor(x, z, y) {
      if (hypot(x - g.origin.x, z - g.origin.z) > 40) return null
      const p = g.local(x, z), up = onRamp(p.x, p.z)
      return up === null ? floorCut.floor(x, z, y) : H(up)
    },
    // Nothing grows on the paved ground at the back, and the planter has its own plants.
    clear(x, z, pad = 0) {
      if (hypot(x - g.origin.x, z - g.origin.z) > 46 + pad) return false
      const p = g.local(x, z)
      return (p.x > -11.5 - pad && p.x < 13.5 + pad && p.z > -31 - pad && p.z < -14) || (p.x > -7.5 - pad && p.x < 10.5 + pad && p.z > -1 && p.z < 9 + pad) || floorCut.clear(x, z, pad)
    },
  },
]
// Checked paving towards the street, slabs of basalt at the back.
function paint(c) {
  c.save()
  c.translate(g.origin.x, g.origin.z)
  c.rotate(g.angle)
  c.fillStyle = '#968f88'
  c.beginPath()
  for (const [x, z] of [[12.9, -16], [-11.2, -16], [-9.9, -26.5], [-4.4, -31], [7.4, -31.2], [12.2, -26.7]]) c.lineTo(x, z)
  c.fill()
  c.fillStyle = '#a59890'
  c.beginPath()
  for (const [x, z] of [[-17, -3], [-11.5, 0.4], [-8.7, -1.4], [9.2, -0.3], [11.6, 0.9], [16.3, -3.8], [19, 1.5], [19, 7.3], [-17, 11.6]]) c.lineTo(x, z)
  c.fill()
  // Red and pale stones in turn, like a board for chess.
  c.clip()
  const cell = 0.42
  for (let i = 0; i < 87; i++) for (let j = 0; j < 38; j++) {
    if ((i + j) % 2 || (i * 7 + j * 13) % 11 === 0) continue
    c.fillStyle = (i * 5 + j * 3) % 7 < 2 ? '#94827a' : '#997d74'
    c.fillRect(-17 + i * cell, -4 + j * cell, cell, cell)
  }
  c.restore()
}

// Where one stands before the doors, and the ways down.
export const doorway = { x: 0.2, z: 0.42, reach: 4.2 }
const city = (x, z, y) => ({ ...g.world(x, z), y })
export const entrance = {
  ...city(doorway.x, doorway.z, H(low)),
  yaw: g.angle,
  // Straight ahead is the wall of the planter: one comes out looking at the wide stairs.
  turn: atan2(-flights[0].way[0], flights[0].way[1]),
  reach: doorway.reach,
  heads: flights.map((q) => ({ ...city(...onFlight(q, -1.2), H(q.y0) + 2.2), near: 6.5 })),
  walk: [city(...onFlight(flights[0], -2.2), H(flights[0].y0)), city(...onFlight(flights[0], 0), H(flights[0].y0)), city(...onFlight(flights[0], 4.6), H(low))],
}
