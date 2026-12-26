import observations from './roofObservations.json' with { type: 'json' }
import { roofKind, sheetUv } from './tinRoof.js'

// Centimetres relative to the unmodified first point of each OSM part.
// Source dates, coverage and modelling limits stay in the offline inspector.
const ids = new Set(Object.keys(observations).map((k) => parseInt(k, 10)))
export function roofObservation(id, coords) {
  if (ids.has(id)) return observations[[id, coords[0], coords[1]].join(',')]
}

export function surveyedRoof(record, origin, top, f, site = null) {
  const [style, paint, degrees, coords, tris, sides, extras, ridges, pigments] = record
  const angle = (degrees * Math.PI) / 180,
    u = Math.cos(angle),
    v = Math.sin(angle)
  const point = (x, y, z) => {
    const a = origin.x + x / 100,
      b = origin.z + z / 100
    const p = site ? site.local(a, b) : null
    return [p ? p.x : a, top + 0.071 + y / 100, p ? p.z : b]
  }
  const nodes = [],
    tex = []
  for (let i = 0; i < coords.length; i += 3) {
    const x = coords[i],
      z = coords[i + 2]
    nodes.push(point(x, coords[i + 1], z))
    tex.push([(x * u + z * v) / 580, (z * u - x * v) / 422])
  }
  const flat = style === 'F' || style === 'X'
  for (let k = 0; k < tris.length; k += 3) {
    const a = tris[k],
      b = tris[k + 1],
      c = tris[k + 2]
    const tint = pigments[k / 3] ?? paint,
      kind = flat ? 21.3 : roofKind(tint) // 21.3: felt in strips, see roofFelt()
    let uv = [tex[a], tex[b], tex[c], tex[c]]
    if (kind > 42) {
      // Which way the water runs on this face.
      const [p, q, r] = [nodes[a], nodes[b], nodes[c]],
        gx = (q[1] - p[1]) * (r[2] - p[2]) - (r[1] - p[1]) * (q[2] - p[2]),
        gz = (r[1] - p[1]) * (q[0] - p[0]) - (q[1] - p[1]) * (r[0] - p[0]),
        l = Math.hypot(gx, gz) || 1,
        level = Math.abs((q[0] - p[0]) * (r[2] - p[2]) - (r[0] - p[0]) * (q[2] - p[2])),
        [ox, , oz] = nodes[0]
// An almost level face leans by chance, a hand's breadth on a whole house. There the folds
      // follow the roof as a whole and not each triangle.
      if (l < level * 0.09) uv = [a, b, c, c].map((i) => sheetUv(tex[i][0] * 5.8, tex[i][1] * 4.22))
      else uv = [p, q, r, r].map(([x, , z]) => sheetUv(((x - ox) * gz - (z - oz) * gx) / l, ((x - ox) * gx + (z - oz) * gz) / l))
    }
    f.quad([nodes[a], nodes[b], nodes[c], nodes[c]], kind, tint, uv, 0.95)
  }
  // A narrow folded cap covers each hip and ridge. A short parapet
  // continues around the exposed edges of terraces and utility decks.
  const band = (a, b, half, lift, color) => {
    const inv = half / Math.hypot(a[0] - b[0], a[2] - b[2])
    if (!Number.isFinite(inv)) return
    const x = (a[2] - b[2]) * inv,
      z = (b[0] - a[0]) * inv
    const side = ([u, y, v], k, h) => [u + x * k, y + h, v + z * k]
    const v = lift > 0.25 ? lift - 0.033 : 0
    const base = ([x, , z]) => [x, top - 0.056, z]
    for (const k of [-1, 1]) {
      const A = side(a, k, v),
        B = side(b, k, v)
      f.quad([A, B, side(b, 0, lift), side(a, 0, lift)], 21, color, null, 0.87)
      if (v) f.quad([base(A), base(B), B, A], 21, k === 1 ? 0xbba187 : 0x8e7e75, null, 0.89)
    }
  }
  for (let i = 0; i < sides.length; i += 2) {
    const a = nodes[sides[i]],
      b = nodes[sides[i + 1]]
    if (flat) band(a, b, 0.114, 0.47, 0xc3b39e)
    else {
      f.quad([[a[0], top - 0.044, a[2]], [b[0], top - 0.044, b[2]], b, a], 21, paint, null, 0.68)
      band(a, b, 0.058, 0.057, 0x877a71)
    }
  }
  for (let i = 0; i < ridges.length; i += 2)
    band(nodes[ridges[i]], nodes[ridges[i + 1]], 0.128, 0.104, 0xb2a091)
  for (const q of extras) fitting(f, point, q, paint)
}

