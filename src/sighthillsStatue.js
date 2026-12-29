// Mother Armenia, 22 metres of beaten copper. Proportions read in photographs:
// one hand grips the hilt from above, the other carries the blade from below,
// and a round shield with six rays leans at her feet. Metres above the plinth,
// x to the right of the visitor, z towards him.
import { carve, egg, limb, finish, netSteps, shadeSteps, slab, soft, trunk } from './sighthillsNet.js'

const { PI, abs, cos, hypot, max, min, sin } = Math
export const height = 22
const mid = 0.15 // the head stands a hand to the right of the middle

// The head: strong jaw, hair combed back under a band, a knot low on the neck.
function head(x, y, z) {
  const s = abs(x - mid)
  let d = egg(x, y, z, mid, 20.9, 0.1, 0.94, 1.02, 1.2)
  d = soft(d, egg(x, y, z, mid, 20.36, 0.5, 0.72, 0.86, 0.88), 0.25)
  d = soft(d, egg(s, y, z, 0.36, 20.32, 0.72, 0.3, 0.28, 0.4), 0.25)
  d = soft(d, egg(s, y, z, 0.3, 19.86, 0.62, 0.26, 0.24, 0.42), 0.25)
  d = soft(d, egg(x, y, z, mid, 19.66, 0.98, 0.3, 0.22, 0.33), 0.2)
  // Deep eyes under a straight brow, a straight nose, a small closed mouth.
  d = carve(d, egg(s, y, z, 0.38, 20.7, 1.5, 0.33, 0.17, 0.36), 0.12)
  d = soft(d, limb(s, y, z, [0.12, 20.93, 1.31], [0.68, 20.93, 0.98], 0.1, 0.06), 0.1)
  d = soft(d, egg(s, y, z, 0.37, 20.67, 1.1, 0.23, 0.1, 0.13), 0.03)
  d = soft(d, limb(x, y, z, [mid, 20.88, 1.3], [mid, 20.24, 1.56], 0.1, 0.135), 0.08)
  d = soft(d, egg(s, y, z, 0.12, 20.19, 1.42, 0.1, 0.09, 0.13), 0.06)
  d = soft(d, egg(x, y, z, mid, 20.0, 1.25, 0.27, 0.1, 0.17), 0.05)
  d = soft(d, egg(x, y, z, mid, 19.81, 1.23, 0.21, 0.1, 0.17), 0.05)
  // The hair is combed back in waves.
  const comb = 0.032 * sin(Math.atan2(y - 20.35, x - mid) * 15 + z * 1.6)
  let hair = egg(x, y, z, mid, 20.93, -0.06, 1.07, 1.07, 1.34) + comb
  hair = soft(hair, egg(x, y, z, mid, 20.3, -0.35, 1.02, 0.95, 0.92) + comb, 0.2)
  hair = carve(hair, egg(x, y, z, mid, 20.15, 1.45, 0.92, 1.12, 1.28), 0.06)
  d = soft(d, hair, 0.05)
  // The band and its stone.
  const crown = egg(x, y, z, mid, 20.93, -0.06, 1.13, 1.14, 1.42)
  d = soft(d, -soft(-crown, 0.12 - abs(y - 21.3 + (z - 1) * 0.04), 0.1), 0.05)
  d = soft(d, egg(x, y, z, mid, 21.36, 1.26, 0.14, 0.15, 0.13), 0.04)
  const knot = egg(x, y, z, 1.12, 19.5, -0.45, 0.4, 0.38, 0.5) + 0.03 * sin(z * 13 + y * 8)
  return soft(d, knot, 0.08)
}

const bump = (t) => Math.exp(-t * t)
const body = trunk([
  [12.32, -2.0, 2.2, 0, 1.5],
  [12.9, -1.9, 2.08, 0, 1.4],
  [14.2, -1.76, 1.86, 0.02, 1.16],
  [15.6, -1.82, 2.02, 0.02, 1.3],
  [16.6, -1.95, 2.25, 0, 1.42],
  [17.7, -2.1, 2.3, -0.12, 1.2],
  [18.25, -1.35, 1.5, -0.25, 0.8],
])
const waist = trunk([
  [13.98, -1.9, 2.0, 0.02, 1.32],
  [14.66, -1.88, 1.98, 0.02, 1.34],
])
export const wrist = { x: -5.28, z: 2.05 }
export const blade = { y: 13.45, z: 2.2, half: 0.5, guard: -4.2, tip: 7.3 }

