import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork } from '../src/streets.js'
import { plazaPoint } from '../src/republicPlan.js'
import { crossings, lakeCentre, avenuePoint } from '../src/northPlan.js'
import { hill } from '../src/sites.js'
import { court, datum, stage, streetLevel } from '../src/matenadaranPlan.js'
import { ground } from '../src/terrain.js'
import { reserve } from '../src/civicPlan.js'
import { inGarden, onBank, onLakeStone, sightReserve } from '../src/sightcentreReserve.js'
import {
  avenueFloor, avenuePieces, bowl, carpet, cinemaFloor, forecourt, kinds, laneRings, lakeFloor, lawns,
  matenadaranFloor, philharmonicCourt, squareFloor, terrace, zebras,
} from '../src/sightcentrePlan.js'
import { castNames, isStone, knead } from '../src/sightcentreFigures.js'
import { clippedRows } from '../src/sightcentrePlan.js'
import { government, governmentWing, ministry, ministryCorner, ministryTower, ministryWing, wingBay } from '../src/sightcentreMinistry.js'
import { gable, museum, museumFront } from '../src/sightcentreMuseum.js'
import { steps } from '../src/sightcentreSteps.js'
import { boxFaces, pillarFaces } from '../src/sightcentreTrim.js'
import { inWater, plainInWater } from '../src/sightcentreMirror.js'
import { cityPoint } from '../src/republicPlan.js'

const map = makeNetwork(data)
const pool = map.pool.map(plazaPoint)
const inside = (pts, x, z) => {
  let odd = false
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [a, b] = pts[i], [c, d] = pts[j]
    if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) odd = !odd
  }
  return odd
}
// Every triangle of a floor looks to the side its light says, and no number is lost.
function sound(name, out, most) {
  const { position, normal, lay, index } = out
  assert.equal(position.length, normal.length, name)
  assert.equal(position.length / 3, lay.length / 4, name)
  assert.ok(position.every(Number.isFinite) && lay.every(Number.isFinite), name)
  assert.ok(index.length / 3 <= most, `${name}: ${index.length / 3} triangles`)
  const at = (list, i) => list.slice(i * 3, i * 3 + 3)
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = index.slice(i, i + 3).map((k) => at(position, k))
    const u = b.map((v, k) => v - a[k]), v = c.map((q, k) => q - a[k]), n = at(normal, index[i])
    const face = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
    if (Math.hypot(...face) > 1e-6) assert.ok(face[0] * n[0] + face[1] * n[1] + face[2] * n[2] > 0, `${name}: triangle ${i / 3} is inside out`)
  }
  const known = new Set(Object.values(kinds))
  for (let i = 2; i < lay.length; i += 4) assert.ok(known.has(lay[i]), `${name}: kind ${lay[i]}`)
}

test('The stone floors of the centre face upwards and stay light', () => {
  sound('Republic Square', squareFloor(pool), 3600)
  sound('Northern Avenue', avenueFloor(crossings), 240)
  sound('Tamanyan', forecourt(), 40)
  sound('Khachaturian', philharmonicCourt(), 300)
  sound('Matenadaran', matenadaranFloor(-6.32), 160)
  sound('Moscow cinema', cinemaFloor(), 40)
  sound('Swan Lake', lakeFloor(map.lake, lakeCentre), 1600)
})

// The distance of a point from the outline of the water.
const shore = ([x, z]) => Math.min(...pool.map(([a, b], i) => {
  const [c, d] = pool[(i + 1) % pool.length]
  const t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2 || 1)))
  return Math.hypot(x - a - t * (c - a), z - b - t * (d - b))
}))
test('People walk over the new floors: only kerbs, basins and beds stand up', () => {
  const { origin, position } = squareFloor(pool)
  for (let i = 0; i < position.length; i += 3) {
    if (position[i + 1] <= 0.13) continue
    const p = plazaPoint({ x: position[i] + origin.x, z: position[i + 2] + origin.z })
    if (p[1] < -134) continue // the steps of the museum, see their own test
    assert.ok(shore(p) < 1.3 || Math.hypot(p[0] - bowl.x, p[1] - bowl.z) < 9, `${position[i + 1].toFixed(2)} m high at ${p.map((v) => v.toFixed(1))}`)
  }
  for (const out of [forecourt(), cinemaFloor(), avenueFloor(crossings)]) for (let i = 1; i < out.position.length; i += 3) assert.ok(out.position[i] < 0.06)
  // The coping of Swan Lake is a seat, the walk beside it is level.
  const lake = lakeFloor(map.lake, lakeCentre).position.filter((_, i) => i % 3 === 1)
  assert.ok(Math.max(...lake) < 0.25)
})

