import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import farRoofs from '../public/map/roofs.json' with { type: 'json' }
import { makeNetwork, east, south } from '../src/streets.js'
import { elevation } from '../src/elevation.js'
import { upperLaneStudy, upperLaneTrees } from '../src/upperLaneFronts.js'
import { metroStudy, metroTrees } from '../src/metroFronts.js'
import { windowStudy } from '../src/windowFronts.js'
import { leoStudy } from '../src/leoFronts.js'
import { khanjyanStudy } from '../src/khanjyanFronts.js'
import { avenuePlanting, avenueParking, avenueYardWall } from '../src/avenueYards.js'
import { innerCorner } from '../src/innerCorners.js'
import { lavashUpper, tumanyanStudy } from '../src/tumanyanWalk.js'
import { hanraStudy } from '../src/hanraStreet.js'
import { sarmenStudy } from '../src/sarmenFronts.js'
import { sayatStudy } from '../src/sayatFronts.js'
import { sportsWall } from '../src/pyunikFronts.js'
import { abovyanStudy } from '../src/abovyanFronts.js'
import { mashtotsStudy } from '../src/prospectFronts.js'
import { byronFace } from '../src/byronFronts.js'
import { zavaryanFace } from '../src/zavaryanFronts.js'
import { charentsFace } from '../src/charentsFronts.js'
import { academyFace } from '../src/academyFronts.js'
import { vardanantsFace } from '../src/vardanantsFronts.js'
import { deghatanFace } from '../src/deghatanFronts.js'
import { paronyanStudy } from '../src/paronyanStudies.js'
import { teryanFace } from '../src/teryanFronts.js'
import { buzandFace } from '../src/buzandFronts.js'
import { pushkinFace } from '../src/pushkinFronts.js'
import { studyFace, yardFacade } from '../src/yardFronts.js'

const net = makeNetwork(data)
net.addRoofs(farRoofs)

for (const [name, study, count] of [
  ['Pushkin', pushkinFace, 25],
  ['Buzand', buzandFace, 29],
  ['Teryan', teryanFace, 32],
  ['Paronyan', paronyanStudy, 11],
  ['Deghatan', deghatanFace, 15],
  ['Vardanants', vardanantsFace, 14],
  ['Academy', academyFace, 3],
  ['Charents', charentsFace, 18],
  ['Pyunik grounds', sportsWall, 5],
  ['Above the Cascade', upperLaneStudy, 7],
  ['Yeritasardakan Metro', metroStudy, 3],
  ['Window walk', windowStudy, 7],
  ['Leo', leoStudy, 19],
  ['Khanjyan', khanjyanStudy, 20],
  ['Myasnikyan', avenueYardWall, 8],
  ['Cascade returns and Pushkin yards', innerCorner, 6],
  ['Tumanyan', tumanyanStudy, 22],
  ['Hanrapetutyan', hanraStudy, 13],
  ['Sarmen and Zarobyan', sarmenStudy, 8],
  ['Sayat-Nova', sayatStudy, 24],
  ['Abovyan', abovyanStudy, 17],
  ['Mashtots Avenue', mashtotsStudy, 24],
  ['Byron', byronFace, 14],
  ['Zavaryan', zavaryanFace, 10],
]) {
  test(name + ' details are attached to their own wall segments and generate valid surfaces', () => {
    const found = new Set()
    let quads = 0
    for (const b of net.blocks) {
      for (const [k, a] of b.pts.entries()) {
        const draw = study(b, k)
        if (!draw) continue
        assert.equal(studyFace(b, k), draw)
        found.add(b.id)
        const end = b.pts[(k + 1) % b.pts.length]
        const dx = end.x - a.x,
          dz = end.z - a.z,
          w = Math.hypot(dx, dz)
        const base = Math.max(...b.pts.map((p) => elevation(p.x, p.z)))
        const at = (u) =>
          elevation(a.x + dx * (0.5 + (b.profile.sign * u) / w), a.z + dz * (0.5 + (b.profile.sign * u) / w))
        const mesh = {
          panel(x, lo, hi, z, W, tint, kind, shade = 1) {
            assert.ok(
              [x, lo, hi, z, W, tint, kind, shade].every(Number.isFinite) && W > 0 && hi > lo,
              [b.id, k, x, lo, hi, W].join(','),
            )
            quads++
          },
          quad(points, kind, tint) {
            assert.ok(points.length === 4 && points.every((p) => p.length === 3 && p.every(Number.isFinite)))
            assert.ok(Number.isFinite(kind) && Number.isFinite(tint))
            quads++
          },
        }
        for (const busy of [() => true, () => false])
          assert.ok(yardFacade(b, k, mesh, w, base, b.h, at, busy))
      }
    }
    assert.equal(found.size, count)
    assert.ok(quads > 1000)
  })
}