function figure(x, y, z) {
  const neck = limb(x, y, z, [mid, 19.8, -0.05], [0.1, 18.1, -0.3], 0.68, 0.8)
  if (y > 19.6) return soft(neck, head(x, y, z), 0.12)
  let d = soft(body(x, y, z), neck, 0.35)
  if (y > 18.8) d = soft(d, head(x, y, z), 0.12)
  // Chest under cloth, and the folds that gather below it.
  if (z > 0 && y > 14 && y < 18.6) {
    d = soft(d, egg(x, y, z, -0.78, 16.45, 0.86, 0.88, 0.85, 0.82), 0.4)
    d = soft(d, egg(x, y, z, 1.1, 16.4, 0.86, 0.88, 0.85, 0.82), 0.4)
    const u = x - mid
    d += 0.06 * bump((y - 17.3) / 0.7) * (bump((u + 0.52) / 0.16) + bump((u - 0.8) / 0.16))
    if (y < 16.6) d -= 0.11 * bump((y - 15.75 + 0.5 * u * u) / 0.19)
  }
  // The belt with its rosette.
  d = min(d, waist(x, y, z))
  if (y < 15 && z > 0.8) {
    d = min(d, egg(x, y, z, 0.28, 14.36, 1.36, 0.3, 0.3, 0.16))
  }
  // Her right arm goes out to the side and straight down on the hilt.
  if (x < -0.6) {
    d = soft(d, limb(x, y, z, [-2.2, 17.35, -0.28], [-5.02, 17.12, 0.1], 0.76, 0.66), 0.3)
    d = soft(d, limb(x, y, z, [-5.02, 17.05, 0.1], [-5.26, 14.5, 1.9], 0.7, 0.55), 0.2)
    d = soft(d, slab(x, y, z, wrist.x, 13.75, wrist.z, 0.62, 0.55, 0.5, 0.24), 0.18)
    if (y < 14.6)
      for (let i = 0; i < 4; i++) {
        const u = -5.75 + i * 0.31
        d = min(d, limb(x, y, z, [u, 13.85, 2.46], [u, 13.05, 2.44], 0.165, 0.15))
      }
    // The cloth thrown over the shoulder hangs in flat pleats.
    if (y > 15.8 && x > -3.8) {
      const fold = 0.09 * sin((x + z * 0.12) * 9)
      d = min(d, slab(x, y, z, -2.35, 17.35, -0.25, 0.78, 1.02, 0.98, 0.35) + fold)
    }
  }
  // Her left arm carries the blade on the open hand.
  if (x > 1.2) {
    d = soft(d, limb(x, y, z, [2.62, 17.1, -0.25], [3.24, 14.5, 0], 0.78, 0.62), 0.16)
    d = soft(d, limb(x, y, z, [3.24, 14.35, 0], [3.35, 13.05, 1.75], 0.62, 0.42), 0.2)
    d = soft(d, slab(x, y, z, 3.33, 12.78, 2.1, 0.62, 0.2, 0.6, 0.16), 0.12)
    if (y < 14)
      for (let i = 0; i < 4; i++) {
        const u = 2.86 + i * 0.32
        d = min(d, limb(x, y, z, [u, 12.62, 2.58], [u, 13.2 - i * 0.03, 2.55], 0.17, 0.15))
      }
  }
  return d
}

