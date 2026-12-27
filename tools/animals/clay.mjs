// Bodies kneaded from soft pieces. Each piece is a ball, a drop or a limb that knows its
// joint; near each other they melt together like clay. The skin around all of them is
// laid as a net, made lighter for the views from further away, and every point of it
// learns how much it follows which joint, how much shade it gets and how it is painted.
import { MeshoptSimplifier } from 'meshoptimizer'

const { sqrt, hypot, abs, min, max, exp, floor, ceil, sin, cos } = Math
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v)

// Soft union: k is how far (in metres) two pieces reach for each other.
const melt = (a, b, k) => {
  const h = max(k - abs(a - b), 0) / k
  return min(a, b) - h * h * k * 0.25
}

const turned = ([x, y, z] = [0, 0, 0]) => {
  // Turns about x, then y, then z, in degrees. Rows of the matrix from the world into the piece.
  const r = Math.PI / 180,
    [a, b, c, d, e, f] = [cos(x * r), sin(x * r), cos(y * r), sin(y * r), cos(z * r), sin(z * r)]
  const m = [
    [c * e, b * d * e - a * f, a * d * e + b * f],
    [c * f, b * d * f + a * e, a * d * f - b * e],
    [-d, b * c, a * c],
  ]
  return [m[0][0], m[1][0], m[2][0], m[0][1], m[1][1], m[2][1], m[0][2], m[1][2], m[2][2]]
}

