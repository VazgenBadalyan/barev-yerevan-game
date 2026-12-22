import { rustaveliShop } from './rustaveliHomes.js'
// Local Z faces the lane. Heights are relative to the higher end of the wall.
// Address signs, sills, doors and pipes follow the slope independently.
const iron = 0x372f2d,
  cedar = 0x654632,
  limestone = 0xe5cdae,
  sides = [-1, 1]

function school(q, w, h, { block, strip, panel, sash }) {
  // The mapped height includes the base. Three rows of tall classroom
  // windows are visible on the court side above the smaller basement vents.
  const base = h - 9.48
  panel(0x796758, 0, Math.min(q.grade(-w / 2), q.grade(w / 2)) - 0.72, base, 0.023, w, 22)
  strip(0x867364, base, 0.17, 0.24)
  strip(0x635449, h - 0.16, 0.28, 0.58)
  strip(0xd7ba92, h - 0.44, 0.11, 0.38)
  const bay = w / q.bays
  for (let j = 0; j < q.bays; j++) {
    const x = (j + 0.5 - q.bays / 2) * bay
    if (q.pattern[j] === '.') continue
    const sill = q.grade(x)
    if (q.pattern[j] === 'd') {
      panel(0x372f29, x, sill, base - 0.12, 0.086, 2.86)
      for (const s of sides) {
        const u = x + s * 0.65
        panel(0x79523a, u, sill, base - 0.32, 0.092, 1.24, 25)
        panel(0xb4c4ca, u, sill + 1.21, base - 0.61, 0.11, 0.97, 9)
        block(0xf7d68d, x + s * 0.105, sill + 1.15, 0.183, 0.04, 0.48, 0.058)
      }
    } else {
      const l = Math.min(1.32, bay * 0.69)
      panel(0x413d38, x, sill + 1.04, sill + 2.42, 0.052, l, 7, 0.58)
      for (let r = -2; r <= 2; r++) block(iron, x + r * l * 0.192, sill + 1.73, 0.109, 0.029, 1.39, 0.036)
    }
    for (let i = 0; i < 3; i++) {
      const y = base + 0.54 + i * 3.08
      sash(x, y, y + 1.99, Math.min(1.36, bay * 0.58), 0xaf9277, j + i, 8 + ((i + j) % 3), 0x9ea4a1)
    }
  }
  if (q.primary || w > 15) {
    for (const s of sides) {
      const x = s * (w / 2 - 0.145),
        y = q.grade(x)
      block(0x665b53, x, (h + y) / 2, 0.174, 0.126, h - y, 0.139)
      for (let i = 0; i < 4; i++) block(iron, x, 1.49 + i * 3.26, 0.18, 0.18, 0.079, 0.19)
    }
  }
}

function gallery(q, w, h, lo, { block, panel, bar, boxOfFlowers }) {
  const n = Math.max(3, Math.round((w - 0.29) / 1.24)),
    span = (w - 0.29) / n
  panel(0x46332c, 0, lo, h - 0.11, 0.04, w - 0.14, 25)
  for (const y of [lo, h - 0.19]) {
    block(cedar, 0, y, 0.375, w - 0.084, 0.172, 0.91)
    block(q.trim, 0, y - 0.037, 0.839, w - 0.065, 0.166, 0.102)
  }
  for (let i = 0; i <= n; i++) {
    const u = (i - n / 2) * span
    block(cedar, u, (lo + h) / 2, 0.717, 0.116, h - lo, 0.125)
    if (i === n) break
    const x = u + span * 0.5
    panel(0xa5b7b6, x, lo + 0.22, h - 0.47, 0.066, span * 0.77, 7 + (i % 4), 0.81)
    for (const s of sides) {
      bar(q.trim, x + s * span * 0.46, h - 0.71, x + s * span * 0.138, h - 0.268, 0.736, 0.093)
      block(cedar, x + s * span * 0.27, lo - 0.118, 0.34, 0.113, 0.21, 0.91)
    }
    block(q.trim, x, lo + 0.92, 0.72, span, 0.083, 0.113)
    for (let j = -2; j <= 2; j++) {
      const a = x + (j * span) / 6
      block(q.trim, a, lo + 0.481, 0.725, 0.051, 0.855, 0.059)
      block(q.trim, a, lo + 0.592, 0.73, 0.111, 0.117, 0.11, Math.PI / 4)
    }
  }
  if (n >= 5) boxOfFlowers(span * (1.5 - n / 2), lo + 0.976, span * 0.81)
}

