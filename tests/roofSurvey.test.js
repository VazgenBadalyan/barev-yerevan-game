import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import farRoofs from '../public/map/roofs.json' with { type: 'json' }
import nearRoofs from '../src/earlierRoofs.json' with { type: 'json' }
import oldNotes from '../tools/earlier-roofs.json' with { type: 'json' }
import avenue from '../src/deghatanTrees.json' with { type: 'json' }
import gardens from '../src/kondGardens.json' with { type: 'json' }
import { elevation } from '../src/elevation.js'
import records from '../src/roofObservations.json' with { type: 'json' }
import reports from '../tools/roof-reviews.json' with { type: 'json' }
import { insidePolygon, makeNetwork, east, south } from '../src/streets.js'
import { plotId } from '../src/plotVisit.js'
import { surveyedRoof } from '../src/roofSurvey.js'
import { roofObservation } from '../tools/surveys/roofSurvey.js'
import { roofEye } from '../src/roofView.js'
import { frame } from '../src/sites.js'
import { civicIds } from '../src/civicPlan.js'
import { near } from '../tools/roofs.mjs'

const earlier = { ...farRoofs, ...nearRoofs }
const net = makeNetwork(data)
net.addRoofs(farRoofs)
const known = new Map(net.blocks.map((b) => [plotId(b, east, south), b]))
const sites = net.blocks.filter((b) => b.roofSurvey)
test('Aerial studies resolve by complete footprint and leave rejected or separate models alone', () => {
  assert.equal(sites.length, Object.keys(records).length)
  assert.equal(sites.length, 159)
  for (const [k, [kind, note, date, source]] of Object.entries(reports)) {
    assert.ok(note.length >= 10)
    assert.match(date, /^20\d\d-\d\d-\d\d$/)
    assert.match(source, /^https:\/\/api\.openaerialmap\.org\/meta\/[a-f\d]{24}$/)
    const b = known.get(k)
    assert.ok(b, k)
    const accepted = !['Inconclusive', 'Keep dedicated design'].includes(kind)
    assert.equal(Boolean(b.roofSurvey), accepted)
    // The same rule as for the older notes below: a fact may give the sheet another colour.
    const paint = b.fact?.roofColor
    if (paint == null) assert.deepEqual(b.roofSurvey, records[k])
    else {
      assert.deepEqual(b.roofSurvey[1], paint, k)
      for (const [i, part] of records[k].entries()) if (i !== 1 && i !== 8) assert.deepEqual(b.roofSurvey[i], part, k)
    }
    if (!accepted) continue
    assert.ok(!b.profile.roofLevel && !b.watch && !b.yardUse?.pavilion)
    const [, x, z] = k.split(',').map(Number)
    assert.equal(roofObservation(b.id, [x, z]), records[k])
    assert.equal(roofObservation(b.id, [x, z + 3]), undefined)
  }
  const parts = sites.filter((b) => b.id === 31856527)
  assert.equal(parts.length, 2)
  assert.notEqual(parts[0].roofSurvey[1], parts[1].roofSurvey[1])
})
const previous = net.blocks.filter((b) => b.earlierRoof)
test('Moskovyan 9 keeps its raised basement, mapped eaves and three roof sections', () => {
  const b = known.get('137377151,5827,604')
  assert.equal(b.profile.roofLevel.levels, 3.5)
  assert.equal(b.profile.floors, 3)
  assert.equal(b.h, 12.19)
  assert.equal(b.profile.entrances.length, 2)
  const [kind, , , coords, , sides, fittings, , pigments] = b.earlierRoof
  assert.equal(kind, 'H')
  assert.equal(new Set(pigments).size, 5)
  assert.equal(fittings.length, 4)
  const points = new Set(sides.map((i) => [coords[3 * i], coords[3 * i + 2]].join(',')))
  for (const p of b.pts) {
    const key = [p.x - b.pts[0].x, p.z - b.pts[0].z].map((v) => Math.round(v * 100)).join(',')
    assert.ok(points.has(key))
  }
  assert.equal(coords.filter((y, i) => i % 3 === 1 && y > 0).length, 5)
})

