import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { kingPap, makeNetwork, east, south, distance, size } from '../src/streets.js'
import { kingHomes, kingHouse, kingFace, plotKey } from '../src/kingPapHomes.js'
import {
  avenueViews,
  conductor,
  papWalkers,
  papTrees,
  atMural,
  institute,
  instituteFloor,
  collegeLeft,
  collegeRight,
} from '../src/kingPapPlan.js'
import { Color, Mesh, PlaneGeometry, Raycaster, Vector3 } from 'three'
import { asphaltRepairs, paintAsphaltRepairs, shapeAsphaltRepairs, streetConditions } from '../src/asphaltRepairs.js'
import { asphaltColor, paintCoverage, roadWear } from '../src/roadCondition.js'
import { paintLanes } from '../src/roadMarkings.js'
import { amiryanVisit } from '../src/amiryanPlan.js'
import { civicIds } from '../src/civicPlan.js'
import { facades } from '../src/republicPlan.js'
import { aramHomes } from '../src/aramPlan.js'
import { conduct, pulse } from '../src/muralMusic.js'
import { addressIndex, key } from '../src/address.js'
import { ground } from '../src/terrain.js'
import { checkFront } from './checkFront.js'
const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
test('Road wear lightens asphalt continuously within the pavement shader’s asphalt range', () => {
  let last = 0
  for (let percent = 0; percent <= 100; percent++) {
    const { r, g, b } = new Color(asphaltColor(percent / 100))
    assert.ok(r >= last && r < 0.235 && b > r && g < b)
    last = r
  }
  assert.ok(new Color(asphaltColor(1)).r > 4 * new Color(asphaltColor(0)).r)
})

test('Wear and repairs per kilometre increase outwards across the mapped network', () => {
  const condition = streetConditions(net)
  const bands = Array.from({ length: 3 }, () => ({ length: 0, wear: 0, repairs: 0 }))
  const seen = new Set()
  for (const edge of net.edges) {
    const street = edge.street
    const plan = condition(street)
    const d = Math.hypot(edge.a.x - east, edge.a.z - south - 320)
    const band = bands[d < 1500 ? 0 : d < 3000 ? 1 : 2]
    band.length += edge.length
    band.wear += edge.length * plan.wear
    if (seen.has(street)) continue
    seen.add(street)
    assert.ok(plan.wear >= 0 && plan.wear <= 1)
    assert.equal(plan.wear, roadWear(street))
    assert.equal(plan, condition(street))
    for (const patch of plan.repairs) {
      const p = patch.points[0]
      const radius = Math.hypot(p.x - east, p.z - south - 320)
      bands[radius < 1500 ? 0 : radius < 3000 ? 1 : 2].repairs++
    }
  }
  assert.equal(seen.size, net.data.roads.length)
  for (const [inner, outer] of [[bands[0], bands[1]], [bands[1], bands[2]]]) {
    assert.ok(outer.wear / outer.length > inner.wear / inner.length + 0.1)
    assert.ok(outer.repairs / outer.length > inner.repairs / inner.length)
  }
})

