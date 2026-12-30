// The entrance of the metro at Yeritasardakan, on all its sides: the slanted tube of pleated
// metal strips with the round window, its stone back that comes down to the ground between
// four walls, the stone band with the name over the sunken forecourt, the doors, the stairs
// and the planter. Where everything is and how high is in metroGateYouthPlan.js.
import * as T from 'three'
import { mesh, paint, std, tree } from './engine.js'
import { cuts } from './metroAlphabet.js'
import { doorKit, lettering, sticker } from './metroGateDoors.js'
import { alongAt, band, base, brim, doorLine, eaves, endOf, fins, finX, flights, glassTo, inner, low, onFlight, onTube, pit, planter, ramp, rampY, soil, solidTo, stall, street, string, sunk, thick, tube, tubeHalf, tubeX, walls, youth } from './metroGateYouthPlan.js'
import { metroSign } from './metroSign.js'
import { snowSheet } from './metroSnow.js'
import { winter } from './season.js'
import { evening } from './squareShow.js'
import { Stone, masonry } from './stonework.js'
import { kinds } from './treeShapes.js'

const { PI, sin, cos, hypot, max, min, abs, floor: down } = Math
// Sawn stone full of pores. In front broad slabs stand upright, at the back lie courses.
const sawn = 32, bare = 37, sheet = 42, slabs = 1, felt = 21.3
const stone = 0xb4b0a4,
  cap = 0xbab6ab,
  dusty = 0x9f9b91,
  basalt = 0x5c5c5e,
  concrete = 0x8b8a86,
  strips = [0xb0afa8, 0xa6a59f, 0xb7b6af]

const quad = (f, kind, tint, p, uv, shade) => f.quad(p, kind, tint, uv, shade)
// Laid out in metres along the foot (u) and up (v). tall: the slabs stand upright.
const scale = (kind, tall) => (kind === sawn ? (tall ? 0.72 : 1.3) : 1)
const lay = (f, kind, tint, p, u = 0, v = 0, { tall = false, size = scale(kind, tall), shade = 1 } = {}) => {
  const far = (a, b) => hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
  const at = [[u, v], [u + far(p[0], p[1]), v], [u + far(p[3], p[2]), v + far(p[1], p[2])], [u, v + far(p[0], p[3])]]
  quad(f, kind, tint, p, at.map(([a, b]) => (tall ? [(b * size) / 6.9, (a * size) / 6.1] : [(a * size) / 6.9, (b * size) / 6.1])), shade)
}
// An upright face over the line a to b; its edges may slope. Stones lie by their true height.
const face = (f, kind, tint, a, b, [lo, LO], [hi, HI], { u = 0, tall = true, size = scale(kind, tall), shade = 1 } = {}) => {
  const w = hypot(b[0] - a[0], b[1] - a[1])
  const p = [[a[0], lo, a[1]], [b[0], LO, b[1]], [b[0], HI, b[1]], [a[0], hi, a[1]]]
  const uv = [[u, lo], [u + w, LO], [u + w, HI], [u, hi]].map(([x, y]) => (tall ? [((y + 9) * size) / 6.9, (x * size) / 6.1] : [(x * size) / 6.9, ((y + 9) * size) / 6.1]))
  quad(f, kind, tint, p, uv, shade)
}
// Any flat piece with corners (x, z) and a height, in triangles.
const flat = (f, kind, tint, points, y, size = 1) => {
  const line = points.map(([x, z]) => new T.Vector2(x, z)), h = typeof y === 'function' ? y : () => y
  for (const tri of T.ShapeUtils.triangulateShape(line, [])) {
    const [a, b, c] = tri.map((i) => [points[i][0], h(...points[i]), points[i][1]])
    quad(f, kind, tint, [a, b, c, c], [a, b, c, c].map(([x, , z]) => [(x * size) / 6.9, (z * size) / 6.1]))
  }
}
// A straight bar between two places, four-sided.
const rod = (f, a, b, r, tint) => {
  const across = abs(a[0] - b[0]) > abs(a[2] - b[2]) ? [0, 0, r] : [r, 0, 0], up = [0, r, 0]
  const add = (p, s, t) => p.map((v, i) => v + across[i] * s + up[i] * t)
  const ring = [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]]
  for (let i = 0; i < 4; i++) quad(f, 21, tint, [add(a, ...ring[i]), add(b, ...ring[i]), add(b, ...ring[i + 1]), add(a, ...ring[i + 1])])
}

