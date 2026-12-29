import { Clay, add, apply, cross, turned, unit } from './sightcentreClay.js'

// Tools of the sculptor for the stone people of the Matenadaran: robes as columns with
// real folds, a second layer of cloth, faces and hands in a finer clay than the cloth.
// Measures are those of a grown person who looks along +z, left hand on the side of +x.
export const both = [1, -1]
const { sin, cos, abs, exp, hypot, min, max, atan2, sign } = Math
export const clamp = (t, a = 0, b = 1) => min(b, max(a, t))
export const ease = (a, b, t) => { const q = clamp((t - a) / (b - a)); return q * q * (3 - 2 * q) }
export const bell = (d, w) => exp(-(d * d) / (w * w))

// Clay whose folds are pressed into the finished skin instead of the lump: the skin is
// first rubbed smooth, so a fold stays clean where a grid would leave steps.
export class Cloth extends Clay {
  constructor(...a) {
    super(...a)
    this.pleats = []
    this.ground = -9
  }
  folds(lo, hi, f) {
    this.pleats.push([lo, hi, f])
    return this
  }
  floor(y) {
    this.ground = y
    return super.floor(y)
  }
  skin(hollow, rounds = 2) {
    const skin = super.skin(hollow), p = skin.position, n = p.length / 3
    rub(skin, rounds)
    if (!this.pleats.length) return ridges(skin)
    if (this.crisp) return this.chisel(skin)
    const way = skin.normal.slice()
    for (let i = 0; i < n * 3; i += 3) {
      const [x, y, z] = [p[i], p[i + 1], p[i + 2]]
      let d = 0
      for (const [lo, hi, f] of this.pleats) if (x > lo[0] && y > lo[1] && z > lo[2] && x < hi[0] && y < hi[1] && z < hi[2]) d += f(x, y, z, way[i], way[i + 1], way[i + 2])
      if (!d) continue
      for (let j = 0; j < 3; j++) p[i + j] += way[i + j] * d
      if (p[i + 1] < this.ground) p[i + 1] = this.ground
      skin.light[i / 3] *= clamp(1 + d * 14, 0.62, 1.08)
    }
    return ridges(rub(skin, 2))
  }
  // Stone with sharp hems: where the cloth has an edge the net gets finer first ("crisp"
  // times halved), then the folds are cut and stay as they are.
  chisel(skin) {
    const cut = (x, y, z, i, way) => {
      let d = 0
      for (const [lo, hi, f] of this.pleats) if (x > lo[0] && y > lo[1] && z > lo[2] && x < hi[0] && y < hi[1] && z < hi[2]) d += f(x, y, z, way[i], way[i + 1], way[i + 2])
      return d
    }
    ridges(skin)
    const deep = []
    for (let i = 0; i < skin.position.length; i += 3) deep.push(cut(skin.position[i], skin.position[i + 1], skin.position[i + 2], i, skin.normal))
    for (let turn = 0; turn < this.crisp; turn++) halve(skin, deep, cut, 0.0011 * (1 + turn), 0.0042)
    const { position: p, normal } = skin
    for (let i = 0; i < p.length; i += 3) {
      const d = deep[i / 3]
      if (!d) continue
      for (let j = 0; j < 3; j++) p[i + j] += normal[i + j] * d
      if (p[i + 1] < this.ground) p[i + 1] = this.ground
      skin.light[i / 3] *= clamp(1 + d * 9, 0.72, 1.06)
    }
    return rub(skin, 0)
  }
}
// Halves the sides of the net on which the cut is bent or steep. New corners lie on the
// round of the old skin, not on the straight line.
function halve(skin, deep, cut, bend, steep) {
  const { position: p, normal: n, light, index } = skin, made = new Map(), out = []
  const middle = (a, b) => {
    const key = a < b ? a * 1048576 + b : b * 1048576 + a
    if (made.has(key)) return made.get(key)
    const m = [0, 1, 2].map((j) => (p[a * 3 + j] + p[b * 3 + j]) / 2)
    let way = [0, 1, 2].map((j) => n[a * 3 + j] + n[b * 3 + j])
    way = unit(way)
    let at = -1
    const near = cut(...m, 0, way)
    if (abs(near - (deep[a] + deep[b]) / 2) > bend || abs(deep[a] - deep[b]) > steep) {
      at = p.length / 3
      const off = (c) => (m[0] - p[c * 3]) * n[c * 3] + (m[1] - p[c * 3 + 1]) * n[c * 3 + 1] + (m[2] - p[c * 3 + 2]) * n[c * 3 + 2]
      const [u, v] = [off(a), off(b)]
      p.push(...m.map((q, j) => q - 0.375 * (u * n[a * 3 + j] + v * n[b * 3 + j])))
      n.push(...way)
      light.push((light[a] + light[b]) / 2)
      deep.push(near)
    }
    made.set(key, at)
    return at
  }
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = [index[i], index[i + 1], index[i + 2]], x = middle(a, b), y = middle(b, c), z = middle(c, a)
    const many = (x >= 0) + (y >= 0) + (z >= 0)
    if (!many) out.push(a, b, c)
    else if (many === 3) out.push(a, x, z, x, b, y, z, y, c, x, y, z)
    else {
      // Turn the triangle until its first side is a halved one and the last is whole.
      let [A, B, C, X, Y] = x >= 0 && (y >= 0 || many === 1) ? [a, b, c, x, y] : y >= 0 && (z >= 0 || many === 1) ? [b, c, a, y, z] : [c, a, b, z, x]
      if (many === 1) out.push(A, X, C, X, B, C)
      else out.push(X, B, Y, A, X, Y, A, Y, C)
    }
  }
  skin.index = out
}
// Every four corners of the net are two triangles. Their common side has to lie along a
// fold, not across it, or the ridge turns into teeth: it goes where both ends look the
// same way.
function ridges(skin) {
  const { index: t, normal: n } = skin
  const like = (a, b) => n[a * 3] * n[b * 3] + n[a * 3 + 1] * n[b * 3 + 1] + n[a * 3 + 2] * n[b * 3 + 2]
  for (let i = 0; i + 5 < t.length; i += 6) {
    const front = t[i + 2] === t[i + 4], a = t[i], c = front ? t[i + 2] : t[i + 1], b = front ? t[i + 1] : t[i + 2], e = front ? t[i + 5] : t[i + 4]
    if (a !== t[i + 3] || like(b, e) <= like(a, c) + 0.002) continue
    if (front) t.splice(i, 6, a, b, e, b, c, e)
    else t.splice(i, 6, a, e, b, b, e, c)
  }
  return rub(skin, 0)
}
// Rubs a skin smooth without making it smaller and finds its normals anew.
export function rub(skin, rounds) {
  const { position: p, index } = skin, n = p.length / 3
  const sum = new Float32Array(n * 3), many = new Float32Array(n)
  for (let turn = 0; turn < rounds * 2; turn++) {
    sum.fill(0)
    many.fill(0)
    for (let i = 0; i < index.length; i += 3)
      for (let e = 0; e < 3; e++) {
        const a = index[i + e], b = index[i + ((e + 1) % 3)]
        for (let j = 0; j < 3; j++) sum[a * 3 + j] += p[b * 3 + j]
        many[a]++
      }
    const pull = turn % 2 ? -0.53 : 0.5
    for (let i = 0; i < n; i++) if (many[i]) for (let j = 0; j < 3; j++) p[i * 3 + j] += (sum[i * 3 + j] / many[i] - p[i * 3 + j]) * pull
  }
  const m = new Float32Array(n * 3)
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = [index[i] * 3, index[i + 1] * 3, index[i + 2] * 3]
    const q = cross([p[b] - p[a], p[b + 1] - p[a + 1], p[b + 2] - p[a + 2]], [p[c] - p[a], p[c + 1] - p[a + 1], p[c + 2] - p[a + 2]])
    for (const at of [a, b, c]) for (let j = 0; j < 3; j++) m[at + j] += q[j]
  }
  for (let i = 0; i < n; i++) {
    const l = hypot(m[i * 3], m[i * 3 + 1], m[i * 3 + 2])
    if (l > 0) for (let j = 0; j < 3; j++) skin.normal[i * 3 + j] = m[i * 3 + j] / l
  }
  return skin
}

