// Finds everything in the city a car could drive into although you can see it, and writes
// src/carWalls.json, the list of things that cars and the player on foot bump into. Renew it after you add or move
// walls, steps, benches or columns. With `npm run dev` open, play in a window you can see,
// and run this in the browser console:
//   await (await import('/tools/car-walls.js')).default()
// It takes about half an hour, moves the player around the city and downloads the new file.
// To look only for what the present list still misses, and add it, run more() instead.
// Put it into src/, reload and run
//   await (await import('/tools/car-walls.js')).check()
// It takes about a minute and tells what is still open, and which ways the list closes.
// It is not part of the released game.

// After an edit the dev server gives a file a new address, and any other address would
// start a second, empty city. Ask for the one the game itself uses, and in full, because
// the server adds a word to short ones.
// Pass { i, j } to survey a single download square. Regenerate the
// index after installing the merged wall file. The extra margin allows a
// long rail or a bench on the boundary to be scanned from either side.
import { onStreetMap } from '../src/sites.js'
import { squareSide, squareKey, replaceWalls } from '../src/citySquares.js'
import existing from '../src/carWalls.json' with { type: 'json' }

const game = await (await fetch('/src/impacts.js')).text()
const running = (file) => import(location.origin + game.match(new RegExp(`"(${file}[^"]*)"`))[1])
// A region change replaces carWall. Keep the live module binding.
const collision = await running('/src/carWalls.js')
const { ground } = await running('/src/terrain.js')
const { postAt } = await running('/src/posts.js')
const { all: breakable } = await running('/src/breaking.js')
const { streets } = await running('/src/streets.js')

// Long work in slices, so that the page keeps answering.
const channel = new MessageChannel(), wake = []
channel.port1.onmessage = () => wake.shift()?.()
const rest = () => new Promise((r) => (wake.push(r), channel.port2.postMessage(0)))
let last = performance.now()
const breathe = async () => { if (performance.now() - last > 60) { await rest(); last = performance.now() } }
const R = 0.93, S = 1.5
const dirs = [...Array(12)].map((_, k) => [Math.cos((k * Math.PI) / 6), Math.sin((k * Math.PI) / 6)])
// What a car can knock over stops it as well, or falls. See hit() in breaking.js.
const loose = new Map(), cell = (x, z) => Math.floor(x / 6) + ',' + Math.floor(z / 6)
function gather() {
  loose.clear()
  for (const e of breakable()) {
    const k = cell(e.q.x, e.q.z)
    if (e.q.down) continue
    if (loose.has(k)) loose.get(k).push(e)
    else loose.set(k, [e])
  }
}
function falls(x, z, y) {
  for (const i of [-6, 0, 6]) for (const j of [-6, 0, 6]) for (const { q, rule, c, s, w, d } of loose.get(cell(x + i, z + j)) ?? []) {
    if (y > q.y + Math.max(1.3, Math.min(3.1, rule.size[1])) || y < q.y - 1.6) continue
    const a = x - q.x, b = z - q.z, u = a * c - b * s, v = a * s + b * c
    if (Math.hypot(u - Math.max(-w, Math.min(w, u)), v - Math.max(-d, Math.min(d, v))) < R + 0.06) return true
  }
  return false
}
// The same questions that the game asks for a car, see impacts.js.
const blocked = (x, z, g) =>
  streets.contact(x, z, R, g, true) || streets.solid(x, z, g, true) || collision.carWall(x, z, R, g) || postAt(x, z, R, g, true) || falls(x, z, g)
const free = (x, z, g) => !blocked(x, z, g)

function bounds() {
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity
  for (const p of streets.outline) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z) }
  return { x0, x1, z0, z1 }
}
// Where a car can get to, in steps of a metre and a half.
async function drivable({ x0, x1, z0, z1 } = bounds()) {
  gather()
  const w = Math.ceil((x1 - x0) / S) + 1, h = Math.ceil((z1 - z0) / S) + 1
  const level = new Float32Array(w * h).fill(NaN), dead = new Uint8Array(w * h)
  let list = []
  const visit = (i, j, y) => {
    if (i < 0 || j < 0 || i >= w || j >= h) return
    const n = i + j * w
    if (dead[n] || level[n] === level[n]) return
    const x = x0 + i * S, z = z0 + j * S, g = ground(x, z, y)
    if (y !== undefined && Math.abs(g - y) > 1.1) return
    if (!streets.contains(x, z) || !free(x, z, g)) { dead[n] = 1; return }
    level[n] = g
    list.push(n)
  }
  for (const e of streets.edges) for (let k = 0; k <= e.length; k += 4) {
    const x = e.a.x + e.nx * k, z = e.a.z + e.nz * k
    visit(Math.round((x - x0) / S), Math.round((z - z0) / S))
  }
  let count = 0
  while (list.length) {
    const now = list
    list = []
    for (const n of now) {
      count++
      const i = n % w, j = (n / w) | 0, y = level[n]
      visit(i + 1, j, y); visit(i - 1, j, y); visit(i, j + 1, y); visit(i, j - 1, y)
      if (!(count & 63)) await breathe()
    }
  }
  const reach = (x, z, y) => {
    const i = Math.round((x - x0) / S), j = Math.round((z - z0) / S)
    if (i < 0 || i >= w || j < 0 || j >= h) return false
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++)
      if (i+a >= 0 && i+a < w && Math.abs(level[i + a + (j + b) * w] - y) < 1.2) return true
    return false
  }
  return { reach, count, w, h, x0, z0, level }
}