function gate(q, c, x, y, top, span, { block, panel, bar, arch }) {
  const l = Math.min(span - 0.42, c === 'g' ? 2.72 : c === 'a' ? 1.61 : 1.14),
    head = Math.min(y + (c === 'g' ? 2.33 : 2.096), top - 0.25),
    mid = (head + y) / 2
  if (head < y + 1.46) return
  if (c === 'a') arch(x, y, head - 0.064, l * 0.5, Math.min(0.73, top - head - 0.1), 0x9a7960, 8, 0.14)
  panel(iron, x, y - 0.16, head + 0.084, 0.091, l + 0.21)
  panel(q.trim, x, y - 0.11, head, 0.115, l, 25)
  for (const s of sides) {
    const u = x + s * l * 0.25
    block(cedar, x + s * (l * 0.5 + 0.062), mid, 0.136, 0.098, head - y + 0.26, 0.16)
    block(iron, x + s * 0.024, mid, 0.146, 0.034, head - y, 0.055)
    block(0xc69764, x + s * 0.096, y + 0.989, 0.191, 0.048, 0.188, 0.079)
    for (const v of [y + 0.257, head - 0.251]) block(iron, u, v, 0.145, l * 0.488, 0.048, 0.062)
    if (c === 'g') {
      for (let i = -2; i <= 2; i++)
        block(q.trim, u + i * l * 0.091, mid, 0.151, 0.038, head - y - 0.58, 0.047)
      bar(iron, u - s * l * 0.205, y + 0.38, u + s * l * 0.205, head - 0.363, 0.177, 0.043)
    } else {
      const r = l * 0.197
      for (let j = 0; j < 4; j++) {
        const a = (j * Math.PI) / 2
        bar(
          0xbd8a56,
          u + r * Math.cos(a),
          mid + r * 1.6 * Math.sin(a),
          u - r * Math.sin(a),
          mid + r * 1.6 * Math.cos(a),
          0.166,
          0.035,
        )
      }
    }
  }
  if (q.ironwork && c === 'g') {
    // Paired iron lozenges inset in the sliding gate.
    for (const s of sides) {
      const u = x + s * l * 0.25
      for (const k of [-1, 1]) {
        bar(0xbe955c, u - l * 0.159, mid, u, mid + k * 0.42, 0.225, 0.042)
        bar(0xbe955c, u + l * 0.159, mid, u, mid + k * 0.42, 0.225, 0.042)
      }
      block(iron, u, mid, 0.242, 0.17, 0.17, 0.065, Math.PI / 4)
    }
  }
  if (c !== 'a') block(q.roof, x, head + 0.144, 0.219, l + 0.37, 0.08, 0.524)
}
// The 17/9 frontage is shared by a patched extension and two display
// windows beneath cream sashes. Keep the entry aligned with the map pin.
function shopfront(q, w, h, { block, panel, strip, bar, boxOfFlowers }) {
  const pale = 0xe8dacc,
    metal = 0x5d6764,
    dim = 0x382f2d
  const edge = w * 0.5,
    line = h - 3.34
  panel(0x977661, 0, Math.min(q.grade(-edge), q.grade(edge)) - 0.39, h, 0.03, w, 22)
  panel(0x968e78, -w * 0.25, q.grade(-w * 0.25) - 0.49, h - 0.46, 0.052, w * 0.5, 24)
  strip(0x48403c, h - 0.09, 0.16, 0.46)
  block(metal, -w * 0.25, h - 0.48, 0.33, w * 0.5 + 0.17, 0.11, 0.79)
  block(0xa5947e, -w * 0.25, h - 0.63, 0.62, w * 0.5, 0.24, 0.12)
  function light(x, b, t, l, n, frame, d, kind) {
    panel(dim, x, b - 0.067, t + 0.074, d, l + 0.18)
    panel(frame, x, b, t, d + 0.022, l)
    for (let j = 0; j < n; j++)
      panel(
        0xaaa69a,
        x + ((j + 0.5 - n * 0.5) * l) / n,
        b + 0.073,
        t - 0.072,
        d + 0.044,
        l / n - 0.087,
        kind + (j % 2),
        0.83,
      )
    block(pale, x, b - 0.048, d + 0.059, l + 0.25, 0.068, 0.188)
  }
  light(-w * 0.285, h - 2.52, h - 1.07, w * 0.309, 5, metal, 0.099, 8)
  light(w * 0.145, h - 2.32, h - 0.77, w * 0.187, 3, pale, 0.099, 7)
  light(w * 0.387, h - 2.32, h - 0.77, w * 0.102, 2, pale, 0.099, 9)
  // Street-facing glass and the narrow recessed blue door.
  for (const sign of sides) {
    const x = sign * (edge * 0.5 + 0.34),
      b = q.grade(x)
    light(
      x,
      b + 0.23,
      line - 0.21,
      edge - 1.06,
      sign > 0 ? 2 : 4,
      sign > 0 ? dim : metal,
      0.114,
      sign > 0 ? 12 : 8,
    )
    block(dim, x, line - 0.127, 0.18, edge - 0.68, 0.14, 0.31)
  }
  const bottom = q.grade(0)
  panel(dim, 0, bottom - 0.33, line, 0.14, 1.42)
  panel(0x697f89, 0, bottom - 0.12, line - 0.23, 0.173, 1.24, 25)
  block(0xddd0b6, -0.41, bottom + 1.21, 0.21, 0.063, 0.27, 0.086)
  for (let j = 0; j < 3; j++)
    bar(0xa0a09a, -edge + j * 0.034, line + 0.05, edge, line + 0.14 * j, 0.244, 0.031)
  block(0xe6decf, edge - 0.91, line + 0.43, 0.3, 0.94, 0.59, 0.416)
  for (let j = 0; j < 7; j++)
    panel(metal, edge - 0.88, line + 0.22 + j * 0.066, line + 0.249 + j * 0.066, 0.515, 0.64)
  bar(0xc79e60, -edge, line - 0.13, -0.85, line + 0.09, 0.32, 0.057)
  boxOfFlowers(w * 0.248, line - 0.21, 2.36)
  for (const x of [-0.74, 0.74, edge - 0.18]) block(dim, x, line / 2, 0.248, 0.115, line, 0.182)
}

