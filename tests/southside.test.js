// The south of the city: railway station, Arshakuniats, GUM, Noragyugh, Shengavit,
// Erebuni. What a person would notice who walks there.
import test from 'node:test'
import assert from 'node:assert/strict'
import { city } from './typeBench.js'
import data from '../public/map/kentron.json' with { type: 'json' }
import { onAsphalt } from '../src/openLandGround.js'
import { kinds, paintPlan } from '../src/roadPaint.js'
import { layout } from '../src/roadMarkings.js'
import { joints } from '../src/roadPlan.js'
import { about, contactWires } from '../src/streetFurniture.js'
import { east, makeNetwork, size, south } from '../src/streets.js'
import { isWatered } from '../src/watered.js'
import { dish } from '../src/types/lowParts.js'
import { planYard } from '../src/yardPlan.js'

const net = makeNetwork(data)
const plans = []
for (let i = -62; i < -34; i += 3) for (let j = 32; j < 45; j += 2) if (net.features(i, j).some((f) => f.type === 'block')) plans.push(planYard(net, i, j))

test('field stone is for low houses and garden walls, nobody built four floors of it', async () => {
  const { houses, draw } = await city()
  const near = houses.filter(([b]) => b.pts[0].x > -9300 && b.pts[0].x < -2800 && b.pts[0].z > 4550 && b.pts[0].z < 6640)
  let stone = 0
  const wrong = new Set()
  for (const [b, s] of near.filter(([b], k) => b.h > 8 || k % 12 === 0))
    for (const { kind, pts } of draw(b, s).panels) {
      if (kind !== 22) continue
      stone++
      const h = Math.max(...pts.map((p) => p[1])) - Math.min(...pts.map((p) => p[1]))
      if (h > 8.7) wrong.add(b.id)
    }
  assert.ok(stone > 50, stone + ' panels')
  assert.deepEqual([...wrong], [])
})

test('nobody digs a bed into the old asphalt of a yard', () => {
  let beds = 0,
    wrong = 0
  for (const p of plans)
    for (const q of p.things)
      if (q.kind === 'bed') {
        beds++
        if (onAsphalt(net, q.x, q.z, east, south)) wrong++
      }
  assert.ok(beds > 400, beds + ' beds')
  assert.ok(wrong < beds * 0.03, `${wrong} of ${beds}`)
})

test('no garden wall stands on the pavement right before the front of a house', () => {
  let walls = 0
  const wrong = []
  for (const p of plans)
    for (const f of p.fences) {
      if (f.kind === 'post' || !f.home) continue
      const x = (f.ax + f.bx) / 2,
        z = (f.az + f.bz) / 2,
        q = net.nearest(x, z)
      if (q.d > q.edge.street.w / 2 + 3.4 || Math.abs(((f.bx - f.ax) * q.edge.nx + (f.bz - f.az) * q.edge.nz) / Math.hypot(f.bx - f.ax, f.bz - f.az)) < 0.9) continue
      walls++
      // Away from the street, behind the wall.
      const side = Math.sign((x - q.edge.a.x) * -q.edge.nz + (z - q.edge.a.z) * q.edge.nx)
      if ([1.4, 1.9, 2.4].some((d) => net.solid(x - q.edge.nz * side * d, z + q.edge.nx * side * d))) wrong.push([Math.round(x), Math.round(z)])
    }
  assert.ok(walls > 300, walls + ' walls')
  assert.ok(wrong.length <= walls * 0.02, `${wrong.length} of ${walls}: ${wrong.slice(0, 5).join(' | ')}`)
})