// Where the pleats begin: low on the back, higher at the sides, just above the roofs.
const pleatFrom = (a) => {
  const off = abs(((a - PI / 2 + 3 * PI) % (2 * PI)) - PI)
  return max(-1.6 + 3.4 * min(1, off / 1.45) ** 1.6, sin(a) < 0.25 ? alongAt(a, tube.r, 3.72) : -9)
}
function pleats(f) {
  const n = 96, step = (2 * PI) / n, out = tube.r + 0.2, back = tube.r + 0.03
  for (let i = 0; i < n; i++) {
    const a = i * step, m = a + step * 0.74, b = a + step, from = pleatFrom(m) + ((i * 7) % 3) * 0.1
    if (from > endOf(m, out) - 0.3) continue
    const strip = (a0, r0, a1, r1, tint) => quad(f, 21, tint, [onTube(a0, r0, from), onTube(a0, r0, endOf(a0, r0)), onTube(a1, r1, endOf(a1, r1)), onTube(a1, r1, from)])
    // A rib: its top is light, both sides lie in the shadow of the next one.
    const l = a + step * 0.08, r = a + step * 0.66
    strip(a, back, l, out, 0x85837a)
    strip(l, out, r, out, strips[(i * 5) % 3])
    strip(r, out, m, back, 0x85837a)
    strip(m, back, b, back, 0x47453e)
  }
}
// The stone skin below the pleats, and slabs of basalt with a jagged edge down to the ground.
function skin(f) {
  const n = 60, step = (2 * PI) / n
  let k = 0
  for (let i = -2; i < n / 2 + 2; i++) {
    const a = i * step, b = a + step, m = (a + b) / 2, top = pleatFrom(m) + 0.5
    const g = min(alongAt(a, tube.r, -1.05), alongAt(b, tube.r, -1.05))
    if (g > top) continue
    const jag = [0, 0.9, 0.45, 1.35, 0.2, 0.9, 1.6, 0.5][(i * 5 + 80) % 8] * 0.72
    const edge = min(top, g + 1.05 + 1.25 * max(0, sin(m)) ** 1.5 + jag)
    const part = (s0, s1, kind, tint, size, r = tube.r, a0 = a, a1 = b) => {
      if (s1 - s0 < 0.02) return
      const uv = [[s0, a0], [s1, a0], [s1, a1], [s0, a1]].map(([s, t]) => [(s * size) / 6.9, (t * tube.r * size) / 6.1])
      quad(f, kind, tint, [onTube(a0, r, s0), onTube(a0, r, s1), onTube(a1, r, s1), onTube(a1, r, s0)], uv)
    }
    part(edge, top, sawn, stone, 1.08)
    // Below lie rough blocks of basalt in broad joints of pale mortar.
    part(g, edge, bare, 0xaba89e, 1)
    if (sin(m) < 0.05) continue
    const gap = 0.035 / tube.r
    for (let s1 = edge; s1 > g; ) {
      const l = 0.55 + 0.26 * ((k++ * 0.618) % 1), s0 = max(g, s1 - l)
      part(s0 + (s0 > g ? 0.06 : 0), s1, 38, [0x868686, 0x79797b, 0x949390, 0x7f7e80][k % 4], 0.5, tube.r + 0.035, a + gap / 2, b - gap / 2)
      s1 = s0
    }
  }
}
// A place on the ring at the end: x to the right, v up along its slope, deep: into the tube.
const onRing = (x, v, deep = 0) => {
  const c = onTube(0, 0, tube.end), k = cos(tube.lean), s = sin(tube.lean), cn = cos(tube.turn), sn = sin(tube.turn)
  const z = -v * s - deep * cos(tube.tilt)
  return [c[0] + x * cn - z * sn, c[1] + v * k - deep * sin(tube.tilt), c[2] + x * sn + z * cn]
}
const rim = 3.76, hole = 3.2, deep = 1.4
function eye(f) {
  const n = 52
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * PI) / n, b = ((i + 1) * 2 * PI) / n
    const ring = (r, d, R, D, kind, tint, shade) => {
      const p = [onRing(r * cos(a), r * sin(a), d), onRing(r * cos(b), r * sin(b), d), onRing(R * cos(b), R * sin(b), D), onRing(R * cos(a), R * sin(a), D)]
      quad(f, kind, tint, p, [[a * 0.6, 0], [b * 0.6, 0], [b * 0.6, 0.14], [a * 0.6, 0.14]], shade)
    }
    ring(rim, -0.04, hole, -0.04, 36, 0xa09b90)
    ring(rim, 0.14, rim, -0.04, 21, 0x8f887d)
    ring(hole, -0.04, hole - 0.08, deep + 0.2, 36, 0xc2dce2)
  }
  // White bars across the glass.
  const w = 0.028, g = deep - 0.05
  for (let i = -3.5; i <= 3.5; i++) {
    const x = i * 0.79, half = Math.sqrt(hole ** 2 - x * x)
    quad(f, 21, 0xdfe2dc, [onRing(x - w, -half, g), onRing(x + w, -half, g), onRing(x + w, half, g), onRing(x - w, half, g)])
    quad(f, 21, 0xdfe2dc, [onRing(-half, x - w, g), onRing(half, x - w, g), onRing(half, x + w, g), onRing(-half, x + w, g)])
  }
}
// The glass in the eye. After dark the light of the escalator hall shines through it.
function lens() {
  const pos = [], index = [], n = 40
  pos.push(...onRing(0, 0, deep))
  for (let i = 0; i <= n; i++) pos.push(...onRing(hole * cos((i * 2 * PI) / n), hole * sin((i * 2 * PI) / n), deep))
  for (let i = 1; i <= n; i++) index.push(0, i, i + 1)
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setIndex(index)
  g.computeVertexNormals()
  const m = std(0x97a6a6, { roughness: 0.2, metalness: 0.1, emissive: 0xb9dcb4, emissiveIntensity: 0, side: T.DoubleSide })
  const o = mesh(g, m, 0, 0, 0, false)
  o.name = 'round window'
  o.onBeforeRender = () => (m.emissiveIntensity = 0.04 + 0.62 * evening.value)
}

