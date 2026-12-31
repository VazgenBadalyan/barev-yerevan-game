// Stairs of stone or concrete outside the house, up to the floor of the family.
// They stand along a wall to the yard, away from the road, and are as solid as
// they look: the walls of the map know about them.
import { size, streets } from '../streets.js'
import { frame } from '../sites.js'
import { cheek, level, upwards, across } from './lowParts.js'
import { boards, dice, sheet } from './lowPlan.js'
const paint = 21
const deep = 1,
  landing = 1.25
const places = new Map(), // stays when a tile is let go and drawn again
  owners = new Set()

// Room for the stairs and for somebody who walks past them.
function open(building, f, l, r) {
  for (let i = 0; i <= 5; i++) {
    const x = l + ((r - l) * i) / 5
    for (const z of [0.6, 1.9]) {
      const [X, Z] = f.point(x, z)
      if (streets.solid(X, Z) || (z > 1 && streets.contact(X, Z, 0.85))) return false
      for (const e of streets.near(X, Z)) {
        const t = Math.max(0, Math.min(e.length, (X - e.a.x) * e.nx + (Z - e.a.z) * e.nz))
        if (Math.hypot(X - e.a.x - t * e.nx, Z - e.a.z - t * e.nz) < e.street.w / 2 + 2.2) return false
      }
    }
  }
  return !building.courts?.length
}
// Where the stairs of this wall begin and which way they climb, or null.
export function stairsOf(q) {
  const { building, plan, k, f, half, floors, ground, step, grade, reserved } = q,
    { id } = plan
  if (floors < 2 || !['raw', 'gallery', 'lane', 'villa'].includes(plan.design) || dice(id, 50) > 0.5) return null
  const key = id + ':' + k
  if (places.has(key)) return places.get(key)
  places.set(key, null)
  // The first corner chooses the drawing tile, including at a seam.
  // Keep only the wall number and direction for a later visit.
  const planKey = 'steps:' + id
  const earlier = streets.placements?.take(planKey)
  let forget, chosen
  if (streets.whenTileLeaves) {
    const { x, z } = building.pts[0]
    streets.whenTileLeaves(Math.floor(x / size), Math.floor(z / size), () => {
      if (forget || !streets.placements?.take(planKey))
        streets.placements?.put(planKey, { wall: forget ? k : -1, dir: chosen, byteLength: 128 })
      if (forget) {
        forget()
        owners.delete(id)
      }
      places.delete(key)
    })
  }
  if (earlier && earlier.wall !== k) return null
  if (owners.has(id) || half < 2.75) return null
  const s = dice(id, 51) < 0.5 ? -1 : 1
  for (const dir of [s, -s]) {
    if (earlier && dir !== earlier.dir) continue
    // They begin near one corner and climb towards the other.
    const foot = grade(-dir * (half - 0.4)),
      rise = ground + step - foot
    if (rise < 2 || rise > 4.4) continue
    const n = Math.round(rise / 0.19),
      run = n * 0.235,
      long = run + landing
    if (long > 2 * half - 0.5) continue
    const x0 = -dir * (half - 0.25)
    const [l, r] = [x0, x0 + dir * long].sort((a, b) => a - b)
    if (Math.abs(grade(x0 + dir * long) - foot) > 0.7 || reserved((l + r) / 2, long / 2)) continue
    if (!earlier && !open(building, f, l, r)) continue
    chosen = dir
    const spot = { x0, dir, n, run, foot, deck: ground + step, l, r, turn: x0 + dir * run }
    const [x, z] = f.point((l + r) / 2, deep / 2)
    forget = streets.registerSite(frame(0, 0, 0), [
      { x, z, yardObject: true, w: long / 2, d: deep / 2, angle: -Math.atan2(f.sin, f.cos), top: spot.deck },
    ])
    owners.add(id)
    places.set(key, spot)
    return spot
  }
  return null
}
export function stairs({ f, plan }, { x0, dir, n, run, foot, deck, turn }) {
  const end = turn + dir * landing,
    low = foot - 0.5,
    grey = 0xaaa59b,
    dark = 0x86817a
  const uv = (pts) => pts.map(([x, y, z]) => [(x + z) * across, y * upwards])
  const side = (pts) => f.quad(pts, plan.backKind, plan.back, uv(pts))
  side([[x0, low, deep], [turn, low, deep], [turn, deck - 0.14, deep], [x0, foot + 0.06, deep]])
  side([[turn, low, deep], [end, low, deep], [end, deck - 0.14, deep], [turn, deck - 0.14, deep]])
  side([[end, low, deep], [end, low, 0], [end, deck - 0.14, 0], [end, deck - 0.14, deep]])
  for (let i = 0; i < n; i++) {
    const x = x0 + (dir * run * i) / n,
      y = foot + ((deck - foot) * (i + 1)) / n,
      l = Math.min(x, x + (dir * run) / n),
      r = Math.max(x, x + (dir * run) / n)
    level(f, l, r, 0, deep + 0.03, y, grey)
    cheek(f, x, 0, deep + 0.03, y - (deck - foot) / n, y, dark)
  }
  const [a, b] = [turn, end].sort((p, q) => p - q),
    m = (a + b) / 2
  level(f, a, b, 0, deep + 0.05, deck, grey)
  f.panel(m, deck - 0.14, deck, deep + 0.05, b - a, grey, paint, 0.85)
  cheek(f, end, 0, deep + 0.05, deck - 0.14, deck, grey, paint, 0.85)
  // One bar of iron follows the steps, thin posts carry it.
  const iron = plan.metal,
    z = deep - 0.03
  for (const t of [0.48, 0.92]) {
    f.quad([[x0, foot + 0.15 + t, z], [turn, deck + t, z], [turn, deck + t + 0.05, z], [x0, foot + 0.2 + t, z]], paint, iron)
    f.panel(m, deck + t, deck + t + 0.05, z, b - a, iron, paint)
    cheek(f, end - dir * 0.03, 0, z, deck + t, deck + t + 0.05, iron)
  }
  for (let i = 0; i <= 4; i++) {
    const t = i / 4
    const x = x0 + dir * (0.03 + run * t),
      y = foot + 0.15 + (deck - foot - 0.15) * t
    f.panel(x, y, y + 0.94, z, 0.045, iron, paint)
  }
  f.panel(end - dir * 0.03, deck, deck + 0.94, z, 0.045, iron, paint)
  // The door of the family, below the first landing the door of a store.
  const leaf = (x, y, h, w, tint, kind) => {
    f.panel(x, y, y + h + 0.08, 0.06, w + 0.16, 0x3a3631, paint)
    f.panel(x, y + 0.02, y + h, 0.085, w, tint, kind)
  }
  leaf(m, deck, 2.08, 0.92, plan.metal, sheet)
  if (deck - foot > 2.3) {
    f.panel(m, foot - 0.2, foot + 1.72, deep + 0.03, 0.82, 0x3a3631, paint)
    f.panel(m, foot + 0.02, foot + 1.66, deep + 0.06, 0.72, plan.wood, boards)
  }
}