// ------------------------------------------------------------------ tools for cloth

// A robe is a pile of ovals: [height, middle x, middle z, half width, half depth, how
// square]. Between two of them the skin runs smoothly.
export function column(rows) {
  const r = rows.map((q) => [...q, ...[0, 0, 0, 0.1, 0.1, 2].slice(q.length)]).sort((a, b) => a[0] - b[0])
  const at = (y) => {
    if (y <= r[0][0]) return r[0]
    if (y >= r.at(-1)[0]) return r.at(-1)
    let i = 0
    while (y > r[i + 1][0]) i++
    const [a, b, c, d] = [r[max(0, i - 1)], r[i], r[i + 1], r[min(r.length - 1, i + 2)]]
    const h = c[0] - b[0], t = (y - b[0]) / h
    return b.map((v, k) => {
      const m = ((c[k] - a[k]) / (c[0] - a[0] || 1)) * h, n = ((d[k] - b[k]) / (d[0] - b[0] || 1)) * h
      return (2 * t ** 3 - 3 * t * t + 1) * v + (t ** 3 - 2 * t * t + t) * m + (3 * t * t - 2 * t ** 3) * c[k] + (t ** 3 - t * t) * n
    })
  }
  const lo = r[0][0], hi = r.at(-1)[0]
  const f = (x, y, z) => {
    const [, cx, cz, w, d, p] = at(y)
    const a = abs(x - cx) / w, b = abs(z - cz) / d
    const s = (p === 2 ? hypot(a, b) : (a ** p + b ** p) ** (1 / p)) - 1
    return max(s * min(w, d) * 0.92, lo - y, y - hi)
  }
  f.at = at
  f.low = [min(...r.map((q) => q[1] - q[3])), lo, min(...r.map((q) => q[2] - q[4]))]
  f.high = [max(...r.map((q) => q[1] + q[3])), hi, max(...r.map((q) => q[2] + q[4]))]
  return f
}
export const robe = (clay, rows, k = 0.03, more) => {
  const f = column(rows)
  clay.press(f.low, f.high, more ? (x, y, z) => f(x, y, z) - more(x, y, z, f) : f, { k })
  return f
}
// How far a point is from a line of corners, and how far along it lies (0 to 1).
export function along(line, p) {
  let best = 9, t = 0, whole = 0
  const long = line.slice(1).map((q, i) => hypot(...q.map((v, k) => v - line[i][k]))), all = long.reduce((a, b) => a + b, 0)
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i]
    let s = 0
    for (let k = 0; k < a.length; k++) s += (p[k] - a[k]) * (b[k] - a[k])
    s = clamp(s / (long[i - 1] ** 2 || 1))
    let d = 0
    for (let k = 0; k < a.length; k++) d += (p[k] - a[k] - (b[k] - a[k]) * s) ** 2
    d = Math.sqrt(d)
    if (d < best) { best = d; t = (whole + s * long[i - 1]) / all }
    whole += long[i - 1]
  }
  return [best, t]
}
export const bent = (points, n = 5) => {
  // A soft line through a few points.
  const out = []
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, b, c, d] = [points[max(0, i - 1)], points[i], points[i + 1], points[min(points.length - 1, i + 2)]]
    for (let j = 0; j < n; j++) {
      const t = j / n
      out.push(b.map((v, k) => 0.5 * (2 * v + (c[k] - a[k]) * t + (2 * a[k] - 5 * v + 4 * c[k] - d[k]) * t * t + (3 * v - a[k] - 3 * c[k] + d[k]) * t ** 3)))
    }
  }
  return [...out, points.at(-1)]
}
// A fold on the front or on a side: a ridge with a valley beside it, along a line drawn
// on the picture plane "axes" (0 and 1 is the view from the front, 2 and 1 from the side).
export const fold = (clay, lo, hi, line, { axes = [0, 1], high = 0.014, wide = 0.02, deep = high, shift = wide * 1.5, only = () => true, ends = [0.08, 0.08] }) => {
  const soft = bent(line), other = bent(line.map(([a, b]) => [a + shift, b]))
  const [i, j] = axes
  clay.folds(lo, hi, (x, y, z) => {
    if (!only(x, y, z)) return 0
    const p = [x, y, z], q = [p[i], p[j]]
    const [d, t] = along(soft, q), [e] = along(other, q)
    if (d > wide * 4 && e > wide * 4) return 0
    return (high * bell(d, wide) - deep * bell(e, wide * 0.8)) * ease(0, ends[0], t) * ease(0, ends[1], 1 - t)
  })
}