function backs(f) {
  // The four walls. Their foot is dark and follows the ground or the ramp.
  for (const [i, fin] of fins.entries()) {
    let u = 0
    for (let k = 1; k < fin.length; k++) {
      const p = fin[k - 1], q = fin[k], w = hypot(q[0] - p[0], q[1] - p[1]), nx = -(q[1] - p[1]) / w * (thick / 2), nz = (q[0] - p[0]) / w * (thick / 2)
      const steep = p[2] - q[2] > 4, n = steep ? 3 : 1
      for (let j = 0; j < n; j++) {
        const at = (t) => p.map((v, c) => v + (q[c] - v) * t), a = at(j / n), b = at((j + 1) / n)
        for (const s of [-1, 1]) {
          const A = [a[0] + s * nx, a[1] + s * nz], B = [b[0] + s * nx, b[1] + s * nz]
          face(f, sawn, stone, A, B, [-1.7, -1.7], [a[2], b[2]], { u: u + (j * w) / n, tall: false })
          const lift = 0.02 * s, C = [A[0] + (nx * lift) / 0.4, A[1] + (nz * lift) / 0.4], D = [B[0] + (nx * lift) / 0.4, B[1] + (nz * lift) / 0.4]
          const outside = (i === 0 && s > 0) || (i === 3 && s < 0), foot = (x, z) => (outside ? street(x, z) : max(street(x, z), rampY(x, z)))
          if (!outside && a[1] > eaves.gate + 0.2) continue
          // a low foot of basalt
          const h = (P, top) => min(top - 0.03, foot(P[0], P[1]) + 0.36)
          if (h(C, a[2]) > foot(...C) && h(D, b[2]) > foot(...D)) face(f, slabs, basalt, C, D, [-1.7, -1.7], [h(C, a[2]), h(D, b[2])], { tall: false })
        }
        lay(f, sawn, cap, [[a[0] - nx, a[2], a[1] - nz], [a[0] + nx, a[2], a[1] + nz], [b[0] + nx, b[2], b[1] + nz], [b[0] - nx, b[2], b[1] - nz]], 0, u + (j * w) / n)
      }
      if (k === 1) face(f, sawn, stone, [p[0] - nx, p[1] - nz], [p[0] + nx, p[1] + nz], [-1.7, -1.7], [p[2], p[2]], { tall: false })
      u += w
    }
  }
  // Roofs of dark slabs slope down between the walls to a beam of concrete; below it lie the
  // barred openings, and short paved ramps lead up to them.
  const { z, low: b0, high: b1, top, back, gate } = eaves, x = finX, side = (i, z) => {
    const m = tubeX(z), h = tubeHalf(z, 0.5) - 0.12, t = thick / 2
    return [[x(1, z) + t, x(0, z) - t], [m + h, x(1, z) - t], [x(2, z) + t, m - h], [x(3, z) + t, x(2, z) - t]][i]
  }
  for (let i = 0; i < 4; i++) {
    const [l, r] = side(i, z), under = i === 1 ? [l - 1, r] : i === 2 ? [l, r + 1] : [l, r]
    const at = (Z) => { const q = side(i, Z); return i === 1 ? [tubeX(Z) + 1.5, q[1]] : i === 2 ? [q[0], tubeX(Z) - 1.5] : q }
    const p = at(z), q = at(back)
    lay(f, slabs, 0x6f7072, [[p[0], b1, z], [p[1], b1, z], [q[1], top, back], [q[0], top, back]], l, 0)
    lay(f, 21, 0xb9b7b0, [[q[0], top + 0.03, back - 0.16], [q[1], top + 0.03, back - 0.16], [q[1], top + 0.06, back + 0.05], [q[0], top + 0.06, back + 0.05]])
    face(f, bare, i % 2 ? concrete : 0x7f7d78, [under[0], z], [under[1], z], [b0, b0], [b1 - 0.06, b1 - 0.06], { tall: false, u: l })
    lay(f, 21, 0xb9b7b0, [[under[0], b1 - 0.07, z - 0.05], [under[1], b1 - 0.07, z - 0.05], [under[1], b1 + 0.02, z - 0.05], [under[0], b1 + 0.02, z - 0.05]])
    lay(f, bare, 0x5e5c58, [[under[0], b0, z], [under[1], b0, z], [under[1], b0, gate], [under[0], b0, gate]])
    // bars before the dark
    const [L, R] = side(i, gate), w = R - L, n = max(2, Math.round(w / 1.2)), foot = ramp.high
    face(f, 21, 0x14130f, [L, gate - 0.02], [R, gate - 0.02], [foot, foot], [b0, b0], { tall: false })
    for (let k = 0; k <= n * 6; k++) {
      const X = L + (w * k) / (n * 6), t = k % 6 ? 0.012 : 0.035
      face(f, 21, k % 6 ? 0x2f3335 : 0x44494b, [X - t, gate - 0.09], [X + t, gate - 0.09], [foot + 0.06, foot + 0.06], [b0, b0], { tall: false })
    }
    for (const y of [foot + 0.12, b0 - 0.1]) face(f, 21, 0x3a3f41, [L, gate - 0.1], [R, gate - 0.1], [y, y], [y + 0.045, y + 0.045], { tall: false })
    // the ramp, wider towards its foot where the walls stand apart
    for (let k = 0; k < 3; k++) {
      const za = ramp.z0 + ((gate - ramp.z0) * k) / 3, zb = ramp.z0 + ((gate - ramp.z0) * (k + 1)) / 3, a = side(i, za), b = side(i, zb)
      const p = [[a[0], za], [a[1], za], [b[1], zb], [b[0], zb]]
      quad(f, slabs, 0x74736f, p.map(([X, Z]) => [X, rampY(X, Z) + 0.025, Z]), p.map(([X, Z]) => [(X * 0.8) / 6.9, (Z * 0.8) / 6.1]))
    }
  }
  // White rain pipes run from the roofs down the skin of the tube; one cooler hangs by them.
  for (const s of [-1, 1]) rod(f, [tubeX(z) + s * 3.05, b1, z - 0.12], onTube(PI / 2 - s * 1.32, tube.r + 0.09, -2.6), 0.055, 0xd9dbd6)
  const [l] = side(1, z), ac = f.shift(l + 0.75, gate - 0.32, PI)
  ac.box(0xd5d6d0, 0, 0.62, 0, 0.82, 0.58, 0.32, 0, false)
  ac.panel(-0.1, 0.39, 0.85, 0.17, 0.46, 0x4c5152, 21)
  // A flat kerb of stone round the foot of the tube.
  const kerb = [fins[2].at(-1), [-2.6, -28.7], [1.5, -30.2], [5.6, -28.9], fins[1].at(-1)]
  const near = inset(kerb, 0.19, true), far = inset(kerb, -0.19, true)
  for (let k = 1; k < kerb.length; k++) {
    const P = [near[k - 1], far[k - 1], far[k], near[k]], h = (p) => street(...p) + 0.09
    lay(f, sawn, cap, P.map((p) => [p[0], h(p), p[1]]))
    for (const [p, q] of [[P[0], P[3]], [P[1], P[2]]]) face(f, sawn, stone, p, q, [h(p) - 0.3, h(q) - 0.3], [h(p), h(q)], { tall: false })
  }
}

