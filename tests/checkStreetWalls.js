import assert from 'node:assert/strict'
import { elevation } from '../src/elevation.js'

export function checkStreetWalls(plots, wall, field, signs) {
  const labels = new Set()
  let panels = 0,
    boxes = 0
  const finite = (xs) => assert.ok(xs.every(Number.isFinite), xs.join(','))
  for (const { id, profile: p, h, pts } of plots) {
    const ground = Math.max(...pts.map((a) => elevation(a.x, a.z)))
    for (const [k, a] of pts.entries()) {
      const b = pts[(k + 1) % pts.length],
        width = Math.hypot(a.x - b.x, a.z - b.z)
      if (width < 1.78) continue
      function grade(x) {
        const m = 0.5 + (p.sign * x) / width
        return elevation(a.x + (b.x - a.x) * m, a.z + (b.z - a.z) * m)
      }
      const f = {
        width,
        panel(x, lo, hi, d, w, tint, kind) {
          finite([x, lo, hi, d, w, tint, kind])
          assert.ok(w > 0 && hi > lo, 'panel ' + id + ' ' + [k, w, lo, hi])
          panels++
        },
        quad(points, kind, tint, uv) {
          assert.equal(points.length, 4)
          assert.ok(!uv || uv.length === 4)
          finite([...points.flat(), kind, tint])
          panels++
        },
      }
      function add(x, y, z, w, h, d, tint, roll = 0) {
        finite([x, y, z, w, h, d, tint, roll])
        assert.ok(w > 0 && h > 0 && d > 0, 'box ' + id + ' ' + [k, w, h, d])
        boxes++
      }
      wall(
        p[field],
        p,
        k,
        f,
        add,
        (i, ...args) => {
          assert.ok(signs[i])
          labels.add(i)
          finite(args)
        },
        ground + h,
        ground,
        grade,
        () => false,
      )
    }
  }
  assert.equal(labels.size, signs.length)
  return { panels, boxes }
}
