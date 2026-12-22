import { frame } from './sites.js'
import { elevation } from './elevation.js'

// Origin on the surveyed 56 m balcony face. The road centre is 3.85 m
// out. Leave the entrance at 26/4 and the path into the next court open.
export const sarmenSite = frame(-6657.05, 2100.85, Math.atan2(2.5, 56.1))
const spans = [
  [-28, -24.6],
  [-16.7, -6.7],
  [-1.3, 26.5],
]
const offset = 9.64
export const courtScreens = spans.map(([a, b]) => {
  const p = sarmenSite.world((a + b) / 2, offset)
  const y = elevation(p.x, p.z)
  return { x: (a + b) / 2, z: offset, w: (b - a) / 2, d: 0.163, y, top: y + 2.14 }
})
const standards = [-12.44, 13.2]
export const towerLamps = [
  [-232.2, -1220],
  [-246.4, -1264],
  [-256.3, -1291],
  [-221.4, -1184],
]
// Both this low wall and the kerb follow the hill. The road paint and cap
// stones use short segments to avoid the straight chord cutting the surface.
export function sarmenKerb(lamps, poles, owns) {
  const angle = -sarmenSite.angle
  const height = (u, v) => {
    const p = sarmenSite.world(u, v)
    return elevation(p.x, p.z)
  }
  function bar(u, v, y, w, h, d, color, bend = 0) {
    const p = sarmenSite.world(u, v)
    if (owns(p.x, p.z)) lamps.push([p.x, y, p.z, w, h, d, angle, color, bend])
  }
  function line(a, b, v, y, h, d, color) {
    const n = Math.ceil((b - a) / 1.94),
      dx = (b - a) / n
    for (let i = 0; i < n; i++) {
      const u = a + i * dx,
        dy = height(u + dx, v) - height(u, v)
      const lift = (height(u + dx, v) + height(u, v)) * 0.5 - height(u + dx * 0.5, v)
      bar(u + dx * 0.5, v, y + lift, Math.hypot(dx, dy) + 0.013, h, d, color, Math.atan2(dy, dx))
    }
  }
  if (owns(-6657, 2101) || owns(-6688, 2100) || owns(-6626, 2113) || owns(-6688, 2113)) {
    for (const [a, b] of spans) {
      line(a, b, offset, 0.895, 2.25, 0.286, 0xe1cfb9)
      line(a, b, offset, 0.193, 0.51, 0.31, 0x796d65)
      line(a, b, offset, 2.068, 0.16, 0.362, 0x99806c)
      for (const u of [a, b]) bar(u, offset, 1.02, 0.38, 2.23, 0.367, 0xb69a82)
    }
    for (const v of [0.398, 7.335]) line(-28, 28, v, 0.045, 0.114, 0.236, 0x9e9286)
    for (const v of [0.773, 6.925]) line(-27, 27, v, 0.064, 0.028, 0.103, 0xf3b34d)
    for (const u of standards) {
      const p = sarmenSite.world(u, 7.99)
      if (owns(p.x, p.z)) poles.push(sarmenSite.world(u, 6.31))
      bar(u, 7.99, 3.23, 0.111, 6.46, 0.111, 0x667076)
      bar(u, 7.99, 0.35, 0.2, 0.7, 0.2, 0x514c44)
      bar(u, 7.21, 6.435, 0.098, 0.093, 1.69, 0x667076)
      bar(u, 6.31, 6.428, 0.343, 0.157, 0.74, 0x484e53)
      bar(u, 6.31, 6.338, 0.325, 0.063, 0.63, 0xffefce)
    }
  }
  for (const [x, z] of towerLamps) {
    const X = x - 6000,
      Z = z + 3000
    if (!owns(X, Z)) continue
    poles.push({ x: X, z: Z })
    lamps.push(
      [X, 3.51, Z, 0.142, 7.02, 0.142, 0, 0x424342],
      [X, 0.487, Z, 0.316, 0.974, 0.316, 0, 0x33373b],
      [X, 7.04, Z, 1.063, 0.14, 0.42, -0.333, 0x3b4145],
      [X, 6.95, Z, 0.966, 0.07, 0.38, -0.333, 0xffefcf],
    )
  }
}
