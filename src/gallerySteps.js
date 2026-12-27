import { angle, cityPoint } from './republicPlan.js'
import { frame } from './sites.js'

// Stair boxes overlap by 10 cm. Use the same upper faces for drawing and walking.
export function entranceSteps(width, count, offset = 0) {
  return Array.from({ length: count }, (_, i) => ({
    z: offset + 0.25 + i * 0.33,
    width: width + i * 0.12,
    height: 0.148 * (count - i),
    depth: 0.43,
  }))
}

export const front = { x: 7.5, z: -142, angle: -0.044, width: 73 }
const center = cityPoint(front.x, front.z)
export const gallery = frame(center.x, center.z, angle + front.angle)
export const treads = entranceSteps(front.width + 1, 8, 2.12)
const first = treads[0], last = treads.at(-1)
const foot = last.z + last.depth / 2
// These columns extend beyond the doorway onto the top steps. Stone.pillar
// makes the bottom plinth 1.46 times the radius of the shaft.
export const columns = [-1, 1].flatMap((side) => [
  { x: 11.46 * side, z: 2.15, low: 0.9, top: 8.45, radius: 0.38 },
  ...[0, 1, 2].map((i) => ({
    x: (4.78 + 0.365 * i) * side, z: 2.3 + i * 0.11, low: 0.94, top: 8.52, radius: 0.19,
  })),
])

// The mapped building ends behind the portico. Stop cars at the bottom step,
// but allow people to climb the whole flight up to the doors.
export const galleryWalls = [
  ...columns.map(({ x, z, low, top, radius }) => ({
    x, z, y: low, top, w: radius * 1.46, d: radius * 1.46,
  })),
  { x: 0, z: foot / 2, w: last.width / 2, d: foot / 2, y: 0, top: first.height, carsOnly: true },
  { x: 0, z: 0.75, w: front.width / 2, d: 1.25, y: 0, top: 8.5 },
]

export function galleryFloor(x, z) {
  if (Math.abs(x - center.x) > 39 || Math.abs(z - center.z) > 39) return
  const p = gallery.local(x, z)
  for (const tread of treads) {
    if (Math.abs(p.x) <= tread.width / 2 && Math.abs(p.z - tread.z) <= tread.depth / 2) return tread.height
  }
}
