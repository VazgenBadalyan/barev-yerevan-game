// The land between the houses: trees, plots, car rows and the picture of the ground.
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { elevation } from '../src/elevation.js'
import { keys } from '../src/groundCover.js'
import { onPlot, paintLand } from '../src/openLand.js'
import { asphaltLimit, onAsphalt } from '../src/openLandGround.js'
import { greenness, openTrees, useAt } from '../src/openLandTrees.js'
import { east, insidePolygon, makeNetwork, size, south } from '../src/streets.js'
import { paving } from '../src/treePlan.js'
import { designed, planYard } from '../src/yardPlan.js'

const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
const tileOf = (x, z) => [Math.floor(x / size), Math.floor(z / size)]
// One tile and its neighbours in each kind of quarter.
const quarters = {
  aresh: [-5940, 6610], erebuni: [-5540, 5610], nora: [-7840, 4960], kanaker: [-4340, -690], sevak: [-5950, 300],
  zeytun: [-4640, 810], arabkir: [-7340, 510], kond: [-7140, 3340], buzand: [-5960, 3950], nork: [-3400, 2500], works: [-6900, 6100],
}
const tiles = Object.values(quarters).flatMap(([x, z]) => {
  const [i, j] = tileOf(x, z)
  return [[i, j], [i + 1, j], [i, j + 1], [i - 1, j - 1]]
})
const trees = tiles.map(([i, j]) => openTrees(net, i, j, net.features(i, j), { hard: paving(net, i, j) })),
  plans = tiles.map(([i, j]) => planYard(net, i, j))
const inPlot = (pts, x, z) => insidePolygon(pts.map(([a, b]) => ({ x: a, z: b })), x, z)

test('the land has the use of the houses around it', () => {
  for (const [name, use] of [['aresh', 'garden'], ['nora', 'garden'], ['erebuni', 'garden'], ['sevak', 'yard'], ['zeytun', 'yard']]) {
    const [x, z] = quarters[name],
      count = {}
    for (let a = -90; a <= 90; a += 15) for (let b = -90; b <= 90; b += 15) count[useAt(net, x + a, z + b)] = (count[useAt(net, x + a, z + b)] ?? 0) + 1
    assert.equal(Object.entries(count).sort((a, b) => b[1] - a[1])[0][0], use, `${name}: ${JSON.stringify(count)}`)
  }
  // Nork 5th Street now has houses with gardens. Keep an empty hillside probe too.
  assert.equal(useAt(net, -3300, 2600), 'garden')
  assert.equal(useAt(net, -2600, 4600), 'open')
})

test('trees stand off the roads, the paths, the walls and the ways to the doors', () => {
  const wrong = []
  let many = 0
  for (const [k, list] of trees.entries()) {
    const items = net.features(...tiles[k])
    for (const [x, z, h, kind] of list) {
      many++
      assert.ok(h > 2 && h < 18 && Number.isInteger(kind))
      if (net.solid(x, z) || net.contact(x, z, 1)) wrong.push(['wall', x, z])
      for (const e of net.near(x, z)) {
        const t = Math.max(0, Math.min(e.length, (x - e.a.x) * e.nx + (z - e.a.z) * e.nz))
        if (Math.hypot(x - e.a.x - t * e.nx, z - e.a.z - t * e.nz) < e.street.w / 2 + 2.6) wrong.push(['road', x, z])
      }
      for (const f of items) {
        if (f.type === 'park' && insidePolygon(f.pts, x, z)) wrong.push(['park', x, z])
        for (const q of [...(f.profile?.entrances ?? []), f.profile?.door, f.profile?.gate])
          if (Number.isFinite(q?.nx) && Math.abs((x - q.x) * q.nz - (z - q.z) * q.nx) < 1.4 && (x - q.x) * q.nx + (z - q.z) * q.nz > 0 && (x - q.x) * q.nx + (z - q.z) * q.nz < 7) wrong.push(['door', x, z])
      }
    }
  }
  assert.ok(many > 1200, `${many} trees`)
  assert.deepEqual(wrong.slice(0, 4), [], `${wrong.length} wrong`)
})

