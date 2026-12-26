// Finds the ground where the game already shows something of its own: courts,
// monuments, kiosks, visits, parked cars. The yards (src/yardPlan.js) stay out of
// it. Writes src/yardKeep.json, squares of four metres. Run it again after a new
// place was built by hand:
//   node tools/yardKeep.mjs [address of the running game]
// Needs playwright-core, here or in ideas/run.
import { createRequire } from 'node:module'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { makeNetwork, east, south } from '../src/streets.js'
import { neighborhoodCars } from '../src/parkingPlan.js'
import { hill, yard } from '../src/sites.js'
import { khanjyan } from '../src/kentronWorksPlan.js'
import { lakeCentre } from '../src/northPlan.js'
import { centre } from '../src/republicPlan.js'

const root = fileURLToPath(new URL('../', import.meta.url))
const address = process.argv[2] || 'http://localhost:5199'
const cell = 4
const cells = new Set()
const inMap = (x, z) => x < -1250 && x > -11000 && z > -5000 && z < 8500
const mark = (x, z) => inMap(x, z) && cells.add(Math.floor(x / cell) * 10000 + Math.floor(z / cell))
function disc(x, z, r) {
  for (let i = Math.floor((x - r) / cell); i <= Math.floor((x + r) / cell); i++)
    for (let j = Math.floor((z - r) / cell); j <= Math.floor((z + r) / cell); j++) {
      const dx = Math.max(0, Math.abs((i + 0.5) * cell - x) - cell / 2),
        dz = Math.max(0, Math.abs((j + 0.5) * cell - z) - cell / 2)
      if (dx * dx + dz * dz < r * r) mark((i + 0.5) * cell, (j + 0.5) * cell)
    }
}
function strip(a, b, r) {
  const n = Math.ceil(Math.hypot(a.x - b.x, a.z - b.z) / 2) || 1
  if (n > 150) return
  for (let k = 0; k <= n; k++) disc(a.x + ((b.x - a.x) * k) / n, a.z + ((b.z - a.z) * k) / n, r)
}
const net = makeNetwork(JSON.parse(readFileSync(root + 'public/map/kentron.json')))

// Every visit, look-out and mission place that a plan exports.
let places = 0
const seen = new Set()
function visit(o, depth) {
  if (!o || typeof o !== 'object' || seen.has(o) || depth > 5) return
  seen.add(o)
  if (Array.isArray(o)) {
    if (o.length < 3000) for (const q of o) visit(q, depth + 1)
    return
  }
  if (Number.isFinite(o.x) && Number.isFinite(o.z)) {
    const x = o.x > -1250 ? o.x + east : o.x,
      z = o.x > -1250 ? o.z + south : o.z
    if (o.walk || o.name || o.hy || o.visit || Number.isFinite(o.yaw)) {
      disc(x, z, 8)
      places++
    }
  }
  if (Array.isArray(o.walk))
    for (const [k, q] of o.walk.entries()) {
      if (!Number.isFinite(q?.x)) continue
      disc(q.x, q.z, 8)
      if (k) strip(o.walk[k - 1], q, 3)
    }
  for (const k in o) if (typeof o[k] === 'object') visit(o[k], depth + 1)
}
for (const file of readdirSync(root + 'src').filter((f) => f.endsWith('.js') && !/^yard(Life|Paint|Cars|Shapes)/.test(f))) {
  try {
    const m = await import('../src/' + file)
    for (const k in m) if (k !== 'streets') visit(m[k], 0)
  } catch {} // a file that needs the browser
}
for (const g of net.gardens) for (const q of g.walk) disc(q.x, q.z, 8)
for (const c of neighborhoodCars((_, x, z) => ({ x, z }), net)) disc(c.x, c.z, 4)
// The sights keep their whole ground, also where it is only paving.
for (const [x, z, r] of [
  [centre.x, centre.z, 175],
  [lakeCentre.x, lakeCentre.z, 75],
  [east - 28, south + 66, 125], // Opera
  [east + 764, south - 1129, 95], // Mother Armenia
  [east + 148, south - 1206, 70], // Monument over the Cascade
  [east - 161 + 322, south + 356, 90], // Aznavour Square
])
  disc(x, z, r)
for (let z = -345; z <= 200; z += 4) for (let x = -48; x <= 48; x += 4) { const p = hill.world(x, z); mark(p.x, p.z) }
for (let z = 8; z <= 100; z += 4) for (let x = 20; x <= 400; x += 4) { const p = yard.world(x, z); mark(p.x, p.z) }
for (const p of khanjyan.pts) disc(p.x, p.z, 34)
console.log('places', places, 'cells', cells.size)

