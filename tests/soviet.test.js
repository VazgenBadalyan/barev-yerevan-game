import test from 'node:test'
import assert from 'node:assert/strict'
import { city } from './typeBench.js'
import { bays, isHall, sovietPlan, wallRole } from '../src/types/sovietPlan.js'
import partly from '../src/types/partly.json' with { type: 'json' }

const { houses, draw, elevation } = await city()
const shared = new Set(partly)
// Houses of a studied block are drawn elsewhere, at least in part.
const plain = (s) =>
  !(s.plan || s.cascade || s.prospect || s.court || s.yard || s.kogh || s.laneDesign || s.southern || s.west ||
    s.eastern || s.centralBlock || s.artsBlock || s.riverBlock || s.kocharBlock || s.inside || s.historic)
const blocks = houses.filter(([b, s, t]) => t === 'soviet' && plain(s) && !shared.has(b.id) && !b.custom)
const every = (list, n) => list.filter((_, i) => i % n === 0)
const isWindow = (k) => k >= 48 && k < 57

// Each surface as seen from one wall: along it, up, and out of it.
function onWall(b, k, { panels, boxes }) {
  const p = b.pts[k],
    q = b.pts[(k + 1) % b.pts.length],
    w = Math.hypot(q.x - p.x, q.z - p.z),
    ux = (q.x - p.x) / w,
    uz = (q.z - p.z) / w,
    s = b.profile.sign === 1 ? 1 : -1
  const see = (x, z) => [(x - p.x) * ux + (z - p.z) * uz, -s * ((x - p.x) * uz - (z - p.z) * ux)]
  // Which side is out: the wall itself lies at 0, everything else before it.
  const flat = panels.map(({ kind, pts }) => {
    const at = pts.map(([x, y, z]) => [...see(x, z), y])
    return {
      kind,
      x0: Math.min(...at.map((a) => a[0])),
      x1: Math.max(...at.map((a) => a[0])),
      z0: Math.min(...at.map((a) => a[1])),
      z1: Math.max(...at.map((a) => a[1])),
      y0: Math.min(...at.map((a) => a[2])),
      y1: Math.max(...at.map((a) => a[2])),
      pts,
    }
  })
  return { w, flat, boxes: boxes.map((q) => ({ at: see(q[0], q[2]), y: q[1], high: q[4], q })) }
}

test('The blocks of flats follow seven designs, and no design is everywhere', () => {
  assert.ok(blocks.length > 2000, String(blocks.length))
  const count = {}
  for (const [b, s] of blocks) {
    const { name } = sovietPlan(b, s)
    count[name] = (count[name] ?? 0) + 1
  }
  assert.deepEqual(Object.keys(count).sort(), ['bands', 'columns', 'gallery', 'point', 'ribbon', 'rings', 'stone'])
  for (const n of Object.values(count)) assert.ok(n < blocks.length * 0.45, JSON.stringify(count))
})

test('One neighbourhood was built from few drawings, the next one from others', () => {
  const cells = new Map()
  for (const [b, s] of blocks) {
    if (s.floors < 4 || s.floors > 5) continue
    const key = Math.floor(b.pts[0].x / 230) + ',' + Math.floor(b.pts[0].z / 230)
    cells.set(key, [...(cells.get(key) ?? []), sovietPlan(b, s).name])
  }
  const main = [...cells.values()].filter((l) => l.length > 5).map((l) => {
    const n = {}
    for (const q of l) n[q] = (n[q] ?? 0) + 1
    const [name, most] = Object.entries(n).sort((x, y) => y[1] - x[1])[0]
    return [name, most / l.length]
  })
  assert.ok(main.length > 20)
  assert.ok(main.reduce((n, q) => n + q[1], 0) / main.length > 0.6)
  assert.ok(new Set(main.map((q) => q[0])).size > 1)
})

test('The bays fill the whole wall and a stair stands behind every way in', () => {
  for (let w = 3; w < 95; w += 0.9)
    for (const m of [3, 3.4, 4.4, 5.5])
      for (const per of [2, 4, 5])
        for (const at of [null, 0, w * 0.31, -w / 2 + 1]) {
          const list = bays(w, { m, stair: 2.9, per, at })
          let edge = -w / 2
          for (const { x, b } of list) {
            assert.ok(b > 0, `${w} ${m} ${per} ${at}`)
            assert.ok(Math.abs(x - b / 2 - edge) < 1e-6 || list.length === 1, `gap at ${w} ${m} ${per} ${at}`)
            edge = x + b / 2
          }
          assert.ok(list.length === 1 || Math.abs(edge - w / 2) < 1e-6, `${w} ${m} ${per} ${at}`)
          if (at != null && w > 9) assert.ok(list.some((c) => c.s && Math.abs(c.x - at) <= c.b / 2 + 0.01), `${w} ${at}`)
        }
})

