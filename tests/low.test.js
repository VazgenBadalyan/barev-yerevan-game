import test from 'node:test'
import assert from 'node:assert/strict'
import { city } from './typeBench.js'
import { designs, lowDesign, lowPlan, lowTint } from '../src/types/lowPlan.js'
import { stripes, towerDesigns, towerPlan } from '../src/types/towerPlan.js'
import partly from '../src/types/partly.json' with { type: 'json' }

const { houses, draw, elevation, streets } = await city()
const shared = new Set(partly)
const plain = (s) =>
  !(s.plan || s.cascade || s.prospect || s.court || s.yard || s.kogh || s.laneDesign || s.southern || s.west ||
    s.eastern || s.centralBlock || s.artsBlock || s.riverBlock || s.kocharBlock || s.inside || s.historic)
const ours = (type) => houses.filter(([b, s, t]) => t === type && plain(s) && !shared.has(b.id))
const low = ours('low'),
  tall = ours('tower')
const every = (list, n) => list.filter((_, i) => i % n === 0)
const isGlass = (k) => k >= 48 && k < 57

test('Private houses follow nine designs and no design takes over a district', () => {
  assert.ok(low.length > 11000)
  const count = {}
  for (const [b, s] of low) {
    const d = lowDesign(b.id, s)
    count[d] = (count[d] ?? 0) + 1
  }
  assert.deepEqual(Object.keys(count).sort(), [...designs].sort())
  for (const n of Object.values(count)) assert.ok(n > 150 && n < low.length * 0.3)
})

test('Neighbours never look the same', () => {
  let pairs = 0,
    twins = 0
  const cells = new Map()
  for (const [b, s] of low) {
    const p = b.profile.door,
      key = Math.floor(p.x / 20) + ',' + Math.floor(p.z / 20)
    const plan = lowPlan(b, s)
    const face = [plan.design, plan.kind, plan.wall, plan.tin].join()
    for (const other of cells.get(key) ?? []) {
      pairs++
      if (other === face) twins++
    }
    cells.set(key, [...(cells.get(key) ?? []), face])
  }
  assert.ok(pairs > 2000)
  assert.ok(twins / pairs < 0.004, `${twins} of ${pairs}`)
})

test('A house keeps its look and the far city can ask for the colour of its wall', () => {
  // Where a fact gives the colour, style.tint carries it to the far city.
  for (const [b, s] of every(low.filter(([b]) => b.fact?.wall == null), 400)) {
    const a = { ...lowPlan(b, s), roof: null }
    lowPlan(low[0][0], low[0][1])
    assert.deepEqual({ ...lowPlan(b, s), roof: null }, a)
    assert.equal(lowTint(b.id, s, b.profile), a.wall)
  }
})

test('Private houses cost no more triangles than the plain ones before them', () => {
  // 333 on average before: 142 in panels and 16 boxes.
  let sum = 0,
    n = 0
  for (const [b, s] of every(low, 7)) {
    const { triangles, panels, boxes } = draw(b, s)
    for (const q of panels) assert.ok(q.pts.flat().every(Number.isFinite), String(b.id))
    for (const q of boxes) assert.ok(q.every(Number.isFinite) && Math.min(q[3], q[4], q[5]) > 0, String(b.id))
    sum += triangles
    n++
  }
  assert.ok(sum / n < 333, String(sum / n))
})

test('Doors of private houses stand on the ground, windows above it and under the roof', () => {
  let seen = 0
  for (const [b, s] of every(low, 60)) {
    if (s.formal || s.shop) continue
    const { panels, top, ground } = draw(b, s, [b.profile.front])
    const windows = panels.filter((q) => isGlass(q.kind))
    // A gable has a small window under the ridge.
    const { roof } = lowPlan(b, s)
    const ridge = roof.shape === 'gable' ? roof.pitch : roof.shape === 'sheet' ? 2.6 : 0
    const d = b.profile.door,
      y = elevation(d.x, d.z)
    const isLeaf = ({ pts }) =>
      Math.abs((pts[0][0] + pts[1][0]) / 2 - d.x) < 0.3 &&
      Math.abs((pts[0][2] + pts[1][2]) / 2 - d.z) < 0.3 &&
      Math.abs(pts[0][1] - y) < 0.1 &&
      pts[2][1] - y > 1.9
    for (const q of windows) {
      if (isLeaf(q)) continue // a glazed door reaches down to the step
      const y = q.pts.map((p) => p[1])
      assert.ok(Math.max(...y) < top + 0.05 + ridge, `${b.id} window above the roof`)
      // The custom hall on Baghramyan follows the sloping street at
      // each bay. A single elevation taken at the uphill corner is wrong.
      if (b.yardUse) {
        for (const [x,h,z] of q.pts) assert.ok(h>elevation(x,z)-.1, `${b.id} below the street`)
      } else assert.ok(Math.min(...y) > ground - 0.1, `${b.id} window in the ground`)
    }
    const leaf = panels.some(isLeaf)
    if (leaf) seen++
  }
  assert.ok(seen > 100, String(seen))
})

