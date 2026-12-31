import { ShapeUtils, Vector2 } from 'three'
import { phone, label, mat } from './engine.js'
import { Stone, masonry } from './stonework.js'
import { deck } from './yerazGround.js'
import { level, lobby, venues, signs, storey, eaves } from './yerazPlan.js'
import { topped, frame, scaffold } from './yerazShells.js'

// The ring houses of Yeraz. Pink-brown tuff over a grey stone base, white
// loggias, turned balusters, gables over the paired bays and square passages
// to every garden. Each house is one mesh, in metres in the Adonts frame,
// with heights above the courtyard deck.
export const base = 4.25,
  storeys = 8
export { storey }
// Surfaces of facadeMaterial.js: cast concrete, grey blocks and turned balusters.
export const cast = 37,
  blockwork = 39
const turned = 45
const roof = 30.01
const trim = 0xf6e3d2,
  ivory = 0xfff3e2,
  basalt = 0xece6db,
  dressed = 0xe6e0d6,
  slate = 0x858a80,
  glass = 0xbcc8d2,
  bronze = 0x4a3a30
// The wall and its darker band, over pale dressed courses.
const tones = {
  '6/1': [0xe0b4b8, 0xc4908f],
  6: [0xe3bbbf, 0xc79896],
  4: [0xe9c9c0, 0xcfa39a],
  '6/2': [0xdfb3b6, 0xc28e8d],
  '4/3': [0xe4bfc0, 0xc79a98],
  '2/4': [0xe7c4c3, 0xcca09c],
  '2/5': [0xe1b8bb, 0xc59391],
  '2/6': [0xe8c8c8, 0xcfa6a3],
  '2/7': [0xe4c0c0, 0xc99d99],
}
export function flat(b, perimeter, hole, y, color, kind = 21) {
  const points = hole ? perimeter.concat(hole) : perimeter
  const vectors = (ring) => ring.map(([x, z]) => new Vector2(x, z))
  const f = b.frame(0, 0)
  const height = typeof y === 'function' ? y : () => y
  for (const triangle of ShapeUtils.triangulateShape(vectors(perimeter), hole ? [vectors(hole)] : [])) {
    const [a, c, d] = triangle.map((i) => [points[i][0], height(points[i]), points[i][1]])
    f.quad([a, d, c, c], kind, color, kind === 21 ? null : [a, d, c, c].map((p) => [p[0] / 6.9, p[2] / 6.1]))
  }
}
// A floor or a roof slope. Its face must look up, or the sun draws stripes.
export function cover(f, points, tint, kind = 21) {
  const [a, b, c] = points
  const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])
  f.quad(up < 0 ? [b, a, ...points.slice(2).reverse()] : points, kind, tint)
}
// A plain block on the wall, drawn without its hidden back.
export function block(f, x, lo, hi, out, w, tint, kind = 1, from = 0) {
  f.panel(x, lo, hi, out, w, tint, kind)
  const l = x - w / 2,
    r = x + w / 2
  f.quad([[l, hi, out], [r, hi, out], [r, hi, from], [l, hi, from]], 21, tint)
  f.quad([[l, lo, from], [r, lo, from], [r, lo, out], [l, lo, out]], 21, tint, null, 0.7)
  if (phone && out - from < 0.3) return
  for (const e of [l, r]) f.quad([[e, lo, from], [e, lo, out], [e, hi, out], [e, hi, from]], kind, tint, null, 0.86)
}
function balusters(f, x, lo, hi, z, w) {
  const n = Math.max(3, Math.round(w / 0.27))
  f.quad([[x - w / 2, lo, z], [x + w / 2, lo, z], [x + w / 2, hi, z], [x - w / 2, hi, z]], turned, ivory, [
    [0, 0],
    [n, 0],
    [n, 1],
    [0, 1],
  ])
}
const pane = (f, x, y) => 6 + (Math.abs(Math.round(x * 3.7 + y * 2.3 + f.x + f.z * 1.7)) % 6)
// A round-headed window or shop bay with its stone archivolt.
export function arched(f, x, lo, spring, r, z, kind, tint = glass, stone = dressed) {
  f.panel(x, lo, spring, z, 2 * r, tint, kind)
  const n = phone ? 6 : 9,
    ring = [0, 1].map((o) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const a = (Math.PI * i) / n
        return [Math.cos(a) * (r + o * 0.2), Math.sin(a) * (r + o * 0.2)]
      }),
    )
  for (let i = 0; i < n; i++) {
    const [[a, c], [d, e]] = [ring[0][i], ring[0][i + 1]],
      [[p, q], [s, t]] = [ring[1][i], ring[1][i + 1]]
    f.quad([[x, spring, z], [x + a, spring + c, z], [x + d, spring + e, z], [x, spring, z]], 6, 0x8d99a3, [
      [0.5, 0.2],
      [0.5 + (a / r) * 0.44, 0.2 + (c / r) * 0.7],
      [0.5 + (d / r) * 0.44, 0.2 + (e / r) * 0.7],
      [0.5, 0.2],
    ])
    f.quad(
      [[x + a, spring + c, z + 0.05], [x + p, spring + q, z + 0.05], [x + s, spring + t, z + 0.05], [x + d, spring + e, z + 0.05]],
      21,
      i % 2 ? stone : 0xd2cabf,
    )
  }
  for (const k of [-1, 1]) f.panel(x + k * (r + 0.1), lo, spring, z + 0.05, 0.2, stone, 21)
  f.panel(x, spring - 0.035, spring + 0.035, z + 0.03, 2 * r, bronze, 21)
}
// Loggias, paired balcony bays and plain windows, mirrored about the middle.
const rhythm = 'wlwffwwlwwffwwlwwffwwlwwff'
export const bays = (n) =>
  Array.from({ length: n }, (_, i) => (n < 4 ? 'w' : rhythm[Math.min(i, n - 1 - i) % rhythm.length]))
