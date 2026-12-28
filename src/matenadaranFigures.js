import { joined } from './sightcentreClay.js'
import { bell, bent, both, cells, clamp, Cloth, column, ease, fold, hair, hand, mask, patch, robe, round, rub, set, within } from './matenadaranClay.js'
import { ears, portrait } from './matenadaranFaces.js'
import { frik, gosh, khorenatsi, roslin, shirakatsi, tatevatsi } from './matenadaranScholars.js'

// The stone people of the Matenadaran: Mesrop Mashtots with his pupil Koryun before the
// lettering wall, the eagle on the wall, and the six scholars beside the door. Kneaded
// after photographs like the other monuments of the centre, each one by hand.
const rock = 0x82878a
const { sin, abs, exp, hypot, min, max } = Math

// ------------------------------------------------------------------ Mesrop Mashtots

// Ghukas Chubaryan, 1967. He sits upright before the slab with his letters: a hood, a
// round beard, a cape without a fold over the wide chest. The right hand is raised, the
// left arm stretched over the pupil. Cloth lies across the knees and ends in a point.
export function mashtots(fine) {
  const q = cells(fine)
  const c = new Cloth([-0.62, -0.03, -0.32], [0.74, 1.12, 0.66], fine ? 0.0217 : q.body)
  c.least = q.body * 0.9
  // The bell of the cape and the back of the robe down to the seat.
  robe(c, [
    [0, 0, -0.06, 0.285, 0.19, 2.8], [0.2, 0, -0.06, 0.29, 0.19, 2.6], [0.45, 0, -0.055, 0.3, 0.195, 2.5], [0.62, 0, -0.05, 0.3, 0.205, 2.4],
    [0.74, 0.005, -0.05, 0.304, 0.205, 2.25], [0.84, 0.01, -0.055, 0.312, 0.195, 2.1], [0.91, 0.012, -0.056, 0.302, 0.18, 2], [0.97, 0.01, -0.052, 0.262, 0.162, 2], [1.012, 0.004, -0.045, 0.2, 0.14, 2], [1.04, 0, -0.036, 0.137, 0.118, 2], [1.068, 0, -0.03, 0.07, 0.08, 2],
  ], 0.02)
  // Thighs and knees under one stretch of cloth that falls straight to the block.
  c.limb([-0.16, 0.49, 0], [-0.192, 0.452, 0.36], 0.15, 0.106, { k: 0.08 })
  c.limb([0.17, 0.46, 0], [0.236, 0.405, 0.325], 0.15, 0.108, { k: 0.08 })
  robe(c, [[0, -0.005, 0.12, 0.245, 0.3, 3.4], [0.1, -0.002, 0.12, 0.25, 0.295, 3.4], [0.25, 0, 0.12, 0.268, 0.302, 3.3], [0.36, 0.006, 0.12, 0.29, 0.318, 3.1], [0.43, 0.006, 0.09, 0.288, 0.29, 2.6]], 0.05)
  c.egg([0.0, 0.475, 0.06], [0.26, 0.13, 0.25], { k: 0.09 })
  // The cloth is stretched from knee to knee and lies in a hollow before the chest.
  c.egg([0.025, 0.455, 0.27], [0.21, 0.085, 0.16], { k: 0.09 })
  c.chain([[-0.12, 0.6, 0.13, 0.05], [0.06, 0.57, 0.15, 0.05], [0.22, 0.52, 0.15, 0.045]], { k: 0.09 })
  c.chain([[-0.19, 0.43, 0.355, 0.103], [-0.188, 0.28, 0.348, 0.106], [-0.178, 0.1, 0.342, 0.112]], { k: 0.07 })
  c.chain([[0.232, 0.385, 0.325, 0.1], [0.21, 0.25, 0.325, 0.105], [0.195, 0.1, 0.33, 0.1]], { k: 0.09 })
  // One long valley falls from the lap between the legs and swings to the left foot.
  c.chain([[-0.02, 0.44, 0.34, 0.03], [-0.012, 0.34, 0.385, 0.04], [0.008, 0.24, 0.402, 0.044], [0.05, 0.165, 0.398, 0.046], [0.12, 0.13, 0.385, 0.04]], { k: 0.07 })
  c.chain([[-0.076, 0.46, 0.484, 0.013], [-0.07, 0.34, 0.474, 0.022], [-0.054, 0.21, 0.464, 0.029], [-0.014, 0.115, 0.456, 0.031], [0.065, 0.072, 0.455, 0.029], [0.21, 0.066, 0.455, 0.019]], { k: 0.045, cut: true })
  // The right foot looks out from under the hem and over the edge of the block, the hem
  // hides the left one.
  c.chain([[-0.158, 0.045, 0.4, 0.07], [-0.15, 0.036, 0.49, 0.06], [-0.146, 0.026, 0.54, 0.045]], { k: 0.06, wide: 1.25 })
  c.chain([[-0.06, 0.02, 0.4, 0.04], [0.08, 0.02, 0.41, 0.05], [0.24, 0.025, 0.385, 0.055]], { k: 0.06 })
  // The right arm out of a wide sleeve that has slipped down to the elbow.
  c.limb([-0.22, 0.87, -0.06], [-0.4, 0.74, -0.035], 0.098, 0.085, { k: 0.06 })
  c.chain([[-0.412, 0.72, -0.03, 0.072], [-0.424, 0.86, -0.045, 0.059], [-0.448, 0.98, -0.062, 0.05], [-0.462, 1.065, -0.07, 0.042]], { k: 0.03 })
  c.chain([[-0.33, 0.82, -0.06, 0.07], [-0.335, 0.66, -0.06, 0.075], [-0.315, 0.52, -0.06, 0.07], [-0.29, 0.4, -0.06, 0.05]], { k: 0.05 })
  const sleeve = column([[0.54, -0.44, -0.02, 0.08, 0.1, 2.2], [0.575, -0.441, -0.022, 0.087, 0.12, 2.3], [0.64, -0.434, -0.03, 0.081, 0.122, 2.2], [0.74, -0.418, -0.038, 0.083, 0.11, 2], [0.84, -0.408, -0.048, 0.082, 0.096, 2], [0.93, -0.385, -0.05, 0.062, 0.076, 2]])
  // Its mouth is a slanting edge that stands off the bare arm.
  c.press(sleeve.low, sleeve.high, (x, y, z) => max(sleeve(x, y, z), (y - 0.79 - 1.15 * (x + 0.43)) * 0.65), { k: 0.01 })
  // The left arm: a short sleeve, the bare forearm goes on over the pupil.
  c.limb([0.22, 0.88, -0.06], [0.392, 0.775, -0.075], 0.098, 0.09, { k: 0.06 })
  c.chain([[0.4, 0.77, -0.075, 0.064], [0.52, 0.795, -0.085, 0.055], [0.63, 0.84, -0.098, 0.042], [0.69, 0.856, -0.1, 0.036]], { k: 0.02 })
  const cuff = column([[0.572, 0.362, -0.06, 0.035, 0.05, 2], [0.6, 0.376, -0.06, 0.06, 0.082, 2], [0.66, 0.4, -0.065, 0.08, 0.106, 2.1], [0.76, 0.408, -0.072, 0.077, 0.102, 2], [0.86, 0.392, -0.072, 0.06, 0.082, 2]])
  c.press(cuff.low, cuff.high, cuff, { k: 0.025 })
  // The cloth that hangs from this arm along the side.
  const hang = column([[0.4, 0.285, -0.08, 0.03, 0.08, 2.2], [0.5, 0.305, -0.075, 0.07, 0.125, 2.4], [0.62, 0.335, -0.075, 0.08, 0.12, 2.2], [0.72, 0.35, -0.075, 0.07, 0.1, 2]])
  c.press(hang.low, hang.high, hang, { k: 0.025 })
  // It ends in two steps, each with an edge that stands off the robe.
  const steps = bent([[0.07, 0.86], [0.05, 0.7], [0.035, 0.52], [0.075, 0.37], [0.115, 0.26], [0.09, 0.18], [0.035, 0.17], [-0.03, 0.235], [-0.065, 0.325], [-0.05, 0.36], [-0.13, 0.42], [-0.205, 0.55], [-0.205, 0.86]], 4)
  c.press([0.2, 0.12, -0.26], [0.46, 0.92, 0.16], (x, y, z) => max(0.012 - within(steps, z, y), x - 0.35 - 0.035 * ease(0.35, 0.62, y) + 0.4 * max(0, z - 0.03), 0.2 - x), { k: 0.012 })
  if (fine) shape(c)
  c.floor(0)
  const skins = [c.skin(q.body * 3.6), ...saint(fine)]
  skins.push(hand({ wrist: [-0.463, 1.056, -0.07], way: [-0.14, 1, 0.03], palm: [0.3, 0.02, 1], bend: [0.03, 0.06, 0.1, 0.16], side: -1, spread: 0.08, thumb: [0.62, 0.3], size: 1.08, thick: 1.22 }, q.hand))
  skins.push(hand({ wrist: [0.68, 0.855, -0.1], way: [1, 0.06, 0.02], palm: [-0.02, 0.6, 0.8], bend: [0.05, 0.08, 0.12, 0.18], side: 1, spread: 0.05, thumb: [0.62, 0.45], size: 0.95 }, q.hand))
  return joined(skins)
}
// His head after the photographs from both sides: under a hood that stands off the face a
// high forehead, a straight brow, long nose, heavy lids, a moustache that hangs over the
// mouth, and the round beard. The face is one relief laid on a soft column, the hood a
// shell of its own around it. y 0 is the line of the eyes.
function saint(fine) {
  const base = column([
    [0.076, 0, 0, 0.032, 0.048], [0.06, 0, 0, 0.0535, 0.0665, 2.1], [0.04, 0, 0, 0.0645, 0.08, 2.3], [0.02, 0, 0, 0.0665, 0.0895, 2.4], [0, 0, 0, 0.0665, 0.086, 2.4],
    [-0.02, 0, 0, 0.0665, 0.087, 2.3], [-0.045, 0, 0, 0.067, 0.0905, 2.2], [-0.066, 0, 0, 0.0695, 0.0945, 2.1], [-0.085, 0, 0, 0.0715, 0.0985, 2.1], [-0.105, 0, 0, 0.0725, 0.109, 2.1],
    [-0.128, 0, 0, 0.0715, 0.118, 2.1], [-0.15, 0, 0, 0.0645, 0.114, 2.1], [-0.166, 0, 0.004, 0.053, 0.099, 2.1], [-0.178, 0, 0.012, 0.037, 0.072, 2.1], [-0.186, 0, 0.022, 0.016, 0.035],
  ])
  const relief = (x, y) => {
    const a = abs(x), t = (a - 0.0325) / 0.0185
    // The brow, the sockets under it, the balls of the eyes and two lids.
    const edge = 0.0135 - 0.1 * max(0, a - 0.034)
    let r = 0.0035 * bell(y - edge - 0.006, 0.0075) * ease(0.064, 0.045, a)
    r -= 0.0215 * ease(edge + 0.0035, edge - 0.0045, y) * ease(-0.031, -0.006, y) * ease(0.006, 0.0165, a) * ease(0.0625, 0.046, a)
    const e = t * t + ((y + 0.0035) / 0.0125) ** 2
    r += 0.014 * max(0, 1 - e) ** 0.6
    if (abs(t) < 1.15) {
      const c = max(0, 1 - t * t), up = -0.0045 + 0.0078 * c ** 0.75, low = -0.0055 - 0.0058 * c ** 0.8
      r += 0.0034 * ease(up - 0.0009, up + 0.0009, y) * ease(up + 0.0085, up + 0.0045, y) * ease(1.12, 0.9, abs(t))
      r += 0.002 * ease(low + 0.0009, low - 0.0009, y) * ease(low - 0.008, low - 0.003, y) * ease(1.1, 0.8, abs(t))
    }
    // The nose: a straight ridge, a full tip, two wings.
    const w = 0.0072 + 0.0085 * ease(0.004, -0.04, y)
    const ridge = y > 0.008 ? 0.0085 * ease(0.026, 0.008, y) : 0.0085 + 0.017 * ease(0.012, -0.05, y)
    const under = ease(-0.0565, -0.0505, y + 0.12 * a)
    r = r * (1 - ease(w * 1.5, w * 0.6, a) * ease(0.02, 0.008, y) * under) + ridge * ease(w * 1.42, w * 0.42, a) * under
    r += 0.0085 * bell(a - 0.0165, 0.0052) * bell(y + 0.045, 0.0075)
    // Cheekbones, and below them the flat of the cheek.
    r += 0.0032 * bell(a - 0.047, 0.015) * bell(y + 0.024, 0.013) - 0.003 * bell(a - 0.046, 0.013) * bell(y + 0.054, 0.012)
    // The moustache hangs over the mouth like a roof; under it a shadow and the lower lip.
    const arch = -0.0765 - 0.0125 * (a / 0.043) ** 1.7, top = -0.0565 - 0.56 * a, end = ease(0.058, 0.04, a)
    r += (0.0084 + 0.05 * min(a, 0.03)) * ease(arch - 0.0012, arch + 0.0026, y) * ease(top + 0.005, top - 0.006, y) * end
    r -= 0.0055 * ease(arch + 0.0014, arch - 0.0018, y) * ease(arch - 0.0105, arch - 0.0035, y) * ease(0.039, 0.012, a)
    r += 0.0035 * bell(y - arch + 0.0175, 0.006) * ease(0.036, 0.016, a)
    // The beard is hewn in short strokes.
    if (fine) {
      const hairy = ease(-0.062, -0.1, y + 0.5 * max(0, 0.05 - a)) * ease(arch - 0.012, arch - 0.026, y)
      r += 0.0007 * ease(arch - 0.001, arch + 0.004, y) * ease(top + 0.002, top - 0.005, y) * end * sin(a * 640 + y * 260)
      r += 0.0013 * hairy * sin(x * 410 + 2.4 * sin(y * 260)) * sin(y * 520 + 2 * sin(x * 230))
    }
    return r
  }
  const steps = (a, b, d) => Array.from({ length: Math.round((b - a) / d) }, (_, i) => a + i * d)
  const across = fine ? [...steps(0, 0.84, 0.0325), 0.875, 0.92, 0.96, 1, 1.2, 1.5] : [0, 0.14, 0.28, 0.42, 0.56, 0.7, 0.84, 1, 1.5]
  const rows = fine
    ? [...steps(-0.186, -0.114, 0.0048), ...steps(-0.114, -0.054, 0.0022), ...steps(-0.054, -0.019, 0.0032), ...steps(-0.019, 0.027, 0.0019), ...steps(0.027, 0.074, 0.0066), 0.075]
    : [...steps(-0.186, -0.1, 0.017), ...steps(-0.1, 0.03, 0.0085), 0.045, 0.06, 0.075]
  const face = mask(base, relief, across, rows, fine ? 1 : 0)
  const hood = new Cloth([-0.13, -0.22, -0.13], [0.13, 0.12, 0.1], fine ? 0.0078 : 0.021)
  const pile = [
    [0.098, 0, 0.012, 0.008, 0.02], [0.09, 0, 0.006, 0.03, 0.05], [0.076, 0, -0.001, 0.0495, 0.0705], [0.056, 0, -0.008, 0.0665, 0.082], [0.03, 0, -0.012, 0.0825, 0.087],
    [0.003, 0, -0.012, 0.091, 0.089], [-0.05, 0, -0.012, 0.0955, 0.0905], [-0.1, 0, -0.012, 0.0945, 0.0905], [-0.15, 0, -0.012, 0.0955, 0.092], [-0.175, 0, -0.012, 0.102, 0.098], [-0.2, 0, -0.012, 0.114, 0.108],
  ]
  const shell = column(pile), thick = fine ? 0.0165 : 0.03
  const front = [[-0.21, 0.044], [-0.128, 0.0375], [-0.054, 0.031], [-0.01, 0.0285], [0.023, 0.0365], [0.044, 0.05], [0.058, 0.062], [0.068, 0.082], [0.075, 0.12]]
  const lip = (y) => {
    let i = 1
    while (i < front.length - 1 && front[i][0] < y) i++
    const [a, b] = [front[i - 1], front[i]]
    return a[1] + (b[1] - a[1]) * ease(a[0] * 1.0, b[0], y)
  }
  hood.press(shell.low, shell.high, (x, y, z) => {
    const d = shell(x, y, z), m = max(d, z - lip(y), min(-d - thick, z - 0.004, 0.05 - y))
    return m + (fine ? 0.0009 * sin(x * 210 + 2 * sin(y * 130 + z * 90)) * sin(y * 240 + z * 200) : 0)
  }, { k: 0.0005 })
  return [face, hood.skin(0.02, 1)].map((p) => set(p, [0, 1.238, -0.012], [0, 0, 0], 1.25))
}
function shape(c) {
  // The neckline: cloth sags in one soft crescent below the beard.
  c.folds([-0.26, 0.86, -0.1], [0.26, 1.1, 0.24], (x, y, z) => {
    if (z < -0.09) return 0
    const line = 0.9 + 5 * x * x + 0.3 * max(0, 0.08 - z), d = (y - line) / hypot(1, 10 * x)
    return (0.011 * bell(d - 0.024, 0.032) - 0.0095 * bell(d + 0.022, 0.028)) * ease(0.19, 0.09, abs(x))
  })
  // The cape ends over both upper arms and in the lap.
  for (const line of [[[-0.31, 0.98], [-0.318, 0.88], [-0.31, 0.79], [-0.29, 0.71]], [[0.345, 0.93], [0.325, 0.82], [0.305, 0.7], [0.285, 0.6]]])
    fold(c, [-0.45, 0.55, -0.2], [0.45, 1.1, 0.26], line, { high: 0.012, deep: 0.018, wide: 0.026, shift: line[0][0] < 0 ? -0.042 : 0.042, ends: [0.5, 0.2] })
  // Folds of the lap run from the right hip to the left knee.
  for (const [line, high, wide] of [
    [[[-0.2, 0.632], [-0.02, 0.615], [0.14, 0.592], [0.26, 0.55]], 0.012, 0.024],
    [[[-0.1, 0.6], [0.04, 0.57], [0.16, 0.54]], 0.008, 0.024],
  ]) fold(c, [-0.3, 0.45, 0.0], [0.34, 0.7, 0.5], line, { high, wide, shift: 0.0, deep: 0, ends: [0.2, 0.25] })
  // The mantle over the knees with its rounded point between them.
  const tongue = bent([[-0.1, 0.72], [-0.085, 0.6], [-0.068, 0.5], [-0.02, 0.43], [0.045, 0.385], [0.1, 0.374], [0.15, 0.4], [0.185, 0.46], [0.21, 0.54], [0.22, 0.72], [-0.1, 0.72]], 4)
  c.folds([-0.2, 0.32, 0.12], [0.3, 0.62, 0.6], (x, y) => 0.03 * ease(-0.0115, 0.0115, within(tongue, x, y)) * ease(0.58, 0.45, y))
  // Below the right knee two quiet folds.
  fold(c, [-0.36, 0.02, 0.1], [-0.05, 0.45, 0.6], [[-0.262, 0.42], [-0.245, 0.25], [-0.205, 0.1], [-0.18, 0.04]], { high: 0.012, deep: 0.016, wide: 0.024, shift: 0.036, ends: [0.3, 0.15] })
  // A straight flap of the mantle on the outer side of the right thigh.
  patch(c, [-0.42, 0.36, -0.05], [-0.1, 0.7, 0.44], [[0.0, 0.6], [0.01, 0.435], [0.315, 0.42], [0.325, 0.6]], { axes: [2, 1], high: 0.026, soft: 0.0115, smooth: false, only: (x, y) => x < -0.13 && y < 0.59 })
  // Long folds sweep from the right elbow down to the block.
  for (const line of [[[-0.2, 0.6], [-0.2, 0.3], [-0.12, 0.02]], [[-0.12, 0.58], [-0.1, 0.3], [0.0, 0.03]], [[-0.04, 0.42], [-0.01, 0.2], [0.1, 0.03]]])
    fold(c, [-0.42, 0, -0.3], [-0.18, 0.62, 0.2], line, { axes: [2, 1], high: 0.011, deep: 0.013, wide: 0.034, shift: 0.05, ends: [0.2, 0.1] })
  // The rim of the right sleeve.
  c.folds([-0.56, 0.53, -0.25], [-0.2, 0.7, 0.18], (x, y, z) => 0.006 * sin(z * 62 + x * 30) * ease(0.72, 0.58, y) * ease(-0.36, -0.42, x))
  // Upright folds between the cape and the left sleeve.
  for (const [x0, x1] of [[0.35, 0.335], [0.392, 0.378], [0.43, 0.42]]) fold(c, [0.28, 0.5, -0.06], [0.5, 0.92, 0.15], [[x0, 0.88], [x0 + 0.004, 0.72], [x1, 0.55]], { high: 0.009, deep: 0.011, wide: 0.016, shift: 0.024, ends: [0.45, 0.1] })
  // The opening of the left sleeve.
  const mouth = round([[-0.075, 0.86], [-0.145, 0.76], [-0.13, 0.64], [-0.065, 0.61], [0.0, 0.66], [0.005, 0.78]])
  c.folds([0.4, 0.56, -0.24], [0.52, 0.9, 0.1], (x, y, z) => {
    const d = within(mouth, z, y)
    return 0.008 * bell(d - 0.004, 0.018) - 0.01 * ease(0.012, 0.045, d)
  })
}