test('the far city plants the same trees, on every visit', () => {
  for (const [k, [i, j]] of tiles.entries()) {
    const far = new Set(openTrees(net, i, j).map(String))
    for (const t of trees[k]) assert.ok(far.has(String(t)))
    if (k % 6 === 0) assert.deepEqual(openTrees(net, i, j).map(String), [...far])
  }
})

test('there are more trees where the satellite sees green', () => {
  const at = { bare: [0, 0], green: [0, 0] }
  for (const [k, [i, j]] of tiles.entries()) {
    let sum = 0
    for (let a = 0.1; a < 1; a += 0.2) for (let b = 0.1; b < 1; b += 0.2) sum += greenness((i + a) * size, (j + b) * size) / 25
    const row = at[sum > 0.2 ? 'green' : 'bare']
    row[0] += trees[k].length
    row[1]++
  }
  assert.ok(at.green[0] / at.green[1] > 1.5 * (at.bare[0] / at.bare[1]), JSON.stringify(at))
})

test('plots, beds and car parks keep off roads, paths, houses and places built by hand', () => {
  const count = {},
    wrong = []
  for (const [k, p] of plans.entries()) {
    const items = net.features(...tiles[k])
    for (const q of p.ground) {
      count[q.kind] = (count[q.kind] ?? 0) + 1
      const [a, b, c, d] = q.pts
      for (let u = 0.1; u < 1; u += 0.2)
        for (let v = 0.2; v < 1; v += 0.2) {
          const x = (a[0] * (1 - u) + b[0] * u) * (1 - v) + (d[0] * (1 - u) + c[0] * u) * v,
            z = (a[1] * (1 - u) + b[1] * u) * (1 - v) + (d[1] * (1 - u) + c[1] * u) * v
          if (designed(x, z)) wrong.push(['hand', x, z])
          if (q.kind === 'soil') for (const e of net.near(x, z)) {
            const t = Math.max(0, Math.min(e.length, (x - e.a.x) * e.nx + (z - e.a.z) * e.nz))
            if (Math.hypot(x - e.a.x - t * e.nx, z - e.a.z - t * e.nz) < e.street.w / 2) wrong.push(['road', x, z])
          }
          if (items.some((f) => f.type === 'block' && insidePolygon(f.pts, x, z)) && !net.solid(x, z)) wrong.push(['house', x, z])
          assert.ok(onPlot(x, z) || Math.floor(x / size) !== p.i || Math.floor(z / size) !== p.j)
        }
    }
    for (const [x, z] of p.plants) if (net.solid(x, z)) wrong.push(['plant', x, z])
  }
  assert.ok(count.soil > 300 && count.asphalt > 20, JSON.stringify(count))
  assert.deepEqual(wrong.slice(0, 4), [], `${wrong.length} wrong`)
})

