import { band, ledge } from './amiryanStone.js'

// The side of Saryan 12 above the steps, after the opening pictures of 2025: a
// tall dark stone wall with a level coping, the big air conditioners standing on
// it, and the plain ochre house with its projecting upper floors behind.
const ochre = 0xf4d6ac,
  stone = 0x5b6068,
  cope = 0x55514f,
  walnut = 0x6f4227,
  coping = 9.6,
  over = 12.75,
  proud = 0.3

function slit(f, x, lo, hi, w, z, rail) {
  f.panel(x, lo - 0.07, hi + 0.07, z, w + 0.16, walnut, 21, 0.8)
  f.panel(x, lo, hi, z + 0.02, w, 0x9db4c2, 7, 0.7)
  if (w > 0.8) band(f, x, (lo + hi) / 2, z + 0.04, 0.05, hi - lo, walnut)
  if (!rail) return
  for (const y of [lo + 0.08, lo + 0.88]) ledge(f, x, y, z + 0.16, w + 0.12, 0.05, 0.05, 0x4d5862)
  for (let i = 0; i < 6; i++) band(f, x + (w + 0.06) * (i / 5 - 0.5), lo + 0.48, z + 0.15, 0.03, 0.8, 0x4d5862)
}
function cooler(f, x, w, h) {
  const y = coping + 0.14,
    z = proud + 0.22
  ledge(f, x, y + h / 2, z, w, h, z - 0.04, 0xd9dad4)
  ledge(f, x, y + h + 0.05, z - 0.06, w * 0.7, 0.1, 0.36, 0xb9bcb8)
  // the dark grid of the fan side
  const gx = x + w * 0.16,
    gw = w * 0.6
  f.panel(gx, y + 0.18, y + h - 0.16, z + 0.02, gw, 0x343a3f, 21)
  for (let i = 1; i < 5; i++) band(f, gx + gw * (i / 5 - 0.5), y + h / 2 + 0.01, z + 0.04, 0.02, h - 0.36, 0x8d9294)
  for (let i = 1; i < 5; i++) band(f, gx, y + 0.18 + ((h - 0.34) * i) / 5, z + 0.04, gw, 0.02, 0x8d9294)
}
export function saryanSide(b, k, f, w, h) {
  f.panel(0, -0.67, h, 0.036, w, ochre, 1)
  if (k === 1) {
    // the narrow slanting corner towards the street
    ledge(f, 0, 1.4, 0.1, w, 4.1, 0.07, stone, 32)
    ledge(f, 0, 3.52, 0.14, w, 0.14, 0.11, cope)
    slit(f, 0, 6.1, 8, 0.7, 0.05)
    slit(f, 0, 13.4, 15.3, 0.7, 0.05)
    return
  }
  const top = h - 0.35
  ledge(f, 0, (over + top) / 2, 0.5, w, top - over, 0.47, ochre, 1)
  ledge(f, 0, (coping - 0.67) / 2, proud, w, coping + 0.67, proud - 0.03, stone, 32)
  ledge(f, 0, coping + 0.05, proud + 0.06, w + 0.06, 0.14, proud + 0.02, cope)
  // uphill is on the left when one looks at this wall from the steps
  for (const x of [-5.6, -1.2, 3.4]) slit(f, x, 13.45, 15.45, 0.72, 0.52, true)
  for (const [x, wide] of [[-3.9, 0.95], [1.9, 0.95], [5.9, 0.95]]) slit(f, x, 10.35, 12, wide, 0.05)
  cooler(f, -2.2, 1.25, 1.25)
  cooler(f, 0.2, 1.5, 1.6)
  cooler(f, 3.7, 1.5, 1.7)
  // the dark opening next to the street, with pipes inside
  // (leaning by a centimetre: the city puts glass into an upright dark panel of this
  // size, see frontDress.js)
  f.quad([[4.45, 5, proud + 0.02], [6.95, 5, proud + 0.02], [6.95, 7.35, proud + 0.035], [4.45, 7.35, proud + 0.035]], 21, 0x3b3735)
  ledge(f, 5.7, 7.42, proud + 0.08, 2.7, 0.14, 0.08, cope)
  for (const [y, c] of [[6.85, 0x4f6a5c], [6.6, 0x6b6e6a]]) band(f, 5.7, y, proud + 0.04, 2.5, 0.07, c)
  // rain water has left pale marks below the coping
  for (const [x, lo, wide] of [[-5.9, 8.5, 0.07], [-3.1, 7.9, 0.11], [-2.6, 8.3, 0.06], [1.1, 8, 0.09], [2.4, 8.6, 0.06]])
    f.panel(x, lo, coping - 0.03, proud + 0.02, wide, 0x8b8786, 21, 0.9)
  // a slack cable from the coolers to the opening
  let last = null
  for (let i = 0; i <= 8; i++) {
    const u = i / 8,
      p = [-2 + u * 6.3, 8.9 - 0.9 * u - 2 * u * (1 - u)]
    if (last) f.quad([[last[0], last[1] - 0.02, proud + 0.04], [p[0], p[1] - 0.02, proud + 0.04], [p[0], p[1] + 0.02, proud + 0.04], [last[0], last[1] + 0.02, proud + 0.04]], 21, 0x9a948c)
    last = p
  }
  ledge(f, w / 2 - 0.32, h / 2 - 0.3, 0.62, 0.13, h - 0.7, 0.12, 0xc9c3b5)
}
