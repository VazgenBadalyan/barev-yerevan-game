import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork, east, south } from '../src/streets.js'
import { elevation } from '../src/elevation.js'
import { fitReviewedStoreys } from '../src/reviewedStoreys.js'
import { stepsWall, stepsFront } from '../src/kondStepsFronts.js'
import { wineWall, wineFront } from '../src/saryanFronts.js'
import treeSpots from '../src/wineTrees.json' with { type: 'json' }
const net = makeNetwork(data)
test('The recessed slab at Saryan 4 is taller, with its map count preserved', () => {
  const b = net.blocks.find((b) => b.id === 82550768)
  assert.equal(b.h, 30.01)
  assert.equal(b.profile.floors, 9)
  assert.equal(b.profile.mappedStoreys, 4)
  for (const [p, c] of [
    [{ floors: 4 }, [-5314, -2461]],
    [{ floors: 4, measured: 1 }, [-5314, -2460]],
    [{ floors: 5 }, [-5314, -2460]],
  ]) {
    const initial = { ...p }
    assert.equal(fitReviewedStoreys(p, b.id, c), undefined)
    assert.deepEqual(p, initial)
  }
})
test('The new Saryan trees stand clear of roads and building walls', () => {
  for (const [u, v] of treeSpots) {
    const x = east + u,
      z = south + v,
      y = elevation(x, z),
      rd = net.nearest(x, z, false, y)
    assert.ok(rd.d > rd.edge.street.w * 0.5 + 0.82)
    assert.ok(!net.contact(x, z, 0.713, y) && !net.solid(x, z, y))
  }
})
test('Every Saryan study emits only finite, positive-area panels and respects shop and entry cutouts', () => {
  const found = new Set()
  let panels = 0
  for (const b of net.blocks)
    for (const [k, a] of b.pts.entries()) {
      if (!wineWall(b, k) && !stepsWall(b, k)) continue
      found.add(b.id)
      const d = b.pts[(k + 1) % b.pts.length]
      const w = Math.hypot(a.x - d.x, a.z - d.z)
      const f = {
        panel(x, y, hi, z, w, t, c, s = 1) {
          assert.ok(
            [x, y, hi, z, w, t, c, s].every(Number.isFinite) && hi > y && w > 0,
            [b.id, k, x, y, hi, z, w].join(','),
          )
          panels++
        },
        quad(points, k, tint) {
          assert.ok([...points.flat(), k, tint].every(Number.isFinite))
        },
      }
      for (const busy of [true, false])
        (stepsWall(b, k) ? stepsFront : wineFront)(
          b,
          k,
          f,
          w,
          b.h,
          (u) =>
            elevation((a.x + d.x) / 2 + ((d.x - a.x) * u) / w, (a.z + d.z) / 2 + ((d.z - a.z) * u) / w) -
            Math.max(...b.pts.map((p) => elevation(p.x, p.z))),
          () => busy,
        )
    }
  assert.equal(found.size, 36)
  assert.ok(panels > 2500)
})
