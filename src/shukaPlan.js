import { frame } from './sites.js'

export const shuka = frame(-6909, 3733, -0.819)
export const porchDepth = 3.65
export const spanRadius = 15.44
export const spring = 0.64
export const screenZ = 0.64
export const halfWidth = 21.81
export const stonePiers = [-1, 1].map((side) => ({
  x: (side * (halfWidth + spanRadius)) / 2,
  w: (halfWidth - spanRadius) / 2,
  z: porchDepth * 0.5,
  d: porchDepth * 0.5,
  y: 0,
  top: 21.44,
}))
export const galleries = [-1, 1].map((s) => ({
  x: s === 1 ? 26.92 : -29.06,
  w: s === 1 ? 5.133 : 7.278,
  z: 0.95,
  d: 3.187,
  y: 4.82,
  ceiling: 4.82,
  top: 14.373,
}))
export const columns = galleries.map((q) => ({
  x: q.x < 0 ? -34.39 : q.x + Math.sign(q.x) * (q.w - 0.388),
  z: q.z + 1.38,
  w: 0.39,
  d: q.d - 1.38,
  y: 0,
  top: q.ceiling,
}))
export const shukaWalls = [
  ...columns,
  ...galleries,
  ...stonePiers,
  { x: 0, z: screenZ * 0.5, w: spanRadius, d: screenZ * 0.5, y: 0, top: 4.2 },
]
export function curve(t, r, z) {
  return [r * Math.cos(t), spring + r * Math.sin(t), z]
}