// How deep a point lies inside a closed outline drawn on a picture plane (below 0: outside).
export function within(ring, x, y) {
  let d = 9, inside = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, ay] = ring[j], [bx, by] = ring[i], ex = bx - ax, ey = by - ay
    const t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1))
    d = min(d, hypot(x - ax - ex * t, y - ay - ey * t))
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside
  }
  return inside ? d : -d
}
export const round = (points, n = 4) => bent([...points, points[0]], n).slice(0, -1)
// A second layer of cloth: everything inside the outline stands a little higher, with a
// soft edge and, if asked for, a hem.
export const patch = (clay, lo, hi, ring, { axes = [0, 1], high = 0.014, soft = 0.012, hem = 0, smooth = true, only = () => true }) => {
  const line = smooth ? round(ring) : ring, [i, j] = axes
  const [x0, x1, y0, y1] = [min(...line.map((q) => q[0])), max(...line.map((q) => q[0])), min(...line.map((q) => q[1])), max(...line.map((q) => q[1]))]
  clay.folds(lo, hi, (x, y, z) => {
    const p = [x, y, z], a = p[i], b = p[j], r = soft * 3
    if (a < x0 - r || a > x1 + r || b < y0 - r || b > y1 + r || !only(x, y, z)) return 0
    const d = within(line, a, b)
    return high * ease(-soft, soft, d) + (hem ? hem * bell(d - soft * 1.4, soft) : 0)
  })
}

