import { frame } from './sites.js'
export const blueSite = frame(-6803.5, 3785.4, Math.PI)
export const treesInCourt = [
  [-10.8, 9.68, 6.4, 2],
  [11.13, 10.45, 7.4, 1],
  [-15.4, 20.92, 9.82, 1],
  [13.5, 26.7, 8.92, 2],
  [-9.201, 34.9, 6.52, 1],
  [10.531, 37.18, 7.66, 1],
  [-13.91, 52.1, 9.521, 1],
  [15.6, 57.7, 8.39, 2],
]
export const pool = { x: 0, z: 36.52, w: 3.4, d: 6.421, y: 0, top: 0.476 }
export const benches = []
for (const s of [-1, 1])
  for (const z of [18.3, 40.83, 54.5]) benches.push({ x: s * (z > 50 ? 9.28 : 7.12), z, w: 1.144, d: 0.322, y: 0, top: 0.89 })
export const blueWalls = [
  pool,
  ...benches,
  ...treesInCourt.map(([x, z]) => ({ x, z, w: 0.168, d: 0.168, y: 0, top: 3.61 })),
]
export function pointed(t, r, spring, rise) {
  return [t * r, spring + rise * (1 - 0.61 * Math.abs(t) - 0.39 * t * t)]
}
