// Metres in Pavel's frame, positive z in the direction of his camera.
// The waiting line recedes towards the flower bed. The previous sitter
// walks behind it so nobody crosses the lens during the exposure.
export const portraitSeconds = 11.6
export const portraitCast = [
  { model: 2, face: 1, color: 0xb41935, pose: -0.32 },
  { model: 5, face: 5, color: 0xffe6c0, pose: 0.44 },
  { model: 7, face: 4, color: 0x398680, pose: -0.46 },
  { model: 6, face: 11, color: 0x26344e, pose: 0.29 },
]
const positions = [
  [0, 1.25],
  [1.43, 1.01],
  [2.43, 0.68],
  [3.4, 0.24],
]
const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x))
// Screen time, in seconds. Hold a portrait only during the exposure.
// Blink after the flash, then relax before walking back into the queue.
export function portraitFace(face, clock, hold, ready) {
  if (hold <= 0) return
  const focus = hold * ready
  const blink = 1 - smooth(Math.abs(clock - 5.235) / 0.092)
  face.x += (blink - face.x) * focus
  face.z *= 1 - focus
  face.w += (0.33 + 0.35 * ready - face.w) * hold
}

export function positionInLine(index, seconds, out) {
  const turn = Math.floor(seconds / portraitSeconds)
  const slot = (index - (turn % 4) + 4) % 4
  const time = seconds - turn * portraitSeconds
  const [x, z] = positions[slot]
  const [nextX, nextZ] = positions[(slot + 3) % 4]
  const start = slot ? 6.64 + slot * 0.25 : 6.35
  const duration = slot ? 1.72 : 5.1
  const t = Math.min(1, Math.max(0, (time - start) / duration))
  // Ease the first and last 12% of each walk. A cubic curve carries
  // the departing sitter round the back at close to walking speed.
  const d = 0.12
  const a = (t < d ? (t * t) / (2 * d) : t > 1 - d ? 1 - d - (1 - t) ** 2 / (2 * d) : t - d / 2) / (1 - d)
  const b = 1 - a
  if (slot) {
    out.x = x + (nextX - x) * a
    out.z = z + (nextZ - z) * a
  } else {
    out.x = b * b * b * x + 3 * b * b * a * 0.05 + 3 * b * a * a * 4.15 + a * a * a * nextX
    out.z = b * b * b * z + 3 * b * b * a * 3.42 + 3 * b * a * a * 2.96 + a * a * a * nextZ
  }
  const walk = smooth((time - start + 0.32) / 0.69) * (1 - smooth((time - start - duration + 0.33) / 0.49))
  const dx = slot ? nextX - x : b * b * (0.05 - x) + 2 * b * a * (4.15 - 0.05) + a * a * (nextX - 4.15)
  const dz = slot ? nextZ - z : b * b * (3.42 - z) + 2 * b * a * (2.96 - 3.42) + a * a * (nextZ - 2.96)
  const focus = slot === 0 ? 1 - smooth((time - 5.86) / 0.55) : slot === 1 ? smooth((t - 0.89) / 0.11) : 0
  const watching = Math.atan2(-out.x, -1 - out.z)
  const still = watching + focus * portraitCast[index].pose
  const angle = Math.atan2(dx, dz) - still
  // Turn out over the same shoulder even when the tangent passes north.
  const delta = slot === 0 && t < 0.32 ? angle - 2 * Math.PI : Math.atan2(Math.sin(angle), Math.cos(angle))
  out.yaw = still + delta * walk
  const slope = Math.min(1, t / d, (1 - t) / d) / (1 - d)
  out.speed = (slope * Math.hypot(dx, dz) * (slot ? 1 : 3)) / duration
  out.pose = focus
  out.waiting = 1 - Math.max(focus, walk)
  return out
}