test('The terrace of Republic Square lies between its kerbs and leaves the water open', () => {
  for (const p of pool) assert.ok(inside(terrace, ...p), `The basin at ${p} is outside the terrace`)
  for (const { ring } of lawns) for (const p of ring) assert.ok(inside(terrace, ...p) && !inside(pool, ...p))
  // The carpet of stone keeps clear of the lanes of the oval road.
  for (const [x, z] of carpet()) assert.ok(Math.hypot(Math.max(0, Math.abs(x) - 40), z) < laneRings[0] - 3)
  // No triangle of the floor covers the basin.
  const { origin, position, index, lay } = squareFloor(pool)
  const [x, z] = [8, -105]
  assert.ok(inside(pool, x, z))
  for (let i = 0; i < index.length; i += 3) {
    if (lay[index[i] * 4 + 2] !== kinds.terrace) continue
    const pts = index.slice(i, i + 3).map((k) => plazaPoint({ x: position[k * 3] + origin.x, z: position[k * 3 + 2] + origin.z }))
    assert.ok(!inside(pts, x, z))
  }
})

test('Zebras lie on the asphalt and the avenue ends before the streets that cross it', () => {
  for (const [x, z] of zebras) assert.ok(!inside(terrace, x, z), `Zebra at ${[x, z]}`)
  for (const piece of avenuePieces) {
    const [u, v] = [0, 1].map((k) => piece.reduce((s, p) => s + p[k], 0) / piece.length)
    // Just inside each corner nobody stands on a lane.
    for (const [a, b] of piece) {
      const p = avenuePoint(a + (u - a) * 0.06, b + (v - b) * 0.03)
      for (const c of crossings) {
        const w = avenuePoint(0, c.v)
        assert.ok(Math.hypot(p.x - w.x, p.z - w.z) > 2, `The avenue covers the crossing at ${c.v}`)
      }
    }
  }
  for (let i = 1; i < avenuePieces.length; i++) assert.ok(Math.max(...avenuePieces[i - 1].map((p) => p[1])) < Math.min(...avenuePieces[i].map((p) => p[1])) + 30)
})

test('No grass, posts and planted trees on the stone courts, the city around keeps them', () => {
  const free = [[29.7, -400], [11.94, -190], ...[[0, 20], [15, 27]].map((p) => court.world(...p)).map((p) => [p.x + 6000, p.z - 3000])]
  for (const [x, z] of free) assert.equal(sightReserve(x, z) && Boolean(reserve(x, z)), true, String([x, z]))
  assert.equal(sightReserve(0, 0), false)
  const middle = hill.world(0, 40), beside = hill.world(40, 40)
  assert.ok(inGarden(middle.x, middle.z) && !inGarden(beside.x, beside.z))
})

test('Every figure is one closed casting of a sane size and weight', { timeout: 120000 }, () => {
  assert.equal(castNames.length, 14)
  for (const name of castNames) {
    const { position, normal, light, index } = knead(name, false)
    const count = position.length / 3
    assert.ok(count > 800 && index.length / 3 < 14000, `${name}: ${index.length / 3} triangles`)
    assert.ok(normal.length === position.length && light.length === count)
    assert.ok([...position, ...normal, ...light].every(Number.isFinite), name)
    assert.ok(light.every((v) => v >= 0 && v <= 1.6), name)
    // Closed clay has two triangles at each edge. Only the neck is open, inside the collar.
    const edges = new Map()
    for (let i = 0; i < index.length; i += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) {
      const [p, q] = [index[i + a], index[i + b]], key = p < q ? p * count + q : q * count + p
      edges.set(key, (edges.get(key) || 0) + (p < q ? 1 : -1))
    }
    const open = [...edges.values()].filter((v) => v !== 0).length
    assert.ok(open <= edges.size * 0.02, `${name}: ${open} of ${edges.size} edges are open`)
    if (name === 'eagle' || name === 'zodiac') continue
    const tall = Math.max(...position.filter((_, i) => i % 3 === 1)) - Math.min(...position.filter((_, i) => i % 3 === 1))
    assert.ok(tall > 1 && tall < 2.4, `${name} is ${tall.toFixed(2)} m tall`)
  }
  // The group before the Matenadaran and Saryan are cut from stone, the others are bronze.
  for (const name of ['mashtots', 'koryun', 'scholar0', 'eagle', 'saryan']) assert.ok(isStone(name))
  for (const name of ['tumanyan', 'spendiaryan', 'khachaturian', 'saroyan', 'abovyan', 'bastien']) assert.ok(!isStone(name))
})