// ------------------------------------------------------------------ a head

// y 0 is the line of the eyes, z 0 the ears; crown +0.115 and chin -0.115. "o" says who
// it is: a hooked or a broad nose, hollow cheeks, a heavy brow.
export const cranium = [0.0755, 0.085, 0.098]
export function skull(o, cell) {
  const { jaw = 1, cheek = 1, hollow = 0, brow = 1, nose = 1, hook = 0, broad = 1, mouth = 1, lip = 1, chin = 1, face = 1, crown = 1, full = 0.45, bulge = 0.0024, low = -0.2, neck = 0.053, reach = low + 0.02, foot = [0, reach, -0.04], wide = 0.17, high = 0.17 } = o
  const clay = new Cloth([-wide, low, -0.19], [wide, high, 0.2], cell)
  clay.egg([0, 0.03 * crown, -0.01], [cranium[0], cranium[1] * (0.35 + 0.65 * crown), cranium[2]], { k: 0.01 })
  const f = column([
    [0.03, 0, 0.0, 0.07, 0.078, 2.1], [0.0, 0, 0.008, 0.0675, 0.073, 2.15], [-0.03, 0, 0.012, 0.0655 * face, 0.07, 2.2], [-0.058, 0, 0.017, 0.0605 * face * jaw, 0.068, 2.2],
    [-0.084, 0, 0.026, 0.043 * face * jaw, 0.056, 2.2], [-0.102, 0, 0.038, 0.028 * jaw, 0.04, 2.1], [-0.114, 0, 0.045, 0.014, 0.024, 2],
  ])
  clay.press(f.low, f.high, f, { k: 0.02 })
  clay.limb([0, -0.045, -0.032], foot, neck, neck * 1.08, { k: 0.02 })
  for (const s of both) {
    clay.limb([s * 0.053 * jaw * face, -0.052, 0.002], [s * 0.02, -0.1, 0.06], 0.0135, 0.0135, { k: 0.016 })
    clay.egg([s * 0.046 * face, -0.023, 0.05], [0.019 * cheek, 0.0135, 0.02], { k: 0.026, turn: [0, s * 0.55, s * 0.25] })
    if (full) clay.egg([s * 0.04, -0.056, 0.03], [0.0215 + 0.004 * full, 0.034, 0.036], { k: 0.02 })
    if (hollow) clay.egg([s * 0.062 * face, -0.056, 0.056], [0.017, 0.024, 0.022], { k: 0.03 * hollow, cut: true })
  }
  clay.egg([0, -0.1, 0.067 + 0.004 * (chin - 1)], [0.022, 0.0155, 0.019 * chin], { k: 0.012 })
  for (const s of both) {
    // Deep sockets under the brow, eyeballs, two lids.
    clay.egg([s * 0.032, -0.0025, 0.0945], [0.0205, 0.0125, 0.0205], { k: 0.01, cut: true })
    clay.egg([s * 0.031, -0.0025, 0.0615 + bulge], [0.0165, 0.0135, 0.0145], { k: 0.002 })
    clay.chain([[s * 0.009, 0.0165, 0.0835, 0.0088 * brow], [s * 0.031, 0.022, 0.0815, 0.0094 * brow], [s * 0.059, 0.0135, 0.0535, 0.0075 * brow]], { k: 0.01 })
    // Ears.
    clay.egg([s * 0.0765, -0.014, -0.01], [0.0085, 0.032, 0.0195], { k: 0.006, turn: [0.2, s * 0.45, 0] })
    clay.egg([s * 0.0865, -0.01, -0.004], [0.0062, 0.0175, 0.0095], { k: 0.004, cut: true, turn: [0.2, s * 0.45, 0] })
  }
  // The nose grows out of the brow as one wedge: ridge, tip, wings, two shadows below.
  const t = 0.034 * nose
  const n = column([
    [0.02, 0, 0.074, 0.0085 * broad, 0.0145, 1.8], [0.004, 0, 0.074, 0.008 * broad, 0.0165, 1.8], [-0.012, 0, 0.074, 0.0095 * broad, 0.0235 * nose + 0.005 * hook, 1.8],
    [-0.028, 0, 0.074, 0.0125 * broad, t + 0.002 * hook, 1.85], [-0.038, 0, 0.074, 0.0145 * broad, t * 1.04, 2], [-0.0455, 0, 0.074, 0.0125 * broad, t * 0.84, 2], [-0.0505, 0, 0.074, 0.008, t * 0.5, 2],
  ])
  clay.press(n.low, n.high, n, { k: 0.006 })
  for (const s of both) {
    clay.egg([s * 0.0135 * broad, -0.0405, 0.0865], [0.0068, 0.0078, 0.0112], { k: 0.005 })
  }
  // The mouth: a soft swelling, two lips, the line between them.
  clay.egg([0, -0.066, 0.0755], [0.026 * mouth, 0.0135, 0.0135], { k: 0.012 })
  if (lip) {
    clay.egg([0, -0.0618, 0.0868], [0.0205 * mouth, 0.0052 * lip, 0.0072], { k: 0.006 })
    clay.egg([0, -0.0745, 0.0855], [0.0172 * mouth, 0.0056 * lip, 0.0072], { k: 0.006 })
    clay.chain([[-0.0245 * mouth, -0.0695, 0.0835, 0.0024], [0, -0.0675, 0.096, 0.0026], [0.0245 * mouth, -0.0695, 0.0835, 0.0024]], { k: 0.0035, cut: true })
  }
  // Nostrils are only a shadow.
  clay.tint((x, y, z) => (z < 0.076 ? 1 : 1 - 0.5 * exp(-(((abs(x) - 0.0072 * broad) / 0.0055) ** 2) - ((y + 0.0495) / 0.004) ** 2)))
  return clay
}
// The eyes: a ball under two lids, in the finest clay of all; without them a face is a
// skull. "open" is how far the upper lid is lifted, "look" where the eye turns.
function eyes({ bulge = 0.0024, open = 1, lids = 1, look = [0, 0] }, cell) {
  return both.map((s) => {
    const c = [s * 0.0312, -0.0025, 0.0622 + bulge], ball = 0.0142, w = 0.0165
    const clay = new Clay([c[0] - 0.023, c[1] - 0.018, c[2] - 0.004], [c[0] + 0.023, c[1] + 0.018, c[2] + 0.022], cell)
    clay.egg(c, [ball * 1.12, ball * 0.96, ball], { k: 0.001 })
    clay.over([-1, -1, -1], [1, 1, 1], (x, y, z, v) => {
      const a = (x - c[0]) / w, d = hypot((x - c[0]) / 1.12, (y - c[1]) / 0.96, z - c[2]) - ball - 0.0027 * lids
      const curve = max(0, 1 - a * a), up = c[1] + (0.0062 * open + 0.0008) * curve ** 0.8 - 0.0016, down = c[1] - 0.0058 * curve ** 0.8 - 0.0016
      return max(min(v, max(d, up - y), max(d + 0.0006, y - down)), c[2] - 0.001 - z)
    })
    const gaze = [c[0] + look[0], c[1] + look[1]]
    clay.tint((x, y, z) => {
      if (z < c[2] + 0.009) return 1
      const e = hypot(x - gaze[0], y - gaze[1])
      return e < 0.0027 ? 0.5 : e < 0.0062 ? 0.8 : 1
    })
    return clay.skin(0.008)
  })
}
// A whole head: the lump, its eyes, turned and set on the neck.
export function head(o, cell, { at, turn = [0, 0, 0], size = 1 }, more, fine) {
  // "neckTo" is a point in the body: the neck bends there, however the head is turned.
  if (o.neckTo) {
    const m = turned(turn), d = o.neckTo.map((v, i) => (v - at[i]) / size)
    o = { ...o, foot: [0, 1, 2].map((i) => m[0][i] * d[0] + m[1][i] * d[1] + m[2][i] * d[2]) }
  }
  const h = skull(o, cell)
  more?.(h)
  const skins = [h.skin(0.02, 1)]
  if (fine) skins.push(...eyes(o, 0.0034))
  return skins.map((s) => set(s, at, turn, size))
}
// A beard over cheeks, jaw and chin; "lip" is the height where it begins below the mouth.
export function beard(clay, { c = [0, -0.078, 0.022], r = [0.066, 0.052, 0.073], lip = -0.082, up = 1.5, k = 0.007, curl = 0 }) {
  clay.press([-0.11, c[1] - r[1] - 0.02, -0.05], [0.11, 0.0, 0.16], (x, y, z) => {
    const d = (hypot((x - c[0]) / r[0], (y - c[1]) / r[1], (z - c[2]) / r[2]) - 1) * min(...r)
    const rim = y - lip - up * max(0, abs(x) - 0.018)
    const lock = curl ? curl * sin(x * 230 + 3 * sin(y * 70)) * sin(y * 120 + z * 60) : 0
    return max(d - lock + 0.01 * exp(min(0, rim) * 70), rim)
  }, { k })
}
// Turns the head, makes it as large as it has to be and sets it on the neck.
export function set(skin, c, turn, size) {
  const m = turned(turn)
  for (let i = 0; i < skin.position.length; i += 3) {
    const p = apply(m, skin.position.slice(i, i + 3)), n = apply(m, skin.normal.slice(i, i + 3))
    for (let j = 0; j < 3; j++) { skin.position[i + j] = p[j] * size + c[j]; skin.normal[i + j] = n[j] }
  }
  return skin
}
// Hair as a shell over the skull, thin at the line where it begins. "line" gives the
// height below which the skin is bare.
export function hair(clay, { thick = 0.012, line, lock = () => 0, stretch = 0.55, r: grow = [0, 0, 0], k = 0.004 }) {
  const r = cranium.map((v, i) => v + thick + grow[i])
  clay.press([-0.13, -0.24, -0.15], [0.13, 0.17, 0.12], (x, y, z) => {
    const p = [x, y - 0.03, z + 0.01]
    if (p[1] < 0) p[1] *= stretch
    const a = hypot(p[0] / r[0], p[1] / r[1], p[2] / r[2]), edge = line(x, y, z) - y
    return max((a - 1) * 0.085 - lock(x, y, z) + (thick + 0.003) * exp(edge * 48), edge)
  }, { k })
}
// A moustache over the mouth: "w" its breadth, "high" its thickness, "bow" how far it
// droops; under it one bent shadow and the lower lip.
export const moustache = (clay, { w = 1, high = 0.0065, bow = 6, lip = 0.003, y0 = -0.0695 } = {}) => clay.folds([-0.075 * w, -0.14, 0.03], [0.075 * w, -0.03, 0.15], (x, y) => {
  const a = abs(x) / w, arch = y0 - bow * a * a, end = ease(0.058, 0.03, a)
  const over = high * ease(-0.006, 0.007, y - arch) * ease(-0.012, 0.01, -0.048 - 0.2 * a - y) * end
  return over - 0.0062 * bell(y - arch + 0.006, 0.0066) * ease(0.044, 0.02, a) + lip * bell(y - y0 + 0.0175, 0.007) * bell(a, 0.018)
})

