import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { nork, makeNetwork, pins, distance, east, south } from '../src/streets.js'
import {
  lower,
  atScope,
  scope,
  outlook,
  halfTrack,
  tramHeight,
  rotundaId,
  upperId,
  landing,
  here,
  journey,
  first,
  last,
  booth,
  gate,
  atTram,
  doctor,
  supports,
} from '../src/norkPlan.js'
import { elevation } from '../src/elevation.js'
import { ground, tyreSurface } from '../src/terrain.js'
import { ridgeHouse } from '../src/norkHomes.js'
import { yardFace } from '../src/noragyugh.js'
import { checkFront } from './checkFront.js'
import { civicIds } from '../src/civicPlan.js'
const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const net = makeNetwork(data)
function clear(path, name, y = ground(path[0].x, path[0].z)) {
  for (let j = 1; j < path.length; j++) {
    const a = path[j - 1],
      b = path[j],
      n = Math.ceil(distance(a, b) / 0.093) || 1
    for (let k = 0; k <= n; k++) {
      const x = a.x + ((b.x - a.x) * k) / n,
        z = a.z + ((b.z - a.z) * k) / n,
        h = ground(x, z, y)
      const here = name + ' at ' + [x - east, z - south, h]
      assert.ok(!net.solid(x, z, h) && !net.contact(x, z, 0.452, h), here)
      assert.ok(Math.abs(h - y) < 0.325, here)
      y = h
    }
  }
  return y
}