test('The six floors above Lavash keep the restaurant windows and terrace clear', () => {
  const b = net.blocks.find((q) => q.id === 32804175)
  const [a, d] = b.pts.slice(2)
  const levels = new Set()
  const check = (y) => assert.ok(y >= 8.88 && y <= b.h + 0.12, 'Above Lavash at ' + y)
  lavashUpper(
    {
      panel(x, y, top, z, w, tint, kind) {
        check(y)
        check(top)
        if (kind >= 6 && kind <= 11) levels.add(Math.floor(((y - 8.884) * 6) / (b.h - 8.884)))
      },
      quad(pts) {
        for (const p of pts) check(p[1])
      },
    },
    Math.hypot(a.x - d.x, a.z - d.z),
    b.h,
  )
  assert.deepEqual([...levels], [0, 1, 2, 3, 4, 5])
})
test('The two new parking areas leave the avenue, bays and walls clear', () => {
  for (const [i, [u, v]] of [...avenueParking, ...avenuePlanting].entries()) {
    const x = u + east,
      z = v + south,
      y = elevation(x, z),
      r = net.nearest(x, z, false, y)
    const car = i < avenueParking.length
    assert.ok(!net.solid(x, z, y) && !net.contact(x, z, car ? 2.69 : 1.5, y), String(i))
    assert.ok(r.d - r.edge.street.w / 2 > (car ? 3 : 1.7), String(i))
    for (const [j, [X, Z]] of avenueParking.entries())
      if (i !== j) assert.ok(Math.hypot(u - X, v - Z) > 2.97, [i, j].join(','))
  }
  const house = net.blocks.find((b) => b.id === 173303540)
  assert.equal(house.earlierRoof[6].filter((d) => d[0] === 'dormer').length, 4)
  assert.equal(house.profile.floors, 2)
})
test('The upper lane keeps the walkable terrace, revised storeys and road clearances', () => {
  for (const [id, rows] of [
    [472305809, 5],
    [472305808, 5],
    [472305807, 7],
    [168053422, 7],
  ]) {
    const b = net.blocks.find((q) => q.id === id)
    assert.equal(b.profile.mappedStoreys, 3)
    assert.equal(b.profile.floors, rows)
    assert.equal(b.profile.cascade.floors, rows)
    assert.ok(b.h >= 3 * rows && b.h < 3.5 * rows)
  }
  for (const [u, v] of [...upperLaneTrees, ...metroTrees]) {
    const x = east + u,
      z = south + v,
      y = elevation(x, z),
      rd = net.nearest(x, z, false, y)
    assert.ok(!net.contact(x, z, 0.8, y) && !net.solid(x, z, y))
    assert.ok(rd.d > rd.edge.street.w * 0.5 + 0.97)
  }
  for (let z = -971; z <= -900; z += 1) {
    const wheel = {}
    elevation(east - 13.3, south + z, wheel)
    assert.ok(Math.abs(wheel.gradeX) < 0.065)
    assert.ok(wheel.grade > 0 && wheel.grade < 0.152)
  }
})
