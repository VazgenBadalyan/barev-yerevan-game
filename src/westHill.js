import { mother, square } from './sighthillsMotherSquare.js'
import { graves } from './sighthillsMemorialPlan.js'
import { valley, nearBridge, kievyan, bridgeWalls, onKievyan } from './kievyanPlan.js'
import { frame } from './sites.js'
export const at = (x, z) => ({ x: x - 6000, z: z + 3000 })
const site = (x, z, angle = 0) => frame(x - 6000, z + 3000, angle)
export const hamalir = site(-2694.1, -355.2, 2.0128)
export const memory = site(-2080.71, -84)
export const museum = site(-2261, -55, 0.04)
export const dalma = site(-2273.35, 558.9, -2.565)
export const bowl = site(-1732, 512, 1.16)
export const spire = at(-2128.61, -70.09)
export const summitY = 29.6
const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t))
export const nearHill = (x, z, r = 0) => Math.abs(x + 8774) < 367 + r && Math.abs(z - 2622) < 340 + r
// Stair flights run up both edges of the cascade. Their lengths come from
// the mapped runs. The middle of each bank is a level rest.
export const flights = []
let top = 0
for (const [a, b, count] of [
  [126, 140.8, 17],
  [142.8, 159.7, 19],
  [161.7, 177.65, 18],
  [180, 198.3, 20],
  [200.3, 216.3, 18],
  [218.3, 232.2, 16],
  [234.5, 247.8, 15],
  [249.8, 263.3, 15],
  [265.3, 279.3, 15],
]) {
  const rise = 0.112,
    tread = (b - a) / count
  flights.push({ a, b, count, top, rise, tread })
  top -= rise * count
}
export const footY = top
export function profile(d, step = true) {
  for (const { a, b, count, top, rise, tread } of flights) {
    if (d < a) return top
    if (d < b) {
      const i = Math.min(count, (d - a) / tread)
      return top - rise * (step ? Math.floor(i) : i)
    }
  }
  return footY
}
function grade(x, z, base) {
  const p = hamalir.local(x, z)
  const radius = Math.hypot(p.x, p.z)
  // Keep the service road level round the drum and blend the existing hill
  // back in across the park. The twin flights share one continuous subgrade.
  let h = base + (summitY - base) * smooth((298 - radius) / 169)
  if (p.z > 124) {
    const weight = smooth((77 - Math.abs(p.x)) / 55) * smooth((332 - p.z) / 41)
    h += weight * (summitY + profile(p.z, false) - h)
  }
  return nearBridge(x, z) ? valley(x, z, h) : h
}
export function complexGrade(x, z, base, wheel) {
  if (!nearHill(x, z) && !nearBridge(x, z)) return base
  const y = grade(x, z, base)
  if (wheel) {
    const dx = wheel.gradeX * 0.1,
      dz = wheel.grade * 0.1
    wheel.gradeX = (grade(x - 0.1, z, base + dx) - grade(x + 0.1, z, base - dx)) * 5
    wheel.grade = (grade(x, z - 0.1, base + dz) - grade(x, z + 0.1, base - dz)) * 5
  }
  return y
}
export function westernFloor(x, z) {
  if (nearHill(x, z)) {
    const p = hamalir.local(x, z)
    if (p.z >= 125.8 && p.z < 279.5 && Math.abs(p.x) < 20.04) return summitY + profile(p.z) + 0.026
  }
  const r = Math.hypot(x - memory.origin.x, z - memory.origin.z)
  if (r < 14.7) return -0.167 * Math.min(9, Math.ceil((14.7 - r) / 0.457))
  return null
}
export const volume = (x, z, w, d, top, angle = 0) => ({ x, z, w: w / 2, d: d / 2, angle, top, y: 0 })
export const memoryWalls = [
  volume(0, 0, 4.27, 4.27, 1),
  volume(-47.9, 13.91, 4.21, 3.39, 44),
  volume(-81.71, -17.83, 100, 1.83, 3.36, 0.051),
  // Nobody walks over the five graves in front of the wall.
  ...graves.map(([x, z]) => volume(x, z, 3.5, 1.6, 1, 0.051)),
]
// Orient one gap west, towards the central path and the museum.
for (let i = 0; i < 12; i++) {
  const a = ((i + 0.5) * Math.PI) / 6
  for (const [r, w, d] of [
    [10.1, 3.5, 2.7],
    [12.76, 3.8, 2.65],
    [15.1, 4.52, 2.07],
  ]) {
    memoryWalls.push(volume(Math.cos(a) * r, Math.sin(a) * r, d, w, 8.03, a))
  }
}
export const stairWalls = [volume(0, 202.62, 19.27, 152.8, summitY + 2)]
for (const x of [-19.76, 19.76]) stairWalls.push(volume(x, 202.6, 0.33, 153, summitY + 1.04))
// A semicircle around each end of the pitch joined by two straight stands.
// The entrance on the west side runs underneath the seats.
export const slices = [],
  bowlWalls = []