// Fixture dimensions and heights are estimates. All faces go into the
// owner's existing batch, including the fine lines between solar cells.
function fitting(f, point, [kind, x, z, w, d, h, degrees, lo, hi], paint) {
  const angle = (degrees * Math.PI) / 180,
    u = Math.cos(angle),
    v = Math.sin(angle)
  const low = lo - 5,
    high = hi + h
  const p = (a, b, c) => point(x + u * a - v * c, b, z + v * a + u * c)
  const plate = (points, tint, shade = 1) => f.quad(points, 21, tint, null, shade)
  const surround = (x0, z0, x1, z1, y0, y1, tint) => {
    const corners = [
      [x0, z0],
      [x1, z0],
      [x1, z1],
      [x0, z1],
    ]
    for (let k = 0; k < 4; k++) {
      const [l, t] = corners[k],
        [r, b] = corners[(k + 1) % 4]
      plate([p(l, y0, t), p(r, y0, b), p(r, y1, b), p(l, y1, t)], tint, 0.8)
    }
  }
  function rect(a, b, c, e, y, tint, slope = 0) {
    const at = (X, Z) => p(X, y - Z * slope, Z)
    plate([at(a, b), at(c, b), at(c, e), at(a, e)], tint)
  }
  const a = w / 2,
    c = d / 2
  if (kind === 'dormer') {
    // The sill intersects the main roof. The two cheeks are closed right
    // down to the lowest roof sample on the sloping end of the hip.
    const spring = high - 41
    surround(-a, c * -1, a, c, low, spring, 0x8b4b32)
    const front = (x, y) => p(x, y, c + 3)
    for (const s of [-1, 1]) {
      plate(
        [
          p(0, high + 5, -c),
          p(0, high + 5, c + 8),
          p((a + 9) * s, spring, c + 8),
          p((a + 9) * s, spring, -c),
        ],
        s === 1 ? 0x86412f : 0xb95e47,
      )
      plate([front(0, high), front(s * a, spring), front(0, spring), front(0, high)], 0x9d6450)
      plate(
        [
          front(s * 6, low + 21),
          front(s * (a - 14), low + 21),
          front(s * (a - 14), spring - 5),
          front(s * 6, spring - 5),
        ],
        0x383139,
      )
    }
    return
  }
  if (kind === 'atrium') {
    // Local centimetres. Two slopes, framed end walls and a ridge cap.
    const steel = 0x414146
    const pitch = (x) => high - h * 0.81 * Math.abs(x / a)
    const top = (x, z, dy = 0) => p(x, pitch(x) + dy, z)
    for (const side of [-1, 1]) {
      const x = a * side,
        z = c * side
      plate([p(x, low, -c), p(x, low, c), top(x, c), top(x, -c)], steel)
      for (const sign of [-1, 1])
        plate([p(0, low, z), p(sign * a, low, z), top(sign * a, z), top(0, z)], 0x56616a)
      // The main trusses run across the short span. The purlins follow
      // the atrium, so the glass stays continuous across adjoining bays.
      for (let i = 0; i < 5; i++) {
        const u = (x * i) / 5,
          v = (x * (i + 1)) / 5
        plate([top(u, -c), top(v, -c), top(v, c), top(u, c)], i % 2 ? 0x889997 : 0x768792)
        plate([top(u - 5, -c, 6), top(u + 5, -c, 6), top(u + 5, c, 6), top(u - 5, c, 6)], steel)
      }
      for (let j = 0; j <= 26; j++) {
        const z = -c + (j / 26) * d,
          bar = j % 3 ? 5 : 9
        plate(
          [top(0, z - bar, 11), top(x, z - bar, 11), top(x, z + bar, 11), top(0, z + bar, 11)],
          j % 3 ? 0xbbb7ad : steel,
        )
      }
    }
    rect(-14, -c, 14, c, high + 16, 0xd5d2ca)
    return
  }
  if (kind === 'oval') {
    // Chords of one ellipse keep the glint and its crossbars inside the rim.
    const n = 24,
      rim = 0xb6b3a0
    const pointOn = (i, r, y) =>
      p(Math.cos((i * 2 * Math.PI) / n) * a * r, y, Math.sin((i * 2 * Math.PI) / n) * c * r)
    for (let i = 0; i < n; i++) {
      const q = pointOn(i, 1, high),
        t = pointOn(i + 1, 1, high)
      plate([pointOn(i, 1, low), pointOn(i + 1, 1, low), t, q], 0x696d6d)
      plate([q, t, pointOn(i + 1, 0.96, high), pointOn(i, 0.96, high)], rim)
      if (i < n / 2) {
        const edge = (j) => pointOn(j, 0.966, high - 4)
        plate([edge(i), edge(i + 1), edge(n - i - 1), edge(n - i)], 0x334553)
      }
    }
    for (let j = -3; j <= 3; j++) {
      const x = j * a * 0.236,
        z = c * 0.963 * Math.sqrt(1 - (x / a) ** 2)
      rect(x - 5, -z, x + 5, z, high + 1, rim)
    }
    for (let j = -1; j <= 1; j++) {
      const z = j * c * 0.48,
        x = a * 0.963 * Math.sqrt(1 - (z / c) ** 2)
      rect(-x, z - 5, x, z + 5, high + 2, rim)
    }
    return
  }
  if (kind === 'lantern') {
    // Centimetres from the centre. An annular cap with a dark central lens.
    const ring = (k, r, y) => p(a * r * Math.cos((Math.PI * k) / 16), y, c * r * Math.sin((Math.PI * k) / 16))
    const layers = [
      [0, high + 9],
      [0.273, high + 7],
      [0.339, high],
      [0.64, low + h * 0.849],
      [0.873, low + h * 0.521],
      [1, low + h * 0.154],
      [1, low],
    ]
    for (let j = 0; j < layers.length - 1; j++) {
      const [r, y] = layers[j],
        [R, Y] = layers[j + 1]
      for (let k = 0; k < 32; k++) {
        const tone =
          j === 0
            ? 0x555d59
            : j === 1
              ? 0x788379
              : j === 5
                ? 0x645c54
                : k >= 4 && k < 7 && j > 2
                  ? 0xad7952
                  : k % 8 === 0
                    ? 0xd5d8ce
                    : k % 2 === 0
                      ? 0xabb8b3
                      : 0xa2b1ae
        plate([ring(k, r, y), ring(k + 1, r, y), ring(k + 1, R, Y), ring(k, R, Y)], tone, 0.895)
      }
    }
    return
  }
  if (kind === 'oculus') {
    const n = 16
    const ring = (i, scale, height) =>
      p(Math.cos((i * 2 * Math.PI) / n) * a * scale, height, Math.sin((i * 2 * Math.PI) / n) * c * scale)
    for (let k = 0; k < n; k++) {
      const mid = low + 0.42 * h
      plate([ring(k, 1, low), ring(k + 1, 1, low), ring(k + 1, 1, mid), ring(k, 1, mid)], 0x605654)
      plate(
        [ring(k, 0.977, mid), ring(k + 1, 0.977, mid), ring(k + 1, 0.275, high), ring(k, 0.275, high)],
        k % 3 === 0 ? 0x45576b : 0x354150,
      )
      plate(
        [
          ring(k, 0.954, mid + 4),
          ring(k + 0.11, 0.954, mid + 4),
          ring(k + 0.11, 0.237, high + 5),
          ring(k, 0.237, high + 5),
        ],
        0x998f82,
      )
      plate(
        [ring(k, 0.285, high + 3), ring(k + 1, 0.285, high + 3), p(0, high + 6, 0), p(0, high + 6, 0)],
        0x636f7d,
      )
    }
    return
  }
  if (kind === 'deck' || kind === 'pavilion') {
    const raised = kind === 'pavilion'
    surround(-a, -c, a, c, low, high, raised ? 0xb9896a : 0x9f9685)
    rect(-a, -c, a, c, high, raised ? 0xa36c57 : 0x837f73)
    const coping = raised ? 0xb49377 : 0xcebea8
    surround(-a, -c, a, c, high, high + 15, coping)
    surround(-a + 19, -c + 19, a - 19, c - 19, high, high + 15, coping)
    for (const s of [-1, 1]) {
      rect(-a, s * c, a, s * (c - 19), high + 15, coping)
      rect(s * a, -c + 19, s * (a - 19), c - 19, high + 15, coping)
    }
    return
  }
  if (kind === 'drum') {
    const count = w > 400 ? 24 : 16
    const ring = (j, r, y) =>
      p(Math.cos((j * 2 * Math.PI) / count) * a * r, y, Math.sin((j * 2 * Math.PI) / count) * c * r)
    const shoulder = hi + h * 0.46
    const apex = p(0, high, 0)
    for (let j = 0; j < count; j++) {
      plate([ring(j, 1, low), ring(j + 1, 1, low), ring(j + 1, 1, shoulder), ring(j, 1, shoulder)], 0x77584a)
      plate(
        [
          ring(j, 0.97, shoulder - 13),
          ring(j + 1, 0.97, shoulder - 13),
          ring(j + 1, 1.055, shoulder),
          ring(j, 1.055, shoulder),
        ],
        0xb79a84,
      )
      plate([ring(j, 1.042, shoulder), ring(j + 1, 1.042, shoulder), apex, apex], paint, 0.87)
    }
    return
  }
  if (kind === 'lawn') {
    surround(-a, -c, a, c, low, high, 0xb0a896)
    rect(-a, -c, a, c, high, 0xe1d4c1)
    for (let j = 0; j < 9; j++) {
      const x = -a + 35 + ((w - 70) * j) / 9
      rect(x, -c + 35, x + (w - 70) / 9, c - 35, high + 4, j % 2 ? 0x4e632e : 0x526b31)
    }
    for (const k of [-1, 1]) surround(-a, k * (c - 18) - 8, a, k * (c - 18) + 8, high, high + 35, 0xc8c5b1)
    return
  }
  if (kind === 'solar' || kind === 'glass') {
    const solar = kind === 'solar',
      slope = solar ? Math.min(0.15, h / d) : 0
    const col = 0xb1bcc1
    if (solar) {
      for (let j of [-1, 1]) {
        const l = j * c * 0.68
        surround(-a * 0.91, l - 6, a * 0.91, l + 6, low, high - l * slope, 0x464649)
      }
    } else surround(-a, -c, a, c, low, high, 0x364b54)
    rect(-a, -c, a, c, high, col, slope)
    const n = Math.max(1, Math.round(w / (solar ? 105 : 129))),
      m = Math.max(1, Math.round(d / (solar ? 167 : 118)))
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const color = solar ? (i % 3 ? 0x273d59 : 0x304a6a) : j % 2 ? 0x506976 : 0x638393
        rect(
          (i * w) / n - a + 2.6,
          (j * d) / m - c + 3,
          ((i + 1) * w) / n - a - 2.6,
          ((j + 1) * d) / m - c - 3,
          high + 3.5,
          color,
          slope,
        )
      }
    return
  }
  const core = kind === 'core'
  surround(-a, -c, a, c, low, high, core ? 0xab9c89 : 0x878582)
  rect(-a - 3, -c - 3, a + 3, c + 3, high + 1, core ? 0x6c6864 : 0xc1bfaf)
  if (kind === 'stack') rect(-a * 0.7, -c * 0.7, a * 0.7, c * 0.7, high + 4, 0x282123)
  if (kind === 'vent') {
    const n = Math.max(1, Math.round(w / 110))
    for (let i = 0; i < n; i++) {
      const mid = w * ((i + 0.5) / n - 0.5)
      const r = Math.min((0.42 * w) / n, c * 0.82)
      const at = (j) => p(mid + r * Math.cos((j * Math.PI) / 4), high + 4, r * Math.sin((j * Math.PI) / 4))
      for (let j = 0; j < 8; j += 2) plate([at(j), at(j + 1), at(j + 2), p(mid, high + 4, 0)], 0x404246)
      rect(mid - r * 0.16, -r * 0.16, mid + r * 0.16, r * 0.16, high + 7, 0xb3b8b5)
    }
  }
}
