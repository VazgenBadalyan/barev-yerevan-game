import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync, statSync } from 'node:fs'
import map from '../public/map/kentron.json' with { type: 'json' }
import data from '../src/missingHouses.json' with { type: 'json' }
import { fenceHeight, workSites, nextSite } from '../src/missingHouses.js'
import facts from '../src/houseFacts/missing.js'
import { makeNetwork, insidePolygon } from '../src/streets.js'
import { addressIndex, key } from '../src/address.js'
import { elevation } from '../src/elevation.js'
import { carWall } from '../src/carWalls.js'
import { drawTower, tower, towards, feet, footLevels } from '../src/missingHousesTower.js'

const net = makeNetwork(map)
const sites = [...workSites]

test('A phone can draw one visible building site at a time after a street change', () => {
  const [a, b] = sites
  const { x, z } = b.yards[0].pts[0]
  const waiting = [a, b]
  assert.equal(nextSite(waiting, x, z, 0), undefined)
  assert.equal(nextSite(waiting, x, z, 0.1), b)
  assert.deepEqual(waiting, [a])
  assert.equal(nextSite(waiting, x, z, Infinity), a)
  assert.equal(nextSite(waiting, x, z, Infinity), undefined)
})

const byId = new Map()
for (const b of net.blocks) byId.set(b.id, [...(byId.get(b.id) ?? []), b])
// Points every 40 cm along a closed line, with the wall they belong to.
function* along(pts, step = 0.4) {
  for (const [i, a] of pts.entries()) {
    const b = pts[(i + 1) % pts.length],
      n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / step)
    for (let k = 0; k < n; k++) yield { x: a.x + ((b.x - a.x) * k) / n, z: a.z + ((b.z - a.z) * k) / n, i }
  }
}
// How far a point lies inside an outline, below zero outside.
function depth(pts, x, z) {
  let d = Infinity
  for (const [i, a] of pts.entries()) {
    const b = pts[(i + 1) % pts.length],
      dx = b.x - a.x,
      dz = b.z - a.z,
      t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)))
    d = Math.min(d, Math.hypot(x - a.x - dx * t, z - a.z - dz * t))
  }
  return insidePolygon(pts, x, z) ? d : -d
}

test('All 86 building sites of OpenStreetMap are judged, and the list stays small', () => {
  assert.match(data.credit, /OpenStreetMap contributors, ODbL/)
  const total = ['src/missingHouses.json', 'src/missingHouses.js', 'src/houseFacts/missing.js'].reduce((s, f) => s + statSync(new URL('../' + f, import.meta.url)).size, 0)
  assert.ok(total < 60000, total + ' bytes')
  // Six houses more were drawn by the mappers after our map had been made.
  const later = data.houses.filter(([id]) => id > 1596000000)
  assert.equal(data.houses.length - later.length + data.sites.length, 86)
  const ids = [...data.houses, ...data.sites].map(([id]) => id)
  assert.equal(new Set(ids).size, ids.length)
  const old = new Set(map.blocks.map(([id]) => id))
  for (const id of ids) assert.ok(!old.has(id), id + ' stands in the map already')
})

test('Finished houses stand in the city like all others, with the floors that are mapped', () => {
  const mapped = { 82669120: 19, 795505107: 12, 167286757: 8, 627503893: 8, 48206683: 5, 678730204: 3, 441598508: 1, 441598509: 1, 469946152: 1 }
  for (const [id, , , use] of data.houses) {
    const [b, ...more] = byId.get(id)
    assert.equal(more.length, 0)
    const { floors, door } = b.profile
    assert.equal(b.profile.use, use)
    if (mapped[id]) assert.equal(floors, mapped[id], String(id))
    assert.ok(b.h / floors > 2.4 && b.h / floors < 5.5, `${id}: ${b.h} m, ${floors} floors`)
    assert.ok(!b.custom, 'ordinary walls, far city included')
    // The door looks out of the house.
    assert.ok(!insidePolygon(b.pts, door.x + door.nx * 0.3, door.z + door.nz * 0.3), String(id))
    const middle = b.pts.reduce((m, p) => ({ x: m.x + p.x / b.pts.length, z: m.z + p.z / b.pts.length }), { x: 0, z: 0 })
    if (insidePolygon(b.pts, middle.x, middle.z)) assert.ok(net.solid(middle.x, middle.z, elevation(middle.x, middle.z)))
  }
})

