// X follows Aram towards Republic Square. Negative Z goes into the block.
// The portals follow the street network. Parking and tree groups follow the
// 2021 orthophoto with clearance left for a playable turn at each entrance.
import { frame } from './sites.js'

function block(x, z, a) {
  const site = frame(x - 6000, z + 3000, a)
  return { ...site, walls: [] }
}
export const bankCourt = block(-396, 342.7, 0.743)
export const breweryCourt = block(-578.8, 175, 0.744)
export const upperCourt = block(-705.8, 58.4, 0.755)
export const parpetsiCorner = block(-561.7, 190.6, 0.748)
export const aramCourts = [bankCourt, breweryCourt, upperCourt, parpetsiCorner]
function entrance(q, id, number, guide, arch = true) {
  const view = { ...q.world(0, 5.42), yaw: q.angle, pitch: 0.1, visit: true }
  return {
    ...view,
    id,
    name: 'Aram ' + number + ' · Courtyard',
    hy: 'Արամի ' + number + ' · բակ',
    aliases: ['Aram ' + number + ' passage', number + ' Aram courtyard'],
    walk: [view],
    lookout: view,
    curb: q.world(0, 0),
    tour: 'Walk into yard',
    guide,
    driveIn: { ...q.world(0, -4.3), yaw: q.angle, label: arch ? 'Drive through arch' : 'Drive into yard' },
  }
}
export const aramYardVisits = [
  entrance(
    breweryCourt,
    'aram70-yard',
    70,
    'Walk beneath the flats · The striped barrier lifts as you approach',
  ),
  entrance(
    bankCourt,
    'aram54-yard',
    54,
    'Pass the pink kiosk · Follow the blue sign to the second yard',
    false,
  ),
  entrance(upperCourt, 'aram90-yard', 90, 'Follow the lights under the building to the trees in the yard'),
]
export const courtStart = aramYardVisits[0].lookout
export const bankStart = aramYardVisits.find((v) => v.id === 'aram54-yard').lookout
export const aramParking = [],
  aramTrees = []
const pearl = 0xe8e5dc,
  silver = 0x9da5af,
  ink = 0x232429
function car(q, x, z, yaw, model, tint) {
  const p = q.world(x, z)
  aramParking.push([p.x + 6000, p.z - 3000, yaw - q.angle, model, tint])
}
function trees(q, items) {
  for (const [x, z, h, type = 1] of items) {
    const p = q.world(x, z)
    aramTrees.push([p.x + 6000, p.z - 3000, h, type])
  }
}
function wall(q, x, z, w, d, top) {
  q.walls.push({ x, z, w: w / 2, d: d / 2, y: 0, top })
}
const side = Math.PI / 2
// The left branch of the bank lane passes the small outbuilding before
// turning along the rear of the adjoining properties.
car(bankCourt, -18, -40.55, Math.PI, 1, silver)
car(bankCourt, -27, -40.55, 0, 3, ink)
car(bankCourt, -42.4, -39.9, -side, 4, pearl)
trees(bankCourt, [
  [-4.91, -44.6, 7.7],
  [-6.82, -51.7, 8.65],
  [-1.4, -56.5, 6.7, 2],
  [-32, -50.4, 6.3],
  [-36.6, -48.5, 5.8, 2],
  [-5.35, -5.25, 6.6],
  [9.3, -5.49, 7.4],
])
export const bankPosts = [
  [-2.218, -7.32],
  [-2.218, -10.274],
  [-2.218, -13.174],
  [3.26, -5.471],
]
for (const [x, z] of bankPosts) wall(bankCourt, x, z, 0.113, 0.113, 0.813)
wall(bankCourt, 4.178, -8.805, 2.449, 3.254, 2.883)
car(bankCourt, -3.405, -13.57, 0, 4, silver)
car(bankCourt, -3.264, -19.641, Math.PI, 0, pearl)
trees(bankCourt, [
  [16.3, -4.21, 8.81],
  [28.98, -4.888, 7.61],
  [41.13, -4.66, 8.21],
  [10.68, -46.4, 6.56],
  [17.6, -82.76, 6.2],
  [-8.18, -91.32, 7.75],
])
// Recess in the left branch, including the raised landing and stair.
wall(bankCourt, -42.22, -26.27, 10.11, 2.86, 4.89)
wall(bankCourt, -42.22, -29.32, 1.69, 3.26, 1.71)
wall(bankCourt, -40.56, -51.26, 11.159, 4.711, 2.89)
wall(bankCourt, -47.81, -27.63, 0.793, 0.804, 2.17)
wall(bankCourt, 50.393, -57.247, 1.108, 2.46, 0.482)
wall(bankCourt, -5.34, -48.44, 4.56, 12.69, 0.31)