test('Windows stand one above the other on every floor', () => {
  let columns = 0
  for (const [b, s] of every(blocks, 23)) {
    const plan = sovietPlan(b, s)
    if (!['stone', 'point', 'columns', 'bands'].includes(plan.name)) continue
    for (const k of b.pts.keys()) {
      if (wallRole(b, plan, k).role === 'step') continue
      const picture = draw(b, s, [k]),
        step = b.h / s.floors
      const { flat } = onWall(b, k, picture)
      const rows = new Map()
      for (const { kind, x0, x1, y0, y1 } of flat) {
        // Sides of closed balconies are seen edge on.
        if (!isWindow(kind) || x1 - x0 < 0.3) continue
        const floor = Math.floor(((y0 + y1) / 2 - picture.ground) / step)
        if (floor < 1) continue
        const at = (x0 + x1) / 2,
          x = [...rows.keys()].find((q) => Math.abs(q - at) < 0.05) ?? at
        rows.set(x, (rows.get(x) ?? new Set()).add(floor))
      }
      for (const [x, set] of rows) {
        columns++
        assert.equal(set.size, s.floors - 1, `${b.id} ${plan.name} wall ${k} at ${x}: ${[...set]}`)
      }
    }
  }
  assert.ok(columns > 500, String(columns))
})

// The address book uses a mapped gate in preference to the generated door.
// A gate can be on another side of the building, as at 26 Arshakuniats.
function entrance(b) {
  const { gate, door, front } = b.profile
  if (!gate) return { k: front, d: door }
  const k = b.pts.findIndex((a, i) => {
    const end = b.pts[(i + 1) % b.pts.length],
      dx = end.x - a.x,
      dz = end.z - a.z,
      t = ((gate.x - a.x) * dx + (gate.z - a.z) * dz) / (dx * dx + dz * dz)
    return t >= 0 && t <= 1 && Math.hypot(gate.x - a.x - dx * t, gate.z - a.z - dz * t) < 0.001
  })
  assert.ok(k >= 0, `${b.id} gate off the wall`)
  return { k, d: gate }
}

function clearDoor(b, d, flat) {
  // The leaf of the door reaches the ground and no window lies across it.
  const y = elevation(d.x, d.z)
  const mine = flat.filter(({ pts }) => Math.hypot((pts[0][0] + pts[1][0]) / 2 - d.x, (pts[0][2] + pts[1][2]) / 2 - d.z) < 0.3)
  const leaf = mine.some((q) => Math.abs(q.y0 - y) < 0.15 && q.y1 - y > 1.9 && q.x1 - q.x0 < 2)
  assert.ok(!mine.some((q) => isWindow(q.kind) && q.y0 < y + 1.5), `${b.id} window in the door`)
  return leaf
}

test('The entrance around the corner at 26 Arshakuniats has a clear door', () => {
  const [b, s] = blocks.find(([b]) => b.id === 173300303)
  const { k, d } = entrance(b)
  assert.equal(k, b.profile.southwest.front)
  assert.notEqual(k, b.profile.front)
  const { flat } = onWall(b, k, draw(b, s, [k]))
  assert.ok(clearDoor(b, d, flat))
})

test('Nothing on a block of flats stands in the way of people', () => {
  let doors = 0,
    balconies = 0
  for (const [b, s] of every(blocks, 17)) {
    const { k, d } = entrance(b),
      picture = draw(b, s, [k])
    const { flat, boxes, w } = onWall(b, k, picture)
    for (const { x0, x1, z1, y0, y1, pts } of flat) {
      // In an inner corner the next wall of the house comes forward, that is no balcony.
      if (x1 < 0 || x0 > w - 0.1 || z1 < 0.4) continue
      // steps() also draws the short return wall around an inside corner.
      // Require its actual two endpoints, including the 3 cm end overlap
      // and 5.2 cm plinth offset. A projecting balcony still gets checked.
      const a = b.pts[(k + 1) % b.pts.length], end = b.pts[(k + 2) % b.pts.length]
      const at = (p, q) => Math.hypot(p[0] - q.x, p[2] - q.z) < 0.062
      if (Math.hypot(end.x - a.x, end.z - a.z) < 1.78 &&
          pts.some(p => at(p, a)) && pts.some(p => at(p, end)) && pts.every(p => at(p, a) || at(p, end))) continue
      balconies++
      const ground = Math.max(...pts.map((p) => elevation(p[0], p[2])))
      assert.ok(y0 > ground + 2.1 || y1 < ground + 0.35, `${b.id} ${sovietPlan(b, s).name} surface ${z1} m out at ${y0 - ground}`)
    }
    for (const { at, y, high, q } of boxes) {
      if (at[1] < 0.35) continue
      const ground = elevation(q[0], q[2])
      assert.ok(y - high / 2 > ground + 2 || y + high / 2 < ground + 0.45, `${b.id} box ${at[1]} m out at ${y - ground}`)
    }
    if (clearDoor(b, d, flat)) doors++
  }
  assert.ok(balconies > 1000, String(balconies))
  assert.ok(doors > every(blocks, 17).length * 0.85, String(doors))
})

