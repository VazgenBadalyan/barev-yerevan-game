import { angle, cityPoint } from './republicPlan.js'
import { frame } from './sites.js'
import { museum } from './sightcentreMuseum.js'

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
// The piers between the arches of sightcentreMuseum.js, from the front of the wall
// back to the innermost order. One walks between them, not through them.
const openings = [...museum.arches].sort((p, q) => p.x - q.x)
const ends = [-museum.half, ...openings.flatMap(({ x, r }) => [x - r, x + r]), museum.half]
export const piers = openings.concat(null).map((_, i) => {
  const [l, r] = [ends[2 * i], ends[2 * i + 1]]
  const middle = Math.max(Math.abs(l), Math.abs(r)) < museum.middle + 4 && Math.min(Math.abs(l), Math.abs(r)) < museum.middle
  // Nobody is pushed off the top step by the wall behind it.
  const face = (middle ? museum.front : museum.wing) - 0.1, back = middle ? 0.45 : 0.12
  return { x: (l + r) / 2, z: (face + back) / 2, w: (r - l) / 2, d: (face - back) / 2, y: 0, top: museum.cornice }
})

// Cars stop at the bottom step. People climb the whole flight and go on into the
// walk behind the arches, where the mapped building ends.
export const galleryWalls = [
  ...piers,
  { x: 0, z: foot / 2, w: last.width / 2, d: foot / 2, y: 0, top: first.height, carsOnly: true },
]

export function galleryFloor(x, z) {
  if (Math.abs(x - center.x) > 39 || Math.abs(z - center.z) > 39) return
  const p = gallery.local(x, z)
  for (const tread of treads) {
    if (Math.abs(p.x) <= tread.width / 2 && Math.abs(p.z - tread.z) <= tread.depth / 2) return tread.height
  }
}
