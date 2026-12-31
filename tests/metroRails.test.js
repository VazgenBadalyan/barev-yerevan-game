// The open metro line in the city, its trains and the entrances of Sasuntsi David and Zoravar
// Andranik: plain numbers, so everything can be walked through here without a picture.
import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { bed, bridge, carsOf, cover, every, farEnd, gap, middle, mouth, onLine, pitch, platform, rail, railFloor, reach, station, strayed, track, trainAt, wayOut } from '../src/metroRailsPlan.js'
import { cutClear, cutDry, cutHides } from '../src/metroCuts.js'
import { davidDoors, east, floor as davidFloor, hall, northStair, southStair, west, westStair } from '../src/metroGateDavidPlan.js'
import { andranikDoor, far, farStairs, floor as andranikFloor, mall, tunnel } from '../src/metroGateAndranikPlan.js'
import { stations } from '../src/metroPlan.js'
import { inCentre, makeNetwork } from '../src/streets.js'
import { ground } from '../src/terrain.js'

const streets = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
const { abs, hypot, max, min } = Math
// Walks along places [x, z] of a frame like somebody with feet: no high step, nothing in the way.
function walk(frame, places, y = 0, name = '') {
  for (let i = 1; i < places.length; i++) {
    const [a, b] = [places[i - 1], places[i]], n = Math.ceil(hypot(b[0] - a[0], b[1] - a[1]) / 0.08)
    for (let k = 0; k <= n; k++) {
      const p = frame.world(a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n), h = ground(p.x, p.z, y), at = `${name} ${p.x.toFixed(1)}, ${p.z.toFixed(1)}`
      assert.ok(abs(h - y) < 0.34, 'step at ' + at)
      y = h
      assert.ok(!streets.solid(p.x, p.z, y) && !streets.contact(p.x, p.z, 0.4, y), 'something in the way at ' + at)
    }
  }
  return y
}

