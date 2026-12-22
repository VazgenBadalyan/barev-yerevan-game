// Photographed storefronts on two different sides of the block. See ABOVYAN.md.
// Fine details live in the host façade batch and the common sign atlas.
import { band, ledge, row, sides, iron, casement } from './amiryanStone.js'
import { wall, curtain, topRail } from './assemblyFronts.js'
import { bakeryRow, bakeryX, restaurant, terraceSeats } from './moskovyanLane.js'
import { ac } from './amiryanWest.js'

const lintel = 0xbfa68a,
  dark = 0x342b28,
  cream = 0xe1ccac,
  wood = 0x71412e
const white = 0xeeeae2,
  steel = 0x838887,
  zinc = 0x999797,
  rust = 0x8f462e,
  brass = 0xc39852

export function laneSigns(id, k, sign) {
  if (id === bakeryRow && k === 0) {
    sign('courtyardHy', bakeryX, 2.971, 3.33, 0.388, 0.301)
    sign('courtyardBread', bakeryX + 0.196, 2.562, 2.939, 0.361, 0.312)
  }
  if (id === restaurant && k === 1) sign('vella', -2.579, 1.991, 2.28, 0.744, 0.248)
}

function grille(f, x) {
  for (const y of [0.108, 1.085, 1.717, 2.309]) band(f, x, y, 0.412, 0.958, 0.036, rust)
  row(6, 1.095, (u) => ledge(f, u, 1.194, 0.408, 0.032, 2.286, 0.046, rust), x)
}

// Pair of open sliding grilles, light metal door and a little blue open sign.
function bakery(f, x) {
  ledge(f, x, 1.579, 0.116, 5.099, 3.154, 0.101, 0xe5b9ae)
  for (const s of sides) {
    ledge(f, x + 2.423 * s, 1.59, 0.184, 0.219, 3.18, 0.135, lintel)
    band(f, x + s * 1.582, 1.211, 0.217, 0.127, 2.365, lintel)
    const u = x + s * 1.907
    ledge(f, u, 2.294, 0.339, 0.079, 0.138, 0.254, dark)
    ledge(f, u, 2.143, 0.389, 0.142, 0.214, 0.169, dark)
    band(f, u, 2.061, 0.408, 0.089, 0.043, white)
    grille(f, x + s * 1.043)
  }
  for (const y of [2.854, 2.948, 3.158]) ledge(f, x, y, 0.205, 5.164, 0.066, 0.176, 0xcca692)
  ledge(f, x, 1.219, 0.166, 3.111, 2.384, 0.122, dark)
  f.panel(x, 0.074, 2.378, 0.194, 3.064, 0xf4dcc0, 14, 0.791)
  for (const s of sides) {
    const u = x + s * 0.487
    band(f, u, 1.169, 0.239, 0.079, 2.305, white)
    ledge(f, u, 1.038, 0.349, 0.04, 0.293, 0.146, white)
    for (let j = 0; j < 3; j++)
      band(
        f,
        x + s * (0.694 + 0.167 * j),
        1.425 + j * 0.037,
        0.248,
        0.105,
        0.131,
        [brass, white, 0x477673][j],
      )
  }
  for (const y of [0.121, 0.258, 2.295]) band(f, x, y, 0.248, 1.005, y === 0.258 ? 0.238 : 0.084, white)
  band(f, x, 1.168, 0.256, 0.362, 0.18, 0x26365e)
  for (let i = 0; i < 2; i++) band(f, x, 1.125 + i * 0.085, 0.268, 0.261, 0.019, 0xd9e3f1)
  ledge(f, x, 0.046, 0.514, 3.164, 0.092, 0.492, steel)
  ledge(f, x, 0.032, 0.911, 1.027, 0.059, 0.409, 0x96532e)
  for (const s of sides) ledge(f, x + s * 2.045, 0.183, 0.222, 0.824, 0.366, 0.144, steel)

  ledge(f, x, 2.769, 0.275, 3.399, 0.813, 0.174, dark)
  band(f, x - 1.457, 2.556, 0.296, 0.333, 0.314, 0xcee2c5)
  for (const s of sides) ledge(f, x + s * 0.294, 3.418, 0.077, 0.052, 0.574, 0.139, dark)
  ac(f, x, 3.769, 0.233)
  ledge(f, x + 0.474, 3.276, 0.188, 0.041, 0.697, 0.07, dark)
  ledge(f, x - 2.558, 1.604, 0.222, 0.127, 3.207, 0.126, steel)
  for (const y of [0.615, 2.706]) band(f, x - 2.558, y, 0.229, 0.205, 0.052, zinc)
}

