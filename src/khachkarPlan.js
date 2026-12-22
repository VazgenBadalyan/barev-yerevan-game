import { frame } from './sites.js'
// Local to the Vernissage axis. The two pools use the polygon centres on
// the Kentron map. The individual carvings and their spacing are interpretations.
export const marketAxis = frame(-6000 + 149.13, 3000 + 892.31, -0.826)
export const basins = [
  [-0.24, -65.75],
  [-1.72, -122.69],
]
export const stones = []
for (const side of [-1, 1])
  for (let j = 0; j < (side === 1 ? 7 : 6); j++) {
    const z = -85.3 - j * (side === 1 ? 3.67 : 4.43)
    stones.push({
      x: -1.58 + side * 4.85,
      z,
      side,
      h: 2.28 + 0.21 * Math.cos(j * 3.8 + side),
      style: (j + (side > 0 ? 1 : 0)) % 3,
    })
  }
export function inStonePark(x, z) {
  if (x < -5990 || x > -5830 || z < 3760 || z > 3920) return false
  const p = marketAxis.local(x, z)
  return p.z < -23 && p.z > -143 && Math.abs(p.x + 1) < 18
}
export const parkTrees = []
for (let i = 0; i < 12; i++) {
  for (let s of [-1, 1]) {
    const z = -30 - i * 9.3
    if (s === -1 && z < -50 && z > -82) continue
    parkTrees.push([s * (15.5 + Math.sin(i * 3.95 + s)), z, 10.3 + 2.2 * Math.cos(i * 2 + s), 1])
    if (i >= 6 && i <= 8) parkTrees.push([s * 9.5 - 1.65, z, 10.8 + Math.cos(i + s), 1])
  }
}
export const parkBenches = [
  [-11.7, -87],
  [-11.7, -96],
  [-11.7, -105],
  [9, -87],
  [9, -96],
  [9, -105],
  [-10, -44],
  [10, -44],
]
export function parkPaving(c) {
  c.fillStyle = '#c5b6ab'
  c.fillRect(-14.5, -136, 26.8, 83)
  c.fillRect(-11.5, -55, 23, 32)
  for (const [x, z] of basins) {
    c.save()
    c.translate(x, z)
    c.rotate(Math.PI / 4)
    for (const [size, color] of [
      [6.17, '#957264'],
      [5.85, '#d3c5b2'],
      [4.98, '#99877c'],
      [4.61, '#c4aea0'],
    ]) {
      c.fillStyle = color
      c.fillRect(-size, -size, 2 * size, 2 * size)
    }
    c.restore()
  }
  for (const x of [-11.7, 2.39]) {
    c.fillStyle = '#dfcbb4'
    c.fillRect(x - 0.35, -108.76, 7.15, 25.27)
    c.fillStyle = '#709047'
    c.fillRect(x, -108.4, 6.45, 24.55)
  }
  for (const x of [-4.22, 0.94]) {
    c.fillStyle = '#916d61'
    c.fillRect(x, -114, 0.265, 40)
  }
  for (const s of [-1, 1]) {
    c.fillStyle = '#729449'
    c.fillRect(s * 5.52 - 1.94, -51, 3.88, 17)
  }
}
