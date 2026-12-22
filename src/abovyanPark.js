// The two shops at Abovyan 36/2 are separated by a café passage and a
// narrow, taller infill. Wall indices follow the individual mapped rings.
import { band, ledge, row, sides, casement, iron, linen } from './amiryanStone.js'

export const chemist = 351705142,
  takeaway = 1314265237,
  pickup = 1314265236,
  clinic = 810156169
const silver = 0xc8c9c4,
  pewter = 0x858888,
  petrol = 0x345160,
  navy = 0x1d335c
const skin = (f, w, h, g, tone) => {
  const y = Math.min(g(-w / 2), g(w / 2))
  f.panel(0, y - 0.29, h, 0.039, w, tone, 21)
  band(f, 0, y + 0.141, 0.066, w, 0.356, 0x595756)
  row(Math.ceil(w / 1.32), w, (u) => band(f, u, (h + y) / 2, 0.051, 0.015, h - y, pewter))
  for (let t = y + 0.642; t < h - 0.3; t += 0.569) band(f, 0, t, 0.055, w, 0.014, pewter)
  ledge(f, 0, h - 0.082, 0.136, w, 0.138, 0.207, silver)
}
function screen(f, x, w, y, top, n, color, glow = false) {
  f.panel(x, y, top, 0.092, w, 0x222629, 21)
  row(
    n,
    w - 0.086,
    (u, i) => {
      const a = (w - 0.086) / n
      f.panel(u, y + 0.047, top - 0.052, 0.105, a - 0.05, color, glow ? 9 : 8)
      band(f, u - a / 2, (top + y) / 2, 0.128, 0.039, top - y, 0x313838)
      if (glow && i % 2 === 0) band(f, u, top - 0.232, 0.129, a * 0.65, 0.033, 0xffe5a7)
    },
    x,
  )
  band(f, x, top - 0.609, 0.132, w, 0.049, 0x384147)
}
function doors(f, x, y, w) {
  screen(f, x, w, y, y + 2.499, 2, petrol)
  for (const s of sides) ledge(f, x + s * 0.098, y + 1.171, 0.215, 0.042, 0.558, 0.105, linen)
  ledge(f, x, y + 0.039, 0.314, w + 0.173, 0.082, 0.254, pewter)
}
function cross(f, x, y, d) {
  for (const [a, b] of [
    [0.314, 0.931],
    [0.931, 0.314],
  ])
    ledge(f, x, y, d, a, b, 0.158, 0x28b846)
  for (const [a, b] of [
    [0.081, 0.697],
    [0.697, 0.081],
  ])
    band(f, x, y, d + 0.007, a, b, 0x9bf769)
}
function dispenser(f, x, w, color) {
  ledge(f, x, 1.079, 0.551, w, 2.158, 0.489, color)
  band(f, x, 1.22, 0.568, w * 0.82, 1.673, 0x323b42)
  band(f, x, 1.536, 0.579, w * 0.648, 0.455, 0x78979e)
  band(f, x, 0.848, 0.581, w * 0.551, 0.089, 0x101925)
  band(f, x, 1.019, 0.581, w * 0.411, 0.08, 0xcabe9b)
}
export function streetPharmacy(b, k, f, w, h, g) {
  skin(f, w, h, g, silver)
  if (k === 0) return // blind wall shared with the adjacent two-storey shop
  if (k === 1) {
    screen(f, -2.156, 5.867, 0.351, 2.927, 4, petrol)
    doors(f, 2.211, 0, 1.864)
    for (let i = 0; i < 3; i++) band(f, 4.426, 2.187 + i * 0.103, 0.121, 1.277, 0.062, pewter)
  }
  if (k === 2) {
    screen(f, 0, w - 0.3, 0.186, 3.031, 5, 0x3d7398)
    band(f, 0, 1.418, 0.142, w - 0.3, 0.232, navy)
    for (const s of sides) ledge(f, s * (w / 2 - 0.16), 1.91, 0.215, 0.213, 3.792, 0.173, silver)
    cross(f, 0.241, 3.448, 0.272)
  }
  if (k !== 3) return
  screen(f, -3.693, 4.255, 0.084, 3.032, 4, 0x476481)
  doors(f, -3.565, 0, 1.671)
  cross(f, -3.627, 3.475, 0.312)
  band(f, -3.683, 0.321, 0.141, 4.366, 0.315, navy)
  // The pay terminals stand on the seam between the blue and bronze glass.
  screen(f, 2.468, 6.521, 0.077, 3.124, 6, 0x91735c, true)
  doors(f, 2.296, 0, 1.824)
  ledge(f, 2.376, 3.172, 0.614, 6.637, 0.168, 0.568, 0x3e464b)
  row(9, 6.251, (x) => band(f, x, 3.132, 0.637, 0.197, 0.056, 0xffd38d), 2.376)
  dispenser(f, -1.309, 0.699, 0x1b5783)
  dispenser(f, -0.532, 0.713, 0x227555)
  for (const x of [-5.857, -1.751, 5.803]) ledge(f, x, 1.563, 0.227, 0.166, 3.208, 0.178, silver)
}
export function parkGrill(b, k, f, w, h, g) {
  skin(f, w, h, g, silver)
  if (k === 4) {
    screen(f, 0, w - 0.196, 0.04, 4.874, 4, 0x6f5b44, true)
    doors(f, 0.144, 0, 1.812)
    // Chestnut canopy with an exposed underside and striped valance.
    const half = w / 2 - 0.035
    f.quad(
      [
        [-half, 2.961, 0.112],
        [half, 2.961, 0.112],
        [half, 2.697, 1.13],
        [-half, 2.697, 1.13],
      ],
      21,
      0x9c4a2a,
    )
    ledge(f, 0, 2.58, 1.14, w - 0.07, 0.248, 0.061, 0x843d24)
    row(19, w - 0.14, (x) => band(f, x, 2.484, 1.158, 0.141, 0.062, 0xe4ad71))
    for (const x of [-half + 0.152, half - 0.152]) {
      ledge(f, x, 1.302, 1.032, 0.101, 2.604, 0.102, iron)
      ledge(f, x, 1.26, 0.242, 0.191, 2.468, 0.189, 0x673e2c)
    }
    band(f, 0, 5.481, 0.117, 4.913, 0.773, 0x52463c)
    row(13, 4.714, (u) => band(f, u, 5.455, 0.133, 0.085, 0.289, 0xbc9c6f))
  } else if (k === 0 || k === 1) {
    screen(f, 0, w - 0.3, 3.946, h - 0.753, Math.ceil(w / 1.78), 0x6c7571)
    if (k === 1) doors(f, 0, 0, 1.728)
  }
}
export function glassShop(b, k, f, w, h, g) {
  skin(f, w, h, g, 0xd2d0ca)
  if (k === 3) {
    screen(f, 0, w - 0.29, 0.08, 3.317, 4, 0x385464)
    doors(f, -0.96, 0, 1.777)
    const x = -0.96
    band(f, x, 1.522, 0.151, 1.684, 0.166, 0x8a4068)
    ledge(f, 0, 3.564, 0.273, w - 0.09, 0.413, 0.201, 0xe9e4df)
    // Preserve the strip above the glazing without advertising a closed tenant.
    for (let j = 0; j < 9; j++) band(f, -1.139 + 0.287 * j, 3.597, 0.288, 0.214, 0.052, 0xbfa59d)
  }
  if (k === 2) screen(f, 0.103, w - 0.574, 0.189, 3.277, 6, petrol)
  if (k === 1) {
    doors(f, 0.54, 0, 1.538)
    for (let i = 0; i < 7; i++) band(f, -1.771, 1.544 + i * 0.081, 0.128, 1.036, 0.044, pewter)
  }
}
const basalt = 0xaea097,
  slate = 0x373a3f
