import { elevation } from './elevation.js'
import { frame } from './sites.js'
import { band, casement, iron, ledge, linen, row, sides } from './amiryanStone.js'
import { wall, topRail } from './assemblyFronts.js'
import { ac } from './amiryanWest.js'

// Abovyan 29. The front projection faces the through lane, not the
// main road. Positive depth points towards the crossing at the museum.
export const writersId = 412870638
export const writersCourt = frame(-5366.1, 2715.7, Math.atan2(-15.2, 14.8))
const at = writersCourt.world
const pose = { ...at(-3.4, 18.6), visit: true, yaw: writersCourt.angle + Math.atan2(3.4, 18.6), pitch: 0.25 }
export const writersStop = {
  id: writersId,
  name: 'Demirchyan House-Museum',
  hy: 'Դերենիկ Դեմիրճյանի տուն-թանգարան',
  aliases: ['Abovyan 29', '29 Abovyan', 'Derenik Demirchyan', 'Դեմիրճյան', 'Աբովյան 29'],
  ...pose,
  walk: [pose],
  lookout: pose,
  guide: 'Abovyan 29 · Look for the granite memorial. Follow the balconies on the right into the yard.',
}
export const writersNote =
  'Derenik Demirchyan wrote here in apartment 4. His violin is still in the museum. The granite memorial outside dates to 1977.'

const brick = 0xb7684d,
  plaster = 0xdaccb2,
  zinc = 0x594b41,
  pipe = 0x745443
