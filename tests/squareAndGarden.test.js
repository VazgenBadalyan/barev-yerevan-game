import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork, abovyan } from '../src/streets.js'
import { courtTowerId, courtView, shopCourt, courtTap, courtWall, benchWalls } from '../src/abovyanCourt.js'
import { galleryAxes, galleryCrown, galleryShoulder, galleryId, course } from '../src/galleryCrown.js'
import { plazaPoint } from '../src/republicPlan.js'
import { postOffice, postFence, postSteps } from '../src/saryanPlan.js'
import { tumanyanStudy } from '../src/tumanyanWalk.js'
import { wingHeight, endWidth } from '../src/brusovWing.js'
import { nearestTap, stampBook } from '../src/invitations.js'
import { ground } from '../src/terrain.js'
import { elevation } from '../src/elevation.js'

const map = makeNetwork(data)
const block = (id) => map.blocks.find((b) => b.id === id)
function walk(frame, x, z, r = 0.49) {
  const p = frame.world(x, z)
  assert.ok(!map.solid(p.x, p.z) && !map.contact(p.x, p.z, r, ground(p.x, p.z)), 'Obstruction at ' + [x, z])
}
test('Aram 1 has one clipped lantern centred on the mapped courtyard with seven lights per row', () => {
  const b = block(galleryId)
  assert.equal(b.h, galleryShoulder)
  const [x, z, angle] = galleryAxes(b.pts)
  assert.ok(Math.hypot(x - 7.91, z + 183) < 0.05)
  assert.ok(Math.abs(angle + 0.041) < 0.001)
  const [a, d] = b.pts.map(plazaPoint)
  const half = Math.hypot(a[0] - d[0], a[1] - d[1]) / 2
  const rim = course(15.76, 5.28, 22)
  assert.equal(new Set(rim.map((p) => p.join())).size, 8)
  assert.ok(rim.every(([u, , v]) => Math.max(Math.abs(u), Math.abs(v)) < half))
  const panes = new Map()
  const face = {
    shift() {
      return this
    },
    quad(points) {
      assert.ok(points.flat().every(Number.isFinite))
    },
    box(material, x, y, z, w, h, d) {
      assert.ok(w > 0 && h > 0 && d > 0)
    },
    panel(x, lo, hi, z, w, tint, kind) {
      assert.ok(w > 0 && lo < hi)
      if (kind >= 6 && kind < 12) {
        const key = [lo, x].join()
        panes.set(key, (panes.get(key) || 0) + 1)
      }
    },
  }
  galleryCrown({ frame: () => face }, b)
  // Three rows of seven, counted on photos of the tower taken from the square.
  assert.equal(panes.size, 21)
  assert.ok([...panes.values()].every((n) => n === 4))
})
test('The sloping fence blocks vehicles and walkers but leaves the Saryan sidewalk clear', () => {
  assert.equal(postFence.length, 10)
  for (const { x, z, top, angle } of postFence) {
    const p = postOffice.world(x, z)
    assert.ok(Math.abs(top - elevation(p.x, p.z) - 3.61) < 0.001)
    assert.ok(map.solid(p.x, p.z))
    for (const radius of [0.4, 1.05]) assert.ok(map.contact(p.x, p.z, radius, ground(p.x, p.z)))
    if (!angle) assert.ok(z > postSteps.at(-1).end)
  }
  for (let x = -28; x <= 28; x += 0.25) walk(postOffice, x, 11.9)
})
test('The stepped east end of the university meets the lower two-arch link', () => {
  const end = block(1278603831),
    link = block(1271641554),
    long = block(168367694)
  assert.ok(Math.abs(wingHeight - end.h) < 0.1 && end.h > long.h && long.h > link.h)
  const draw = tumanyanStudy(long, 0)
  const balconyCentres = new Set()
  const wall = {
    quad(points) {
      assert.ok(points.flat().every(Number.isFinite))
      if (points[2][1] === 12.732 && points[2][2] === 0.197) balconyCentres.add(points[2][0])
    },
    panel(x, lo, hi, z, w) {
      assert.ok([x, lo, hi, z, w].every(Number.isFinite) && w > 0 && lo < hi)
    },
  }
  draw(
    long,
    0,
    wall,
    44,
    long.h,
    () => 0,
    () => false,
  )
  assert.equal(balconyCentres.size, 9)
  assert.deepEqual(end.pts[1], link.pts[0])
  assert.deepEqual(link.pts[1], long.pts[0])
  assert.equal(long.profile.floors, 4)
  assert.equal(link.profile.floors, 4)
  const width = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
  assert.ok(Math.abs(width(...end.pts) - endWidth) < 0.001)
  const campus = map.blocks.find((q) => q.id === 98621066 && q.pts.some((p) => width(p, end.pts[1]) < 0.01))
  assert.ok(campus && Math.abs(width(campus.pts[3], campus.pts[4]) - endWidth - 40.75) < 0.12)
})
test('Walk from the Abovyan stop to the side-facing tap and take a single stamp', () => {
  const b = block(courtTowerId)
  assert.equal(b.profile.floors, 13)
  assert.equal(b.profile.mappedStoreys, 12)
  assert.ok(abovyan.includes(courtView))
  for (let z = 36.79; z >= 0.91; z -= 0.15) walk(shopCourt, 2.59, z)
  for (let x = 2.59; x > -0.99; x -= 0.12) walk(shopCourt, x, courtWall.z)
  for (const w of [courtWall, ...benchWalls]) {
    const p = shopCourt.world(w.x, w.z)
    assert.ok(map.solid(p.x, p.z))
  }
  const next = nearestTap(shopCourt.world(-0.99, courtWall.z))
  assert.equal(next, courtTap)
  const spout = shopCourt.local(next.spout.x, next.spout.z)
  assert.ok(spout.x > courtWall.x + courtWall.w)
  const book = stampBook()
  book.drink(next)
  book.drink(next)
  assert.equal(book.drank.size, 1)
})
