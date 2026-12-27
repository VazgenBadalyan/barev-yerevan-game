import { size } from './streets.js'

// The last word on every tree in the streets, whoever planted it: the map, the
// rows along the avenues or a hand-made garden.
const kerb = 0.6
// Between two directions of traffic a tree needs a real green strip.
const strip = 3.4
const wall = 0.55, stripes = 1.9

function roadsAround(streets, x, z) {
  const near = []
  for (const e of streets.near(x, z)) {
    const u = x - e.a.x, v = z - e.a.z, t = Math.max(0, Math.min(e.length, u * e.nx + v * e.nz))
    const dx = u - t * e.nx, dz = v - t * e.nz, d = Math.hypot(dx, dz), gap = d - e.street.w / 2
    if (gap < 8) near.push({ gap, dx: dx / (d || 1), dz: dz / (d || 1), e })
  }
  return near
}
// Width of the ground between two roads that pass on either side, or Infinity.
export function betweenRoads(streets, x, z) {
  const near = roadsAround(streets, x, z).filter((q) => q.e.street.w >= 5)
  let least = Infinity
  for (const a of near) for (const b of near)
    if (a.dx * b.dx + a.dz * b.dz < -0.8 && Math.abs(a.e.nx * b.e.nx + a.e.nz * b.e.nz) > 0.9) least = Math.min(least, a.gap + b.gap)
  return least
}
export function roomForTree(streets, x, z) {
  const near = roadsAround(streets, x, z)
  if (near.some((q) => q.gap < kerb)) return 'road'
  if (betweenRoads(streets, x, z) < strip) return 'strip'
  // Its own trunk may already be solid. That is no wall.
  if (streets.solid(x, z, 0, false, true) || streets.contact(x, z, wall, 0, false, true)) return 'wall'
  const i = Math.floor(x / size), j = Math.floor(z / size)
  for (let u = i - 1; u <= i + 1; u++) for (let v = j - 1; v <= j + 1; v++) for (const c of streets.fixtures(u, v)) {
    if (c.kind !== 'crossing') continue
    const dx = x - c.x, dz = z - c.z, cos = Math.cos(c.angle), sin = Math.sin(c.angle)
    if (Math.abs(dx * cos + dz * sin) < stripes && Math.abs(dz * cos - dx * sin) < c.value * 0.05 + 2.2) return 'stripes'
  }
  return ''
}
