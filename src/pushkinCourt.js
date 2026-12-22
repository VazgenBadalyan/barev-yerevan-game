import { frame } from './sites.js'

// Along the south-west wall of 38/1. The paving and cars come from the
// 2021 overhead view, shifted back to leave the mapped drive lane clear.
export const pushkinCourt = frame(-6135.95, 3245.75, Math.atan2(21.1, 23.5))
const point = (u, v) => {
  const { x, z } = pushkinCourt.world(u, v)
  return [x + 6000, z - 3000]
}
const car = (x, z, yaw, model, paint) => [...point(x, z), yaw - pushkinCourt.angle, model, paint]
export const pushkinCars = [
  car(6.7, 9.81, Math.PI - 0.061, 3, 0x33373c),
  car(9.8, 10.13, 0.05, 1, 0xf5efe6),
  car(12.7, 9.92, Math.PI + 0.085, 4, 0xe8e4e2),
  car(18.71, 9.57, -0.053, 2, 0x576167),
  car(26.6, -6.87, Math.PI + 0.012, 1, 0xdbdedf),
  car(26.6, 0.27, 0.027, 0, 0x272830),
]
export const pushkinTrees = [
  [...point(1.1, 12.68), 6.31],
  [...point(5.73, 22.69), 5.76],
  [...point(27.39, -14.23), 7.25],
  [...point(28.77, -21.31), 8.7],
]
export function paintPushkinCourt(c, x, z, r) {
  const q = pushkinCourt
  if (Math.abs(x - q.origin.x) > r + 54 || Math.abs(z - q.origin.z) > r + 54) return
  c.save()
  c.translate(q.origin.x, q.origin.z)
  c.rotate(q.angle)
  c.fillStyle = '#787777'
  c.fillRect(-13.88, 0, 45.01, 16.44)
  c.fillRect(16, -26.9, 15.9, 26.99)
  c.fillStyle = '#8b8178'
  c.fillRect(-1.66, 15.86, 11.47, 11.5)
  c.fillRect(9.14, 20.72, 10.43, 6.83)
  c.fillStyle = '#827669'
  c.fillRect(2.12, 26.71, 2.67, 14.76)
  c.fillStyle = '#686967'
  c.fillRect(5.21, 7.21, 14.96, 5.54)
  c.fillStyle = '#b8b6ac'
  for (let i = 0; i <= 5; i++) c.fillRect(5.21 + 2.98 * i, 7.27, 0.11, 5.39)
  c.fillRect(5.21, 12.6, 14.96, 0.12)
  c.fillStyle = '#706b62'
  c.fillRect(25.04, -10.66, 3.22, 14.66)
  c.fillStyle = '#8a886e'
  c.fillRect(4.78, 21.47, 2.05, 2.35)
  c.fillRect(0.18, 11.77, 2.02, 2.0)
  c.restore()
}