test('The optional King Pap comparison leaves other roads on generated wear', () => {
  const street = net.edges.find((e) => e.street.en === 'King Pap Street').street
  const other = net.edges.find((e) => e.street.en === 'Abovyan Street').street
  for (const input of [null, '', ' ', 'bad', '-1', '101'])
    assert.equal(streetConditions(net, input)(street).wear, roadWear(street))
  for (const input of ['0', '37.5', '100']) {
    const condition = streetConditions(net, input)
    assert.equal(condition(street).wear, Number(input) / 100)
    assert.equal(condition(other).wear, roadWear(other))
  }
})
const middle = amiryanVisit('Middle')
const pilotEdge = net.nearest(middle.x, middle.z).edge
test('Age adds fillings in place and fades older fills towards the surrounding asphalt', () => {
  const repairs = (wear) => asphaltRepairs(net, pilotEdge, wear)
  assert.deepEqual([0, 0.5, 0.75, 1].map((wear) => repairs(wear).length), [0, 1, 2, 3])
  let previous = []
  for (let step = 0; step <= 20; step++) {
    const wear = step / 20
    const current = repairs(wear)
    for (const patch of previous) {
      const aged = current.find((q) => distance(q.points[0], patch.points[0]) < 0.001)
      assert.deepEqual(aged.points, patch.points)
      assert.ok(new Color(aged.color).r >= new Color(patch.color).r)
      assert.ok(new Color(aged.color).r < new Color(asphaltColor(wear)).r)
    }
    previous = current
  }
})
test('Paint chips deepen in place and leave parts of the worn line legible', () => {
  const coverage = []
  for (let x = 0; x < 256; x++) {
    const sample = (wear) => paintCoverage(wear, x, 48)
    assert.equal(sample(0), 1)
    assert.ok(sample(0.5) >= sample(1))
    coverage.push(sample(1))
  }
  assert.equal(Math.min(...coverage), 0)
  assert.ok(Math.max(...coverage) > 0.65)
  const strokes = []
  const ctx = new Proxy({
    stroke() { strokes.push(this.strokeStyle) },
  }, { get: (target, key) => target[key] ?? (() => {}) })
  const pattern = {}
  paintLanes(ctx, pilotEdge.street, pattern)
  assert.ok(strokes.includes(pattern))
  assert.ok(strokes.every((style) => style === pattern))
})
test('King Pap and a wider Abovyan carriageway get repeatable repairs within their own road edges', () => {
  assert.equal(pilotEdge.street.en, 'King Pap Street')
  assert.equal(asphaltRepairs(net, pilotEdge, 1).length, 3)
  const wider = net.edges.find((e) => e.street.en === 'Abovyan Street' && e.street.w > 12 && e.length > 45)
  for (const edge of [pilotEdge, wider]) {
    const repairs = asphaltRepairs(net, edge, 1)
    assert.ok(repairs.length > 0)
    assert.deepEqual(asphaltRepairs(net, edge, 1), repairs)
    for (const { points } of repairs) {
      for (const p of points) {
        const near = net.nearest(p.x, p.z)
        assert.equal(near.edge, edge)
        assert.ok(near.d + 0.7 < edge.street.w / 2)
        assert.ok(distance(p, edge.a) > 10 && distance(p, edge.b) > 10)
      }
    }
  }
})
test('A mapped crosswalk excludes a repair without moving the other repairs', () => {
  const repairs = asphaltRepairs(net, pilotEdge, 1)
  const crossing = { ...repairs[0].points[0], kind: 'crossing', value: 80 }
  const withCrossing = { ...net, fixtures: (i, j) => [...net.fixtures(i, j), crossing] }
  assert.deepEqual(asphaltRepairs(withCrossing, pilotEdge, 1), repairs.slice(1))
})
test('A repair crossing a tile boundary paints the same world outline on both tiles', () => {
  const points = [{ x: 143, z: 20 }, { x: 145, z: 21 }, { x: 143, z: 22 }]
  const repair = { color: '#565b62', points }
  function draw(tileX) {
    const paths = []
    const ctx = {
      save() {},
      restore() {},
      beginPath() { paths.push([]) },
      lineTo(x, z) { paths.at(-1).push({ x, z }) },
      closePath() {},
      fill() {},
      stroke() {},
    }
    paintAsphaltRepairs(ctx, [repair], tileX - 2, -2, size + 4)
    return paths
  }
  assert.deepEqual(draw(0), [points])
  assert.deepEqual(draw(size), [points])
  assert.deepEqual(draw(size * 2), [])
})
test('Raised and recessed repairs change the mesh height across a seam on sloped pavement', () => {
  const points = [{ x: 143, z: 20 }, { x: 145, z: 20 }, { x: 145, z: 22 }, { x: 143, z: 22 }]
  const grade = (x, z) => x * 0.04 + z * 0.02
  function build(tileX, rise) {
    const geo = new PlaneGeometry(size, size, 4, 4)
    const pos = geo.attributes.position
    for (let i = 0; i < pos.count; i++) pos.setZ(i, grade(tileX + size / 2 + pos.getX(i), size / 2 - pos.getY(i)))
    geo.computeVertexNormals()
    shapeAsphaltRepairs(geo, [{ rise, points }], tileX, 0, size, 2)
    const mesh = new Mesh(geo)
    return (x, z) => {
      const origin = new Vector3(x - tileX - size / 2, size / 2 - z, 100)
      const hit = new Raycaster(origin, new Vector3(0, 0, -1)).intersectObject(mesh)[0]
      return hit.point.z - grade(x, z)
    }
  }
  const west = build(0, 0.048)
  const east = build(size, 0.048)
  const recessed = build(0, -0.045)
  assert.ok(Math.abs(west(143.8, 21) - 0.048) < 0.00001)
  assert.ok(Math.abs(east(144.2, 21) - 0.048) < 0.00001)
  assert.ok(Math.abs(recessed(143.8, 21) + 0.045) < 0.00001)
  assert.ok(Math.abs(west(144, 20.05) - east(144, 20.05)) < 0.00001)
  assert.ok(west(143.8, 20.05) > 0.01 && west(143.8, 20.05) < 0.04)
  assert.ok(Math.abs(west(143.8, 19.95)) < 0.00001)
})
test('King Pap, Amiryan, Byuzand and Zakian have plans across both sides and their split wings', () => {
  const pieces = net.blocks.filter((b) => /^(King Pap|Amiryan|Zakian|Byuzand)/i.test(b.profile.en))
  assert.equal(pieces.length, 74)
  for (const b of pieces)
    assert.ok(
      kingHomes.has(b.id) || civicIds.has(b.id) || facades.has(b.id) || aramHomes.has(b.id),
      String(b.id),
    )
  const arts = net.blocks.filter((b) => kingHomes.has(b.id))
  assert.equal(arts.length, 71)
  assert.equal(new Set(arts.map(plotKey)).size, arts.length)
  const seen = new Set()
  for (const b of arts) {
    const q = kingHouse(b)
    assert.equal(q.surfaces.length, b.pts.length)
    assert.ok(q.surfaces[q.edge])
    if (b.profile.floors) assert.equal(q.floors, b.profile.floors)
    let k = 0
    checkFront(b, (id, p, w) => {
      const row = kingFace(q, k++, w)
      if (row) seen.add(row.type)
      return row
    })
  }
  assert.deepEqual(seen, new Set([...kingHomes.values()].map((q) => q.type)))
})
test('Both street names take the player to the cinema institute. The conductor sits on the shared wall corner', () => {
  const index = addressIndex(net)
  for (const name of ['26 Amiryan', 'King Pap 26', 'Ամիրյան 26', 'Պապ Թագավորի 26']) {
    const match = index.matches.get(key(name))
    assert.equal(index.locate(match).name, 'Theatre and Cinema')
  }
  for (const q of avenueViews) assert.ok(kingPap.includes(q))
  assert.equal(avenueViews.length, 23)
  const col = net.blocks.find((q) => q.id === conductor.id)
  for (const [s, i] of [
    [collegeLeft, 0],
    [collegeRight, 2],
  ]) {
    assert.ok(distance(s.origin, col.pts[1]) < 0.001)
    assert.ok(Math.abs(s.local(col.pts[i].x, col.pts[i].z).z) < 0.001)
  }
  assert.ok(atMural(conductor.lookout))
  assert.ok(!atMural(avenueViews[2]))
})
test('Theatre institute steps rise by four equal treads and meet the doors', () => {
  let last = 0,
    n = 0
  for (let i = 0; i < 235; i++) {
    const p = institute.world(0.36, 2.84 - i * 0.01)
    const y = ground(p.x, p.z)
    assert.ok(!net.contact(p.x, p.z, 0.43, y))
    assert.ok(y >= last && y - last < 0.147)
    if (y - last > 0.14) n++
    last = y
  }
  assert.equal(n, 4)
  assert.ok(Math.abs(last - 0.572) < 0.001)
  const a = institute.world(-2.4, 0.8)
  assert.equal(instituteFloor(a.x, a.z), undefined)
})
function margin(p) {
  const near = net.nearest(p.x, p.z)
  return near.d - near.edge.street.w / 2
}
test('Added walkers stay on pavement, clear of façades, traffic and new tree trunks', () => {
  const trees = papTrees.map(([x, z]) => ({ x: x + east, z: z + south }))
  for (const p of trees) assert.ok(margin(p) > 0.7 && !net.contact(p.x, p.z, 0.49, 0))
  for (const [s, , x, z, u, v] of papWalkers) {
    for (let k = 0; k <= 240; k++) {
      const p = s.world(x + ((u - x) * k) / 240, z + ((v - z) * k) / 240)
      assert.ok(margin(p) > 0.7 && !net.contact(p.x, p.z, 0.49, 0))
      for (const q of trees) assert.ok(distance(p, q) > 0.9)
    }
  }
  for (const q of avenueViews) for (const p of trees) assert.ok(distance(p, q) > 1)
})
test('The complete 6/8 cue plays once per beat. A miss cannot be overwritten by key repeats', () => {
  const music = conduct()
  let notes = []
  const play = (n) => notes.push(n)
  function run(first, hits) {
    assert.equal(music.tap(first), 'start')
    let result
    for (let k = 0; k < 12; k++) {
      const t = first + (k + (k === 11 ? 0.56 : 0.02)) * pulse
      result = music.update(t, true, play)
      if (k >= 3 && k < 11) {
        const when = k < hits + 3 ? t : t + 0.218
        assert.equal(music.tap(when), k < hits + 3 ? 'hit' : 'miss')
        assert.equal(music.tap(when + 0.004), undefined)
      }
    }
    assert.equal(music.hits, hits)
    assert.equal(music.active, false)
    return result.reward
  }
  assert.equal(run(2, 5), 0)
  assert.deepEqual(notes, [-3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7])
  assert.equal(run(16, 6), 1200)
  assert.equal(run(30, 8), 0)
})
test('Leaving the mural cancels the score and resets the next count-in', () => {
  const m = conduct()
  m.tap(1)
  m.tap(1 + 3 * pulse)
  assert.equal(m.hits, 1)
  assert.equal(
    m.update(4, false, () => assert.fail()),
    undefined,
  )
  assert.ok(!m.active)
  assert.equal(m.tap(8), 'start')
  assert.equal(m.hits, 0)
  assert.match(m.hint(8.15), /Get ready/)
})
