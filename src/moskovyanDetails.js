import { frame } from './sites.js'
import { hedgeMaterial } from './hedge.js'
import { elevation } from './elevation.js'
import { Stone } from './stonework.js'
import { decal, box, cyl, orb, solid, label, mat, shade, PI } from './engine.js'
import {
  gateLine,
  poetBed,
  schoolFlight,
  arcades,
  schoolSpruces,
  schoolYard,
  scienceHouse,
  loft,
  loftDoor,
  loftSteps,
} from './moskovyanWalk.js'

const sides = [-1, 1],
  basalt = 0x89766b,
  ochre = 0xe9b98e,
  trim = 0xdeb891,
  iron = 0x302b29
function passage(f, { length, r }) {
  const spring = 3.512,
    crown = spring + r,
    top = 20.3,
    s = 22
  const arch = (i, d, z) => [d * Math.cos((i * PI) / s), spring + d * Math.sin((i * PI) / s), z]
  // A barrel vault between the surveyed wings. The mapped drive stays open.
  for (let j = 0; j < s; j++) {
    const u = arch(j, r, 0),
      v = arch(j + 1, r, 0)
    f.quad([u, v, arch(j + 1, r, -length), arch(j, r, -length)], 1, 0x837469, null, 0.76)
    for (const z of [0, -length]) {
      const a = arch(j, r, z),
        b = arch(j + 1, r, z)
      f.quad([a, b, [b[0], crown + 0.33, z], [a[0], crown + 0.33, z]], 22, basalt)
    }
  }
  for (let s of sides) {
    const u = s * (r + 0.041)
    f.box(0x705f57, u, spring / 2, -length / 2, 0.128, spring, length)
    for (let y = 0.2; y < spring; y += 0.542) f.box(0x978070, u, y, -length / 2, 0.155, 0.508, length)
    f.box(0xc7a987, u, spring, -length / 2, 0.343, 0.219, length)
    f.box(0x55463f, u, 0.141, -length / 2, 0.179, 0.282, length)
  }
  for (let z of [0, -length]) {
    const e = z === 0 ? f : f.shift(0, z, PI)
    for (let i = 0; i < s; i++)
      e.quad(
        [
          arch(i + 0.017, r, 0.12),
          arch(i + 0.983, r, 0.12),
          arch(i + 0.983, r + 0.279, 0.12),
          arch(i + 0.017, r + 0.279, 0.12),
        ],
        1,
        trim,
      )
    e.panel(0, crown + 0.325, top, 0.022, r * 2 + 0.423, ochre)
    e.box(trim, 0, crown + 0.386, 0.116, r * 2 + 0.594, 0.246, 0.37)
    for (const dx of sides) {
      for (let k = 0; k < 4; k++) {
        let y = crown + 1.145 + k * 3.302
        e.window(dx * 1.372, y, y + 2.096, 1.394, 0.05, k)
        e.box(trim, dx * 1.372, y - 0.065, 0.203, 1.682, 0.155, 0.323)
      }
    }
    e.cornice(r * 2 + 0.51, top - 0.23, 0.694, trim)
  }
  for (const side of sides) f.box(ochre, side * (r + 0.145), 13.397, -length / 2, 0.241, 13.795, length)
  f.box(0x968375, 0, top - 0.126, -length * 0.5, 2 * r + 0.32, 0.239, length)
  for (let j = 0; j < 3; j++) {
    const z = (-length * (j + 0.5)) / 3
    cyl(iron, 0, crown - 0.414, z, 0.023, 0.855)
    cyl(0x634530, 0, crown - 0.869, z, 0.273, 0.122)
    orb(0xffedba, 0, crown - 1.017, z, 0.379, 0.348, 0.379)
  }
  for (const side of sides) {
    f.box(0x67442b, side * 2.336, 0.726, -0.281, 0.103, 1.508, 0.104)
    f.box(0xbca374, side * 2.336, 1.439, -0.278, 0.128, 0.163, 0.127)
  }
  f.sign(label('ԶՈՐՅԱՆ', '#26334a', '#f6f4ec', 4.65), r + 0.83, 2.617, 0.353, 1.536, 0.322)
  f.sign(label('31', '#28364c', '#ffeac6', 1.4), r + 0.83, 2.138, 0.341, 0.51, 0.357)
}
// A tapering post, folded coat and dark metal portrait between the spruces.
// These are all local, static meshes in the same streamed court as the fence.
function monument(f) {
  const z = poetBed,
    metal = 0x484a49,
    dark = 0x303637,
    patina = 0x545859
  f.box(0x6c6157, 0, 0.119, z, 3.51, 0.09, 3.65)
  for (const s of sides) {
    f.box(0xada39a, s * 1.734, 0.18, z, 0.103, 0.2, 3.69)
    f.box(0xada39a, 0, 0.18, z + s * 1.8, 3.49, 0.2, 0.105)
  }
  f.box(0x8e8680, 0, 0.297, z, 0.913, 0.29, 0.823)
  f.box(0x756e6b, 0, 1.138, z, 0.762, 1.447, 0.69)
  f.box(0x615e5b, 0, 1.879, z, 0.719, 0.071, 0.62)
  f.sign(label('Ա. Ս. ՊՈՒՇԿԻՆ', '#756e6b', '#e2bd7b', 5), 0, 1.417, z + 0.352, 0.647, 0.141)
  f.sign(label('1799 – 1837', '#756e6b', '#e2bd7b', 5), 0, 1.273, z + 0.352, 0.433, 0.086)

  const ring = ([y, w, d, v], i) => [Math.sin((i * PI) / 9) * w, y, z + v + Math.cos((i * PI) / 9) * d]
  const form = (levels, tone) => {
    for (let j = 1; j < levels.length; j++) {
      const a = levels[j - 1],
        b = levels[j]
      for (let i = 0; i < 18; i++)
        f.quad([ring(a, i), ring(a, i + 1), ring(b, i + 1), ring(b, i)], 21, tone, null, 0.94)
    }
  }
  form(
    [
      [1.898, 0.278, 0.252, 0],
      [2.05, 0.434, 0.288, 0],
      [2.239, 0.553, 0.259, -0.016],
      [2.323, 0.487, 0.237, -0.016],
      [2.387, 0.291, 0.203, -0.03],
      [2.472, 0.17, 0.173, -0.02],
      [2.548, 0.143, 0.15, -0.022],
    ],
    metal,
  )
  form(
    [
      [2.457, 0.095, 0.134, 0.048],
      [2.512, 0.164, 0.187, 0.036],
      [2.65, 0.213, 0.204, 0.013],
      [2.756, 0.223, 0.206, 0.026],
      [2.923, 0.216, 0.23, 0.013],
      [3.046, 0.113, 0.12, 0.01],
      [3.06, 0.002, 0.002, 0.012],
    ],
    patina,
  )
  for (const s of sides) {
    f.quad(
      [
        [s * 0.298, 2.375, z + 0.108],
        [s * 0.182, 2.49, z + 0.168],
        [-s * 0.084, 2.147, z + 0.323],
        [s * 0.041, 2.071, z + 0.316],
      ],
      21,
      s > 0 ? patina : dark,
    )
    orb(metal, 0.209 * s, 2.65, z + 0.018, 0.081, 0.139, 0.087)
    orb(dark, 0.082 * s, 2.731, z + 0.224, 0.115, 0.045, 0.031, 0, 0, -s * 0.12)
    orb(patina, 0.086 * s, 2.768, z + 0.223, 0.14, 0.045, 0.056, 0, 0, -s * 0.19)
    orb(metal, s * 0.087, 2.337, z + 0.218, 0.187, 0.112, 0.115, 0, 0, s * 0.38)
    orb(dark, 0.178 * s, 2.609, z + 0.129, 0.055, 0.166, 0.063, 0, 0, -s * 0.288)
  }
  orb(patina, 0, 2.684, z + 0.228, 0.078, 0.178, 0.115, -0.31)
  orb(metal, 0, 2.578, z + 0.222, 0.146, 0.036, 0.037)
  for (let i = 0; i < 29; i++) {
    const a = i * 2.39996,
      y = (i + 0.5) / 29,
      r = Math.sqrt(1 - y * y),
      u = Math.sin(a) * r
    orb(
      i % 3 === 0 ? metal : dark,
      u * 0.221,
      2.776 + y * 0.253 + 0.072 * r * Math.cos(a),
      z + 0.222 * r * Math.cos(a) - 0.042,
      0.126,
      0.139,
      0.148,
      0,
      a,
      0.48 * u,
    )
  }
  solid(0, z, 0.936, 0.856, 0.08, 3.062)
  shade(0, 0.166, z, 1.509, 1.461)
}
function schoolFence(f) {
  const stone = 0x928b85
  for (const s of sides) {
    const center = s * 13.82
    f.box(stone, center, 0.427, gateLine, 20.7, 0.848, 0.389)
    f.panel(center, 0.071, 0.834, gateLine + 0.204, 20.69, 0x98928d, 22)
    f.box(0xb1aba5, center, 0.895, gateLine, 20.7, 0.121, 0.472)
    for (let i = 0; i < 6; i++) {
      const u = s * (3.45 + i * 4.138)
      f.box(stone, u, 1.15, gateLine, 0.463, 2.32, 0.481)
      f.box(0xc6bfb5, u, 2.331, gateLine, 0.57, 0.112, 0.568)
      if (i > 0) continue
      // The two leaves are propped open into the courtyard.
      const gate = f.shift(u, gateLine, s * 1.44)
      for (let a = 0; a <= 20; a++) {
        const x = -s * (0.09 + a * 0.151)
        gate.box(iron, x, 1.26, 0, 0.029, 2.287 + 0.22 * Math.cos(a * 0.314), 0.035)
      }
      for (const y of [0.26, 0.88, 2.093]) gate.box(iron, -s * 1.61, y, 0, 3.17, 0.065, 0.057)
      solid(s * 3.226, gateLine - 1.58, 0.507, 3.18, 0, 2.35)
    }
    for (let i = 0; i < 122; i++) f.box(iron, s * (3.51 + i * 0.17), 1.552, gateLine, 0.03, 1.29, 0.036)
    for (const y of [1.08, 1.97]) f.box(iron, center, y, gateLine, 20.69, 0.057, 0.061)
    solid(center, gateLine, 20.813, 0.467, 0, 2.29)
    for (const x of [7.07, 12.816, 19.337]) {
      const u = s * x
      for (let j = 0; j < 4; j++) {
        f.box(0x945139, u, 0.51, gateLine - 0.96 + 0.123 * j, 2.39, 0.061, 0.107)
        f.box(0xaa6240, u, 0.659 + j * 0.112, gateLine - 0.537, 2.39, 0.091, 0.049)
      }
      for (const i of sides) f.box(iron, u + i * 0.905, 0.317, gateLine - 0.74, 0.094, 0.476, 0.399)
      solid(u, gateLine - 0.757, 2.423, 0.541, 0.08, 0.956)
    }
  }
}