car(breweryCourt, -15.8, -23.68, 0.01, 4, ink)
car(breweryCourt, -9.8, -23.68, Math.PI, 6, pearl)
car(breweryCourt, -7.2, -45.9, Math.PI, 2, 0x394e64)
car(breweryCourt, -1.25, -45.9, 0.022, 3, ink)
trees(breweryCourt, [
  [-10.33, -51.86, 9.46],
  [-3.75, -54.1, 7.65],
  [5.94, -5.35, 4.9, 2],
  [13.04, -5.78, 6.29],
])
// Right return follows the angle of the long eastern wing (0.9 m in 52 m).
export const breweryReturn = { x: 2.89, z: -38.57, angle: Math.atan2(0.9, 52), length: 37.56 }
const { x, z, angle, length } = breweryReturn
breweryCourt.walls.push({ x: x + 0.15, z, angle, w: 0.45, d: length / 2, y: 0, top: 3.944 })
for (const s of [-1, 1]) wall(breweryCourt, s * 2.6, -13.46, 0.68, 12.62, 4.89)
wall(breweryCourt, -2.28, -9.36, 0.4, 0.46, 1.32)
wall(breweryCourt, -5.78, -4.84, 5.16, 1.77, 1.25)

car(upperCourt, -16.5, -36.1, side, 0, silver)
car(upperCourt, -16.5, -39.05, -side, 1, pearl)
car(upperCourt, -9.4, -47.7, 0.03, 2, ink)
car(upperCourt, 8.27, -46.7, Math.PI, 0, pearl)
trees(upperCourt, [
  [-15.38, -27.6, 9.8],
  [-8.55, -29.86, 8.34],
  [8.4, -28.9, 8.12],
  [6.69, -36.4, 7.71, 2],
  [-3.84, -43.85, 8.95],
  [2.39, -45.1, 8.6],
])
wall(upperCourt, 7.53, -32.6, 4.43, 11.63, 0.28)
car(parpetsiCorner, 5.28, -17.4, Math.PI, 4, pearl)
// Clear of the street lamp between the two.
car(parpetsiCorner, 5.28, -29.2, Math.PI, 0, silver)
car(parpetsiCorner, 5.28, -36.9, 0.07, 2, ink)
trees(parpetsiCorner, [
  [7.64, -10.43, 6.89],
  [7.69, -19.85, 7.26],
  [7.74, -31.52, 7.72, 2],
  [6.72, -44.67, 8.64],
  [-3.98, -10.33, 5.14],
])
wall(parpetsiCorner, 7.73, -11.6, 1.73, 6.69, 1.14)
const mansion = block(-282.4, 440.9, 0.75)
trees(mansion, [
  [9.8, -3.97, 6.59],
  [15.9, -4.05, 8.35],
  [24.3, -4.09, 8.56],
  [31.34, -3.86, 7.29],
])

// Baked into the tile with the surrounding pavement. No transparent
// overlays or separate draw calls for bay markings, paint or repaired tar.
export function paintAramCourts(c, x, z, r) {
  for (const q of aramCourts) {
    if (Math.abs(q.origin.x - x) > r + 85 || Math.abs(q.origin.z - z) > r + 85) continue
    c.save()
    c.translate(q.origin.x, q.origin.z)
    c.rotate(q.angle)
    function rect(color, x, z, w, h) {
      c.fillStyle = color
      c.fillRect(x, z, w, h)
    }
    function bays(x, z, n) {
      rect('#66686a', x, z, 3 * n, 5.32)
      for (let j = 0; j <= n; j++) rect('#c0bcb1', x + 3 * j, z, 0.097, 5.32)
      rect('#c0bcb1', x, z + 0.08, 3 * n, 0.088)
    }
    if (q === bankCourt) {
      rect('#75777d', -52, -49, 50, 22)
      rect('#74767a', -26.18, -59, 39, 21)
      rect('#787578', -16.47, -98.8, 39.2, 25.6)
      rect('#68686a', 1.264, -79, 5.199, 29.6)
      rect('#757276', -2.17, -57, 20.11, 19.9)
      rect('#797c6b', 9.38, -48.59, 3.42, 4.23)
      rect('#5e5a52', -7.64, -54.56, 4.65, 12.65)
      rect('#887c69', -39, -54, 9.32, 9.6)
      bays(-31.5, -43.14, 6)
      rect('#6a6c70', -3.09, -27.7, 6.17, 20.13)
      for (const s of [-1, 1]) rect('#b3a28b', s * 3.15 - 0.072, -27.7, 0.144, 20.13)
    } else if (q === breweryCourt) {
      rect('#707175', -19.98, -44.9, 22.68, 24.9)
      rect('#74757a', -14, -52.8, 16.9, 12)
      bays(-17.3, -26.3, 5)
      bays(-11.7, -48.55, 4)
      rect('#5a5b61', -2.75, -19.97, 5.5, 13.7)
      for (const s of [-1, 1]) rect('#e0c864', s * 2.11 - 0.06, -18.29, 0.12, 11.23)
      rect('#e4c566', -21, -3.54, 17.08, 0.135)
    } else if (q === upperCourt) {
      rect('#73757b', -20.51, -50.72, 32.39, 26.71)
      rect('#686344', -5.86, -48.24, 11.17, 6.32)
      rect('#6b6558', -18.6, -33.14, 13.14, 8.12)
      rect('#6b6558', 5.31, -38.6, 4.51, 11.97)
      bays(-13.9, -50.15, 3)
      bays(5.27, -49.4, 2)
      rect('#4e5055', -2.61, -23.43, 5.19, 14.93)
    } else {
      rect('#696b70', 3.22, -50, 3.42, 43)
      rect('#e2b94c', -4.12, -22, 0.114, 16.4)
      for (let j = 0; j < 8; j++) rect('#373c3a', -0.82 + j * 0.24, -6.03, 0.119, 0.63)
    }
    c.restore()
  }
}
