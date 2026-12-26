import { roofKind, sheetUv } from './tinRoof.js'
import edges from './noragyughEdges.json' with { type: 'json' }
// Keys include the first surveyed vertex because the OSM importer splits some IDs.
export function edgeCode(id, x, z) {
  if (x < -27000 || x > -12500 || z < 4000 || z > 27400) return null
  return edges[id + ':' + Math.round(x) + ':' + Math.round(z)] || null
}
const paints = [0x3c7f84, 0x4b6963, 0x783b31, 0x47688b, 0xae734e, 0x626969, 0x786344, 0x657147]
const walls = [0xe9cbac, 0xd8bea0, 0xaf8974, 0xd6c6ad, 0xe1c8a1, 0xcfa585, 0xe2cebb]
const roofPaint = [0x88817a, 0x926c5e, 0x8e7e6d, 0x9f6c56, 0x8f9193, 0x89524a]
const iron = 0x423933,
  oak = 0x73432d,
  pipe = 0xbf842e,
  ivory = 0xe9d6b8
const pair = [-1, 1]
// The low houses have few survey heights. Keep the recorded heights where
// present. A storey for small annexes and at most two for the family houses.
export function yardHeight(p, h, pts) {
  if (!p?.courtEdges || p.measured || p.floors) return h
  if (!['house', 'terrace', 'yes', 'detached'].includes(p.use)) return h
  let area = 0
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i],
      b = pts[(i + 1) % pts.length]
    area += a.x * b.z - a.z * b.x
  }
  area = Math.abs(area) / 2
  if (p.use === 'yes' && area > 345 && p.en !== 'Noragyugh Street') return h
  if (p.estimate) return p.estimate * 3.18 + 0.51
  if (area < 55) return 3.38 + area * 0.006
  return Math.min(h, area > 135 ? 7.24 : 6.64)
}
export function compound(id, p, h) {
  if (!p?.courtEdges) return null
  const floors = p.floors || Math.max(1, Math.round(h / 3.48))
  const service = /industrial|garage|roof|warehouse/.test(p.use)
  const long = p.use === 'terrace'
  const high = floors > 2 || !['yes', 'house', 'terrace', 'detached'].includes(p.use)
  const tone = (id * 31) % 47,
    paint = paints[(tone + id) % 8]
  const style = service
    ? 'workshop'
    : !high
      ? 'vineyard'
      : /school|office|sports_centre/.test(p.use)
        ? 'officeCourt'
        : /commercial|retail/.test(p.use)
          ? 'studio'
          : floors >= 7
            ? 'slabs'
            : ['corbel', 'loggia', 'parkBay', 'veranda'][tone % 4]
  return {
    id,
    style,
    paint,
    wall: walls[tone % 7],
    roof: roofPaint[tone % 6],
    floors,
    spacing: long ? 4.95 : high ? 3.45 : 3.12 + (tone % 8) * 0.122,
    residential: !service && !/commercial|retail/.test(p.use),
    material: [22, 23, 23, 24, 24, 22][tone % 6],
    pin: p.pin ? (p.sign === 1 ? p.pin / 100 : 1 - p.pin / 100) : null,
    row: long,
    edges: p.courtEdges,
  }
}
export function yardFace(q, primary, w, k) {
  if (!q || w < 1.78) return null
  const depth = +q.edges[k]
  const bays = Math.max(1, Math.round(w / q.spacing))
  const hasGate = primary && depth > 0
  const doorBay =
    q.pin === null
      ? Math.floor(bays * (0.14 + ((q.id % 29) / 29) * 0.72))
      : Math.min(bays - 1, Math.floor(bays * q.pin))
  return { ...q, depth, primary: hasGate, bays, doorBay, prospect: true }
}
// Painted steel frames double as grape arbors over some of the lane entrances.
export function arbor(x, y, length, seed, { block, bar }) {
  const leaves = [0x415626, 0x7e8830, 0x536629, 0x82953b, 0x384e1d, 0x677331]
  const half = length / 2
  block(iron, x, y, 1.03, length + 0.12, 0.065, 0.069)
  for (let j = -2; j <= 2; j++) block(iron, x + half * j * 0.5, y, 0.546, 0.055, 0.056, 1.015)
  for (const s of pair) {
    const edge = x + half * s
    bar(oak, edge, y - 1.47, edge - s * 0.041, y, 0.271, 0.047)
    bar(oak, edge, y - 0.62, edge - s * 0.409, y, 0.341, 0.051)
  }
  for (let i = 0; i < 26; i++) {
    const wave = Math.sin(seed + i * 4.27)
    const u = x + half * ((i % 13) / 6 - 1)
    const v = y + 0.108 + 0.106 * Math.cos(seed + i * 2.1)
    const z = (i < 13 ? 0.49 : 0.963) + wave * 0.127
    block(leaves[(i + seed) % 6], u, v, z, 0.38 + wave * 0.141, 0.18 + wave * 0.053, 0.524, wave * 0.63)
    if (i >= 13 && i % 3 === 1) {
      bar(0x465224, u, v - 0.34, u + 0.037, v, z, 0.026)
      block(leaves[(i + 1) % 6], u - 0.053, v - 0.186, z + 0.158, 0.214, 0.115, 0.189, -wave * 0.98)
      block(0x503543, u + 0.073, v - 0.288, z + 0.052, 0.091, 0.169, 0.108, 0.24)
    }
  }
}
export function yardElevation(q, w, h, stores, tools) {
  const { strip, panel, bar, block, sash, canopy, boxOfFlowers } = tools
  const { id, grade, primary, bays, depth, paint, wall, material, doorBay } = q
  if (!depth || h < 2.23) return
  const two = h >= 5.57 && q.floors > 1
  const beam = two ? h * 0.492 : h
  const bay = w / bays,
    end = w / 2 - 0.135
  const deep = depth > 2 && w > 4.12
  const porch = deep && two && primary && id % 4 !== 0 && !q.row
  strip(0x594238, h - 0.043, 0.101, 0.31)
  if (!primary && w < 3.06) return
  // Low rubble plinth, services, gas meters and a return pipe stepping down the slope.
  const low = grade(-end),
    high = grade(end)
  panel(0xc7b7a4, 0, Math.min(low, high) - 0.59, 0.49, 0.021, w, 22)
  if (two) strip(0x806352, beam, 0.123, 0.225)
  if (w > 3.31 && depth > 1) {
    bar(pipe, -end, low + 2.69, end, high + 2.69, 0.188, 0.058)
    block(pipe, -end, low + 1.689, 0.171, 0.065, 2.047, 0.069)
    block(0x656159, end, h / 2 + high / 2, 0.098, 0.096, h - high, 0.138)
    if (primary) {
      block(0xa59174, -end + 0.22, low + 1.693, 0.158, 0.393, 0.397, 0.187)
      block(iron, -end + 0.22, low + 1.759, 0.26, 0.206, 0.089, 0.044)
      if (deep) block(q.roof, 0, h - 0.067, 0.18, w + 0.06, 0.071, 0.626)
    }
  }
  for (let i = 0; i < bays; i++) {
    const x = (i + 0.5 - bays / 2) * bay,
      g = grade(x),
      seed = id + 17 * i,
      entry = primary && (i === doorBay || (q.row && i % 2 === 0))
    if (stores(x, bay * 0.48)) continue
    if (entry) {
      const gate = bay > 2.55 && id % 3 !== 1
      const width = Math.min(gate ? 3.29 : 1.42, bay - 0.458),
        top = Math.min(g + 2.531, beam - 0.3),
        mid = (top + g) / 2
      panel(iron, x, g - 0.131, top + 0.16, 0.062, width + 0.238)
      for (const side of pair) {
        const a = x + width * side * 0.25
        block(paint, a, mid, 0.101, width * 0.482, top - g, 0.103)
        block(iron, a, mid + 0.07, 0.179, width * 0.439, 0.063, 0.056)
        for (let j = -1; j <= 1; j++)
          block(
            paint === paints[0] ? 0x346367 : 0x493e35,
            a + width * 0.128 * j,
            mid,
            0.162,
            0.032,
            top - g - 0.21,
            0.043,
          )
        for (const y of [g + 0.22, top - 0.229])
          block(iron, x + side * width * 0.414, y, 0.199, width * 0.14, 0.071, 0.045)
        if (gate && id % 5 < 3) {
          for (const s of pair) {
            bar(iron, a, mid + 0.77, a + s * width * 0.172, mid, 0.207, 0.046)
            bar(iron, a, mid - 0.77, a + s * width * 0.172, mid, 0.207, 0.046)
          }
          block(0xc7955f, a, mid, 0.234, 0.122, 0.122, 0.033, 0.785)
        }
        if (!gate) panel(0xaba299, a, mid + 0.187, top - 0.18, 0.185, width * 0.39, 7 + (seed % 4))
      }
      block(0xc68e48, x - 0.097, mid - 0.086, 0.224, 0.047, 0.319, 0.107)
      if (deep && !porch && id % 3 === 0) arbor(x, top + 0.338, width + 0.279, seed, tools)
      else if (depth > 1 && !porch) canopy(x, top + 0.222, width + 0.326, paint, deep ? 0.863 : 0.38)
    } else {
      const span = Math.min(1.677, bay * 0.534)
      const sill = g + 0.777
      const head = Math.min(g + 2.492, beam - 0.376)
      if (head > sill + 0.62) {
        sash(x, sill, head, span, wall, seed, 6 + (seed % 6), seed % 4 ? ivory : paint)
        if (depth > 1) {
          if (seed % 5 === 0 && bay - span > 1.29) {
            for (const side of pair) {
              const u = x + side * (span / 2 + 0.298)
              block(paint, u, (sill + head) / 2, 0.237, 0.502, head - sill, 0.071)
              for (let j = 1; j <= 5; j++)
                block(iron, u, sill + ((head - sill) * j) / 6, 0.277, 0.414, 0.032, 0.041)
            }
          } else if (seed % 4 === 1) {
            for (let k = -2; k <= 2; k++)
              block(iron, x + k * span * 0.186, (sill + head) / 2, 0.217, 0.032, head - sill, 0.037)
            for (const side of pair)
              block(iron, x, (sill + head) / 2 + side * 0.384, 0.224, span, 0.044, 0.053)
          }
          if (seed % 5 === 2) boxOfFlowers(x, sill - 0.038, span * 0.834)
        }
      }
    }
    if (!two) continue
    if (porch) {
      const n = Math.max(2, Math.round(bay / 1.04))
      block(oak, x, beam, 0.442, bay, 0.196, 1.061)
      block(0x58483a, x, h - 0.145, 0.437, bay, 0.187, 1.055)
      panel(0x9a8165, x, beam + 0.11, h - 0.202, 0.029, bay, material)
      sash(x, beam + 0.322, h - 0.461, Math.min(bay * 0.616, 2.213), oak, seed)
      for (let j = 0; j < n; j++) {
        const u = x - bay * 0.5 + (j * bay) / n
        block(paint, u + 0.042, (h + beam) / 2, 0.841, 0.091, h - beam, 0.107)
        if (id % 3 === 0)
          panel(
            0xb7c3c8,
            u + bay / (2 * n),
            beam + 0.909,
            h - 0.217,
            0.796,
            bay / n - 0.083,
            6 + ((seed + j) % 6),
          )
        else bar(oak, u + 0.07, h - 0.606, u + 0.447, h - 0.186, 0.841, 0.087)
      }
      for (let j = 0; j < 8; j++)
        block(oak, x + ((j - 3.5) * bay) / 8, beam + 0.479, 0.852, 0.046, 0.795, 0.068)
      block(paint, x, beam + 0.925, 0.858, bay, 0.083, 0.115)
      if (seed % 2 === 0)
        block(id % 2 ? 0x9d493d : 0x50626b, x, beam + 0.502, 0.945, Math.min(bay * 0.72, 1.59), 0.782, 0.065)
    } else {
      sash(x, beam + 0.612, h - 0.49, Math.min(bay * 0.634, 2.155), paint, seed)
      if (seed % 5 === 1 && depth >= 2) block(0xd8cfc2, x - 0.69, beam + 0.241, 0.21, 0.662, 0.437, 0.354)
    }
  }
}