test('A building site is a solid frame behind a solid fence, and one can fly over it', () => {
  assert.equal(sites.length, 58)
  for (const { id, state, rings, yards, built, planned, top } of sites) {
    assert.ok(built <= planned, String(id))
    assert.ok(state !== 'closing' || built === planned, 'walls go in when all floors stand: ' + id)
    for (const { pts, low, high, top: roof, levels } of rings) {
      // On a slope the frame has floors below, the slab of a pit is only a terrace.
      assert.ok(roof > high && (state === 'pit' || levels[0] - low < 3.9), String(id))
      for (const p of along(pts, 2)) assert.ok(net.contact(p.x, p.z, 0.3, elevation(p.x, p.z)), String(id))
    }
    for (const { pts } of yards)
      for (const { x, z } of along(pts)) {
        const y = elevation(x, z)
        assert.ok(net.contact(x, z, 0.3, y), String(id))
        assert.ok(net.contact(x, z, 0.3, y + fenceHeight - 0.2), String(id))
      }
    // Every part of the frame stands inside a fence.
    for (const { pts } of rings) for (const p of pts) assert.ok(yards.some((y) => depth(y.pts, p.x, p.z) > -0.12), String(id))
    const { pts } = rings[0],
      x = pts.reduce((n, p) => n + p.x / pts.length, 0),
      z = pts.reduce((n, p) => n + p.z / pts.length, 0)
    assert.ok(!net.contact(x, z, 0.3, top + 6) && !net.solid(x, z, top + 6), 'free air above ' + id)
  }
})

test('No site and no new house takes away a carriageway, a mapped path or a neighbour', () => {
  const plots = [
    ...sites.flatMap((s) => s.yards.map(({ pts }) => ({ id: s.id, pts }))),
    ...data.houses.map(([id]) => ({ id, pts: byId.get(id)[0].pts })),
  ]
  // Lanes that lead to a site end at its fence.
  const ways = new Map()
  for (const { a, b } of net.edges) for (const v of [a, b]) ways.set(v, (ways.get(v) ?? 0) + 1)
  for (const { id, pts } of plots)
    for (const { x, z } of along(pts, 1.5))
      for (const e of net.near(x, z)) {
        const s = (x - e.a.x) * e.nx + (z - e.a.z) * e.nz
        if ((s < 4 && ways.get(e.a) === 1) || (s > e.length - 4 && ways.get(e.b) === 1)) continue
        const t = Math.max(0, Math.min(e.length, s)),
          d = Math.hypot(x - e.a.x - t * e.nx, z - e.a.z - t * e.nz)
        assert.ok(d > e.street.w / 2 - 0.05, `${id} stands ${(e.street.w / 2 - d).toFixed(2)} m in a street ${e.street.en}`)
      }
  // Paths of the map: nobody runs into a fence in the middle of one.
  for (const [, c] of map.paths)
    for (let i = 0; i + 3 < c.length; i += 2) {
      const a = { x: c[i] / 10 - 6000, z: c[i + 1] / 10 + 3000 },
        b = { x: c[i + 2] / 10 - 6000, z: c[i + 3] / 10 + 3000 },
        n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z))
      for (const { id, pts } of plots) {
        if (Math.hypot(pts[0].x - a.x, pts[0].z - a.z) > n + 160) continue
        for (let k = 0; k <= n; k++) {
          const deep = depth(pts, a.x + ((b.x - a.x) * k) / n, a.z + ((b.z - a.z) * k) / n),
            end = (i === 0 && k < 2) || (i + 5 > c.length && k > n - 2)
          assert.ok(deep < (end ? 0.75 : 0.3), `a path runs ${deep.toFixed(2)} m into ${id}`)
        }
      }
    }
  const mine = new Set(plots.map((p) => p.id))
  for (const { id, pts } of plots) {
    const { x, z } = pts[0]
    for (const o of net.blocks) {
      if (mine.has(o.id) || Math.hypot(o.pts[0].x - x, o.pts[0].z - z) > 200) continue
      for (const p of o.pts) assert.ok(depth(pts, p.x, p.z) < 0.35, `${o.id} reaches into ${id}`)
      for (const p of pts) assert.ok(depth(o.pts, p.x, p.z) < 0.35, `${id} reaches into ${o.id}`)
    }
  }
})

test('A crane swings over its site and over all roofs in reach', () => {
  const cranes = sites.filter((s) => s.crane)
  assert.ok(cranes.length >= 25)
  for (const { id, crane, top, state } of cranes) {
    assert.ok(['frame', 'closing', 'pit'].includes(state))
    assert.ok(crane.level > top + 9, String(id))
    assert.ok(Math.abs(crane.ground - elevation(crane.x, crane.z)) < 1e-6)
    for (const b of net.blocks)
      if (b.pts.some((p) => Math.hypot(p.x - crane.x, p.z - crane.z) < crane.reach)) {
        const roof = Math.max(...b.pts.map((p) => elevation(p.x, p.z))) + b.h
        assert.ok(crane.level > roof + 2, `the arm of ${id} meets ${b.id}`)
      }
  }
})