test('One step leads onto the stage before the Matenadaran and people can stand in front of Mashtots', () => {
  const at = (x, z) => court.world(x, z), high = (x, z) => ground(at(x, z).x, at(x, z).z) - datum
  assert.ok(Math.abs(high(0, stage.front + 0.3) - streetLevel) < 0.001)
  assert.ok(Math.abs(high(0, stage.front - 0.3) - streetLevel - stage.rise) < 0.001)
  assert.ok(stage.rise < 0.3)
  for (const [x, z] of [[-5, 18.6], [0, 18.4], [5, 18.6], [0, 21], [-8, 24], [8, 24]]) {
    const p = at(x, z)
    assert.ok(!map.solid(p.x, p.z, ground(p.x, p.z)), `Blocked at ${[x, z]}`)
  }
})

test('The museum has its eleven narrow arches, wide piers and a low gable', () => {
  const quads = []
  const f = {
    quad: (points) => quads.push(points),
    panel: (x, lo, hi, z, w) => quads.push([[x - w / 2, lo, z], [x + w / 2, lo, z], [x + w / 2, hi, z], [x - w / 2, hi, z]]),
  }
  museumFront({ frame: () => f })
  for (const q of quads) for (const p of q) assert.ok(p.every(Number.isFinite))
  assert.ok(quads.length < 3400, `${quads.length} pieces`)
  const doors = [...museum.arches].sort((a, b) => a.x - b.x)
  assert.equal(doors.length, 11)
  for (const [i, a] of doors.entries()) {
    const b = doors[i + 1]
    if (b) {
      const pier = b.x - b.r - (a.x + a.r)
      assert.ok(pier > 0.85 * 2 * Math.min(a.r, b.r), `pier after arch ${i} is ${pier} m`)
      assert.ok(a.x + a.out <= b.x - b.out + 0.2, `the rings of arch ${i} and the next one cross`)
    }
    // People look through the opening into a dark walk, not at a wall in front of it.
    const shut = quads.filter((q) => q.every((p) => p[2] > 0.6) && inside(q.map((p) => [p[0], p[1]]), a.x + 0.05, 5))
    assert.equal(shut.length, 0, `arch ${i} is open`)
  }
  assert.ok(gable(0) > 2 && gable(9) === 0)
  // The steps begin at 2.1 m and the crown of the tower stands far behind.
  const z = quads.flat().map((p) => p[2])
  assert.ok(Math.max(...z) < 2.9 && Math.min(...z) >= -9)
  assert.ok(Math.max(...quads.flat().map((p) => p[1])) < 21)
})

test('Mouldings and columns look outwards', () => {
  const cross = ([a, b, c]) => {
    const u = b.map((v, i) => v - a[i]), v = c.map((w, i) => w - a[i])
    return [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
  }
  const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0)
  for (const { points } of boxFaces(2, 5, 1, 3, 0.4, 0.6, 0.3)) {
    const middle = [0, 1, 2].map((i) => points.reduce((sum, p) => sum + p[i], 0) / 4 - [2, 5, 1][i])
    assert.ok(dot(cross(points), middle) > 0)
  }
  // One face is the back, and the sizes add up to the skin of the box.
  const faces = boxFaces(0, 0, 0, 3, 0.4, 0.6)
  assert.deepEqual(faces.filter((q) => q.back).map((q) => q.points.every((v) => v[2] < 0)), [true])
  assert.ok(Math.abs(faces.reduce((sum, q) => sum + q.size, 0) - 2 * (3 * 0.4 + 3 * 0.6 + 0.4 * 0.6)) < 1e-9)
  const column = pillarFaces(1, 0, 0, 8, 0.4)
  assert.ok(column.length < 130)
  for (const { points, normals } of column) assert.ok(dot(cross(points), normals[0]) > 0)
})

test('Clipped trees stand in rows before the arcades, clear of walls, traffic and gateways', () => {
  const rows = clippedRows()
  assert.ok(rows.length >= 40 && rows.length < 60)
  for (const [i, [x, z]] of rows.entries()) {
    const p = cityPoint(x, z), road = map.nearest(p.x, p.z)
    assert.ok(!map.solid(p.x, p.z), `tree ${i} stands in a wall`)
    assert.ok(road.d > road.edge.street.w * 0.5 + 0.9, `tree ${i} stands in the traffic`)
    // The gate of Government House and the one under the tower of the ministry.
    for (const [u, v] of [[76, -71], [-66, -72]]) assert.ok(Math.hypot(x - u, z - v) > 4)
    for (const [u, v] of rows.slice(0, i)) assert.ok(Math.hypot(x - u, z - v) > 4.5)
  }
})

