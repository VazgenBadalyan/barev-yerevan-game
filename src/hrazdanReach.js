import { frame } from './sites.js'

// The Hrazdan between the end of the mapped river at the Homeland station and the Victory
// Bridge. The map leaves out these 1,300 metres. Its other lines say where the water is:
// three straight footways cross the green strip between Nikita Simonyan Street and the
// children's railway, and two paths end at a bank. So the river runs in the middle of that
// strip. The course is right to some ten metres, the depth is a guess.
const at = (x, z, level, half) => ({ x, z, level, half })
const points = [
  at(-7164, 2668, 0, 5.4),
  at(-7172, 2712, -0.5, 5),
  at(-7192, 2740, -1.4, 4.4),
  at(-7227, 2771, -2, 4.6),
  at(-7298, 2824, -2.2, 5.4),
  at(-7362, 2872, -2.3, 5.6),
  at(-7408, 2889.5, -2.4, 4),
  at(-7434.5, 2918, -2.5, 4.1),
  at(-7457, 2953, -2.6, 5.4),
  at(-7488, 3001, -2.7, 5.2),
  at(-7533, 3049, -2.8, 4.6),
  at(-7568, 3105, -2.9, 4.6),
  at(-7583, 3130, -2.95, 4.2),
  at(-7598, 3149, -3, 4.3),
  at(-7626, 3174, -3, 4.3),
  at(-7652, 3206, -3.1, 4.8),
  at(-7667, 3240, -3.2, 5),
  at(-7655, 3275, -3.2, 4.4),
  at(-7642, 3305, -3.3, 4.8),
  at(-7629, 3345, -3.4, 4.2),
  at(-7609, 3378, -3.5, 4),
  at(-7584, 3405, -3.6, 3.9),
  at(-7567.5, 3429, -3.7, 3.9),
  at(-7556, 3450, -3.8, 4.2),
  at(-7533, 3497, -4, 4.8),
  at(-7506, 3537, -4.3, 5.4),
  at(-7477, 3578, -4.7, 5.8),
  at(-7442, 3626, -5.6, 6),
  at(-7412, 3672, -8, 6),
  at(-7392, 3716, -11.5, 6.2),
  at(-7381, 3756, -15.5, 6.6),
  at(-7374, 3783, -18.5, 6.8),
  at(-7345, 3856, -27, 6.8),
  at(-7311, 3902, -30.5, 6.8),
]
const curve = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t)
// A place every two metres, with the height of the bed and half the width of the water.
export const course = []
for (let i = 0; i < points.length - 1; i++) {
  const [a, b, c, d] = [points[Math.max(0, i - 1)], points[i], points[i + 1], points[Math.min(points.length - 1, i + 2)]],
    n = Math.ceil(Math.hypot(c.x - b.x, c.z - b.z) / 2)
  for (let k = 0; k < n; k++) {
    const t = k / n,
      x = curve(a.x, b.x, c.x, d.x, t),
      z = curve(a.z, b.z, c.z, d.z, t),
      wave = 0.5 * Math.sin(x * 0.11 + z * 0.07) + 0.35 * Math.sin(x * 0.041 - z * 0.093)
    course.push({ x, z, level: b.level + (c.level - b.level) * t, half: b.half + (c.half - b.half) * t + wave })
  }
}
for (const [k, p] of course.entries()) {
  const a = course[Math.max(0, k - 1)],
    b = course[Math.min(course.length - 1, k + 1)]
  p.angle = Math.atan2(b.z - a.z, b.x - a.x)
}
// The stretch below the head of the ravine has a stream of its own in victoryBridge.js.
const own = course.filter((p, k) => p.z < 3762 && k % 3 === 0)
const side = (s) => own.map((p) => ({ x: p.x - s * p.half * Math.sin(p.angle), z: p.z + s * p.half * Math.cos(p.angle) }))
export const reachWater = [[...side(1), ...side(-1).reverse()]]

// Whether something with this much room round it would stand in the stream.
export const inReach = (x, z, pad = 0) =>
  nearReach(x, z) && course.some((p) => Math.abs(p.x - x) < 14 && Math.hypot(p.x - x, p.z - z) < p.half + pad)

const cell = 2,
  left = -7720,
  top = 2640,
  wide = 306,
  high = 650,
  rim = 34
