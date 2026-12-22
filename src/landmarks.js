import { museumClear } from './museumPlan.js'
import { centreClear } from './centrePlan.js'
import { eastClear } from './eastPlan.js'
import { metroClear } from './metroCourt.js'
import { westClear } from './kondPlan.js'
import { stationClear } from './stationPlan.js'
import { crossClear } from './crossroadsPlan.js'
import { aramClear } from './aramPlan.js'
import { upperClear } from './upperPlan.js'
import { elevation } from './elevation.js'
import { operaHouse } from './opera.js'
import { plazaPoint } from './republicPlan.js'
import { box, cyl, PI, label, decal } from './engine.js'
import { mashtotsClear } from './mashtotsPlan.js'
import { streets, east, south } from './streets.js'

export function landmarks() {
  operaHouse()
  // Locally signed intersections. Offset the posts from all road centrelines.
  const cache = new Map()
  for (const v of streets.vertices.values()) {
    if (v.links.length < 3) continue
    const [rx, rz] = plazaPoint(v)
    if (Math.abs(rx) < 78 && Math.abs(rz) < 55) continue
    const l = v.links.find((l) => l.edge.street.en && l.edge.street.w >= 7)
    if (!l) continue
    const { edge: e, sign } = l
    const d = e.street.w * 0.5 + 1.23
    // Move a sign down the same kerb if it would sit in front of a door.
    let x, z
    for (const along of [9.2, 14.2, 18.2]) {
      x = v.x + sign * (e.nx * along - e.nz * d)
      z = v.z + sign * (e.nz * along + e.nx * d)
      if (
        !mashtotsClear(x - east, z - south) &&
        !museumClear(x - east, z - south) &&
        !centreClear(x - east, z - south) &&
        !eastClear(x - east, z - south) &&
        !metroClear(x - east, z - south) &&
        !westClear(x - east, z - south) &&
        !stationClear(x - east, z - south) &&
        !crossClear(x - east, z - south) &&
        !aramClear(x - east, z - south) &&
        !upperClear(x - east, z - south)
      )
        break
      x = null
      if (e.length < along + 5) break
    }
    if (x === null || streets.solid(x, z) || streets.nearest(x, z).d < 3.4) continue
    const { en, hy } = e.street
    if (!cache.has(en)) cache.set(en, label(hy || en, '#163d56', '#fffaea', 6))
    const y = elevation(x, z)
    cyl(0x374048, x, y + 1.7, z, 0.055, 3.4)
    const a = Math.atan2(e.nz, e.nx) * -1
    box(0x253841, x, y + 3.17, z, 2.5, 0.54, 0.09, null, 0, a)
    for (const k of [-1, 1])
      decal(
        cache.get(en),
        x + Math.sin(a) * k * 0.052,
        y + 3.17,
        z + Math.cos(a) * k * 0.052,
        2.41,
        0.47,
        a + (k === 1 ? 0 : PI),
      )
  }
}