export class Clay {
  constructor() {
    this.pieces = []
  }
  // options: joint (name), k (how softly it melts in), cut (takes away instead), reach
  // (how far its joint pulls the skin around it), mirror (the same on the right side).
  put(piece, { joint = null, k = 0.02, cut = false, reach = 0.025, mirror = false, hold = 1 } = {}) {
    this.pieces.push({ ...piece, joint, k, cut, reach, hold })
    if (mirror) {
      const flip = (n) => n?.replace(/L$/, 'R') ?? null
      this.pieces.push({ ...piece.flipped(), joint: flip(joint), k, cut, reach, hold })
    }
    return this
  }
  // A ball, or an egg with three radii, turned in degrees about x, y and z.
  ball(at, r, options = {}) {
    const rad = typeof r === 'number' ? [r, r, r] : r
    return this.put(egg(at, rad, options.turn), options)
  }
  // A limb from a to b, with a radius at each end. wide/deep stretch it sideways (x) and
  // along the body (z).
  limb(a, b, ra, rb, options = {}) {
    return this.put(bone(a, b, ra, rb, options.wide ?? 1, options.deep ?? 1), options)
  }
  // Several limbs in a row: points [x, y, z, radius], one joint name or one for each piece.
  rope(points, options = {}) {
    points.slice(1).forEach((q, i) => this.limb(points[i], q, points[i][3], q[3], { ...options, joint: Array.isArray(options.joint) ? options.joint[i] : options.joint }))
    return this
  }
  // A thin leaf (an ear, a feather): a triangle a, b, c with a thickness.
  leaf(a, b, c, thick, options = {}) {
    return this.put(sheet(a, b, c, thick), options)
  }
  distance(x, y, z, list = this.pieces) {
    let d = 1e3
    for (const p of list) {
      const q = p.far(x, y, z)
      d = p.cut ? -melt(-d, q, p.k) : melt(d, q, p.k)
    }
    return d
  }
  normal(x, y, z, e = 0.0025, list = this.pieces) {
    const n = [
      this.distance(x + e, y, z, list) - this.distance(x - e, y, z, list),
      this.distance(x, y + e, z, list) - this.distance(x, y - e, z, list),
      this.distance(x, y, z + e, list) - this.distance(x, y, z - e, list),
    ]
    const l = hypot(...n) || 1
    return n.map((v) => v / l)
  }
  near(x, y, z, r) {
    return this.pieces.filter((p) => p.far(x, y, z) < r + p.k)
  }
  bounds() {
    const lo = [1e3, 1e3, 1e3],
      hi = [-1e3, -1e3, -1e3]
    for (const p of this.pieces)
      if (!p.cut)
        for (let k = 0; k < 3; k++) {
          lo[k] = min(lo[k], p.lo[k])
          hi[k] = max(hi[k], p.hi[k])
        }
    return { lo, hi }
  }
  // Up to four joints and how much each of them holds the point.
  pull(x, y, z) {
    const sum = new Map()
    let least = 1e3
    const far = this.pieces.map((p) => (p.cut || !p.joint ? 1e3 : p.far(x, y, z)))
    for (const d of far) least = min(least, d)
    this.pieces.forEach((p, i) => {
      if (far[i] > 100) return
      const w = p.hold * exp(-max(0, far[i] - least) / p.reach)
      sum.set(p.joint, max(sum.get(p.joint) ?? 0, w))
    })
    const list = [...sum].sort((a, b) => b[1] - a[1]).slice(0, 4),
      all = list.reduce((s, [, w]) => s + w, 0)
    return list.map(([j, w]) => [j, w / all])
  }
  // 1 in the open, less in folds and below the belly.
  shade(p, n) {
    let dark = 0,
      share = 1
    for (const h of [0.006, 0.016, 0.035, 0.07, 0.12]) {
      dark += share * max(0, h - this.distance(p[0] + n[0] * h, p[1] + n[1] * h, p[2] + n[2] * h)) / h
      share *= 0.75
    }
    return clamp(1 - dark / 2.4, 0, 1)
  }
  // The net of the skin, with cells of the given size.
  skin(cell) {
    const { lo, hi } = this.bounds()
    for (let k = 0; k < 3; k++) (lo[k] -= cell * 2.5), (hi[k] += cell * 2.5)
    const [nx, ny, nz] = [0, 1, 2].map((k) => ceil((hi[k] - lo[k]) / cell) + 1)
    const v = new Float32Array(nx * ny * nz).fill(1),
      at = (i, j, k) => i + nx * (j + ny * k)
    const B = 8,
      half = (cell * B * sqrt(3)) / 2 + cell
    const most = this.pieces.reduce((s, p) => max(s, p.k), 0)
    for (let k = 0; k < nz; k += B)
      for (let j = 0; j < ny; j += B)
        for (let i = 0; i < nx; i += B) {
          const c = [lo[0] + (i + B / 2) * cell, lo[1] + (j + B / 2) * cell, lo[2] + (k + B / 2) * cell]
          const list = this.near(...c, half + most)
          const middle = list.length ? this.distance(...c, list) : 1
          const sign = middle < 0 ? -1 : 1
          const empty = !list.length || abs(middle) > half + most
          for (let kk = k; kk < min(nz, k + B); kk++)
            for (let jj = j; jj < min(ny, j + B); jj++)
              for (let ii = i; ii < min(nx, i + B); ii++) v[at(ii, jj, kk)] = empty ? sign : this.distance(lo[0] + ii * cell, lo[1] + jj * cell, lo[2] + kk * cell, list)
        }
    const place = new Int32Array(nx * ny * nz).fill(-1),
      points = [],
      index = []
    for (let k = 0; k < nz - 1; k++)
      for (let j = 0; j < ny - 1; j++)
        for (let i = 0; i < nx - 1; i++) {
          let inside = 0
          const c = []
          for (let q = 0; q < 8; q++) {
            const d = v[at(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))]
            c.push(d)
            if (d < 0) inside++
          }
          if (!inside || inside === 8) continue
          let n = 0
          const p = [0, 0, 0]
          for (const [a, b] of edges) {
            if (c[a] < 0 === c[b] < 0) continue
            const t = c[a] / (c[a] - c[b])
            p[0] += (a & 1) + t * ((b & 1) - (a & 1))
            p[1] += ((a >> 1) & 1) + t * (((b >> 1) & 1) - ((a >> 1) & 1))
            p[2] += (a >> 2) + t * ((b >> 2) - (a >> 2))
            n++
          }
          place[at(i, j, k)] = points.length / 3
          points.push(lo[0] + (i + p[0] / n) * cell, lo[1] + (j + p[1] / n) * cell, lo[2] + (k + p[2] / n) * cell)
        }
    const quad = (a, b, c, d, flip) => (flip ? index.push(a, c, b, a, d, c) : index.push(a, b, c, a, c, d))
    for (let k = 1; k < nz - 1; k++)
      for (let j = 1; j < ny - 1; j++)
        for (let i = 1; i < nx - 1; i++) {
          const s = v[at(i, j, k)] < 0
          if (s !== v[at(i + 1, j, k)] < 0) quad(place[at(i, j - 1, k - 1)], place[at(i, j, k - 1)], place[at(i, j, k)], place[at(i, j - 1, k)], !s)
          if (s !== v[at(i, j + 1, k)] < 0) quad(place[at(i - 1, j, k - 1)], place[at(i - 1, j, k)], place[at(i, j, k)], place[at(i, j, k - 1)], !s)
          if (s !== v[at(i, j, k + 1)] < 0) quad(place[at(i - 1, j - 1, k)], place[at(i, j - 1, k)], place[at(i, j, k)], place[at(i - 1, j, k)], !s)
        }
    // Pull every point onto the skin.
    const pos = Float32Array.from(points)
    for (let i = 0; i < pos.length; i += 3) {
      const list = this.near(pos[i], pos[i + 1], pos[i + 2], cell * 3 + most)
      for (let n = 0; n < 2; n++) {
        const d = this.distance(pos[i], pos[i + 1], pos[i + 2], list),
          g = this.normal(pos[i], pos[i + 1], pos[i + 2], cell * 0.3, list),
          s = clamp(d, -cell * 0.5, cell * 0.5)
        for (let q = 0; q < 3; q++) pos[i + q] -= g[q] * s
      }
    }
    return { pos, index: Uint32Array.from(index) }
  }
}
const edges = [
  [0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7],
]