export function shopStrip(b, k, f, w, h, g) {
  wall(f, w, h, g, 0x816755, 27.14)
  if (k !== 0) return
  bakery(f, bakeryX)
  const glass = bakeryX + 4.35
  curtain(f, glass, 0.104, 3.373, 2.487, 0.236, 4, 0x77999b, white)
  ledge(f, glass, 2.775, 0.613, 3.55, 0.26, 0.61, 0xbac2bd)
  ledge(f, glass, 0.058, 0.558, 3.651, 0.116, 0.546, 0xb0a497)
  for (const s of sides) ledge(f, glass + s * 1.289, 1.28, 0.317, 0.035, 2.408, 0.082, white)

  // Unseen service bays continue the pitch of the visible metal storefront.
  const a = glass + 1.835,
    span = w / 2 - a
  row(
    10,
    span,
    (u, i) => {
      const size = span / 10 - 0.223
      const tint = [0x797f78, 0x716761, 0x938c80, 0x828687, 0x455f56][i % 5]
      ledge(f, u, 1.281, 0.152, size, 2.561, 0.149, tint)
      if (i === 1 || i === 6) {
        curtain(f, u, 0.187, size - 0.234, 2.091, 0.197, 3, 0x948b7b, 0xb9bab1)
      } else {
        for (let j = 0; j < 12; j++) band(f, u, 0.158 + j * 0.192, 0.176, size - 0.098, 0.02, 0x545150)
        band(f, u, 1.283, 0.188, 0.038, 2.539, iron)
        ledge(f, u + 0.118, 1.069, 0.25, 0.074, 0.204, 0.086, dark)
      }
      ledge(f, u, 2.769, 0.409, size + 0.186, 0.117, 0.405, i % 3 ? zinc : wood)
    },
    a + span / 2,
  )
}

function setting(f, x) {
  // Two seats run parallel to the kerb, leaving the narrow lane open.
  const d = 0.709
  ledge(f, x, 0.749, d + 0.318, 0.882, 0.078, 0.631, dark)
  ledge(f, x, 0.36, d + 0.071, 0.132, 0.718, 0.13, iron)
  ledge(f, x, 0.052, d + 0.194, 0.422, 0.091, 0.399, iron)
  for (const s of sides) {
    const u = x + s * 0.774
    ledge(f, u, 0.473, d + 0.244, 0.503, 0.083, 0.482, 0x825337)
    ledge(f, u + s * 0.211, 0.735, d + 0.237, 0.067, 0.384, 0.462, 0x947259)
    for (const i of sides)
      for (const j of sides) ledge(f, u + i * 0.19, 0.239, d + j * 0.182 + 0.02, 0.042, 0.475, 0.04, dark)
    ledge(f, x + s * 0.264, 0.811, d + 0.113, 0.252, 0.031, 0.22, white)
    ledge(f, x + s * 0.161, 0.864, d - 0.106, 0.088, 0.143, 0.081, 0xb7b0a2)
  }
  ledge(f, x, 0.865, d + 0.039, 0.081, 0.148, 0.088, brass)
}

function vella(f, w) {
  ledge(f, 0, 1.494, 0.127, w, 3.023, 0.118, cream)
  for (const x of [-8.546, -4.923, -0.76, 1.319, 5.096, 8.662])
    ledge(f, x, 1.536, 0.186, 0.108, 3.077, 0.143, 0xceb699)
  for (const x of [-6.778, 3.236, 6.976]) {
    ledge(f, x, 1.372, 0.206, 3.13, 2.701, 0.181, wood)
    f.panel(x, 0.132, 2.611, 0.236, 2.914, 0xe7c49b, x < 0 ? 12 : x < 4 ? 14 : 8, 0.73)
    for (const s of sides) band(f, x + s * 0.556, 1.369, 0.258, 0.052, 2.472, wood)
    band(f, x, 2.26, 0.266, 3.031, 0.047, lintel)
  }
  // Keep the surveyed door clear, with a brass tablet beside the lettering.
  ledge(f, -4.299, 1.697, 0.243, 0.49, 0.407, 0.134, brass)
  for (let j = 0; j < 3; j++) band(f, -4.299, 1.628 + j * 0.071, 0.26, 0.345, 0.019, 0x704323)
  ledge(f, -2.579, 1.991, 0.217, 2.382, 0.805, 0.135, cream)
  for (const x of terraceSeats) setting(f, x)
  for (const x of [-4.52, 4.984]) {
    const a = x - 4.107,
      b = x + 4.107
    f.quad(
      [
        [a, 3.049, 0.171],
        [a, 2.628, 1.252],
        [b, 2.628, 1.252],
        [b, 3.049, 0.171],
      ],
      21,
      0x957056,
    )
    ledge(f, x, 2.585, 1.27, 8.238, 0.149, 0.078, 0x704b35)
    for (const s of sides) ledge(f, x + s * 3.974, 2.616, 1.24, 0.052, 0.057, 1.173, iron)
  }
}

// Number 7 adjoins number 9. The photo documents the restaurant at ground level only.
export function restaurantWall(b, k, f, w, h, g, busy) {
  wall(f, w, h, g, 0xc39678, 27.29)
  if (k === 1) vella(f, w)
  const n = Math.max(1, Math.round(w / 3.07))
  row(n, w - 0.773, (x, i) => {
    for (let j = k === 1 ? 1 : 0; j < 3; j++) {
      if (!j && busy(x, 1.05)) continue
      const balcony = k === 1 && j === 1 && (i === 0 || i === 4)
      const y = j * 3.346 + (balcony ? 0.239 : 0.901)
      casement(f, x, y, 1.628, balcony ? 2.363 : 1.795, 0.167, i + j, j + i === 3 ? wood : white)
      if (balcony) {
        ledge(f, x, y - 0.073, 0.81, 2.463, 0.172, 0.82, cream)
        topRail(f, x, y, 0.779, 2.369)
      }
    }
  })
  ledge(f, 0, 3.179, 0.272, w, 0.164, 0.289, cream)
  ledge(f, 0, h - 0.358, 0.398, w, 0.206, 0.406, cream)
  if (k === 0) ac(f, -w * 0.212, 6.436)
}
