import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { calm, southLow, squareTrees } from '../src/sightsouthGround.js'
import { bay, lotLamps, lotsOf, lotStones, lotTrees, owns, roadRoom } from '../src/sightsouthLots.js'
import { centralPool } from '../src/stationPlan.js'
import { terminal } from '../src/kilikiaPlan.js'
import { insidePolygon, makeNetwork, size } from '../src/streets.js'
import { carpetLines, marketWalls } from '../src/vernissagePlan.js'
import { designed, planYard } from '../src/yardPlan.js'

const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
// Every car park of the map.
const tiles = []
for (let i = -100; i < 60; i++) for (let j = -80; j < 260; j++) if (net.features(i, j).length) tiles.push([i, j])
const lots = new Set(tiles.flatMap(([i, j]) => lotsOf(net, i, j)))
const spot = (lot, q, a, b) => [q.x + lot.nx * a - lot.nz * b, q.z + lot.nz * a + lot.nx * b]
const edge = (pts, x, z) =>
  pts.some((a, k) => {
    const b = pts[(k + 1) % pts.length],
      t = Math.max(0, Math.min(1, ((x - a.x) * (b.x - a.x) + (z - a.z) * (b.z - a.z)) / ((b.x - a.x) ** 2 + (b.z - a.z) ** 2 || 1)))
    return Math.hypot(x - a.x - t * (b.x - a.x), z - a.z - t * (b.z - a.z)) < 0.3
  })

test('the car parks of the whole map get painted bays', () => {
  const stalls = [...lots].reduce((n, l) => n + l.stalls.length, 0)
  assert.ok(lots.size > 400, lots.size + ' car parks')
  assert.ok(stalls > 4500, stalls + ' bays')
  assert.ok([...lots].some((l) => l.stalls.length > 120))
  // Only the lanes are known: such a field must look like a car park.
  const found = [...lots].filter((l) => !l.mapped)
  assert.ok(found.length > 5)
  for (const l of found) assert.ok(l.stalls.length >= 16 && l.area <= 58 * l.stalls.length)
})

test('no bay, island or lamp stands on a lane, on a street, on a footpath or in a house', () => {
  for (const lot of lots) {
    for (const q of [...lot.stalls.map((s) => ({ ...s, hu: s.along ? 2.8 : bay.wide / 2 - 0.05, hv: s.along ? 0.4 : bay.deep / 2 })), ...lot.islands]) {
      const at = 'at ' + q.x.toFixed(1) + ' ' + q.z.toFixed(1)
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]]) {
        const [x, z] = spot(lot, q, a * q.hu, b * q.hv)
        assert.ok(roadRoom(net, x, z) > -0.02, 'in a lane ' + at)
        assert.ok(insidePolygon(lot.pts, x, z) || edge(lot.pts, x, z), 'outside ' + at)
        assert.ok(!designed(x, z), 'in a designed place ' + at)
      }
      assert.ok(!net.solid(q.x, q.z), 'in a house ' + at)
    }
    for (const p of lot.lamps) assert.ok(roadRoom(net, p.x, p.z) > 0.1 && lot.islands.some((q) => Math.abs((p.x - q.x) * lot.nx + (p.z - q.z) * lot.nz) <= q.hu && Math.abs((p.z - q.z) * lot.nx - (p.x - q.x) * lot.nz) <= q.hv), 'a lamp outside its island')
  }
})

test('two cars never share a bay', () => {
  for (const lot of lots) {
    const at = lot.stalls.map((s) => [s.x * lot.nx + s.z * lot.nz, s.z * lot.nx - s.x * lot.nz, s.along])
    for (const [k, [u, v, along]] of at.entries())
      for (const [U, V, also] of at.slice(k + 1)) {
        if (along || also) continue
        assert.ok(Math.abs(u - U) > bay.wide - 0.3 || Math.abs(v - V) > bay.deep - 0.3, 'bays overlap at ' + lot.stalls[k].x.toFixed(1) + ' ' + lot.stalls[k].z.toFixed(1))
      }
  }
})

test('every tree, lamp and kerb stone of the car parks belongs to exactly one tile', () => {
  const seen = new Set()
  let stones = 0
  for (const [i, j] of tiles) {
    const here = owns(i, j)
    for (const [x, z] of lotTrees(net, i, j)) {
      assert.ok(here({ x, z }) && roadRoom(net, x, z) > 0.2)
      const k = x.toFixed(2) + ' ' + z.toFixed(2)
      assert.ok(!seen.has(k), 'the same tree twice at ' + k)
      seen.add(k)
    }
    for (const p of lotLamps(net, i, j)) assert.ok(here(p) && Number.isFinite(p.y))
    stones += lotStones(net, i, j).length
  }
  assert.ok(seen.size > 300 && stones > 400, seen.size + ' trees, ' + stones + ' stones')
})

