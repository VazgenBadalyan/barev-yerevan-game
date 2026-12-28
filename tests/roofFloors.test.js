import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork, east, south } from '../src/streets.js'
import { civicIds } from '../src/civicPlan.js'
import { plotId } from '../src/plotVisit.js'
import { roofLevelPlan } from '../src/roofLevelPlan.js'
import { roofFloorGeometry } from '../src/roofFloors.js'
import { tumanyanFace } from '../src/tumanyanFronts.js'

const net = makeNetwork(data)
const blocks = net.blocks.filter((b) => b.profile?.roofLevel)
test('Upper floors attach to exactly one mapped piece without duplicating a landmark', () => {
  assert.equal(blocks.length, 72)
  assert.equal(new Set(blocks.map((b) => b.id)).size, 70)
  assert.equal(blocks.filter((b) => b.profile.roofLevel.rings.length).length, 64)
  assert.equal(blocks.filter((b) => b.profile.roofLevel.levels).length, 8)
  for (const b of blocks) {
    const [id, x, z] = plotId(b, east, south).split(',').map(Number)
    assert.deepEqual(roofLevelPlan(id, [x, z]), b.profile.roofLevel)
    assert.equal(roofLevelPlan(id, [x + 1, z + 1]), undefined)
    // Demirchyan 27/1 over the Saryan steps is drawn by hand, with its red attic.
    if (civicIds.has(b.id)) assert.ok([48378247, 471184225].includes(b.id))
    assert.equal(b.profile.roofLevel.count, Math.max(b.profile.roofLevel.roof, b.profile.roofLevel.extra))
  }
  for (const [id, levels, h] of [
    [217834441, 9.5, 31.63],
    [49734481, 6.5, 21.91],
    [571300175, 1.5, 5.71],
  ]) {
    const b = blocks.find((b) => b.id === id)
    assert.equal(b.profile.roofLevel.levels, levels)
    assert.equal(b.profile.floors, Math.floor(levels))
    assert.equal(b.h, h)
  }
})
function geometry() {
  let num = 0,
    highest = -Infinity
  function panel(x, lo, hi, z, w, ink, kind) {
    assert.ok([x, lo, hi, z, w, ink, kind].every(Number.isFinite), [x, lo, hi, z, w, ink, kind].join(','))
    assert.ok(w > 0 && hi > lo)
    num++
    highest = Math.max(highest, hi)
  }
  function quad(v, kind, ink, uv) {
    assert.equal(v.length, 4)
    assert.ok([...v.flat(), kind, ink].every(Number.isFinite))
    if (uv) assert.ok(uv.length === 4 && uv.flat().every(Number.isFinite))
    num++
    highest = Math.max(highest, ...v.map((p) => p[1]))
  }
  return {
    frame() {
      return { panel, quad }
    },
    edge(a, b) {
      return { width: Math.hypot(a[0] - b[0], a[1] - b[1]), panel, quad }
    },
    get highest() {
      return highest
    },
    get num() {
      return num
    },
  }
}
test('Setbacks have triangulated caps, readable upper windows and finite dimensions', () => {
  let rendered = 0
  for (const b of blocks.filter((b) => !civicIds.has(b.id))) {
    const batch = geometry()
    const q = b.profile.roofLevel
    const changed = roofFloorGeometry(b, { tint: 0xd19b79 }, b.h, batch)
    assert.equal(changed, !!q.rings.length)
    for (const [coords, faces] of q.rings) {
      assert.equal(faces.length, coords.length / 2 - 2)
      assert.ok(faces.every((tri) => tri.length === 3 && tri.every((i) => i >= 0 && i < coords.length / 2)))
    }
    if (!changed) continue
    assert.ok(batch.num > 4)
    assert.ok(batch.highest > b.h && batch.highest < b.h + q.rise + 3)
    rendered++
  }
  assert.equal(rendered, 62)
})
test('Tumanyan and neighbouring street details stay on the designated public side', () => {
  let hits = 0
  for (const b of net.blocks) {
    const batch = geometry()
    for (let i = 0; i < b.pts.length; i++) {
      const a = b.pts[i],
        d = b.pts[(i + 1) % b.pts.length]
      if (tumanyanFace(b.id, i, batch.edge([a.x, a.z], [d.x, d.z]), 2.72, b.h, () => false)) {
        hits++
        assert.ok(batch.num > 20)
        assert.ok(batch.highest >= 2.72 + b.h - 0.12 && batch.highest < b.h + 4.5)
      }
    }
  }
  assert.equal(hits, 14)
})
