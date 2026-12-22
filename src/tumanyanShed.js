// Two low roofs in the fork of the lane. These small structures do
// not have individual outlines in the building data. The same local
// rectangles are registered with the pedestrian and driving collision map.
import { yardShed, shedWalls, zoravor } from './pushkinPlan.js'
import { ledge, row, band, sides, iron } from './amiryanStone.js'

const sage = 0x549983,
  sea = 0x80c0ac,
  pine = 0x3f7364
const ash = 0x847669,
  zinc = 0xa9aaa2,
  enamel = 0xe1dfd4
function cabinets(f, x, width, height, depth) {
  ledge(f, x, height / 2, depth, width, height, depth, 0x55595a)
  for (const s of sides) {
    const u = x + s * (width / 4)
    ledge(f, u, height / 2, depth + 0.033, width / 2 - 0.035, height - 0.055, 0.045, enamel)
    band(f, u - s * (width * 0.19), height * 0.48, depth + 0.058, 0.023, 0.154, iron)
    for (let j = 0; j < 4; j++)
      band(f, u, height - 0.179 - j * 0.039, depth + 0.041, width * 0.308, 0.017, zinc)
    band(f, u, height * 0.22, depth + 0.052, width * 0.227, 0.035, ash)
  }
  ledge(f, x, height + 0.015, depth + 0.078, width + 0.102, 0.082, depth + 0.078, zinc)
}
function vent(f, x, y, w) {
  band(f, x, y, 0.072, w, 0.521, iron)
  for (let i = 0; i < 6; i++) ledge(f, x, y - 0.195 + i * 0.076, 0.124, w, 0.044, 0.089, 0x7f8378)
}
function gate(f, width) {
  band(f, 0, 1.342, 0.054, width, 2.71, pine)
  for (const s of sides) {
    const x = (s * width) / 4
    ledge(f, x, 1.336, 0.114, width / 2 - 0.038, 2.616, 0.081, sage)
    for (let j = 0; j < 3; j++) {
      const y = 0.46 + j * 0.865
      band(f, x, y, 0.138, width / 2 - 0.113, 0.771, s === -1 ? sea : 0x70b7a1)
      band(f, x, y + 0.401, 0.174, width / 2 - 0.058, 0.028, sea)
      band(f, x, y + 0.362, 0.15, width / 2 - 0.092, 0.029, pine)
    }
    for (const y of [0.34, 1.62, 2.28]) ledge(f, s * (width / 2 - 0.076), y, 0.193, 0.057, 0.151, 0.076, ash)
  }
  ledge(f, 0.082, 1.09, 0.19, 0.042, 0.193, 0.082, iron)
}

// Power leads join the mast to the grey house and to the pink stairwell.
// Local geometry keeps the wires in the same batch as the roof and doors.
function wires(f) {
  const pole = -0.653
  ledge(f, pole, 4.964, 2.009, 0.139, 3.599, 0.131, 0x54655d)
  for (const [u, v, y, sag] of [
    [-443.05, -145.4, 6.916, 0.61],
    [-429.2, -166.74, 9.13, 0.93],
    [-406.2, -161.32, 10.08, 1.26],
  ]) {
    const end = yardShed.local(u - 6000, v + 3000)
    for (const i of [0, 1]) {
      const start = 6.614 - i * 0.208
      const pt = (t, dy) => [
        pole + t * (end.x - pole),
        start + (y - start) * t - 4 * t * (1 - t) * (sag + 0.134 * i) + dy,
        1.986 + t * (end.z - 1.986),
      ]
      for (let j = 0; j < 12; j++) {
        const a = j / 12,
          b = (j + 1) / 12
        f.quad([pt(a, 0), pt(a, 0.024), pt(b, 0.024), pt(b, 0)], 21, 0x39373a)
      }
    }
  }
}

export function utilityYard(church) {
  const loc = zoravor.local(yardShed.origin.x, yardShed.origin.z)
  const origin = church.shift(loc.x, loc.z, yardShed.angle - zoravor.angle)
  wires(origin)
  for (const [i, { x, z, w, d, top }] of shedWalls.entries()) {
    const f = origin.shift(x, z)
    // The block faces and the caps all use the church's masonry batch.
    for (const s of sides) {
      const a = f.shift(0, d * s, s > 0 ? 0 : Math.PI)
      const b = f.shift(s * w, 0, (-s * Math.PI) / 2)
      for (const [wall, span] of [
        [a, w * 2],
        [b, d * 2],
      ]) {
        wall.panel(0, -0.171, top - 0.016, 0.018, span, i ? 0x557f6f : 0xbaaea3, i ? 21 : 27.19)
        band(wall, 0, 0.145, 0.029, span, 0.326, ash)
        band(wall, 0, top - 0.223, 0.036, span, 0.38, i ? pine : 0x65655c)
      }
      if (!i) {
        vent(b, 0, top - 0.86, 2.335)
        vent(b, 0, 0.545, 2.335)
      }
    }
    const front = f.shift(0, d)
    ledge(f, 0, top - 0.131, d + 0.165, w * 2 + 0.316, 0.261, d * 2 + 0.332, i ? pine : zinc)
    if (i) {
      gate(front, w * 2)
      const tube = 0x758e78
      for (const s of sides) ledge(front, s * (w - 0.1), 3.223, 0.021, 0.071, 0.954, 0.089, tube)
      ledge(front, 0, 3.662, 0.061, 2 * w - 0.131, 0.085, 0.094, tube)
      ledge(front, 0, 3.476, 0.032, 2 * w - 0.131, 0.051, 0.035, ash)
      const b = f.shift(w, 0, -Math.PI / 2)
      row(9, d * 2, (u) => band(b, u, 1.394, 0.033, 0.035, 2.702, pine))
      band(b, 0, 2.335, 0.043, d * 2, 0.042, sea)
      continue
    }
    for (const s of sides) {
      const u = s * (w - 0.856)
      ledge(front, u, 1.209, 0.072, 1.15, 2.431, 0.071, 0x605957)
      ledge(front, u, 1.159, 0.097, 1.044, 2.326, 0.042, s > 0 ? enamel : 0xaaa69b)
      band(front, u + s * 0.411, 1.116, 0.111, 0.051, 0.181, iron)
      for (const y of [0.426, 1.779]) band(front, u - s * 0.478, y, 0.134, 0.063, 0.224, ash)
    }
    cabinets(front, -0.614, 1.067, 1.965, 0.484)
    cabinets(front, 0.58, 0.738, 1.521, 0.541)
    ledge(front, -0.653, 2.76, 0.111, 0.074, 1.642, 0.091, iron)
    ledge(front, -0.418, 2.924, 0.231, 0.455, 0.341, 0.186, 0xe2b658)
    for (const s of sides) band(front, -0.421 + s * 0.117, 2.935, 0.252, 0.025, 0.183, iron)
    ledge(front, 1.84, 2.899, 0.214, 0.143, 0.222, 0.213, iron)
    band(front, 1.845, 2.897, 0.236, 0.117, 0.145, enamel)
  }
}