// How deep a car gets into the point (x, z), and where it stands then.
function depth(x, z, y, reach, from = 0) {
  let best = from, at = null
  for (const [cx, cz] of dirs) for (const deep of [0.85, 0.65, 0.45, 0.25]) {
    if (deep <= best) break
    const X = x + cx * (R - deep), Z = z + cz * (R - deep), g = ground(X, Z, y)
    if (Math.abs(g - y) > 0.9 || !reach(X, Z, g) || !free(X, Z, g)) continue
    if (!dirs.slice(0, 6).some(([ax, az]) => free(X + ax * 1.32, Z + az * 1.32, g) && free(X - ax * 1.32, Z - az * 1.32, g))) continue
    best = deep
    at = [X, Z, g]
  }
  return at && { best, at }
}
function inside(b, x, y, z) {
  const e = b.m, dx = x - e[12], dy = y - e[13], dz = z - e[14]
  const part = (i) => (dx * e[i] + dy * e[i + 1] + dz * e[i + 2]) / (e[i] ** 2 + e[i + 1] ** 2 + e[i + 2] ** 2)
  const a = part(0), c = part(4), d = part(8)
  return Math.abs(c) <= 0.5 && (b.t === 'C' ? a * a + d * d <= 0.25 : Math.abs(a) <= 0.5 && Math.abs(d) <= 0.5)
}
const levels = [0.36, 0.5, 0.7, 0.95, 1.2]
// points: collects what a box can not say. That is a slanted beam, which stands somewhere else
// than its middle, and the side of steps or of a terrace, whose top is ground for a car too.
function box(b, reach, points = []) {
  const e = b.m, hy = 0.5 * (Math.abs(e[1]) + Math.abs(e[5]) + Math.abs(e[9])), top = e[13] + hy, low = e[13] - hy
  if (!onStreetMap(e[12], e[14])) return
  // A pillar under a bridge has two floors: the road on top of it, and the one it stands on.
  const floors = Math.abs(ground(e[12], e[14], top - 0.3) - ground(e[12], e[14], low + 0.3)) > 1 ? [top - 0.3, low + 0.3] : [top - 0.3]
  if (floors.every((y) => { const g = ground(e[12], e[14], y); return top < g - 2 || low > g + 3 })) return
  const L = [Math.hypot(e[0], e[2]), Math.hypot(e[8], e[10])]
  if (Math.max(...L) > 260) return
  const [nx, nz] = L.map((l) => (l < 0.5 ? 2 : Math.min(120, Math.ceil(l / 0.8) + 1)))
  const leans = Math.hypot(e[4], e[6]) > 0.3 && Math.abs(e[5]) > 1
  const point = (x, z, g) => {
    const d = levels.some((h) => inside(b, x, g + h, z)) && depth(x, z, g, reach)
    if (d) points.push({ x, z, y: g, best: d.best, at: d.at, lo: low, hi: top })
  }
  let best = 0, at = null
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    if (i && j && i < nx - 1 && j < nz - 1) continue
    let u = (i / (nx - 1) - 0.5) * 0.98, w = (j / (nz - 1) - 0.5) * 0.98
    // The corners around something round are not in it.
    const round = b.t === 'C' ? Math.min(1, 0.49 / Math.hypot(u, w)) : 1
    u *= round
    w *= round
    const x = e[12] + e[0] * u + e[8] * w, z = e[14] + e[2] * u + e[10] * w
    for (const y of floors) {
      if (leans) {
        // Where it is at the height of a bumper.
        const foot = -0.5 * Math.sign(e[5]), g = ground(x + e[4] * foot, z + e[6] * foot, low + 0.5)
        const v = (g + 0.7 - e[13] - e[1] * u - e[9] * w) / e[5]
        point(x + e[4] * v, z + e[6] * v, g)
        continue
      }
      const g = ground(x, z, y)
      for (const [k, n, l, q, from] of [[i, nx, L[0], 0, u], [j, nz, L[1], 8, w]]) {
        if (k && k < n - 1) continue
        const far = (k ? 1 : -1) * (0.5 + 0.2 / (l || 1)) - from, beside = ground(x + e[q] * far, z + e[q + 2] * far, y)
        // One step alone is no wall, a car drives up there.
        if (g - beside > 0.3 && top - beside > 0.5) point(x, z, beside)
      }
      if (!levels.some((h) => inside(b, x, g + h, z))) continue
      const d = depth(x, z, g, reach, best)
      if (d) { best = d.best; at = d.at }
    }
  }
  return at && { best, at, x: e[12], z: e[14], y: e[13], size: [L[0], 2 * hy, L[1]], up: top - at[2], low: low - at[2] }
}
const hex = (r, g, b) => [r, g, b].map((v) => Math.round(255 * Math.sqrt(Math.min(1, v))).toString(16).padStart(2, '0')).join('')
const colour = (o, i) => { const a = o.instanceColor?.array, m = o.material.color || { r: 1, g: 1, b: 1 }; return a ? hex(a[i * 3] * m.r, a[i * 3 + 1] * m.g, a[i * 3 + 2] * m.b) : hex(m.r, m.g, m.b) }
const name = (o) => [o.name, o.material?.name, o.material?.color?.getHexString?.(), o.geometry?.type].filter(Boolean).join('/')
// Cars, trees and the sky are not part of the list. Trunks and lamp posts are in posts.js.
const passing = /^(cars|Traffic|Trees nearby|Trees far|Grass|Petunias|Sky|Wide shadows|Snowfall|Far |turf|shops|Living leaf|Yard|River bank)/
// The houses of a street come and go with its block, so only those around the player are there.
// Their columns, awnings and pipes are looked for stop by stop, see alongStreets().
const housesOf = /^(Kentron · masonry and glazing|Living stone)/
// area: only what stands in there, the houses too.
function things(root, area) {
  const here = (m) => !area || (Math.abs(m.elements[12] - area.x) < area.wide + 20 && Math.abs(m.elements[14] - area.z) < area.wide + 20)
  const { test } = window, skip = new Set()
  for (const list of [test.vehicles, test.cars?.fleet, test.garage, test.people?.crowd]) for (const v of Array.isArray(list) ? list : []) skip.add(v.group || v.body?.group || v.car?.group)
  skip.add(test.player.group)
  const boxes = [], others = []
  root.updateMatrixWorld(true)
  const walk = (o) => {
    if (skip.has(o) || o.isBone || o.userData.moves || passing.test(name(o))) return
    if (o.isMesh && !area && housesOf.test(o.name)) return o.children.forEach(walk)
    // The wheels climb the stones of a kerb, see src/kerbFeel.js.
    if (o.geometry?.attributes.stone) return
    // The boxes that ask the graphics card what is hidden are never drawn. Traffic lights,
    // bins and the like stop cars by themselves, see src/standing.js.
    if (o.isMesh && !o.isSkinnedMesh && !o.userData.stopsCars && [o.material].flat()[0].colorWrite !== false) {
      // What is given a new place in every picture is no wall.
      if (o.isInstancedMesh && o.instanceMatrix.usage !== 35044) return
      if (o.isInstancedMesh && /Box|Cylinder/.test(o.geometry.type)) {
        // Most of them are a metre wide and get their size from the matrix. Some do not.
        const { width, height, depth, radiusTop, radiusBottom } = o.geometry.parameters, round = 2 * Math.max(radiusTop, radiusBottom)
        const m = o.matrixWorld.clone(), id = name(o), size = o.position.clone().set(width ?? round, height, depth ?? round)
        for (let i = 0; i < o.count; i++) {
          o.getMatrixAt(i, m)
          m.premultiply(o.matrixWorld)
          if (!here(m)) continue
          m.scale(size)
          boxes.push({ m: m.elements.slice(), t: o.geometry.type[0], id, c: colour(o, i), o, i, own: o.instanceMatrix.array.slice(16 * i, 16 * i + 16) })
        }
      } else others.push(o)
    }
    o.children.forEach(walk)
  }
  walk(root)
  return { boxes, others }
}
async function scanBoxes(boxes, reach, points) {
  const hits = []
  for (const b of boxes) {
    const more = [], h = box(b, reach, more), see = [b.o.material].flat()[0].transparent || undefined
    for (const q of more) points?.push({ ...q, id: b.id, o: b.o, c: b.c, see })
    if (h) hits.push({ ...h, id: b.id, t: b.t, c: b.c, o: b.o, i: b.i, own: b.own, see, m: Array.from(b.m, (v) => +v.toFixed(3)) })
    await breathe()
  }
  return hits
}
// The game forgets the shape of a house as soon as the graphics card has it, so the search
// would find only the posts of those that were never in the picture. Keep them meanwhile.
function keepShapes(o) {
  let type = o.geometry.attributes.position
  while (!Object.hasOwn(type, 'onUpload')) type = Object.getPrototypeOf(type)
  const { onUpload } = type
  type.onUpload = function () { return this }
  return () => { type.onUpload = onUpload }
}
// A living street lists only the corners it shows at this distance. All of them come in fours.
const four = [0, 1, 2, 0, 2, 3]
const allOf = (o, pos) => /^Living /.test(o.name) && { count: (pos.count / 4) * 6, getX: (i) => Math.floor(i / 6) * 4 + four[i % 6] }
// Everything that is not a plain box: cut its triangles at the height of a bumper.
async function scanShapes(others, reach, area) {
  const outside = (x, z, r = 0) => area && (Math.abs(x - area.x) > area.wide + r || Math.abs(z - area.z) > area.wide + r)
  const hits = [], seen = new Map()
  let a = 0
  for (const o of others) {
    const g = o.geometry, pos = g.attributes.position
    // The walls of the houses are only on the graphics card. The street network has them.
    if (!pos?.array?.length || (g.index && !g.index.array?.length)) continue
    const index = allOf(o, pos) || g.index
    if (!g.boundingSphere) g.computeBoundingSphere()
    const copies = o.isInstancedMesh ? o.count : 1
    if (/Plane|Circle|Ring|Shape/.test(g.type) || /leaves|flower|grass/i.test(name(o))) continue
    const id = name(o)
    for (let c = 0; c < copies; c++) {
      const m = o.matrixWorld.clone()
      if (o.isInstancedMesh) { o.getMatrixAt(c, m); m.premultiply(o.matrixWorld) }
      const e = m.elements, sphere = g.boundingSphere.clone().applyMatrix4(m)
      if (!(sphere.radius < 6000) || outside(sphere.center.x, sphere.center.z, sphere.radius)) continue
      if (sphere.radius < 60) {
        const y = ground(sphere.center.x, sphere.center.z, sphere.center.y)
        if (sphere.center.y - sphere.radius > y + 30 || sphere.center.y + sphere.radius < y - 30) continue
        if (sphere.radius < 2 && (sphere.center.y - sphere.radius > y + 3 || sphere.center.y + sphere.radius < y - 0.5)) continue
      }
      const n = index ? index.count : pos.count
      const P = [0, 1, 2].map(() => [0, 0, 0])
      for (let i = 0; i < n; i += 3) {
        if (!(++a & 511)) await breathe()
        for (let k = 0; k < 3; k++) {
          const v = index ? index.getX(i + k) : i + k, x = pos.getX(v), y = pos.getY(v), z = pos.getZ(v)
          P[k][0] = e[0] * x + e[4] * y + e[8] * z + e[12]
          P[k][1] = e[1] * x + e[5] * y + e[9] * z + e[13]
          P[k][2] = e[2] * x + e[6] * y + e[10] * z + e[14]
        }
        const lo = Math.min(P[0][1], P[1][1], P[2][1]), hi = Math.max(P[0][1], P[1][1], P[2][1])
        if (hi - lo < 0.12) continue
        // Steep faces only: roads and lawns are not walls.
        const ux = P[1][0] - P[0][0], uy = P[1][1] - P[0][1], uz = P[1][2] - P[0][2], vx = P[2][0] - P[0][0], vy = P[2][1] - P[0][1], vz = P[2][2] - P[0][2]
        const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, len = Math.hypot(nx, ny, nz)
        if (len < 1e-5 || Math.abs(ny) > 0.8 * len) continue
        const cx = (P[0][0] + P[1][0] + P[2][0]) / 3, cz = (P[0][2] + P[1][2] + P[2][2]) / 3
        if (outside(cx, cz)) continue
        const g0 = ground(cx, cz, lo + 0.3), slack = Math.hypot(ux, uz) + Math.hypot(vx, vz) > 6 ? 6 : 1
        if (lo > g0 + 1.2 + slack || hi < g0 + 0.36 - slack) continue
        for (const up of [0.5, 0.9]) {
          const cut = []
          for (let k = 0; k < 3; k++) {
            const A = P[k], B = P[(k + 1) % 3]
            // The cut follows the ground at each end of the edge.
            const fa = A[1] - g0 - up, fb = B[1] - g0 - up
            if (fa > 0 !== fb > 0) { const t = fa / (fa - fb); cut.push([A[0] + (B[0] - A[0]) * t, A[2] + (B[2] - A[2]) * t]) }
          }
          if (cut.length !== 2) continue
          const [p, q] = cut, long = Math.hypot(q[0] - p[0], q[1] - p[1]), steps = Math.max(1, Math.ceil(long / 0.8))
          for (let s = 0; s <= steps; s++) {
            const x = p[0] + ((q[0] - p[0]) * s) / steps, z = p[1] + ((q[1] - p[1]) * s) / steps
            const key = Math.round(x * 4) + '|' + Math.round(z * 4)
            if (seen.has(key)) {
              // A trunk is many small faces above each other.
              const h = seen.get(key)
              if (h && lo < h.hi + 0.3 && hi > h.lo - 0.3) { h.lo = Math.min(h.lo, lo); h.hi = Math.max(h.hi, hi) }
              continue
            }
            const gg = ground(x, z, g0 + 0.3)
            if (hi < gg + 0.36 || lo > gg + 1.3) continue
            // On a hillside the ground here is not the ground below the middle of the face.
            // An upright wall does not mind, but a slanted face meets the bumper elsewhere.
            if (Math.abs(gg - g0) * Math.abs(ny) > 0.3 * Math.hypot(nx, nz)) continue
            const d = depth(x, z, gg, reach)
            const h = d && { id, o, c: colour(o, c), see: [o.material].flat()[0].transparent || undefined, x, z, y: gg, best: d.best, at: d.at, lo, hi }
            seen.set(key, h)
            if (h) hits.push(h)
          }
        }
      }
    }
  }
  return hits
}
// A box as pieces that lie flat: a sloping rail is low at one end and high at the other.
function pieces(b) {
  const e = b.m, side = Math.hypot(e[0], e[2]) >= Math.hypot(e[8], e[10])
  const [X, Z] = side ? [[e[0], e[2]], [e[8], e[10]]] : [[e[8], e[10]], [e[0], e[2]]]
  const rise = Math.abs(side ? e[1] : e[9]), n = rise > 0.3 ? Math.ceil(rise / 0.3) : 1
  const angle = Math.atan2(X[1], X[0]), c = Math.cos(angle), s = Math.sin(angle), out = []
  for (let k = 0; k < n; k++) {
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity, low = Infinity, top = -Infinity
    for (const u of [k / n - 0.5, (k + 1) / n - 0.5]) for (const v of [-0.5, 0.5]) for (const w of [-0.5, 0.5]) {
      const [a, d] = side ? [u, w] : [w, u]
      const x = e[0] * a + e[4] * v + e[8] * d, y = e[1] * a + e[5] * v + e[9] * d, z = e[2] * a + e[6] * v + e[10] * d
      const p = x * c + z * s, q = z * c - x * s
      x0 = Math.min(x0, p); x1 = Math.max(x1, p); z0 = Math.min(z0, q); z1 = Math.max(z1, q)
      low = Math.min(low, y + e[13]); top = Math.max(top, y + e[13])
    }
    const p = (x0 + x1) / 2, q = (z0 + z1) / 2
    const o = { x: e[12] + p * c - q * s, z: e[14] + p * s + q * c, w: (x1 - x0) / 2, d: (z1 - z0) / 2, a: angle, low, top }
    if (n > 1) { const g = ground(o.x, o.z, b.at[2] + 0.3); if (low > g + 1.15 || top < g + 0.36) continue }
    out.push(o)
  }
  return out
}
const turn = (a) => { a %= Math.PI; return a < 0 ? a + Math.PI : a }
const area = (o) => o.w * o.d * 4
const corners = (o) => { const c = Math.cos(o.a), s = Math.sin(o.a); return [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => [o.x + a * o.w * c - b * o.d * s, o.z + a * o.w * s + b * o.d * c]) }
const within = (o, x, z, pad) => { const c = Math.cos(o.a), s = Math.sin(o.a), X = x - o.x, Z = z - o.z; return Math.abs(X * c + Z * s) < o.w + pad && Math.abs(Z * c - X * s) < o.d + pad }
function around(a, b) {
  const c = Math.cos(a.a), s = Math.sin(a.a)
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity
  for (const [x, z] of [...corners(a), ...corners(b)]) {
    const p = (x - a.x) * c + (z - a.z) * s, q = (z - a.z) * c - (x - a.x) * s
    x0 = Math.min(x0, p); x1 = Math.max(x1, p); z0 = Math.min(z0, q); z1 = Math.max(z1, q)
  }
  const p = (x0 + x1) / 2, q = (z0 + z1) / 2
  return { x: a.x + p * c - q * s, z: a.z + p * s + q * c, w: (x1 - x0) / 2, d: (z1 - z0) / 2, a: a.a, low: Math.min(a.low, b.low), top: Math.max(a.top, b.top) }
}
// Fewer and bigger boxes: the slats of a bench become one, a rail takes its posts along.
function pack(list, points) {
  const cells = new Map(), key = (x, z) => Math.floor(x / 6) + ',' + Math.floor(z / 6)
  const spots = (o) => { const r = Math.hypot(o.w, o.d) + 0.7, out = []; for (let i = Math.floor((o.x - r) / 6); i <= Math.floor((o.x + r) / 6); i++) for (let j = Math.floor((o.z - r) / 6); j <= Math.floor((o.z + r) / 6); j++) out.push(i + ',' + j); return out }
  const put = (o) => { for (const k of spots(o)) { if (!cells.has(k)) cells.set(k, new Set()); cells.get(k).add(o) } }
  const drop = (o) => { for (const k of spots(o)) cells.get(k)?.delete(o) }
  const near = (o) => new Set(spots(o).flatMap((k) => [...(cells.get(k) || [])]))
  const kept = new Set()
  const holds = (b, o, pad) => b.top > o.top - 0.25 && b.low < o.low + 0.5 && corners(o).every(([x, z]) => within(b, x, z, pad))
  for (let o of list.map((q) => ({ ...q, a: turn(q.a) })).sort((a, b) => area(b) - area(a))) {
    for (let again = true; again; ) {
      again = false
      for (const b of near(o)) {
        if (holds(b, o, 0.12)) { o = null; break }
        const skew = Math.abs(Math.sin(2 * (o.a - b.a)))
        if (skew > 0.05 || Math.abs(b.top - o.top) > 0.3 || Math.abs(b.low - o.low) > 0.7) continue
        const both = around(area(b) >= area(o) ? b : o, area(b) >= area(o) ? o : b)
        // Gaps no wider than a hand's length may close. No car fits in there.
        if (area(both) > area(o) + area(b) + 0.35 * Math.max(Math.min(o.w, o.d), Math.min(b.w, b.d)) * 2 + 0.02) {
          const longer = 2 * Math.max(both.w, both.d), gap = longer - 2 * Math.max(o.w, o.d) - 2 * Math.max(b.w, b.d)
          const inLine = Math.min(both.w, both.d) < Math.max(Math.min(o.w, o.d), Math.min(b.w, b.d)) + 0.04 && gap < 1.2
          const slats = longer < 2 * Math.max(o.w, o.d, b.w, b.d) + 0.1 && 2 * Math.min(both.w, both.d) < 2 * Math.min(o.w, o.d) + 2 * Math.min(b.w, b.d) + 0.45
          if (!inLine && !slats) continue
        }
        kept.delete(b); drop(b)
        o = both; again = true
        break
      }
      if (!o) break
    }
    if (o) { kept.add(o); put(o) }
  }
  // Curved and carved things are a row of posts, a third of a metre apart.
  const posts = [], grid = new Map()
  for (const p of points.map((q) => ({ ...q })).sort((a, b) => b.best - a.best)) {
    if ([...(cells.get(key(p.x, p.z)) || [])].some((b) => within(b, p.x, p.z, 0.15) && b.top > p.hi - 0.3 && b.low < p.lo + 0.6)) continue
    const i = Math.floor(p.x), j = Math.floor(p.z)
    let close = null
    for (let a = -1; a <= 1 && !close; a++) for (let b = -1; b <= 1 && !close; b++)
      close = (grid.get(i + a + ',' + (j + b)) || []).find((q) => Math.hypot(q.x - p.x, q.z - p.z) < 0.32 && Math.abs(q.y - p.y) < 0.6)
    if (close) {
      close.lo = Math.min(close.lo, p.lo)
      close.hi = Math.max(close.hi, p.hi)
      continue
    }
    const k = i + ',' + j
    if (!grid.has(k)) grid.set(k, [])
    grid.get(k).push(p)
    posts.push(p)
  }
  return { boxes: [...kept], posts }
}
// See src/carWalls.js for this shape.
function written({ boxes, posts }) {
  const cm = (v) => Math.round(v * 100), order = (a, b) => Math.floor(a.x / 50) - Math.floor(b.x / 50) || a.z - b.z
  const columns = (rows, steps, n) => Array.from({ length: n }, (_, k) => rows.map((r, i) => r[k] - (i && steps.includes(k) ? rows[i - 1][k] : 0)))
  const up = (v) => Math.ceil(v * 100 - 0.01)
  return {
    boxes: columns([...boxes].sort(order).map((o) => [cm(o.x), cm(o.z), up(o.w), up(o.d), Math.round((turn(o.a) * 1800) / Math.PI), cm(o.low), cm(o.top) - cm(o.low)]), [0, 1, 5], 7),
    posts: columns([...posts].sort(order).map((p) => { const low = Math.max(p.lo, p.y - 0.5); return [cm(p.x), cm(p.z), cm(low), cm(Math.min(p.hi, p.y + 3)) - cm(low)] }), [0, 1, 2], 4),
  }
}
// Plants give way. Everything else that reaches a bumper is hard.
const green = (c) => { const [r, g, b] = [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16)); return g > r && g > b + 8 }
// A tree or a lamp that is drawn in the middle of a street does not close it.
function inLane(h) {
  if (h.size && Math.max(h.size[0], h.size[2]) > 1.2) return false
  return streets.near(h.x, h.z).some((e) => {
    if (!e.street.en) return false
    const t = Math.min(e.length, Math.max(0, (h.x - e.a.x) * e.nx + (h.z - e.a.z) * e.nz))
    return Math.hypot(h.x - e.a.x - e.nx * t, h.z - e.a.z - e.nz * t) < Math.min(e.street.w / 2 - 0.2, 2.75)
  })
}
const soft = (h) => (/Sphere|Icosahedron/.test(h.id) && green(h.c)) || h.see || h.gone || h.moves
const hard = (h) => (h.size ? h.up > 0.35 && h.low < 1.15 : h.hi - h.at[2] > 0.42 && h.lo - h.at[2] < 1.15) && !soft(h) && !inLane(h)
// The game hides what is far, what belongs to winter and what a mission brings along. And a
// barrier arm lifts, a door opens when you come close. So stand next to everything once, and
// see whether it is there and stays where it was.
async function visit(hits) {
  // After a jump the game may need a while for its next picture. Wait for three of them.
  const drawn = async (ms) => {
    const start = performance.now(), { render } = window.test.renderer.info
    let last = render.frame, pictures = 0
    while (pictures < 3 || performance.now() - start < ms) {
      if (performance.now() - start > 20000) throw new Error('The game does not draw. Keep its window open and in front.')
      await new Promise((r) => setTimeout(r, 15))
      if (render.frame !== last) pictures++
      last = render.frame
    }
  }
  const { test } = window, V = test.player.group.position.constructor
  const pose = (o) => (o.updateWorldMatrix(true, false), o.matrixWorld.elements.slice())
  const before = new Map(), sizes = new Map(), seen = new Set(), moved = new Set(), places = new Map()
  // What is built into the ground has no place of its own, or shares it with half a district.
  const fixed = (o) => {
    if (o.geometry.type === 'BufferGeometry' && o.name) return true
    let q = o
    while (q && q.position.lengthSq() < 1e-6 && Math.abs(q.quaternion.w) > 0.99999) q = q.parent
    if (!q) return true
    if (!sizes.has(q)) { let n = 0; q.traverse((c) => c.isMesh && n++); sizes.set(q, n) }
    return sizes.get(q) > 40
  }
  for (const h of hits) {
    if (!before.has(h.o)) before.set(h.o, pose(h.o))
    const k = h.o.id + ',' + Math.floor(h.x / 30) + ',' + Math.floor(h.z / 30)
    if (!places.has(k)) places.set(k, h)
  }
  const all = [...places.values()], stops = []
  for (const h of all) {
    if (/lod/.test(h.id) || fixed(h.o)) continue
    const s = stops.find((s) => Math.hypot(s.x - h.x, s.z - h.z) < 5)
    s ? s.list.push(h.o) : stops.push({ x: h.x, z: h.z, at: h.at, list: [h.o] })
  }
  const go = async ([x, z, y], ms) => {
    if (!test.readyAt({ x, z }) && !await test.travelTo({ x, z })) throw Error('Interrupted survey visit')
    test.warp(new V(x, y, z), 0)
    await drawn(ms)
    for (const h of all) {
      if (seen.has(h.o) || Math.hypot(h.x - x, h.z - z) > 30) continue
      let shown = h.o.material.visible !== false
      for (let q = h.o; q; q = q.parent) if (!q.visible) shown = false
      if (shown) seen.add(h.o)
    }
  }
  for (const { at, list } of stops) {
    await go(at, 400)
    for (const o of list) if (pose(o).some((v, i) => Math.abs(v - before.get(o)[i]) > 0.02)) moved.add(o)
  }
  for (const h of all) if (!seen.has(h.o)) await go(h.at, 150)
  for (const h of hits) {
    if (!seen.has(h.o) && !/lod/.test(h.id)) h.gone = true
    if (moved.has(h.o) || h.own?.some((v, k) => Math.abs(v - h.o.instanceMatrix.array[16 * h.i + k]) > 0.02)) h.moves = true
  }
}
const root = () => { let o = window.test.player.group; while (o.parent) o = o.parent; return o }
async function look(part = 0, parts = 1) {
  const map = await drivable(), { boxes, others } = things(root()), mine = (_, i) => i % parts === part
  const points = [], found = await scanBoxes(boxes.filter(mine), map.reach, points)
  return { map, boxes: found, shapes: points.concat(await scanShapes(others.filter(mine), map.reach)) }
}
const plain = ({ id, x, z, y, best, at, lo, hi }) => ({ id, x: +x.toFixed(3), z: +z.toFixed(3), y, best, at, lo, hi })
const result = (boxes, shapes) => ({ boxes: boxes.filter(hard).flatMap((b) => pieces(b).map((p) => ({ ...p, id: b.id + b.c }))), shapes: shapes.filter(hard).map(plain) })
// What always stands. The work can be shared by several windows, each with its own part.
export async function sights(part = 0, parts = 1) {
  collision.carWall.take('list')
  const { boxes, shapes } = await look(part, parts)
  await visit([...boxes, ...shapes].filter(hard))
  return result(boxes, shapes)
}
// What is there only when you are near, from one stop to the next: the houses along the
// streets, the rails of a bridge, a square that is laid out when somebody comes.
export async function alongStreets(part = 0, parts = 1, wide = 216) {
  const { x0, x1, z0, z1 } = bounds(), stops = [], out = { boxes: [], shapes: [] }, { test } = window, V = test.player.group.position.constructor
  // The active edge list alone would survey just the neighbourhood at startup.
  const hasRoad = (x, z) => {
    const inside = (a, b) => Math.abs((a.x + b.x) / 2 - x) < wide && Math.abs((a.z + b.z) / 2 - z) < wide
    if (!streets.graph) return streets.edges.some(e => inside(e.a, e.b))
    for (const { pts } of streets.graph.roads(x-wide, z-wide, x+wide, z+wide))
      for (let k=1; k<pts.length; k++) if (inside(pts[k-1], pts[k])) return true
    return false
  }
  for (let x = x0 + wide; x < x1 + wide; x += 2 * wide) for (let z = z0 + wide; z < z1 + wide; z += 2 * wide)
    if (hasRoad(x, z)) stops.push([x, z])
  const forget = keepShapes(root().getObjectByProperty('isMesh', true))
  try {
    // A car that only touches a wall is still beside it, as in src/carWalls.js.
    for (const [x, z] of stops.filter((_, i) => i % parts === part)) {
      const at = streets.nearest(x, z, true)
      if (!at || !await test.travelTo(at)) throw Error('Interrupted street survey')
      test.warp(new V(at.x, 0, at.z), 0)
      await settle()
      const area = { x, z, wide }, side = wide + 40, inside = (h) => hard(h) && h.best > 0.25 && Math.abs(h.x - x) <= wide && Math.abs(h.z - z) <= wide
      const map = await drivable({ x0: x - side, x1: x + side, z0: z - side, z1: z + side }), { boxes, others } = things(root(), area)
      const points = [], a = (await scanBoxes(boxes, map.reach, points)).filter(inside), b = points.concat(await scanShapes(others, map.reach, area)).filter(inside)
      await visit([...a, ...b])
      const found = result(a, b)
      out.boxes.push(...found.boxes)
      out.shapes.push(...found.shapes)
    }
  } finally {
    forget()
  }
  return out
}
async function settle() {
  const { test } = window
  // Until nothing new has come for a second.
  for (let n = -1, same = 0, k = 0; same < 8 && k < 160; k++) {
    await new Promise((r) => setTimeout(r, 125))
    const now = test.renderer.info.memory.geometries
    same = now === n ? same + 1 : 0
    n = now
  }
}
function save(made, region) {
  const encoded = written(made)
  const data = region ? replaceWalls(existing, encoded, squareKey(region.i, region.j)) : encoded
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data) + '\n'], { type: 'application/json' }))
  a.download = 'carWalls.json'
  a.click()
  return { boxes: data.boxes[0].length, posts: data.posts[0].length }
}
// Each list counts for the search of the next, so nothing is written down twice.
const count = (made) => collision.carWall.bring('list', [
  ...made.boxes.map((o) => ({ ...o, c: Math.cos(o.a), s: Math.sin(o.a) })),
  ...made.posts.map((p) => ({ x: p.x, z: p.z, w: 0, d: 0, c: 1, s: 0, low: Math.max(p.lo, p.y - 0.5), top: Math.min(p.hi, p.y + 3) })),
])
const joined = (a, b) => ({ boxes: [...a.boxes, ...b.boxes], posts: [...a.posts, ...b.posts] })
export const packed = ({ boxes, shapes }) => pack(boxes, shapes)
export default async function carWalls(region) {
  if (region) {
    const { i, j } = region
    if (!Number.isInteger(i) || !Number.isInteger(j)) throw Error('Expected integer square coordinates')
    const x = (i + 0.5) * squareSide, z = (j + 0.5) * squareSide, wide = squareSide / 2 + 80
    const test = window.test, V = test.player.group.position.constructor
    if (!await test.travelTo({ x, z })) throw Error('Interrupted square survey')
    test.warp(new V(x, ground(x, z), z), 0)
    await settle()
    if (!streets.resident(x, z)) throw Error('Square outside playable area')
    const current = collision.carWall, saved = current.take('list')
    try {
      const { reach } = await drivable({ x0: x - wide, x1: x + wide, z0: z - wide, z1: z + wide })
      const { boxes, others } = things(root(), { x, z, wide })
      const points = [], a = await scanBoxes(boxes, reach, points)
      const b = points.concat(await scanShapes(others, reach, { x, z, wide }))
      await visit([...a, ...b].filter(hard))
      return save(packed(result(a, b)), region)
    } finally {
      current.bring('list', saved)
    }
  }
  const first = packed(await sights())
  count(first)
  return save(joined(first, packed(await alongStreets())))
}
// The present list, and what a car can still get into. found: what several windows have found.
export async function more(found) {
  const { boxes: b, posts: p } = await (await fetch('/src/carWalls.json')).json()
  const sum = (steps) => { let v = 0; return steps.map((s) => (v += s) / 100) }
  const [x, z, low] = [b[0], b[1], b[5]].map(sum), [px, pz, plow] = [p[0], p[1], p[2]].map(sum)
  const present = {
    boxes: x.map((_, i) => ({ x: x[i], z: z[i], w: b[2][i] / 100, d: b[3][i] / 100, a: (b[4][i] * Math.PI) / 1800, low: low[i], top: low[i] + b[6][i] / 100 })),
    posts: px.map((_, i) => ({ x: px[i], z: pz[i], y: plow[i] + 0.5, lo: plow[i], hi: plow[i] + p[3][i] / 100 })),
  }
  return save(joined(present, packed(found ?? (await alongStreets()))))
}

