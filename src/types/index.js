import { low } from './low.js'
import { stalin } from './stalin.js'
import { soviet } from './soviet.js'
import { footprint, isHall } from './sovietPlan.js'
import { tower } from './tower.js'
import { hall } from './hall.js'
import { tierOf } from '../frontCells.js'

// About 18,000 of the 29,300 buildings have no design of their own. They are
// drawn by type, the way the city itself was built: low private houses, tuff
// houses of the 1930s to 1950s, Soviet blocks of flats and towers of today.
// A type draws one whole wall and answers true, or false to leave it as it was.
const types = { low, stalin, soviet, tower }

// Inside the green ring. Tuff houses with cornices stand mostly here.
const inner = (p) => Math.hypot(p.x + 6000, p.z - 3300) < 1250

export function typeOf({ id, pts, h, profile: p, fact, upperWing }, { small, util, formal, floors, central, boulevard, concrete }) {
  // Seen on a photo, see houseFacts/.
  if (types[fact?.type]) return fact.type
  if (upperWing?.towers) return 'tower'
  if (util) return null
  if (small || floors <= 2) return 'low'
  // Mapped buildings above 12 floors are nearly all from after 2000, apart
  // from the 14 and 16 storey blocks of the 1970s and 1980s outside the ring.
  if (floors > 12) return !inner(pts[0]) && floors <= 16 && id % 3 ? 'soviet' : 'tower'
  if (floors > 8) return inner(pts[0]) && id % 5 < 2 ? 'tower' : 'soviet'
  if (formal) return 'stalin'
  if (floors <= 6 && (inner(pts[0]) || central || (boulevard && !concrete))) return 'stalin'
  // Halls and stations are no houses, and three floors on a small plot are a
  // private house. What is left was built for flats.
  if (isHall(p.use)) return null
  return h > 6 && (floors > 3 || footprint(pts) > 260) ? 'soviet' : 'low'
}

// Bars, rails, sills and mouldings of a type go into the pieces that are drawn close by
// only (frontCells.js), as those of the older fronts do. Glass and stone stay.
function sortFine(o, from) {
  const { pos, ids, tier } = o
  if (!tier) return
  for (let n = from; n < o.count; n += 4) {
    if (ids[n] !== 21 && (ids[n] < 44 || ids[n] > 46)) continue
    const i = n * 3
    let a = 0,
      b = 0
    for (let k = 0; k < 3; k++) {
      a += (pos[i + 3 + k] - pos[i + k]) ** 2
      b += (pos[i + 6 + k] - pos[i + 3 + k]) ** 2
    }
    const t = tierOf(a, b)
    if (t < 2) continue
    tier[n >> 2] = t
    o.tiers = true
  }
}
export function typeWall(wall) {
  const kind = typeOf(wall.building, wall.style)
  if (!kind && !wall.style.util) return false
  const from = wall.b?.writer?.count
  const done = kind ? types[kind](wall) : hall(wall)
  if (done && from != null && wall.b.writer) sortFine(wall.b.writer, from)
  return done
}