test('neighbours get different fences and every plot has a way in', () => {
  const kinds = new Set(plans.flatMap((p) => p.fences.map((f) => f.kind)))
  for (const kind of ['mesh', 'sheet', 'block', 'stone']) assert.ok(kinds.has(kind), kind)
  // Walk over the densest tiles: what was open before the plots is not walled in.
  for (const p of plans.toSorted((a, b) => b.fences.length - a.fences.length).slice(0, 3)) {
    const step = 0.8, n = Math.round(size / step), free = new Uint8Array(n * n), seen = new Uint8Array(n * n)
    const cells = new Map()
    for (const o of p.solids) for (let a = Math.floor((o.x - 5) / 12); a <= Math.floor((o.x + 5) / 12); a++) for (let b = Math.floor((o.z - 5) / 12); b <= Math.floor((o.z + 5) / 12); b++) {
      const key = a * 65536 + b
      if (!cells.has(key)) cells.set(key, [])
      cells.get(key).push(o)
    }
    const hit = (x, z) => (cells.get(Math.floor(x / 12) * 65536 + Math.floor(z / 12)) ?? []).some((o) => {
      const c = Math.cos(o.angle), s = Math.sin(o.angle), u = (x - o.x) * c + (z - o.z) * s, v = (z - o.z) * c - (x - o.x) * s
      return Math.abs(u) < o.w + 0.35 && Math.abs(v) < o.d + 0.35
    })
    const list = []
    let open = 0
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) {
      const x = p.i * size + (a + 0.5) * step, z = p.j * size + (b + 0.5) * step
      if (net.solid(x, z, elevation(x, z)) || net.contact(x, z, 0.35, elevation(x, z)) || hit(x, z)) continue
      free[b * n + a] = 1
      open++
    }
    const start = (k) => free[k] && !seen[k] && ((seen[k] = 1), list.push(k))
    for (let a = 0; a < n; a++) start(a), start(n * (n - 1) + a), start(a * n), start(a * n + n - 1)
    for (const e of net.edges) for (let t = 0; t < e.length; t++) {
      const a = Math.floor((e.a.x + e.nx * t - p.i * size) / step), b = Math.floor((e.a.z + e.nz * t - p.j * size) / step)
      if (a >= 0 && b >= 0 && a < n && b < n) start(b * n + a)
    }
    for (const k of list) {
      const a = k % n
      if (a) start(k - 1)
      if (a < n - 1) start(k + 1)
      if (k >= n) start(k - n)
      if (k < n * (n - 1)) start(k + n)
    }
    assert.ok(list.length > open * 0.97, `${list.length} of ${open} squares can be reached at ${p.i}, ${p.j}`)
  }
})

test('old asphalt lies in the yards of flats, seldom in gardens, never where it is green', () => {
  const share = (x, z) => {
    let hard = 0, all = 0
    for (let a = -140; a <= 140; a += 7) for (let b = -140; b <= 140; b += 7) all++, (hard += onAsphalt(net, x + a, z + b, east, south))
    return hard / all
  }
  const yards = (share(...quarters.sevak) + share(...quarters.zeytun)) / 2,
    gardens = (share(...quarters.aresh) + share(...quarters.nora)) / 2
  assert.ok(yards > 0.15 && yards < 0.85, `yards ${yards}`)
  assert.ok(gardens < yards * 0.6, `gardens ${gardens}, yards ${yards}`)
  assert.equal(onAsphalt(net, -3300, 2600, east, south), false)
  assert.ok(asphaltLimit(0, 1, 0, 0.6) > asphaltLimit(0, 1, 0, 0.1) + 0.3)
})

test('the colours of beds and car parks are read as earth, leaves and asphalt', () => {
  const linear = (hex) => [1, 3, 5].map((k) => {
    const v = parseInt(hex.slice(k, k + 2), 16) / 255
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  const used = { fill: new Set(), stroke: new Set() },
    pen = { beginPath() {}, moveTo(x, z) { assert.ok(Number.isFinite(x + z)) }, lineTo() {}, closePath() {}, fill() { used.fill.add(this.fillStyle) }, stroke() { used.stroke.add(this.strokeStyle) } }
  for (const p of plans) paintLand(pen, p, keys)
  for (const hex of [...used.fill, ...used.stroke]) {
    const [r, g, b] = linear(hex),
      whole = r + g + b,
      yard = (Math.min(r, b) - g) / whole > 0.045,
      road = (b * 1.06 - r) / whole > 0.014
    assert.ok(yard || road, hex)
  }
  const dug = (hex) => { const [r, g, b] = linear(hex); return (r - b) / (r + g + b) }
  assert.ok(dug(keys.soil) > 0.1 && dug(keys.crop) > 0.1 && dug(keys.yard) < 0.05)
  // Distant tiles have small pictures: no rows there.
  const far = { ...pen, stroke() { assert.notEqual(this.strokeStyle, keys.crop) } }
  for (const p of plans) paintLand(far, p, keys, false)
})
