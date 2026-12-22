import assert from 'node:assert/strict'
import { studyFace } from '../src/yardFronts.js'
import { sideStudy } from '../src/passageSides.js'
import { civicIds } from '../src/civicPlan.js'
import { elevation } from '../src/elevation.js'

// Exercise both shop occupancy states on every mapped edge, using the
// actual terrain, renderer priority and any split building outlines.
export function checkStudiedWalls(streets, study) {
  const ids = new Set()
  const counts = new Map()
  let faces = 0
  for (const b of streets.blocks)
    for (const [k, p] of b.pts.entries()) {
      const draw = study(b, k)
      if (!draw) continue
      assert.ok(!civicIds.has(b.id), 'Civic renderer would hide wall ' + b.id)
      assert.ok(!b.passageWalls?.has(k) && !sideStudy(b, k))
      assert.equal(studyFace(b, k), draw)
      assert.ok(b.pts[(k + 1) % b.pts.length])
      faces++
      ids.add(b.id)
      const d = b.pts[(k + 1) % b.pts.length]
      const w = Math.hypot(p.x - d.x, p.z - d.z)
      const base = Math.max(...b.pts.map((a) => elevation(a.x, a.z)))
      const grade = (x) =>
        elevation((p.x + d.x) / 2 + (x * (d.x - p.x)) / w, (p.z + d.z) / 2 + (x * (d.z - p.z)) / w) - base
      const wall = {
        panel(x, lo, hi, z, width, color, kind) {
          counts.set(b.id, (counts.get(b.id) || 0) + 1)
          assert.ok(
            hi > lo && width > 0 && [x, lo, hi, z, width, color, kind].every(Number.isFinite),
            [b.id, k, x, lo, hi, z, width].join(','),
          )
        },
        quad(points, kind, color) {
          counts.set(b.id, (counts.get(b.id) || 0) + 1)
          assert.ok([...points.flat(), kind, color].every(Number.isFinite))
        },
      }
      draw(b, k, wall, w, b.h, grade, () => false)
      draw(b, k, wall, w, b.h, grade, () => true)
    }
  for (const [id, count] of counts) assert.ok(count / 2 < 6200, id + ' has ' + count / 2 + ' quads')
  return { ids, faces }
}