// What stands in the scene outside the city tiles. Moving things are somewhere
// else after each jump, so only what is there all three times counts.
const require = createRequire(root + 'ideas/run/')
const { chromium } = require('playwright-core')
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
let still
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 400 } })
  // The game may have loaded its files with a version in their address. Another
  // address would be another, empty scene.
  await page.addInitScript(() => performance.setResourceTimingBufferSize(9000))
  await page.goto(address + '/?start=aram-54', { waitUntil: 'commit' })
  await page.waitForFunction(() => window.test?.state, null, { timeout: 90000 })
  for (const [x, z] of [[-5738, 3219], [-7290, 960], [-4150, 3390]]) {
    await page.evaluate(([x, z]) => test.warp(test.point(x, z), 0), [x, z])
    await page.waitForTimeout(5000)
    const list = await page.evaluate(async (cell) => {
      const same = (path) => performance.getEntriesByType('resource').map((q) => q.name).find((q) => q.includes(path)) ?? path
      const { scene } = await import(same('/src/engine.js'))
      const { elevation } = await import(same('/src/elevation.js'))
      const out = new Set(),
        heights = new Map()
      const add = (x, y, z) => {
        if (!(x < -1250 && x > -11000 && z > -5000 && z < 8500)) return
        const i = Math.floor(x / cell), j = Math.floor(z / cell), key = i * 10000 + j
        if (out.has(key)) return
        let h = heights.get(key)
        if (h === undefined) heights.set(key, (h = elevation((i + 0.5) * cell, (j + 0.5) * cell)))
        if (y > h + 0.3 && y < h + 6) out.add(key)
      }
      scene.updateMatrixWorld(true)
      const tile = (o) => o.children?.some((c) => {
        const b = c.isMesh && c.geometry?.attributes?.position && (c.geometry.boundingBox ?? (c.geometry.computeBoundingBox(), c.geometry.boundingBox))
        return b && Math.abs(b.max.x - b.min.x - 144) < 2 && Math.abs(b.max.z - b.min.z - 144) < 2
      })
      const walk = (o) => {
        if (o.isSkinnedMesh || o.isLight || o.isCamera || o.isSprite || o.isPoints) return
        if (o.name?.startsWith('Yard')) return
        if (o.isInstancedMesh && o.geometry?.attributes?.position) {
          const g = o.geometry
          if (!g.boundingBox) g.computeBoundingBox()
          const b = g.boundingBox, m = o.matrixWorld.clone(), t = o.matrixWorld.clone(), v = b.min.clone()
          for (let i = 0; i < o.count; i++) {
            o.getMatrixAt(i, m)
            t.multiplyMatrices(o.matrixWorld, m)
            const ax = Math.hypot(t.elements[0], t.elements[1], t.elements[2]) * (b.max.x - b.min.x)
            const az = Math.hypot(t.elements[8], t.elements[9], t.elements[10]) * (b.max.z - b.min.z)
            const nx = Math.min(30, Math.ceil(ax / 2)) || 1, nz = Math.min(30, Math.ceil(az / 2)) || 1
            for (let p = 0; p <= nx; p++) for (let q = 0; q <= nz; q++) for (const r of [0, 0.5, 1]) {
              v.set(b.min.x + ((b.max.x - b.min.x) * p) / nx, b.min.y + (b.max.y - b.min.y) * r, b.min.z + ((b.max.z - b.min.z) * q) / nz).applyMatrix4(t)
              add(v.x, v.y, v.z)
            }
          }
        } else if (o.isMesh && o.geometry?.attributes?.position) {
          const p = o.geometry.attributes.position, e = o.matrixWorld.elements
          for (let i = 0; i < p.count; i++) {
            const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
            add(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14])
          }
        }
        for (const c of o.children) walk(c)
      }
      // The houses of the map and the plain far ones are known already.
      const houses = (o) => /^(Living cars|Far city)/.test(o.name) || o.children?.some((c) => c.name.startsWith('Kentron · masonry'))
      for (const o of scene.children) if (!tile(o) && !houses(o)) walk(o)
      return [...out]
    }, cell)
    console.log('seen from', x, z, list.length)
    const now = new Set(list)
    if (!list.length) throw new Error('The game shows nothing. Start it again and try once more.')
    still = still ? new Set([...still].filter((k) => now.has(k))) : now
  }
} finally {
  await browser.close()
}
for (const k of still) cells.add(k)
// Narrow gaps between designed things belong to them.
for (const step of [1, 10000])
  for (const k of [...cells])
    for (const n of [2, 3]) if (cells.has(k + n * step)) for (let q = 1; q < n; q++) cells.add(k + q * step)
// Cells that lie inside a house need no note.
const rows = new Map()
for (const k of cells) {
  const a = Math.floor(k / 10000), j = k - a * 10000
  // The south count may be negative: undo the borrow of the key.
  const [u, v] = j > 5000 ? [a + 1, j - 10000] : [a, j]
  const inside = [0.02, 0.5, 0.98].every((p) => [0.02, 0.5, 0.98].every((q) => net.solid((u + p) * cell, (v + q) * cell)))
  if (inside) continue
  if (!rows.has(v)) rows.set(v, [])
  rows.get(v).push(u)
}
// Each row: south, then pairs of gap and length of the runs from west to east.
const out = [...rows].sort((a, b) => a[0] - b[0]).map(([v, list]) => {
  list.sort((a, b) => a - b)
  const runs = []
  let at = -2750, from = list[0], to = list[0]
  for (const u of [...list.slice(1), Infinity]) {
    if (u === to + 1) { to = u; continue }
    runs.push(from - at, to - from + 1)
    at = to + 1
    from = to = u
  }
  return [v, ...runs]
})
writeFileSync(root + 'src/yardKeep.json', '{"cell":' + cell + ',"west":-2750,"rows":[\n' + out.map((r) => JSON.stringify(r)).join(',\n') + '\n]}\n')
console.log('kept', [...rows.values()].reduce((s, r) => s + r.length, 0), 'cells')