function egg(at, r, turn) {
  const m = turned(turn),
    [cx, cy, cz] = at,
    [a, b, c] = r,
    big = max(...r)
  return {
    lo: at.map((v) => v - big),
    hi: at.map((v) => v + big),
    far(x, y, z) {
      const px = x - cx, py = y - cy, pz = z - cz
      const u = m[0] * px + m[1] * py + m[2] * pz,
        v = m[3] * px + m[4] * py + m[5] * pz,
        w = m[6] * px + m[7] * py + m[8] * pz
      const k0 = sqrt((u / a) ** 2 + (v / b) ** 2 + (w / c) ** 2),
        k1 = sqrt((u / (a * a)) ** 2 + (v / (b * b)) ** 2 + (w / (c * c)) ** 2)
      return k1 < 1e-9 ? -min(a, b, c) : (k0 * (k0 - 1)) / k1
    },
    flipped: () => egg([-cx, cy, cz], r, turn && [turn[0], -(turn[1] ?? 0), -(turn[2] ?? 0)]),
  }
}
function bone(a, b, ra, rb, wide, deep) {
  const q = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    ll = q[0] ** 2 + q[1] ** 2 + q[2] ** 2 || 1e-9,
    big = max(wide, deep, 1),
    thin = min(wide, deep, 1)
  return {
    lo: [0, 1, 2].map((k) => min(a[k] - ra * big, b[k] - rb * big)),
    hi: [0, 1, 2].map((k) => max(a[k] + ra * big, b[k] + rb * big)),
    far(x, y, z) {
      const px = x - a[0], py = y - a[1], pz = z - a[2]
      const t = clamp((px * q[0] + py * q[1] + pz * q[2]) / ll, 0, 1)
      return (hypot((px - q[0] * t) / wide, py - q[1] * t, (pz - q[2] * t) / deep) - (ra + (rb - ra) * t)) * (big > 1.001 || thin < 0.999 ? thin : 1)
    },
    flipped: () => bone([-a[0], a[1], a[2]], [-b[0], b[1], b[2]], ra, rb, wide, deep),
  }
}
function sheet(a, b, c, thick) {
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]],
    dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2]
  const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]]
  const ba = sub(b, a), cb = sub(c, b), ac = sub(a, c), n = cross(ba, ac), nn = dot(n, n)
  const s1 = cross(ba, n), s2 = cross(cb, n), s3 = cross(ac, n)
  const edge = (e, p) => {
    const t = clamp(dot(e, p) / dot(e, e), 0, 1)
    return (e[0] * t - p[0]) ** 2 + (e[1] * t - p[1]) ** 2 + (e[2] * t - p[2]) ** 2
  }
  return {
    lo: [0, 1, 2].map((k) => min(a[k], b[k], c[k]) - thick),
    hi: [0, 1, 2].map((k) => max(a[k], b[k], c[k]) + thick),
    far(x, y, z) {
      const p = [x, y, z], pa = sub(p, a), pb = sub(p, b), pc = sub(p, c)
      const out = Math.sign(dot(s1, pa)) + Math.sign(dot(s2, pb)) + Math.sign(dot(s3, pc)) < 2
      return sqrt(out ? min(edge(ba, pa), edge(cb, pb), edge(ac, pc)) : dot(n, pa) ** 2 / nn) - thick
    },
    flipped: () => sheet(...[a, b, c].map(([x, y, z]) => [-x, y, z]), thick),
  }
}