test('cars stand in the bays and leave the lanes of the large car parks free', () => {
  // Republican Stadium, Hrazdan Stadium, the cathedral, the railway station.
  const big = [...lots].filter((l) => l.stalls.length > 55)
  assert.ok(big.length > 3)
  let cars = 0,
    loose = 0
  for (const lot of big.slice(0, 12)) {
    const { west, east, north, south } = lot.box
    for (let i = Math.floor(west / size); i <= Math.floor(east / size); i++)
      for (let j = Math.floor(north / size); j <= Math.floor(south / size); j++)
        for (const c of planYard(net, i, j).cars) {
          if (!insidePolygon(lot.pts, c.x, c.z)) continue
          cars++
          if (!lot.stalls.some((s) => Math.hypot(s.x - c.x, s.z - c.z) < 0.9)) loose++
          assert.ok(roadRoom(net, c.x, c.z) > 0.6, 'a car in a lane')
        }
  }
  assert.ok(cars > 100, cars + ' cars')
  // One or two stand before a wall at the edge of the field.
  assert.ok(loose < cars * 0.02, loose + ' outside the bays')
})

test('no sand, garages or fences on the squares of the south', () => {
  for (const [x, z, r] of calm)
    for (let i = Math.floor((x - r) / size); i <= Math.floor((x + r) / size); i++)
      for (let j = Math.floor((z - r) / size); j <= Math.floor((z + r) / size); j++)
        for (const t of planYard(net, i, j).things) assert.ok(Math.hypot(t.x - x, t.z - z) > r - 1.5, `${t.kind} at ${t.x.toFixed(1)} ${t.z.toFixed(1)}`)
})

test('the plants of the station square leave the walks and the view to David free', () => {
  const items = net.features(Math.floor(centralPool.x / size), Math.floor(centralPool.z / size))
  const lawns = items.filter((f) => f.type === 'park' && f.w !== 2),
    paths = items.filter((f) => f.type === 'path')
  for (const [x, z, h] of [...squareTrees, ...southLow]) {
    const at = (x - centralPool.x).toFixed(1) + ' ' + (z - centralPool.z).toFixed(1)
    assert.ok(lawns.some((f) => insidePolygon(f.pts, x, z)), 'not on a lawn: ' + at)
    assert.ok(Math.hypot(x - centralPool.x, z - centralPool.z) > 14, 'in the basin: ' + at)
    if (h > 2) assert.ok(Math.abs(z - centralPool.z) > 8, 'before the statue: ' + at)
    for (const f of paths)
      for (let k = 1; k < f.pts.length; k++) {
        const a = f.pts[k - 1],
          b = f.pts[k],
          t = Math.max(0, Math.min(1, ((x - a.x) * (b.x - a.x) + (z - a.z) * (b.z - a.z)) / ((b.x - a.x) ** 2 + (b.z - a.z) ** 2 || 1)))
        assert.ok(Math.hypot(x - a.x - t * (b.x - a.x), z - a.z - t * (b.z - a.z)) > f.w / 2 + 0.3, 'on a walk: ' + at)
      }
  }
})

test('the carpets of the Vernissage are solid, with walks between them', () => {
  const walls = marketWalls.filter((w) => w.x === carpetLines.x && w.w < 0.2)
  assert.equal(walls.length, carpetLines.spans.length)
  for (const [k, [a, b]] of carpetLines.spans.entries()) {
    assert.ok(b > a + 10)
    if (k) assert.ok(a - carpetLines.spans[k - 1][1] >= 7, 'the walk between two lines is too narrow')
  }
})

test('coaches and people can cross the forecourt of Kilikia', () => {
  // From the street to the door, two metres wide.
  for (let v = 6; v < 24; v += 1)
    for (const u of [-1, 0, 1]) {
      const p = terminal.world(u, v)
      assert.ok(!net.contact(p.x, p.z, 0.4), 'blocked at ' + v)
    }
})

test('Overlapping parking fields keep a single set of painted bays and a clear approach', () => {
  // The two inferred rows by the Malatia junction used to paint
  // individual stalls only 20 cm apart on the common apron.
  const local = [...lots].filter(l=>l.box.west < -13165 && l.box.east > -13228 &&
    l.box.north < 5150 && l.box.south > 4970)
  assert.ok(local.reduce((n,l)=>n+l.stalls.length,0)>50)
  for (const lot of lots) for (const p of lot.stalls) {
    for (const other of lotsOf(net, Math.floor(p.x/size), Math.floor(p.z/size))) {
      if (other===lot || !insidePolygon(other.pts,p.x,p.z)) continue
      assert.ok(!other.stalls.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<2.49), 'Overlapping bays at '+[p.x,p.z])
    }
  }
})
