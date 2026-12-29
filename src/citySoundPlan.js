// What the city sounds like at one place and hour. Only numbers here, no audio, so
// that the rules can be tried out on their own. Distances are in metres.
const { max, min, hypot, exp } = Math
const mix = (points, x) => { for (let i = 1; i < points.length; i++) if (x <= points[i][0]) { const [a, b] = [points[i - 1], points[i]], t = (x - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * max(0, t) } return points.at(-1)[1] }

// How loud something is from here, when it is at its full strength within `near`.
export const loud = (d, near) => 1 / (1 + (d / near) ** 1.6)
// Traffic of the whole city over the day: least at four, most when people go home.
export const busy = (hour) => mix([[0, 0.42], [2.5, 0.25], [4.5, 0.2], [7, 0.62], [8.8, 1], [11, 0.82], [15, 0.84], [18, 1], [20.5, 0.8], [22.5, 0.6], [24, 0.42]], hour)
// Birds sing most in the first light and once more before the evening.
export const birdsong = (hour, winter) => mix([[0, 0], [4.4, 0], [5.4, 1], [8.5, 0.85], [12, 0.45], [15.5, 0.45], [18.3, 0.8], [20.1, 0.35], [20.9, 0], [24, 0]], hour) * (winter ? 0.35 : 1)
// Birds belong to the parks. Between houses there is only a call from a tree close by.
export function chirps(share, trees) {
  const t = max(0, min(1, (share - 0.06) / 0.44))
  return 0.05 * min(1, trees / 1.5) + 0.5 * t * t * (3 - 2 * t)
}
// The roar of the streets around: wide ones carry, and it sinks quickly in a yard.
export function roar(roads) {
  let s = 0
  for (const { d, w } of roads) s += (min(24, w) / 14) * exp(-d / 42)
  return min(1, s / 2.2)
}
// Where it is between the left ear and the right.
export function place(from, ahead, q) {
  const x = q.x - from.x, z = q.z - from.z, d = hypot(x, z, (q.y ?? from.y) - from.y), flat = hypot(x, z) || 1
  const side = (ahead.x * z - ahead.z * x) / flat
  // Close by, a sound is all around; it never sits in one ear alone.
  return { d, pan: max(-0.7, min(0.7, side * 0.7 * min(1, flat / 2.6))) }
}
// When a moving car will be nearest, in seconds, and how near that is.
export function passing(from, q, vx, vz) {
  const x = q.x - from.x, z = q.z - from.z, v2 = vx * vx + vz * vz
  if (v2 < 6) return null
  const t = -(x * vx + z * vz) / v2
  return { t, d: hypot(x + vx * t, z + vz * t) }
}