test('Older roof notes retain exact wings and give way to newer surveys and roof levels', () => {
  assert.equal(Object.keys(earlier).length, previous.length)
  assert.equal(Object.keys(oldNotes).length, previous.length)
  const forms = {
    flat: 'F',
    gabled: 'G',
    hipped: 'H',
    skillion: 'C',
    pyramidal: 'P',
    gambrel: 'B',
    saltbox: 'S',
  }
  assert.ok(previous.length >= 786)
  for (const b of previous) {
    const key = plotId(b, east, south)
    // A photo may correct the colour of the sheet, never the shape seen from the air.
    const paint = b.fact?.roofColor
    if (paint == null) assert.deepEqual(earlier[key], b.earlierRoof)
    else {
      assert.deepEqual(b.earlierRoof[1], paint, key)
      for (const [i, part] of earlier[key].entries()) if (i !== 1 && i !== 8) assert.deepEqual(b.earlierRoof[i], part, key)
    }
    if (forms[b.profile.roof]) assert.equal(b.earlierRoof[0], forms[b.profile.roof], key)
    assert.ok(![563571183, 1193176066].includes(b.id) && b.profile.plaza?.kind !== 'erebuni')
    assert.ok(
      !reports[key] &&
        !b.roofSurvey &&
        !b.profile.roofLevel?.count &&
        !b.profile.roofLevel?.rings.length &&
        !b.profile.roofLevel?.shape &&
        !b.plotOrigin &&
        !b.watch &&
        !b.yardUse?.pavilion,
    )
    const [form, hues, lat, lon] = oldNotes[key]
    assert.ok(form && hues && Math.abs(lat - 40.185) < 0.04 && Math.abs(lon - 44.515) < 0.055)
  }
  const heights = (id) => {
    const roof = previous.find((b) => b.id === id).earlierRoof
    return new Set(roof[3].filter((_, i) => i % 3 === 1))
  }
  assert.equal(heights(563700418).size, 2) // The five slopes meet at a single peak.
  assert.ok(heights(470280106).size >= 3) // Pitch changes between eave and ridge.
  const atrium = previous.find((b) => b.id === 473074149)
  const parent = net.blocks.find((b) => b.id === 473074150)
  assert.ok(parent.h < atrium.h)
  const rooflight = atrium.earlierRoof[6].find((d) => d[0] === 'atrium')
  assert.deepEqual(rooflight.slice(3, 5), [2020, 4030])
  const twin = previous.find((b) => b.id === 474353718)
  assert.equal(twin.earlierRoof[6].filter((d) => d[0] === 'glass').length, 2)
  const school = previous.find((b) => b.id === 218665875)
  assert.equal(school.earlierRoof[0], 'H')
  assert.equal(new Set(school.earlierRoof[8]).size, 2)
  for (const id of [49735105, 49735113, 49735110]) {
    const b = previous.find((b) => b.id === id)
    assert.equal(b.earlierRoof[6].filter((a) => a[0] === 'core').length, 2)
  }
})
for (const [name, plants, min, x0, x1, z0, z1] of [
  ['Kond', gardens, 100, -1460, -740, -55, 734],
  ['Deghatan', avenue, 10, -420, -226, 925, 1231],
])
  test(name + ' crowns have space for a trunk away from walls and traffic', () => {
    assert.ok(plants.length > min)
    for (const [u, v, h] of plants) {
      const x = u + east,
        z = v + south,
        y = elevation(x, z)
      assert.ok(u > x0 && u < x1 && v > z0 && v < z1 && h >= 4 && h <= 16)
      assert.ok(!net.solid(x, z, y) && !net.contact(x, z, 1, y))
      for (const e of net.near(x, z)) {
        const t = Math.max(0, Math.min(e.length, (x - e.a.x) * e.nx + (z - e.a.z) * e.nz))
        assert.ok(Math.hypot(x - e.a.x - t * e.nx, z - e.a.z - t * e.nz) >= e.street.w / 2 + 0.8)
      }
    }
  })
test('Valleys, hips and adjoining sheet repairs cover each mapped roof exactly once within centimetre rounding', () => {
  let count = 0
  for (const b of sites.concat(previous)) {
    const [kind, paint, angle, xyz, tri, edges, fixtures, ridges, tints] = b.roofSurvey ?? b.earlierRoof
    const k = plotId(b, east, south)
    assert.ok(['H', 'G', 'X', 'C', 'F', 'P', 'B', 'S'].includes(kind))
    assert.ok(Number.isFinite(angle + paint))
    assert.equal(tri.length % 3, 0)
    assert.ok(tints.length === 0 || tints.length === tri.length / 3)
    assert.ok(tints.every(Number.isInteger))
    for (const i of [...tri, ...edges, ...ridges])
      assert.ok(Number.isInteger(i) && i >= 0 && 3 * i < xyz.length)
    const areaOf = (pts) =>
      Math.abs(
        pts.reduce((v, p, i) => {
          const q = pts[(i + 1) % pts.length]
          return v + p.x * q.z - p.z * q.x
        }, 0),
      )
    const area = areaOf(b.roofPts ?? b.pts) - (b.courts || []).reduce((v, c) => v + areaOf(c.pts), 0)
    let sum = 0
    for (let i = 0; i < tri.length; i += 3) {
      const [a, c, d] = tri.slice(i, i + 3).map((j) => j * 3)
      sum +=
        Math.abs(
          (xyz[c] - xyz[a]) * (xyz[d + 2] - xyz[a + 2]) - (xyz[d] - xyz[a]) * (xyz[c + 2] - xyz[a + 2]),
        ) / 1e4
    }
    assert.ok(Math.abs(sum - Math.abs(area)) < 0.18 + 0.0018 * sum, k + ' ' + sum + ' vs ' + area)
    const local = civicIds.has(b.id) ? frame(b.pts[0].x, b.pts[0].z, 0.49) : undefined
    const f = {
      quad(points, kind, tint, uv) {
        count++
        assert.ok(points.length === 4 && points.flat().every(Number.isFinite))
        assert.ok(Number.isFinite(tint + kind))
        if (uv) assert.ok(uv.flat().every(Number.isFinite))
      },
    }
    for (const [, x, z, w, d, h, , lo, hi] of fixtures)
      assert.ok(Number.isFinite(x + z + lo + hi) && w > 0 && d > 0 && h > 0 && lo <= hi)
    surveyedRoof(b.roofSurvey ?? b.earlierRoof, b.pts[0], b.h, f, local)
  }
  assert.ok(count < 26000 + 95 * previous.length, count)
})
test('Overhead views face the correct building and remain finite on narrow and wide displays', () => {
  for (const b of sites.concat(previous)) {
    const camera = roofEye(b, net)
    for (const [aspect, tilt] of [
      [0.464, 1.012],
      [1.78, 0.48],
      [1.78, 1.56],
    ]) {
      const p = camera(0.69, tilt, 1, aspect)
      assert.ok(p.y > p.focus.y)
      assert.ok(Number.isFinite(p.x + p.y + p.z))
      assert.ok(p.focus.x >= Math.min(...b.pts.map((p) => p.x)))
      assert.ok(p.focus.z <= Math.max(...b.pts.map((p) => p.z)))
    }
  }
})