// Clip every roof triangle against the same ridge. Concave courtyards
// keep their original voids and the gables follow each wall's actual ends.
export function sheetRoof(b, q, top, triangles, f) {
  const pts = b.pts
  let longest = 0,
    ux = 0,
    uz = 0
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i],
      d = pts[(i + 1) % pts.length]
    if (q.ridgeEdge != null && i !== q.ridgeEdge) continue
    const w = Math.hypot(a.x - d.x, a.z - d.z)
    if (w > longest) {
      longest = w
      ux = (d.x - a.x) / w
      uz = (d.z - a.z) / w
    }
  }
  if (longest < 1) return
  const points = pts.map(({ x, z }) => ({ x, z, u: x * ux + z * uz, v: z * ux - x * uz }))
  const lo = Math.min(...points.map((p) => p.v)),
    hi = Math.max(...points.map((p) => p.v))
  if (hi - lo < 1.38) return
  const ridge = (hi + lo) / 2
  const rise = Math.min(2.56, (hi - lo) * (q.slope ?? 0.194))
  const eaves = top + 0.053,
    kind = roofKind(q.roof)
  if (q.shape === 'hip' && points.length === 4) {
    // The compiler limits hips to convex quadrilaterals. Join the
    // midpoints of the two end walls, setting the ridge back at each end.
    const [a, b, c, d] = points.map((_, i) => points[(q.ridgeEdge + i) % 4])
    const mix = (m, n, t) =>
      Object.fromEntries(['x', 'z', 'u', 'v'].map((k) => [k, m[k] + t * (n[k] - m[k])]))
    const left = mix(a, d, 0.5),
      right = mix(b, c, 0.5)
    const t = Math.min(0.46, (0.43 * (hi - lo)) / longest)
    const l = mix(left, right, t),
      r = mix(right, left, t)
    for (const [i, face] of [
      [a, b, r, l],
      [b, c, r, r],
      [c, d, l, r],
      [d, a, l, l],
    ].entries()) {
      f.quad(
        face.map((p, j) => [p.x, j < 2 ? eaves : eaves + rise, p.z]),
        kind,
        q.roof,
        face.map((p) => (kind > 42 ? sheetUv(...(i % 2 ? [p.v, p.u] : [p.u, p.v])) : [p.u / 6, p.v / 4])),
        [0.98, 0.88, 0.8, 0.91][i],
      )
    }
    return
  }
  const height = (p) =>
    eaves + rise * (q.shape === 'lean' ? (p.v - lo) / (hi - lo) : 1 - (Math.abs(p.v - ridge) * 2) / (hi - lo))
  function cut(a, b) {
    const t = (ridge - a.v) / (b.v - a.v)
    return { x: a.x + t * (b.x - a.x), z: a.z + t * (b.z - a.z), u: a.u + t * (b.u - a.u), v: ridge }
  }
  for (const tri of triangles) {
    const part = tri.map((k) => points[k])
    for (const s of pair) {
      const poly = []
      for (let n = 0; n < 3; n++) {
        const a = part[n],
          d = part[(n + 1) % 3]
        if ((a.v - ridge) * s >= 0) poly.push(a)
        if ((a.v - ridge) * (d.v - ridge) < 0) poly.push(cut(a, d))
      }
      if (poly.length < 3) continue
      if (poly.length === 3) poly.push(poly[2])
      f.quad(
        poly.map((p) => [p.x, height(p), p.z]),
        kind,
        q.roof,
        poly.map((p) => (kind > 42 ? sheetUv(p.u, p.v) : [p.u / 6, p.v / 4])),
        s === 1 ? 0.82 : 1,
      )
    }
  }
  for (let i = 0; i < points.length; i++) {
    const a = points[i],
      d = points[(i + 1) % points.length]
    const seq = (a.v - ridge) * (d.v - ridge) < 0 ? [a, cut(a, d), d] : [a, d]
    for (let j = 1; j < seq.length; j++) {
      const [u, v] = [seq[j - 1], seq[j]]
      f.quad(
        [
          [u.x, top - 0.04, u.z],
          [v.x, top - 0.04, v.z],
          [v.x, height(v), v.z],
          [u.x, height(u), u.z],
        ],
        q.material,
        q.wall,
      )
    }
  }
}
