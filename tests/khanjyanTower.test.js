import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import data from '../public/map/kentron.json' with { type: 'json' }
import ways from '../src/kentronWorks.json' with { type: 'json' }
import { khanjyan as q, workViews } from '../src/kentronWorksPlan.js'
import { casements, crownRing, hidden, isPale, khanjyanTower } from '../src/khanjyanTower.js'
import { addressIndex, key } from '../src/address.js'
import { makeNetwork, insidePolygon } from '../src/streets.js'
import { frame } from '../src/sites.js'
const net = makeNetwork(data)
const outline = ways[q.id].map(([x, z]) => ({ x: x - 6000, z: z + 3000 }))
// Points on a ring, every half metre or so.
function* along(pts, step = 0.5) {
  for (const [i, a] of pts.entries()) {
    const b = pts[(i + 1) % pts.length],
      n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / step)
    for (let k = 0; k < n; k++) yield { x: a.x + ((b.x - a.x) * k) / n, z: a.z + ((b.z - a.z) * k) / n }
  }
}
// Every face the tower draws, with its corners in the tower's own axes.
function record(fine) {
  const faces = []
  const view = (x, z, a) => {
    const at = frame(x, z, a)
    const add = (pts, kind, tint) => {
      assert.ok(pts.flat().every(Number.isFinite))
      faces.push({
        kind,
        tint,
        pts: pts.map(([u, y, d]) => {
          const p = at.world(u, d),
            l = q.site.local(p.x, p.z)
          return { ...p, y, u: l.x, v: l.z }
        }),
      })
    }
    return {
      shift(u, d, turn = 0) {
        const p = at.world(u, d)
        return view(p.x, p.z, a + turn)
      },
      point(u, d) {
        const p = at.world(u, d)
        return [p.x, p.z]
      },
      panel(u, lo, hi, d, w, tint, kind) {
        assert.ok(hi > lo && w > 0)
        add([[u - w / 2, lo, d], [u + w / 2, lo, d], [u + w / 2, hi, d], [u - w / 2, hi, d]], kind, tint)
      },
      quad: add,
    }
  }
  khanjyanTower({ frame: view }, q, fine)
  return faces
}
const near = record(true),
  far = record(false)

test('9/3 stands on its mapped plot, clear of its neighbours and of every street', () => {
  // The mapper's outline and the one from the pictures share most of their ground.
  let both = 0,
    mapped = 0
  for (let x = -5855; x < -5815; x += 0.5)
    for (let z = 4125; z < 4166; z += 0.5) {
      if (!insidePolygon(outline, x, z)) continue
      mapped++
      if (insidePolygon(q.pts, x, z)) both++
    }
  assert.ok(both / mapped > 0.8, String(both / mapped))
  const others = net.blocks.filter((b) => b.id !== q.id)
  const wide = near.flatMap((f) => f.pts)
  const reach = [
    [-q.wide, q.deep],
    [q.wide, q.deep],
    [q.wide, -q.deep],
    [-q.wide, -q.deep],
  ].map(([u, v]) => q.site.world(u, v))
  for (const p of [...along(q.pts), ...along(reach)]) {
    const r = net.nearest(p.x, p.z)
    assert.ok(r.d > r.edge.street.w / 2 + 10)
    for (const b of others) assert.ok(!insidePolygon(b.pts, p.x, p.z), String(b.id))
  }
  for (const b of others) for (const p of b.pts) assert.ok(!insidePolygon(q.pts, p.x, p.z), String(b.id))
  // Nothing drawn hangs further out than the canopy and the balconies.
  for (const p of wide) assert.ok(Math.abs(p.u) < 16.3 && Math.abs(p.v) < 16.4)
  // A metre and a half to walk between the tower and the long house south of it.
  const house = others.find((b) => b.id === 133270769)
  for (const p of along(q.pts)) for (const o of along(house.pts)) assert.ok(Math.hypot(p.x - o.x, p.z - o.z) > 1.5)
})
test('one cannot walk through it, and can walk all the way round', () => {
  const c = q.site.origin
  assert.ok(net.solid(c.x, c.z, 0) && net.solid(c.x, c.z, 50) && !net.solid(c.x, c.z, q.top + 1))
  for (const p of along(q.pts, 1)) assert.ok(net.contact(p.x, p.z, 0.3, 0))
  // The walls that stop the player are the walls one sees at eye level.
  for (const { pts } of near) {
    if (!pts.some((p) => p.y < 1.5) || !pts.some((p) => p.y > 1)) continue
    for (const p of pts) {
      const d = Math.min(...[...along(q.pts, 0.1)].map((o) => Math.hypot(o.x - p.x, o.z - p.z)))
      assert.ok(d < 0.15 || insidePolygon(q.pts, p.x, p.z), JSON.stringify(p))
    }
  }
  const walk = q.pts.map((p) => {
    const l = q.site.local(p.x, p.z),
      r = Math.hypot(l.x, l.z)
    return q.site.world((l.x * (r + 2)) / r, (l.z * (r + 2)) / r)
  })
  for (const p of walk) assert.ok(!net.solid(p.x, p.z, 0) && !net.contact(p.x, p.z, 0.4, 0))
})
test('the map finds the address in English and Armenian and leads to a spot with a view', () => {
  const { matches, locate } = addressIndex(net)
  for (const text of ['Khanjyan 9/3', 'khanjyan street 9/3', '9/3 Khanjyan', 'Խանջյան 9/3', 'Aghasi Khanjyan Street, 9/3', 'Աղասի Խանջյան փողոց, 9/3', 'Խանջյան փողոց 9/3']) {
    const entry = matches.get(key(text))
    assert.equal(entry?.id, q.id, text)
    const { x, z, walk } = locate(entry)
    assert.deepEqual([x, z], [workViews.khanjyan.x, workViews.khanjyan.z])
    assert.ok(!net.solid(x, z, 0) && !net.contact(x, z, 0.85, 0))
    // Eyes turned as the visit says meet the tower, not a neighbour.
    const { yaw, pitch } = walk[0],
      d = { x: Math.sin(yaw) * Math.cos(pitch), y: Math.sin(pitch), z: -Math.cos(yaw) * Math.cos(pitch) }
    const hit = net.rayDistance({ x, y: 1.6, z }, d, 120)
    const p = { x: x + d.x * (hit + 0.3), z: z + d.z * (hit + 0.3) }
    assert.ok(hit < 60 && insidePolygon(q.pts, p.x, p.z))
  }
  // The plain box of the distant view stays inside the model.
  const { pts, h } = net.blocks.find((b) => b.id === q.id)
  for (const p of pts) {
    const { x: u, z: v } = q.site.local(p.x, p.z)
    assert.ok(Math.abs(u) <= 8.6 - 0.5 && Math.abs(v) <= 10.2 - 1.6 && h < q.band)
  }
  assert.equal(net.blocks.filter((b) => b.profile?.number === '9/3' && b.profile.en === 'Khanjyan Street').length, 1)
})

