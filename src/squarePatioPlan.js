import { angle, cityPoint } from './republicPlan.js'
import { frame } from './sites.js'

// Centre of the surveyed narrow terrace on the hotel forecourt.
export const ends = [
  [-52.8, 53.9],
  [-68.7, 51.5],
]
const center = cityPoint(-60.75, 52.7)
export const squarePatio = frame(center.x, center.z, angle + Math.atan2(-2.4, -15.9))
const pose = (d) => ({ ...squarePatio.world(0, d), yaw: squarePatio.angle, pitch: 0.023, visit: true })
const door = pose(2.48)
const name = 'The Square Restaurant Terrace'
export const patioStop = {
  ...pose(8.38),
  id: 31854855,
  name,
  hy: 'Մարիոթի բացօթյա սրճարան',
  aliases: ['Marriott café', 'Marriott terrace', 'The Square', 'Republic Square café'],
  walk: [pose(8.38)],
  viaView: true,
  entrance: door,
  cafe: {
    ...door,
    name,
    district: 'ՀԱՆՐԱՊԵՏՈՒԹՅԱՆ ՀՐԱՊԱՐԱԿ',
    items: [
      ['Armenian coffee and gata', 950, 35],
      ['Apricot iced tea', 750, 26],
    ],
  },
}
export const seatRows = [-6.31, -3.93, -1.72, 1.72, 3.93, 6.31]
export const patioWalls = []
for (const k of [-1, 1]) {
  patioWalls.push(
    { x: k * 4.48, z: 3.53, w: 3.54, d: 0.21, y: 0, top: 1.17 },
    { x: k * 7.81, z: 1.82, w: 0.21, d: 1.58, y: 0, top: 1.17 },
  )
}
for (const x of seatRows) patioWalls.push({ x, z: 1.98, w: 0.92, d: 0.55, y: 0, top: 0.89 })
