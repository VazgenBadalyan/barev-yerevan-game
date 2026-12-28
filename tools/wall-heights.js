// Finds walls that are solid up to another height than they are drawn. People climb them, so
// a wrong height leaves somebody standing in the air, or in front of something he could
// climb. With `npm run dev` open, run this in the browser console:
//   await (await import('/tools/wall-heights.js')).default()
// It moves the player around the city and gives back the list. It is not part of the game.
const game = await (await fetch('/src/impacts.js')).text()
const running = (file) => import(location.origin + game.match(new RegExp(`"(${file}[^"]*)"`))[1])
const { ground } = await running('/src/terrain.js')
const { streets } = await running('/src/streets.js')

const channel = new MessageChannel(), wake = []
channel.port1.onmessage = () => wake.shift()?.()
let last = performance.now()
const breathe = async () => { if (performance.now() - last > 60) { await new Promise((r) => (wake.push(r), channel.port2.postMessage(0))); last = performance.now() } }
const root = () => { let o = window.test.player.group; while (o.parent) o = o.parent; return o }

// Places along a wall to look at. One in the middle of a post, one every two metres of a long
// wall, and along the four edges of something wide. half: how far to look around each.
export function places(b) {
  const [a, c, e] = b.pts, across = Math.hypot(c.x - a.x, c.z - a.z), along = Math.hypot(e.x - c.x, e.z - c.z)
  if (!(across > 0.02 && along > 0.02)) return []
  const u = [(c.x - a.x) / across, (c.z - a.z) / across], v = [(e.x - c.x) / along, (e.z - c.z) / along]
  const mid = { x: (a.x + e.x) / 2, z: (a.z + e.z) / 2 }, out = []
  const line = (dir, long, off, side, thick) => {
    const n = Math.max(1, Math.min(60, Math.round(long / 2)))
    for (let i = 0; i < n; i++) {
      const t = ((i + 0.5) / n - 0.5) * long
      out.push({ x: mid.x + dir[0] * t + off[0] * side, z: mid.z + dir[1] * t + off[1] * side, dir, half: [Math.min(0.6, long / n / 2), thick], t: (i + 0.5) / n })
    }
  }
  if (along <= 1.2) line(u, across, v, 0, along / 2 + 0.06)
  else if (across <= 1.2) line(v, along, u, 0, across / 2 + 0.06)
  else {
    for (const s of [-1, 1]) line(u, across, v, s * (along / 2 - 0.2), 0.26), line(v, along, u, s * (across / 2 - 0.2), 0.26)
  }
  return out
}
const name = (o) => [o.name, o.material?.name].filter(Boolean).join('/')
const passing = /^(cars|Traffic|Trees nearby|Trees far|Grass|Petunias|Sky|Wide shadows|Snowfall|Far |turf|Living leaf|River bank)/
const cell = (x, z) => Math.floor(x / 2) * 65536 + Math.floor(z / 2)