test('People climb the steps of the museum as they are drawn, and stop at its wall', () => {
  const { origin, position, index } = squareFloor(pool)
  // The highest drawn stone above a place.
  const seen = (x, z) => {
    let top = 0
    for (let i = 0; i < index.length; i += 3) {
      const pts = index.slice(i, i + 3).map((k) => [position[k * 3] + origin.x, position[k * 3 + 2] + origin.z, position[k * 3 + 1]])
      if (Math.abs(pts[0][2] - pts[1][2]) + Math.abs(pts[0][2] - pts[2][2]) < 1e-6 && inside(pts, x, z)) top = Math.max(top, pts[0][2])
    }
    return top
  }
  const { x, z, way } = steps, at = (a, d) => cityPoint(x + Math.cos(way) * a - Math.sin(way) * d, z + Math.sin(way) * a + Math.cos(way) * d)
  for (const a of [-30, 0, 30]) {
    let before = 0
    for (let d = 5.4; d > 1; d -= 0.11) {
      const p = at(a, d), h = ground(p.x, p.z)
      assert.ok(h - before < 0.16 && h >= before, `a step of ${h - before} m`)
      // The walk behind the top step belongs to the building.
      if (h < 1.18) assert.ok(Math.abs(h - seen(p.x, p.z)) < 0.16, `${h} m under the feet, ${seen(p.x, p.z)} m drawn`)
      before = h
    }
    assert.ok(Math.abs(before - museum.floor) < 0.01)
  }
})

test('The tower, the plain bay and the long wing of the ministry stand on their own plots', () => {
  const block = (id) => map.blocks.find((q) => q.id === id).pts.map(plazaPoint)
  const near = (id, [x, z], room) => block(id).some(([u, v]) => Math.hypot(u - x, v - z) < room)
  const { wing, tower, gap } = ministry
  assert.ok(near(1013678616, tower.from, 0.2) && near(1013678616, tower.to, 0.2))
  assert.ok(near(1523400940, wing.to, 0.2) && near(1523400940, wing.from, 2))
  // The slit between them is closed and nobody else can get in there.
  assert.ok(gap.z + gap.half > tower.to[1] && gap.z - gap.half < -79)
  const quads = [], front = (width) => ({
    width, panel() {}, box() {}, cornice() {}, sign() {},
    quad: (points) => quads.push(points),
    shift: () => front(width),
  })
  const b = { edge: (a, c) => front(Math.hypot(a[0] - c[0], a[1] - c[1])) }
  const size = (draw) => {
    quads.length = 0
    draw()
    const all = quads.flat()
    assert.ok(all.every((p) => p.every(Number.isFinite)))
    return [0, 1, 2].map((i) => [Math.min(...all.map((p) => p[i])), Math.max(...all.map((p) => p[i]))])
  }
  const [x, y, z] = size(() => ministryWing(b))
  assert.ok(Math.abs(x[1] - x[0] - 57.35) < 0.1 && y[0] === 0 && y[1] < 19 && z[1] < 0.9)
  assert.ok(quads.length < 3600)
  // Nine bays reach exactly to the pavilion.
  const width = x[1] - x[0], step = wingBay(width, 1) - wingBay(width, 0)
  assert.ok(Math.abs(wingBay(width, 8) + step / 2 - (width / 2 - wing.pavilion)) < 1e-9)
  const high = size(() => ministryTower(b))[1]
  assert.ok(high[1] > 28 && high[1] < 31)
  assert.ok(size(() => ministryCorner(front(8.8), 21.8))[1][1] <= 21.8)
  // Its sister at Government House ends before the clock tower.
  assert.ok(near(482593803, government.from, 6) && near(482593803, government.to, 6))
  const sister = size(() => governmentWing(b))
  assert.ok(sister[1][0] === 0 && Math.abs(sister[1][1] - government.height) < 0.2 && sister[2][1] < 0.6)
  assert.ok(quads.length < 3000)
})

test('The bank of Swan Lake is a lawn, its middle and the square are not', () => {
  const shore = [{ x: 0, z: 0 }, { x: 40, z: 0 }, { x: 40, z: 60 }, { x: 0, z: 60 }]
  assert.ok(onBank(-6, 30, shore) && onBank(46, 66, shore))
  // The stone walk at the water stays free.
  assert.ok(!onBank(-2, 30, shore) && onLakeStone(-2, 30, shore) && !onLakeStone(-6, 30, shore) && !onLakeStone(0, 0, []))
  assert.ok(!onBank(20, 30, shore) && !onBank(-20, 30, shore) && !onBank(5000, 5000, shore) && !onBank(0, 0, []))
})

test('What is simpler in the water is whole again afterwards, also after a fault', () => {
  let bars = 'all'
  plainInWater(() => { bars = 'none'; return () => { bars = 'all' } })
  inWater(() => assert.equal(bars, 'none'))
  assert.equal(bars, 'all')
  assert.throws(() => inWater(() => { throw new Error('lost picture') }))
  assert.equal(bars, 'all')
})