// Upright walls along a line whose points carry a height, with a cap. in_: to the inside.
function wall(f, line, lo, u = 0) {
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]], w = hypot(b[0] - a[0], b[1] - a[1]), nx = ((b[1] - a[1]) / w) * 0.4, nz = (-(b[0] - a[0]) / w) * 0.4
    const A = [a[0] + nx, a[1] + nz], B = [b[0] + nx, b[1] + nz]
    face(f, sawn, stone, a, b, [lo, lo], [a[2], b[2]], { u })
    lay(f, sawn, cap, [[a[0], a[2], a[1]], [b[0], b[2], b[1]], [B[0], b[2], B[1]], [A[0], a[2], A[1]]], 0, 0, { tall: true })
    face(f, sawn, dusty, A, B, [3.7, 3.7], [a[2], b[2]])
    for (const [p, q] of [[a, A], [b, B]]) face(f, sawn, stone, p, q, [3.6, 3.6], [p[2], p[2]])
    u += w
  }
}
function front(f) {
  const { line, low: lo, high: hi } = band
  wall(f, walls.left, -1.2, 5)
  wall(f, walls.right, -0.4, 3)
  // The band. Its first piece is a wall that stands on the ground, the others hang over the
  // forecourt; below the small letters the stone goes on down to the floor.
  wall(f, line.slice(0, 2).map((p) => [...p, hi]), -1.4)
  wall(f, line.slice(1).map((p) => [...p, hi]), lo, 5)
  face(f, sawn, stone, line[1], solidTo, [low, low], [lo, lo], { u: 5 })
  face(f, sawn, dusty, solidTo, [stall.x1, stall.z1], [low, low], [lo, lo])
  face(f, sawn, stone, inner[1], inner[0], [low, low], [lo, lo], { u: 6 })
  const [s0, s1] = string
  face(f, sawn, stone, s0, s1, [low, low], [s0[2], s1[2]], { u: 2, tall: false })
  lay(f, sawn, cap, [[s0[0], s0[2], s0[1]], [s1[0], s1[2], s1[1]], [glassTo, s1[2] - 0.5, doorLine], [s0[0], s0[2], doorLine]])
  // felt on the roof, and the ceiling over the forecourt, dark and stained
  flat(f, felt, 0x716e69, [[-15.3, -4.2], ...walls.left.slice(1, 2), ...line, walls.right[1], [16.1, -3.9], [13.3, eaves.back], [-11.6, eaves.back]], eaves.top)
  flat(f, bare, 0x5b5954, [...line.slice(1), ...inner.slice(1), [-6.2, doorLine], [-6.17, 2]], lo)
  // The long white lamp on the last piece: three tubes in a row.
  const [a, b] = line.slice(-2), e = f.b.edge(a, b)
  e.box(0xc6c7c2, 0, 2.89, 0.05, 3.66, 0.035, 0.05, 0, false)
  for (const s of [-1, 0, 1]) {
    e.box(0xe9ebe4, s * 1.22, 2.845, 0.075, 1.17, 0.04, 0.04, 0, false)
    e.panel(s * 1.22, 2.827, 2.863, 0.098, 1.13, 0xf4f3ea, 31)
  }
}
function forecourt(f) {
  // floor of dark slabs, and the stairs
  for (const [a, b, c, d] of pit) flat(f, slabs, 0x706f6f, [[a, d], [b, d], [b, c], [a, c]], low, 0.8)
  for (const q of flights) {
    const at = (u, v, y) => { const [x, z] = onFlight(q, u, v); return [x, y, z] }
    const rise = (q.y0 - low) / q.count
    for (let k = 0; k < q.count; k++) {
      const y = q.y0 - (k + 1) * rise, u = k * q.tread
      lay(f, slabs, k % 3 ? 0x7b7974 : 0x84827c, [at(u, -q.half, y), at(u, q.half, y), at(u + q.tread, q.half, y), at(u + q.tread, -q.half, y)], k * 0.6)
      lay(f, slabs, 0x5c5b58, [at(u, -q.half, y), at(u, q.half, y), at(u, q.half, y + rise), at(u, -q.half, y + rise)], k * 0.6)
    }
    lay(f, slabs, 0x706f6f, [at(q.run, -q.half, low + 0.004), at(q.run, q.half, low + 0.004), at(q.run + q.flat, q.half, low + 0.004), at(q.run + q.flat, -q.half, low + 0.004)], 0, 0, { size: 0.8 })
    // a strip of pale stone along the uppermost step
    lay(f, bare, 0xaeaca5, [at(-0.38, -q.half, q.y0 + 0.02), at(-0.38, q.half, q.y0 + 0.02), at(0, q.half, q.y0 + 0.02), at(0, -q.half, q.y0 + 0.02)])
  }
}
// The same outline, t metres to the left of its way (for the planter: outwards), or to
// the right for t < 0. open: a line with two ends.
const inset = (line, t, open = false) => {
  const n = line.length, off = line.map((a, i) => {
    const b = line[(i + 1) % n], w = hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / w, (b[1] - a[1]) / w]
    return { p: [a[0] + d[1] * t, a[1] - d[0] * t], d }
  })
  return off.map(({ p, d }, i) => {
    if (open && i === n - 1) return [line[i][0] + off[i - 1].d[1] * t, line[i][1] - off[i - 1].d[0] * t]
    if (open && i === 0) return p
    const o = off[(i + n - 1) % n], k = d[0] * o.d[1] - d[1] * o.d[0], s = ((o.p[0] - p[0]) * o.d[1] - (o.p[1] - p[1]) * o.d[0]) / k
    return [p[0] + d[0] * s, p[1] + d[1] * s]
  })
}
function garden(f) {
  const n = planter.length, inner = inset(planter, -0.32), at = ([x, z]) => [x, brim(x), z]
  planter.forEach((a, i) => {
    const b = planter[(i + 1) % n], down = i < sunk
    face(f, slabs, i === 1 ? 0x68696b : 0x606163, b, a, [down ? low : -0.9, down ? low : -0.9], [brim(b[0]), brim(a[0])], { tall: false, size: 0.9, u: i * 3 })
    const c = inner[i], d = inner[(i + 1) % n]
    lay(f, bare, 0x9b9a95, [at(b), at(a), at(c), at(d)])
    face(f, slabs, basalt, c, d, [soil(c[0]) - 0.1, soil(d[0]) - 0.1], [brim(c[0]), brim(d[0])], { tall: false })
  })
  flat(f, 21, 0x3f352b, inner, soil)
  tree(2.6, soil(2.6) - 0.05, 4.9, 5.4, undefined, 0.7, false)
  for (const [x, z, h] of [[-2.7, 6, 1.4], [-0.1, 5.8, 1.2], [1.2, 4.6, 1.3], [4.4, 5.7, 1.5], [5.7, 5.6, 1.7], [6.9, 5.7, 1.3]]) tree(x, soil(x) - 0.06, z, h, kinds.bush, x * 1.7, false)
}

