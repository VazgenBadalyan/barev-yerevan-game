// Komitas and the approach from Barekamutyun. Dress the avenue and
// its visible corner returns. Keep the quieter courtyard treatments.
import { ledge, band, row } from './amiryanStone.js'
import { ac } from './amiryanWest.js'

import { addressSigns, avenueBlock } from './komitasBlocks.js'
import { stoneWall, stoneSigns } from './komitasStone.js'
import { junctionWall, junctionReturn, junctionSigns } from './komitasJunction.js'
import { dress } from './frontDress.js'

const sharedSigns = [
  ['ԹԱՐՄ ՀԱՑ', '#743f2c', '#fff2bf', 13],
  ['ԱՌԱՏ  •  ՄԱՐԿԵՏ', '#91322e', '#fffcea', 14],
  ['ԴԵՂԱՏՈՒՆ  +', '#197654', '#fffdf5', 20],
  ['ՍՈՒՐՃ  /  COFFEE', '#30302b', '#ffdf99', 12],
  ['ՄՐԳԵՐ', '#445536', '#fff5da', 14],
  ['ԾԱՂԻԿՆԵՐ', '#bda59a', '#342520', 17],
  ['ՀԱԳՈՒՍՏ', '#302939', '#efe0ce', 16],
  ['ԳՐԱՏՈՒՆ', '#345266', '#fff4d8', 18],
  ['ԱՐԱԳ ՍՆՈՒՆԴ', '#bc4c20', '#fff3d0', 12],
  ['ՕՊՏԻԿԱ', '#eee8df', '#2c4748', 17],
  ['ՀՐՈՒՇԱԿԵՂԵՆ', '#622d38', '#f8e7bf', 13],
  ['ԿՈՇԻԿ', '#372925', '#edd2a1', 15],
]
export const komitasSigns = [...sharedSigns, ...addressSigns, ...stoneSigns, ...junctionSigns]
// Guide segments in metres relative to the map origin. Check wall direction
// as well as distance so that storefronts do not wrap around to courtyards.
const axes = [
  [-1991, -1663, -1700, -1820],
  [-1700, -1820, -508, -2449],
  [-508, -2449, 837, -2350],
  [-1864, -1414, -1696, -1824],
]
export function komitasFace(b, k) {
  const p = b.pts[k]
  if (p.x < -8090 || p.x > -5060 || p.z < 422 || p.z > 1690) return false
  if (junctionReturn(b.id, k)) return true
  const q = b.pts[(k + 1) % b.pts.length]
  const vx = (q.x - p.x) * b.profile.sign,
    vz = (q.z - p.z) * b.profile.sign,
    w = Math.hypot(vx, vz)
  if (w < 4.5 || b.h < 3.25 || /garage|shed|industrial|school|church/.test(b.profile.use)) return false
  const x = (p.x + q.x) / 2 + 6000,
    z = (p.z + q.z) / 2 - 3000
  for (const [a, c, u, v] of axes) {
    const dx = u - a,
      dz = v - c
    const t = Math.max(0, Math.min(1, ((x - a) * dx + (z - c) * dz) / (dx * dx + dz * dz)))
    const ex = a + t * dx - x,
      ez = c + t * dz - z
    const d = Math.hypot(ex, ez)
    if (d < 9 || d > (b.profile.en === 'Komitas Avenue' ? 62 : 39)) continue
    if (ez * vx - ex * vz > 0.75 * w * d) return true
  }
  return false
}
const soot = 0x353332,
  plaster = 0xe1d5c3,
  concrete = 0xaaa39b