test('The Parpetsi 10 apex faces every eave, including the short recessed wall', () => {
  const b = known.get('302708839,-4575,897')
  const [kind, , , xyz] = b.earlierRoof
  assert.equal(kind, 'P')
  const high = []
  const peak = Math.max(...xyz.filter((_, i) => i % 3 === 1))
  for (let i = 0; i < xyz.length; i += 3)
    if (xyz[i + 1] === peak) high.push([b.pts[0].x + xyz[i] / 100, b.pts[0].z + xyz[i + 2] / 100])
  assert.equal(high.length, 1)
  const [[x, z]] = high
  const sides = b.pts.map((p, i) => {
    const a = b.pts[(i + 1) % b.pts.length]
    return Math.sign((p.x - x) * (a.z - z) - (p.z - z) * (a.x - x))
  })
  assert.equal(sides.length, 6)
  assert.ok(sides.every((v) => v !== 0 && v === sides[0]))
})
test('The circular covering in Proshyan first lane is centred on 60/5', () => {
  const b = previous.find((b) => b.id === 464776534)
  assert.equal(b.profile.number, '60/5')
  const [type, , , w, d] = b.earlierRoof[6][0]
  assert.equal(type, 'lantern')
  assert.equal(w, d)
  assert.ok(w > 1390 && w < 1500)
})

test('Ayas has two separately capped circular wings and a low neck between them', () => {
  for (const id of [373722119, 373722120]) {
    const b = previous.find((b) => b.id === id)
    const [form, , , xyz, tri, , , creases] = b.earlierRoof
    assert.equal(form, 'P')
    const rises = xyz.filter((v, i) => i % 3 === 1 && v > 0)
    assert.equal(rises.length, 1)
    assert.equal(tri.length, b.pts.length * 3)
    assert.equal(creases.length, b.pts.length * 2)
  }
  assert.equal(previous.find((b) => b.id === 373722121).earlierRoof[0], 'C')
  const hip = previous.find((b) => b.id === 373722117).earlierRoof
  assert.equal(hip[0], 'H')
  assert.equal(hip[6].filter((a) => a[0] === 'stack').length, 4)
})

test('The three solar arrays stay inside their own stepped roof outlines', () => {
  for (const [id, count] of [
    [476282992, 61],
    [476283409, 12],
    [173303545, 3],
  ]) {
    const b = previous.find((b) => b.id === id)
    const [origin] = b.pts
    const panels = b.earlierRoof[6]
    assert.equal(panels.length, count)
    for (const [kind, x, z, w, d, , a] of panels) {
      assert.equal(kind, 'solar')
      const t = (a * Math.PI) / 180
      for (const u of [-w / 2, w / 2])
        for (const v of [-d / 2, d / 2]) {
          assert.ok(
            insidePolygon(
              b.pts,
              origin.x + (x + u * Math.cos(t) - v * Math.sin(t)) / 100,
              origin.z + (z + u * Math.sin(t) + v * Math.cos(t)) / 100,
            ),
          )
        }
    }
  }
})

test('The roofs around the first square and of the landmarks come with the game, the others follow', () => {
  assert.deepEqual(Object.keys(nearRoofs).filter((key) => !near(key)), [])
  assert.deepEqual(Object.keys(farRoofs).filter(near), [])
  const city = makeNetwork(data)
  assert.equal(city.roofed, false)
  assert.equal(city.blocks.filter((b) => b.earlierRoof).length, Object.keys(nearRoofs).length)
  city.addRoofs(farRoofs)
  assert.equal(city.blocks.filter((b) => b.earlierRoof).length, previous.length)
  assert.equal(previous.length, Object.keys(earlier).length, 'every study has its house')
})