// The skirt is nearly a column: one smooth panel, then deep pleats.
const skirt = [
  [1.35, -1.9, 2.04, 1.52],
  [2.2, -1.86, 2.0, 1.48],
  [6, -1.92, 2.05, 1.5],
  [9.5, -2.0, 2.16, 1.55],
  [11.5, -2.04, 2.2, 1.55],
  [12.5, -1.8, 1.96, 1.34],
]
const pleat = (u, y) => {
  // u: angle from the front, to the right. Smooth on the left thigh, soft folds on the right.
  const run = (y - 1.4) / 11
  if (u < -0.62 && u > -1.5) return 0.012 * sin(u * 9 + 1)
  if (u >= -0.62 && u < 0.5) return 0.105 * sin((u + 0.62) * 25 + run * 0.7)
  if (u >= 0.5 && u < 1.6) return 0.045 * sin(u * 17 - run * 1.4)
  return 0.07 * sin(u * 14)
}
function column(out, tones, around, rows) {
  const { pos, normal, open, index } = out
  const start = pos.length / 3
  const at = (y) => {
    let i = 1
    while (i < skirt.length - 1 && y > skirt[i][0]) i++
    const a = skirt[i - 1],
      b = skirt[i],
      t = (y - a[0]) / (b[0] - a[0])
    return a.map((q, k) => q + (b[k] - q) * t)
  }
  const point = (u, y) => {
    const [, l, r, d] = at(y),
      c = cos(u),
      s = sin(u),
      p = 1 / (c ** 4 + s ** 4 + c * c * s * s) ** 0.25,
      k = pleat(u, y)
    return [(l + r) / 2 + s * p * ((r - l) / 2 + k), y, c * p * (d + k)]
  }
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= around; i++) {
      const u = -PI + (i / around) * 2 * PI,
        y = 1.35 + (11.15 * j) / rows
      const p = point(u, y),
        a = point(u + 0.02, y),
        b = point(u, y - 0.05),
        q = [a[0] - p[0], a[1] - p[1], a[2] - p[2]],
        w = [p[0] - b[0], 0.05, p[2] - b[2]]
      const n = [q[1] * w[2] - q[2] * w[1], q[2] * w[0] - q[0] * w[2], q[0] * w[1] - q[1] * w[0]],
        l = hypot(...n) || 1
      pos.push(...p)
      normal.push(n[0] / l, n[1] / l, n[2] / l)
      open.push((0.72 + pleat(u, y) * 3) * min(1, (12.5 - y) * 0.7 + 0.3))
      if (i && j) {
        const k = start + j * (around + 1) + i,
          m = k - around - 1
        index.push(m - 1, m, k, m - 1, k, k - 1)
      }
    }
}
// Flat faces with their own corners: the sword, the shield, the end of the sash.
function flat(out, points, dim = 0.8) {
  const { pos, normal, open, index } = out,
    n = pos.length / 3
  const [a, b, c] = points,
    u = b.map((q, i) => q - a[i]),
    v = c.map((q, i) => q - a[i]),
    w = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]],
    l = hypot(...w) || 1
  for (const p of points) {
    pos.push(...p)
    normal.push(w[0] / l, w[1] / l, w[2] / l)
    open.push(dim)
  }
  for (let i = 2; i < points.length; i++) index.push(n, n + i - 1, n + i)
}
function brick(out, x, y, z, w, h, d, dim) {
  const p = (i, j, k) => [x + (i * w) / 2, y + (j * h) / 2, z + (k * d) / 2]
  flat(out, [p(-1, -1, 1), p(1, -1, 1), p(1, 1, 1), p(-1, 1, 1)], dim)
  flat(out, [p(1, -1, -1), p(-1, -1, -1), p(-1, 1, -1), p(1, 1, -1)], dim)
  flat(out, [p(1, -1, 1), p(1, -1, -1), p(1, 1, -1), p(1, 1, 1)], dim)
  flat(out, [p(-1, -1, -1), p(-1, -1, 1), p(-1, 1, 1), p(-1, 1, -1)], dim)
  flat(out, [p(-1, 1, 1), p(1, 1, 1), p(1, 1, -1), p(-1, 1, -1)], dim)
  flat(out, [p(-1, -1, -1), p(1, -1, -1), p(1, -1, 1), p(-1, -1, 1)], dim)
}
function sword(out) {
  const { y, z, half, guard, tip } = blade
  // Raised edges and a hollow between them, on both sides.
  const cut = [[-half, 0], [-half * 0.72, 0.17], [-half * 0.5, 0.1], [half * 0.5, 0.1], [half * 0.72, 0.17], [half, 0]]
  const neck = tip - 0.62
  for (const s of [1, -1])
    for (let i = 1; i < cut.length; i++) {
      const [a, p] = cut[i - 1],
        [b, q] = cut[i]
      const f = [[guard, y + a, z + s * p], [neck, y + a, z + s * p], [neck, y + b, z + s * q], [guard, y + b, z + s * q]]
      flat(out, s > 0 ? f : f.reverse(), i === 3 ? 0.62 : 0.9)
      const g = [[neck, y + a, z + s * p], [tip, y, z], [neck, y + b, z + s * q]]
      flat(out, s > 0 ? g : g.reverse(), 0.8)
    }
  // Eternity knots at both ends of the hollow, as raised plates.
  for (const x of [-3.2, -2.55, 5.5, 6.1]) brick(out, x, y, z + 0.13, 0.42, 0.42, 0.06, 0.95)
  brick(out, guard, y, z, 0.34, 2.3, 0.5, 0.85)
  for (const s of [-1, 1]) brick(out, guard, y + s * 1.22, z, 0.46, 0.22, 0.6, 0.9)
  brick(out, -5.3, y, z, 1.9, 0.42, 0.42, 0.6)
  const p = [-6.24, y, z]
  for (let i = 0; i < 6; i++) {
    const a = (i * PI) / 3,
      b = ((i + 1) * PI) / 3,
      q = [p[0], y + 0.36 * cos(a), z + 0.36 * sin(a)],
      r = [p[0], y + 0.36 * cos(b), z + 0.36 * sin(b)]
    flat(out, [[-6.62, y, z], r, q], 0.85)
    flat(out, [[-5.95, y, z], q, r], 0.7)
  }
}
function pleats(out, x, w, end, lean, z) {
  // From the back over the shoulder and down the front, as a folded strip.
  const way = [[17.2, -1.25], [18.2, -0.95], [18.42 + lean * 0.4, -0.2], [18.1 + lean * 0.4, 0.55], [17.6, z], [end, z + 0.08]]
  const t = 0.13
  const at = ([y, q], side, up) => [x + (side * w) / 2 + (y - end) * lean * 0.6, y + (q < z - 0.2 ? up * t : 0), q + (q < z - 0.2 ? 0 : up * t)]
  for (let i = 1; i < way.length; i++) {
    const a = way[i - 1],
      b = way[i],
      dim = 0.95 - 0.05 * i
    flat(out, [at(b, -1, 1), at(b, 1, 1), at(a, 1, 1), at(a, -1, 1)], dim)
    flat(out, [at(b, 1, 1), at(b, 1, -1), at(a, 1, -1), at(a, 1, 1)], 0.5)
    flat(out, [at(b, -1, -1), at(b, -1, 1), at(a, -1, 1), at(a, -1, -1)], 0.5)
  }
}
export const shield = { x: -0.17, y: 0.78, r: 2.2, z: 4.2, lean: 0.13 }
function buckler(out, around) {
  const { x, y, r, z, lean } = shield,
    c = cos(lean),
    s = sin(lean)
  const at = (a, q, h) => {
    const u = q * sin(a),
      v = q * cos(a)
    return [x + u, y + v * c + h * s, z - v * s + h * c]
  }
  // A low dome with a rolled rim.
  const rim = [[r, 0], [r, 0.2], [r - 0.12, 0.3], [r - 0.3, 0.22], [r * 0.62, 0.42], [0.2, 0.5]]
  const { pos, normal, open, index } = out
  for (let j = 1; j < rim.length; j++) {
    const [q0, h0] = rim[j - 1],
      [q1, h1] = rim[j],
      l = hypot(q0 - q1, h1 - h0),
      n = [(h1 - h0) / l, (q0 - q1) / l],
      start = pos.length / 3
    for (let i = 0; i <= around; i++) {
      const a = (i / around) * 2 * PI
      for (const [q, h] of [rim[j - 1], rim[j]]) {
        pos.push(...at(a, q, h))
        const o = at(a, 0, 0),
          e = at(a, n[0], n[1])
        normal.push(e[0] - o[0], e[1] - o[1], e[2] - o[2])
        open.push(j === 4 ? 0.65 : 0.85)
      }
      if (i) {
        const k = start + i * 2
        index.push(k - 2, k - 1, k, k - 1, k + 1, k)
      }
    }
  }
  // Six rays with a ridge, as narrow leaves.
  for (let i = 0; i < 6; i++) {
    const a = (i * PI) / 3 + 0.12,
      foot = at(a, 0.16, 0.52),
      top = at(a, 1.42, 0.42)
    const l = at(a - 0.27, 0.82, 0.42),
      q = at(a + 0.27, 0.82, 0.42),
      ridge = at(a, 0.78, 0.68)
    flat(out, [foot, ridge, l], 0.95)
    flat(out, [foot, q, ridge], 0.7)
    flat(out, [l, ridge, top], 0.95)
    flat(out, [ridge, q, top], 0.7)
  }
  for (let i = 0; i < 7; i++) {
    const a = (i * PI) / 3 + 0.64,
      q = i < 6 ? 1.78 : 0,
      h = i < 6 ? 0.28 : 0.5,
      w = i < 6 ? 0.1 : 0.17
    const o = at(a, q, h + w)
    for (let k = 0; k < 5; k++) {
      const p = at(a, q, h),
        ring = (n) => {
          const t = (n * 2 * PI) / 5
          return [p[0] + w * sin(t), p[1] + w * cos(t), p[2]]
        }
      flat(out, [o, ring(k + 1), ring(k)], 0.95)
    }
  }
}