// The triangles of what is drawn, sorted into squares of two metres that a wall is in.
async function shapes(area, wanted) {
  const { test } = window, skip = new Set([test.player.group]), cells = new Map()
  for (const list of [test.vehicles, test.cars?.fleet, test.garage, test.people?.crowd]) for (const v of Array.isArray(list) ? list : []) skip.add(v.group || v.body?.group || v.car?.group)
  const top = root(), all = []
  top.updateMatrixWorld(true)
  ;(function walk(o) {
    if (skip.has(o) || o.isBone || passing.test(name(o)) || /leaves|flower|grass|foliage/i.test(name(o))) return
    if (o.isMesh && !o.isSkinnedMesh && [o.material].flat()[0].colorWrite !== false) all.push(o)
    o.children.forEach(walk)
  })(top)
  let n = 0
  const P = [new Float64Array(3), new Float64Array(3), new Float64Array(3)]
  for (const o of all) {
    const g = o.geometry, pos = g.attributes.position
    if (!pos?.array?.length || (g.index && !g.index.array?.length)) { missing.add(name(o)); continue }
    if (!g.boundingSphere) g.computeBoundingSphere()
    // A living street lists only the corners it shows at this distance. They come in fours.
    const living = /^Living /.test(o.name), four = [0, 1, 2, 0, 2, 3]
    const count = living ? (pos.count / 4) * 6 : g.index ? g.index.count : pos.count
    const at = (i) => (living ? Math.floor(i / 6) * 4 + four[i % 6] : g.index ? g.index.getX(i) : i)
    for (let c = 0; c < (o.isInstancedMesh ? o.count : 1); c++) {
      const m = o.matrixWorld.clone()
      if (o.isInstancedMesh) { o.getMatrixAt(c, m); m.premultiply(o.matrixWorld) }
      const e = m.elements, ball = g.boundingSphere.clone().applyMatrix4(m)
      if (!(Math.abs(ball.center.x - area.x) < area.wide + ball.radius && Math.abs(ball.center.z - area.z) < area.wide + ball.radius)) continue
      for (let i = 0; i < count; i += 3) {
        if (!(++n & 1023)) await breathe()
        for (let k = 0; k < 3; k++) {
          const v = at(i + k), x = pos.getX(v), y = pos.getY(v), z = pos.getZ(v)
          for (const j of [0, 1, 2]) P[k][j] = e[j] * x + e[4 + j] * y + e[8 + j] * z + e[12 + j]
        }
        const x0 = Math.min(P[0][0], P[1][0], P[2][0]), x1 = Math.max(P[0][0], P[1][0], P[2][0]), z0 = Math.min(P[0][2], P[1][2], P[2][2]), z1 = Math.max(P[0][2], P[1][2], P[2][2])
        if (x1 < area.x - area.wide || x0 > area.x + area.wide || z1 < area.z - area.wide || z0 > area.z + area.wide) continue
        if ((x1 - x0) * (z1 - z0) > 40000) continue
        let tri = null
        for (let a = Math.floor(Math.max(x0, area.x - area.wide) / 2); a <= Math.floor(Math.min(x1, area.x + area.wide) / 2); a++)
          for (let b = Math.floor(Math.max(z0, area.z - area.wide) / 2); b <= Math.floor(Math.min(z1, area.z + area.wide) / 2); b++) {
            const key = a * 65536 + b
            if (!wanted.has(key)) continue
            tri ??= Float32Array.of(...P[0].map((v, j) => v - (j === 1 ? 0 : j ? area.z : area.x)), ...P[1].map((v, j) => v - (j === 1 ? 0 : j ? area.z : area.x)), ...P[2].map((v, j) => v - (j === 1 ? 0 : j ? area.z : area.x)))
            if (cells.has(key)) cells.get(key).push(tri)
            else cells.set(key, [tri])
          }
      }
    }
  }
  return cells
}
export const missing = new Set()
// What a triangle covers in height inside a small upright box: cut it at the four sides.
export function covers(tri, X, Z, [ux, uz], [a, d]) {
  let poly = [0, 3, 6].map((i) => { const x = tri[i] - X, z = tri[i + 2] - Z; return [x * ux + z * uz, z * ux - x * uz, tri[i + 1]] })
  for (const [k, sign, limit] of [[0, 1, a], [0, -1, a], [1, 1, d], [1, -1, d]]) {
    const next = []
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i], q = poly[(i + 1) % poly.length], fp = limit - sign * p[k], fq = limit - sign * q[k]
      if (fp >= 0) next.push(p)
      if (fp >= 0 !== fq >= 0) { const t = fp / (fp - fq); next.push(p.map((v, j) => v + (q[j] - v) * t)) }
    }
    if (next.length < 3) return null
    poly = next
  }
  const ys = poly.map((p) => p[2])
  return [Math.min(...ys), Math.max(...ys)]
}
// How high something stands there without a gap, from the ground up. Bars of a fence count.
export function drawnTop(parts, floor, gap = 0.45) {
  let top = floor + 0.06
  for (const [lo, hi] of parts.sort((p, q) => p[0] - q[0])) if (lo <= top + gap && hi > top) top = hi
  return top
}
export async function look(area) {
  const walls = streets.placed().filter((b) => !b.site.carsOnly && !b.site.ceiling).map((b) => ({ b, at: places(b) }))
    .filter(({ at }) => at.length && Math.abs(at[0].x - area.x) <= area.wide - 12 && Math.abs(at[0].z - area.z) <= area.wide - 12)
  const list = [], wanted = new Set()
  for (const { b, at } of walls) {
    for (const p of at) p.floor = ground(p.x, p.z, b.h)
    const near = at.map((p) => b.h - p.floor)
    if (Math.max(...near) < 0.3 || Math.min(...near) > 4.5) continue
    list.push({ b, at })
    for (const p of at) for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) wanted.add(cell(p.x + i * 0.7, p.z + j * 0.7))
  }
  if (!list.length) return []
  const cells = await shapes(area, wanted)
  const out = []
  for (const { b, at } of list) {
    await breathe()
    out.push({
      site: b.site, h: b.h, pts: b.pts,
      at: at.map((p) => {
        const tris = new Set(), parts = []
        for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) for (const t of cells.get(cell(p.x + i * 0.7, p.z + j * 0.7)) ?? []) tris.add(t)
        for (const t of tris) { const c = covers(t, p.x - area.x, p.z - area.z, p.dir, p.half); if (c) parts.push(c) }
        return { x: p.x, z: p.z, t: p.t, floor: p.floor, stored: b.h - p.floor, drawn: drawnTop(parts, p.floor) - p.floor }
      }),
    })
  }
  return out
}
// From one part of the city to the next, wherever there are such walls.
export async function tour(use, wide = 150) {
  const stops = new Map(), { test } = window, V = test.player.group.position.constructor
  for (const b of streets.placed()) {
    const p = b.pts[0], step = 2 * (wide - 12)
    stops.set(Math.round(p.x / step) + ',' + Math.round(p.z / step), [Math.round(p.x / step) * step, Math.round(p.z / step) * step])
  }
  for (const [x, z] of stops.values()) {
    const at = streets.nearest(x, z, true)
    test.warp(new V(at.x, 0, at.z), 0)
    for (let n = -1, same = 0, k = 0; same < 8 && k < 160; k++) {
      await new Promise((r) => setTimeout(r, 125))
      let now = 0
      root().traverse(() => now++)
      same = now === n ? same + 1 : 0
      n = now
    }
    use(await look({ x, z, wide }), stops.size)
  }
}
