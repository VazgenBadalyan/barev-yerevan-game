// Shapes of the drinking fountains, made of outlines that lie one above the other. Each
// corner also knows how wet its stone is, see pulpulakStone.js:
//   skin  what it is made of (below), wet from 0 to 1, how far below the rim (1 is as far
//         as the water usually runs, less than 0 where none does), metres round the stone
//   cut   where it lies in a carved sign, and which sign
// On water: skin is wet 1, then 0 in the middle to 1 at the edge; cut is metres from the jet.
import * as T from 'three'

export const stuff = { basalt: 0, metal: 1, water: 2, travertine: 3, lava: 4, tuff: 5, granite: 6, marble: 7, plain: 8, polished: 9, banded: 10 }
export const signs = { none: 0, eternity: 1, flower: 2, cross: 3, waves: 4, arches: 5, khachkar: 6, fans: 7, slabs: 8, leaves: 9, loops: 10, drops: 11, rings: 12 }
const { sin, cos, hypot, PI, atan2, abs, max, min, floor } = Math
const TAU = 2 * PI

// Outlines seen from above, from the front (z) round by the right (x).
export const circle = (r, n, x = 0, z = 0, squash = 1) =>
  Array.from({ length: n }, (_, i) => [x + sin((i * TAU) / n) * r, z + cos((i * TAU) / n) * r * squash])
// A square stone with corners cut by c. "more" puts points along the sides, for worn edges.
export function square(w, d, c = 0.006, more = 1, x = 0, z = 0) {
  const a = w / 2, b = d / 2
  const turn = [[a - c, b], [a, b - c], [a, c - b], [a - c, -b], [c - a, -b], [-a, c - b], [-a, b - c], [c - a, b]]
  const list = []
  turn.forEach((p, i) => {
    const q = turn[(i + 1) % 8]
    const n = i % 2 ? more : 1
    for (let k = 0; k < n; k++) list.push([x + p[0] + ((q[0] - p[0]) * k) / n, z + p[1] + ((q[1] - p[1]) * k) / n])
  })
  return list
}
export const grow = (ring, k, x = 0, z = 0) => ring.map(([u, v]) => [x + (u - x) * k, z + (v - z) * k])

// Rough places are always the same ones.
function dice(x, y, z) {
  const n = sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453
  return n - floor(n)
}
function lumps(x, y, z) {
  const i = floor(x), j = floor(y), k = floor(z)
  const s = (t) => t * t * (3 - 2 * t)
  const u = s(x - i), v = s(y - j), w = s(z - k)
  let sum = 0
  for (let n = 0; n < 8; n++) {
    const a = n & 1, b = (n >> 1) & 1, c = n >> 2
    sum += dice(i + a, j + b, k + c) * (a ? u : 1 - u) * (b ? v : 1 - v) * (c ? w : 1 - w)
  }
  return sum
}