const walls = [0xc89686, 0xcca785, 0xd6bb9a, 0xaf8074, 0xd7b8a0, 0xb39a85]
const infill = [0xb6a390, 0xa67768, 0xd2c2a6, 0x8a7565, 0xbcb6ab, 0x896354]
function balcony(f, x, y, width, step, seed, modern) {
  const enclosed = !modern && seed % 7 < 4
  const z = enclosed ? 0.859 : 0.988
  const edge = modern ? plaster : concrete
  ledge(f, x, y + 0.084, z, width, 0.172, z - 0.03, edge)
  if (enclosed) {
    const rim = seed % 2 ? 0xd7d2c7 : 0x644d42
    ledge(f, x, y + step * 0.49, z - 0.057, width - 0.065, step * 0.98, z - 0.114, infill[seed % 6])
    f.panel(x, y + 0.89, y + step - 0.297, z - 0.031, width - 0.29, 0x93989b, 6 + (seed % 6))
    for (const k of [-1, 0, 1])
      band(f, x + k * width * 0.265, y + (step + 0.6) / 2, z - 0.018, 0.055, step - 1.11, rim)
    band(f, x, y + 0.881, z, width - 0.06, 0.107, rim)
    if (seed % 9 === 0) ac(f, x - width * 0.237, y + 0.516, z + 0.382)
    return
  }
  f.panel(x, y + 0.16, y + step - 0.086, 0.069, width - 0.066, modern ? 0x665751 : 0x644941, 21)
  f.panel(x, y + 0.244, y + step - 0.298, 0.083, width * 0.762, 0xb7aa9e, 6 + (seed % 6))
  band(f, x, y + 0.654, z - 0.029, width - 0.075, 0.71, modern ? 0x55616b : seed % 4 ? 0x735f54 : 0x92705c)
  band(f, x, y + 1.106, z, width, 0.054, soot)
  for (const sign of [-1, 1]) band(f, x + sign * width * 0.464, y + 0.67, z, 0.056, 0.942, soot)
  if (!modern && seed % 3 === 0) {
    band(f, x, y + 1.48, z - 0.087, width, 0.023, 0x342f28)
    for (let j = 0; j < 3; j++)
      band(
        f,
        x + (j - 1) * width * 0.22,
        y + 1.222,
        z - 0.074,
        width * 0.181,
        0.533,
        [0xeae1cb, 0x6a859b, 0xb9604c][(j + seed) % 3],
      )
  }
}