// Unnamed lanes with something across them: can a car still get from one end to the other?
async function detours({ w, x0, z0, level }) {
  const out = []
  const at = (x, z) => {
    const i = Math.round((x - x0) / S), j = Math.round((z - z0) / S)
    let best = -1, d = 9
    for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) {
      const n = i + a + (j + b) * w
      if (!Number.isNaN(level[n]) && Math.hypot(a, b) < d) { d = Math.hypot(a, b); best = n }
    }
    return best
  }
  for (const e of streets.edges) {
    let shut = false
    for (let k = 0.5; k < e.length && !shut; k += 1) {
      const x = e.a.x + e.nx * k, z = e.a.z + e.nz * k, g = ground(x, z)
      shut = collision.carWall(x, z, R, g) && !streets.contact(x, z, R, g) && !streets.solid(x, z, g)
    }
    if (!shut) continue
    const from = at(e.a.x, e.a.z), to = at(e.b.x, e.b.z), far = e.length * 3 + 60
    const steps = new Map([[from, 0]]), queue = [from]
    for (let q = 0; q < queue.length && !steps.has(to); q++) {
      const n = queue[q], s = steps.get(n)
      if (s * S > far) break
      for (const d of [1, -1, w, -w])
        if (!steps.has(n + d) && Math.abs(level[n + d] - level[n]) < 1.1) { steps.set(n + d, s + 1); queue.push(n + d) }
    }
    if (from < 0 || !steps.has(to)) out.push({ name: e.street.en, x: Math.round(e.a.x + e.dx / 2), z: Math.round(e.a.z + e.dz / 2) })
    await breathe()
  }
  return out
}
export async function check() {
  const list = collision.carWall.take('list'), before = await drivable()
  collision.carWall.bring('list', list)
  const { map, boxes, shapes } = await look()
  const open = [...boxes, ...shapes].filter(hard).filter((h) => h.best > 0.25)
  // Parked cars that something new holds from both sides.
  const cars = window.test.vehicles.filter((v) => {
    const { x, z, y } = v.pos, a = Math.PI - v.group.rotation.y
    return [1, -1].every((s) => [0, 1, 2, 3].some((k) => [-1.32, 0, 1.32].some((p) => collision.carWall(x + Math.sin(a) * (p + s * k), z - Math.cos(a) * (p + s * k), R, y))))
  })
  return {
    open: open.map((h) => ({ x: Math.round(h.x), z: Math.round(h.z), deep: h.best, what: h.id })),
    closedGround: ((1 - map.count / before.count) * 100).toFixed(2) + '%',
    closedLanes: await detours(map),
    closedCars: cars.map((v) => ({ name: v.name, x: Math.round(v.pos.x), z: Math.round(v.pos.z) })),
  }
}
