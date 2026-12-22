import { band, ledge, casement, row, sides, opening, iron } from './amiryanStone.js'
import { ac } from './amiryanWest.js'

// Use the frontages visible across the pavement. These low-relief pieces
// join the existing street mesh and are culled with their city block.
const gold = 0xe4c188,
  oak = 0x815029,
  pale = 0xe6d6bb,
  stone = 0xbf7e68
function pavilion(b, k, f, w, h, g) {
  const park = b.id === 1077986483,
    wood = b.id === 557591785
  const y = g(0),
    top = Math.min(h - 0.35, 3.06)
  const fascia = park ? 0xb6ad8d : wood ? 0x592e19 : 0x7c4b37
  f.panel(0, Math.min(g(-w / 2), g(w / 2)) - 0.55, h, 0.026, w, fascia, 21)
  if (w < 1.95) return
  const n = Math.max(2, Math.round(w / 1.24)),
    span = w / n
  row(n, w, (x, i) => {
    const frame = wood ? oak : park ? iron : gold
    const lo = g(x)
    const door = i === Math.floor(n / 2)
    const foot = door ? lo + 0.048 : lo + 0.486
    const tint = park ? [0x1d6582, 0xce9821, 0x316090, 0x496749][i % 4] : 0x819493
    f.panel(x, foot, top - 0.146, 0.059, span - 0.063, tint, park && !door ? 21 : 9, 0.74)
    band(f, x, (lo + top) / 2, 0.074, 0.079, top - lo, frame)
    for (const s of sides) band(f, x + s * span * 0.463, (lo + top) / 2, 0.091, 0.068, top - lo, frame)
    for (const line of [foot, top - 0.664, top - 0.171]) band(f, x, line, 0.09, span, 0.078, frame)
    if (door) band(f, x + 0.122, lo + 1.24, 0.137, 0.045, 0.426, pale)
    if (wood && !door) {
      ledge(f, x, lo + 0.54, 0.327, span, 0.928, 0.285, 0xad682f)
      for (let j = -2; j <= 2; j++) band(f, x + j * span * 0.181, lo + 0.534, 0.343, 0.028, 0.823, oak)
      ledge(f, x, lo + 1.014, 0.378, span, 0.082, 0.282, 0x492b1e)
    }
  })
  ledge(f, 0, top - 0.091, 0.511, w + 0.047, 0.229, 0.511, fascia)
  band(f, 0, top - 0.172, 0.531, w + 0.057, 0.031, gold)
  if (park) {
    ledge(f, 0, h - 0.129, 0.583, w + 0.084, 0.244, 0.573, 0xbfb2a0)
    if (w > 3)
      f.quad(
        [
          [-w / 2, 2.378, 1.04],
          [w / 2, 2.378, 1.04],
          [w / 2, 2.83, 0.117],
          [-w / 2, 2.83, 0.117],
        ],
        21,
        k === 6 ? 0xaf3933 : 0xdc9e47,
      )
  } else {
    const depth = wood ? 0.976 : 0.665
    for (let j = 0; j < n * 4; j++) {
      const a = w * (j / (4 * n) - 0.5),
        d = a + w / (4 * n)
      f.quad(
        [
          [a, top, depth],
          [d, top, depth],
          [d, h, 0.031],
          [a, h, 0.031],
        ],
        21,
        j % 2 ? 0xa75e3c : 0xb6724c,
      )
    }
    ledge(f, 0, top - 0.091, depth, w, 0.132, depth, oak)
  }
}
function baghramyan23(b, k, f, w, h, g, busy) {
  const frame = 0x91594b
  f.panel(0, Math.min(g(-w / 2), g(w / 2)) - 0.55, h, 0.026, w, stone, 1)
  ledge(f, 0, h - 0.212, 0.383, w, 0.268, 0.371, pale, 1)
  ledge(f, 0, h - 0.486, 0.257, w, 0.135, 0.24, frame, 1)
  ledge(f, 0, 4.19, 0.222, w, 0.152, 0.208, frame, 1)
  row(7, w - 0.304, (x, i) => {
    const y = g(x)
    if (!busy(x, 1.58)) {
      opening(f, x, y + 0.026, 2.064, 1.294, 1.328, 0.224, 0.217, frame, 0.163)
      f.panel(x, y + 0.16, 2.09, 0.079, 2.478, 0x87969e, 12 + (i % 4))
      for (const s of sides) band(f, x + s * 0.396, 1 + y * 0.51, 0.094, 0.084, 2.11 - y, iron)
      band(f, x, 2.074, 0.109, 2.591, 0.126, iron)
    }
    for (const r of [0, 1]) {
      const sill = 4.84 + 3.747 * r
      if (r) opening(f, x, sill, sill + 1.477, 0.783, 0.639, 0.187, 0.183, frame, 0.144)
      casement(f, x, sill, 1.557, r ? 1.528 : 2.253, 0.083, i + r, pale)
    }
    if (i === 1 || i === 4) ac(f, x + 1.313, 5.035)
  })
}
// The red frontage on Nalbandyan has a raised dark plinth,
// barred basement lights, narrow four-pane windows and pale round columns.
function portico(b, k, f, w, h, g, busy) {
  const foot = 1.623,
    cap = h - 1.472
  const red = 0xd37156
  f.panel(0, 0, h, 0.03, w, red, 1)
  f.panel(0, -0.12, foot, 0.056, w, 0x625956, 22)
  ledge(f, 0, foot, 0.19, w, 0.123, 0.171, 0x82736a, 22)
  const pitch = w / 9
  row(9, w, (x, i) => {
    if (i !== 4) {
      band(f, x, 0.741, 0.085, 1.401, 0.79, iron)
      for (let j = -3; j <= 3; j++) band(f, x + j * 0.169, 0.741, 0.112, 0.044, 0.795, 0x927970)
    } else if (!busy(x, 1.167)) {
      ledge(f, x, 1.71, 0.23, 2.287, 3.45, 0.202, 0x45362e)
      band(f, x, 1.723, 0.257, 1.996, 3.049, 0x312621)
      band(f, x, 1.636, 0.276, 0.044, 3.094, gold)
    }
    for (let j = i === 4 ? 1 : 0; j < 3; j++) {
      const lo = 2.344 + j * 3.476
      casement(f, x, lo, 1.258, 2.447, 0.073, i + j, 0x673828, 0x8d9194)
      band(f, x - 0.278, lo + 1.2, 0.126, 0.062, 2.33, 0x60322a)
      if ((i === 0 && j !== 2) || (i === 6 && j === 1)) ac(f, x + 0.941, lo + 0.013)
    }
  })
  for (const s of sides)
    ledge(f, pitch * 3.514 * s, (cap + foot) * 0.5, 0.426, 0.752, cap - foot, 0.399, pale, 1)
  for (let j = -3; j <= 2; j++) {
    const x = pitch * (j + 0.5)
    for (let i = 0; i < 10; i++) {
      const at = (t, y) => [x + 0.475 * Math.cos(t), y, 0.479 + 0.47 * Math.sin(t)]
      const a = (i * Math.PI) / 10,
        d = ((i + 1) * Math.PI) / 10
      f.quad([at(a, foot), at(a, cap), at(d, cap), at(d, foot)], 1, pale, null, 0.73 + 0.25 * Math.sin(a))
    }
    for (const y of [foot + 0.129, cap - 0.153, cap - 0.399])
      ledge(f, x, y, 0.995, 1.13, 0.211, 0.943, 0xe7d3ae, 1)
  }
  ledge(f, 0, h - 0.741, 1.133, w, 0.383, 1.119, pale, 1)
  ledge(f, 0, h - 1.416, 1.052, w, 0.214, 1.022, 0xe4cca5, 1)
  ledge(f, 0, h - 1.103, 0.928, w, 0.417, 0.917, 0xcfad82, 1)
}
export function approachFront(b, k) {
  if ([1077986481, 1077986483, 557591785].includes(b.id)) return pavilion
  if (b.id === 476074573 && k === 0 && b.pts[0].z < 2250) return baghramyan23
  if (b.id === 412964768 && k === 0) return portico
}
