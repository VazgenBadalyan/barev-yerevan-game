import { hill } from './sites.js'
import { elevation } from './elevation.js'

// Street extract in metres east / south of the city origin. Walk west from
// the museum, then up beside the Aznavour Centre. Step counts follow the
// mapped ways. Grades and the width of the cut through the deck are fitted.
export const rise = 0.138
export const summitHeight = 572 * rise
export const deckHeight = 109.18
const start = hill.world(-23.65, -292)
export const deck = { west: 36, east: 101, front: -1015, back: -1091.5, left: 66, right: 77, lip: -1041 }
export const shaft = { x: 70, z: -1081 }
const stations = [
  [start.x + 6000, start.z - 3000, summitHeight],
  [31, -875, summitHeight, 3.8],
  [16, -870, 77.2, 3.5],
  [-11, -875, 74.94, 3.4],
  [-10, -914, 80.14, 3.6, 40],
  [-9, -927, 80.93, 3.2],
  [-7.45, -949, 82.92, 2.22],
  [-2, -975, 85.04, 2.32],
  [2, -995, 86.7, 2.48],
  [6, -1015, 90.09, 2.75, 19],
  [9, -1022, 91.68, 2.8, 7],
  [14, -1025, 92.45, 3.1, 3],
  [20, -1032, 94.12, 3.52],
  [29, -1029, 94.64, 3.94],
  [40, -1025, 95.22, 4.18],
  [48, -1024, 95.96, 4.32],
  [54, -1024, 97.34, 4.32, 10],
  [64, -1023, 97.53, 4.32],
  [69.5, -1023, 100.71, 4.32, 24],
  [71.5, -1023, 100.71, 4.32],
  [71.5, -1026.8, 101.08, 7, 3],
  [71.5, deck.lip, deckHeight, 10.95, 60],
]
export const walks = stations.slice(1).map(([x, z, y, w, steps = 0], i) => {
  const [a, b, h] = stations[i],
    length = Math.hypot(x - a, z - b)
  return {
    a,
    b,
    h,
    x,
    z,
    y,
    w,
    steps,
    length,
    ux: (x - a) / length,
    uz: (z - b) / length,
    slope: (y - h) / length,
  }
})
const landing = walks.at(-1),
  turn = walks.at(-2)
// Separate branch down the far edge to the sidewalk, beyond the highway.
walks.push({
  a: 69.5,
  b: deck.back,
  h: deckHeight,
  x: 69.5,
  z: -1096.5,
  y: elevation(-5930.5, 1903.5) + 0.09,
  w: 8,
  steps: 16,
  length: 5,
  ux: 0,
  uz: -1,
  slope: (elevation(-5930.5, 1903.5) + 0.09 - deckHeight) / 5,
})
function sample(q, t, wheel) {
  if (wheel) {
    wheel.gradeX = -q.ux * q.slope
    wheel.grade = -q.uz * q.slope
  } else if (q.steps) t = Math.ceil(t * q.steps - 1e-8) / q.steps
  return q.h + (q.y - q.h) * t
}
export function onDeck(x, z) {
  return (
    x >= deck.west &&
    x <= deck.east &&
    z <= deck.front &&
    z >= deck.back &&
    (x <= deck.left || x >= deck.right || z <= deck.lip || z >= -1020)
  )
}
export function summitWalk(X, Z, level, wheel) {
  if (X < -6014 || X > -5898 || Z > 2134 || Z < 1903.5) return
  const x = X + 6000,
    z = Z - 3000
  if (onDeck(x, z) && Number.isFinite(level) && level >= deckHeight - 1.65) return deckHeight
  // Headroom for both carriageways below the bridge.
  if (z < -1033 && z > -1088 && (level ?? 0) < 104 && x > 30) return
  if (z <= -1023 && z > -1026.8 && x >= 69.5 && x <= deck.right) return sample(turn, (-z - 1023) / 3.8, wheel)
  if (z <= -1026.8 && z >= deck.lip && x >= deck.left && x <= deck.right)
    return sample(landing, (-z - 1026.8) / landing.length, wheel)
  let best = Infinity,
    span,
    phase
  for (const q of walks) {
    if (q === landing || (q === turn && x < 69.5)) continue
    const dx = x - q.a,
      dz = z - q.b
    const t = Math.max(0, Math.min(q.length, q.ux * dx + q.uz * dz))
    const d = (dx - t * q.ux) ** 2 + (dz - t * q.uz) ** 2
    if (d < best && d <= (q.w * 0.5) ** 2) {
      best = d
      span = q
      phase = t / q.length
    }
  }
  if (span) return sample(span, phase, wheel)
}
// As on the Khanjyan footbridge, holding forward follows a narrow
// walk. Strafing, aiming, turning or dragging the camera cancels assist.
export function monumentSteer(p, yaw, speed) {
  const X = p.x + 6000,
    Z = p.z - 3000
  if (X < -14 || X > 77 || Z > -866 || Z < -1041 || p.y > deckHeight - 0.04) return
  let best = Infinity,
    seg,
    s
  for (const q of walks) {
    const dx = X - q.a,
      dz = Z - q.b
    const t = Math.max(0, Math.min(q.length, dx * q.ux + dz * q.uz))
    const d = (dx - q.ux * t) ** 2 + (dz - q.uz * t) ** 2
    if (
      d < best &&
      d < (q === walks[0] ? 2.45 : q.w * 0.47) ** 2 &&
      Math.abs(p.y - q.h - t * q.slope) < 0.49
    ) {
      best = d
      seg = q
      s = t
    }
  }
  if (!seg) return
  const dir = seg.ux * Math.sin(yaw) - seg.uz * Math.cos(yaw)
  let travel = dir > 0 ? 1 : -1,
    goal = seg,
    along = s + travel * Math.min(1.45, speed * 0.218)
  if (Math.abs(dir) < 0.42) return
  if (along > seg.length || along < 0) {
    const next = walks[walks.indexOf(seg) + travel]
    if (!next || next === walks.at(-1)) return
    along = travel > 0 ? along - seg.length : next.length + along
    goal = next
  }
  const angle = Math.atan2(goal.a + goal.ux * along - X, Z - goal.b - goal.uz * along)
  if (Math.cos(angle - yaw) < -0.2) return
  return { angle, speed, pitch: Math.atan(goal.slope * travel) * 0.57 - 0.042 }
}
export function monumentHint(p) {
  if (summitWalk(p.x, p.z, p.y) == null) return ''
  if (p.y >= deckHeight - 0.17) return 'Hold Q for Ararat   ·   Exit by the north steps'
  if (p.z > 2122 && p.x > -6008) return 'Follow the fence west to the steps'
  if (p.z > 2005) return 'Climb beside the arch and follow the lane'
  if (p.x < -5932) return 'Turn right under the terrace, then climb the stairs'
  return 'Up the broad steps to the obelisk'
}