// ------------------------------------------------------------------ Koryun

// The pupil kneels upright beside him, a slim youth with cropped hair. He looks up, the
// open left hand lies before the chest and the right one stands upright on it.
export function koryun(fine) {
  const q = cells(fine)
  const c = new Cloth([-0.38, -0.03, -0.62], [0.38, 1.24, 0.4], q.body)
  c.least = q.body * 0.9
  robe(c, [
    [0, 0, -0.03, 0.215, 0.2, 2.7], [0.1, 0, -0.03, 0.2, 0.185, 2.7], [0.3, 0, -0.02, 0.182, 0.165, 2.6], [0.52, 0, -0.015, 0.178, 0.152, 2.5], [0.68, 0, -0.015, 0.186, 0.142, 2.4],
    [0.82, 0, -0.022, 0.21, 0.13, 2.3], [0.9, 0, -0.03, 0.205, 0.108, 2.15], [0.95, 0, -0.032, 0.15, 0.086, 2], [0.99, 0, -0.03, 0.085, 0.068, 2],
  ], 0.02)
  c.limb([0, 0.95, -0.038], [-0.002, 1.0, -0.044], 0.062, 0.05, { k: 0.045 })
  for (const s of both) {
    // Shoulder and arm in a sleeve as far as the elbow.
    c.chain([[s * 0.165, 0.885, -0.035, 0.074], [s * 0.212, 0.785, -0.055, 0.07], [s * 0.23, 0.675, -0.075, 0.066]], { k: 0.035 })
    // Calves under the cloth, and the bare feet behind with their soles upright.
    c.chain([[s * 0.09, 0.08, 0.0, 0.09], [s * 0.095, 0.085, -0.22, 0.078], [s * 0.1, 0.075, -0.33, 0.055]], { k: 0.05 })
    c.chain([[s * 0.1, 0.04, -0.41, 0.045], [s * 0.102, 0.1, -0.4, 0.043], [s * 0.104, 0.15, -0.38, 0.037]], { k: 0.035, wide: 1.25 })
  }
  // The stone was left standing between the feet.
  c.slab([0, 0.05, -0.34], [0.11, 0.05, 0.08], 0.03, { k: 0.03 })
  c.chain([[0.232, 0.65, -0.07, 0.06], [0.2, 0.67, 0.09, 0.054], [0.12, 0.712, 0.262, 0.039]], { k: 0.022 })
  c.chain([[-0.232, 0.65, -0.07, 0.06], [-0.185, 0.69, 0.09, 0.052], [-0.09, 0.765, 0.24, 0.037]], { k: 0.022 })
  // Below the hands the robe falls like a board.
  c.slab([0.0, 0.35, 0.155], [0.085, 0.35, 0.1], 0.022, { k: 0.05 })
  if (fine) {
    // Between arm and body the cloth goes in, from the hip it swings back to the heels.
    for (const s of both) {
      const [a, b] = [min(s * 0.08, s * 0.3), max(s * 0.08, s * 0.3)]
      c.folds([a, 0.6, 0.0], [b, 0.92, 0.2], (x, y) => -0.022 * bell(abs(x) - 0.158 - 0.1 * (0.8 - y), 0.02) * ease(0.6, 0.7, y) * ease(0.92, 0.84, y))
      fold(c, [min(s * 0.05, s * 0.32), 0, -0.45], [max(s * 0.05, s * 0.32), 0.62, 0.2], [[0.09, 0.56], [0.06, 0.36], [-0.03, 0.17], [-0.2, 0.09]], { axes: [2, 1], high: 0.016, deep: 0.018, wide: 0.028, shift: -0.042, ends: [0.25, 0.2] })
      c.folds([min(s * 0.12, s * 0.33), 0.62, -0.14], [max(s * 0.12, s * 0.33), 0.86, 0.12], (x, y, z) => 0.012 * ease(-0.011, 0.011, y - 0.69 - 0.12 * z) * ease(0.84, 0.72, y))
    }
    fold(c, [-0.24, 0.1, -0.28], [0.24, 0.98, -0.05], [[-0.12, 0.88], [-0.05, 0.62], [0.01, 0.4], [0.04, 0.2]], { high: 0.012, wide: 0.046, shift: 0.075, ends: [0.3, 0.3] })
    fold(c, [-0.24, 0.1, -0.28], [0.24, 0.98, -0.05], [[0.15, 0.84], [0.1, 0.6], [0.05, 0.42]], { high: 0.01, wide: 0.04, shift: 0.066, ends: [0.3, 0.4] })
  }
  c.floor(0)
  const o = { ridge: 0.0024, deep: 0.88, open: 1, wide: 0.95, long: 0.94, tip: 0.86, bone: 1.1, hollow: 0.6, lips: 1.1 }
  const skins = [c.skin(q.body * 3.6), ...portrait(o, fine, { at: [0, 1.178, -0.026], turn: [-0.6, -0.42, 0], size: 1.13, neckTo: [-0.004, 1.03, -0.046], neck: 0.05, broad: 1.07, flare: 0.5 }, (h) => {
  ears(h, 1.1, 0.0125)
  const crop = (x, y, z) => {
    const f = ease(-0.02, 0.05, z)
    return -0.08 + (0.08 + 0.066) * f - 0.25 * abs(x) * f
  }
  hair(h, { thick: 0.0065, line: crop, lock: (x, y, z) => (fine ? 0.0013 * sin(x * 190 + 3 * sin(y * 90)) * sin(z * 170 + y * 120) : 0) })
  }, q.hair)]
  skins.push(hand({ wrist: [-0.09, 0.765, 0.24], way: [0.32, 1, 0.18], palm: [1, -0.25, 0.1], bend: 0.08, side: -1, spread: 0.03, thumb: [0.05, 0.1], size: 0.94, cuff: 0.025 }, q.hand))
  skins.push(hand({ wrist: [0.12, 0.712, 0.262], way: [-0.5, 0.12, 0.8], palm: [0.1, 1, 0.05], bend: 0.1, side: 1, spread: 0.05, thumb: [0.3, 0.2], size: 0.94, cuff: 0.03 }, q.hand))
  return joined(skins)
}