function classroom(f) {
  // One aerially traced roof is already part of the streamed building.
  box(mat.floor, 0, 0.018, 9.361, 48.58, 0.124, 18.83, 0xaea9a4, 0, 0, 0, false)
  box(mat.brick, 0, -0.003, 22.93, 48.58, 0.119, 8.528, 0xe0ddca, 0, 0, 0, false)
  for (const s of sides) {
    for (const x of [5.38, 14.33, 23.28]) {
      f.box(0x5f5146, s * x, 0.066, 22.6, 1.19, 0.041, 1.19)
      for (const edge of sides) f.box(0x938980, s * x + 0.595 * edge, 0.089, 22.6, 0.073, 0.081, 1.26)
    }
  }
  for (const { width, depth, top } of schoolFlight) {
    f.box(0x928985, 0, top / 2, depth / 2, width, top, depth)
    f.box(0xb0a6a2, 0, top - 0.027, depth - 0.029, width + 0.025, 0.056, 0.086)
  }
  for (const [u, v] of schoolSpruces) {
    shade(u, 0.145, v, 1.968, 1.785)
    solid(u, v, 0.471, 0.471, 0.08, 2.75)
  }
  for (const s of sides) {
    f.box(0x8b817b, s * 8.52, 0.723, 0.589, 0.438, 1.454, 1.216)
    f.box(0xeee4d9, s * 4.533, 3.008, 0.23, 0.579, 0.882, 0.063)
    f.sign(
      label(
        s < 0 ? 'ԴՊՐՈՑ № 8' : 'ՄՈՍԿՈՎՅԱՆ 17',
        s < 0 ? '#ece1d4' : '#31548c',
        s < 0 ? '#332e2c' : '#ffffff',
        4.8,
      ),
      s * 4.533,
      3.055,
      0.269,
      0.552,
      0.123,
    )
    if (s < 0)
      for (const z of [3.35, 4.31, 5.27]) {
        f.box(0xe4e1d8, s * 13.132, 3.08, z, 0.076, 0.733, 0.866)
        for (let j = 0; j < 7; j++)
          f.box(
            0x847d70,
            s * 13.089,
            3.275 - 0.068 * j,
            z,
            0.012,
            j === 0 ? 0.037 : 0.015,
            0.631 - 0.026 * (j % 3),
          )
      }
  }
  cyl(0xbdbdc3, 12.349, 6.278, 2.184, 0.039, 12.56)
  solid(12.349, 2.184, 0.128, 0.128, 0, 12.5)
  for (const [j, color] of [0xcb1d30, 0x2045aa, 0xf59419].entries()) {
    const pt = (u, t) => [
      12.341 - u * 1.944,
      12.382 - 0.424 * (j + t) - 0.491 * u + 0.109 * Math.sin(u * 6.24),
      2.184 + 0.206 * Math.sin(u * 9.18) + u * 0.495,
    ]
    for (let i = 0; i < 16; i++)
      f.quad([pt(i / 16, 0), pt((i + 1) / 16, 0), pt((i + 1) / 16, 1), pt(i / 16, 1)], 21, color, null, 0.98)
  }
  monument(f)
  schoolFence(f)
}
function gate(f) {
  for (let side of sides) {
    f.box(0x856b55, side * 6.903, 0.247, 3.77, 10.011, 0.509, 0.268)
    for (let i = 0; i < 58; i++) {
      const x = side * (1.953 + i * 0.174)
      f.box(iron, x, 1.054, 3.77, 0.032, 1.382, 0.033)
      if (i % 2 === 0) f.box(iron, x, 1.147, 3.77, 0.147, 0.147, 0.032, 0.7854)
    }
    for (const y of [0.57, 1.552]) f.box(iron, side * 6.866, y, 3.77, 9.971, 0.065, 0.092)
    solid(side * 6.9, 3.77, 9.91, 0.238, 0, 1.664)
  }
}
function shrubStrip(site, x, z, dx, dz, n, h = 0.88) {
  const leaves = hedgeMaterial()
  const local = (x, z) => {
    const p = site.world(x, z)
    return elevation(p.x, p.z) - elevation(site.origin.x, site.origin.z)
  }
  for (let i = 0; i < n; i++) {
    const u = x + dx * i,
      v = z + dz * i,
      y = local(u, v)
    for (let j = 0; j < 3; j++) decal(leaves, u, y + h * 0.51, v, 1.45, h * 1.247, i * 0.359 + (j * PI) / 3)
    // The outside layer runs along the clipped edge of the hedge.
    for (const side of sides) {
      const offset = side * (0.402 + 0.035 * Math.sin(i * 3.713))
      decal(
        leaves,
        u + (dz ? offset : 0),
        y + h * 0.396,
        v + (dx ? offset : 0),
        1.49,
        h * 0.957,
        (dz ? PI / 2 : 0) + Math.sin(i * 1.44) * 0.088,
      )
    }
    if (i % 2 === 0) shade(u, y + 0.022, v, 1.64, 1.59)
  }
}
function kiosk(f) {
  f.sign(label('Café', '#00000000', '#ffebc5', 2.24), -0.548, 1.952, 0.138, 1.787, 0.862)
  for (const s of sides) {
    cyl(iron, 0.742 * s, 3.317, -0.438, 0.035, 0.587)
    f.box(0x8a958d, 2.634 * s, 1.342, 0.092, 0.071, 3.164, 0.125)
  }
  f.box(0x843230, 0, 3.751, -0.433, 2.507, 0.612, 0.161)
  f.sign(label('Ս Ո Ւ Ր Ճ', '#843230', '#fff6da', 4), 0, 3.757, -0.338, 2.41, 0.537)
  // The path continues between two clipped hedges on a slope.
  const datum = elevation(parkKiosk.origin.x, parkKiosk.origin.z)
  for (let j = 0; j < 37; j++) {
    const z = -4.25 + j * 0.63
    const p = parkKiosk.world(-4.26, z)
    const y = elevation(p.x, p.z) - datum
    box(mat.floor, -4.26, y - 0.016, z, 2.58, 0.13, 0.643, 0xd0c1ab, 0.019, 0, 0, false)
    if (j % 7 === 2 && j > 7) {
      cyl(iron, -2.953, y + 0.31, z, 0.047, 0.602)
      cyl(0xfff4de, -2.953, y + 0.632, z, 0.072, 0.18)
      cyl(iron, -2.953, y + 0.739, z, 0.078, 0.04)
    }
  }
  shrubStrip(parkKiosk, -2.689, 0.65, 0, 0.81, 19)
  shrubStrip(parkKiosk, -5.834, 0.65, 0, 0.81, 19)
  shrubStrip(parkKiosk, -1.827, 1.11, 0.716, 0, 7, 0.72)
}
function plazaStand(f) {
  f.box(0xa9a295, 0, 0.154, 2.397, 7.222, 0.307, 0.251)
  shrubStrip(parkStand, -3.15, 1.796, 0.728, 0, 5, 1.236)
  shrubStrip(parkStand, 3.303, 1.65, 0.785, 0, 3, 1.051)
  for (const x of [-2.57, -1.63, -0.69, 0.25]) f.box(0x888b77, x, 0.565, 1.996, 0.032, 0.731, 0.242)
  for (let i = 0; i < 14; i++) f.box(0x946243, 3.681, 1.707, -0.296 - i * 0.585, 0.109, 3.432, 0.534)
}
function redBand(f) {
  for (const u of [-11.81, -5.86, 1.95, 6.314, 10.623]) shrubStrip(parkKitchen, u, 1.289, 0.808, 0, 4, 0.952)
  f.sign(label('KFC', '#b32124', '#fff7ed', 2.77), 10.241, 3.654, 0.682, 2.416, 0.814)
  f.sign(label('Kentucky Fried Chicken', '#b32124', '#fff7ed', 11.45), -0.75, 3.667, 0.682, 7.323, 0.622)
  for (let j = 0; j < 3; j++) {
    const x = 8.942 + j * 1.73
    f.box(0x90928a, x, 4.971, -2.86, 1.582, 1.369, 1.241)
    for (let n = 0; n < 8; n++) f.box(0x5f615f, x, 4.555 + 0.106 * n, -2.216, 1.22, 0.037, 0.085)
  }
}
const parkKiosk = frame(-5545.4, 2755.8, Math.atan2(4.2, 3.4))
const parkStand = frame(-5452.75, 2846.35, Math.atan2(4.7, 5.3))
const parkKitchen = frame(-5471.95, 2831.65, Math.atan2(19.3, 21.9))
function loftFront(f) {
  const x = loftDoor,
    top = loftSteps.at(-1).top,
    stone = 0xe6cbb4,
    dark = 0x635e5d
  for (const { run, top: h } of loftSteps) {
    f.box(0x8f877e, x - run + 0.161, h / 2, 1.485, 0.323, h, 2.442)
    f.box(0xb6ada0, x - run + 0.151, h - 0.021, 1.485, 0.343, 0.041, 2.46)
  }
  f.box(dark, x, top / 2, 1.39, 3.774, top, 2.78)
  for (const s of sides) {
    f.box(stone, x + s * 1.632, 2.992, 2.494, 0.452, 3.761, 0.459)
    f.box(dark, x + s * 1.641, 1.222, 2.495, 0.49, 0.201, 0.49)
    f.box(iron, x + s * 0.87, 2.884, 0.409, 0.089, 3.53, 0.114)
    f.box(0x91a1a0, x + s * 0.448, 2.79, 0.323, 0.867, 3.34, 0.105)
    f.box(0xd1c6a7, x + s * 0.115, 2.141, 0.487, 0.033, 0.615, 0.063)
  }
  f.box(iron, x, 2.792, 0.411, 0.08, 3.343, 0.154)
  f.box(iron, x, 3.661, 0.423, 1.987, 0.107, 0.11)
  f.box(stone, x, 4.971, 1.392, 3.812, 0.235, 2.814)
  f.box(dark, x, 5.105, 1.411, 3.973, 0.073, 2.901)
  // The entrance is glazed on the front and reached from the side.
  for (let i = 0; i < 16; i++) {
    const at = (i, y = false) => {
      const a = (PI * i) / 16
      return [x + 1.421 * Math.cos(a), y ? 4.895 : 3.939 + 0.862 * Math.sin(a), 2.733]
    }
    const a = at(i),
      b = at(i + 1)
    f.quad([a, at(i, true), at(i + 1, true), b], 1, stone)
    f.quad([a, b, [b[0], top, 2.689], [a[0], top, 2.689]], 9, 0x9bafb6)
  }
  for (const s of [-1, 1]) f.box(iron, x + s * 0.703, 2.842, 2.734, 0.049, 3.39, 0.06)
  f.box(iron, x, 3.921, 2.753, 2.836, 0.049, 0.067)
  f.box(dark, x - 3.014, 0.646, 2.736, 2.521, 0.354, 0.176, 0.462)
}
export function moskovyanDetails(build, material) {
  const site = (frame, name, draw) =>
    build(frame, name, () => {
      const stone = new Stone(material, false, 0, (x, z) => ({ x, z }))
      draw(stone.frame(0, 0))
      stone.finish(name)
    })
  return [
    ...arcades.map((a) => site(a.site, 'Զորյան · Մոսկովյան 31', (f) => passage(f, a))),
    site(parkKiosk, 'Մոսկովյան 6/3', kiosk),
    site(parkStand, 'Մոսկովյան 17/4', plazaStand),
    site(parkKitchen, 'Մոսկովյան 17/3', redBand),
    site(schoolYard, 'Ալ. Պուշկինի անվան դպրոց', classroom),
    site(scienceHouse, 'Գիտնականների տուն', gate),
    site(loft, 'Մոսկովյան 3Ա', loftFront),
  ]
}