export function komitasWall(b, k, f, top, grade, busy, letter) {
  const { front, floors } = b.profile
  return dress(f, null, { id: b.id, front: k === front, floors, grade }, () => drawWall(b, k, f, top, grade, busy, letter))
}
function drawWall(b, k, f, top, grade, busy, letter) {
  if (avenueBlock(b, k, f, top, grade, busy, (i, ...args) => letter(sharedSigns.length + i, ...args))) return
  const start = sharedSigns.length + addressSigns.length
  if (stoneWall(b, k, f, top, grade, busy, (i, ...args) => letter(start + i, ...args))) return
  if (junctionWall(b, k, f, top, grade, busy, (i, ...args) => letter(start + stoneSigns.length + i, ...args)))
    return
  const base = top - b.h,
    w = f.width
  const seed = (Math.abs(b.id) * 13 + 7 * k) % 997
  const floors = Math.max(1, Math.min(Math.floor(b.h / 2.66), b.profile.floors || Math.round(b.h / 3.33)))
  const high = floors >= 8
  const modern = floors >= 12 || (high && seed % 4 === 0)
  const tone = modern ? 0xe0c8ad : high ? 0xc3b7a7 : walls[seed % walls.length]
  const trim = modern ? 0x655851 : high ? 0xaca49a : 0xe5cba8
  const sill = base + Math.min(3.93, b.h - 0.16 - (floors - 1) * 2.53)
  f.panel(
    0,
    Math.min(grade(-w / 2), grade(w / 2)) - 0.42,
    top,
    0.018,
    w,
    tone,
    modern || high ? 25 : seed % 3 === 0 ? 27.17 : 1,
  )
  ledge(f, 0, top - 0.11, 0.367, w + 0.06, 0.232, 0.355, trim)
  if (floors > 1) {
    const step = (top - sill - 0.119) / (floors - 1)
    const bays = Math.max(1, Math.round(w / (high ? 4.24 : 3.61))),
      span = w / bays
    row(bays, w, (x, i) => {
      const bay = (i + seed) % (high ? 4 : 5),
        loggia = floors > 2 && (bay === 1 || (bay === 2 && high))
      if (high && !modern) band(f, x - span * 0.493, (sill + top) / 2, 0.046, 0.037, top - sill, 0x82786e)
      if (modern && bay === 0) band(f, x, (sill + top) / 2, 0.049, span * 0.841, top - sill, trim)
      for (let j = 0; j < floors - 1; j++) {
        const y = sill + j * step,
          mix = (seed + i * 93 + j * 19 + i * j * 31) % 101
        if (loggia) balcony(f, x, y, span * 0.924, step, mix, modern)
        else {
          const pane = span * (modern ? 0.628 : high ? 0.577 : 0.476),
            lo = y + step * (modern ? 0.133 : 0.253),
            hi = y + step * 0.847
          f.panel(x, lo - 0.086, hi + 0.084, 0.067, pane + 0.176, mix % 4 ? plaster : soot, 21)
          f.panel(x, lo, hi, 0.088, pane, 0xb1a498, 6 + (mix % 6))
          band(f, x, lo - 0.066, 0.138, pane + 0.299, 0.088, trim)
          if (!modern && mix % 9 === 1) ac(f, x + span * 0.326, lo - 0.316, 0.46)
        }
      }
      if (loggia) ledge(f, x, top - 0.178, 1.014, span * 0.96, 0.15, 1, trim)
    })
    if (high || !modern)
      for (let j = 1; j < floors - 1; j++) band(f, 0, sill + j * step, 0.052, w, 0.061, trim)
  }
  const count = Math.max(1, Math.floor(w / 5.1)),
    span = w / count
  if (floors <= 2) {
    // Shallow metal eaves over the rows of small shops.
    ledge(f, 0, top - 0.039, 0.678, w, 0.171, 0.646, seed % 2 ? 0x615953 : 0x625e5a)
    if (floors === 2 && w > 9) {
      ledge(f, 0, sill - 0.095, 1.136, w, 0.223, 1.116, 0x514c49)
      row(Math.ceil(w / 2.2), w, (u) => f.panel(u, sill - 0.19, sill - 0.125, 1.144, 1.392, 0xffecd6, 31))
    }
  }
  const fascia = floors === 1 ? top - 0.158 : sill - 0.061
  ledge(f, 0, fascia, 0.573, w, 0.163, 0.558, high ? concrete : trim)
  row(count, w, (x, i) => {
    const y = grade(x),
      s = (seed + 7 * i) % sharedSigns.length
    const h = Math.min(fascia - y - 0.131, 3.47)
    if (busy(x, span / 2 - 0.067) || h < 2.47) return
    const width = span - 0.28
    const glass = y + h - 0.721
    f.panel(x, y - 0.12, y + h, 0.051, width, soot, 21)
    f.panel(x, y + 0.134, glass, 0.079, width - 0.22, 0xf7e6c9, komitasSigns[s][3])
    for (const u of [-0.26, 0.015, 0.252])
      band(f, x + width * u, (glass + y) / 2, 0.11, 0.071, glass - y, soot)
    if (s === 1 || s === 4 || s === 5 || s === 2) {
      // Stacked displays behind the glazing. Warm produce bins, cooler
      // shelves for pharmacies. The existing shop atlas covers the other bays.
      const palette =
        s === 2
          ? [0x84b8bb, 0xefe9d7, 0x7099b2, 0xc4dbc8]
          : s === 5
            ? [0x8b1e29, 0xe49c89, 0x4e742f, 0xb75562]
            : [0xb74a23, 0xcc9027, 0x6d8a39, 0x9c3227]
      for (const sign of [-1, 1]) {
        const u = x + sign * width * 0.315
        for (let j = 0; j < 3; j++) {
          const level = y + 0.46 + j * 0.371
          row(
            4,
            width * 0.291,
            (v, l) => band(f, v, level, 0.116, width * 0.064, 0.264, palette[(l + 3 * j + (sign + 1)) % 4]),
            u,
          )
          band(f, u, level - 0.109, 0.128, width * 0.298, 0.091, 0x695243)
        }
      }
      if (s === 2) {
        f.panel(x + 0.85, y + 1.28, y + 1.96, 0.134, 0.212, 0x42ec93, 31)
        f.panel(x + 0.85, y + 1.515, y + 1.725, 0.137, 0.664, 0x42ec93, 31)
      }
    }
    if ((i + seed) % 5 === 0 && s !== 2) {
      for (let l = 0; l < 9; l++) band(f, x, glass - (l + 0.5) * 0.143, 0.137, width - 0.202, 0.132, 0x928b81)
    }
    letter(s, x, y + h - 0.344, Math.min(4.77, width - 0.061), 0.631, 0.195)
    if ((i + seed) % 3 === 1 || s === 4 || s === 5) {
      const color = [0x872932, 0x2e5947, 0xb46034][s % 3]
      ledge(f, x, glass - 0.032, 1.143, width, 0.139, 1.077, color)
      band(f, x, glass - 0.138, 1.157, width, 0.082, plaster)
    }
  })
}
