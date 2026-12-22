import plots from './firstLanePlots.json' with { type: 'json' }
import { frame } from './sites.js'
import { elevation } from './elevation.js'

export const { trees: laneTrees, walks: laneWalks, cars: laneCars } = plots
const colors = { green: 0x325550, clay: 0x805133, blue: 0x414e5b, red: 0x7c3933 }
export const laneGates = plots.walls.map(([x, z, u, v, kind], i) => {
  const site = frame((x + u) / 2 - 6000, (z + v) / 2 + 3000, Math.atan2(v - z, u - x))
  const span = Math.hypot(u - x, v - z)
  const w = span * 0.5
  const grade = (a) => {
    const p = site.world(a, 0)
    return elevation(p.x, p.z)
  }
  const gate = colors[kind],
    parking = kind === 'parking'
  const height = i === 14 ? 0.716 : gate ? [1.71, 2.12, 1.87, 1.56][i % 4] : parking ? 0.76 : 1.12
  let start = 0,
    gap = 0
  if (parking) {
    // Leave an opening centred on the parked vehicle, including steering clearance.
    const cars = laneCars.map(([X, Z]) => site.local(X - 6000, Z + 3000))
    const car = cars.sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z))[0]
    gap = Math.min(3.67, w - 0.71)
    start = Math.min(w - gap - 0.51, Math.max(-w + gap + 0.51, car.x))
  } else if (gate) {
    gap = 1.6 + 0.131 * (i % 4)
    start = ((i % 3) - 1) * (w - gap) * 0.61
  }
  const runs = gap
    ? [
        [-w, start - gap],
        [start + gap, w],
      ]
    : [[-w, w]]
  const posts = []
  const masonry = []
  for (const [a, b] of runs) {
    const n = Math.ceil((b - a) / 3.46)
    for (let j = 0; j <= n; j++) {
      const x = a + ((b - a) * j) / n
      posts.push(x)
      if (j < n) masonry.push([x + (b - a) / (2 * n), (b - a) / n])
    }
  }
  const collider = (x, width, h) => ({ x, z: 0, w: width * 0.5, d: 0.236, y: 0, top: grade(x) + h })
  const walls = masonry.map(([x, width]) => collider(x, width + 0.11, height + (gate ? 0.16 : 0.71)))
  if (gate) walls.push(collider(start, gap * 2, 2.42))
  return { site, w, grade, i, kind, gate, start, gap, height, posts, masonry, walls }
})
export function lanePaving(c) {
  for (const { site, w, i } of laneGates) {
    c.save()
    c.translate(site.origin.x + 6000, site.origin.z - 3000)
    c.rotate(site.angle)
    c.fillStyle = i % 2 ? '#897f70' : '#94887b'
    c.fillRect(-w, -4.8, 2 * w, 5.2)
    c.restore()
  }
  for (const [x, z] of laneTrees) {
    c.fillStyle = '#79834a'
    c.beginPath()
    c.arc(x, z, 1.64, 0, Math.PI * 2)
    c.fill()
  }
}
