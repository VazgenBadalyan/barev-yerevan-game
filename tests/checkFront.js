import { strict as assert } from 'node:assert'
import { distance } from '../src/streets.js'
import { elevation } from '../src/elevation.js'
import { historicFront } from '../src/oldTownFacades.js'
export function checkFront(b, facePlan) {
  const p = b.profile
  const top = Math.max(...b.pts.map((a) => elevation(a.x, a.z))) + b.h
  let emitted = 0
  for (const [i, a] of b.pts.entries()) {
    const d = b.pts[(i + 1) % b.pts.length],
      w = distance(a, d)
    const yaw = Math.atan2(p.sign * (a.z - d.z), p.sign * (d.x - a.x))
    const design = facePlan(b.id, i === p.front, w, yaw, p.floors || Math.max(1, Math.round(b.h / 3.36)))
    if (!design) continue
    const y = Math.max(elevation(a.x, a.z), elevation(d.x, d.z))
    const grade = (x) =>
      elevation((a.x + d.x) / 2 + Math.cos(yaw) * x, (a.z + d.z) / 2 - Math.sin(yaw) * x) - y
    const finite = (values) => {
      assert.ok(values.every(Number.isFinite), String(b.id))
      emitted++
    }
    const box = (...args) => {
      finite(args)
      assert.ok(
        args.slice(3, 6).every((v) => v > 0),
        b.id + ' box ' + args.join(' '),
      )
    }
    const f = { width: w, panel: (...args) => finite(args), quad: (pts) => finite(pts.flat()) }
    historicFront(
      null,
      f,
      box,
      () => {},
      y,
      top - y,
      design.wall,
      () => false,
      { ...design, grade },
    )
  }
  assert.ok(emitted > 0, String(b.id))
}