// How low the ground may be: the bed, and banks that rise from it. Far away there is no
// limit. Built once, the many callers of elevation() only read it.
let floor
function build() {
  floor = new Float32Array(wide * high).fill(99)
  // Where a path comes close the bank is steeper, as if held by stones.
  const held = (z, middle, far) => Math.max(0, 1 - Math.abs(z - middle) / far)
  for (let k = 0; k < course.length; k++) {
    const p = course[k],
      reach = p.half + rim,
      steep = (0.72 + 0.1 * Math.sin(k * 0.09)) * (1 + 0.02 * Math.max(0, -8 - p.level) + 3 * held(p.z, 3278, 18) + 1.4 * held(p.z, 3416, 34))
    const i0 = Math.max(0, Math.ceil((p.x - reach - left) / cell)),
      i1 = Math.min(wide - 1, Math.floor((p.x + reach - left) / cell)),
      j0 = Math.max(0, Math.ceil((p.z - reach - top) / cell)),
      j1 = Math.min(high - 1, Math.floor((p.z + reach - top) / cell))
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) {
        const d = Math.hypot(left + i * cell - p.x, top + j * cell - p.z)
        if (d > reach) continue
        const h = p.level + Math.max(0, d - p.half + 0.4) * steep
        if (h < floor[j * wide + i]) floor[j * wide + i] = h
      }
  }
}
export const nearReach = (x, z, pad = 0) =>
  x + pad > left && x - pad < left + cell * (wide - 1) && z + pad > top && z - pad < 3920
// Whether a square tile of the ground has a piece of the bed or of its banks.
export const touchesReach = (x, z, half) =>
  nearReach(x, z, half) && course.some((p) => Math.abs(p.x - x) < half + 26 && Math.abs(p.z - z) < half + 26)
export function reachFloor(x, z) {
  if (!nearReach(x, z)) return 99
  if (!floor) build()
  const u = (x - left) / cell,
    v = (z - top) / cell,
    i = Math.floor(u),
    j = Math.floor(v),
    a = u - i,
    b = v - j,
    n = j * wide + i
  if (i < 0 || j < 0 || i >= wide - 1 || j >= high - 1) return 99
  return (floor[n] * (1 - a) + floor[n + 1] * a) * (1 - b) + (floor[n + wide] * (1 - a) + floor[n + wide + 1] * a) * b
}
// The ground "land" with the river cut into it. The edge of the bank is worn round.
export function cutReach(land, x, z) {
  const bed = reachFloor(x, z),
    gap = bed - land
  if (gap > 0.7) return land
  if (gap < -0.7) return bed
  return Math.min(land, bed) - (0.7 - Math.abs(gap)) ** 2 / 2.8
}

// Footbridges where the map has a footway straight across. They reach from bank to bank.
export const deckHalf = 1.25,
  deckRise = 0.16
export const reachBridges = [
  [-7235.7, 2761.3, -7218.5, 2783.3],
  [-7415.8, 2878.5, -7388.5, 2910.1],
  [-7664, 3281.1, -7637, 3273.7],
  [-7462.5, 3730, -7381.8, 3660.4],
].map(([x0, z0, x1, z1]) => {
  const l = Math.hypot(x1 - x0, z1 - z0),
    dx = (x1 - x0) / l,
    dz = (z1 - z0) / l
  let from = l,
    to = 0
  for (let t = 0; t <= l; t += 0.25)
    if (reachFloor(x0 + dx * t, z0 + dz * t) < 0.6) {
      from = Math.min(from, t)
      to = Math.max(to, t)
    }
  from -= 1
  to += 1
  const x = x0 + (dx * (from + to)) / 2,
    z = z0 + (dz * (from + to)) / 2
  return { x, z, half: (to - from) / 2, site: frame(x, z, Math.atan2(dz, dx)) }
})
// The footbridge one stands on, or undefined.
export function onReachBridge(x, z, pad = 0) {
  if (!nearReach(x, z)) return
  for (const q of reachBridges) {
    if (Math.abs(q.x - x) > q.half + 3 || Math.abs(q.z - z) > q.half + 3) continue
    const p = q.site.local(x, z)
    if (Math.abs(p.x) < q.half + pad && Math.abs(p.z) < deckHalf + pad) return q
  }
}
// Where the long one has legs: on the banks, never in the stream.
export function bridgeLegs(q) {
  const out = []
  for (const x of q.half > 14 ? [-0.62, -0.3, 0.3, 0.62] : []) {
    const p = q.site.world(x * q.half, 0)
    if (!inReach(p.x, p.z, 1.5)) out.push(x * q.half)
  }
  return out
}
export const bridgeRails = (q) => [
  ...[-1, 1].map((s) => ({ x: 0, z: s * (deckHalf - 0.05), w: q.half, d: 0.05, y: deckRise, top: deckRise + 1.1, deck: true })),
  ...bridgeLegs(q).map((x) => ({ x, z: 0, w: 0.2, d: 0.95, y: -20, top: -0.6 })),
]
// A footway without the piece that lies in the river bed. Undefined when it stays dry.
export function dryPieces(pts) {
  if (!pts.some((p) => nearReach(p.x, p.z))) return
  const pieces = []
  let piece,
    wet = false
  for (let k = 1; k < pts.length; k++) {
    const a = pts[k - 1],
      b = pts[k],
      n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.5))
    for (let i = k === 1 ? 0 : 1; i <= n; i++) {
      const p = { x: a.x + ((b.x - a.x) * i) / n, z: a.z + ((b.z - a.z) * i) / n }
      if (reachFloor(p.x, p.z) < 0.25) {
        wet = true
        piece = undefined
      } else if (piece) piece.push(p)
      else pieces.push((piece = [p]))
    }
  }
  return wet ? pieces : undefined
}
