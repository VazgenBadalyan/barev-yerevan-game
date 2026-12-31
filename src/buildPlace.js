import * as T from 'three'
import { scene, flush, obstacles, withSeed, resting } from './engine.js'
import { elevation } from './elevation.js'
import { streets } from './streets.js'
import { whenNear } from './whenNear.js'

// afar: seen from beyond the loaded streets, and so built without them.
export function buildPlace(site, name, draw, datum, afar = false) {
  const { x, z } = site.origin,
    h = datum ?? elevation(x, z)
  const o = new T.Group()
  o.name = name
  o.position.set(x, h, z)
  o.rotation.y = -site.angle
  const fill = () => {
    const from = resting?.begin()
    if (datum == null) o.position.y = elevation(x,z)
    flush()
    const start = scene.children.length,
      n = obstacles.length
    withSeed(625, draw)
    flush()
    const parts = scene.children.slice(start)
    if (parts.length) o.add(...parts)
    const walls = obstacles.splice(n)
    for (const w of walls) w.top += o.position.y
    streets.registerSite(site, walls)
    resting?.add(o, from)
  }
  // Part of another place, which puts it where it belongs afterwards.
  const loose = !x && !z
  const start = streets.spawn
  if (!loose && start && Math.hypot(x - start.x, z - start.z) > 450)
    whenNear(o, fill, () => afar || (streets.resident?.(x, z) ?? true))
  else fill()
  scene.add(o)
  return o
}
