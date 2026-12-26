// The ground of the squares in the south of the centre: the station with David
// of Sassoun and the bus station Kilikia. Painted into the picture of a tile
// after the lawns and car parks of the map, before its lanes and footpaths.
import { keys } from './groundCover.js'
import { terminal } from './kilikiaPlan.js'
import { centralPool } from './stationPlan.js'
import { hall as summer } from './summerPlan.js'

const TAU = 2 * Math.PI,
  // Tuff, basalt and a lighter basalt for lines between them.
  // The bands of tuff are redder here than the pavements of the city.
  pink = '#ae8f84',
  dark = '#8b8781',
  pale = '#aaa59d'
// Squares where nobody keeps sand, garages or washing: [x, z, radius].
export const calm = [
  [centralPool.x + 14, centralPool.z, 50],
  [centralPool.x - 72, centralPool.z, 14],
  [-5894, 4440.6, 62],
  [-5806, 4440, 40],
  [terminal.origin.x, terminal.origin.z, 62],
  [terminal.origin.x + 40, terminal.origin.z + 30, 24],
  // The forecourt of the open-air cinema.
  [summer.origin.x, summer.origin.z, 46],
  // Before the steps of the sports hall.
  [-8786, 2614, 42],
  // Courts and gardens of the streets rebuilt from photos need no entry here: their
  // "clear" strips do the same, see survey() in yardPlan.js.
]

// The lawns of the station square: elms and maples at the two sides, spruces
// near the basin. The view from the avenue to David and the station stays open.
const stood = (list) => list.map(([u, v, ...rest]) => [centralPool.x + u, centralPool.z + v, ...rest])
// The square is closed for ordinary street trees, its own ones may stand there.
export const atStation = (x, z) => Math.hypot(x - centralPool.x, z - centralPool.z) < 110
export const squareTrees = stood([
  [41.4, -21.6, 7.6, 1], [38.3, 26.3, 7.9, 1],
  [30.6, -22.3, 7.2, 6], [35.9, -21.9, 6.6, 4], [20.2, -22.4, 7.4, 6], [13.1, -22.6, 6.9, 4], [6, -22.4, 5.9, 3], [20.1, -13.8, 6.2, 3],
  [26.8, 25.6, 7.3, 6], [32.3, 26, 6.8, 4], [16.7, 25.4, 7.1, 6], [9.6, 25.1, 6.6, 4], [2.7, 24.6, 6.1, 3], [17.4, 17.2, 5.7, 3],
])
// Clipped hedges beside the walk to the avenue, roses along the ring.
export const southLow = stood([
  ...Array.from({ length: 7 }, (_, k) => [29 + 2 * k, -6.2 + 0.05 * k, 0.8, 15, 0]),
  ...Array.from({ length: 7 }, (_, k) => [26.4 + 2 * k, 9.6 + 0.05 * k, 0.8, 15, 0]),
  [18.4, -6.2, 0.8, 15, 0], [20.4, -6.2, 0.8, 15, 0], [16.6, 9.2, 0.8, 15, 0], [18.6, 9.2, 0.8, 15, 0],
  ...[[8, -18.4], [11.6, -15.2], [14.4, -11.6], [16.2, -8.2], [13.6, 13.6], [10.6, 16.2], [6.6, 17.5], [3, 18.4]].map(([u, v], k) => [u, v, 0.9, 14, k * 1.7]),
])

const shape = (c, pts) => {
  c.beginPath()
  for (const [x, z] of pts) c.lineTo(x, z)
  c.closePath()
}

