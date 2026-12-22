import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { east, south, makeNetwork, isahakyan, pins, distance, insidePolygon } from '../src/streets.js'
import { isahakyanHouse, isahakyanHomes, isahakyanFace } from '../src/isahakyanHomes.js'
import { metronomeId } from '../src/upperPlan.js'
import { civicIds } from '../src/civicPlan.js'
import { tamanyanHomes } from '../src/tamanyanHomes.js'
import {
  chamber,
  schoolStairs,
  school,
  atChamber,
  sprayNote,
  fountainKeys,
  jets,
  rearSpaces,
  lane18,
  laneTrees,
} from '../src/isahakyanPlan.js'
import { checkFront } from './checkFront.js'
import { ground, tyreSurface } from '../src/terrain.js'
import { frame } from '../src/sites.js'
import { elevation } from '../src/elevation.js'
const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
test('Isahakyan frontages follow the footprint winding including both sides of the cut at 14', () => {
  const seen = new Set(),
    split = []
  const row = net.blocks.filter((b) => /^Avetik Isahakyan Street$/i.test(b.profile?.en))
  assert.equal(row.length, 40)
  assert.equal(row.filter((q) => q.id === metronomeId).length, 7)
  let pieces = 0
  for (const b of row) {
    if (civicIds.has(b.id) || tamanyanHomes.has(b.id) || b.id === metronomeId) continue
    const q = isahakyanHouse(b)
    assert.ok(q, b.profile.number)
    seen.add(q.id)
    pieces++
    assert.equal(q.faces.length, b.pts.length, q.id + '')
    assert.ok(q.faces[b.profile.front] || [168053380, 49840581].includes(q.id))
    let i = 0
    checkFront(b, () => isahakyanFace(q, i++))
    if (q.id === 217839595) split.push(q.faces)
  }
  assert.equal(pieces, 25)
  assert.equal(seen.size, 24)
  assert.equal(seen.size, isahakyanHomes.size)
  assert.equal(split.length, 2)
  assert.notDeepEqual(...split)
})
test('Every foot visit has a drivable approach from the Cascade and a clear path from the curb', () => {
  assert.equal(isahakyan.length, 12)
  for (const q of isahakyan) {
    const path = q.entrance ? [q.entrance, q.walk[0]] : q.walk
    const anchor = q.curb || path[0]
    let a = net.nearest(anchor.x, anchor.z, true)
    assert.ok(net.route(pins[2], a).length > 1, q.name)
    for (const b of path) {
      const n = Math.ceil(distance(a, b) / 0.18)
      for (let i = 0; i <= n; i++) {
        const x = a.x + ((b.x - a.x) * i) / n,
          z = a.z + ((b.z - a.z) * i) / n
        assert.ok(!net.solid(x, z) && !net.contact(x, z, 0.452), q.name + ' at ' + [x - east, z - south])
      }
      a = b
    }
  }
})
test('School side stairs climb to the entrance from both sides of the basalt arch', () => {
  const y = elevation(school.origin.x, school.origin.z)
  for (const [x, z, a, , start, base, top, n, d] of schoolStairs) {
    const site = frame(x + east, z + south, a)
    let prev = y + top
    for (let i = 0; i <= n; i++) {
      const p = site.world(0, start + (i + 0.5) * d),
        h = ground(p.x, p.z),
        wheel = {}
      tyreSurface(p.x, p.z, wheel)
      assert.ok(h <= prev + 0.002 && prev - h < 0.19)
      assert.ok(Math.abs(wheel.floor - h - 0.008) < 0.006)
      if (i < n) assert.ok(Math.abs(h - (y + top - (i * (top - base)) / n)) < 0.04)
      prev = h
    }
  }
})
test('Two separate pools use mapped rims. Four musical jets can be reached without crossing the water', () => {
  const start = isahakyan.at(-1).walk[0]
  assert.ok(atChamber(start) && !net.solid(start.x, start.z))
  assert.equal(net.hallPools.length, 2)
  assert.deepEqual(
    net.hallPools.map((r) => r.length).sort((a, b) => a - b),
    [4, 14],
  )
  for (const { i, pos } of jets) {
    assert.equal(net.hallPools.filter((r) => insidePolygon(r, pos.x, pos.z)).length, 1)
    assert.ok(net.solid(pos.x, pos.z))
    const origin = { x: start.x, y: 1.42, z: start.z },
      d = distance(start, pos)
    const dir = { x: (pos.x - start.x) / d, y: 0, z: (pos.z - start.z) / d }
    assert.equal(sprayNote(origin, dir, 18)?.i, i)
    assert.equal(sprayNote(origin, dir, d - 0.1), null)
    assert.equal(sprayNote(origin, { ...dir, y: 1 }, 18), null)
  }
  assert.equal(atChamber(chamber.world(25, 29)), false)
})
test('Repeated sprays can play the same note but cannot score a second prize', () => {
  const music = fountainKeys()
  assert.equal(music.strike(1, 1).reward, 0)
  assert.equal(music.strike(1, 1.1), null)
  assert.equal(music.strike(1, 2).fresh, false)
  assert.equal(music.strike(3, 2.4).reward, 0)
  assert.equal(music.strike(0, 2.7).reward, 0)
  assert.equal(music.strike(2, 3).reward, 1500)
  assert.equal(music.count, 4)
  assert.ok(music.scale(2, 3.5, 0) > 1.6)
  for (let i = 0; i < 4; i++) assert.equal(music.strike(i, 6 + i).reward, 0)
})
test('The cars at No. 18 fit between the buildings, trees and service lane', () => {
  for (let [x, z] of rearSpaces) {
    for (let u of [-2.46, 0, 2.46])
      for (let v of [-1.06, 1.06]) {
        const p = lane18.world(x + u, z + v),
          near = net.nearest(p.x, p.z)
        assert.ok(!net.solid(p.x, p.z) && near.d > near.edge.street.w / 2)
      }
    for (let [a, b] of laneTrees) assert.ok(Math.abs(x - a) > 2.85 || Math.abs(z - b) > 1.39)
  }
})

test('AI9 has a single campus at the mapped address on both walks', async () => {
  const { ai9Frame, ai9ID, ai9Stop } = await import('../src/campusNinePlan.js')
  const { artsWalk } = await import('../src/streets.js')
  assert.ok(artsWalk.includes(ai9Stop) && isahakyan.includes(ai9Stop))
  assert.equal(ai9Stop.cafe.name, 'BOXX · AI9')
  assert.ok(civicIds.has(ai9ID) && !isahakyanHomes.has(ai9ID))
  const b = net.blocks.find(q => q.id === ai9ID)
  for (const s of [-1, 1]) {
    const p = ai9Frame.world(0, s)
    assert.equal(insidePolygon(b.pts, p.x, p.z), s < 0)
  }
  assert.equal(net.nearest(ai9Stop.x, ai9Stop.z, true).edge.street.en, 'Avetik Isahakyan Street')
})