test('Both stations, the hotels and the residential stops have a drive and a clear approach from the road', () => {
  assert.equal(nork.length, 48)
  for (const q of nork) {
    const p = q.lookout || q.walk.at(-1)
    assert.ok(p.visit, q.name)
    const near = net.nearest(p.x, p.z)
    assert.ok(near.d - near.edge.street.w / 2 > 0.49, q.name)
    const anchor = q.curb || q.walk[0],
      drop = net.nearest(anchor.x, anchor.z, false)
    assert.ok(net.route(pins[2], drop).length, q.name)
    clear([drop, ...q.walk], q.name)
    if (q.tram) assert.equal(atTram(q.walk.at(-1)), q.tram)
    if (q.id && q.id !== 10233499344)
      assert.ok(
        net.blocks.some((b) => b.id === q.id),
        q.name,
      )
  }
  assert.equal(atTram(here), null)
  assert.equal(atTram(landing), null)
  assert.equal(atTram(gate), 'down')
  assert.equal(atTram(booth), 'up')
  for (let site of [doctor, ...supports.map(([site]) => site)]) {
    const { x, z } = site.origin
    assert.ok(net.solid(x, z, ground(x, z)))
  }
})
test('The road to the upper station reaches the plateau along Heratsi and Armenakyan', () => {
  const place = landing
  let a = net.nearest(place.x, place.z, false)
  let path = net.route(pins[2], a)
  let names = [],
    len = 0,
    worst = 0
  for (let [i, b] of path.entries()) {
    if (!i) continue
    let a = path[i - 1],
      d = distance(a, b),
      link = a.links?.find((e) => e.to === b)?.edge || a.edge || b.edge
    let name = link.street.en
    if (name && name !== names.at(-1)) names.push(name)
    len += d
    for (let j = 0; j < d; j++) {
      let x = a.x + ((b.x - a.x) * j) / d,
        z = a.z + ((b.z - a.z) * j) / d,
        w = {}
      tyreSurface(x, z, w)
      let g = Math.abs(w.grade * link.nz + w.gradeX * link.nx)
      worst = Math.max(worst, g)
    }
  }

  assert.match(names.join('/'), /Heratsi.*Armenakyan/)
  assert.ok(len > 3500 && len < 4200)
  assert.ok(worst < 0.16, worst + ' along the drive')
  assert.ok(a.d < 7)
  assert.ok(Math.abs(ground(landing.x, landing.z) - 94) < 0.03)
  let max = 0
  for (const e of net.edges)
    if (e.street.en === 'Sero Khanzadyan Street') {
      for (let j = 0; j < e.length; j++) {
        let w = {}
        tyreSurface(e.a.x + j * e.nx, e.a.z + j * e.nz, w)
        max = Math.max(max, Math.abs(e.nx * w.gradeX + e.nz * w.grade))
      }
    }
  assert.ok(max > 0 && max < 0.24, 'Khanzadyan grade ' + max)
})
test('Both cabins slow down before their stops, stay opposite and cross only at mid-span', () => {
  assert.equal(journey(0, false), first)
  assert.ok(Math.abs(journey(1, false) - last) < 1e-8)
  assert.ok(Math.abs(journey(1, true) - first) < 1e-8)
  assert.ok(journey(0.01, false) - first < 0.1)
  assert.ok(last - journey(0.99, false) < 0.1)
  for (let i = 1; i <= 600; i++) {
    const t = i / 600,
      u = journey(t, false),
      v = journey(t, true)
    assert.ok(u > journey((i - 1) / 600, false))
    assert.ok(Math.abs(u + v - first - last) < 1e-7)
    assert.ok(Math.abs(tramHeight(u) - tramHeight(journey((i - 1) / 600, false))) < 0.47)
  }
})
test('The cabin envelope clears the terrain and rooflines on both tracks', () => {
  const tops = net.blocks.filter(
    (b) =>
      b.id !== rotundaId &&
      b.id !== upperId &&
      b.pts.some((p) => {
        let a = lower.local(p.x, p.z)
        return Math.abs(a.z) < 87 && a.x < 581 && a.x > 0
      }),
  )
  let low = [1000],
    land = [1000]
  for (let b of tops) {
    let p = b.pts.map((v) => lower.local(v.x, v.z))
    let h = Math.max(...b.pts.map((a) => elevation(a.x, a.z))) + b.h
    for (let [i, v] of p.entries()) {
      let a = p[(i + 1) % p.length],
        n = Math.ceil(distance(a, v) * 5)
      for (let j = 0; j <= n; j++) {
        let x = v.x + ((a.x - v.x) * j) / n,
          z = v.z + ((a.z - v.z) * j) / n
        if (x < 8 || x > 549 || Math.abs(Math.abs(z) - halfTrack) > 1.28) continue
        for (let d of [-1.67, 0, 1.67]) {
          let c = tramHeight(x + d) - h
          if (c < low[0]) low = [c, b.id, x, z, h]
        }
      }
    }
  }
  for (let x = 10; x < 546; x += 0.4)
    for (let z of [-3.6, -2.4, -1.2, 1.2, 2.4, 3.6]) {
      let p = lower.world(x, z),
        c = tramHeight(x) - ground(p.x, p.z)
      if (c < land[0]) land = [c, x, z]
    }

  assert.ok(land[0] > 4, land.join(' '))
  assert.ok(low[0] > 5 && low[0] < 50, low.join(' '))
})
test('Hillside doors, windows and railings use the surveyed edge depths and local sill heights', () => {
  let count = 0,
    blank = 0
  for (const b of net.blocks) {
    const q = ridgeHouse(b.id, b.profile, b.h)
    if (!q || civicIds.has(b.id)) continue
    assert.equal(b.pts.length, q.edges.length)
    if (!/[123]/.test(q.edges)) {
      blank++
      continue
    }
    let k = 0
    checkFront(b, (_id, primary, w) => {
      const f = yardFace(q, primary, w, k++)
      return f?.depth ? f : null
    })
    count++
  }
  assert.ok(count >= 1714)
  assert.equal(blank, 2)
})

test('The Ararat viewer has a clear approach and a sightline above the roofs', () => {
  const place = nork.find((q) => q.name === 'Ararat lookout')
  assert.ok(atScope(place) && !atScope(landing))
  assert.ok(net.solid(scope.x, scope.z, ground(scope.x, scope.z)))
  const eye = { ...outlook.world(1.13, 2.05), y: ground(scope.x, scope.z) + 1.59 }
  for (let a of [0.16, 0.31, 0.45]) {
    const ray = { x: -Math.sin(a), z: Math.cos(a), y: 0.054 }
    assert.ok(net.rayDistance(eye, ray, 260) > 233, 'ridge blocks angle ' + a)
  }
})