export class Clay {
  // fine: the shape for close by. wear: how much its edges have suffered, in metres.
  constructor(fine = true, wear = 0) {
    this.fine = fine
    this.wear = fine ? wear : 0
    this.list = []
  }
  // Three corners [x, y, z, wet, run, round, u, v], and what they are made of.
  tri(a, b, c, look) {
    this.list.push(a, b, c, look)
  }
  // levels: { y, ring, wet, run, + anything of "look" that changes from there on }.
  // The outlines go up on the outside of the stone and down again inside its hollow.
  loft(look, levels) {
    const rows = levels.map(({ y, ring, wet = 0, run = -1, sink = 0 }) => {
      let far = 0
      const row = ring.map(([x, z], i) => {
        if (i) far += hypot(x - ring[i - 1][0], z - ring[i - 1][1])
        return [x, typeof y === 'function' ? y(x, z, i) : y, z, wet, run, far, look.stuff === stuff.water ? x : 0, look.stuff === stuff.water ? z : 0]
      })
      const last = [...row[0]]
      last[5] = far + hypot(ring[0][0] - ring.at(-1)[0], ring[0][1] - ring.at(-1)[1])
      row.push(last)
      row.middle = [ring.reduce((n, p) => n + p[0], 0) / ring.length, ring.reduce((n, p) => n + p[1], 0) / ring.length]
      row.sink = sink
      return row
    })
    // Metres round the stone are those of its widest outline, or a pattern would lean.
    const longest = max(...rows.map((r) => r.at(-1)[5]))
    for (const r of rows) {
      const k = longest / (r.at(-1)[5] || 1)
      for (const p of r) p[5] *= k
    }
    let now = look
    for (let i = 0; i + 1 < rows.length; i++) {
      const { y, ring, wet, run, sink, ...change } = levels[i]
      now = { ...now, ...change }
      this.stitch(rows[i], rows[i + 1], now)
    }
    return this
  }
  // The side between two outlines. They may have different numbers of points.
  stitch(low, high, look) {
    if (low.length === high.length) {
      for (let j = 0; j + 1 < low.length; j++) this.quad(low[j], low[j + 1], high[j + 1], high[j], look)
      return
    }
    const [mx, mz] = high.length > 3 ? high.middle : low.middle
    const angles = (row) => {
      let before = -1
      return row.map(([x, , z], j) => {
        let a = atan2(x - mx, z - mz)
        if (a < -1e-6 || j === row.length - 1) a += TAU
        return (before = max(before, a))
      })
    }
    const a = angles(low), b = angles(high)
    let i = 0, j = 0
    while (i + 1 < low.length || j + 1 < high.length) {
      const left = j + 1 >= high.length || (i + 1 < low.length && a[i + 1] <= b[j + 1])
      if (left) this.face([low[i], low[i + 1], high[j]], look), i++
      else this.face([low[i], high[j + 1], high[j]], look), j++
    }
  }
  quad(a, b, c, d, look) {
    this.face([a, b, c, d], look)
  }
  // A flat piece. If it looks to the front, the sign of the look is cut into it.
  face(points, look) {
    let corners = points
    if (look.sign) {
      const { kind, y = 0, x = 0, size = 1, side = 'front' } = look.sign
      const [p, q, r] = points
      const nz = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
      const ny = (q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2])
      const nx = (q[1] - p[1]) * (r[2] - p[2]) - (q[2] - p[2]) * (r[1] - p[1])
      const n = hypot(nx, ny, nz) || 1
      const there = side === 'front' ? nz / n > 0.7 : side === 'round' ? abs(ny / n) < 0.7 : ny / n > 0.7
      if (there) {
        corners = points.map((c) => {
          const e = [...c]
          e[6] = ((side === 'round' ? c[5] : c[0]) - x) / size
          e[7] = side === 'top' ? -c[2] / size : (c[1] - y) / size
          return e
        })
        look = { ...look, cut: kind }
      }
    }
    for (let k = 1; k + 1 < corners.length; k++) this.tri(corners[0], corners[k], corners[k + 1], look)
  }
  // Water that lies in a hollow. (x, z) is where the jet comes down.
  pool(ring, y, colour, x = 0, z = 0, rough = 0) {
    const look = { colour, stuff: stuff.water, cut: rough }
    const at = ([u, v], edge) => [u, y, v, 1, edge, 0, u - x, v - z]
    const [mx, mz] = [ring.reduce((n, p) => n + p[0], 0) / ring.length, ring.reduce((n, p) => n + p[1], 0) / ring.length]
    for (let i = 0; i < ring.length; i++) this.tri(at([mx, mz], 0), at(ring[i], 1), at(ring[(i + 1) % ring.length], 1), look)
    return this
  }
  // A round thing by its profile [radius, height, wet, run, colour from there on].
  turned(look, profile, n, x = 0, z = 0) {
    return this.loft(look, profile.map(([r, y, wet = 0, run = -1, colour]) => ({ y, wet, run, ring: circle(max(r, 1e-4), n, x, z), ...(colour && { colour }) })))
  }
  // A square stone from y up, with the top closed.
  block(look, w, d, y, h, { x = 0, z = 0, top = [w, d], c = 0.006, wet = 0, run = -1, more = 1 } = {}) {
    const k = c * 0.8
    return this.loft(look, [
      { y, ring: square(w, d, c, more, x, z), wet, run: run < 0 ? run : 1 },
      { y: y + h - k, ring: square(top[0], top[1], c, more, x, z), wet, run },
      { y: y + h, ring: square(top[0] - 2 * k, top[1] - 2 * k, c, more, x, z), wet, run },
      { y: y + h, ring: square(top[0] * 0.02, top[1] * 0.02, 0.0001, more, x, z), wet, run: -1 },
    ])
  }
  // The small brass mouth: a bottle with a narrow neck, y is where it stands, h its height.
  nozzle(x, y, z, h, { r = 0.014, colour = 0x8a7c5e, ball = 0 } = {}) {
    const n = this.fine ? 8 : 4
    const at = this.fine
      ? [[r * 1.25, 0], [r * 1.25, 0.2], [r, 0.26], [r, 0.55], [r * 0.58, 0.8], [r * 0.5, 1], [0, 0.99]]
      : [[r, 0], [r * 0.5, 1]]
    this.turned({ colour, stuff: stuff.metal }, at.map(([a, b]) => [a, y + b * h]), n, x, z)
    if (ball) {
      const m = this.fine ? 4 : 2
      this.turned({ colour, stuff: stuff.metal }, Array.from({ length: m + 1 }, (_, i) => [sin(PI * (0.12 + (0.88 * i) / m)) * ball, y + h + ball * 0.7 - cos(PI * (0.12 + (0.88 * i) / m)) * ball]), n, x, z)
    }
    return this
  }
  // Stone edges are not sharp after thirty years: small chips, more of them at corners.
  worn([x, y, z]) {
    const n = lumps(x * 21 + 5, y * 21 + 3, z * 21 + 9), m = lumps(x * 58 + 1, y * 58 + 7, z * 58)
    const bite = (max(0, n - 0.6) * 2.4 + max(0, m - 0.72) * 1.6) * this.wear
    return bite
  }
  geometry() {
    const { list } = this
    const count = (list.length / 4) * 3
    const position = new Float32Array(count * 3), normal = new Float32Array(count * 3)
    const colour = new Float32Array(count * 3), skin = new Float32Array(count * 4), cut = new Float32Array(count * 3)
    const tone = new T.Color(), faces = new Map(), flat = [], group = []
    let n = 0
    for (let i = 0; i < list.length; i += 4) {
      const look = list[i + 3]
      const p = [list[i], list[i + 1], list[i + 2]]
      const ax = p[1][0] - p[0][0], ay = p[1][1] - p[0][1], az = p[1][2] - p[0][2]
      const bx = p[2][0] - p[0][0], by = p[2][1] - p[0][1], bz = p[2][2] - p[0][2]
      const way = [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx]
      const area = hypot(...way)
      if (area < 1e-9) continue
      flat.push(way)
      group.push(look.group ?? 0)
      tone.setHex(look.colour)
      for (const c of p) {
        position.set([c[0], c[1], c[2]], n * 3)
        colour.set([tone.r, tone.g, tone.b], n * 3)
        skin.set([look.stuff ?? 0, c[3], c[4], c[5]], n * 4)
        cut.set([c[6], c[7], look.cut ?? 0], n * 3)
        const key = `${Math.round(c[0] * 4000)},${Math.round(c[1] * 4000)},${Math.round(c[2] * 4000)}`
        if (!faces.has(key)) faces.set(key, [])
        faces.get(key).push(n)
        n++
      }
    }
    // Round things are smooth, edges stay edges.
    for (const at of faces.values())
      for (const i of at) {
        const own = flat[floor(i / 3)], size = hypot(...own)
        let x = 0, y = 0, z = 0
        for (const j of at) {
          const w = flat[floor(j / 3)], s = hypot(...w)
          if (group[floor(j / 3)] !== group[floor(i / 3)] || (w[0] * own[0] + w[1] * own[1] + w[2] * own[2]) / (s * size) < 0.8) continue
          x += w[0]
          y += w[1]
          z += w[2]
        }
        const s = hypot(x, y, z) || 1
        normal.set([x / s, y / s, z / s], i * 3)
      }
    if (this.wear)
      for (const at of faces.values()) {
        // Only where two sides meet, and never on metal or water.
        const [i] = at
        if (at.some((j) => skin[j * 4] === stuff.metal || skin[j * 4] === stuff.water)) continue
        let x = 0, y = 0, z = 0, sharp = 1
        for (const j of at) {
          x += normal[j * 3]
          y += normal[j * 3 + 1]
          z += normal[j * 3 + 2]
          sharp = min(sharp, normal[i * 3] * normal[j * 3] + normal[i * 3 + 1] * normal[j * 3 + 1] + normal[i * 3 + 2] * normal[j * 3 + 2])
        }
        if (sharp > 0.85) continue
        const s = hypot(x, y, z) || 1
        const bite = this.worn(position.subarray(i * 3, i * 3 + 3))
        const to = [position[i * 3] - (x / s) * bite, position[i * 3 + 1] - (y / s) * bite, position[i * 3 + 2] - (z / s) * bite]
        for (const j of at) position.set(to, j * 3)
      }
    // Equal corners are kept once.
    const known = new Map(), index = [], order = []
    for (let i = 0; i < n; i++) {
      const key = [position[i * 3], position[i * 3 + 1], position[i * 3 + 2], normal[i * 3], normal[i * 3 + 1], normal[i * 3 + 2], skin[i * 4], skin[i * 4 + 1], skin[i * 4 + 2], skin[i * 4 + 3], cut[i * 3], cut[i * 3 + 1], cut[i * 3 + 2], colour[i * 3]].map((v) => Math.round(v * 5000)).join()
      if (!known.has(key)) {
        known.set(key, order.length)
        order.push(i)
      }
      index.push(known.get(key))
    }
    const g = new T.BufferGeometry()
    for (const [name, from, k] of [['position', position, 3], ['normal', normal, 3], ['color', colour, 3], ['skin', skin, 4], ['cut', cut, 3]]) {
      const to = new Float32Array(order.length * k)
      order.forEach((i, j) => {
        for (let m = 0; m < k; m++) to[j * k + m] = from[i * k + m]
      })
      g.setAttribute(name, new T.BufferAttribute(to, k))
    }
    // A byte is enough for a direction. The fourth one keeps the corners aligned.
    const small = new Int8Array(order.length * 4)
    g.attributes.normal.array.forEach((v, i) => (small[((i / 3) | 0) * 4 + (i % 3)] = Math.round(v * 127)))
    g.setAttribute('normal', new T.BufferAttribute(small, 4, true))
    g.setIndex(index)
    return g
  }
}
