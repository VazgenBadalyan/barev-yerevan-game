import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import fronts from '../previews/Kentron/Aram/Fronts.json' with { type: 'json' }
import views from '../src/aramStops.json' with { type: 'json' }
import { aramEdges, aramElevation, museumRear } from '../src/aramStreet.js'
import { makeNetwork, east, south } from '../src/streets.js'
import { addressGuide } from '../src/addressGuide.js'
import { plotId } from '../src/plotVisit.js'
import { elevation } from '../src/elevation.js'
const net = makeNetwork(data)

test('Aram stops face the selected wall and expose a nearby card on foot', () => {
  const book = addressGuide(net.blocks)
  assert.equal(new Set(fronts.map((a) => a.id)).size, 23)
  assert.equal(Object.keys(views).length, 23)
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
    assert.ok(!/undefined/.test(cards[0].story))
  }
})

test('The passage between the brewery and Aram 70 has room below the overhead link', () => {
  const edge = net.blocks.find((b) => b.id === 543695164).pts[8]
  for (let r = -3; r <= 15; r += 0.3) {
    const x = edge.x + 2.41 + 0.694 * r,
      z = edge.z + 1.54 - 0.72 * r
    assert.ok(!net.solid(x, z, 0) && !net.contact(x, z, 1.055, 0))
  }
})

test('The new streetside meshes use valid materials and have finite geometry', () => {
  let walls = 0,
    overpass = 0
  for (const b of net.blocks) {
    const bridge = b.id === 543695164
    const gallery = b.id === 2983284 && b.pts.length === 9
    const concert = b.id === 1556397988
    const edges = gallery ? [2, 3] : concert ? [5] : aramEdges.get(b.id) || []
    for (const e of edges) {
      const a = b.pts[e],
        d = b.pts[(e + 1) % b.pts.length],
        w = Math.hypot(a.x - d.x, a.z - d.z)
      let panels = 0
      const f = {
        width: w,
        panel(x, lo, hi, z, w, color, kind) {
          assert.ok(
            [x, lo, hi, z, w, color, kind].every(Number.isFinite) && w > 0 && hi > lo,
            [b.id, e, x, lo, hi, w].join(' '),
          )
          panels++
        },
        quad(points, kind, col) {
          assert.ok(points.length === 4 && [...points.flat(), kind, col].every(Number.isFinite))
          panels++
        },
        shift(x, z, angle) {
          assert.ok(bridge && x > w / 2 && Number.isFinite(z + angle))
          overpass++
          return {
            panel(u, lo, ...rest) {
              assert.ok(lo > 6)
              f.panel(u, lo, ...rest)
            },
            quad(v, ...rest) {
              assert.ok(v.every((a) => a[1] > 6))
              f.quad(v, ...rest)
            },
          }
        },
      }
      if (gallery || concert) museumRear(f, b.h, concert)
      else aramElevation(b.id, e, f, w, b.h, () => false)
      assert.ok(panels > 10 && panels < 6600, [b.id, e, panels].join(' '))
      walls++
    }
  }
  assert.equal(overpass, 1)
  assert.equal(walls, 34)
})
