import { label, mat, cyl, orb, shade, PI, paint, flat } from './engine.js'
import { northDining } from './northPlan.js'
import { cafeGuests } from './tamanyan.js'

const dark = 0x282529,
  wood = 0x76452b,
  cream = 0xffedcf,
  brass = 0xd6af6d
const cafes = {
  COFIX: [0x262528, 'COFIX', 'COFFEE  •  BAKERY'],
  '202°F': [0x2d3035, '202°F', 'SPECIALTY COFFEE'],
  'IN TEMPO': [0x3b493a, 'In Tempo', 'CAFFÈ  •  CUCINA'],
  SEGAFREDO: [0x95212a, 'Segafredo', 'ZANETTI  •  ESPRESSO'],
  SORRISO: [0x8e3833, 'Sorriso', 'GELATO ARTIGIANALE'],
}
const shops = {
  GEOX: 0x2b2625,
  ECCO: 0x433833,
  iSTORE: 0x312e2b,
  BOSS: 0x211f20,
  'EMPORIO ARMANI': 0x1c1e20,
  'MASSIMO DUTTI': 0x1e2639,
  'BURGER KING': 0xc7471d,
}
function awning(f, w, c, d, mark) {
  const a = w / 2,
    reach = 1.486
  f.quad(
    [
      [-a, 2.889, reach],
      [a, 2.889, reach],
      [a, 3.42, d],
      [-a, 3.42, d],
    ],
    21,
    c,
  )
  for (const k of [-1, 1]) {
    const g = f.shift(k * (a - 0.058), 0.5 * (reach + d), PI / 2)
    g.box(dark, 0, 3.117, 0, Math.hypot(reach - d, 0.531), 0.043, 0.04, -Math.atan2(0.531, reach - d), false)
    g.box(dark, 0, 2.86, 0, reach - d, 0.045, 0.045, 0, false)
  }
  f.box(c, 0, 2.743, reach, w, 0.297, 0.054)
  f.box(brass, 0, 2.606, reach + 0.029, w, 0.021, 0.015, 0, false)
  f.sign(label(mark, '#0000', '#fff3d6', 10), 0, 2.751, reach + 0.038, Math.min(w - 0.37, 2.13), 0.204)
}
function bistro(f, guests) {
  const q = f.shift(1.44, 1.56, PI / 2)
  const [x, z] = q.point(0, 0)
  shade(x, 0.012, z, 2.18, 0.91, q.yaw)
  cyl(dark, x, 0.42, z, 0.046, 0.82)
  cyl(wood, x, 0.789, z, 0.383, 0.071)
  cyl(brass, x, 0.759, z, 0.395, 0.024)
  for (const k of [-1, 1]) {
    const u = 0.705 * k
    q.box(0xb78a65, u, 0.455, 0, 0.451, 0.079, 0.454)
    for (const j of [-1, 1]) {
      q.box(dark, u + k * 0.198, 0.467, j * 0.19, 0.034, 0.923, 0.036, k * 0.052)
      q.box(dark, u - k * 0.195, 0.213, j * 0.19, 0.034, 0.449, 0.036, -k * 0.093)
    }
    for (let j = 0; j < 4; j++) q.box(wood, u + k * 0.218, 0.702 + j * 0.065, 0, 0.069, 0.052, 0.47)
    const [a, b] = q.point(0.194 * k, 0.06)
    cyl(cream, a, 0.843, b, 0.112, 0.018)
    cyl(cream, a, 0.896, b, 0.055, 0.088)
    cyl(0x2a1712, a, 0.943, b, 0.048, 0.009)
  }
  guests.table(q, 0, 0)
}
function gelato(f, x) {
  const colors = [0xffc46d, 0x9cad6a, 0x643720, 0xe58a85, 0xffebcb, 0x91374b]
  f.box(0xb7aca3, x, 0.468, 0.681, 1.45, 0.864, 0.75)
  f.box(0x682d29, x, 0.499, 1.06, 1.4, 0.636, 0.044)
  f.sign(label('Sorriso', '#0000', '#fff1d1', 4), x, 0.497, 1.088, 1.03, 0.279)
  for (let i = 0; i < 6; i++) {
    const u = x + (i - 2.5) * 0.225
    f.box(0x827769, u, 0.911, 0.682, 0.212, 0.057, 0.634)
    for (let j = 0; j < 3; j++) {
      const [a, b] = f.point(u, 0.472 + j * 0.202)
      orb(colors[i], a, 0.953, b, 0.102, 0.083 + (j % 2) * 0.034, 0.12)
    }
    f.box(cream, u, 1.039, 1.034, 0.186, 0.067, 0.016)
  }
  for (const k of [-1, 1]) f.box(brass, x + k * 0.699, 1.093, 1.07, 0.031, 0.46, 0.037)
  f.box(brass, x, 1.302, 0.959, 1.449, 0.044, 0.278)
  f.box(mat.bulb, x, 1.266, 0.92, 1.413, 0.022, 0.08)
}
function shelves(f, w, d, tech) {
  for (const k of [-1, 1]) {
    const mid = w * k * 0.34,
      span = w * 0.28
    f.box(0x42332d, mid, 1.503, d, span, 2.49, 0.092)
    for (let j = 0; j < 4; j++) {
      const y = 0.51 + j * 0.582
      f.box(tech ? cream : wood, mid, y, d + 0.153, span, 0.062, 0.263, 0, false)
      f.box(mat.bulb, mid, y - 0.037, d + 0.219, span - 0.09, 0.014, 0.029, 0, false)
      for (const side of [-1, 1]) {
        const u = mid + span * 0.219 * side
        if (tech) {
          f.box(dark, u, y + 0.174, d + 0.16, 0.164, 0.294, 0.033)
          f.panel(u, y + 0.051, y + 0.296, d + 0.179, 0.14, side === 1 ? 0x508bb2 : 0xc97d68, 21)
        } else {
          const tint = [0xae693d, 0x262122, 0xf1dcc0, 0xb99572][(j + side + 2) % 4]
          f.box(cream, u, y + 0.071, d + 0.163, 0.331, 0.058, 0.125)
          f.box(tint, u, y + 0.13, d + 0.163, 0.328, 0.094, 0.125)
          f.box(tint, u + k * 0.079, y + 0.186, d + 0.163, 0.168, 0.087, 0.119, k * 0.1)
        }
      }
    }
  }
}
// Narrow brass vitrines frame the larger illuminated clothing displays.
function fashion(f, w, d) {
  for (const k of [-1, 1]) {
    const x = k * 0.342 * w,
      span = 0.266 * w
    f.box(0x47352d, x, 1.003, d + 0.075, span, 1.386, 0.091)
    f.box(0xc4ad95, x, 0.428, d + 0.241, span, 0.219, 0.378)
    for (const s of [-1, 1])
      f.box(brass, x + s * span * 0.486, 1.51, d + 0.358, 0.021, 2.423, 0.038, 0, false)
    for (let i = 0; i < 2; i++) {
      const y = 0.556 + i * 0.56
      const tint = [0x833525, 0x231e20, 0xc59465][(i + k + 1) % 3]
      f.box(0xb0966d, x, y, d + 0.241, span, 0.034, 0.366)
      f.box(mat.bulb, x, y + 0.013, d + 0.416, span, 0.016, 0.018)
      f.box(tint, x, y + 0.154, d + 0.261, 0.422, 0.262, 0.164)
      f.box(tint, x, y + 0.219, d + 0.353, 0.399, 0.097, 0.021)
      f.box(brass, x, y + 0.173, d + 0.37, 0.059, 0.051, 0.015)
      for (const s of [-1, 1]) f.box(tint, x + s * 0.107, y + 0.331, d + 0.31, 0.022, 0.16, 0.021, s * 0.296)
      f.box(tint, x, y + 0.403, d + 0.31, 0.192, 0.023, 0.022)
    }
    f.box(dark, x, 1.694, d + 0.24, span, 0.049, 0.371)
    f.box(mat.bulb, x, 2.634, d + 0.227, 0.254, 0.038, 0.109)
  }
}
function fascia(name) {
  const serif = /ARMANI|DUTTI/.test(name)
  return flat(0xffffff, {
    transparent: true,
    alphaTest: 0.18,
    map: paint(768, 125, (c) => {
      c.font = serif
        ? '78px Georgia, serif'
        : /Tempo|Sorriso|Segafredo/.test(name)
          ? 'italic 90px Georgia, serif'
          : 'bold 84px Arial, sans-serif'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillStyle = '#fffbec'
      c.fillText(name, 384, 66, 745)
    }),
  })
}
export function avenueRetail() {
  const guests = cafeGuests(null),
    used = new Set(),
    letters = new Map()
  function front(f, title, w, h, d, paintSign) {
    const spot = northDining.find((q) => Math.hypot(q.u - f.x, q.v - f.z) < 0.29)
    const name = spot?.title ?? title,
      cafe = cafes[name]
    if (!spot && (!shops[name] || !paintSign || w < 2.6))
      return (!!cafe && name !== 'SEGAFREDO') || (name === 'SEGAFREDO' && f.z > 300)
    if (spot && used.has(spot)) return true
    const [c, mark, sub] = cafe ?? [shops[name], name, name]
    const coffee = !!cafe,
      burger = name === 'BURGER KING'
    const cover = coffee || burger || name === 'MASSIMO DUTTI'
    const z = d + 0.24
    if (spot) used.add(spot)
    const gap = Math.min(0.785, w * 0.194)
    for (const k of [-1, 1]) {
      f.box(dark, w * 0.488 * k, h * 0.5, z, 0.101, h, 0.182)
      f.box(dark, gap * k, 1.39, z + 0.094, 0.067, 2.78, 0.152)
      f.box(brass, 0.093 * k, 1.29, z + 0.185, 0.033, 0.554, 0.059, 0, false)
      f.box(mat.bulb, k * 0.337 * w, 2.724, z + 0.12, w * 0.231, 0.04, 0.121)
    }
    f.box(dark, 0, 2.793, z + 0.098, w, 0.101, 0.231)
    f.box(c, 0, h - 0.38, z, w, 0.801, 0.259)
    if (!letters.has(mark)) letters.set(mark, fascia(mark))
    f.sign(
      letters.get(mark),
      0,
      h - 0.377,
      z + 0.141,
      Math.min(w - 0.21, Math.max(3.1, mark.length * 0.341)),
      0.546,
    )
    if (cover) awning(f, w - 0.071, c, z + 0.026, sub)
    if (spot) {
      bistro(f, guests)
      if (name === 'SORRISO') gelato(f, -1.392)
      else {
        f.box(wood, -1.352, 0.581, 0.46, 0.923, 1.114, 0.429)
        f.box(cream, -1.352, 1.171, 0.46, 1.009, 0.083, 0.508)
        f.sign(label(sub, '#222826', '#fff3c6', 6), -1.352, 1.956, z + 0.161, 1.12, 0.227)
        for (let i = -1; i <= 1; i++) {
          const [a, b] = f.point(-1.352 + 0.236 * i, 0.476)
          cyl(i === 0 ? cream : brass, a, 1.305, b, 0.081, 0.214)
          cyl(dark, a, 1.416, b, 0.083, 0.027)
        }
      }
    } else if (!burger) {
      if (['GEOX', 'ECCO', 'iSTORE'].includes(name)) shelves(f, w, z, name === 'iSTORE')
      else fashion(f, w, z)
      for (const k of [-1, 0, 1]) {
        f.box(dark, k * w * 0.346, h + 0.02, z + 0.19, 0.089, 0.112, 0.458)
        f.box(mat.bulb, k * w * 0.346, h - 0.036, z + 0.383, 0.122, 0.043, 0.128)
      }
    }
    return true
  }
  return { front, update: guests.update }
}
