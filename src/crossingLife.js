import { crossingsOf, walkLight } from './walkPlan.js'
import { streets, distance } from './streets.js'
import { walkTick } from './sound.js'

// The ticking of the walk lights, for those who cannot see them. Who crosses there is
// in passersby.js.
let around = [], plan = null, origin = null, beat = -1
function crossingsNear(p) {
  if (!origin || plan !== crossingsOf(streets) || distance(origin, p) > 20) {
    origin = { x: p.x, z: p.z }
    plan = crossingsOf(streets)
    around = plan.filter((c) => distance(c, p) < 60)
  }
  return around
}
// Heard only on the pavement beside the stripes, never from inside a car.
export function crossingTicks(p, driving) {
  if (driving) return
  let best, near = 13
  for (const c of crossingsNear(p)) {
    const d = Math.hypot(c.x - p.x, c.z - p.z) - c.wide
    if (d < near) (near = d), (best = c)
  }
  if (!best) return
  const { state } = walkLight(best, streets.signals.time)
  if (!state) return
  const n = Math.floor(streets.signals.time * (state === 1 ? 2 : 5))
  if (n === beat) return
  beat = n
  walkTick(1 - Math.max(0, near) / 13, state === 2)
}