// The front with the doors below the band, and the stall for books beside them.
const page = {
  sheet: [1024, 512],
  small: { x: 0, y: 0, w: 640, h: 200 },
  name: { x: 0, y: 206, w: 760, h: 96 },
  yes: { x: 652, y: 4, w: 176, h: 132, wide: 0.46 },
  no: { x: 838, y: 4, w: 176, h: 132, wide: 0.46 },
  books: { x: 0, y: 310, w: 500, h: 200 },
}
function writing() {
  return paint(...page.sheet, (c, w, h) => {
    c.clearRect(0, 0, w, h)
    // The letters stand apart as far as the line is wide.
    const bronze = (text, left, y, high, wide) => {
      const gaps = text.replaceAll(' ', '').length - 1, tight = lettering(c, text, 0, -900, high, { cut: cuts.classic, space: 0.75, gap: 0 })
      const gap = (wide - tight) / gaps / high, x = left + wide / 2
      for (const [tone, d] of [['#3f342866', 2], ['#5e4c38', 0]]) {
        c.fillStyle = c.strokeStyle = tone
        lettering(c, text, x + d, y + d, high, { cut: cuts.classic, space: 0.75, gap })
      }
    }
    // 200 dots are a metre here, and 230 in the name
    bronze('ԿԱՐԵՆ ԴԵՄԻՐՃՅԱՆԻ', 10, 40, 29, 404)
    bronze('ԱՆՎԱՆ', 440, 44, 21, 92)
    bronze('ԵՐԵՎԱՆԻ ՄԵՏՐՈՊՈԼԻՏԵՆ', 68, 108, 21, 410)
    bronze('ԿԱՅԱՐԱՆ', 200, 160, 21, 150)
    bronze('ԵՐԻՏԱՍԱՐԴԱԿԱՆ', 10, page.name.y + page.name.h / 2, 66, 712)
    sticker(c, page.yes, '#1f8a44', 'ՄՈՒՏՔ', 40)
    sticker(c, page.no, '#c02a2e', 'ԵԼՔ', 42)
    // shelves with books
    const b = page.books
    c.fillStyle = '#4a3423'
    c.fillRect(b.x, b.y, b.w, b.h)
    for (let row = 0; row < 4; row++) {
      const y = b.y + 46 + row * 49
      let x = b.x + 6
      while (x < b.x + b.w - 12) {
        const t = 5 + Math.random() * 8, high = 28 + Math.random() * 12
        c.fillStyle = ['#8d2f2a', '#2f4a6b', '#d8cba8', '#3c5a3b', '#b88a3a', '#5b3b58', '#c7c2b4', '#244f55'][down(Math.random() * 8)]
        c.fillRect(x, y - high, t, high)
        x += t + 1
      }
      c.fillStyle = '#7a5a3c'
      c.fillRect(b.x, y, b.w, 4)
    }
  })
}
// The vestibule behind the glass: white walls, turnstiles, the light of the slanted hall.
function room() {
  return paint(640, 256, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#6f7a74')
    g.addColorStop(0.5, '#4c524d')
    g.addColorStop(0.62, '#2f302d')
    g.addColorStop(1, '#4a4a45')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#9fb0a6'
    c.beginPath()
    c.ellipse(w * 0.52, h * 0.5, w * 0.2, h * 0.46, 0, PI, 0)
    c.fill()
    c.fillStyle = '#dfe9df'
    for (let i = 0; i < 5; i++) c.fillRect(w * (0.12 + i * 0.17), 10 + (i % 2) * 6, 70, 5)
    c.fillStyle = '#a3322c'
    c.fillRect(w * 0.74, h * 0.2, w * 0.2, 24)
    c.fillStyle = '#c9cdc6'
    c.fillRect(w * 0.08, h * 0.28, 44, h * 0.42)
    c.fillStyle = '#a8322c'
    c.fillRect(w * 0.08, h * 0.24, 44, 10)
    for (let i = 0; i < 7; i++) {
      c.fillStyle = '#a5aaa6'
      c.fillRect(w * (0.3 + i * 0.062), h * 0.47, 15, h * 0.3)
      c.fillStyle = '#5d615e'
      c.fillRect(w * (0.3 + i * 0.062) + 11, h * 0.47, 4, h * 0.3)
      c.fillStyle = i % 2 ? '#58d27e' : '#e0453a'
      c.fillRect(w * (0.3 + i * 0.062) + 3, h * 0.48, 7, 5)
    }
  })
}
function doors(f) {
  const e = f.shift(0, doorLine), kit = doorKit(e, low, page.sheet), { up, bar, pane, leaf, handle, write } = kit
  // Seven bays of swing doors, two of plain glass beside the stair, a sheet of ribbed metal.
  const from = -4.5, wide = 1.3, h = 2.5, bays = 9
  for (let i = 0; i <= bays; i++) bar(e, from + i * wide, 1.29, 0, 0.09, 2.58, 0.12)
  for (let i = 0; i < bays; i++) {
    const x = from + (i + 0.5) * wide, shut = i !== 1 && i !== 3 && i !== 4
    if (i > 6) pane(e, x, 0.1, 0, wide - 0.1, h - 0.1, [0.32, 0.4, 0.38, 0.2])
    else if (shut) {
      leaf(e, x, 0, wide - 0.1, undefined, h)
      handle(e, x + (i > 2 ? -1 : 1) * 0.44, 0)
      write(i === 0 ? page.no : page.yes, x, 1.86, 0.035)
    } else {
      const g = e.shift(x - wide / 2 + 0.06, -0.03, 1.25)
      leaf(g, 0.55, 0, 1.08, undefined, h)
      handle(g, 0.98, 0)
      write(page.yes, 0.55, 1.86, 0.035, g)
    }
  }
  const end = from + bays * wide
  bar(e, (from + end) / 2, h + 0.06, 0, end - from + 0.1, 0.1, 0.16)
  // a strip of glass above, up to the ceiling
  const over = band.low - low - h - 0.11
  pane(e, (from + end) / 2, h + 0.11, 0, end - from, over, [0.05, 0.06, 0.06, 0.5])
  for (let i = 0; i <= bays; i++) bar(e, from + i * wide, h + 0.11 + over / 2, 0, 0.05, over, 0.07)
  e.panel((end + glassTo) / 2, low, band.low, 0.03, glassTo - end, 0x9b9e9e, sheet)
  e.panel(-5.3, low, band.low, -0.02, 1.7, 0x4a4844, 21)
  // floor, sides and ceiling of the vestibule
  e.quad([[-6, up(0.02), -3.2], [glassTo, up(0.02), -3.2], [glassTo, up(0.02), 0], [-6, up(0.02), 0]], slabs, 0x5e5d5b, [[0, 0], [1.6, 0], [1.6, 0.5], [0, 0.5]])
  e.quad([[-6, up(3.5), -3.2], [glassTo, up(3.5), -3.2], [glassTo, up(3.5), 0], [-6, up(3.5), 0]], 21, 0x6b6d69)
  for (const x of [-4.6, glassTo - 0.1]) e.quad([[x, low, -3.2], [x, low, 0], [x, up(3.5), 0], [x, up(3.5), -3.2]], 21, 0x595b57)

  // The stall: ribbed metal below, books behind glass above, its corner glass leans back.
  const { x0, x1, z0, z1, top } = stall, y0 = low, y1 = low + 1.05
  const books = (a, b, lo, hi, share) => {
    const s = f.b.edge(a, b), w = hypot(b[0] - a[0], b[1] - a[1])
    write({ ...page.books, wide: w * share, h: (page.books.w * (hi - lo)) / (w * share) > page.books.h ? page.books.h : (page.books.w * (hi - lo)) / (w * share) }, 0, (lo + hi) / 2 - low, 0.02, s)
  }
  face(f, sheet, 0x8d8c86, [x1, z1], [x1, z0], [y0, y0], [y1, y1], { tall: false })
  face(f, sheet, 0x8d8c86, [x0, z1], [x1, z1], [y0, y0], [y1, y1], { tall: false })
  face(f, 21, 0x2c2119, [x1 - 0.12, z1 - 0.12], [x1 - 0.12, z0], [y1, y1], [top, top], { tall: false })
  face(f, 21, 0x2c2119, [x0, z1 - 0.12], [x1 - 0.12, z1 - 0.12], [y1, y1], [top, top], { tall: false })
  books([x1 - 0.1, z1 - 0.16], [x1 - 0.1, z0 + 0.06], y1 + 0.05, top - 0.12, 1)
  books([x0 + 0.05, z1 - 0.1], [x1 - 0.16, z1 - 0.1], y1 + 0.05, top - 0.12, 1)
  for (const [x, z] of [[x1, z1], [x1, (z0 + z1) / 2], [x1, z0 + 0.03], [x0 + 0.05, z1], [(x0 + x1) / 2, z1]]) f.box(0xc3c3bd, x, (y1 + top) / 2, z, 0.05, top - y1, 0.05, 0, false)
  for (const y of [y1, top]) {
    f.box(0xc3c3bd, x1, y, (z0 + z1) / 2, 0.07, 0.07, z1 - z0, 0, false)
    f.box(0xc3c3bd, (x0 + x1) / 2, y, z1, x1 - x0, 0.07, 0.07, 0, false)
  }
  lay(f, sheet, 0x9a9b98, [[x0, top + 0.05, z1 + 0.15], [x1 + 0.15, top + 0.05, z1 + 0.15], [x1 + 0.15, top + 0.22, z0], [x0, top + 0.22, z0]])

  const map = writing()
  kit.done('Yeritasardakan', map, { map: room(), x: 1.8, z: -3.1, w: 12.9, h: 3.5 }, { x: -0.2, z: 1.9, w: 8.4, d: 3.5, tone: 0xcfe2d2 })
  // The letters lie flat on two pieces of the band.
  const pos = [], uv = [], index = [], [W, H] = page.sheet
  for (const [q, piece, from, scale, y] of [[page.small, 1, 0.2, 200, 3.55], [page.name, 2, 0.08, 230, 3.16]]) {
    const a = band.line[piece], b = band.line[piece + 1], l = hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], k = pos.length / 3
    for (const [u, v] of [[0, 1], [1, 1], [1, 0], [0, 0]]) {
      const t = from + (u * q.w) / scale
      pos.push(a[0] + d[0] * t - d[1] * 0.025, y - (v * q.h) / scale, a[1] + d[1] * t + d[0] * 0.025)
      uv.push((q.x + u * q.w) / W, 1 - (q.y + v * q.h) / H)
    }
    index.push(k, k + 1, k + 2, k, k + 2, k + 3)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(index)
  g.computeVertexNormals()
  const o = mesh(g, std(0xffffff, { map, transparent: true, roughness: 0.6, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }), 0, 0, 0, false)
  o.name = 'ԵՐԻՏԱՍԱՐԴԱԿԱՆ'
}