// ------------------------------------------------------------------ the eagle

// The relief on the lettering wall: an eagle in profile stands on the rim of a round
// shield and grips a sword that points up. In metres, the wall is z = 0; the outlines are
// drawn on a sheet of 505 by 680 that "at" lays on the wall.
export function eagle(fine) {
  const at = (a, b, ...rest) => [(a - 328) * 0.0026, (358 - b) * 0.0027, ...rest]
  const c = new Cloth([-0.74, -1.0, -0.13], [0.74, 1.0, 0.42], fine ? 0.0165 : 0.042)
  c.least = c.cell * 0.9
  // Things that swell out of the wall inside an outline: height "h", rounded over "r".
  const swell = (sheet, h, r, k = 0.012, floor = 0) => {
    const line = round(sheet.map((q) => at(...q))), of = (i) => line.map((q) => q[i])
    c.press([min(...of(0)) - 0.02, min(...of(1)) - 0.02, -0.06], [max(...of(0)) + 0.02, max(...of(1)) + 0.02, 0.4], (x, y, z) => {
      const d = within(line, x, y)
      return max(-d, (z - floor - h * (1 - exp(-max(d, 0) / r))) * 0.8, -0.03 - z)
    }, { k })
  }
  const hub = at(238, 540)
  c.press([-0.7, -0.97, -0.06], [0.25, 0, 0.12], (x, y, z) => {
    const d = hypot(x - hub[0], y - hub[1])
    return max(d - 0.41, z - 0.05 - 0.016 * bell(d - 0.378, 0.024), -0.03 - z)
  }, { k: 0.006 })
  // The sword: a blade with a ridge that sinks into the wall at its point.
  const blade = at(247, 20)
  c.press([-0.34, -0.36, -0.06], [-0.08, 0.95, 0.14], (x, y, z) => {
    const a = abs(x - blade[0])
    return max((a - 0.086 * (1 - clamp((y - 0.42) / 0.5) ** 2.6)) * 0.8, -0.36 - y, z - (0.098 - 0.62 * a) * ease(1.02, 0.3, y) - 0.012, -0.03 - z)
  }, { k: 0.006 })
  c.slab(at(252, 487, 0.085), [0.2, 0.03, 0.036], 0.01, { k: 0.008 })
  c.limb(at(243, 495, 0.1), at(241, 590, 0.1), 0.042, 0.037, { k: 0.008 })
  c.egg(at(241, 596, 0.1), [0.072, 0.042, 0.055], { k: 0.01 })
  // Tail, legs, body, neck and head, wing: from the wall outwards.
  c.slab(at(503, 648, 0.04), [0.165, 0.122, 0.075], 0.006, { k: 0.006 })
  c.chain([at(385, 545, 0.13, 0.105), at(320, 552, 0.15, 0.075), at(280, 540, 0.155, 0.05)], { k: 0.035 })
  c.chain([at(405, 590, 0.1, 0.09), at(390, 640, 0.11, 0.055), at(382, 660, 0.105, 0.045)], { k: 0.035 })
  for (let i = 0; i < 3; i++) {
    c.chain([at(285, 524 + i * 13, 0.165, 0.026), at(250, 518 + i * 15, 0.175, 0.026), at(222, 522 + i * 15, 0.14, 0.017)], { k: 0.01 })
    c.chain([at(385, 662, 0.13 - i * 0.036, 0.03), at(358, 664, 0.135 - i * 0.04, 0.025), at(340, 674, 0.125 - i * 0.04, 0.015)], { k: 0.012 })
  }
  swell([[247, 335], [272, 298], [340, 292], [410, 306], [470, 350], [530, 420], [562, 490], [560, 570], [520, 610], [430, 600], [365, 560], [300, 500], [260, 440], [244, 385]], 0.25, 0.11, 0.025)
  c.chain([at(361, 205, 0.1, 0.05), at(363, 226, 0.1, 0.071), at(365, 250, 0.1, 0.086), at(369, 285, 0.095, 0.112), at(380, 335, 0.075, 0.142)], { k: 0.03 })
  const wing = [[330, 330], [400, 306], [470, 350], [535, 420], [568, 490], [577, 580], [578, 656], [520, 632], [462, 606], [425, 560], [385, 500], [340, 420]]
  swell(wing, 0.285, 0.085, 0.025)
  // The head has a finer net: round skull, hooked beak, the eye in its hollow under the brow.
  const h = fine ? new Cloth([-0.16, 0.2, -0.05], [0.24, 0.58, 0.26], 0.0088) : c
  h.least = h.cell * 0.9
  h.egg(at(362, 199, 0.105), [0.092, 0.086, 0.086], { k: 0.02 })
  h.limb(at(361, 205, 0.1), at(364, 243, 0.1), 0.08, 0.082, { k: 0.02 })
  h.chain([at(345, 193, 0.118, 0.055), at(326, 189, 0.122, 0.041), at(313, 195, 0.122, 0.026), at(309, 210, 0.118, 0.011)], { k: 0.016 })
  if (fine) {
    h.egg(at(348, 190, 0.186), [0.027, 0.019, 0.017], { k: 0.008, cut: true })
    h.chain([at(334, 183, 0.156, 0.011), at(349, 179, 0.171, 0.0125), at(366, 182, 0.177, 0.009)], { k: 0.012 })
    h.egg(at(348, 190, 0.171), [0.019, 0.014, 0.0155], { k: 0.002 })
  }
  if (fine) {
    c.folds([-0.05, -0.68, 0.085], [0.24, -0.4, 0.34], (x, y) => 0.006 * sin(x * 75 + 2 * sin(y * 50)) * sin(y * 70))
  }
  const skins = [c.skin(0.07, 1)]
  if (fine) skins.push(h.skin(0.03, 1), ...feathers(round(wing.map((q) => at(...q)))))
  return joined(skins)
}