function pipework(f, w, h, g) {
  const x = w * 0.5 - 0.29
  const y = g(x)
  ledge(f, x, (y + h) / 2, 0.272, 0.108, h - y - 0.14, 0.127, pipe)
  for (let u = 0.42; u < h; u += 2.86) band(f, x, u, 0.287, 0.15, 0.058, iron)
}
function bars(f, x, y, w, h) {
  row(Math.ceil(w / 0.18), w, (u) => band(f, u, y + h / 2, 0.253, 0.036, h, iron), x)
  for (const d of [0.06, 0.46, 0.94]) band(f, x, y + d * h, 0.262, w, 0.051, iron)
}
function tile(f, x, y, w, d, paint) {
  ledge(f, x, y + 0.164, d + 0.11, w, 0.34, 0.24, paint)
  for (let i = 0; i < 4; i++)
    band(
      f,
      x - w * (0.34 - i * 0.23),
      y + 0.41,
      d + 0.09,
      0.18,
      0.17 + (i % 2) * 0.15,
      i % 2 ? 0x485628 : 0x74823c,
    )
}
function balcony(f, x, y, w, enclosed, i) {
  const depth = 0.91
  ledge(f, x, y, depth, w, 0.178, depth - 0.05, 0xa69b8e, 1)
  if (!enclosed) {
    topRail(f, x, y + 0.06, depth - 0.08, w - 0.13, iron)
    for (const sign of sides)
      ledge(f, x + sign * (w / 2 - 0.08), y + 1.02, depth - 0.045, 0.045, 0.057, depth - 0.15, iron)
    tile(f, x + 0.16 * w, y + 0.77, 1.01, depth, 0x8a482c)
    return
  }
  const wood = i % 2 ? 0x735340 : 0xbfb8aa
  ledge(f, x, y + 1.405, 0.82, w - 0.094, 2.73, 0.746, wood)
  row(
    5,
    w - 0.19,
    (u, j) => {
      f.panel(u, y + 0.82, y + 2.69, 0.845, (w - 0.19) / 5 - 0.05, 0xabc0cc, 6 + ((i + j) % 6), 0.7)
      band(f, u, y + 2.36, 0.868, (w - 0.19) / 5, 0.047, wood)
    },
    x,
  )
  ledge(f, x, y + 2.84, 1.015, w + 0.18, 0.12, 0.984, 0x605751)
}
function entry(f, x, y, trim) {
  ledge(f, x, y + 1.23, 0.101, 1.65, 2.53, 0.08, 0x382e29)
  for (const s of sides) {
    const dx = x + s * 0.36
    band(f, dx, y + 1.127, 0.12, 0.678, 2.249, trim)
    f.panel(dx, y + 0.985, y + 2.04, 0.141, 0.535, 0xb8baa9, 7, 0.57)
    band(f, dx, y + 0.45, 0.147, 0.51, 0.663, 0x48372f)
    band(f, x + s * 0.083, y + 1.076, 0.185, 0.029, 0.247, 0xe9c391)
  }
  ledge(f, x, y + 2.55, 0.41, 1.97, 0.098, 0.365, zinc)
}
// The map's height datum is the *highest* corner of a footprint.
// Lower the window rows to the lane on the sloping block. Horizontal
// bands wrap the projection and the window sills stay above the kerb.
function streetLevel(draw, offset) {
  return (b, k, f, w, h, g, busy) => {
    const y = Math.max(-offset, Math.min(0, Math.max(g(-w / 2), g(w / 2)) - 0.08))
    if (y === 0) return draw(b, k, f, w, h, g, busy)
    const local = {
      panel: (x, lo, hi, ...opts) => f.panel(x, y + lo, y + hi, ...opts),
      quad: (pts, ...opts) =>
        f.quad(
          pts.map(([x, v, z]) => [x, v + y, z]),
          ...opts,
        ),
    }
    draw(b, k, local, w, h - y, (x) => g(x) - y, busy)
  }
}
export const writersFront = streetLevel(mainWing, 2.42)
export const lowWing = streetLevel(outbuilding, 0.896)
export const laneApartments = streetLevel(apartments, 0.9)
function mainWing(b, k, f, w, h, g, busy) {
  const main = k === 3
  const side = k === 2 || k === 4 || k === 5 || k === 1
  wall(f, w, h, g, side ? 0xb4a48c : plaster, side ? 1 : 21)
  const low = Math.min(g(-w / 2), g(w / 2))
  f.panel(0, low - 0.24, 0.77, 0.051, w, 0x8a8176, 1)
  const stride = h / 3
  if (!side) {
    // The broad strips stop below the pale top floor. The middle
    // stair lights are smaller and lower than the apartment windows.
    const count = main ? 5 : 3
    const step = w / count
    for (let i = 0; i <= count; i++) {
      const edge = i === 0 || i === count
      const breadth = edge ? 0.578 : 1.062
      const x = (i - count / 2) * step + (edge ? ((i ? -1 : 1) * breadth) / 2 : 0)
      f.panel(x, 0.756, stride * 2, 0.082, breadth, brick, 21)
    }
    f.panel(0, stride * 2 - 0.46, stride * 2 + 0.74, 0.085, w, brick, 21)
    for (const y of [stride * 2 - 0.46, stride * 2 + 0.74]) ledge(f, 0, y, 0.204, w, 0.104, 0.182, zinc)
    row(count, w, (x, i) => {
      const stair = main && i === 2
      if (stair && !busy(0, 0.92)) entry(f, 0, g(0), 0x5c4437)
      for (let level = 0; level < 3; level++) {
        if (level === 0 && (stair || busy(x, 0.936))) continue
        const width = stair ? 0.94 : 1.72
        const base = level * stride + (stair ? -0.648 : 1.074)
        const tall = stair ? 1.89 : 2.286
        casement(f, x, base, width, tall, 0.107, i + level, linen, 0x91897a)
        if (level === 0) bars(f, x, base, width + 0.02, tall)
      }
    })
    if (main) {
      // Raised stone plaque and a short row of ventilated cellar windows.
      ledge(f, 2.32, 1.613, 0.23, 1.08, 0.827, 0.128, 0xae9984)
      for (let j = 0; j < 5; j++)
        band(f, 2.32, 1.815 - 0.106 * j, 0.246, j === 4 ? 0.47 : 0.77, 0.036, 0x645546)
      for (const x of [-7.49, -3.69, 4.06, 8.21])
        if (!busy(x, 0.68)) {
          band(f, x, 0.398, 0.135, 1.236, 0.433, iron)
          for (let j = 0; j < 3; j++) band(f, x, 0.258 + 0.13 * j, 0.156, 1.22, 0.042, 0x998773)
        }
      ac(f, -6.19, 2.02)
      // Wire runs along the red render, above the door.
      for (const y of [3.75, 3.86]) band(f, 0, y, 0.236, w, 0.028, zinc)
    }
  } else {
    const count = w < 9 ? 2 : 3
    row(count, w - 0.43, (x, i) => {
      for (let j = 0; j < 3; j++) {
        if (!j && busy(x, 0.925)) continue
        const onDeck = j > 0 && (i === 0 || i === count - 1)
        casement(f, x, j * stride + (onDeck ? 0.335 : 1.08), 1.53, onDeck ? 2.84 : 2.12, 0.08, i + j)
        if (!j) bars(f, x, 1.08, 1.53, 2.12)
      }
    })
    for (let level = 1; level <= 2; level++) {
      const y = level * stride + 0.14
      const span = w - 0.69
      const enclosed = level === 2 && k === 1
      if (!enclosed) {
        ledge(f, 0, y, 0.96, span, 0.199, 0.934, 0x928676, 1)
        topRail(f, 0, y + 0.06, 0.88, span - 0.08, iron)
        row(3, span, (x) => band(f, x, y + 0.61, 0.93, 0.077, 1.13, 0x575447))
        tile(f, -span * 0.226, y + 0.76, 1.165, 0.932, 0x935538)
      } else balcony(f, 0, y, span, true, 1)
    }
    ac(f, 0, 3.61)
  }
  pipework(f, w, h, g)
  ledge(f, 0, h - 0.115, 0.404, w + 0.14, 0.208, 0.39, zinc)
}

