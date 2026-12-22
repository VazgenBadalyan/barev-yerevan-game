import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import fronts from '../previews/Kentron/Nalbandyan/Fronts.json' with { type: 'json' }
import views from '../src/nalbandyanStops.json' with { type: 'json' }
import { streetWall, nalbandyanWall, watchStoreys } from '../src/nalbandyanCourt.js'
import moreStops from '../src/facadeWalks.json' with { type: 'json' }
import { streetWalks } from '../src/streetStudy.js'
import { makeNetwork, east, south } from '../src/streets.js'
import { addressGuide } from '../src/addressGuide.js'
import { plotId } from '../src/plotVisit.js'
import { elevation } from '../src/elevation.js'
const net = makeNetwork(data)

test('Nalbandyan stops face the selected wall and expose a nearby card on foot', () => {
  const book = addressGuide(net.blocks)
  assert.equal(new Set(fronts.map((a) => a.id)).size, 10)
  assert.equal(Object.keys(views).length, 10)
  for (const q of fronts) {
    const key = [q.id, q.x, q.z].join(',')
    const b = net.blocks.find((b) => b.id === q.id && plotId(b, east, south) === key)
    assert.ok(b && q.reference.startsWith('https://www.google.com/maps/@?api=1&map_action=pano&'))
    const [a, c, angle, pitch, tx, tz, nx, nz] = views[key]
    const x = a + east,
      z = c + south,
      y = elevation(x, z)
    assert.ok(!net.solid(x, z, y) && !net.contact(x, z, 0.86, y), key)
    const rd = net.nearest(x, z, false, y)
    assert.ok(rd.d > rd.edge.street.w * 0.5 + 1, key)
    assert.ok(Number.isFinite(angle) && Math.abs(pitch) < 0.72)
    assert.ok((a - tx) * nx + (c - tz) * nz > 0)
    const start = b.pts[q.edge],
      end = b.pts[(q.edge + 1) % b.pts.length]
    assert.ok(Math.abs((start.x - east - tx) * nx + (start.z - south - tz) * nz) < 0.03, key)
    assert.ok(Math.abs((end.x - east - tx) * nx + (end.z - south - tz) * nz) < 0.03, key)
    const cards = []
    book.nearby(x, z, (p) => {
      if (p.id === b.id && p.named) cards.push(p)
    })
    assert.equal(cards.length, 1, key)
    assert.ok(cards[0].story.includes(q.note))
  }
})

test('The tower keeps five storeys in the middle and the side walls stop at three', () => {
  const b = net.blocks.find((b) => b.watch)
  assert.equal(b.id, 473409342)
  assert.equal(b.watch.length, 4)
  const a = b.pts[5],
    c = b.pts[6]
  const x = (a.x + c.x) * 0.5,
    z = (a.z + c.z) * 0.5
  assert.ok(net.contact(x, z, 0.4, elevation(x, z) + 9))
  assert.equal(net.contact(x, z, 0.4, elevation(x, z) + 13), null)
  const p = b.watch[0]
  assert.ok(net.contact(p.x, p.z, 0.4, elevation(p.x, p.z) + 13))
})
test('Every photographed wall has finite stonework and the reserved street doors stay active', () => {
  const shapes = new Set()
  let panels = 0
  const f = {
    panel(x, y, hi, z, w, color, kind) {
      assert.ok(
        [x, y, hi, z, w, color, kind].every(Number.isFinite) && hi > y && w > 0,
        JSON.stringify([x, y, hi, z, w, color, kind]),
      )
      panels++
    },
    quad(points, kind, color) {
      assert.ok([...points.flat(), kind, color].every(Number.isFinite))
    },
  }
  for (const b of net.blocks) {
    for (const [k, p] of b.pts.entries()) {
      if (!streetWall(b, k)) continue
      const d = b.pts[(k + 1) % b.pts.length],
        w = Math.hypot(p.x - d.x, p.z - d.z)
      shapes.add(b.id)
      for (const busy of [true, false])
        nalbandyanWall(
          b,
          k,
          f,
          w,
          b.watch ? 10.6 : b.h,
          (x) => x * 0.016,
          () => busy,
        )
    }
    if (b.watch)
      watchStoreys(
        { edge: (a, d) => ({ ...f, width: Math.hypot(d[0] - a[0], d[1] - a[1]) }), frame: () => f },
        b.watch,
        10.6,
      )
  }
  assert.ok(panels > 2000)
  assert.equal(shapes.size, 9)
  assert.deepEqual(
    new Set(streetWalks().map((x) => x.id)),
    new Set([...fronts.map((q) => q.id), ...Object.keys(moreStops).map((key) => parseInt(key, 10))]),
  )
})