test('the line is no steeper than a train can climb and bends softly', () => {
  for (let z = mouth; z < farEnd; z += 2) {
    assert.ok(abs(rail(z + 2) - rail(z)) / 2 < 0.0425, 'slope at ' + z)
    for (const side of [-1, 1]) {
      const a = track(z - 10, side), b = track(z, side), c = track(z + 10, side)
      assert.ok(abs(a - 2 * b + c) / 100 < 1 / 140, 'bend at ' + z)
    }
    assert.ok(gap(z) > 4.2, 'two trains pass each other at ' + z)
  }
})
test('under the bridge the street stays free, as high as the sign on it says', () => {
  assert.ok(rail((bridge.from + bridge.to) / 2) - bridge.deep - 0.25 > 4.05)
  for (let z = bridge.from + 1.2; z < bridge.to - 1.2; z += 0.7)
    for (let x = middle(z) - 6.5; x < middle(z) + 6.5; x += 0.7) {
      assert.equal(ground(x, z), ground(x, z, 0))
      assert.ok(abs(ground(x, z, 0)) < 0.3 && !streets.solid(x, z, 0), `${x}, ${z}`)
    }
  assert.ok(ground(middle(5419), 5419, 5) > 4)
  assert.equal(railFloor(middle(6120), 6120, 0), null, 'above the short tunnel the ground goes on')
})
test('Garegin Nzhdeh street goes on over the tunnel', () => {
  assert.ok(rail(farEnd) < -4, 'low enough for a train')
  for (let z = farEnd + 2.5; z < 6865; z += 1) for (const o of [-6, 0, 6]) assert.ok(railFloor(middle(z) + o, z) === null, 'no rails at ' + z)
  for (let z = 6846; z < 6857; z += 1) for (const o of [-6, 0, 6]) assert.ok(!streets.contact(middle(z) + o, z, 1.2, ground(middle(z) + o, z)), 'free at ' + z)
})
test('nobody gets over the fences, and whoever does stands outside again', () => {
  for (const side of [-1, 1])
    for (let z = mouth + 2; z < farEnd - 1; z += 0.5) {
      if ((z > bridge.from - 1 && z < bridge.to + 1) || (z > cover.from - 1 && z < cover.to + 1)) continue
      let closed = false
      for (let d = 0.6; d > -0.6; d -= 0.1) closed ||= !!streets.contact(reach(z, side) + side * d, z, 0.39, 0)
      assert.ok(closed, `a hole in the fence at ${z}, side ${side}`)
    }
  for (let z = mouth; z < farEnd; z += 3)
    for (const o of [-3, -0.5, 0.5, 3]) {
      const from = { x: middle(z) + o, z, y: bed(z) }
      let out = null
      strayed(from, (x, zz, yaw) => (out = { x, z: zz, yaw }))
      assert.ok(out, 'on the tracks at ' + z)
      assert.equal(railFloor(out.x, out.z), null)
      const y = ground(out.x, out.z, 0)
      assert.ok(inCentre(out.x, out.z) && streets.contains(out.x, out.z) && abs(y) < 0.3)
      assert.ok(!streets.solid(out.x, out.z, y) && !streets.contact(out.x, out.z, 0.5, y), `put down in a wall at ${out.x}, ${out.z}`)
    }
  strayed({ ...wayOut(middle(5600) + 1, 5600), y: 0 }, () => assert.fail('outside is outside'))
  for (const { door, exit } of stations) for (const p of [door, exit]) strayed(p, () => assert.fail('a door is no track'))
})
test('nothing of the yards grows on the tracks and no path of the map leads over them', () => {
  for (let z = mouth; z < farEnd; z += 5) assert.ok(cutClear(middle(z), z, 0) || (z > bridge.from && z < bridge.to), 'free at ' + z)
  const p = (x, z) => ({ x: x / 10 - 6000, z: z / 10 + 3000 })
  for (const line of streets.data.paths) {
    const flat = line.find(Array.isArray), pts = []
    for (let i = 0; i < flat.length; i += 2) pts.push(p(flat[i], flat[i + 1]))
    if (cutHides(pts)) continue
    for (let i = 1; i < pts.length; i++) for (let k = 0; k <= 20; k++) {
      const x = pts[i - 1].x + ((pts[i].x - pts[i - 1].x) * k) / 20, z = pts[i - 1].z + ((pts[i].z - pts[i - 1].z) * k) / 20
      assert.equal(railFloor(x, z), null, `a path over the tracks at ${x}, ${z}`)
    }
  }
})
test('trains stop along the platform, open their doors only there and never jump', () => {
  for (const dir of [1, -1]) {
    let stood = 0
    for (let t = 1000; t < 1000 + every * 6; t += 0.25) {
      const now = trainAt(t, dir), next = trainAt(t + 0.25, dir)
      assert.ok(now.length <= 2)
      for (const q of now) {
        const long = carsOf[q.look] * pitch
        if (q.doors) {
          stood++
          assert.equal(q.v, 0)
          assert.ok(q.z - long / 2 >= platform.from && q.z + long / 2 <= platform.to)
        }
        const later = next.find((o) => o.n === q.n)
        if (later) assert.ok((later.z - q.z) * dir >= -1e-6 && abs(later.z - q.z) < 4, `a jump at ${q.z}`)
      }
      if (now.length === 2) assert.ok(abs(now[0].z - now[1].z) > 120, 'two trains on one track keep apart')
    }
    assert.ok(stood > 0)
  }
  const p = station.local(track(6374.5, 1), 6374.5)
  assert.ok(p.x > platform.half + 1.35 && p.x < platform.half + 1.6, 'a small step from the platform into the train')
})
test('the stairs of Sasuntsi David lead down to both doors', () => {
  // Between two of the posts, as the way from the travel list goes.
  assert.equal(walk(west, [[-7, 2.1], [0, 2.1], [7.4, westStair.z]], 0, 'Sevan street'), davidFloor)
  const z0 = northStair.z - northStair.d / 2, z1 = southStair.z + southStair.d / 2
  assert.equal(walk(east, [[0, z1 + 2], [0, 0]], 0, 'south stair'), davidFloor)
  assert.equal(walk(east, [[0, z0 - 2], [0, 0]], 0, 'north stair'), davidFloor)
  assert.equal(walk(east, [[hall.half + 1.2, -8], [hall.half + 1.2, 8]], 0, 'the square beside them'), 0)
  for (const q of davidDoors) assert.ok(cutDry({ ...q, y: q.y + 1.7 }), 'no snow at the doors')
})
test('at the mall one goes down to the doors and through below the avenue', () => {
  assert.equal(walk(mall, [[0, -15], [0, 3], [-12.35, 3.6]], 0, 'north'), andranikFloor)
  assert.equal(walk(mall, [[0, 20], [0, 3]], 0, 'south'), andranikFloor)
  const below = walk(mall, [[0, 3], [far.x, 3]], andranikFloor, 'below the avenue')
  assert.equal(below, andranikFloor)
  assert.ok(abs(walk(mall, [[far.x, 3], [far.x, farStairs[0].z - farStairs[0].d / 2 - 2]], below, 'up in the north')) < 0.2)
  assert.ok(abs(walk(mall, [[far.x, 3], [far.x, farStairs[1].z + farStairs[1].d / 2 + 2]], below, 'up in the south')) < 0.2)
  // Cars and people above do not notice any of it.
  for (let x = tunnel.x0 + 3; x < tunnel.x1 - 4; x += 1) {
    const p = mall.world(x, 3)
    assert.ok(abs(ground(p.x, p.z, 0)) < 0.2 && !streets.solid(p.x, p.z, 0))
  }
  assert.ok(cutDry({ ...andranikDoor, y: andranikDoor.y + 1.7 }))
  const p = mall.world(-12.35, 3.6)
  assert.ok(hypot(p.x - andranikDoor.x, p.z - andranikDoor.z) < 0.1, 'the way ends before the doors')
})
test('the three doors are in the list, each on its own floor', () => {
  const mine = stations.filter((q) => q.id === 'david' || q.id === 'andranik')
  assert.deepEqual(mine.map((q) => [q.id, q.gate, q.door.y]), [['david', 0, davidFloor], ['david', 1, davidFloor], ['andranik', 0, andranikFloor]])
  for (const { door, exit } of mine) assert.ok(!streets.contact(exit.x, exit.z, 0.52, ground(exit.x, exit.z, door.y)))
  assert.ok(max(...mine.map((q) => q.reach)) <= 3 && min(...mine.map((q) => q.reach)) >= 2.5)
})
test('the strip is known to be free only near the line', () => {
  assert.ok(onLine(middle(5600), 5600) && !onLine(middle(5600) + 12, 5600) && !onLine(middle(4800), 4800))
})