export function clinicWall(b, k, f, w, h, g, busy) {
  const y = Math.min(g(-w / 2), g(w / 2))
  f.panel(0, y - 0.27, h, 0.037, w, basalt, 21)
  ledge(f, 0, h - 0.149, 0.285, w, 0.211, 0.248, 0xbcb1a2)
  if (k !== 1) {
    row(k === 3 ? 6 : 4, w - 0.992, (x, i) => {
      for (let j = 0; j < 3; j++) {
        if (j === 0 && busy(x, 1.11)) continue
        casement(f, x, j ? 3.64 + (j - 1) * 3.167 : g(x) + 0.933, 1.706, 2.106, 0.091, i, slate, 0x748691)
      }
    })
    return
  }
  const a = -6.27
  f.panel(0, y - 0.155, 3.541, 0.068, w, 0xa89b8d, 21)
  for (let j = -13; j < 8; j++) {
    const t = 3.046 - j * 0.538
    band(f, 0, t, 0.071, w, 0.017, 0x79685c)
    row(13, w, (u) => band(f, u, t - 0.266, 0.074, 0.012, 0.53, 0x79685c), 0.247 * (j % 2))
  }
  row(7, w - 0.27, (x, i) => {
    for (const t of [3.955, 7.214]) {
      casement(f, x, t, 1.651, 2.179, 0.114, i, slate, 0x7a8891)
      ledge(f, x, t - 0.072, 0.249, 1.925, 0.121, 0.177, basalt)
    }
    if (x > -2) screen(f, x, 2.388, g(x) + 0.271, 2.827, 2, 0x64717b)
  })
  ledge(f, 0, 3.338, 0.316, w, 0.145, 0.252, slate)
  const step = g(a)
  doors(f, a, step, 2.185)
  for (const s of sides) ledge(f, a + s * 1.193, (step + 3.235) / 2, 0.26, 0.154, 3.235 - step, 0.19, slate)
  screen(f, a, 2.194, step + 2.508, 3.166, 2, 0x44484c)
  ledge(f, a, 3.12, 0.714, 2.708, 0.149, 0.653, slate)
  ledge(f, a + 2.207, 2.722, 0.197, 0.201, 0.24, 0.148, linen)
  band(f, a + 2.207, 2.745, 0.21, 0.157, 0.113, 0xb43933)
  // Dark metal return beside the entrance with a projecting ID plate.
  ledge(f, a - 2.439, (step + 2.799) / 2, 0.251, 2.158, 2.799 - step, 0.197, slate)
  row(7, 2.035, (u) => band(f, u, 1.289, 0.278, 0.038, 2.908, 0x23262c), a - 2.439)
  ledge(f, a - 2.185, 1.821, 0.349, 0.995, 1.074, 0.099, 0x5b5e5d)
  for (const s of sides) band(f, a - 2.185 + s * 0.461, 1.821, 0.36, 0.021, 1.002, silver)
  for (const j of [0, 1]) band(f, a - 2.185, 1.323 + j, 0.36, 0.935, 0.021, silver)
}
export const parkAddress = (id) => id === chemist || id === pickup || id === takeaway || id === clinic
export function parkLabels(id, k, put, y) {
  if (id === chemist && k === 2) {
    put('apothecary', -1.504, y + 3.423, 2.446, 0.441, 0.129)
    put('apteka', 1.892, y + 3.434, 1.982, 0.419, 0.131)
  }
  if (id === chemist && k === 3) {
    put('apteka', -2.085, y + 3.475, 1.554, 0.365, 0.133)
    put('apothecary', -4.984, y + 3.475, 1.625, 0.393, 0.133)
    put('drinks', 2.387, y + 3.598, 3.47, 0.53, 0.132)
  }
  if (id === clinic && k === 1) {
    put('inadentHy', -3.752, y + 1.903, 1.794, 0.465, 0.139)
    put('inadent', -3.752, y + 1.423, 1.825, 0.463, 0.139)
    put('clinicPlate', -3.422, y + 2.695, 1.372, 0.279, 0.142)
    put('clinicID', -8.455, y + 1.832, 0.871, 0.623, 0.369)
  }
}