// A face as a net of its own: a soft column seen from the front, on which a relief is
// laid ("relief(x, y)", how far the stone stands forward). The lines of the net follow
// the lids and the mouth much finer than clay could. "across" are the places of its upright
// lines (0 the middle, 1 the temple, 2.57 the middle of the back), "rows" its heights from
// below; "back(y)" is how far the head reaches behind the ears.
export function mask(base, relief, across, rows, rounds, back) {
  const side = [...across.slice(1).map((v) => -v).reverse(), ...across], n = side.length
  const position = [], light = [], index = []
  for (const y of rows) {
    const [, cx, cz, w, d, p] = base.at(y)
    for (const u of side) {
      // Beyond the temple the net goes on around the head.
      const a = min(1, abs(u)), t = abs(u) > 1 ? Math.PI / 2 + abs(u) - 1 : atan2(a, (1 - a ** p) ** (1 / p))
      const r = (abs(sin(t)) ** p + abs(cos(t)) ** p) ** (-1 / p), x = cx + sign(u) * w * r * sin(t), lift = relief(x, y)
      position.push(x, y, cz + d * r * cos(t) * (back && cos(t) < 0 ? back(y) : 1) + lift)
      let mean = 0
      for (let i = 0; i < 8; i++) for (const far of [0.006, 0.014]) mean += relief(x + far * sin(i * 0.785), y + far * cos(i * 0.785)) / 16
      light.push(clamp(1 + (lift - mean) * 45, 0.34, 1.05) * (abs(u) > 1 && !back ? 0.7 : 1))
    }
  }
  for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i + 1 < n; i++) {
    const a = j * n + i, b = a + n
    index.push(a, a + 1, b + 1, a, b + 1, b)
  }
  // One point closes the net below and one above.
  for (const [j, flip] of [[0, 0], [rows.length - 1, 1]]) {
    const y = rows[j], pole = position.length / 3, ring = side.map((_, i) => (j * n + i) * 3)
    position.push(...[0, 1, 2].map((k) => (k === 1 ? y : ring.reduce((sum, i) => sum + position[i + k], 0) / n)))
    light.push(light[j * n + (n >> 1)])
    for (let i = 0; i + 1 < n; i++) index.push(pole, j * n + i + (flip ? 0 : 1), j * n + i + (flip ? 1 : 0))
  }
  const skin = rub({ position, normal: new Array(position.length).fill(0), light, index }, rounds)
  // Behind, the first and the last line of the net are one: smoothing must not part them.
  for (const list of [skin.position, skin.normal]) for (let j = 0; j < rows.length; j++) for (let k = 0; k < 3; k++) {
    const a = j * n * 3 + k, b = a + (n - 1) * 3
    list[a] = list[b] = (list[a] + list[b]) / 2
  }
  return skin
}

