import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork, east, south, insidePolygon, distance } from '../src/streets.js'
import { court, landing, datum } from '../src/matenadaranPlan.js'
import { ground } from '../src/terrain.js'
import { elevation } from '../src/elevation.js'
import { footwayVisit } from '../src/footwayPlan.js'
import { courtApproach, courtGuide, courtLeg } from '../src/courtAccess.js'
import { plotId } from '../src/plotVisit.js'

const net = makeNetwork(data)
const samples = (points, fn) => {
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i],
      n = Math.ceil(distance(a, b) / 0.08)
    for (let j = 0; j <= n; j++) fn(a.x + ((b.x - a.x) * j) / n, a.z + ((b.z - a.z) * j) / n)
  }
}
test('Covered footpaths match their own rings, leave the roof in place and do not open unrelated walls', () => {
  assert.ok(net.footways.size >= 56)
  const used = new Set()
  for (const [id, q] of net.footways) {
    assert.ok(q.blocks.length)
    for (const b of q.blocks) {
      const plan = b.footway
      assert.equal(plotId(b, east, south), plan.key)
      assert.ok(plan.ways.includes(id))
      assert.ok(plan.top > plan.ceiling)
      used.add(b.id)
      for (const [i, spans] of plan.openings) {
        const d = distance(b.pts[i], b.pts[(i + 1) % b.pts.length])
        for (const [l, r] of spans) assert.ok(l >= 0 && r > l && r < d + 0.001)
      }
      for (const [a, d] of plan.sides) {
        const x = (a.x + d.x) / 2,
          z = (a.z + d.z) / 2,
          y = elevation(x, z)
        assert.ok(net.contact(x, z, 0.04, y), plan.key)
      }
    }
    samples(q.pts, (x, z) => {
      const y = elevation(x, z)
      assert.ok(!net.solid(x, z, y) && !net.contact(x, z, 0.332, y), String(id))
      for (const b of q.blocks) {
        const plan = b.footway
        if (!plan.soffits.some((r) => insidePolygon(r, x, z))) continue
        const head = net.rayDistance({ x, z, y: y + 1.6 }, { x: 0, z: 0, y: 1 }, 20) + y + 1.6
        assert.ok(head - y > 2.25 && Math.abs(head - plan.ceiling) < 0.02, String(id))
        assert.ok(net.solid(x, z, plan.ceiling + 0.25))
      }
    })
    for (let j = 1; j < q.pts.length; j++) {
      const a = q.pts[j - 1],
        b = q.pts[j],
        d = distance(a, b)
      const direction = {
        x: (b.x - a.x) / d,
        z: (b.z - a.z) / d,
        y: (elevation(b.x, b.z) - elevation(a.x, a.z)) / d,
      }
      for (const h of [1.35, 1.73, 2.22])
        assert.ok(
          net.rayDistance({ ...a, y: elevation(a.x, a.z) + h }, direction, d) >= d - 0.002,
          String(id),
        )
    }
  }
  assert.ok(used.size >= 52)
  assert.equal(footwayVisit(net.footways.get(1361569157).blocks[0], 1436517254, net), undefined)
})
test('The arcade remains open lengthways and can be crossed from the narrow passage at No. 3', async () => {
  const { hill } = await import('../src/sites.js')
  samples([hill.world(-30.6, 36.5), hill.world(-30.6, 88.6)], (x, z) =>
    assert.ok(!net.contact(x, z, 0.376, 0) && !net.solid(x, z, 0)),
  )
})
test('The west entrance at Matenadaran leads through the parapet onto the landing', () => {
  const way = net.footways.get(1355408245)
  samples([court.world(-40.6, 6.5), ...way.pts, court.world(-11, 4.56)], (x, z) => {
    const y = ground(x, z)
    assert.ok(Math.abs(y - datum - landing) < 0.16)
    assert.ok(!net.contact(x, z, 0.44, y) && !net.solid(x, z, y))
  })
})
test('Both walking directions follow the mapped bends without crossing walls', () => {
  const failures = []
  for (const [id, q] of net.footways) {
    for (const back of [false, true]) {
      const spot = footwayVisit(q.blocks[0], id, net, back),
        route = courtApproach(spot, net, 'Passage')
      const guide = courtGuide()
      for (const [dt, speed] of [
        [1 / 60, 3.86],
        [1 / 30, 7.5],
      ]) {
        const p = { ...route.lookout }
        guide.start(route)
        let dx = 0,
          dz = 0,
          hit = false
        const gain = 1 - Math.exp(-dt * 23)
        for (let i = 0; i < 115 && !guide.arrived; i += dt) {
          const move = guide.update(dt, p, route, true, false, speed)
          if (!move) break
          dx += (Math.sin(move.angle) * move.speed - dx) * gain
          dz += (-Math.cos(move.angle) * move.speed - dz) * gain
          p.x += dx * dt
          p.z += dz * dt
          const y = elevation(p.x, p.z)
          if (net.contact(p.x, p.z, 0.313, y) || net.solid(p.x, p.z, y)) {
            hit = true
            break
          }
        }
        if (hit || !guide.arrived || distance(p, spot) > 0.227)
          failures.push([id, back, speed, distance(p, spot)])
      }
      if (!courtLeg(route.lookout, route.walk, net)) failures.push([id, back, 'guide'])
    }
  }
  assert.deepEqual(failures, [])
})
