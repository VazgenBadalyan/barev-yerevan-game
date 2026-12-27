import { test } from 'node:test'
import assert from 'node:assert/strict'
import { FrontNotes } from '../src/frontNotes.js'
import { wallPlates } from '../src/wallPlates.js'
import { quarry } from '../src/wallTints.js'
import { hallPlan } from '../src/types/hallPlan.js'
import { city } from './typeBench.js'

const { houses, draw } = await city()
const box = (p) => {
  const [a, b, , d] = p.pts
  return { lo: a[1], hi: d[1], w: Math.hypot(b[0] - a[0], b[2] - a[2]), mid: [0, 2].map((i) => (a[i] + b[i]) / 2) }
}
const luma = (c) => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11
const isWindow = (k) => (k > 5 && k < 21) || (k > 25 && k < 31) || k > 47
const some = (type, step) => houses.filter(([, s, t]) => (type === 'hall' ? !t && s.util : t === type)).filter((_, i) => i % step === 0)

test('Red stone comes down to the red of tuff, everything else keeps its colour', () => {
  const strength = (n) => {
    const c = [n >> 16, (n >> 8) & 255, n & 255]
    return (Math.max(...c) - Math.min(...c)) / Math.max(...c)
  }
  for (const red of [0x8a2f22, 0xa4452f, 0x6b2a20, 0xc1452a]) assert.ok(strength(quarry(red)) < 0.56, quarry(red).toString(16))
  for (const calm of [0xd0a999, 0x9d9a94, 0xe5dac3, 0x5a504b, 0x7f8c93]) assert.equal(quarry(calm), calm)
  for (const n of [0x8a2f22, 0xc89d5c, 0xd0a999]) assert.equal(quarry(quarry(n)), quarry(n))
  assert.equal(quarry(undefined), undefined)
})

test('No black border is left behind the windows of houses drawn by hand', () => {
  let windows = 0,
    dark = 0
  for (const [b, s] of [...some('stalin', 14), ...some('soviet', 60), ...some('low', 300)]) {
    const { panels } = draw(b, s)
    const wide = panels.filter((p) => p.kind === 21 && luma(p.tint) < 0.09).map(box)
    for (const p of panels) {
      if (p.kind < 6 || p.kind > 11) continue
      const q = box(p)
      windows++
      if (
        wide.some(
          (o) =>
            o.w > q.w + 0.05 && o.w < q.w + 0.75 && o.lo < q.lo && o.hi > q.hi && o.hi - o.lo < q.hi - q.lo + 0.85 &&
            Math.hypot(o.mid[0] - q.mid[0], o.mid[1] - q.mid[1]) < 0.3,
        )
      )
        dark++
    }
  }
  assert.ok(windows > 8000, String(windows))
  assert.ok(dark / windows < 0.01, `${dark} of ${windows}`)
})

test('A thin bar on a window is noticed, a bar beside it is not', () => {
  const n = new FrontNotes(),
    f = {}
  n.wall(1)
  n.pane(f, -0.7, 0.7, 1, 2.8, 0.04, 8, null)
  assert.ok(n.onPane(f, -0.03, 0.03, 1, 2.8, 0.06, 0.1))
  assert.ok(!n.onPane(f, 0.9, 0.96, 1, 2.8, 0.06, 0.1))
  assert.ok(!n.onPane(f, -0.03, 0.03, 1, 2.8, 0.6, 0.1), 'a railing in front stays')
  n.wall(2)
  assert.ok(!n.onPane(f, -0.03, 0.03, 1, 2.8, 0.06, 0.1), 'another wall knows nothing of it')
})

test('A plate finds bare wall, flat on the stone and not hidden by a canopy', () => {
  const f = { X: 0, Z: 0, cos: 1, sin: 0 }
  // Wall 10 m wide, a window on the left, a door canopy in the middle.
  const pos = [],
    ids = []
  const add = (l, r, lo, hi, z, kind) => {
    for (const [x, y] of [[l, lo], [r, lo], [r, hi], [l, hi]]) pos.push(x, y, z), ids.push(kind)
  }
  add(-5, 5, 0, 9, 0, 32)
  add(-4, -2.6, 1, 2.9, 0.045, 8)
  const canopy = [0, 2.8, 0.5, 2.4, 0.12, 1, 0, 0]
  const place = wallPlates(f, 10, { pos, ids, count: 8 }, 0, [canopy], 0, () => false, () => 0, 9)
  const number = place(-3.3, 2.2, 0.5, 0.36)
  assert.ok(number.x + 0.25 < -4 || number.x - 0.25 > -2.6 || number.y - 0.18 > 2.9, 'not on the window')
  assert.ok(Math.abs(number.z - 0.025) < 1e-9)
  const street = place(0, 2.95, 1.8, 0.27)
  // Beside the canopy, under it, or so far above it that one sees it from the street.
  const half = 0.135 * street.scale
  assert.ok(
    Math.abs(street.x) > 1.2 + 0.9 * street.scale || street.y + half < 2.74 || street.y - half > 2.86 + 0.4,
    JSON.stringify(street),
  )
  // A wall that is full of glass has no room at all.
  const full = wallPlates(f, 1.6, { pos: pos.slice(12), ids: ids.slice(4), count: 4 }, 0, [], 0, () => false, () => 0, 3)
  assert.equal(full(0, 2, 0.5, 0.36), null)
  // Between two windows only a smaller plate fits. It is not left out.
  const tight = [],
    kinds = []
  for (const [l, r, z, kind] of [[-1.5, 1.5, 0, 32], [-1.4, -0.2, 0.045, 8], [0.24, 1.4, 0.045, 8]])
    for (const [x, y] of [[l, 0], [r, 0], [r, 4], [l, 4]]) tight.push(x, y, z), kinds.push(kind)
  const small = wallPlates(f, 3, { pos: tight, ids: kinds, count: 12 }, 0, [], 0, () => false, () => 0, 4)(0, 2, 0.5, 0.36)
  assert.ok(small && small.scale < 1 && small.x - 0.25 * small.scale > -0.2 && small.x + 0.25 * small.scale < 0.24, JSON.stringify(small))
})

test('Factory halls have glass and a few gates, not a wall of garage doors', () => {
  const seen = {}
  for (const [b, s] of some('hall', 1)) {
    if (Object.values(s).some((v) => v && typeof v === 'object')) continue
    const { form } = hallPlan(b)
    seen[form] = (seen[form] || 0) + 1
    if (form !== 'works' && form !== 'panel') continue
    const { panels, triangles } = draw(b, s)
    assert.ok(triangles < 3600, `${b.id}: ${triangles}`)
    // The upper half of every long wall is not left empty.
    for (let k = 0; k < b.pts.length; k++) {
      const p = b.pts[k],
        q = b.pts[(k + 1) % b.pts.length]
      if (Math.hypot(p.x - q.x, p.z - q.z) < 20) continue
      const one = draw(b, s, [k])
      assert.ok(one.panels.some((o) => isWindow(o.kind) && box(o).hi > one.ground + b.h * 0.5), `${b.id} wall ${k}`)
    }
    const length = b.pts.reduce((a, p, i) => a + Math.hypot(p.x - b.pts[(i + 1) % b.pts.length].x, p.z - b.pts[(i + 1) % b.pts.length].z), 0)
    assert.ok(panels.filter((o) => o.kind === 42).length < length / 12 + b.pts.length, `gates of ${b.id}`)
  }
  assert.ok(seen.works > 5 && seen.panel > 3 && seen.garages > 300, JSON.stringify(seen))
})