test('The two mapped storeys at Tsaturyan 34/2 have room below the eaves', () => {
  const [b, s] = low.find(([b]) => b.id === 641816640)
  assert.equal(b.profile.floors, 2)
  const { panels, top } = draw(b, s, [b.profile.front])
  const glass = panels.filter((q) => isGlass(q.kind))
  assert.ok(glass.length)
  for (const panel of glass) assert.ok(panel.pts.every(([, y]) => y <= top + 0.05))
})

test('Outside stairs are solid, stand clear of the roads and leave room to walk past', () => {
  const sites = []
  const register = streets.registerSite
  streets.registerSite = (frame, items) => {
    sites.push(items[0])
    register(frame, items)
  }
  for (const [b, s] of every(low, 5)) draw(b, s)
  streets.registerSite = register
  assert.ok(sites.length > 200, String(sites.length))
  for (const o of sites) {
    assert.ok(streets.solid(o.x, o.z, elevation(o.x, o.z)), 'one walks through the stairs')
    // Half a metre in front of them somebody can stand.
    const x = o.x - Math.sin(o.angle) * (o.d + 0.6),
      z = o.z + Math.cos(o.angle) * (o.d + 0.6)
    assert.ok(!streets.solid(x, z, elevation(x, z)), `closed at ${x} ${z}`)
    const road = streets.nearest(o.x, o.z)
    assert.ok(!road || road.d > road.edge.street.w / 2 + 2, `on the road at ${x} ${z}`)
  }
  // Drawn a second time, a house keeps its stairs and gets no second solid.
  const n = sites.length
  for (const [b, s] of every(low, 5).slice(0, 300)) draw(b, s)
  assert.equal(sites.length, n)
})

test('Towers follow five designs and change along a wall', () => {
  assert.ok(tall.length > 80)
  assert.equal(new Set(tall.map(([b, s]) => towerPlan(b, s).design)).size, towerDesigns.length)
  for (const design of towerDesigns)
    for (let w = 2; w < 90; w += 0.7) {
      const code = stripes(design, w, 3)
      assert.equal(code, [...code].reverse().join(''), `${design} ${w}`)
      assert.ok(!/[sb]{2}/.test(code), `${design} ${w} ${code}`)
    }
})

test('Towers cost less than one and a half times the old ones and are simple from afar', () => {
  let sum = 0
  for (const [b, s] of tall) {
    const { triangles, panels } = draw(b, s)
    for (const q of panels) assert.ok(q.pts.flat().every(Number.isFinite), String(b.id))
    sum += triangles
  }
  assert.ok(sum / tall.length < 13600, String(sum / tall.length))
})

test('Surfaces of different colour do not lie in one plane, where they would flicker', () => {
  let walls = 0
  const bad = []
  for (const [b, s] of [...every(low, 80), ...every(tall, 6)])
    for (const k of b.pts.keys()) {
      const a = b.pts[k],
        c = b.pts[(k + 1) % b.pts.length],
        w = Math.hypot(c.x - a.x, c.z - a.z)
      if (w < 0.05) continue
      walls++
      const u = [(c.x - a.x) / w, (c.z - a.z) / w]
      const flat = draw(b, s, [k]).panels.flatMap(({ pts, kind, tint }) => {
        const x = pts.map((p) => (p[0] - a.x) * u[0] + (p[2] - a.z) * u[1]),
          z = pts.map((p) => (p[2] - a.z) * u[0] - (p[0] - a.x) * u[1])
        // Kinds 0 and 1 are walls that no design of ours has touched.
        if (kind < 2 || Math.max(...z) - Math.min(...z) > 0.001) return []
        return [{ z: z[0], l: Math.min(...x), r: Math.max(...x), lo: Math.max(pts[0][1], pts[1][1]), hi: Math.min(pts[2][1], pts[3][1]), look: kind + tint.map((v) => v.toFixed(2)).join() }]
      })
      const clash = flat.some((p, i) =>
        flat.some(
          (q, j) =>
            j > i &&
            Math.abs(p.z - q.z) < 0.012 &&
            p.look !== q.look &&
            Math.min(p.r, q.r) - Math.max(p.l, q.l) > 0.05 &&
            Math.min(p.hi, q.hi) - Math.max(p.lo, q.lo) > 0.03,
        ),
      )
      if (clash) bad.push(b.id + '/' + k)
    }
  assert.ok(walls > 800)
  assert.ok(bad.length < walls * 0.01, bad.join(' '))
})

test('The eight lower windows of Baghramyan 11 clear the sloping street', () => {
  const [b,s] = houses.find(([b])=>b.id===82683527)
  assert.ok(b.yardUse)
  const {panels,ground} = draw(b,s,[2])
  // One bay is shuttered. Its sill follows the same grade as the glass.
  const glass = panels.filter(q=>(isGlass(q.kind) || q.kind===39 || q.kind===43) && q.pts[0][1]<ground+3)
  assert.equal(glass.length,8)
  for (const q of glass) for (const [x,y,z] of q.pts)
    assert.ok(y-elevation(x,z)>.8)
})
