import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { ShapeUtils, Vector2 } from 'three'
import { checkFront } from './checkFront.js'
import { kilikia, makeNetwork, pins, distance, east, south } from '../src/streets.js'
import {
  atDesk,
  inHall,
  hallPitch,
  tickets,
  terminal,
  deskZ,
  coaches,
  ridgeWalk,
} from '../src/kilikiaPlan.js'
import { compound, yardFace, sheetRoof } from '../src/noragyugh.js'
import { roofKind } from '../src/tinRoof.js'
import { ground, tyreSurface } from '../src/terrain.js'
const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const net = makeNetwork(data)
function clear(path, name, y = ground(path[0].x, path[0].z)) {
  for (let j = 1; j < path.length; j++) {
    const a = path[j - 1],
      b = path[j],
      n = Math.ceil(distance(a, b) / 0.093) || 1
    for (let k = 0; k <= n; k++) {
      const x = a.x + ((b.x - a.x) * k) / n,
        z = a.z + ((b.z - a.z) * k) / n,
        h = ground(x, z, y)
      const here = name + ' at ' + [x - east, z - south, h]
      assert.ok(!net.solid(x, z, h) && !net.contact(x, z, 0.452, h), here)
      assert.ok(Math.abs(h - y) < 0.325, here)
      y = h
    }
  }
  return y
}
test('the Cascade connects to all Kilikia stops and the ridge walk', () => {
  const stops = kilikia
  assert.equal(stops.length, 46)
  assert.equal(stops.filter((q) => q.cafe).length, 3)
  for (const q of stops) {
    assert.ok((q.entrance || q.walk.at(-1)).visit, q.name + ' needs a Visit on foot action')
    const p = q.lookout || q.walk.at(-1)
    if (!q.tour)
      assert.ok(
        !kilikia.some((other) => q !== other && !other.tour && distance(other, p) < 0.86),
        q.name + ' needs a distinct place label',
      )
    const anchor = q.curb || (q.viaView ? p : q.entrance) || q.walk[0]
    const drop = net.nearest(anchor.x, anchor.z)
    assert.ok(net.route(pins[2], drop).length, q.name)
    const near = net.nearest(p.x, p.z)
    assert.ok(near.d - near.edge.street.w / 2 > 0.49, q.name)
    const path = q.entrance ? (q.viaView ? [p, q.entrance] : [q.entrance, p]) : q.walk
    clear([drop, ...path], q.name)
    if (q.cafe) {
      assert.ok(q.cafe.items.length >= 2)
      assert.ok(distance(q.cafe, q.entrance) < 0.01)
    }
  }
})

test('Kilikia has an open middle arch and a walkable hall with solid furniture', () => {
  const here = (u, v) => terminal.world(u, v)
  const solid = (u, v) => {
    let p = here(u, v)
    return net.solid(p.x, p.z, 0)
  }
  for (const [x, z] of coaches) assert.ok(solid(x, z))
  for (const [x, z] of [
    [6.64, -12],
    [0, deskZ],
    [-7, -17],
    [9.07, 1.06],
    [2.56, -3.29],
  ])
    assert.ok(solid(x, z))
  const p = here(0, -3.3)
  assert.ok(!net.contact(p.x, p.z, 0.45))
  assert.ok(net.contact(p.x, p.z, 1.02))
  assert.ok(inHall(p) && !atDesk(p))
  assert.ok(atDesk(tickets.walk.at(-1)))
  assert.ok(!atDesk(here(0, deskZ - 1)))
  assert.ok(!inHall(kilikia[0].lookout))
  clear([kilikia[0].lookout, here(0, deskZ + 1.15)], 'through the arch')
  assert.ok(
    distance(
      ridgeWalk.lookout,
      kilikia.find((q) => q.name === 'Noragyugh 24'),
    ) < 0.02,
  )
  assert.ok(
    distance(
      ridgeWalk.walk.at(-1),
      kilikia.find((q) => q.name === 'Ararat bend'),
    ) < 0.02,
  )
})
test('Noragyugh uses the mapped wall orientations and preserves measured floor counts', () => {
  let screened = 0,
    count = 0,
    checked = 0,
    hidden = 0
  for (const b of net.blocks) {
    const p = b.profile,
      q = compound(b.id, p, b.h)
    if (!q) continue
    screened++
    assert.equal(q.edges.length, b.pts.length)
    if (p.floors) assert.equal(q.floors, p.floors)
    if (p.en === 'Noragyugh Street') {
      count++
      assert.equal(q.style, 'vineyard')
      if (!p.measured && !p.floors) assert.ok(b.h < 7.5)
    }
    if (q.style !== 'vineyard') continue
    let k = 0
    checkFront(b, (id, primary, w) => {
      const face = yardFace(q, primary, w, k++)
      if (face && !face.depth) {
        hidden++
        assert.equal(face.primary, false)
        return null
      }
      return face
    })
    const shape = b.pts.map((p) => new Vector2(p.x, p.z))
    const triangles = ShapeUtils.triangulateShape(shape, [])
    let area = 0
    sheetRoof(b, q, b.h, triangles, {
      quad(pts, kind, colour, uv) {
        assert.ok(pts.flat().every(Number.isFinite))
        if (!uv) return
        assert.ok(uv.flat().every(Number.isFinite))
        assert.equal(kind, roofKind(colour))
        assert.ok(pts.every((p) => p[1] > b.h && p[1] < b.h + 2.62))
        area += Math.abs(ShapeUtils.area(pts.map(([x, , z]) => new Vector2(x, z))))
      },
    })
    if (area > 0) {
      assert.ok(Math.abs(area - Math.abs(ShapeUtils.area(shape))) < 0.0001, String(b.id))
      checked++
    }
  }
  assert.equal(screened, 1216)
  assert.equal(count, 572)
  assert.ok(hidden > 200 && checked > 1050)
})
test('the hill has continuous suspension contact along Noragyugh Street', () => {
  let n = 0,
    lo = Infinity,
    hi = -Infinity
  for (const e of net.edges) {
    if (e.street.en !== 'Noragyugh Street') continue
    n++
    let prev = ground(e.a.x, e.a.z)
    for (let i = 0; i <= e.length; i += 0.5) {
      const x = e.a.x + e.nx * i,
        z = e.a.z + e.nz * i,
        h = ground(x, z),
        w = {}
      tyreSurface(x, z, w, h)
      assert.ok(Math.abs(h - prev) < 0.09)
      assert.ok(Math.abs(w.floor - h) < 0.02 && Math.hypot(w.grade, w.gradeX) < 0.17)
      assert.ok(!net.solid(x, z, h) && !net.contact(x, z, 0.78, h), [x, z])
      lo = Math.min(lo, h)
      hi = Math.max(hi, h)
      prev = h
    }
  }
  assert.equal(n, 203)
  assert.ok(hi - lo > 30)
})

test('the board comes into frame on approach and looking back remains manual', () => {
  const heading = terminal.angle,
    p = tickets.walk.at(-1)
  assert.equal(hallPitch(terminal.world(0, -6), heading, 0.18), 0.18)
  assert.equal(hallPitch(p, heading + Math.PI, 0.18), 0.18)
  assert.equal(hallPitch(p, heading, -0.63), -0.63)
  const tilt = hallPitch(p, heading, 0.18) - 0.087
  const top = Math.atan2(7.124 - 1.621, 28.103 - 22.44)
  assert.ok(top - tilt < 0.51)
  for (let a = -0.87; a < 0.72; a += 0.01)
    assert.ok(hallPitch(p, heading, a + 0.01) > hallPitch(p, heading, a))
})
