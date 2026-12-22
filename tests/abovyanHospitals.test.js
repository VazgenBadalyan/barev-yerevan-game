import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { abovyan, makeNetwork, pins } from '../src/streets.js'
import { elevation } from '../src/elevation.js'
import { hospitalStudy, hospitalSquareStudy, hospitalUpper } from '../src/abovyanHospitals.js'
import { hospitalEaves, hospitalTop, squareHospital } from '../src/centralHeights.js'
import { studyFace } from '../src/yardFronts.js'
import { mixPoint } from '../src/passagePlan.js'
const city = makeNetwork(data)
const blocks = city.blocks.filter((q) => q.id === squareHospital)
const main = blocks.find((q) => q.upperWing)
const link = blocks.find((q) => !q.upperWing)
const high = (b) => Math.max(...b.pts.map((a) => elevation(a.x, a.z)))

test('The hospital stops face the entry, the portico and the curved Heratsi wing', () => {
  for (const [id, k] of [
    [626651840, 27],
    [98621046, 3],
    [132997168, 4],
  ]) {
    const b = city.blocks.find((q) => q.id === id),
      a = b.pts[k],
      d = b.pts[k + 1]
    assert.ok(hospitalStudy(b, k))
    assert.equal(studyFace(b, k), hospitalStudy(b, k))
    const p = abovyan.find((q) => q.id === id).walk.at(-1)
    const mid = mixPoint(a, d, 0.5)
    const looking = Math.atan2(mid.x - p.x, p.z - mid.z)
    assert.ok(Math.cos(looking - p.yaw) > 0.935, id + ' camera')
    assert.ok(!city.solid(p.x, p.z) && !city.contact(p.x, p.z, 0.8))
    const road = city.nearest(p.x, p.z, true)
    assert.ok(city.route(road, pins[2]).length && city.route(pins[2], road).length)
  }
})

test('At No. 60 the tall block ends before the curved wall and both portals stay open', () => {
  assert.equal(blocks.length, 2)
  assert.equal(main.h, hospitalTop)
  assert.equal(main.upperWing.base, hospitalEaves)
  assert.equal(link.h, hospitalEaves)
  assert.deepEqual(
    main.upperWing.pts,
    [0, 1, 2, 18].map((i) => main.pts[i]),
  )
  for (const b of blocks) {
    for (const k of b.pts.keys()) {
      const draw = hospitalSquareStudy(b, k)
      if (b.passageWalls?.has(k)) assert.equal(draw, undefined)
      else {
        assert.ok(draw)
        assert.equal(studyFace(b, k), draw)
      }
    }
  }
  const cut = main.passageWalls.get(8).plan
  assert.equal(cut, link.passageWalls.get(2).plan)
  assert.equal(cut.top, Math.min(high(link), high(main)) + hospitalEaves)
  const { x, z } = mixPoint(cut.entry, cut.exit, 0.5)
  const y = elevation(x, z)
  assert.ok(!city.contact(x, z, 1.055, y))
  assert.ok(cut.soffit(x, z) - y >= cut.limit)
})

test('The higher end closes at the roof without raising the whole terrace', () => {
  const base = high(main) + hospitalEaves
  let panels = 0,
    peak = 0
  const surface = (width) => ({
    width,
    panel(x, lo, hi, z, w, color, kind) {
      assert.ok([x, lo, hi, z, w, color, kind].every(Number.isFinite) && w > 0 && hi > lo)
      panels++
    },
    quad(pts, kind, color) {
      assert.ok([...pts.flat(), kind, color].every(Number.isFinite))
      peak = Math.max(peak, ...pts.map((p) => p[1]))
    },
  })
  hospitalUpper(
    { frame: () => surface(0), edge: ([x, z], [u, v]) => surface(Math.hypot(x - u, z - v)) },
    main,
    base,
  )
  assert.ok(panels > 40 && panels < 220)
  assert.ok(peak > high(main) + main.h && peak < high(main) + main.h + 2)
})