test('Windows of a block lie between the ground and the roof', () => {
  for (const [b, s] of every(blocks, 41)) {
    const { panels, top } = draw(b, s)
    for (const { kind, pts } of panels) {
      // Shops have dark glass (51), and their doors stand on the pavement.
      if (!isWindow(kind) || kind === 51) continue
      const y = pts.map((p) => p[1])
      // On a slope the lower side has more storeys than the upper one.
      const ground = Math.min(...pts.map((p) => elevation(p[0], p[2])))
      assert.ok(Math.max(...y) < top + 0.05 && Math.min(...y) > ground + 0.1, String(b.id))
    }
  }
})

test('A block costs no more than the plain one before it and stays simple from afar', () => {
  // Before: 4,995 triangles near and 1,281 far on average.
  let near = 0,
    far = 0,
    n = 0
  for (const [b, s] of every(blocks, 9)) {
    const { triangles, panels, boxes } = draw(b, s)
    for (const q of panels) assert.ok(q.pts.flat().every(Number.isFinite), String(b.id))
    for (const q of boxes) assert.ok(q.every(Number.isFinite) && Math.min(q[3], q[4], q[5]) > 0, String(b.id))
    near += triangles
    // Thin lines of paint are left out of the far view.
    const long = (a, c) => Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2])
    far += 2 * panels.filter(({ kind, pts }) => kind !== 21 || Math.min(long(pts[0], pts[1]), long(pts[1], pts[2])) > 0.165).length
    far += 12 * boxes.filter((q) => Math.max(q[3], q[4], q[5]) > 4).length
    n++
  }
  assert.ok(near / n < 4995, String(near / n))
  assert.ok(far / n < 1281 * 1.3, String(far / n))
})

test('Halls and small houses are not taken for blocks of flats', () => {
  for (const [b, s, t] of houses) {
    if (t !== 'soviet') continue
    assert.ok(s.floors > 2, String(b.id))
    // A fact may give a hall the ribbon windows of an office, never flats with balconies.
    if (s.floors <= 8 && b.fact?.design !== 'ribbon') assert.ok(!isHall(b.profile.use), String(b.id))
  }
})

test('The lower side of a slope is no blank wall', () => {
  let seen = 0
  for (const [b, s] of blocks) {
    const plan = sovietPlan(b, s),
      step = b.h / s.floors
    for (const k of b.pts.keys()) {
      if (seen > 60 || wallRole(b, plan, k).role !== 'face') continue
      const p = b.pts[k],
        q = b.pts[(k + 1) % b.pts.length],
        ground = Math.max(...b.pts.map((o) => elevation(o.x, o.z)))
      if (Math.hypot(p.x - q.x, p.z - q.z) < 12) continue
      if (ground - Math.max(elevation(p.x, p.z), elevation(q.x, q.z)) < step + 0.3) continue
      seen++
      const { panels } = draw(b, s, [k])
      assert.ok(panels.some((o) => isWindow(o.kind) && o.pts.every((v) => v[1] < ground - 0.5)), `${b.id} wall ${k}`)
    }
  }
  assert.ok(seen > 30, String(seen))
})

test('Surfaces of different colour do not lie in one plane, where they would flicker', () => {
  let walls = 0
  const bad = []
  for (const [b, s] of every(blocks, 14))
    for (const k of b.pts.keys()) {
      const { flat, w } = onWall(b, k, draw(b, s, [k]))
      if (w < 0.05) continue
      walls++
      // Windows of mapped shops and the like (kinds under 12) are not ours.
      const face = flat.filter((q) => q.z1 - q.z0 < 0.001 && (q.kind === 21 || q.kind > 31))
      const clash = face.some((p, i) =>
        face.some(
          (q, j) =>
            j > i &&
            p.kind !== q.kind &&
            Math.abs(p.z0 - q.z0) < 0.012 &&
            Math.min(p.x1, q.x1) - Math.max(p.x0, q.x0) > 0.05 &&
            Math.min(p.y1, q.y1) - Math.max(p.y0, q.y0) > 0.03,
        ),
      )
      if (clash) bad.push(b.id + '/' + k)
    }
  assert.ok(walls > 1000, String(walls))
  assert.ok(bad.length < walls * 0.01, bad.join(' '))
})