function section(point, angle, span, upper, gate = false) {
  // The gallery projects over the west concourse. The lower tiers end
  // ten metres earlier. Their east edge borders a mapped service lane.
  const outer = upper ? 90 : 80
  const [x, z] = point((48 + outer) / 2)
  slices.push({ point, angle, span, upper, gate })
  const wall = volume(x, z, span * 1.031, outer - 48, upper ? 32 : 17, angle)
  if (gate) {
    wall.y = 4.6
    wall.deck = true
    wall.top = 8.2
  }
  bowlWalls.push(wall)
}
for (const side of [-1, 1]) {
  for (let i = -5; i <= 5; i++) {
    section((r) => [i * 8.6, side * r], side === 1 ? 0 : Math.PI, 8.6, side === 1, i === 0 && side === 1)
  }
  for (let j = 0; j < 28; j++) {
    const a = ((j + 0.5) * Math.PI) / 28
    section((r) => [side * (47.3 + Math.sin(a) * r), Math.cos(a) * r], -a * side, 8.22, false)
  }
}
export const siteWalls = [
  [kievyan, bridgeWalls],
  [hamalir, stairWalls],
  [memory, memoryWalls],
  [bowl, bowlWalls],
]

export function westOpen(x, z) {
  if (onKievyan(x - 6000, z + 3000, 4)) return true
  if (Math.abs(x + 2774) < 121 && Math.abs(z + 731) < 135) {
    const v = kievyan.local(x - 6000, z + 3000)
    if (Math.abs(v.x) < 13 && Math.abs(v.z) < 64) return true
    if (v.z < -12 && v.z > -113 && Math.abs(v.x + 0.2 * v.z) < 6.5) return true
  }
  if (x < -3150 || x > -1520 || z < -669 || z > 850) return false
  const a = at(x, z)
  const h = hamalir.local(a.x, a.z)
  if (Math.hypot(h.x, h.z) < 128 || (Math.abs(h.x) < 26 && h.z > 104 && h.z < 298)) return true
  // The striped walk behind the hall.
  if (Math.abs(h.x) < 21.6 && h.z > -198 && h.z < -110) return true
  const d = dalma.local(a.x, a.z)
  if (Math.abs(d.x) < 114 && d.z > -121 && d.z < 74) return true
  if (x > -2350 && x < -2036 && z > -117 && z < -6) return true
  const p = bowl.local(a.x, a.z)
  return (
    Math.hypot(Math.max(0, Math.abs(p.x) - 47.3), p.z) < 99 || (Math.abs(p.x) < 14 && p.z > 70 && p.z < 131)
  )
}

export const slopePaths = [
  [[-17, 128], [-25.5, 118], [-29.2, 95.8], [-35.1, 85], [-46.2, 70.3]],
  [[-2.3, 115.5], [-3.1, 100.2], [-3.2, 97.4], [-5, 61.6], [12.6, 62.2], [13.6, 97.3], [13.8, 102.1], [-2.3, 115.5]],
  [[-3.3, 93.8], [13.5, 93.3]],
  [[1.1, 52.3], [1.2, 61.8]],
]