// The lower half of the wing: two rows of short feathers and the long quills below them.
// Each one is a small plate of its own, sunk into the body at its upper end and standing
// clear of it at the round lower end, as the chisel left them.
function feathers(line) {
  const skins = [], high = (x, y) => 0.285 * (1 - exp(-max(within(line, x, y), 0) / 0.085))
  const right = [0.094, -0.012], down = [0.02, -0.112]
  for (let row = 0; row < 3; row++) for (let i = -1; i < 6; i++) {
    const x0 = 0.15 + right[0] * i + down[0] * row, y0 = -0.3 + right[1] * i + down[1] * row
    // The quills go on to the edge of the wing.
    let long = 1.12
    if (row === 2) while (long < 3 && within(line, x0 + down[0] * long + 0.047, y0 + down[1] * long) > 0.022) long += 0.05
    while (long > 0 && within(line, x0 + down[0] * long + 0.047, y0 + down[1] * long) < 0.012) long -= 0.05
    if (long < 0.4) continue
    const position = [], light = [], index = [], across = [-0.5, -0.46, -0.36, -0.13, 0.13, 0.36, 0.46, 0.5], along = [0, 0.03, 0.3, 0.6, 0.86, 0.96, 1]
    for (const b of along) for (const a of across) {
      const reach = b * long * (1 - (row === 2 ? 0.05 : 0.16) * (2 * a) ** 2), x = x0 + (a + 0.5) * right[0] + down[0] * reach, y = y0 + (a + 0.5) * right[1] + down[1] * reach
      const rim = abs(a) === 0.5 || b === 1 || b === 0, edge = ease(0.5, 0.36, abs(a)) * ease(1, 0.9, b)
      position.push(x, y, high(x, y) + (rim ? -0.02 : 0.001 + 0.017 * b * (0.4 + 0.6 * edge) + 0.004 * edge))
      light.push(rim ? 0.45 : 0.8 + 0.22 * edge)
    }
    const n = across.length, m = along.length
    for (let j = 0; j + 1 < m; j++) for (let k = 0; k + 1 < n; k++) { const p = j * n + k; index.push(p, p + n, p + n + 1, p, p + n + 1, p + 1) }
    skins.push(rub({ position, normal: new Array(position.length).fill(0), light, index }, 0))
  }
  return skins
}

export const matenadaranCast = { eagle, mashtots, koryun, roslin, tatevatsi, shirakatsi, khorenatsi, gosh, frik }
for (const f of Object.values(matenadaranCast)) f.stone = rock
export const knead = (name, fine) => matenadaranCast[name](fine)
