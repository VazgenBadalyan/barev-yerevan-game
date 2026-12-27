import { frame } from './sites.js'

// Coordinates along the museum's central axis. The apron below the
// lettering wall and the upper terrace are each level across the hill.
export const museum = [501.75, -781.6, 0.768]
export const court = frame(-6000 + museum[0], 3000 + museum[1], museum[2])
export const datum = 38.2425
export function museumName(x, z) {
  if (Math.abs(x - court.origin.x) > 45 || Math.abs(z - court.origin.z) > 45) return ''
  const p = court.local(x, z)
  return Math.abs(p.x) <= 17.5 && p.z > 0 && p.z < 35.25
    ? p.z > 14 && p.z < 24 && Math.abs(p.x) < 8
      ? 'Mashtots & Koryun'
      : 'Matenadaran'
    : ''
}
export const wallLine = 14,
  streetLevel = -6.32,
  landing = 0.21,
  halfWidth = 16.64
// The low stage of pale granite under Mashtots and Koryun, one step high.
export const stage = { half: 7.2, front: 18.9, rise: 0.24 }
export const stairs = [
  // centre, width, start, base, top, step count and depth
  [0, 8.28, 0.45, landing, 3.16, 16, 0.407],
  ...[-1, 1].map((s) => [13.24 * s, 6.8, wallLine, streetLevel, landing, 35, 0.394]),
]
// Wall around the stair landings and the monument plinth. Use the same
// rectangles for the runtime and for foot and vehicle tests.
// The mapped walkway from the loggia enters the west parapet near
// z=4.55. The east return and the cheeks of both flights remain solid.
export const parapets = [
  [-1, 1.47, 2.94],
  [-1, 10.095, 7.81],
  [1, 7, 14],
]
export const ledges = [
  [0, 13.73, 19.68, 0.54, 1.06],
  [0, 15.55, 5.59, 3.21, -0.36],
  ...parapets.map(([s, z, d]) => [s * (halfWidth - 0.112), z, 0.273, d, 1.08]),
]
export function courtWalls(y) {
  return ledges.map(([x, z, w, d, top]) => ({ x, z, w: w / 2, d: d / 2, y: y + streetLevel, top: y + top }))
}
const smooth = (t) => t * t * (3 - 2 * t)
export function gradeCourt(x, z, base, wheel) {
  if (Math.abs(x - court.origin.x) > 46 || Math.abs(z - court.origin.z) > 46) return base
  const p = court.local(x, z)
  base = forecourtGrade(p, base, wheel)
  // The coarse slope used to cross the west loggia above its window
  // heads. Flatten just the walk through it and grade the four approaches.
  if (p.x > -54 && p.x < -11.7 && p.z > -8 && p.z < 17.1) {
    const west = (p.x + 54) / 13,
      inside = (-11.7 - p.x) / 4.5,
      north = (p.z + 8) / 10.6,
      south = (17.1 - p.z) / 10.2
    const t = Math.min(1, west, inside, north, south),
      w = smooth(t),
      delta = datum + landing - 0.028 - base
    if (wheel) {
      const d = 6 * t * (1 - t) * delta
      const u = t === west ? d / 13 : t === inside ? -d / 4.5 : 0,
        v = t === north ? d / 10.6 : t === south ? -d / 10.2 : 0
      const c = Math.cos(court.angle),
        s = Math.sin(court.angle)
      wheel.grade = wheel.grade * (1 - w) - u * s - v * c
      wheel.gradeX = wheel.gradeX * (1 - w) - u * c + v * s
    }
    base += w * delta
  }
  return base
}
function forecourtGrade(p, base, wheel) {
  if (p.z < -4 || p.z > 35 || Math.abs(p.x) > 25) return base
  const lateral = (25 - Math.abs(p.x)) / 7,
    front = (35 - p.z) / 6,
    rear = (p.z + 4) / 4
  const t = Math.min(1, lateral, front, rear),
    weight = smooth(t)
  // Tie the forecourt back into the original 12 m height grid before
  // Antarayin Street. The deck and the stair treads sit above this cut.
  const h = datum + streetLevel * smooth(Math.min(1, Math.max(0, p.z / 13.5)))
  if (wheel) {
    // Gradients at the cut boundary keep the tyres planted when
    // driving off Antarayin. The horizontal terrace covers the cut.
    const dw = 6 * t * (1 - t) * (h - base)
    const u = t === lateral ? (-Math.sign(p.x) * dw) / 7 : 0
    const v = t === front ? -dw / 6 : t === rear ? dw / 4 : 0
    const c = Math.cos(court.angle),
      s = Math.sin(court.angle)
    wheel.grade = wheel.grade * (1 - weight) - u * s - v * c
    wheel.gradeX = wheel.gradeX * (1 - weight) - u * c + v * s
  }
  return base + (h - base) * weight
}
export function courtHeight(x, z) {
  if (Math.abs(x - court.origin.x) > 38 || Math.abs(z - court.origin.z) > 38) return null
  const p = court.local(x, z)
  if (p.z < 0 || Math.abs(p.x) > halfWidth) return null
  for (const [u, w, start, base, top, count, step] of stairs) {
    if (Math.abs(p.x - u) > w / 2 || (u && p.z < start)) continue
    const k = Math.max(0, Math.floor((p.z - start) / step))
    if (k < count) return top - ((top - base) * k) / count
  }
  if (p.z <= wallLine) return landing
  return Math.abs(p.x) < stage.half && p.z < stage.front ? streetLevel + stage.rise : null
}