// Six buildings off the two lanes. The imagery establishes the footprint
// and roof. Their elevations are interpretations of nearby courtyard houses.
function outbuilding(b, k, f, w, h, g, busy) {
  const red = b.id === 894380656
  const plaster = red ? 0xe0c6a7 : 0xa68a72
  const trim = red ? 0x853b31 : 0x4d554c
  wall(f, w, h, g, plaster, red ? 21 : 1)
  f.panel(0, Math.min(g(-w / 2), g(w / 2)) - 0.28, 0.63, 0.056, w, 0x6a5144, 1)
  const door = red ? k === 1 : k === 5
  const count = w > 9 ? 4 : 3
  row(count, w - 0.6, (x, i) => {
    if (busy(x, 0.86)) return
    if (door && i === 1) {
      entry(f, x, g(x), trim)
      ledge(f, x, g(x) + 2.69, 0.49, 2.22, 0.16, 0.477, trim)
      band(f, x + 1.07, g(x) + 1.75, 0.128, 0.21, 0.312, 0xd0af68)
    } else {
      const y = red ? 0.88 : 1.01
      casement(f, x, y, 1.27, 1.58, 0.103, i, red ? linen : 0x73604a)
      if (!red || k === 1) bars(f, x, y, 1.28, 1.58)
      if (red && i === 0) tile(f, x, y - 0.21, 1.09, 0.299, trim)
    }
  })
  pipework(f, w, h, g)
  ledge(f, 0, h - 0.21, 0.396, w + 0.09, 0.199, 0.382, trim)
  if (red) row(Math.ceil(w / 0.44), w, (x) => band(f, x, h - 0.21, 0.416, 0.031, 0.193, 0x703329))
}
function apartments(b, k, f, w, h, g, busy) {
  const flat = b.id === 995267350
  const high = b.id === 1381118271
  const long = b.id === 827842618
  const tone = flat ? 0xce9273 : high ? 0xa87565 : long ? 0xdca67f : 0xb69882
  const trim = flat ? 0x605944 : high ? 0x6e403a : long ? 0x765344 : 0x546864
  const levels = flat ? 2 : high ? 5 : 3
  const step = h / levels
  const n = Math.max(3, Math.round((w - 0.59) / 3.04))
  const span = w - 0.65,
    bay = span / n
  const entrance = k === b.profile.front
  const stair = entrance ? Math.floor(n / 2) : -1
  const side = k === 1 && !flat
  wall(f, w, h, g, tone)
  f.panel(0, Math.min(g(-w / 2), g(w / 2)) - 0.35, 0.82, 0.058, w, 0x735548, 1)
  ledge(f, 0, step, 0.173, w, 0.127, 0.15, 0xd6b998, 1)
  row(n, span, (x, i) => {
    if (i === stair) {
      const y = g(x)
      f.panel(x, 0.769, h - 0.31, 0.067, bay - 0.224, trim, 1)
      if (!busy(x, 0.96)) {
        entry(f, x, y, trim)
        ledge(f, x, y + 2.729, 0.817, 2.34, 0.173, 0.782, 0x9e9182, 1)
      }
      for (let j = 1; j < levels; j++) {
        casement(f, x, j * step + 0.13, 1.25, 2.38, 0.111, i + j, linen)
        if (high) band(f, x, j * step + 1.08, 0.178, 1.26, 0.063, iron)
      }
      return
    }
    for (let j = 0; j < levels; j++) {
      if (!j && busy(x, 0.913)) continue
      const open =
        j > 0 &&
        !side &&
        (flat ? i === 0 : high ? i % 3 === 0 : long ? i % 3 === 1 || i === n - 1 : i === 0 || i === n - 2)
      const sealed = open && !flat && (i + 2 * j + k + (long ? 1 : 0)) % 4 < 2
      if (!sealed) {
        const y = j * step + (open ? 0.28 : 0.966)
        casement(
          f,
          x,
          y,
          Math.min(1.606, bay - 0.839),
          open ? 2.373 : 1.744,
          0.091,
          i + 2 * j,
          (i + j) % 4 ? linen : trim,
        )
        if (j === 0 && (i + k) % 3) bars(f, x, y, 1.51, 1.73)
        if (!open && j > 0 && (i + j * 3 + k) % 7 === 0) ac(f, x + 0.42, y - 0.493)
      }
      if (open) balcony(f, x, j * step + 0.084, bay - 0.23, sealed, i + j)
    }
  })
  pipework(f, w, h, g)
  if (long || flat) ledge(f, 0, h - 0.29, 0.346, w + 0.13, 0.144, 0.31, trim)
}

