import { elevation } from './elevation.js'

// Polylines follow the mapped public steps. Split each flight by local
// rise, including the small landings at the changes in direction on Leo.
const paths = [
  [
    [-885.5, 264.6],
    [-892.3, 264.8],
    [-900.23, 264.8],
  ],
  // Keep the lane open where it crosses the stair route.
  [
    [-901.99, 267.47],
    [-901.8, 268.2],
    [-907.3, 270.5],
    [-910.7, 271.3],
  ],
  [
    [-884.4, 289.4],
    [-889.5, 290.3],
    [-900.6, 293.5],
  ],
  [
    [-891.3, 250.6],
    [-905.86, 251.273],
  ],
  [
    [-917.7, 242.8],
    [-940.7, 248.5],
  ],
  [
    [-880.1, 397],
    [-898.9, 393.1],
  ],
  [
    [-907.5, 449.2],
    [-911.1, 444.5],
    [-919.2, 434.9],
    [-927.6, 428.5],
    [-932.9, 426.8],
    [-934.8, 424.9],
    [-934.4, 421.7],
    [-936.4, 419.3],
    [-936, 418.5],
    [-939.6, 415.6],
    [-947, 407.6],
    [-953.2, 400.4],
    [-954.89, 398.02],
  ],
]
function flight([ax, az], [bx, bz], count, half = 0.846) {
  const x = -6000 + ax,
    z = 3000 + az,
    dx = bx - ax,
    dz = bz - az
  const length = Math.hypot(dx, dz),
    nx = dx / length,
    nz = dz / length
  const at = (t) => elevation(x + dx * t, z + dz * t)
  const n = count ?? Math.max(1, Math.round(Math.abs(at(1) - at(0)) / 0.169))
  const run = length / n
  const treads = Array.from({ length: n }, (_, i) => Math.max(at(i / n), at((i + 1) / n)) + 0.056)
  return { x, z, nx, nz, length, half, run, treads }
}
export const flights = paths.flatMap((path) => path.slice(1).map((b, i) => flight(path[i], b)))
// Footway off Paronyan. The terrain grid has just under a metre of
// rise, so use shallow treads instead of lifting the road at the top.
export const simeonStair = flight([-1335.3, 316.4], [-1328.9, 317.3], 10, 1.16)
export function onSimeonStair(x, z) {
  if (x < -7336 || x > -7328 || z < 3315 || z > 3319) return -1
  const a = simeonStair
  const dx = x - a.x,
    dz = z - a.z
  const u = dx * a.nx + dz * a.nz
  return u >= 0 && u < a.length && Math.abs(dx * a.nz - dz * a.nx) <= a.half ? Math.floor(u / a.run) : -1
}
export function kondTread(x, z) {
  if (x < -7328) return simeonStair.treads[onSimeonStair(x, z)] ?? -Infinity
  if (x < -6960 || x > -6878 || z < 3240 || z > 3452) return -Infinity
  let y = -Infinity
  for (const a of flights) {
    const dx = x - a.x,
      dz = z - a.z,
      u = dx * a.nx + dz * a.nz
    if (u < 0 || u >= a.length || Math.abs(dx * a.nz - dz * a.nx) > a.half) continue
    y = Math.max(y, a.treads[Math.min(a.treads.length - 1, Math.floor(u / a.run))])
  }
  return y
}
