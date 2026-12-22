import { rowFront } from './nalbandyanFronts.js'
const dark = 0x433533,
  wood = 0x63412f,
  cream = 0xf4debd,
  iron = 0x323134
const sides = [-1, 1]
function arcade(q, w, h, stores, t) {
  const { panel, block, strip, arch, sash, balcony, frieze, bar } = t
  const bay = w / q.bays,
    base = 4.69,
    trim = q.trim
  const scale = (h - base) / 15.61
  frieze(trim)
  panel(0x928172, 0, -0.12, base, 0.024, w, 22)
  strip(trim, base, 0.241, 0.5)
  strip(0x846456, base - 0.26, 0.135, 0.34)
  strip(0xad8569, h - 3.37, 0.174, 0.505)
  for (let i = 0; i < q.bays; i++) {
    const x = bay * (i + 0.5) - w / 2,
      r = Math.min(2.24, bay * 0.413)
    if (!stores(x, 1.21)) {
      arch(x, 0.088, 2.674, Math.min(1.31, bay * 0.322), 1.224, 0xbfa084, 12 + (i % 4), 0.236)
      if (i % 3 === 0) t.door(x, 1.87, 2.654, wood, 0.165)
    }
    if (q.pattern[i] === 'G') {
      const low = base + 0.227,
        spring = base + 6.28 * scale
      // Double-height loggias, each with two cantilevered stone rails.
      arch(x, low, spring, r, r, trim, 9, 0.305)
      panel(0x46342b, x, low, spring, 0.254, r * 2 + 0.025)
      for (let j = 0; j < 2; j++) {
        const y = low + j * 3.47 * scale
        panel(0x9f8974, x, y + 0.14, y + 2.571, 0.27, 1.727, 6 + ((j + i) % 5), 0.52)
        block(wood, x, y + 1.3, 0.334, 0.071, 2.455, 0.096)
        balcony(x, y + 0.096, 2 * r + 0.18, trim, 0.685, true)
        block(0x8f7056, x, y - 0.057, 0.536, 2 * r + 0.325, 0.148, 0.581)
      }
      for (let side of sides) {
        const u = x + side * (r + 0.104)
        for (const dx of [-0.107, 0.087])
          block(trim, u + dx, (low + spring) / 2, 0.398, 0.181, spring - low, 0.257)
        for (let j = 0; j < 3; j++)
          block(trim, u, spring - 0.288 + j * 0.139, 0.317, 0.44 + 0.081 * j, 0.13, 0.587 + 0.051 * j)
      }
      for (let k = 0; k < 14; k++) {
        const a = (k * Math.PI) / 14,
          b = ((k + 1) * Math.PI) / 14,
          d = r + 0.302
        bar(
          trim,
          x + d * Math.cos(a),
          spring + d * Math.sin(a),
          x + d * Math.cos(b),
          spring + d * Math.sin(b),
          0.328,
          0.135,
          0.236,
        )
      }
      for (const j of [-1, 0, 1]) arch(x + r * 0.639 * j, h - 5.84, h - 4.57, r * 0.243, 0.57, trim, 7, 0.126)
    } else {
      for (let k = 0; k < 3; k++) {
        const y = base + (0.759 + 3.304 * k) * scale
        if (k === 0) sash(x, y, y + 2.271, 1.492, trim, i)
        else arch(x, y, y + 1.536, 0.736, 0.791, trim, 6 + ((k + i) % 6))
      }
    }
    // Later roof level, deliberately set off from the old stone cornice.
    panel(0x786152, x, h - 3.259, h - 0.711, 0.021, bay)
    sash(x, h - 2.96, h - 1.176, 1.562, 0xa08870, i, 7, wood)
  }
}
function scientists(q, w, h, t) {
  const { panel, block, strip, door, arch, sash, bar } = t
  strip(0x76614d, h - 0.098, 0.209, 0.63)
  strip(q.trim, h - 0.399, 0.346, 0.459)
  strip(0xac8a63, h - 0.741, 0.11, 0.36)
  panel(0xa89071, 0, -0.02, 0.928, 0.042, w, 22)
  for (let k = -2; k <= 2; k++) {
    const x = (k * w) / 5
    if (k === 0) {
      door(0, 2.032, 2.983, dark)
      arch(0, 4.849, 7.514, 1.557, 1.514, cream, 7, 0.31)
      continue
    }
    sash(x, 0.818, 3.36, 1.495, q.trim, k + 2, 7, wood)
    sash(x, 5.176, 7.86, 1.716, q.trim, k + 3, 9, dark)
    block(q.trim, x, 8.123, 0.153, 2.26, 0.179, 0.352)
    if (Math.abs(k) === 2) arch(x, 8.555, 8.695, 0.462, 0.371, q.trim)
  }
  for (const s of sides) {
    for (const dx of [2.591, 3.314]) {
      block(0xcfaa78, s * dx, 4.987, 0.844, 0.56, 8.224, 1.947)
      for (const [y, l, h] of [
        [0.655, 0.842, 0.696],
        [8.811, 0.761, 0.492],
        [9.207, 0.944, 0.287],
      ])
        block(q.trim, s * dx, y, 0.972, l, h, 2.061)
    }
    bar(q.trim, 0, h + 1.18, s * 4.41, h - 0.046, 1.068, 0.246, 2.49)
    for (let k = 0; k < 12; k++)
      block(0xcf9e6b, s * (k + 0.5) * 0.334, h + 0.505 - 0.044 * k, 0.991, 0.354, 1.13 - 0.09 * k, 2.06)
  }
  block(q.trim, 0, h - 0.226, 1, 8.794, 0.573, 2.559)
  block(0x9c754e, 0, 4.371, 1, 6.535, 0.364, 1.981)
  t.balcony(0, 4.5, 5.04, dark, 1.941)
  for (let i = 0; i < 4; i++)
    block(0x8d796a, 0, 0.297 - 0.047 * i, 2.12 + 0.287 * i, 4.71 + i * 0.424, 0.679 - 0.119 * i, 0.331)
}
function highrise(q, w, h, stores, t) {
  const { block, panel, strip } = t
  const bay = w / q.bays
  strip(iron, h - 0.111, 0.222, 0.683)
  for (let i = 0; i < q.bays; i++) {
    const x = (i + 0.5) * bay - w / 2
    if (!stores(x, 1.551)) {
      panel(wood, x, 0.06, 3.034, 0.065, bay - 0.18)
      panel(0xffdaa2, x, 0.238, 2.849, 0.093, bay - 0.377, 12 + (i % 6))
    }
    for (let j = 1; j < 9; j++) {
      const y = j * 3.314,
        open = q.pattern[i] === 'R'
      const rail = j < 5 ? 0x9f4140 : 0xccbeb2
      panel(0x413632, x, y + 0.02, y + 3.22, 0.063, bay - 0.033)
      panel(0xbbb6ae, x, y + 0.19, y + 2.845, 0.085, bay - 0.404, 6 + ((j + i) % 6), 0.683)
      for (let k of [-1, 0, 1]) block(iron, x + k * bay * 0.213, y + 1.403, 0.123, 0.057, 2.814, 0.118)
      block(q.trim, x, y + 0.024, 0.462, bay, 0.177, 1.141)
      block(open ? rail : 0xa89487, x, y + 0.504, 0.91, bay - 0.083, 0.944, 0.116)
      if (open) {
        for (let k = -4; k <= 4; k++)
          block(0x5b4945, x + k * bay * 0.098, y + 0.702, 0.978, 0.041, 0.89, 0.042)
        block(iron, x, y + 1.143, 0.994, bay, 0.061, 0.071)
      } else panel(0xacb9c2, x, y + 0.95, y + 3.14, 0.949, bay - 0.15, 7 + (i % 4))
    }
    block(q.trim, x - bay * 0.5, 16.677, 0.522, 0.201, 26.678, 1.292)
  }
}
function counter(q, w, h, t) {
  const { block, strip, panel, door } = t
  const bay = w / q.bays,
    front = q.primary
  strip(iron, h - 0.153, 0.296, 0.617)
  for (let i = 0; i < q.bays; i++) {
    const x = (i + 0.5) * bay - w / 2
    if (q.pattern[i] === 'd') door(x, 1.46, 2.576, iron)
    else panel(0xefc79f, x, 0.486, 2.671, 0.08, bay - 0.153, 13 + (i % 3))
    if (h > 5) panel(0x97a3a5, x, 3.861, h - 0.545, 0.082, bay - 0.212, 6 + (i % 6))
    block(wood, x - bay * 0.5, h * 0.5, 0.11, 0.115, h, 0.222)
  }
  if (front) t.canopy(0, 2.789, w + 0.12, q.id === 375365230 ? 0x9c2721 : 0x305243, 1.145)
}
export function mosFront(q, w, h, stores, t) {
  if (q.type === 'power' && q.pattern.includes('G')) return arcade(q, w, h, stores, t)
  if (q.type === 'scientists' && q.k === 1) return scientists(q, w, h, t)
  if (q.type === 'highrise' && q.pattern.includes('R')) return highrise(q, w, h, stores, t)
  if (q.type === 'kiosk' && q.id !== 375365230) return counter(q, w, h, t)
  if (q.type === 'office' || q.type === 'loft') {
    const bay = w / q.bays,
      step = h / q.floors
    t.strip(q.trim, h - 0.14, 0.31, 0.68)
    for (let i = 0; i < q.bays; i++) {
      const x = bay * (i + 0.5) - w / 2
      if (q.pattern[i] === 'd') t.door(x, Math.min(2.14, bay * 0.782), 2.834, wood)
      else t.sash(x, 0.337, 2.8, bay * 0.71, q.trim, i, 8, iron)
      for (let j = 1; j < q.floors; j++) {
        const y = step * j
        t.panel(0xa3b1c2, x, y + 0.63, y + step - 0.494, 0.061, bay * 0.739, 6 + ((i + j) % 6))
        t.block(q.trim, x, y + 0.537, 0.124, bay * 0.821, 0.171, 0.335)
        t.block(iron, x, y + step * 0.5, 0.111, 0.063, step - 0.988, 0.131)
      }
      t.block(q.trim, x - bay * 0.5, h / 2, 0.115, 0.225, h, 0.299)
    }
    return
  }
  return rowFront(q, w, h, stores, t)
}