test('trolleybus wires run on without a jog and do not end in the air', () => {
  let ends = 0,
    loose = 0
  const rows = []
  for (const s of new Set(net.edges.map((e) => e.street))) {
    if (!about(s, net).wired) continue
    const w = contactWires(s, net)
    let row
    for (let k = 0; k < w.length; k += 7) {
      const [ax, , az, bx, , bz] = w.slice(k, k + 6)
      if (!row || row.at(-1)[0] !== ax || row.at(-1)[1] !== az) rows.push((row = [[ax, az]]))
      row.s = s
      row.push([bx, bz])
    }
  }
  assert.ok(rows.length > 60)
  // An S within a few metres, first to one side and then to the other.
  const jogs = []
  for (const r of rows)
    for (let k = 3; k < r.length; k++) {
      const [a, b, c, d] = r.slice(k - 3, k + 1),
        turn = (p, q, o) => Math.atan2((q[0] - p[0]) * (o[1] - q[1]) - (q[1] - p[1]) * (o[0] - q[0]), (q[0] - p[0]) * (o[0] - q[0]) + (q[1] - p[1]) * (o[1] - q[1])),
        t = turn(a, b, c),
        u = turn(b, c, d)
      if (t * u < 0 && Math.min(Math.abs(t), Math.abs(u)) > 0.3 && Math.hypot(c[0] - b[0], c[1] - b[1]) < 9) jogs.push(b.map(Math.round))
    }
  assert.deepEqual(jogs, [])
  // Where another wired one way road goes on, its wire begins at the same place.
  for (const r of rows) {
    if (!r.s.one) continue
    const v = r.s.pts.at(-1),
      last = net.edges.find((e) => e.street === r.s && e.b === v)
    const goes = v.links?.some(({ edge: e }) => e.a === v && e.street !== r.s && e.street.one && about(e.street, net).wired && contactWires(e.street, net).length && last && e.nx * last.nx + e.nz * last.nz > 0.75)
    if (!goes) continue
    ends++
    if (!rows.some((q) => q !== r && q.s !== r.s && Math.hypot(q[0][0] - r.at(-1)[0], q[0][1] - r.at(-1)[1]) < 0.6)) loose++
  }
  assert.ok(ends > 20, ends + ' ends')
  assert.ok(loose <= ends * 0.1, `${loose} of ${ends} wires end in the air`)
})

// A wide road from west to east and a lane that comes in from the south.
function crossing() {
  const node = { x: 0, z: 0 }
  const road = { type: 'road', en: 'Main Highway', hy: '', w: 14.4, one: 0, pts: [{ x: -90, z: 0 }, node, { x: 90, z: 0 }], marking: layout(14.4, 0) }
  const lane = { type: 'road', en: '', hy: '', w: 6, one: 0, pts: [node, { x: 0, z: 90 }], marking: layout(6, 0) }
  const network = [lane, road],
    { shapes } = paintPlan({ streets: network, joint: joints(network) })
  return { edge: 7.2 - 0.32, lines: shapes.filter((q) => q.kind === kinds.white && q.poly.every((p) => Math.abs(p[1]) > 6)).map((q) => q.poly) }
}
test('the line at the edge of a wide road is left out where a side street comes in', () => {
  const { edge, lines } = crossing()
  const covers = (z, x) => lines.some((poly) => poly.every((p) => Math.abs(p[1] - z) < 0.2) && Math.min(...poly.map((p) => p[0])) <= x && Math.max(...poly.map((p) => p[0])) >= x)
  for (const x of [-2.5, 0, 2.5]) assert.ok(!covers(edge, x), 'white line across the mouth at ' + x)
  // It goes on right beside the mouth and on the other side of the road.
  for (const x of [-9, 9]) assert.ok(covers(edge, x))
  for (const x of [-9, -1, 1, 9]) assert.ok(covers(-edge, x))
})

test('the lawns round David of Sassoun are short green grass', () => {
  for (const [x, z] of [[-6440, 6320], [-6442, 6284], [-6428, 6322]]) assert.ok(isWatered(x, z))
})

test('a satellite dish stands nearly upright and has an arm', () => {
  const quads = []
  dish({ sin: 0, cos: 1, quad: (pts) => quads.push(pts), panel() {}, box() {}, point: (x, z) => [x, z] }, 0, 5, 0.6, 0.5)
  assert.ok(quads.length >= 4)
  const all = quads.slice(0, 3).flat(),
    high = Math.max(...all.map((p) => p[1])) - Math.min(...all.map((p) => p[1])),
    deep = Math.max(...all.map((p) => p[2])) - Math.min(...all.map((p) => p[2]))
  assert.ok(high > deep * 2, `${high} high, ${deep} deep`)
})