function snow() {
  const { quad, chance, done } = snowSheet(29), up = 0.035
  // the upper edge of the ring, a thin cap along the crown, and what holds between the pleats
  const n = 26
  for (let i = 1; i < n - 1; i++) {
    const a = (i * PI) / n, b = ((i + 1) * PI) / n, thickness = (t) => 0.92 * min(1, max(0, (sin(t) - 0.25) * 2.2))
    const p = (r, d, t, k) => [...onRing(r * cos(t), r * sin(t), d), k * thickness(t)]
    quad(p(rim + 0.14, 0.26, a, 0.9), p(rim + 0.14, 0.26, b, 0.9), p(rim + 0.05, -0.08, b, 1), p(rim + 0.05, -0.08, a, 1))
  }
  const m = 34, from = 0.3 * PI
  for (let i = 0; i < m; i++) {
    const a = from + ((PI - 2 * from) * i) / m, b = a + (PI - 2 * from) / m, crown = (t) => max(0, sin(t) - sin(from)) / (1 - sin(from))
    let last = [0, 0]
    for (let k = 0; k < 6; k++) {
      const s0 = -5.2 + k * 0.62, s1 = s0 + 0.62, luck = [0.2 + 0.5 * chance() * min(1, k / 2), 0.2 + 0.5 * chance() * min(1, k / 2)]
      const v = (t, l) => min(0.7, crown(t) * l), r = tube.r + 0.02
      quad([...onTube(a, r, s0), v(a, last[0])], [...onTube(b, r, s0), v(b, last[1])], [...onTube(b, r, s1), v(b, luck[1])], [...onTube(a, r, s1), v(a, luck[0])])
      last = luck
    }
    const g = (t, s, l) => [...onTube(t, tube.r + 0.1, s), l]
    if (i % 2) quad(g(a, pleatFrom(a), 0.7), g(b, pleatFrom(b), 0.7), g(b, endOf(b, tube.r) - 0.3, 0.62), g(a, endOf(a, tube.r) - 0.3, 0.62))
  }
  const strip = (a, b, half, y, Y, k) => {
    const w = hypot(b[0] - a[0], b[1] - a[1]), nx = (-(b[1] - a[1]) / w) * half, nz = ((b[0] - a[0]) / w) * half
    quad([a[0] - nx, y, a[1] - nz, k], [a[0] + nx, y, a[1] + nz, k], [b[0] + nx, Y, b[1] + nz, k], [b[0] - nx, Y, b[1] - nz, k])
  }
  for (const fin of fins) for (let k = 1; k < fin.length; k++) {
    const [p, q] = [fin[k - 1], fin[k]], steep = p[2] - q[2] > 4
    strip(p, q, thick / 2 + 0.02, p[2] + up, q[2] + up, steep ? 0.6 : 0.95)
  }
  // roofs
  const r = [[-15.2, -4.3], [-11.4, 0], [-8.7, -1.9], [-6.1, 2.4], [-3.4, 0.4], [3.4, 0.5], [5.6, 2.4], [9.1, -0.7], [11.6, 0.5], [15.9, -4], [13.2, eaves.back], [-11.4, eaves.back]]
  const shape = r.map(([x, z]) => new T.Vector2(x, z)), { back, top, high, z: edge } = eaves
  for (const t of T.ShapeUtils.triangulateShape(shape, [])) quad(...t.map((i) => [r[i][0], top + 0.05, r[i][1], 0.95]))
  for (const [l, e] of [[-10.9, tubeX(-18) - 3], [tubeX(-18) + 3, 13]]) quad([l, high + 0.05, edge - 0.04, 0.9], [e, high + 0.05, edge - 0.04, 0.9], [e, top + 0.06, back, 0.95], [l, top + 0.06, back, 0.95])
  // caps of the front
  for (const list of [walls.left, walls.right, band.line.map((p) => [...p, band.high])]) for (let i = 1; i < list.length; i++) {
    const [a, b] = [list[i - 1], list[i]], w = hypot(b[0] - a[0], b[1] - a[1]), nx = ((b[1] - a[1]) / w) * 0.2, nz = (-(b[0] - a[0]) / w) * 0.2
    strip([a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], 0.23, a[2] + up, b[2] + up, 0.95)
  }
  // the planter with its wall
  const soft = inset(planter, -0.3), mid = inset(planter, -0.16)
  for (const q of T.ShapeUtils.triangulateShape(soft.map(([x, z]) => new T.Vector2(x, z)), [])) quad(...q.map((i) => [soft[i][0], soil(soft[i][0]) + 0.03, soft[i][1], 0.9]))
  mid.forEach((a, i) => { const b = mid[(i + 1) % mid.length]; strip(a, b, 0.18, brim(a[0]) + up, brim(b[0]) + up, 0.95) })
  // steps, trodden in the middle; nothing falls below the band
  for (const [i, q] of flights.entries()) {
    const rise = (q.y0 - low) / q.count, h = q.half
    for (let k = 0; k < q.count; k++) {
      const y = q.y0 - (k + 1) * rise + 0.02, u = k * q.tread
      for (const s of [-1, 1]) {
        // The side of the wide stair that lies under the band keeps clear.
        const w = (0.3 + 0.5 * chance()), roofed = i === 0 && s > 0 ? 0.15 : 1, at = (d, v, a) => { const [x, z] = onFlight(q, d, s * v); return [x, y, z, a * roofed] }
        quad(at(u, h, 0.9), at(u + q.tread, h, 0.95), at(u + q.tread, h - w, 0.5), at(u, h - w, 0.3))
        quad(at(u, h - w, 0.3), at(u + q.tread, h - w, 0.5), at(u + q.tread, 0.1, 0.12), at(u, 0.1, 0.02))
      }
    }
  }
  // the ramps
  for (const [l, m, r] of [[-9.3, -7, -5.4], [-4.9, -3.6, -2.6], [4.7, 5.8, 6.9], [8, 9.8, 11.6]]) for (let k = 0; k < 2; k++) {
    const a = ramp.z0 + k * 1.75, b = a + 1.75
    for (const [x0, x1] of [[l, m], [m, r]]) quad(...[[x0, a], [x1, a], [x1, b], [x0, b]].map(([x, z]) => [x, rampY(x, z) + 0.05, z, 0.4 + 0.4 * chance()]))
  }
  return done('snow on Yeritasardakan')
}

export function gateYouth(build) {
  let cold
  const group = build(youth, 'Երիտասարդական · Մետրո', () => {
    const b = new Stone(masonry(1), false, 0, (x, z) => ({ x, z })), f = b.frame(0, 0)
    pleats(f)
    skin(f)
    eye(f)
    backs(f)
    front(f)
    forecourt(f)
    garden(f)
    doors(f)
    b.finish('Yeritasardakan stone')
    lens()
    metroSign(-0.9, 6.35, PI / 2 + 0.2, { y: soil(-0.9), one: true })
    cold = snow()
  }, base)
  return (p) => {
    group.visible = hypot(p.x - youth.origin.x, p.z - youth.origin.z) < 900
    if (cold) cold.visible = !!winter.value
  }
}
