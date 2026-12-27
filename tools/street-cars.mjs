// Builds the game's own street cars from numbers, with no outside models.
//   node tools/street-cars.mjs [--out=public/models] [car ...]
// Without --out the files go to work/street-cars, which is not published.
// A car is two smooth shells, a body and a cabin. Lamps, windows, grilles and
// panel gaps are cut out of the shells, so they always follow the bodywork.
// Every design here is invented: a type of car and its age, not a maker's model.
import fs from 'node:fs'
import path from 'node:path'
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'
import { area, circle } from './street-car-shapes.mjs'
import { designs } from './street-car-designs.mjs'

await MeshoptEncoder.ready
await MeshoptSimplifier.ready
const looks = {
  paint: [0xb8babb, 0.28, 0.3], glass: [0x3a4148, 0.2, 0.15], trim_matte: [0x1a1b1d, 0, 0.72], trim_gloss: [0x111214, 0.1, 0.35],
  chrome: [0xd4d8da, 0.85, 0.22], light_front: [0xdfe4e6, 0.2, 0.22], lamp_red: [0x86101a, 0.1, 0.28], amber: [0xd07010, 0, 0.35],
  tire: [0x1b1b1c, 0, 0.88], rim_machined: [0xaeb3b6, 0.6, 0.36], brake_disc: [0x6d7073, 0.5, 0.5], mirror_glass: [0x9aa5ad, 0.6, 0.12],
}
// ---------------------------------------------------------------- shells and cuts
const smooth = (x) => ((x = Math.min(1, Math.max(0, x))), x * x * (3 - 2 * x))
const spread = (n, k) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return t * (1 - k) + (1 - (1 - t) ** 2) * k })
const evenly = (n) => Array.from({ length: n + 1 }, (_, i) => i / n)