export function side(b, q, a, c, inner) {
  const f = b.edge(a, c),
    w = f.width,
    n = Math.max(1, Math.round(w / 3.24)),
    pitch = w / n
  const cos = Math.cos(f.dir),
    sin = Math.sin(f.dir)
  const along = ([x, z]) => {
    const dx = x - f.x,
      dz = z - f.z
    return { x: dx * cos + dz * sin, d: dz * cos - dx * sin }
  }
  const gaps = []
  for (const g of q.portals)
    for (const p of [g.a, g.b]) {
      const o = along(p)
      if (Math.abs(o.d) > 1.3 || Math.abs(o.x) > w / 2 + 0.4) continue
      const run = Math.atan2(g.b[1] - g.a[1], g.b[0] - g.a[0]) - f.dir
      gaps.push({ x: o.x, r: g.width / 2 / Math.abs(Math.sin(run)), top: g.ceiling - deck, portal: true })
    }
  if (q.number === '6' && inner) {
    const o = along([lobby.x, lobby.front])
    if (Math.abs(o.d) < 1.3 && Math.abs(o.x) < w / 2) gaps.push({ x: o.x, r: lobby.half, top: 3.9 })
  }
  gaps.sort((p, o) => p.x - o.x)
  const nx = -sin,
    nz = cos
  const at = Array.from({ length: n }, (_, i) => (i + 0.5) * pitch - w / 2)
  const fronts = venues
    .filter((v) => q.number === '6' && !inner)
    .map((v) => ({ ...along([v[0], v[1]]), w: v[5] }))
    .filter((v) => Math.abs(v.d) < 1.5 && Math.abs(v.x) < w / 2)
  const names = signs
    .filter((s) => s[0] === q.number && !inner)
    .map(([, x, z, name, bg, fg, width, kind]) => ({ ...along([x, z]), name, bg, fg, w: width, kind }))
    .filter((v) => Math.abs(v.d) < 1.8 && Math.abs(v.x) < w / 2)
  return {
    storeys, roof: eaves,
    f, w, n, pitch, gaps, at, inner, fronts, names, kinds: bays(n), south: nz > 0.7, normal: [nx, nz],
    grade: (x) => {
      const [u, v] = f.point(x, 0.6)
      return level(u, v) - deck
    },
  }
}
const clear = (s, x, r) => !s.gaps.some((g) => Math.abs(x - g.x) < g.r + r)
// The grey stone storey. On the slope another row of shops opens below it.
export function groundFloor(s, q) {
  const { f, w } = s,
    B = q.base - deck,
    top = B + base,
    low = q.low - deck - 0.6
  const span = (l, r, lo, hi) => {
    if (r - l < 0.02) return
    f.panel((l + r) / 2, lo, hi, 0, r - l, s.inner ? 0xfaeee1 : basalt, 27.3, 1)
  }
  let from = -w / 2
  for (const g of s.gaps) {
    span(from, g.x - g.r, low, top)
    span(g.x - g.r, g.x + g.r, g.top, top)
    from = g.x + g.r
  }
  span(from, w / 2, low, top)
  if (w < 2.6) return
  for (const [i, x] of s.at.entries()) {
    const g = s.grade(x),
      drop = B - g
    const shop = s.names.find((v) => Math.abs(v.x - x) < v.w / 2) ?? null
    const open = clear(s, x, 1.42)
    if (drop > 2.75 && open) {
      // Tall shop windows between smooth piers, following the pavement.
      const h = Math.min(3.35, drop - 0.6)
      f.panel(x, g - 0.3, g + h + 0.32, 0.07, s.pitch - 0.34, dressed, 27.4)
      f.panel(x, g + 0.28, g + h, 0.1, s.pitch - 0.86, 0xf3f1ea, q.stage === 'new' ? 21 : shop?.kind ?? (s.inner ? pane(f, x, 1) : 12 + ((i * 5 + 1) % 9)), 0.85)
      f.panel(x, g + 2.36, g + 2.43, 0.13, s.pitch - 0.86, bronze, 21)
      if (drop > 5.2) f.panel(x, g + 4.15, B - 0.35, 0.05, 1.5, glass, pane(f, x, 3), 0.8)
    } else if (drop > 0.35) {
      f.panel(x, g - 0.3, g + 0.42, 0.03, s.pitch, 0x8e877e, 27.05)
    }
    if (!clear(s, x, 1.42) && s.gaps.some((o) => Math.abs(x - o.x) < o.r + 1.42 && o.top > B + 0.4)) continue
    if (s.fronts.some((v) => Math.abs(v.x - x) < v.w / 2 + 0.7)) continue
    const door = drop < 0.3 && (shop ? i % 3 === 1 : i % 6 === 2)
    const sill = B + (door ? 0.06 : 0.55)
    const kind = q.stage === 'new' ? 21 : shop?.kind ?? (!s.inner && s.south && drop < 2.7 && i % 3 !== 2 ? 12 + ((i * 7 + 2) % 9) : pane(f, x, 2))
    const tone = kind === 21 ? 0xcfd6d8 : kind > 11 ? 0xf6f3ec : glass
    if (i % 2 && !shop) arched(f, x, sill, B + 2.42, 0.94, 0.05, kind, tone)
    else {
      f.panel(x, sill - 0.1, B + 3.42, 0.03, 2.56, dressed, 1)
      f.panel(x, sill, B + 3.02, 0.055, 2.12, tone, kind, 0.86)
      f.panel(x, B + 3.06, B + 3.4, 0.07, 2.56, 0xeee7dc, 3)
      if (door) f.panel(x, sill, B + 2.3, 0.075, 0.07, bronze, 21)
    }
  }
  // Carved course and ledge under the tuff.
  f.panel(0, top - 0.52, top - 0.1, 0.09, w, 0xe4dbd0, 2)
  block(f, 0, top - 0.1, top + 0.07, 0.24, w + 0.2, dressed, 21)
  for (const v of s.names) {
    const y = B - s.grade(v.x) > 2.75 ? s.grade(v.x) + Math.min(3.35, B - s.grade(v.x) - 0.6) + 0.42 : B + 3.36
    block(f, v.x, y - 0.36, y + 0.36, 0.3, v.w, v.bg, 21)
    f.sign(label(v.name, v.bg, v.fg, 6), v.x, y, 0.325, Math.min(v.w - 0.2, 4.5), 0.66)
  }
}
function opening(s, x, y, kind, j, tone) {
  const { f } = s
  if (kind === 'f') {
    if (j === s.storeys - 1) arched(f, x, y + 0.16, y + 1.72, 0.86, 0.045, pane(f, x, y), glass, trim)
    else {
      f.panel(x, y + 0.1, y + 2.86, 0.025, 2.3, trim, 1)
      f.panel(x, y + 0.14, y + 2.62, 0.05, 1.94, glass, pane(f, x, y), 0.84)
      if (!phone) f.panel(x, y + 2.68, y + 2.94, 0.065, 2.36, ivory, j % 2 ? 3 : 5)
    }
    block(f, x, y - 0.08, y + 0.1, 0.52, 2.5, trim, 21)
    balusters(f, x, y + 0.1, y + 1.02, 0.46, 2.42)
    if (!phone)
      for (const k of [-1, 1])
        f.quad([[x + 1.21 * k, y + 0.1, 0], [x + 1.21 * k, y + 0.1, 0.46], [x + 1.21 * k, y + 1.02, 0.46], [x + 1.21 * k, y + 1.02, 0]], 21, trim, null, 0.8)
    return
  }
  f.panel(x, y + 0.68, y + 2.84, 0.025, 1.98, trim, 1)
  f.panel(x, y + 0.84, y + 2.6, 0.05, 1.56, glass, pane(f, x, y), 0.84)
  if (phone) return
  f.quad([[x - 1.1, y + 0.72, 0.17], [x + 1.1, y + 0.72, 0.17], [x + 1.1, y + 0.84, 0.17], [x - 1.1, y + 0.84, 0.17]], 21, ivory)
  f.quad([[x - 1.1, y + 0.84, 0.17], [x + 1.1, y + 0.84, 0.17], [x + 1.1, y + 0.84, 0], [x - 1.1, y + 0.84, 0]], 21, ivory)
  if (j < 7 && (Math.round(f.x + f.z) + 5 * Math.round(x) + j * 7) % 17 === 0) {
    block(f, x + 0.3, y + 0.05, y + 0.6, 0.42, 0.8, 0xdedacd, 21)
    f.panel(x + 0.18, y + 0.12, y + 0.53, 0.43, 0.42, 0x9b9b98, 30)
  }
}
// White rooms cut two steps deep into the wall.
function loggia(s, x, y, half, tone, stair) {
  const { f } = s,
    deep = -1.25,
    head = y + storey - 0.34
  if (stair) {
    // The stair towers of the gardens are glazed from floor to floor.
    f.panel(x, y, y + storey, -0.12, half * 2, 0x7fa39d, pane(f, x, y), 0.9)
    f.panel(x, y - 0.09, y + 0.12, -0.05, half * 2, 0x42635f, 21)
    return
  }
  f.panel(x, y, head, deep, half * 2, 0xf4efe6, 21, 0.86)
  f.panel(x, y + 0.04, y + 2.5, deep + 0.04, half * 2 - 0.7, glass, pane(f, x, y), 0.8)
  for (const e of [x - half, x + half]) f.quad([[e, y, deep], [e, y, 0], [e, head, 0], [e, head, deep]], 21, 0xe9e2d7, null, 0.88)
  f.quad([[x - half, head, 0], [x + half, head, 0], [x + half, head, deep], [x - half, head, deep]], 21, 0xd8d0c5)
  f.quad([[x - half, y, 0], [x + half, y, 0], [x + half, y, deep], [x - half, y, deep]], 21, 0xb9aa9b)
  f.panel(x, head, y + storey, 0.03, half * 2 + 0.02, tone, 1)
  f.panel(x, y - 0.12, y + 0.1, 0.06, half * 2 + 0.1, trim, 21)
  balusters(f, x, y + 0.1, y + 1.02, 0.02, half * 2)
}
export function upperFloors(s, q, from = 0, to = s.storeys) {
  const { f, w, n, pitch, kinds } = s,
    [tone, band] = tones[q.number],
    B = q.base - deck + base
  const lo = B + from * storey,
    hi = B + to * storey
  const half = pitch / 2 - 0.16
  let start = -w / 2
  const wall = (l, r) => {
    if (r - l < 0.02) return
    f.panel((l + r) / 2, lo, hi, 0, r - l, tone, 1)
    for (let j = from; j < to; j++) {
      f.panel((l + r) / 2, B + j * storey - 0.02, B + j * storey + 0.5, 0.012, r - l, band, 1)
      if (!phone) f.panel((l + r) / 2, B + j * storey + 2.02, B + j * storey + 2.24, 0.012, r - l, band, 1)
    }
  }
  if (w < 2.6) return wall(start, w / 2)
  for (const [i, x] of s.at.entries())
    if (kinds[i] === 'l') {
      wall(start, x - half)
      start = x + half
    }
  wall(start, w / 2)
  for (const [i, x] of s.at.entries()) {
    const stair = kinds[i] === 'l' && s.inner && Math.min(i, n - 1 - i) > 5
    for (let j = from; j < to; j++) {
      const y = B + j * storey
      if (s.flat24?.(x, j)) continue
      if (kinds[i] === 'l') loggia(s, x, y, half, tone, stair)
      else opening(s, x, y, kinds[i], j, tone)
    }
  }
  // Smooth piers between the paired bays run up into the gables.
  for (let i = 0; i < n; i++) {
    if (kinds[i] !== 'f' || kinds[i - 1] === 'f') continue
    let end = i
    while (kinds[end + 1] === 'f') end++
    for (let k = i; k <= end + 1; k++) block(f, k * pitch - w / 2, lo, hi, 0.2, 0.52, trim, 1)
    if (to === s.storeys) gable(s, (i * pitch + (end + 1) * pitch) / 2 - w / 2, (end + 1 - i) * pitch + 0.56, q, tone)
  }
}
function gable(s, x, w, q, tone) {
  const { f } = s,
    y = q.base - deck + s.roof,
    h = Math.min(1.9, w * 0.2),
    l = x - w / 2,
    r = x + w / 2,
    z = 0.24,
    back = -3.4
  f.panel(x, y - 0.8, y + 0.86, z, w, tone, 1)
  f.panel(x, y + 0.5, y + 0.86, z + 0.03, w, trim, 4)
  f.quad([[l, y + 0.86, z], [r, y + 0.86, z], [x, y + 0.86 + h, z], [x, y + 0.86 + h, z]], 1, tone)
  f.quad([[l, y + 0.86, z + 0.16], [x, y + 0.86 + h, z + 0.16], [x, y + 0.86 + h, back], [l, y + 0.86, back]], 21, slate)
  cover(f, [[r, y + 0.86, z + 0.16], [x, y + 0.86 + h, z + 0.16], [x, y + 0.86 + h, back], [r, y + 0.86, back]], 0x89927f)
  for (const e of [l, r]) f.quad([[e, y - 0.8, z], [e, y - 0.8, back], [e, y + 0.86, back], [e, y + 0.86, z]], 1, tone, null, 0.9)
  f.quad([[l, y, back], [r, y, back], [r, y + 0.86, back], [l, y + 0.86, back]], 21, 0xb79c8c)
  f.quad([[l, y + 0.86, back], [r, y + 0.86, back], [x, y + 0.86 + h, back], [x, y + 0.86 + h, back]], 21, 0xb79c8c)
}
function skyline(b, q, sides) {
  const [tone] = tones[q.number]
  for (const { f, w, roof } of sides) {
    const y = q.base - deck + roof
    f.panel(0, y - 0.8, y - 0.02, 0.05, w, 0xf3dfcd, 4)
    block(f, 0, y - 0.02, y + 0.2, 0.42, w + 0.5, trim, 21, -0.2)
    f.panel(0, y + 0.2, y + 0.72, 0, w, tone, 1)
  }
  if (q.roof) {
    for (const { ring, h } of q.roof.sections) {
      flat(b, ring, null, q.base - deck + h + 0.02, slate)
      // Internal edges face the lower roof. Close only the exposed step.
      if (h === q.cornice) continue
      ring.forEach((a, i) => {
        const c = ring[(i + 1) % ring.length]
        if (!q.roof.sections.some(s => s.h < h && follows(s.ring, c, a))) return
        const f = b.edge(a, c)
        f.panel(0, q.top - deck, q.base - deck + h + 0.72, 0, f.width, tone, 1)
        block(f, 0, q.base - deck + h - 0.02, q.base - deck + h + 0.2, 0.42, f.width, trim, 21, -0.2)
      })
    }
  } else flat(b, q.outer, q.garden, q.top - deck + 0.02, slate)
  // Higher corner rooms and the stepped roof between them.
  const ring = q.roof?.outer ?? q.outer
  for (let i = 0; i < ring.length; i++) {
    const y = q.base - deck + sides[i].roof
    const p = ring[i],
      a = ring[(i + ring.length - 1) % ring.length],
      c = ring[(i + 1) % ring.length]
    const unit = (e) => {
      const d = Math.hypot(e[0] - p[0], e[1] - p[1])
      return [(e[0] - p[0]) / d, (e[1] - p[1]) / d, d]
    }
    const u = unit(a),
      v = unit(c),
      turn = u[0] * v[1] - u[1] * v[0]
    if (u[2] > 16 && v[2] > 16 && turn > 0.85) {
      const at = (s, t) => [p[0] + u[0] * s + v[0] * t, p[1] + u[1] * s + v[1] * t]
      const room = [at(0, 0), at(0, 8.6), at(8.6, 8.6), at(8.6, 0)],
        apex = at(4.3, 4.3)
      room.forEach((e, k) => {
        const g = b.edge(e, room[(k + 1) % 4])
        g.panel(0, y - 0.1, y + 3.1, 0.02, g.width, tone, 1)
        g.panel(0, y + 2.72, y + 3.14, 0.06, g.width + 0.1, trim, 4)
        if (k !== 1 && k !== 2)
          for (const x of [-2, 2]) arched(g, x, y + 0.5, y + 1.7, 0.72, 0.05, pane(g, x, y), glass, trim)
        const o = g.width / 2 + 0.35
        const [ax, az] = apex,
          [m, d] = [(ax - g.x) * Math.cos(g.dir) + (az - g.z) * Math.sin(g.dir), (az - g.z) * Math.cos(g.dir) - (ax - g.x) * Math.sin(g.dir)]
        g.quad([[-o, y + 3.12, 0.35], [o, y + 3.12, 0.35], [m, y + 4.7, d], [m, y + 4.7, d]], 21, k % 2 ? slate : 0x8b9482)
      })
    }
    if (v[2] < 34) continue
    // Lift rooms and lofts sit in the middle of the wing.
    const f = b.edge(p, c)
    const count = Math.round(v[2] / 26)
    for (let k = 0; k < count; k++) {
      const x = ((k + 0.5) / count - 0.5) * (v[2] - 14),
        len = v[2] / count - 11,
        g = f.shift(x, -7.8)
      block(g, 0, y, y + 2.15, 2.6, len, 0xc9b1a2, 21, -2.6)
      g.panel(0, y, y + 2.15, -2.6, len, 0xb09a8d, 21)
      g.quad([[-len / 2 - 0.3, y + 2.16, 2.9], [len / 2 + 0.3, y + 2.16, 2.9], [len / 2 + 0.3, y + 2.7, 0], [-len / 2 - 0.3, y + 2.7, 0]], 21, 0x868f80)
      cover(g, [[-len / 2 - 0.3, y + 2.16, -2.9], [len / 2 + 0.3, y + 2.16, -2.9], [len / 2 + 0.3, y + 2.7, 0], [-len / 2 - 0.3, y + 2.7, 0]], 0x78816f)
    }
  }
}
// Tall square passages. Inside walls follow the exact cuts of the map.
export function passages(b, q, raw = false) {
  for (const g of q.portals) {
    const f = b.edge(g.a, g.b),
      r = g.width / 2,
      top = g.ceiling - deck,
      low = g.low - deck - 0.5
    for (const wing of q.wings)
      wing.forEach((a, i) => {
        const c = wing[(i + 1) % wing.length],
          e = b.edge(a, c)
        const dx = e.x - f.x,
          dz = e.z - f.z
        const across = Math.abs(dz * Math.cos(f.dir) - dx * Math.sin(f.dir)),
          turn = Math.abs(Math.sin(e.dir - f.dir))
        if (Math.abs(across - r) > 0.35 || turn > 0.12 || Math.hypot(dx, dz) > r + 2.4) return
        e.panel(0, low, top, 0, e.width, raw ? 0xa5a198 : 0xd3b19c, raw ? blockwork : 1, 0.72)
        if (raw) return
        e.panel(0, low, g.low - deck + 0.6, 0.02, e.width, 0x8a7d73, 27.1)
        const n = Math.max(2, Math.round(e.width / 4.4))
        for (let k = 0; k <= n; k++) block(e, (k / n - 0.5) * (e.width - 0.5), low, top - 0.04, 0.1, 0.42, 0xc2b2a4, 21)
        e.panel(0, top - 0.42, top, 0.11, e.width, 0xe0cbb8, 21)
      })
    flat(b, g.roof, null, top, raw ? 0x8f8a82 : 0xd9ccbd)
    for (const k of [-1, 1]) {
      const face = f.shift((k * f.width) / 2, 0, (-k * Math.PI) / 2)
      if (raw) continue
      const [u, v] = face.point(0, 0.5),
        y = level(u, v) - deck
      for (const s of [-1, 1]) {
        block(face, s * (r + 0.3), y - 0.5, top + 0.02, 0.32, 0.62, basalt, 27.32, -0.2)
        block(face, s * (r + 0.3), top - 0.36, top + 0.02, 0.42, 0.82, dressed, 21, -0.2)
      }
      block(face, 0, top, top + 0.62, 0.36, 2 * r + 1.3, basalt, 27.32, -0.2)
      face.panel(0, top + 0.1, top + 0.52, 0.38, 2 * r + 1.1, 0xf0e8dd, 5)
      block(face, 0, top + 0.62, top + 0.78, 0.5, 2 * r + 1.5, dressed, 21, -0.2)
      if (!q.plaque) q.plaque = label('ԱԴՈՆՑ  ' + q.number, '#244665', '#ffefd4', 3)
      face.sign(q.plaque, 0, top + 0.31, 0.4, 1.32, 0.44)
    }
    const lamps = Math.max(2, Math.round(f.width / 4.6))
    if (!raw)
      for (let i = 0; i < lamps; i++) {
        const x = ((i + 0.5) / lamps - 0.5) * f.width
        f.box(mat.bulb, x, top - 0.06, 0, 1.15, 0.07, 0.24, 0, false)
      }
  }
}
export function ringSides(b, q) {
  const outer = q.outer.map((a, i) => side(b, q, a, q.outer[(i + 1) % q.outer.length], false))
  const inner = (q.garden ?? []).map((a, i) => side(b, q, a, q.garden[(i + 1) % q.garden.length], true))
  return { outer, inner, all: [...outer, ...inner] }
}
function follows(ring, a, c) {
  const i = ring.indexOf(a)
  return i >= 0 && ring[(i + 1) % ring.length] === c
}
function steppedSides(b, q) {
  const faces = (ring, inner) => ring.map((a, i) => {
    const c = ring[(i + 1) % ring.length]
    const section = q.roof.sections.find(s => follows(s.ring, a, c))
    const s = side(b, q, a, c, inner)
    s.storeys = section.floors - 1
    s.roof = section.h
    return s
  })
  return [...faces(q.roof.outer, false), ...faces(q.roof.garden, true)]
}
function finished(b, q) {
  const { all } = ringSides(b, q)
  for (const s of all) {
    if (q.number === '6' && s.inner && s.normal[1] > 0.9) {
      // Aram's flat keeps its own window and balcony, drawn with the lobby.
      const o = s.f.x
      s.flat24 = (x, j) => j === 4 && Math.abs(x + o - lobby.x) < 7.2
    }
    groundFloor(s, q)
    if (!q.roof) upperFloors(s, q)
  }
  const upper = q.roof ? steppedSides(b, q) : all
  if (q.roof) for (const s of upper) upperFloors(s, q)
  skyline(b, q, upper)
  passages(b, q)
  // The last front still waits for its scaffolding to come down.
  if (q.stage === 'new') scaffold(all.find((s) => !s.inner && s.normal[0] > 0.9), q, -30, 6, 26)
}
export function buildHouse(q) {
  const b = new Stone(masonry(), true, 0, (x, z) => ({ x, z }), true)
  if (q.stage === 'shell') topped(b, q)
  else if (q.stage === 'frame') frame(b, q)
  else finished(b, q)
  return b.finish('Yeraz · Adonts ' + q.number)
}