test('The search finds the sites and new houses that have a number', () => {
  const { matches, locate } = addressIndex(net)
  for (const name of ['Rostom Street 30', 'Hanrapetutyan Street 46', 'Azatutyan Avenue 26/1', 'Gyulbenkyan Street 30', 'Tumanyan street 15/1']) {
    const entry = matches.get(key(name))
    assert.ok(entry, name)
    const { x, z } = locate(entry)
    assert.ok(!net.solid(x, z, elevation(x, z)), name)
  }
  for (const s of sites) {
    const block = byId.get(s.id)[0]
    // The far city draws every house from 2.4 m on. Sites have a drawing of their own.
    assert.ok(block.h < 2.4 && block.custom, String(s.id))
  }
})

test('Heights that were only a formula follow the neighbours, and every fact says why', () => {
  for (const [name, fact] of Object.entries(facts)) assert.ok(fact.source?.length > 20, name)
  const height = (id) => byId.get(id)[0].h
  // Work halls, a restaurant and garages had grown to towers of 13 to 22 m.
  for (const id of [217585535, 1167111135, 1361008624, 15779474]) assert.ok(byId.get(id).every((b) => b.h < 9.5), String(id))
  // These two are high houses, and had been drawn low.
  for (const id of [475122372, 1459163552]) assert.ok(height(id) > 27, String(id))
})

test('The plan can be read without a page, only a browser loads the drawing', () => {
  const text = readFileSync(new URL('../src/missingHouses.js', import.meta.url), 'utf8')
  assert.ok(!/^import .*(engine|Draw)/m.test(text))
})

test('Every site has a gate, and no fence is a splinter', () => {
  for (const { id, yards } of sites) {
    assert.ok(yards.some((y) => y.gate >= 0 && y.open[y.gate]), 'a gate for ' + id)
    for (const { pts } of yards) {
      const area = Math.abs(pts.reduce((s, a, i) => s + a.x * pts[(i + 1) % pts.length].z - pts[(i + 1) % pts.length].x * a.z, 0) / 2)
      assert.ok(area > 20 && pts.length < 60, `${id} ${area.toFixed(0)} m2, ${pts.length} corners`)
    }
  }
})

test('The television tower stands on the hill of Nork, 312 m high and seen from afar', () => {
  const at = []
  drawTower({
    quad: (...a) => at.push(...a.slice(0, 4)),
    triangle: (...a) => at.push(...a.slice(0, 3)),
    bar: (a, b) => at.push(a, b),
    box: (x, z, dx, dz, w, d, lo, hi) => at.push([x, lo, z], [x, hi, z]),
  })
  assert.ok(at.flat().every(Number.isFinite))
  const top = Math.max(...at.map((p) => p[1]))
  assert.ok(Math.abs(top - tower.ground - 312) < 1, String(top - tower.ground))
  assert.ok(Math.min(...at.map((p) => p[1])) < tower.ground, 'its feet reach the slope')
  for (const [x, , z] of at) assert.ok(Math.hypot(x - tower.x, z - tower.z) < 42)
  // Nork-Marash is playable. All three girder bases must be supported
  // by the local ground and stop the player, leaving the middle open.
  assert.ok(Math.abs(tower.ground-elevation(tower.x,tower.z))<0.01)
  for (const [i,[x,z]] of feet.entries()) {
    assert.ok(net.contains(x,z))
    const y=elevation(x,z)
    assert.ok(Math.abs(y-footLevels[i])<0.01)
    assert.ok(carWall(x,z,0.45,y))
    assert.ok(carWall(x,z,0.93,y))
  }
  assert.equal(carWall(tower.x,tower.z,0.93,tower.ground),null)
  for (const [x, z] of [[-8112, 2955], [-8775, 2268], [-5872, 2040], [-4300, 4300]]) {
    let m
    towards({ set: (...a) => (m = a) }, x, 50, z)
    // The top is seen in the same direction, but never beyond what the camera draws.
    const see = [tower.x, tower.ground + 312, tower.z].map((v, i) => m[5 * i] * v + m[4 * i + 3]),
      far = [tower.x - x, tower.ground + 262, tower.z - z],
      near = [see[0] - x, see[1] - 50, see[2] - z],
      s = Math.hypot(...near) / Math.hypot(...far)
    for (let i = 0; i < 3; i++) assert.ok(Math.abs(near[i] - far[i] * s) < 1e-6)
    assert.ok(Math.hypot(near[0], near[2]) < 2901)
  }
  // perfDraw.js leaves out everything beyond the haze that does not say this.
  assert.match(readFileSync(new URL('../src/missingHousesDraw.js', import.meta.url), 'utf8'), /tower\.userData\.distant = true/)
})