// ---------------------------------------------------------------- vertices: x y z, normal, then a b v of the shell
const mix = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t)
// Splits triangles by a convex outline seen through `view`.
function cut(tris, view, poly) {
  const ring = area(poly) > 0 ? poly : [...poly].reverse(), inside = [], outside = []
  const lo = [0, 1].map((k) => Math.min(...ring.map((p) => p[k]))), hi = [0, 1].map((k) => Math.max(...ring.map((p) => p[k])))
  const fan = (p, to) => { for (let i = 1; i + 1 < p.length; i++) to.push([p[0], p[i], p[i + 1]].map((q) => q.v)) }
  for (const t of tris) {
    let p = t.map((v) => ({ v, q: view(v) }))
    if ([0, 1].some((k) => p.every((c) => c.q[k] <= lo[k]) || p.every((c) => c.q[k] >= hi[k]))) { outside.push(t); continue }
    const rest = []
    for (let i = 0; i < ring.length && p.length; i++) {
      const a = ring[i], b = ring[(i + 1) % ring.length], side = (c) => (b[0] - a[0]) * (c.q[1] - a[1]) - (b[1] - a[1]) * (c.q[0] - a[0])
      const keep = [], away = []
      p.forEach((c, j) => {
        const n = p[(j + 1) % p.length], s = side(c), e = side(n)
        if (s >= 0) keep.push(c)
        if (s <= 0) away.push(c)
        // The same corner first on both sides of an edge, so neighbours meet.
        if (s * e < 0) { const f = s < e, u = f ? s / (s - e) : e / (e - s), o = f ? { v: mix(c.v, n.v, u), q: mix(c.q, n.q, u) } : { v: mix(n.v, c.v, u), q: mix(n.q, c.q, u) }; keep.push(o), away.push(o) }
      })
      if (away.length > 2) rest.push(away)
      p = keep.length > 2 ? keep : []
    }
    if (!p.length) { outside.push(t); continue }
    fan(p, inside)
    for (const r of rest) fan(r, outside)
  }
  return [inside, outside]
}
const key = (v) => v.slice(0, 3).map((c) => Math.round(c * 2e4)).join()
const cross = (a, b, c) => { const u = [0, 1, 2].map((k) => b[k] - a[k]), w = [0, 1, 2].map((k) => c[k] - a[k]); return [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]] }
const unit = (n) => { const l = Math.hypot(...n) || 1; return n.map((v) => v / l) }
function shade(tris, limit = -2) {
  const at = new Map()
  for (const t of tris) { const n = cross(...t); for (const v of t) { const k = key(v); if (!at.has(k)) at.set(k, []); at.get(k).push(n) } }
  return tris.map((t) => { const f = unit(cross(...t)); return t.map((v) => { const s = [0, 0, 0]; for (const n of at.get(key(v))) { const u = unit(n); if (u[0] * f[0] + u[1] * f[1] + u[2] * f[2] > limit) for (let k = 0; k < 3; k++) s[k] += n[k] } const n = unit(s), o = [...v]; o[3] = n[0], o[4] = n[1], o[5] = n[2]; return o }) })
}
const walls = (tris, moved) => {
  const edges = new Map(), out = []
  tris.forEach((t, i) => t.forEach((v, j) => { const w = t[(j + 1) % 3], a = key(v), b = key(w), k = a < b ? a + b : b + a; edges.set(k, edges.has(k) ? null : [v, w, moved[i][j], moved[i][(j + 1) % 3]]) }))
  for (const e of edges.values()) if (e && !(Math.abs(e[0][0]) < 1e-4 && Math.abs(e[1][0]) < 1e-4)) { const [a, b, c, d] = e; out.push([a, b, d], [a, d, c]) }
  return out.filter((t) => Math.hypot(...cross(...t)) > 1e-9).map((t) => { const n = unit(cross(...t)); return t.map((v) => [v[0], v[1], v[2], ...n, 0, 0, 0]) })
}
// ---------------------------------------------------------------- shells
// Half a car. The plan is a rounded square: a runs to the side, b to the nose.
function shell(s, fine) {
  const as = spread(fine ? s.across ?? 16 : 6, 0.55), half = spread(fine ? s.along ?? 40 : 11, 0.42), bs = [...half.slice(1).map((b) => -b).reverse(), ...half], vs = s.levels ? (fine ? s.levels : s.coarse ?? s.levels) : evenly(fine ? 12 : 4)
  const at = (a, b, v) => {
    const e = b < 0 ? s.rear : s.front, m = Math.abs(b), end = smooth((m - 1 + e.reach) / e.reach) * ((m - 1 + e.reach) / e.reach > 0 ? ((m - 1 + e.reach) / e.reach) ** 1.4 : 0)
    let z = (s.length(b < 0 ? -1 : 1, v)) * m
    z -= Math.sign(b) * (e.bow + (e.bowTop ?? e.bow) * v - e.bow * v) * a ** e.sharp * m ** 6
    return { z, end, narrow: e.narrow }
  }
  const point = (a, b, v) => {
    const { z, end, narrow } = at(a, b, v), y0 = s.bottom(z), y1 = s.edge(z), y = y0 + (y1 - y0) * v
    const push = s.push(Math.sign(b), y, v) * Math.abs(b) ** 12, x = a * (s.width(z) + s.side(y, v, z)) * (1 - narrow * end)
    return [x, y, z + Math.sign(b) * push, 0, 0, 0, a, b, v]
  }
  const patches = { front: [], rear: [], side: [], top: [] }
  const quad = (to, p, q, r, t) => { for (const c of [[p, q, r], [p, r, t]]) if (Math.hypot(...cross(...c)) > 1e-10) to.push(c) }
  for (let j = 0; j + 1 < vs.length; j++) {
    const [v, w] = [vs[j], vs[j + 1]]
    for (let i = 0; i + 1 < as.length; i++) {
      quad(patches.front, point(as[i], 1, v), point(as[i + 1], 1, v), point(as[i + 1], 1, w), point(as[i], 1, w))
      quad(patches.rear, point(as[i + 1], -1, v), point(as[i], -1, v), point(as[i], -1, w), point(as[i + 1], -1, w))
    }
    for (let i = 0; i + 1 < bs.length; i++) quad(patches.side, point(1, bs[i + 1], v), point(1, bs[i], v), point(1, bs[i], w), point(1, bs[i + 1], w))
  }
  const lid = (a, b) => { const p = point(a, b, 1); p[1] += s.crown(p[2], a, b); return p }
  for (let i = 0; i + 1 < as.length; i++) for (let j = 0; j + 1 < bs.length; j++) quad(patches.top, lid(as[i], bs[j + 1]), lid(as[i + 1], bs[j + 1]), lid(as[i + 1], bs[j]), lid(as[i], bs[j]))
  // Both halves together, so the middle of the bonnet has no crease.
  const all = Object.entries(patches).flatMap(([k, l]) => l.map((t) => [k, t])), other = all.map(([, t]) => [t[0], t[2], t[1]].map((v) => [-v[0], ...v.slice(1)]))
  const done = shade([...all.map((e) => e[1]), ...other])
  const out = { front: [], rear: [], side: [], top: [] }
  all.forEach(([k], i) => out[k].push(done[i]))
  return out
}
// ---------------------------------------------------------------- loose parts
// A soft-edged block; e near 1 is a ball, near 0.2 a box.
function pebble([x, y, z], [w, h, l], e = 0.35, n = 10, lean = 0) {
  const p = (c) => Math.sign(c) * Math.abs(c) ** e, at = (i, j) => { const t = (i / n) * Math.PI - Math.PI / 2, u = (j / (2 * n)) * 2 * Math.PI, X = (w / 2) * p(Math.cos(t)) * p(Math.cos(u)), Z = (l / 2) * p(Math.cos(t)) * p(Math.sin(u)), Y = (h / 2) * p(Math.sin(t)); return [x + X, y + Y, z + Z + lean * Y, 0, 0, 0, 0, 0, 0] }
  const out = []
  for (let i = 0; i < n; i++) for (let j = 0; j < 2 * n; j++) for (const t of [[at(i, j), at(i + 1, j), at(i + 1, j + 1)], [at(i, j), at(i + 1, j + 1), at(i, j + 1)]]) if (Math.hypot(...cross(...t)) > 1e-10) out.push(t)
  return shade(out, 0.3)
}
// Turns an outline of [radius, x] around the axle.
function turned(outline, n, limit = 0.5) {
  const at = ([r, x], j) => [x, r * Math.cos((j * 2 * Math.PI) / n), r * Math.sin((j * 2 * Math.PI) / n), 0, 0, 0, 0, 0, 0], out = []
  for (let i = 0; i + 1 < outline.length; i++) for (let j = 0; j < n; j++) for (const t of [[at(outline[i], j), at(outline[i + 1], j), at(outline[i + 1], j + 1)], [at(outline[i], j), at(outline[i + 1], j + 1), at(outline[i], j + 1)]]) if (Math.hypot(...cross(...t)) > 1e-10) out.push(t)
  return shade(out, limit)
}
function wheel(w, fine) {
  const { r, width, rim, spokes, dish = 0.012, twin = 0 } = w, h = width / 2, n = fine ? 36 : 12, list = []
  const flip = (l) => l.map((t) => [t[0], t[2], t[1]].map((v) => [v[0], v[1], v[2], -v[3], -v[4], -v[5], 0, 0, 0]))
  list.push(['tire', turned(fine ? [[rim, h - 0.012], [rim + 0.018, h], [(rim + r) / 2, h + 0.004], [r - 0.016, h - 0.008], [r, h - 0.03], [r, -h + 0.03], [r - 0.02, -h], [rim, -h]] : [[rim, h], [r - 0.01, h], [r, h - 0.03], [r, -h]], n)])
  if (!fine) { list.push(['rim_machined', turned([[0.0001, h - 0.02], [rim, h - 0.006]], n)])
    // Dark gaps between the spokes, so a wheel is seen to turn from afar.
    list.push(['trim_matte', Array.from({ length: spokes }, (_, i) => { const p = (R, o) => { const u = ((i + 0.5 + o) * 2 * Math.PI) / spokes; return [h - 0.001, R * Math.cos(u), R * Math.sin(u), 1, 0, 0, 0, 0, 0] }; const [a, b, c, d] = [p(rim * 0.42, -0.12), p(rim * 0.86, -0.27), p(rim * 0.86, 0.27), p(rim * 0.42, 0.12)]; return [[a, b, c], [a, c, d]] }).flat()])
    return list.map(([k, t]) => [k, outward(t, k)]) }
  list.push(['rim_machined', turned([[rim - 0.02, h - 0.03], [rim - 0.012, h - 0.008], [rim + 0.004, h - 0.004], [rim + 0.004, h - 0.014]], n)])
  list.push(['trim_matte', turned([[rim - 0.018, h - 0.03], [rim - 0.03, h - 0.11]], n)])
  list.push(['brake_disc', turned([[0.05, h - 0.085], [0.145, h - 0.085]], 28)], ['trim_matte', turned([[0.0001, h - 0.1], [rim - 0.02, h - 0.1]], 24)])
  list.push(['rim_machined', turned([[0.0001, h - 0.01], [0.024, h - 0.011], [0.03, h - 0.016], [0.058, h - 0.02], [0.066, h - 0.05]], 24)])
  for (let i = 0; i < spokes; i++) for (const o of twin ? [-twin, twin] : [0]) {
    const u = (i * 2 * Math.PI) / spokes, c = Math.cos(u + o), s = Math.sin(u + o), x0 = h - 0.022 - dish, x1 = h - 0.012, [w0, w1] = w.spoke
    const p = (R, q, x) => [x, R * c - q * s, R * s + q * c, 0, 0, 0, 0, 0, 0], a = 0.045, b = rim - 0.008, k = 0.7, t = []
    const q4 = (A, B, C, D) => t.push([A, B, C], [A, C, D])
    q4(p(a, -w0 * k, x0), p(b, -w1 * k, x1), p(b, w1 * k, x1), p(a, w0 * k, x0))
    q4(p(a, w0 * k, x0), p(b, w1 * k, x1), p(b, w1, x1 - 0.03), p(a, w0, x0 - 0.03))
    q4(p(a, -w0, x0 - 0.03), p(b, -w1, x1 - 0.03), p(b, -w1 * k, x1), p(a, -w0 * k, x0))
    list.push(['rim_machined', shade(t, 0.8)])
  }
  return list.map(([k, t]) => [k, outward(t, k)])
  // Faces towards the street, and the tread away from the axle.
  function outward(tris) {
    return tris.map((t) => {
      const n = cross(...t), m = [1, 2].map((k) => (t[0][k] + t[1][k] + t[2][k]) / 3), away = n[1] * m[0] + n[2] * m[1], l = Math.hypot(...n)
      return (Math.abs(n[0]) > l * 0.35 ? n[0] : away) < 0 ? flip([t])[0] : t
    })
  }
}
// ---------------------------------------------------------------- a whole car
export function build(d, fine) {
  const pools = new Map(), add = (k, t) => pools.set(k, [...(pools.get(k) || []), ...t]), body = shell(d.body, fine), cabin = shell(d.cabin, fine)
  for (const [k, t] of Object.entries(body)) add('body ' + k, t)
  for (const [k, t] of Object.entries(cabin)) add('cabin ' + k, t)
  const nose = d.body.length(1, 0.5), tail = d.body.length(-1, 0.5)
  const views = {
    // Seen from the end, unrolled around the corner.
    front: (v) => [v[0] + Math.max(0, nose - v[2]) * 0.7, v[1]], rear: (v) => [v[0] + Math.max(0, v[2] - tail) * 0.7, v[1]],
    side: (v) => [v[2], v[1]], top: (v) => [v[0], v[2]], face: (v) => [v[6], v[8]],
  }
  const [side, rest, front, rear] = d.stance, floor = d.body.bottom(0) + 0.03
  for (const z of [front, rear]) {
    const [, out] = cut(pools.get('body side'), views.side, circle(z, rest, d.arch, fine ? 40 : 18))
    pools.set('body side', out)
    // The inside of the arch, dark, and a rolled lip around the opening.
    const n = fine ? 24 : 9, arc = [], lip = [], deep = 0.3
    const edge = (u, r) => { const y = rest + r * Math.sin(u), zz = z + r * Math.cos(u); return [d.body.width(zz) + d.body.side(y, 0.5, zz), y, zz] }
    for (let i = 0; i < n; i++) {
      const [u, w] = [i, i + 1].map((k) => -0.42 + (k / n) * (Math.PI + 0.84)), [p, q] = [edge(u, d.arch), edge(w, d.arch)], far = (c) => [c[0] - deep, c[1], c[2]]
      if (Math.max(p[1], q[1]) < d.body.bottom(z) - 0.02) continue
      const in4 = (A, B, C, D, to, N) => { for (const t of [[A, B, C], [A, C, D]]) to.push(t.map((c) => [...c, ...N(c), 0, 0, 0])) }
      in4(p, q, far(q), far(p), arc, (c) => unit([0, rest - c[1], z - c[2]]))
      if (fine) { const [P, Q] = [edge(u, d.arch), edge(w, d.arch)].map((c) => [c[0] - 0.03, c[1], c[2]]); in4(p, q, Q, P, lip, (c) => unit([0.6, rest - c[1], z - c[2]])) }
    }
    const mid = [edge(0, 0)[0] - deep, rest, z, -1, 0, 0, 0, 0, 0]
    for (let i = 0; i < n; i++) { const [p, q] = [i, i + 1].map((k) => { const u = -0.42 + (k / n) * (Math.PI + 0.84), c = edge(u, d.arch); return [c[0] - deep, c[1], c[2], 1, 0, 0, 0, 0, 0] }); arc.push([[...mid.slice(0, 3), 1, 0, 0, 0, 0, 0], p, q]) }
    add('trim_matte', arc), add('paint', lip.map((t) => t.map((v) => [v[0] + 0.0005, v[1] - 0.0004 * Math.sign(v[1] - rest), ...v.slice(2)])))
  }
  // What the cabin covers cannot be seen.
  pools.set('body top', cut(pools.get('body top'), views.top, d.hidden)[1])
  for (const c of d.cuts) {
    if (!fine && c.fine) continue
    const view = typeof c.view === 'function' ? c.view : views[c.view]
    for (const from of [c.from].flat()) for (const poly of c.line ? strip(c.line, c.wide ?? 0.005) : [c.shape]) {
      if (!pools.has(from)) continue
      const [inside, outside] = cut(pools.get(from), view, poly)
      if (!inside.length) continue
      pools.set(from, outside)
      const [cx, cy] = [0, 1].map((k) => poly.reduce((s, p) => s + p[k], 0) / poly.length), big = Math.max(...poly.map((p) => Math.hypot(p[0] - cx, p[1] - cy)))
      const deep = c.deep ?? 0, moved = inside.map((t) => t.map((v) => {
        let q = deep
        if (c.bowl) { const [x, y] = view(v); q += c.bowl * (1 - Math.min(1, Math.hypot(x - cx, y - cy) / big) ** 2) }
        const n = c.along ?? [v[3], v[4], v[5]], o = [...v]
        for (let k = 0; k < 3; k++) o[k] -= n[k] * q
        return o
      }))
      if (deep) add(c.wall ?? c.to, walls(inside, moved))
      add(c.to, c.bowl ? shade(moved) : moved)
    }
  }
  for (const p of d.parts(fine)) add(p.to, p.tris ?? pebble(p.at, p.size, p.soft, fine ? p.n ?? 8 : 3, p.lean))
  // The floor, seen under the bumpers and between the wheels.
  const flat = [0, 1].flatMap(() => []), L = nose - 0.3, K = tail + 0.25, w = d.body.width(0) - 0.07
  for (const t of [[[0, L], [0, K], [w, K]], [[0, L], [w, K], [w, L]]]) flat.push(t.map(([x, z]) => [Math.abs(z) > 1.8 && x ? x - 0.2 : x, floor, z, 0, -1, 0, 0, 0, 0]))
  add('trim_matte', flat)
  // Names of shells become materials once everything is cut.
  const mats = new Map()
  for (const [k, t] of pools) { const m = /^(body|cabin) /.test(k) ? 'paint' : k.split(' ')[0]; mats.set(m, [...(mats.get(m) || []), ...t]) }
  const both = [...mats].filter(([, t]) => t.length).map(([k, t]) => [k, [...t, ...t.map((c) => [c[0], c[2], c[1]].map((v) => [-v[0], v[1], v[2], -v[3], ...v.slice(4)]))]])
  return { body: both, wheel: wheel(d.wheel, fine) }
}
function strip(line, w) {
  const out = []
  for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [((b[0] - a[0]) / l) * w * 0.5, ((b[1] - a[1]) / l) * w * 0.5]; out.push([[a[0] - u[0] + u[1], a[1] - u[1] - u[0]], [b[0] + u[0] + u[1], b[1] + u[1] - u[0]], [b[0] + u[0] - u[1], b[1] + u[1] + u[0]], [a[0] - u[0] - u[1], a[1] - u[1] + u[0]]]) }
  return out
}
// ---------------------------------------------------------------- writing
function indexed(tris, loss) {
  const map = new Map(), pos = [], nor = [], idx = []
  for (const t of tris) {
    const at = t.map((v) => { const k = key(v) + '|' + v.slice(3, 6).map((n) => Math.round(n * 60)).join(); if (!map.has(k)) map.set(k, map.size), pos.push(v[0], v[1], v[2]), nor.push(...unit(v.slice(3, 6))); return map.get(k) })
    if (at[0] !== at[1] && at[1] !== at[2] && at[2] !== at[0]) idx.push(...at)
  }
  // Cutting leaves slivers. Join them again where the shape does not change.
  const goal = Math.floor(idx.length / 3 / 6) * 3
  return { pos, nor, idx: MeshoptSimplifier.simplifyWithAttributes(Uint32Array.from(idx), Float32Array.from(pos), 3, Float32Array.from(nor), 3, [0.35, 0.35, 0.35], null, goal, loss, loss < 0.01 ? ['LockBorder', 'ErrorAbsolute'] : ['ErrorAbsolute'])[0] }
}
function save(file, car, d, loss) {
  const chunks = [], g = { asset: { version: '2.0', generator: 'tools/street-cars.mjs' }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ name: d.key, children: [] }], meshes: [], materials: [], accessors: [], bufferViews: [], extensionsUsed: ['KHR_mesh_quantization', 'EXT_meshopt_compression'], extensionsRequired: ['KHR_mesh_quantization', 'EXT_meshopt_compression'] }
  let at = 0, plain = 0, tris = 0
  const packed = (array, stride, mode) => {
    const count = array.byteLength / stride, small = Buffer.from(MeshoptEncoder.encodeGltfBuffer(new Uint8Array(array.buffer), count, stride, mode)), view = { buffer: 1, byteOffset: plain, byteLength: array.byteLength, extensions: { EXT_meshopt_compression: { buffer: 0, byteOffset: at, byteLength: small.length, byteStride: stride, count, mode } } }
    if (mode === 'ATTRIBUTES') view.byteStride = stride
    const pad = (4 - (small.length % 4)) % 4
    chunks.push(small, Buffer.alloc(pad)), (at += small.length + pad), (plain += array.byteLength + ((4 - (array.byteLength % 4)) % 4))
    return g.bufferViews.push(view) - 1
  }
  const linear = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
  const material = (kind) => {
    const name = kind === 'paint' ? 'paint_body' : kind, i = g.materials.findIndex((m) => m.name === name)
    if (i >= 0) return i
    const [hex, metallicFactor, roughnessFactor] = looks[kind], m = { name, pbrMetallicRoughness: { baseColorFactor: [...[16, 8, 0].map((s) => linear((hex >> s) & 255)), 1], metallicFactor, roughnessFactor } }
    if (kind !== 'paint') m.doubleSided = true
    return g.materials.push(m) - 1
  }
  const mesh = (name, list) => {
    const by = new Map()
    for (const [k, t] of list) by.set(k, [...(by.get(k) || []), ...t])
    const parts = [...by].map(([k, t]) => [k, indexed(t, loss)]), big = Math.max(...parts.map(([, q]) => q.pos.reduce((m, v) => Math.max(m, Math.abs(v)), 0)))
    const primitives = parts.map(([k, q]) => {
      const [remap, n] = MeshoptEncoder.reorderMesh(q.idx, true, true), P = new Int16Array(n * 4), N = new Int8Array(n * 4), min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9]
      remap.forEach((to, from) => { if (to !== 0xffffffff) for (let c = 0; c < 3; c++) { const v = Math.round((q.pos[from * 3 + c] / big) * 32767); P[to * 4 + c] = v, (min[c] = Math.min(min[c], v)), (max[c] = Math.max(max[c], v)), (N[to * 4 + c] = Math.round(q.nor[from * 3 + c] * 127)) } })
      const I = n < 65536 ? Uint16Array.from(q.idx) : q.idx, acc = (a) => g.accessors.push(a) - 1
      tris += I.length / 3
      return { attributes: { POSITION: acc({ bufferView: packed(P, 8, 'ATTRIBUTES'), componentType: 5122, normalized: true, count: n, type: 'VEC3', min, max }), NORMAL: acc({ bufferView: packed(N, 4, 'ATTRIBUTES'), componentType: 5120, normalized: true, count: n, type: 'VEC3' }) }, material: material(k), indices: acc({ bufferView: packed(I, I.BYTES_PER_ELEMENT, 'TRIANGLES'), componentType: n < 65536 ? 5123 : 5125, count: I.length, type: 'SCALAR' }) }
    })
    return g.nodes.push({ name, mesh: g.meshes.push({ name, primitives }) - 1, scale: [big, big, big] }) - 1
  }
  g.nodes[0].children.push(mesh('body', car.body))
  const [side, rest, front, rear] = d.stance, other = car.wheel.map(([k, t]) => [k, t.map((c) => [c[0], c[2], c[1]].map((v) => [-v[0], v[1], v[2], -v[3], ...v.slice(4)]))])
  for (const [id, sx, z] of [['FL', 1, front], ['FR', -1, front], ['RL', 1, rear], ['RR', -1, rear]]) {
    const m = mesh('wheel_' + id + '_mesh', sx > 0 ? car.wheel : other), place = { translation: [sx * side, rest, z] }, spin = g.nodes.push({ name: 'wheel_' + id, children: [m], ...(z > 0 ? {} : place) }) - 1
    g.nodes[0].children.push(z > 0 ? g.nodes.push({ name: 'steer_' + id, ...place, children: [spin] }) - 1 : spin)
  }
  const bin = Buffer.concat(chunks)
  g.buffers = [{ byteLength: bin.length }, { byteLength: plain, extensions: { EXT_meshopt_compression: { fallback: true } } }]
  let json = Buffer.from(JSON.stringify(g))
  json = Buffer.concat([json, Buffer.alloc((4 - (json.length % 4)) % 4, 32)])
  const head = Buffer.alloc(20), mid = Buffer.alloc(8)
  head.write('glTF'), head.writeUInt32LE(2, 4), head.writeUInt32LE(28 + json.length + bin.length, 8), head.writeUInt32LE(json.length, 12), head.writeUInt32LE(0x4e4f534a, 16)
  mid.writeUInt32LE(bin.length, 0), mid.writeUInt32LE(0x004e4942, 4)
  fs.writeFileSync(file, Buffer.concat([head, json, mid, bin]))
  return { bytes: 28 + json.length + bin.length, tris }
}
const out = process.argv.find((a) => a.startsWith('--out='))?.slice(6) ?? 'work/street-cars', wanted = process.argv.slice(2).filter((a) => !a.startsWith('--'))
fs.mkdirSync(out, { recursive: true })
for (const d of designs) {
  if (wanted.length && !wanted.includes(d.key)) continue
  for (const fine of [true, false]) {
    const file = path.join(out, 'street-' + d.key + (fine ? '' : '-far') + '.glb')
    console.log(file, save(file, build(d, fine), d, fine ? 0.0014 : 0.014))
  }
}
