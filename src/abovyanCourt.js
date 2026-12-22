import { frame } from './sites.js'
import { band, casement, ledge, linen, row, sides } from './amiryanStone.js'
import { wall, curtain } from './assemblyFronts.js'

// The garden axis follows edge 2 of the tower, looking towards Pushkin 3A.
// The recess in the lawn opposite Pushkin 3 locates the pink drinking fountain.
export const courtTowerId = 475880210
export const shopCourt = frame(-5938.2, 3513.6, Math.atan2(-5.8, 5.6))
const fountain = shopCourt.world(-2.25, 25.46)
export const courtTap = {
  ...fountain,
  id: 'pushkin-garden',
  street: 'Pushkin garden',
  existing: true,
  // The jet comes out of the front, not the centre of the tall stone.
  spout: { ...shopCourt.world(-2.25 + 0.448, 25.46), angle: Math.PI / 2 - shopCourt.angle, height: 0.997 },
}
export const courtWall = { x: -2.25, z: 25.46, w: 0.354, d: 0.322, y: 0, top: 2.23 }
export const benchWalls = [-1, 1].map((s) => ({
  x: 0,
  z: courtWall.z + s * 2.06,
  w: 1.255,
  d: 0.19,
  y: 0,
  top: 0.446,
}))
const view = { ...shopCourt.world(2.59, 36.79), yaw: shopCourt.angle - 0.068, pitch: 0.417, visit: true }
export const courtView = {
  id: courtTowerId,
  name: 'Abovyan 8/1 · Pushkin garden',
  hy: 'Աբովյան 8/1',
  aliases: ['Pushkin garden', 'Zwilling', 'Աբովյան 8/1'],
  ...view,
  lookout: view,
  walk: [view],
  guide: 'Follow the tiled path. Turn left at the pink pulpulak.',
}
export function courtPavers(c) {
  c.save()
  c.translate(shopCourt.origin.x, shopCourt.origin.z)
  c.rotate(shopCourt.angle)
  c.fillStyle = '#b4a799'
  c.fillRect(1.33, 6.8, 2.55, 30.22)
  c.fillRect(-3.44, 23.15, 6.09, 4.65)
  for (let i = 0; i < 10; i++)
    for (let j = 0; j < 7; j++) {
      c.fillStyle = ['#c9b6a4', '#c4b3a5', '#cfc0b3'][(i * 7 + j * j) % 3]
      c.fillRect(-3.33 + i * 0.58, 23.23 + j * 0.64, 0.553, 0.614)
    }
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 76; j++) {
      c.fillStyle = ['#b1785f', '#c18d72', '#b6a195', '#a3897d'][(i * 3 + j) % 4]
      c.fillRect(1.61 + i * 0.4, 6.8 + j * 0.39, 0.389, 0.38)
    }
  c.restore()
}

// The octagonal balcony has short splayed returns. Its underside is visible
// from the shop entrance, so include the whole slab and the inner parapet.
function balcony(f, y) {
  const outline = [
    [-2.14, 0.075],
    [-2.14, 1.04],
    [-1.58, 1.59],
    [1.58, 1.59],
    [2.14, 1.04],
    [2.14, 0.075],
  ]
  for (let i = 0; i < outline.length - 1; i++) {
    const [a, z] = outline[i],
      [b, d] = outline[i + 1]
    f.quad(
      [
        [a, y, z],
        [b, y, d],
        [b, y + 1, d],
        [a, y + 1, z],
      ],
      1,
      0xffedcc,
      null,
      0.91,
    )
    f.quad(
      [
        [a, y + 1, z],
        [b, y + 1, d],
        [b * 0.94, y + 1, d * 0.91],
        [a * 0.94, y + 1, z * 0.91],
      ],
      21,
      0xe5d5bd,
    )
    f.quad(
      [
        [a, y, z],
        [b, y, d],
        [0, y, 0.07],
        [0, y, 0.07],
      ],
      21,
      0x796d60,
    )
    f.quad(
      [
        [a, y + 0.16, z],
        [b, y + 0.16, d],
        [0, y + 0.16, 0.07],
        [0, y + 0.16, 0.07],
      ],
      21,
      0x8d7e71,
    )
  }
  ledge(f, 0, y + 1.02, 1.65, 3.23, 0.065, 0.19, 0x95836e)
}
const sandstone = 0xfff4df
export function abovyanEight(b, k, f, w, h, grade) {
  const base = 7.22,
    step = (h - base - 0.79) / 11
  wall(f, w, h, grade, sandstone)
  f.panel(0, Math.min(grade(-w / 2), grade(w / 2)) - 0.14, base, 0.054, w, 0xd89976, 1)
  ledge(f, 0, base, 0.168, w + 0.012, 0.17, 0.148, 0xb47853)
  if (k === 2) {
    curtain(f, 0, 0.11, w - 0.27, 6.65, 0.102, 8, 0x56504c, 0x282939)
    f.panel(0, 0.14, 2.94, 0.149, w - 0.38, 0xcdcaba, 14, 0.64)
    for (let i = -3; i <= 3; i++) band(f, i * 1.035, 1.66, 0.175, 0.084, 3.06, 0x413f3e)
    row(5, 7.14, (x, i) => casement(f, x, base + 0.81, 0.782, 1.776, 0.084, i, linen))
    for (let j = 1; j < 11; j++) {
      const y = base + j * step
      f.panel(0, y, y + step, 0.071, 4.32, 0x8d8070, 21, 0.48)
      casement(f, 0, y + 0.17, 1.79, 2.33, 0.087, j)
      for (const s of sides) casement(f, 3.16 * s, y + 0.66, 0.821, 1.81, 0.087, j + 1)
      balcony(f, y)
    }
    ledge(f, 0, h - 0.78, 1.64, 4.42, 0.23, 1.61, 0xd5c6af)
    return
  }
  if (k === 4) for (let j = 0; j < 11; j++) casement(f, 0, base + j * step + 0.7, 0.73, 1.79, 0.08, j, linen)
  if (w < 2.8) return
  const cols =
    k === 0
      ? [
          [-1.88, 0.7],
          [0.35, 0.72],
          [3.32, 1.88],
        ]
      : k === 7
        ? [
            [-4.7, 0.83],
            [-1.34, 1.6],
            [1.7, 1.71],
            [4.81, 0.8],
          ]
        : [
            [-6.91, 0.95],
            [-4, 1.53],
            [0, 1.64],
            [3.03, 0.93],
            [5.94, 1.43],
          ]
  for (const [i, [x, width]] of cols.entries()) {
    for (let j = 0; j < 11; j++) {
      const y = base + j * step + 0.7
      casement(f, x, y, width, 1.79, 0.08, i + j, linen)
      if (width > 1.7) band(f, x - width * 0.174, y + 0.889, 0.139, 0.063, 1.76, linen)
    }
    if (k === 0 && i === 0) continue
    for (let j = 0; j < 2; j++)
      casement(f, x, 0.76 + 3.62 * j, width * 1.13, 1.93, 0.083, 3 + i, 0x45382f, 0x829191)
  }
}