// The two street views as cameras. Position, direction, tilt and roll were
// solved from the corners of the tower and of the houses beside it.
function camera(x, z, yaw, pitch, roll) {
  const [a, t, r] = [yaw, pitch, roll].map((d) => (d * Math.PI) / 180)
  const F = [Math.sin(a) * Math.cos(t), Math.sin(t), -Math.cos(a) * Math.cos(t)],
    R = [Math.cos(a), 0, Math.sin(a)],
    U = [-Math.sin(a) * Math.sin(t), Math.cos(t), Math.cos(a) * Math.sin(t)]
  const dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2]
  return (u, v, y) => {
    const p = q.site.world(u, v),
      d = [p.x - x, y - 2.4, p.z - z],
      right = dot(d, R),
      up = dot(d, U),
      w = dot(d, F) / 720
    return [720 + (right * Math.cos(r) + up * Math.sin(r)) / w, 430 - (up * Math.cos(r) - right * Math.sin(r)) / w]
  }
}
test('its corners fall where the street views of 2024 show them', () => {
  const north = camera(-5823.55, 4081.95, 190.14, 19.77, -2.28),
    south = camera(-5839.56, 4265.36, 0.11, 16.87, 1.65)
  const { wide: w, deep: d, shoulder, foot, piers, recess } = q
  const inner = piers[0].half + recess
  for (const [name, view, u, v, y, px, py] of [
    ['north-east glass, head', north, w, -d, shoulder, 621, 100],
    ['north-west glass, head', north, -w, -d, shoulder, 872, 155],
    ['north-west glass, foot', north, -w, -d, foot, 918, 500],
    ['east pier, top', north, piers[1].front, -piers[1].half, q.slab, 584, 97],
    ['south-west glass, head', south, -w, d, shoulder, 681, 325],
    ['south-west glass at the balconies', south, -inner, d, shoulder, 726, 330],
    ['south-east glass, head', south, w, d, shoulder, 834, 340],
    ['south pier, left', south, -piers[0].half, piers[0].front, q.grid, 738, 281],
    ['south pier, right', south, piers[0].half, piers[0].front, q.grid, 785, 286],
    ['west pier, top', south, -piers[3].front, piers[3].half, q.slab, 667, 305],
    ['roof band, corner', south, crownRing[0][0], crownRing[0][1], q.crown, 710, 283],
  ]) {
    const [x, y1] = view(u, v, y)
    // Eight picture points are 0.6 m from the north and 1.2 m from the south.
    assert.ok(Math.hypot(x - px, y1 - py) < 8, name + ' ' + [x - px, y1 - py].map((n) => n.toFixed(1)))
  }
})
test('ten glass floors with two casements each, one of them changing sides', () => {
  assert.ok(Math.abs(q.foot + q.glazed * q.step - q.shoulder) < 0.05)
  const frames = near.filter(
    ({ kind, tint, pts }) =>
      kind === 21 && tint === 0x30343b && Math.abs(pts[0].v - q.deep - 0.06) < 0.005 && pts[2].y - pts[0].y > 2.5,
  )
  // South front, west corner: rows from the top, centres from the free corner.
  const west = frames.filter((f) => f.pts[0].u < 0)
  assert.equal(west.length, 20)
  const rows = Map.groupBy(west, (f) => f.pts[0].y.toFixed(2))
  assert.equal(rows.size, 10)
  const span = q.wide - q.piers[0].half - q.recess
  const places = [...rows.values()].map((r) =>
    r.map((f) => ((f.pts[0].u + f.pts[1].u) / 2 + q.wide) / span).sort((a, b) => a - b),
  )
  for (const [i, r] of places.reverse().entries()) {
    assert.ok(r.some((t) => Math.abs(t - 0.47) < 0.02), 'the middle casement is on every floor')
    assert.ok(r.some((t) => Math.abs(t - (i % 2 ? 0.84 : 0.19)) < 0.02), 'row ' + i)
  }
  assert.notDeepEqual(casements(0), casements(1))
})
test('white balconies on the floors where the street views show them', () => {
  const floors = (side, s) => Array.from({ length: 10 }, (_, i) => i + 1).filter((i) => isPale(side, s, i))
  // As seen: south left, south right, east beside the shaft, north, west beside the south.
  assert.deepEqual(floors(0, -1), [8, 9])
  assert.deepEqual(floors(0, 1), [])
  assert.deepEqual(floors(1, 1), [2, 9])
  assert.deepEqual(floors(2, -1), [2, 8, 9, 10])
  assert.deepEqual(floors(3, 1), [8, 9])
  // Only the north has a balcony at the head of the glass, elsewhere a thin stone cover.
  const rails = near.filter((f) => f.tint === 0xa9bccb && f.pts[0].y > q.shoulder)
  assert.equal(rails.length, 2)
  for (const f of rails) assert.ok(f.pts[0].v < -q.deep)
})
test('the north shaft is blank and the highest wall, only the stairs on the roof are higher', () => {
  for (const faces of [near, far]) {
    const all = faces.flatMap((f) => f.pts)
    const { half, front, back, top } = q.head
    assert.ok(Math.abs(Math.max(...all.map((p) => p.y)) - top) < 0.01)
    assert.ok(Math.abs(Math.max(...all.filter((p) => p.v < -8.9).map((p) => p.y)) - q.top) < 0.01)
    for (const p of all)
      if (p.y > q.grid + 0.1)
        assert.ok(p.v < -8.9 || (Math.abs(p.u) <= half + 0.01 && p.v <= front + 0.01 && p.v >= back - 0.01))
    assert.ok(Math.min(...all.map((p) => p.y)) < 0)
    // No window on the shaft.
    for (const f of faces) if (f.kind >= 28 && f.kind < 30) assert.ok(f.pts.some((p) => p.v > -q.piers[2].front + 0.1))
  }
  // Those stairs show over the south pier, as much as in the street view and as far to the left.
  const south = camera(-5839.56, 4265.36, 0.11, 16.87, 1.65),
    pier = south(-q.piers[0].half, q.piers[0].front, q.grid),
    head = south(-q.head.half, q.head.front, q.head.top)
  assert.ok(Math.abs(head[0] - pier[0] + 3) < 1.5 && Math.abs(head[1] - pier[1] + 4.6) < 2, String([head, pier]))
})
test('nothing flickers: panes and lines keep clear of the wall behind them', () => {
  // The south side is seen from 120 m, where the depth of the picture is good
  // for about 1.5 cm. Faces in nearly one plane must not cover each other.
  for (const faces of [near, far])
    for (const [across, along] of [
      ['v', 'u'],
      ['u', 'v'],
    ]) {
      const flat = faces
        .filter(({ pts }) => pts.every((p) => Math.abs(p[across] - pts[0][across]) < 1e-6))
        .map(({ pts, tint }) => {
          const [a, y] = [along, 'y'].map((k) => pts.map((p) => p[k]))
          return { d: pts[0][across], tint, a: [Math.min(...a), Math.max(...a)], y: [Math.min(...y), Math.max(...y)] }
        })
        .sort((a, b) => a.d - b.d)
      const shared = (a, b) => Math.min(a[1], b[1]) - Math.max(a[0], b[0]) > 0.01
      for (const [i, a] of flat.entries())
        for (let j = i + 1; j < flat.length && flat[j].d - a.d < 0.025; j++) {
          const b = flat[j]
          assert.ok(a.tint === b.tint || !shared(a.a, b.a) || !shared(a.y, b.y), JSON.stringify([a, b]))
        }
    }
})
test('three storeys of the hidden foot carry the windows of the pier on', () => {
  const sills = new Set(
    near
      .filter((f) => f.kind === 21 && f.tint === 0x30343b && Math.abs(f.pts[0].v - q.piers[0].front - 0.06) < 0.005)
      .map((f) => f.pts[0].y.toFixed(2)),
  )
  assert.equal(sills.size, q.glazed + 2 + hidden)
})
test('the far version keeps the outline for a fifth of the triangles', () => {
  const size = (faces) => ['u', 'v', 'y'].map((k) => Math.max(...faces.flatMap((f) => f.pts.map((p) => p[k]))))
  assert.ok(near.length * 2 < 12000 && far.length * 5 < near.length)
  for (const [i, n] of size(near).entries()) assert.ok(Math.abs(n - size(far)[i]) < 1.8)
})