export function westPaving(c, x, z, margin) {
  function paint(site, reach, fn) {
    if (Math.hypot(site.origin.x - x, site.origin.z - z) > margin + reach) return
    c.save()
    c.translate(site.origin.x, site.origin.z)
    c.rotate(site.angle)
    fn()
    c.restore()
  }
  paint(hamalir, 310, () => {
    c.beginPath()
    c.arc(0, 0, 115.9, 0, 2 * Math.PI)
    c.fillStyle = '#96928a'
    c.fill()
    c.fillStyle = '#5a9c84'
    for (let s of [-1, 1]) {
      c.beginPath()
      c.moveTo(75 * s, -54)
      c.lineTo(75 * s, 54)
      c.quadraticCurveTo(s * 144, 0, 75 * s, -54)
      c.fill()
    }
    c.fillStyle = '#96928a'
    c.fillRect(-20.8, 101, 41.6, 192)
    c.fillStyle = '#7d7a74'
    for (let i = 0; i < 8; i++) c.fillRect(-37, 80 + i * 4.89, 74, 0.175)
    // Behind the hall wavy pavers lie in rose and grey stripes down to the park.
    c.fillStyle = '#96928a'
    c.fillRect(-21.4, -197, 41.6, 76)
    c.fillStyle = '#9b8b84'
    for (let i = 0; i < 7; i++) c.fillRect(-19.6 + i * 5.9, -195, 2.9, 72)
    c.fillStyle = '#7d7a74'
    for (const [u, v, w, d] of [[-12.6, -174, 25, 0.5], [-12.6, -146, 25, 0.5], [-12.6, -174, 0.5, 28], [11.9, -174, 0.5, 28]]) c.fillRect(u, v, w, d)
  })
  // The slabs themselves are a mesh, see sighthillsMemorialPlan.js. The ground
  // below only has to know where no grass grows. The lawns are watered.
  const area = (tint, pts) => {
    c.fillStyle = tint
    c.beginPath()
    for (const [u, v] of pts) c.lineTo(u, v)
    c.fill()
  }
  paint(memory, 190, () => {
    area('#5a9c84', [[-176, -1.5], [-175.6, -6.4], [-61.5, -1.5], [-62.3, 22.6], [-14.4, 24], [-14.3, 30.9], [-135.8, 25.2], [-135.6, 18.8], [-163.7, 17.8], [-163.5, 13.7], [-170.6, 13.4], [-170.3, 5.8]])
    area('#5a9c84', [[-174.8, -14.8], [-61.3, -9.5], [-60.6, -30.1], [5.8, -28], [33.6, -32.4], [32.8, -7.7], [36.3, 3.5], [35.6, 32], [8, 31], [8, 26], [26, 26], [26, -27], [-3.9, -28.3], [-3.6, -34.8], [-173.5, -42.4]])
    area('#96928a', [[-61.5, 22.9], [24.8, 25.6], [26.4, -27.2], [-59.8, -29.9]])
    area('#96928a', [[-61.7, -1.7], [-60.7, -9.4], [-174.8, -14.6], [-175.6, -6.6]])
    area('#96928a', [[-3.8, -28], [5.7, -27.7], [5.5, -35.3], [-3.7, -35.3]])
    area('#96928a', [[-14.1, 24], [8.2, 24.7], [8, 32.2], [-14.1, 31.4]])
    area('#5a9c84', [[-53.9, 8.9], [-42.5, 9.3], [-42.9, 20.7], [-54.3, 20.3]])
  })
  // Mother Armenia stands on a level square. The slope below it is a lawn.
  paint(mother, 130, () => {
    area('#96928a', [[-48, -8], [-47.5, 30], [-26, 55], [-14, 50.5], [18, 49.5], [38, 52], [53.5, 32], [53.5, -7], [37, -7], [28, -27], [-27, -27], [-36, -9]])
    for (const bed of [
      [[-27, 56], [-14, 50.5], [18, 49.5], [30, 57], [24, 78], [30, 104], [-34, 104], [-30, 78]],
      [[-13, 34.4], [-6.6, 34.4], [-6.6, 46.8], [-12, 47.6]],
      [[7, 34], [18.6, 33.4], [30, 44.5], [22.6, 46.4], [7, 46.8]],
      // Beds of the map between the paths.
      [[41.6, 41.7], [52.6, 30.3], [52.4, 6.9], [38.4, 7.1], [38.3, 29.1], [33.7, 33.9]],
      [[37.5, 45.7], [39.5, 43.5], [31.6, 35.9], [29.5, 38]],
      [[-26.8, 50.9], [-19.7, 43.2], [-22.2, 41], [-29.2, 48.7]],
      [[-31.6, 46.5], [-24.6, 38.8], [-27.1, 36.7], [-33.9, 44.3]],
      [[-47.2, 31.7], [-36.4, 42], [-29.5, 34.5], [-34.6, 30.1], [-36.1, 8.4], [-47.5, 9.9]],
    ]) area('#5a9c84', bed)
    // The footpaths of the map run over the lawn of the slope.
    c.strokeStyle = '#96928a'
    c.lineWidth = 2.2
    c.lineJoin = 'round'
    for (const way of slopePaths) {
      c.beginPath()
      for (const [u, v] of way) c.lineTo(u, v)
      c.stroke()
    }
    area('#96928a', square.outline)
    area('#96928a', [[-6.2, 37], [6.4, 37], [6.4, 45.4], [2.6, 45.4], [2.8, 54], [-2.4, 54], [-2.2, 45.4], [-6.2, 45.4]])
  })
  paint(dalma, 154, () => {
    c.fillStyle = '#777470'
    c.fillRect(-107, -1, 214, 57)
    c.fillStyle = '#bfb8ad'
    c.fillRect(-103, -2, 206, 9)
    c.fillRect(-8, 6, 19, 48)
    for (let x = -99; x <= 99; x += 2.75)
      if (Math.abs(x) > 11) {
        c.fillStyle = '#ebe2cc'
        for (let d of [11.5, 28.5, 46.5]) c.fillRect(x, d, 0.115, 4.95)
      }
  })
  paint(bowl, 170, () => {
    c.lineWidth = 190
    c.strokeStyle = '#8a857c'
    c.beginPath()
    c.moveTo(-47, 0)
    c.lineTo(47, 0)
    c.stroke()
    c.fillStyle = '#96928a'
    c.fillRect(-11, 90, 22, 40)
  })
}