// ------------------------------------------------------------------ a hand

// At the wrist: "way" is where the fingers point, "palm" where the palm looks. "bend" is
// one number or four, from the first to the little finger; 0 is flat and 1 a fist.
export function hand({ wrist, way, palm, bend = 0.2, side = 1, spread = 0.1, thumb = [0.5, 0.3], size = 1, cuff = 0.07, thick = 1.16 }, cell) {
  const u = unit(way), n = unit(add(palm, u, -(palm[0] * u[0] + palm[1] * u[1] + palm[2] * u[2]))), w = cross(n, u)
  const at = (a, b, c) => [0, 1, 2].map((i) => wrist[i] + (u[i] * a + w[i] * b + n[i] * c) * size)
  const reach = 0.235 * size
  const clay = new Clay(add(wrist, [-reach, -reach, -reach]), add(wrist, [reach, reach, reach]), cell)
  const t = -side, z = size
  clay.limb(at(-cuff, 0, 0), at(0.012, 0, 0), 0.029 * z, 0.0265 * z, { k: 0.01, wide: 1.2, side: w })
  // The palm is a cushion with a hollow in its middle.
  clay.limb(at(0.03, t * 0.004, 0), at(0.083, 0, 0), 0.0195 * z, 0.0155 * z, { k: 0.02, wide: 2.3 * (0.5 + thick / 2), side: w })
  clay.limb(at(0.022, t * 0.02, 0.008), at(0.062, t * 0.033, 0.01), 0.016 * z, 0.012 * z, { k: 0.012 })
  clay.limb(at(0.025, -t * 0.022, 0.006), at(0.07, -t * 0.03, 0.005), 0.014 * z, 0.012 * z, { k: 0.012 })
  clay.egg(at(0.062, 0, 0.026), 0.017 * z, { k: 0.018, cut: true })
  const f = Array.isArray(bend) ? bend : [bend, bend, bend, bend]
  for (let i = 0; i < 4; i++) {
    // The first finger lies beside the thumb.
    const b = t * (1.5 - i) * 0.0198 * thick, long = [0.92, 1, 0.94, 0.76][i] * 0.0375, c = f[i]
    let p = at([0.088, 0.092, 0.089, 0.081][i], b, 0.0), a = 0.05 + c * 0.75
    for (let k = 0; k < 3; k++) {
      const len = long * [1.18, 0.82, 0.66][k] * z
      const q = unit([0, 1, 2].map((j) => u[j] * cos(a) + n[j] * sin(a) + w[j] * b * spread * 90 * 0.1 * cos(a)))
      const next = add(p, q, len)
      clay.limb(p, next, (0.0106 - k * 0.0008) * z * thick, (0.0099 - k * 0.001) * z * thick, { k: k ? 0.0055 : 0.0035 })
      p = next
      a += 0.05 + c * 1.12
    }
  }
  const [open, up] = thumb
  const j1 = at(0.026, t * 0.024, 0.006), j2 = at(0.058 - open * 0.008, t * (0.04 + open * 0.028), 0.01 + up * 0.03), j3 = at(0.09 - open * 0.006, t * (0.046 + open * 0.038), 0.014 + up * 0.055), j4 = at(0.112, t * (0.046 + open * 0.036), 0.014 + up * 0.066)
  clay.chain([[...j1, 0.0165 * z], [...j2, 0.0128 * z * thick], [...j3, 0.0112 * z * thick], [...j4, 0.0094 * z * thick]], { k: 0.009 })
  return clay.skin(cell * 3.2)
}

