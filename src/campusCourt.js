import { garden as axis } from './greenGarden.js'
import { elevation } from './elevation.js'

// The pin is across the courtyard lane from the old seminary. The photo
// shows the inside of the basin. Its base and orientation are inferred.
const tap = axis.local(-6000 + 0.0111249 * 85160, 3000 - 0.003866 * 111040)
const basin = axis.world(tap.x, tap.z)
export const campusTap = {
  ...basin,
  id: 'ysu-52',
  street: 'YSU courtyard',
  existing: true,
  spout: { ...basin, angle: Math.PI - axis.angle, height: 0.983 },
}
export const springModel = {
  key: 'ysuTap',
  hy: 'ԵՊՀ ցայտաղբյուր',
  x: basin.x + 6000,
  z: basin.z - 3000,
  angle: axis.angle + Math.PI,
}
const visit = axis.world(tap.x, 99.32)
export const springStop = {
  name: 'YSU courtyard · Pulpulak',
  hy: springModel.hy,
  ...visit,
  aliases: ['Abovyan 52', 'Abovyan 52A', 'YSU fountain', 'Drinking fountain'],
  walk: [{ ...visit, visit: true, yaw: springModel.angle, pitch: -0.026 }],
  guide: 'Look for the dark stone basin by the rounded wing. Walk up and press E for a drink.',
}
// Gate spans share coordinates with the collision strips. Leave a
// pedestrian leaf open by 50/5 and a full driveway beside the clinic.
const rails = [
  [-87.73, -86.78, 52.78],
  [-81.29, -79.85, 52.78],
  [1.664, 9.487, 50.44],
  [-8.964, -6.767, 50.44],
]
const trees = [
  [-94.2, 45.42, 8.495, 1],
  [3.32, 47.19, 6.317, 1],
  [7.91, 54.4, 9.604, 1],
  [16.8, 77.32, 8.233, 1],
  [-68.21, 122.16, 5.295, 1],
  [-36.69, 124.78, 8.17, 2],
  [-40.8, 126.1, 8.1, 2],
  [-45, 126.13, 7.32, 2],
  [-49, 125.2, 9.6, 2],
  [-53.6, 125.35, 7.49, 2],
  [40.94, 89, 8.9, 1],
  [37.85, 88.03, 9.3, 1],
  [54.55, 93.65, 8.26, 1],
  [58, 97.8, 8.572, 1],
  [55.42, 109, 7.4, 1],
  [63, 111.04, 9.13, 1],
  [68.7, 113.52, 8.05, 1],
  [73.72, 104.7, 10.141, 1],
  [82, 110.62, 10.65, 1],
  [82.05, 119.06, 7.4, 1],
  [68.58, 122.35, 7.938, 1],
  [60.11, 119.07, 8.766, 1],
  [-19.01, 108.55, 5.06, 1],
]
// Parked cars can be driven away. Keep the narrow drive to the clinic clear.
export const clinicParking = [
  [25.33, 92.5, 3],
  [25.33, 98.7, 1],
  [36.3, 94.55, 4],
  [42, 94.55, 0],
  [39.7, 105.71, 1],
  [-44.7, 95.4, 3],
  [-36, 95.4, 0],
  [-41, 122.65, 1],
]
const planters = [
  [-94.74, 47.93, 3.84, 0.652],
  [-98.52, 51.73, 3.54, 0.68],
  [-90.56, 52, 3.27, 0.69],
]
const wall = (x, z, w, d, h) => {
  const p = axis.world(x, z)
  return { x, z, w: w / 2, d: d / 2, y: -0.1, top: elevation(p.x, p.z) + h }
}
export const campusWalls = [
  ...rails.map(([l, r, z]) => wall((l + r) / 2, z, r - l + 0.166, 0.196, 2.126)),
  ...trees.map(([x, z, h]) => wall(x, z, 0.32, 0.32, h)),
  ...planters.map(([x, z, w, d]) => wall(x, z, w, d, 0.49)),
  wall(tap.x, tap.z, 0.896, 0.528, 1.034),
]
export function collegePaths(c) {
  c.save()
  c.translate(axis.origin.x, axis.origin.z)
  c.rotate(axis.angle)
  c.fillStyle = '#bba998'
  c.fillRect(-101.98, 45.4, 22.11, 10.2)
  c.fillRect(-88.4, 54.61, 8.55, 69)
  c.fillRect(-86, 118.64, 55.33, 6.31)
  c.fillRect(-44.25, 98.39, 6.21, 21.48)
  c.fillRect(-39.51, 98.39, 17.754, 5.68)
  c.fillRect(-30.31, 105.42, 11.59, 4.58)
  c.fillStyle = '#85817c'
  c.fillRect(-50.2, 91.2, 33.99, 36.1)
  c.fillRect(-9.2, 47.4, 19.04, 44.75)
  c.fillRect(-26.58, 92.04, 20.75, 5.04)
  c.fillRect(-28.41, 93.86, 5.935, 12.66)
  c.fillStyle = '#888482'
  c.fillRect(20, 70.66, 70.7, 16.218)
  c.fillRect(20, 82, 33.3, 23)
  c.fillRect(25.3, 101, 21.6, 7.85)
  c.fillRect(27, 94.6, 6.7, 29)
  c.fillRect(45, 98, 12.6, 5.96)
  c.fillStyle = '#ab9e82'
  c.fillRect(56.88, 96.7, 5, 10)
  c.fillRect(60.61, 105.2, 11.96, 1.5)
  c.fillRect(70.52, 105.2, 1.55, 15.79)
  c.fillStyle = '#d8cfbc'
  for (const [start, z, count, w] of [
    [-46.15, 92.95, 6, 2.9],
    [-45.35, 120.2, 5, 2.9],
    [34.875, 92.1, 4, 2.85],
    [35.425, 103.26, 4, 2.85],
    [23.88, 90.05, 1, 2.9],
    [23.88, 96.25, 1, 2.9],
  ]) {
    for (let j = 0; j <= count; j++) c.fillRect(start + w * j, z, 0.098, 4.91)
  }
  c.fillStyle = '#beb3a3'
  for (let j = 0; j < 6; j++) c.fillRect(-88.138 + j * 1.274, 48.8, 0.346, 2.243)
  for (let i = 0; i < 7; i++) c.fillRect(-8.48, 56.89 + i * 4.68, 4.71, 0.094)
  c.restore()
}
export function courtDetails(boxes, foliage, owns) {
  const bar = (x, y, z, w, h, d, tint) => {
    const p = axis.world(x, z)
    if (owns(p.x, p.z)) boxes.push([p.x, y, p.z, w, h, d, -axis.angle, tint])
  }
  for (let i = foliage.length - 1; i >= 0; i--) {
    const [X, Z] = foliage[i],
      { x, z } = axis.local(X, Z)
    if (
      (x > -100.86 && x < -78.678 && z > 42 && z < 83) ||
      (x > -9.354 && x < 10.125 && z > 43.61 && z < 68) ||
      (x > -54 && x < -19 && z > 91 && z < 127) ||
      (x > 20 && x < 87 && z > 75 && z < 124)
    )
      foliage.splice(i, 1)
  }
  for (const [x, z, h, type] of trees) {
    const p = axis.world(x, z)
    if (owns(p.x, p.z)) foliage.push([p.x, p.z, h, type])
  }
  for (const [x, z, w, d] of planters) {
    bar(x, 0.193, z, w, 0.51, d, 0x5e5552)
    for (let i = 0; i < 9; i++)
      bar(
        x + w * ((i + 0.5) / 9 - 0.5),
        0.54,
        z,
        w * 0.118,
        0.36 + 0.13 * Math.sin(5 * i),
        d * 0.86,
        i % 2 ? 0x4d682b : 0x687740,
      )
  }
  for (const [l, r, z] of rails) {
    const paint = z > 52 ? 0x655d58 : 0x403c38,
      n = Math.ceil((r - l) / 0.185)
    for (let i = 0; i <= n; i++) {
      let x = l + ((r - l) * i) / n
      bar(x, 1.05, z, 0.037, 2.084, 0.039, paint)
    }
    // Short runs follow the hillside without floating downhill.
    const spans = Math.ceil((r - l) / 1.72)
    for (let j = 0; j < spans; j++) {
      const a = l + ((r - l) * j) / spans,
        b = l + ((r - l) * (j + 1)) / spans
      bar(a, 1.032, z, 0.116, 2.244, 0.116, paint)
      for (const y of [0.219, 1.717, 2.031]) bar((a + b) / 2, y, z, b - a, 0.074, 0.073, paint)
    }
    bar(r, 1.032, z, 0.151, 2.244, 0.151, paint)
    if (r - l > 1.3) bar(r - 0.913, 1.233, z - 0.098, 0.642, 0.338, 0.067, z > 52 ? 0xddaf31 : 0xcebba5)
  }
  bar(-6.36, 1.57, 50.44, 0.139, 3.239, 0.159, 0xe4b948)
  bar(-6.36, 0.51, 50.44, 0.29, 1.113, 0.273, 0x444047)
}