export function rustaveliFront(q, w, h, stores, tools) {
  if (q.id === rustaveliShop && q.primary && q.floors === 2) return shopfront(q, w, h, tools)
  if (q.school) return school(q, w, h, tools)
  const { block, panel, sash, strip, bar, boxOfFlowers } = tools
  const span = w / q.bays,
    storey = Math.min(3.59, h / q.floors),
    upper = h - storey * (q.floors - 1),
    last = h - storey,
    hasGallery = q.gallery && q.floors > 1 && last > 2.71
  strip(cedar, h - 0.102, 0.148, 0.364)
  strip(q.roof, h + 0.026, 0.072, 0.488)
  if (hasGallery) gallery(q, w, h, last, tools)
  if (q.primary) {
    const x = w / 2 - 0.166,
      y = q.grade(x)
    block(0x73695e, x, (h + y) * 0.5, 0.143, 0.091, h - y, 0.103)
    const end = x - 0.133,
      left = q.grade(-end),
      right = q.grade(end)
    bar(0xa67c41, -end, left + 2.836, end, right + 2.836, 0.171, 0.057)
    block(0xa67c41, -end, left + 1.897, 0.171, 0.057, 1.909, 0.057)
    block(0x676466, -end + 0.13, left + 1.47, 0.143, 0.283, 0.361, 0.158)
    block(iron, -end + 0.13, left + 1.518, 0.235, 0.16, 0.065, 0.039)
  }
  for (let i = 0; i < q.bays; i++) {
    const c = q.pattern[i]
    if (c === '.') continue
    const x = span * (i + 0.5 - q.bays / 2),
      y = q.grade(x)
    for (let j = 1; j < q.floors; j++) {
      if (hasGallery && j === q.floors - 1) continue
      const bottom = upper + (j - 1) * storey + 0.71
      sash(
        x,
        bottom,
        bottom + 1.548,
        Math.min(span * 0.55, 1.39),
        cedar,
        i + j + q.id,
        7 + ((i + j) % 4),
        q.trim,
      )
      if (c === 'f') boxOfFlowers(x, bottom - 0.022, 1.05)
    }
    if (c === 'm' || stores(x, span * 0.423)) continue
    if (/[gad]/.test(c)) {
      gate(q, c, x, y, upper, span, tools)
      continue
    }
    const l = Math.min(c === 's' ? 1.123 : 1.377, span * (c === 's' ? 0.438 : 0.591)),
      sill = y + 0.829,
      head = Math.min(upper - 0.434, y + 2.299)
    if (head < sill + 0.51) continue
    sash(x, sill, head, l, cedar, q.id + i, 6 + ((q.id + i) % 5), c === 'f' ? limestone : q.trim)
    if (q.ironwork && c === 'f' && q.primary) {
      // Folded sheet awning and brackets over the flowers.
      block(q.roof, x, head + 0.12, 0.324, l + 0.27, 0.082, 0.684)
      for (const s of sides) block(iron, x + s * l * 0.44, head - 0.012, 0.31, 0.052, 0.224, 0.49)
      block(q.trim, x, head + 0.064, 0.657, l + 0.27, 0.126, 0.05)
    }
    if (c === 's') {
      for (const s of sides) {
        const u = x + s * l * 0.793
        panel(q.trim, u, sill - 0.1, head + 0.113, 0.215, l * 0.432, 25)
        for (let j = 0; j < 6; j++)
          block(q.trim, u, sill + 0.083 + ((head - sill) * j) / 5.7, 0.237, l * 0.424, 0.062, 0.085)
      }
    } else if (c === 'i') {
      for (let k = -3; k <= 3; k++)
        block(iron, x + k * l * 0.147, (head + sill) / 2, 0.166, 0.028, head - sill, 0.032)
      for (let k = 1; k <= 2; k++) block(iron, x, sill + ((head - sill) * k) / 3, 0.178, l, 0.031, 0.048)
    } else if (c === 'f') boxOfFlowers(x, sill - 0.047, l * 0.88)
  }
}