// A book cut in stone: two covers and the leaves between them, the back towards -x. "half" is half
// its breadth, height and thickness. Each part is a block with narrow bevelled edges: every corner
// has three points, one for each face, and the faces, bevels and corners together close it.
export function book(at, [w, h, d], turn = [0, 0, 0]) {
  const m = turned(turn), position = [], normal = [], light = [], index = []
  const block = (x0, x1, y0, y1, z0, z1, shade, bevel) => {
    const mid = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], half = [(x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2]
    const c = min(bevel, half[0] * 0.45, half[1] * 0.45, half[2] * 0.45), first = position.length / 3, own = []
    const point = (corner, axis) => first + corner * 3 + axis
    for (let corner = 0; corner < 8; corner++) for (let axis = 0; axis < 3; axis++) {
      const side = [0, 1, 2].map((k) => (corner >> k & 1 ? 1 : -1))
      const p = side.map((s, k) => mid[k] + s * (half[k] - (k === axis ? 0 : c))), n = side.map((s, k) => (k === axis ? s : 0))
      own.push(p)
      position.push(...add(at, apply(m, p)))
      normal.push(...apply(m, n))
      light.push(shade)
    }
    // Each triangle is turned so that it looks away from the middle of the block.
    const face = (i, j, k) => {
      const [p, q, r] = [i, j, k].map((v) => own[v - first]), u = q.map((v, t) => v - p[t]), v = r.map((e, t) => e - p[t])
      const out = (u[1] * v[2] - u[2] * v[1]) * (p[0] - mid[0]) + (u[2] * v[0] - u[0] * v[2]) * (p[1] - mid[1]) + (u[0] * v[1] - u[1] * v[0]) * (p[2] - mid[2])
      index.push(i, ...(out > 0 ? [j, k] : [k, j]))
    }
    const four = (i, j, k, l) => { face(i, j, k); face(i, k, l) }
    for (let axis = 0; axis < 3; axis++) {
      const u = 1 << (axis + 1) % 3, v = 1 << (axis + 2) % 3, a1 = (axis + 1) % 3, a2 = (axis + 2) % 3
      for (const s of [0, 1 << axis]) four(point(s, axis), point(s + u, axis), point(s + u + v, axis), point(s + v, axis))
      for (const e of [0, u, v, u + v]) four(point(e, a1), point(e + (1 << axis), a1), point(e + (1 << axis), a2), point(e, a2))
    }
    for (let corner = 0; corner < 8; corner++) face(point(corner, 0), point(corner, 1), point(corner, 2))
  }
  const lid = min(0.012, d * 0.32), in_ = 0.009
  block(-w, w, -h, h, d - lid, d, 1, 0.003)
  block(-w, w, -h, h, -d, -d + lid, 1, 0.003)
  block(-w, w - in_, -h + in_, h - in_, -d + lid, d - lid, 0.7, 0.002)
  return { position, normal, light, index }
}

export const cells = (fine) => (fine ? { body: 0.0186, head: 0.0066, hair: 0.0092, hand: 0.0078 } : { body: 0.046, head: 0.0235, hair: 0.0235, hand: 0.021 })
