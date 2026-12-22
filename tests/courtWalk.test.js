import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import paths from '../src/courtPaths.json' with { type: 'json' }
import { makeNetwork, east, south, distance } from '../src/streets.js'
import { elevation } from '../src/elevation.js'
import { courtVisit, courtApproach, courtLeg } from '../src/courtAccess.js'
import { plotId, plotVisit } from '../src/plotVisit.js'
const net = makeNetwork(data)
const blocks = new Map(net.blocks.map((b) => [plotId(b, east, south), b]))
test('The reshaped Blue Mosque entrance still resolves to the original outline', () => {
  const b = blocks.get('33045820,-8286,7128')
  assert.ok(b && b.plotOrigin && b.pts[0] !== b.plotOrigin)
  assert.equal(plotId(b, east, south), '33045820,-8286,7128')
})
test('Court views are off the road, face their own wall and leave existing curb views alone', () => {
  const failures = []
  for (const key in paths) {
    const b = blocks.get(key)
    assert.ok(b, key)
    const spot = courtVisit(b, key, east, south)
    assert.equal(plotVisit(net, b), undefined, key)
    const { x, z, yaw, target } = spot
    assert.ok(Number.isFinite(spot.pitch))
    const y = elevation(x, z),
      d = distance(spot, target)
    const eye = { x, z, y: y + 1.718 },
      dir = {
        x: Math.sin(yaw),
        z: -Math.cos(yaw),
        y: (elevation(target.x, target.z) + Math.min(3.1, b.h * 0.429) - eye.y) / d,
      }
    if (
      net.rayDistance(eye, dir, d) < d - 0.19 ||
      net.contact(x, z, 0.71, y) ||
      net.solid(x, z, y) ||
      !net.contains(x, z)
    )
      failures.push(key)
    assert.ok(net.rayDistance(eye, { x: -dir.x, z: -dir.z, y: 0.019 }, 1.07) >= 1.05, key)
  }
  assert.deepEqual(failures, [])
})
test('Every turn connects to a kerb with space for a walking player and no wall shortcuts', () => {
  const failures = []
  for (const [key, entry] of Object.entries(paths)) {
    const b = blocks.get(key),
      spot = courtVisit(b, key, east, south)
    const route = courtApproach(spot, net, key)
    const start = spot.path[0],
      road = net.nearest(start.x, start.z, false, elevation(start.x, start.z))
    assert.ok(road.d >= road.edge.street.w * 0.5 + 1.1 && road.d < road.edge.street.w * 0.5 + 3.52, key)
    if (entry.length === 4) {
      assert.equal(route, undefined)
      continue
    }
    const { lookout, walk } = route
    assert.equal(lookout.yaw, Math.atan2(walk[1].x - start.x, start.z - walk[1].z))
    for (let i = 0; i < walk.length - 1; i++) {
      const a = walk[i],
        d = walk[i + 1]
      const onward = courtLeg(a, walk, net)
      if (!onward || onward.at(-1) !== spot || walk.indexOf(onward[1]) <= i) {
        failures.push([key, i, 'leg'])
        break
      }
      const count = Math.ceil(distance(a, d) / 0.081)
      for (let j = 0; j <= count; j++) {
        const x = a.x + ((d.x - a.x) * j) / count,
          z = a.z + ((d.z - a.z) * j) / count,
          y = elevation(x, z)
        if (!net.contains(x, z) || net.contact(x, z, 0.382, y) || net.solid(x, z, y)) {
          failures.push([key, i, 'geometry'])
          break
        }
      }
    }
  }
  assert.deepEqual(failures, [])
})

import { courtGuide } from '../src/courtAccess.js'
test('Guided walks ease into tight turns, stop facing the facade and release on manual input', () => {
  const failures = []
  for (const key in paths) {
    const b = blocks.get(key),
      spot = courtVisit(b, key, east, south),
      route = courtApproach(spot, net, key)
    if (!route) continue
    const guide = courtGuide(),
      p = { ...route.lookout }
    guide.start(route)
    assert.equal(guide.update(0.03, p, route, true, true, 3.86), null)
    assert.equal(guide.active, false)
    for (const [dt, speed] of [
      [1 / 30, 7.5],
      [1 / 60, 3.86],
    ]) {
      Object.assign(p, route.lookout)
      guide.start(route)
      let dx = 0,
        dz = 0,
        hit = false
      const gain = 1 - Math.exp(-dt * 23)
      for (let t = 0; t < 122 && !guide.arrived; t += dt) {
        const q = guide.update(dt, p, route, true, false, speed)
        if (!q) break
        dx += (Math.sin(q.angle) * q.speed - dx) * gain
        dz += (-Math.cos(q.angle) * q.speed - dz) * gain
        p.x += dx * dt
        p.z += dz * dt
        if (net.contact(p.x, p.z, 0.309, elevation(p.x, p.z))) {
          hit = true
          break
        }
        if (q.settled) assert.equal(q.angle, spot.yaw)
      }
      if (hit || !guide.arrived || distance(p, spot) > 0.227) {
        failures.push([key, speed, hit, distance(p, spot)])
        break
      }
      assert.equal(guide.update(dt, p, null, true, false, speed).speed, 0)
      assert.equal(guide.update(dt, p, null, true, true, speed), null)
    }
  }
  assert.deepEqual(failures, [])
})
