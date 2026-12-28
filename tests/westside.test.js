import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { makeNetwork } from '../src/streets.js'
import { elevation, streetFloor } from '../src/elevation.js'
import { shore, inGorge } from '../src/gorgePlan.js'
import { track, trackLength } from '../src/railwayPlan.js'
import { course, reachWater, reachBridges, reachFloor, inReach, bridgeLegs, dryPieces, touchesReach, deckRise } from '../src/hrazdanReach.js'

const map = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const net = makeNetwork(map)

test('the Hrazdan runs without a gap from the Homeland station to the Victory Bridge', () => {
  assert.ok(Math.hypot(course[0].x + 7164, course[0].z - 2668) < 3)
  let last = 1
  for (const [k, p] of course.entries()) {
    assert.ok(p.level <= last + 1e-9, 'water does not run uphill')
    last = p.level
    if (k) assert.ok(Math.hypot(p.x - course[k - 1].x, p.z - course[k - 1].z) < 4)
    assert.ok(p.half > 3 && p.half < 9)
    assert.ok(elevation(p.x, p.z) < p.level + 0.1, `the bed is cut at ${p.x}, ${p.z}`)
  }
  // The stream mesh below the bridge begins where the painted water ends.
  const end = Math.max(...reachWater[0].map((p) => p.z)),
    head = shore[0]
  assert.ok(head.z < end)
  assert.ok(Math.abs(head.y - elevation(head.x, head.z)) < 0.8)
  for (let k = 1; k < 30; k++) assert.ok(shore[k].y < shore[k - 1].y + 0.05)
})

test('streets, houses and the children\'s railway keep their level ground beside the river', () => {
  for (const e of net.edges)
    for (let t = 0; t <= 1; t += 0.1)
      for (const s of [-0.5, 0, 0.5]) {
        const x = e.a.x + (e.b.x - e.a.x) * t + s * e.street.w * e.nz,
          z = e.a.z + (e.b.z - e.a.z) * t - s * e.street.w * e.nx
        if (!inGorge(x, z)) assert.ok(reachFloor(x, z) > 0.69, `${e.street.en} at ${x}, ${z}`)
      }
  for (const b of net.blocks)
    for (const [i, p] of b.pts.entries()) {
      const q = b.pts[(i + 1) % b.pts.length]
      for (let t = 0; t < 1; t += 0.1) assert.ok(reachFloor(p.x + (q.x - p.x) * t, p.z + (q.z - p.z) * t) > 0.45, `house ${b.id}`)
    }
  for (let d = 0; d < trackLength; d += 2)
    for (const side of [-1.4, 0, 1.4]) {
      const p = track(d, side)
      assert.ok(reachFloor(p.x, p.z) > 0.69, `rails at ${p.x}, ${p.z}`)
    }
})

test('one walks dry over the footbridges and cannot fall through the railing', () => {
  assert.equal(reachBridges.length, 4)
  for (const q of reachBridges) {
    assert.ok(elevation(q.x, q.z) < -1.5, 'there is water below')
    for (let x = -q.half - 2; x <= q.half + 2; x += 0.5) {
      const p = q.site.world(x, 0),
        y = streetFloor(p.x, p.z)
      assert.ok(y > -0.05 && y <= deckRise, `step at ${x}`)
      assert.equal(net.contact(p.x, p.z, 0.35, y), null)
    }
    const edge = q.site.world(0, 1.2)
    assert.ok(net.contact(edge.x, edge.z, 0.35, deckRise))
    // Below the deck one is in the stream.
    assert.ok(streetFloor(q.x, q.z, null, elevation(q.x, q.z)) < -1.5)
    for (const x of bridgeLegs(q)) {
      const p = q.site.world(x, 0)
      assert.equal(inReach(p.x, p.z), false)
    }
  }
})

const paths = map.paths.map(([, c]) => {
  const pts = []
  for (let i = 0; i < c.length; i += 2) pts.push({ x: c[i] / 10 - 6000, z: c[i + 1] / 10 + 3000 })
  return pts
})

test('nobody who follows a footway wades through the river', () => {
  let near = 0
  for (const pts of paths)
    for (let k = 1; k < pts.length; k++) {
      const a = pts[k - 1],
        b = pts[k],
        n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.5)
      for (let i = 0; i <= n; i++) {
        const x = a.x + ((b.x - a.x) * i) / n,
          z = a.z + ((b.z - a.z) * i) / n
        if (inGorge(x, z) || reachFloor(x, z) > 0.5) continue
        near++
        assert.ok(streetFloor(x, z) > -0.4, `${x}, ${z}`)
      }
    }
  assert.ok(near > 60)
})

test('no footway is painted through the river', () => {
  for (const pts of paths) {
    for (const piece of dryPieces(pts) ?? []) for (const p of piece) assert.equal(inReach(p.x, p.z), false)
  }
  assert.ok(touchesReach(-7600, 3150, 72))
  assert.equal(touchesReach(-6600, 3150, 72), false)
})