// Turns kneaded parts into the three shapes of a body: careful, middle and far.
//   parts: [{ clay, cell, faces: [n0, n1, n2], stuff, joint, paint(p, n) }]
// "paint" gives { zone: [4 numbers 0..1], long: fur 0..1, flow: [x, y, z] }.
// A joint holds a whole part (an eye), without it the clay itself decides.
export async function shapes(parts, names) {
  await MeshoptSimplifier.ready
  const out = [[], [], []]
  for (const part of parts) {
    const { pos, index } = part.net ?? part.clay.skin(part.cell)
    const n = pos.length / 3
    const nor = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) nor.set(part.clay ? part.clay.normal(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2], part.cell * 0.8) : part.normals.slice(i * 3, i * 3 + 3), i * 3)
    for (let level = 0; level < 3; level++) {
      const want = part.faces[level] * 3
      if (!want) continue
      const [list] = want >= index.length ? [index] : MeshoptSimplifier.simplifyWithAttributes(index, pos, 3, nor, 3, [0.35, 0.35, 0.35], null, want, 1, [])
      out[level].push({ part, list, pos, nor })
    }
  }
  return out.map((level) => {
    const rows = [],
      faces = []
    for (const { part, list, pos, nor } of level) {
      const known = new Map()
      for (const i of list) {
        let id = known.get(i)
        if (id == null) {
          known.set(i, (id = rows.length))
          const p = [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]],
            soul = [nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]]
          const held = part.joint ? [[part.joint, 1]] : part.clay.pull(...p)
          const look = part.paint?.(p, soul, held) ?? {}
          rows.push({
            p,
            n: look.normal ?? soul,
            joints: held.map(([j]) => names.indexOf(j)),
            weights: held.map(([, w]) => w),
            zone: look.zone ?? [0, 0, 0, 0],
            flow: look.flow ?? [0, -0.4, -0.9],
            long: look.long ?? 0.4,
            shade: (part.around ?? part.clay)?.shade?.(p, soul) ?? 1,
            along: look.along ?? 0,
            stuff: look.stuff ?? part.stuff ?? 0,
          })
          if (held.some(([j]) => !names.includes(j))) throw new Error('unknown joint ' + held.map(([j]) => j))
        }
        faces.push(id)
      }
    }
    return { rows, index: faces }
  })
}
