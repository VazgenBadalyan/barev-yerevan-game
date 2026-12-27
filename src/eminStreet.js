import { frame } from './sites.js'
import { elevation } from './elevation.js'

// Rows on mapped parking strips 1571055410, 531775885 and 1393672097.
// End the uphill row where the strip tapers into the road. Bay boundaries
// and parked models are scenery choices, not surveyed vehicle positions.
// A lamp stands in the last bay of the first row and in the fourth of the third.
export const eminRows = [
  {
    site: frame(-6562.3, 1908.83, -0.033),
    width: 6.45,
    count: 6,
    cross: false,
    models: [1, 4, null, 2, 3, null],
  },
  {
    site: frame(-6568.42, 1874.33, 0.514),
    width: 2.87,
    count: 11,
    cross: true,
    models: [null, 1, 5, null, 2, 0, null, 3, 4, null, null],
  },
  {
    site: frame(-6253.55, 1716.67, 1.227),
    width: 6.44,
    count: 8,
    cross: false,
    models: [2, 4, 1, null, 3, 5, null, 1],
  },
]
export const eminCars = []
for (const { site, width, cross, models } of eminRows) {
  for (const [i, model] of models.entries()) {
    if (model == null) continue
    const p = site.world((i + 0.5) * width, 0)
    eminCars.push([p.x, p.z, (cross ? 0 : Math.PI / 2) - site.angle + (i % 3 ? 0 : Math.PI), model])
  }
}
// Leave gaps in the wall for the main path and side drive. The wall on the
// vacant plot follows the northern edge of OSM way 471892220.
const garden = frame(-6494.2, 1916.3, Math.atan2(7.6, 29.5))
const lower = frame(-6217.3, 1823.2, Math.atan2(-36.3, 48.4))
const edges = [
  [garden, 0, 8.49, true],
  [garden, 14.18, 21.83, true],
  [garden, 26.43, 30.4, true],
  [frame(-6494.2, 1916.3, Math.atan2(24.9, -6)), 0, 25.57, false],
  [frame(-6464.7, 1923.9, Math.atan2(27.1, -6)), 0, 27.58, false],
  [lower, 0, 23.6, false],
  [lower, 28.75, 60.5, false],
]
const pieces = []
export const eminWalls = []
for (const [site, a, b, screen] of edges) {
  const count = Math.ceil((b - a) / 2.67),
    span = (b - a) / count
  const height = screen ? 1.45 : site === lower ? 0.91 : 1.73
  const walls = []
  for (let i = 0; i < count; i++) {
    const x = a + (i + 0.5) * span
    const p = site.world(x, 0),
      start = site.world(x - span * 0.5, 0),
      end = site.world(x + span * 0.5, 0)
    const left = elevation(start.x, start.z),
      right = elevation(end.x, end.z)
    const y = elevation(p.x, p.z),
      slope = Math.atan2(right - left, span),
      off = (left + right) * 0.5 - y
    walls.push({ x, z: 0, w: span / 2, d: 0.167, y, top: y + height })
    const add = (u, y, w, h, d, tint, tilt = 0) => {
      const p = site.world(u, 0)
      pieces.push([p.x, y, p.z, w, h, d, -site.angle, tint, tilt])
    }
    const length = Math.hypot(span, right - left) + 0.007,
      cap = screen ? 0.61 : height
    add(x, off + cap / 2 - 0.12, length, cap + 0.24, 0.29, site === lower ? 0xaa9d92 : 0xba967f, slope)
    add(x, off + cap - 0.047, length, 0.113, 0.352, 0x847165, slope)
    if (screen) {
      for (let j = 0; j < 6; j++) add(x, off + 0.686 + j * 0.137, length, 0.11, 0.094, 0x514338, slope)
      for (const edge of i === 0 ? [-1, 1] : [1])
        add(x + (edge * span) / 2, 0.697, 0.36, 1.62, 0.365, 0xcba890)
    }
  }
  eminWalls.push([site, walls])
}
export function eminKerb(lamps, owns) {
  for (const piece of pieces) if (owns(piece[0], piece[2])) lamps.push(piece)
}
export function paveEmin(c, x, z, r) {
  if (x + r < -6590 || x - r > -6150 || z - r > 1960 || z + r < 1690) return
  for (const { site, width, count, cross } of eminRows) {
    c.save()
    c.translate(site.origin.x, site.origin.z)
    c.rotate(site.angle)
    const d = cross ? 5.28 : 2.96
    c.fillStyle = '#73767a'
    c.fillRect(0, -d / 2, width * count, d)
    c.fillStyle = '#d6cbb7'
    for (let i = 0; i <= count; i++) c.fillRect(width * i - 0.06, -d / 2 + 0.04, 0.124, d - 0.08)
    c.fillRect(0, -d / 2 + 0.188, width * count, 0.119)
    c.restore()
  }
  c.save()
  c.translate(garden.origin.x, garden.origin.z)
  c.rotate(garden.angle)
  c.fillStyle = '#638754'
  c.fillRect(0, 0, 30.4, 25.58)
  c.fillStyle = '#ae9d87'
  c.fillRect(8.52, -2, 5.62, 20)
  c.fillRect(21.91, -2, 4.57, 24)
  c.fillRect(0, 13.73, 26, 3.1)
  c.restore()
  c.save()
  c.translate(lower.origin.x, lower.origin.z)
  c.rotate(lower.angle)
  c.beginPath()
  c.moveTo(0, 0)
  c.lineTo(60, 0)
  c.lineTo(47, -16)
  c.lineTo(17, -23)
  c.lineTo(0, -12)
  c.closePath()
  c.fillStyle = '#67874d'
  c.fill()
  c.restore()
}
