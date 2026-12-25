import { low } from './low.js'
import { stalin } from './stalin.js'
import { soviet } from './soviet.js'
import { tower } from './tower.js'

// About 18,000 of the 29,300 buildings have no design of their own. They are
// drawn by type, the way the city itself was built: low private houses, tuff
// houses of the 1930s to 1950s, Soviet blocks of flats and towers of today.
// A type draws one whole wall and answers true, or false to leave it as it was.
const types = { low, stalin, soviet, tower }

// Inside the green ring. Tuff houses with cornices stand mostly here.
const inner = (p) => Math.hypot(p.x + 6000, p.z - 3300) < 1250

export function typeOf({ id, pts, h, profile: p }, { small, util, formal, floors, central, boulevard, concrete }) {
  if (util) return null
  if (small || floors <= 2) return 'low'
  // Mapped buildings above 12 floors are nearly all from after 2000, apart
  // from the 14 and 16 storey blocks of the 1970s and 1980s outside the ring.
  if (floors > 12) return !inner(pts[0]) && floors <= 16 && id % 3 ? 'soviet' : 'tower'
  if (floors > 8) return inner(pts[0]) && id % 5 < 2 ? 'tower' : 'soviet'
  if (formal) return 'stalin'
  if (floors <= 6 && (inner(pts[0]) || central || (boulevard && !concrete))) return 'stalin'
  return h > 6 ? 'soviet' : 'low'
}

export function typeWall(wall) {
  const kind = typeOf(wall.building, wall.style)
  return kind ? types[kind](wall) : false
}