// The stone and side garden share a local frame with the walkable
// lane. Keep the central axis clear for passing cars.
const greenery = [
  [-9.86, 4.39, 7.2, 0],
  [12.08, 3.67, 7.66, 1],
  [16.86, -3.59, 6.5, 0],
  [26.15, -19.1, 7.8, 1],
  [39.28, -5.6, 7.1, 1],
]
const stone = [6.64, 4.3]
const planters = [
  [-9.98, 3.9, 3.81, 2.26],
  [6.67, 4.11, 2.78, 2.36],
  [12.44, 3.59, 3.33, 2.54],
  [16.84, -3.9, 3.04, 4.35],
]
export const writersWalls = [
  { x: stone[0], z: stone[1], w: 0.48, d: 0.37, y: -0.2, top: 2.72 },
  ...greenery.map(([x, z]) => ({ x, z, w: 0.234, d: 0.234, y: -0.1, top: 2.65 })),
].map((wall) => {
  const p = at(wall.x, wall.z)
  const floor = elevation(p.x, p.z)
  return { ...wall, y: wall.y + floor, top: wall.top + floor }
})
export function writersPaving(c) {
  c.save()
  c.translate(writersCourt.origin.x, writersCourt.origin.z)
  c.rotate(writersCourt.angle)
  c.fillStyle = '#978d80'
  c.fillRect(-11.3, -0.12, 22.56, 2.137)
  c.fillStyle = '#b5a897'
  c.fillRect(-1.83, 0, 3.66, 8.14)
  for (const [x, z, w, d] of planters) {
    c.fillStyle = '#a19986'
    c.fillRect(x - w / 2, z - d / 2, w, d)
    c.fillStyle = '#595736'
    c.fillRect(x - w / 2 + 0.14, z - d / 2 + 0.14, w - 0.28, d - 0.28)
  }
  c.restore()
}
export function writersGarden(boxes, trees, owns) {
  function box(x, y, z, w, h, d, col, angle = 0, roll = 0) {
    const p = at(x, z)
    if (owns(p.x, p.z)) boxes.push([p.x, y, p.z, w, h, d, -writersCourt.angle + angle, col, roll])
  }
  for (const [u, v, h, k] of greenery) {
    const p = at(u, v)
    if (owns(p.x, p.z)) trees.push([p.x, p.z, h, k])
  }
  const [x, z] = stone
  box(x, 0.101, z, 1.01, 0.246, 0.783, 0x6b6762)
  box(x, 1.43, z, 0.739, 2.55, 0.562, 0xa3a09c)
  box(x, 1.49, z + 0.288, 0.59, 1.19, 0.029, 0x787573)
  box(x, 1.506, z + 0.318, 0.543, 0.948, 0.052, 0xb7b3aa)
  // Pair of pointed recesses above and below the memorial panel.
  for (const s of sides) {
    for (const t of sides) {
      box(x + t * 0.122, 1.49 + s * 0.625, z + 0.293, 0.197, 0.209, 0.031, 0x827e76, t * 0.02, s * t * 0.53)
    }
    box(x, 1.49 + s * 0.765, z + 0.296, 0.203, 0.203, 0.03, 0x787570, 0, Math.PI / 4)
  }
  for (let i = 0; i < 7; i++)
    box(x, 1.796 - i * 0.097, z + 0.351, i === 6 ? 0.23 : 0.427, 0.026, 0.018, 0x77736c)
  for (const [u, v, w, d] of planters) {
    for (const s of sides) {
      box(u, 0.07, v + (s * d) / 2, w, 0.169, 0.143, 0x978b7e)
      box(u + (s * w) / 2, 0.07, v, 0.143, 0.169, d, 0x978b7e)
    }
    for (let i = 0; i < 9; i++) {
      const a = i * 2.39996,
        dx = u + 0.352 * w * Math.sin(a),
        dz = v + 0.317 * d * Math.cos(a)
      box(
        dx,
        0.164,
        dz,
        0.354,
        0.305 + (i % 3) * 0.087,
        0.283,
        [0x596326, 0x657636, 0x425722][i % 3],
        a,
        0.34 * Math.cos(a),
      )
      if (i % 2 === 1)
        box(dx, 0.345 + (i % 3) * 0.063, dz, 0.124, 0.095, 0.121, i % 3 ? 0xe4dbbd : 0xb83b3b, a, a * 0.74)
    }
  }
}