// David stands in a round basin in the middle of the square. Rings of tuff and
// basalt lie round it, five lawns and a car park between it and the station.
function station(c, items) {
  c.save()
  c.translate(centralPool.x, centralPool.z)
  c.fillStyle = keys.basalt
  c.fillRect(-76, -64, 14.6, 125)
  shape(c, [[-15.5, -19], [47, -22.5], [47, 36], [-17, 36], [-17.5, 21], [-16.5, 8]])
  c.fill()
  c.fillStyle = pink
  for (let k = -11; k <= 11; k++) c.fillRect(-76, 5.47 * k - 0.45, 14.6, 0.9)
  c.fillRect(-62.2, -64, 0.8, 125)
  c.restore()
  // The lawns again, the paving went over them.
  c.fillStyle = keys.lawn
  for (const f of items) {
    if (f.type !== 'park' || f.w === 2 || !f.pts.some((p) => Math.hypot(p.x - centralPool.x - 14, p.z - centralPool.z) < 40)) continue
    c.beginPath()
    for (const p of f.pts) c.lineTo(p.x, p.z)
    c.closePath()
    c.fill()
  }
}
// The rings lie over the footpaths of the map, so they come later.
export function stationRings(c) {
  c.save()
  c.translate(centralPool.x, centralPool.z)
  c.fillStyle = keys.basalt
  c.fillRect(13, -4.2, 34, 8.4)
  c.fillStyle = pink
  for (let u = 24; u < 46; u += 5.5) c.fillRect(u, -4.2, 0.9, 8.4)
  for (const [r, tone] of [[21.4, dark], [20.9, keys.basalt], [18.1, pink], [16.9, pale], [16.5, keys.basalt], [14.4, pink], [13.8, dark]]) {
    c.beginPath()
    c.arc(0, 0, r, 0, TAU)
    c.fillStyle = tone
    c.fill()
  }
  c.fillStyle = pale
  for (let j = 0; j < 24; j++) {
    c.fillRect(14.4, -0.22, 6.5, 0.44)
    c.rotate(TAU / 24)
  }
  c.restore()
}

// Coaches need room. The whole yard inside the lane that runs round the
// station is old asphalt, with bays painted in front of the two arches.
function kilikia(c) {
  c.save()
  c.translate(-8050, 4430)
  c.fillStyle = keys.lane
  shape(c, [[-51, -31], [-57, -48], [-58, -54], [-57, -62], [-54, -69], [-49, -75], [-42, -79], [-34, -80], [-25, -79], [-19, -75], [-14, -70], [52, 17], [64, 32], [39, 52], [25, 40], [-27, -3]])
  c.fill()
  c.restore()
  c.save()
  c.translate(terminal.origin.x, terminal.origin.z)
  c.rotate(terminal.angle)
  // Grey paving in front of the door, coaches stand in marked bays on both
  // sides, two lawns lie between the bays and the walk.
  c.fillStyle = keys.basalt
  c.fillRect(-12.6, -9, 25.2, 65)
  c.fillStyle = dark
  for (const s of [-1, 1]) {
    c.fillRect(s * 4.3 - 0.3, 5, 0.6, 51)
    c.fillRect(s * 12.4 - 0.2, -9, 0.4, 65)
  }
  c.fillStyle = keys.lawn
  for (const s of [-1, 1]) c.fillRect(s < 0 ? -12.1 : 4.9, 24, 7.2, 27)
  c.fillStyle = '#e6e4dc'
  for (const s of [-1, 1]) {
    for (let k = 0; k < 4; k++) c.fillRect(16 * s - 3, 1 + k * 9, 6, 0.16)
    c.fillRect(16 * s + s * 3 - 0.08, 1, 0.16, 27.16)
  }
  c.restore()
}

// The open-air cinema on Tumanyan Street stands on slabs of basalt, with a line of
// paler ones under the edge of its seats. It lies over the lane of the map.
// No grass comes through these slabs.
export function cinemaFloor(x, z) {
  const p = summer.local(x, z)
  return Math.abs(p.x) < 20.4 && p.z > -8.4 && p.z < 48.4
}
export function cinemaPaving(c, x, z, reach) {
  if (Math.hypot(x - summer.origin.x, z - summer.origin.z) > reach * 1.42 + 60) return
  c.save()
  c.translate(summer.origin.x, summer.origin.z)
  c.rotate(summer.angle)
  c.fillStyle = keys.basalt
  c.fillRect(-20, -8, 40, 56)
  c.fillStyle = pale
  for (const z of [5.4, 27.6]) c.fillRect(-20, z, 40, 0.6)
  c.restore()
}

export function southGround(c, items, x, z, reach) {
  const near = (u, v, r) => Math.hypot(x - u, z - v) < reach * 1.42 + r
  if (near(centralPool.x, centralPool.z, 90)) station(c, items)
  if (near(terminal.origin.x, terminal.origin.z, 90)) kilikia(c)
}