// The whole figure: positions, normals and how open each corner is to the sky.
// fine 1 is for visitors at her feet, 0.5 for the slope, 0 for the view across the
// city. A wider net at her feet would cost her the mouth and the fingers.
const nets = { 1: [0.21, 0.105, 108, 10, 40], 0.5: [0.3, 0.15, 72, 5, 28], 0: [0.34, 0, 40, 4, 18] }
export function motherArmenia(fine = 1) {
  return finish(statueSteps(fine))
}
export function* statueSteps(fine = 1) {
  const [body, head, around, up, rim] = nets[fine]
  const out = { pos: [], normal: [], open: [], index: [] }
  function* add(from, to, step, f = figure) {
    const n = yield* netSteps(f, from, to, step),
      { normal, open } = yield* shadeSteps(f, n.pos),
      start = out.pos.length / 3
    for (const p of n.pos) out.pos.push(p)
    for (const p of normal) out.normal.push(p)
    for (const p of open) out.open.push(p)
    for (const i of n.index) out.index.push(start + i)
  }
  if (fine) {
    yield* add([-6.4, 11.95, -2.2], [4.4, 19.25, 3.2], body)
    // The head begins inside the neck, so its seam is out of sight.
    yield* add([-1.1, 19.05, -1.7], [1.75, 22.2, 1.9], head)
  } else yield* add([-6.6, 11.8, -2.4], [4.6, 22.3, 3.4], body)
  column(out, null, around, up)
  sword(out)
  buckler(out, rim)
  // The cloth ends in stiff pleats that come over the shoulder from behind.
  for (const [x, w, end, lean, z] of [[-2.96, 0.3, 16.62, 0.02, 0.86], [-2.6, 0.3, 16.5, 0.05, 0.94], [-2.2, 0.34, 16.68, 0.1, 1.02], [-1.74, 0.42, 17.08, 0.42, 1.12], [-1.2, 0.4, 17.14, 0.52, 1.06]])
    pleats(out, x, w, end, lean, z)
  // The end of the sash behind her left hip.
  for (let i = 0; i < 3; i++) brick(out, 2.22 + i * 0.13, 10.95 - i * 0.12, 0.55 - i * 0.34, 0.34, 2.5 - i * 0.3, 0.42, 0.6 + i * 0.12)
  return out
}

// The distant silhouette is already in view. Prepare the two closer
// meshes before their original LOD distances of 230 m and 72 m. Skip
// intermediate work on a detour and finish immediately on a direct visit.
export function refineStatue(attach, now = () => performance.now()) {
  let next = 0, work
  const levels = [[0.5, 670, 246], [1, 365, 88]]
  return (distance) => {
    if (next === levels.length) return
    const [, approach] = levels[next]
    if (distance > approach) {
      work = undefined
      return
    }
    const deadline = now() + 1.4
    do {
      work ??= statueSteps(levels[next][0])
      const part = work.next()
      if (part.done) {
        attach(levels[next][0], part.value)
        work = undefined
        next++
        if (next === levels.length || distance > levels[next][2]) return
      }
    } while (distance <= levels[next][2] || now() < deadline)
  }
}

// A distant place is first drawn when it crosses the view limit. Use
// the last 240 m before that crossing to prepare its silhouette. A turn
// away releases the partial arrays. An immediate visit can finish in place.
export function prepareSilhouette(now = () => performance.now()) {
  let work, surface
  return {
    approach(remaining) {
      if (remaining > 240) {
        work = surface = undefined
        return
      }
      if (surface || remaining <= 0) return
      work ??= statueSteps(0)
      const deadline = now() + 1.2
      do {
        const part = work.next()
        if (part.done) {
          surface = part.value
          work = undefined
          return
        }
      } while (now() < deadline)
    },
    take() {
      const mesh = surface ?? finish(work ?? statueSteps(0))
      work = surface = undefined
      return mesh
    },
  }
}
