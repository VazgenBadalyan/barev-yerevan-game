// Hanrapetutyan 67. Two joined buildings share the number: plain white flats
// west of the gateway, and the former ministry shops with bands of smalt
// mosaic between the storeys. Both are drawn after street photos from 2024.
const plaster = 0xe4e0d5,
  shaded = 0xcfcabd,
  cream = 0xe3d1a6,
  plinth = 0x85827b,
  shutter = 0x57382c,
  walnut = 0x7a4a2a,
  white = 0xf3f1ea,
  iron = 0x33302e
export const mural = [
  0xcfa456, 0xc08650, 0x7d9d8f, 0x5b7599, 0x9fb5b9, 0xdfd3b4, 0xc7a096, 0xa9604b, 0x8b9b6d, 0xe4dfcf,
  0x8d8092, 0xd3bd86,
]
const lines = [0xb0602f, 0x5a6f4c, 0xa23f30, 0x6a5138]
const sides = [-1, 1]
export const noise = (n) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return v - Math.floor(v)
}
// Neighbouring pieces share their jittered corners, so no plaster shows
// between them. Broad drifts of one colour run through the whole band.
export function mosaic(quad, x, lo, hi, width, z, seed, cell = 0.3) {
  const n = Math.max(1, Math.round(width / cell)),
    m = Math.max(1, Math.round((hi - lo) / cell))
  const at = (i, j) => {
    const edge = i === 0 || i === n,
      rim = j === 0 || j === m
    return [
      x + (i / n - 0.5) * width + (edge ? 0 : (noise(seed + i * 7 + j * 131) - 0.5) * cell * 0.72),
      lo + (j / m) * (hi - lo) + (rim ? 0 : (noise(seed + i * 53 + j * 17) - 0.5) * cell * 0.72),
      z,
    ]
  }
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const drift = Math.sin(i * 0.31 + seed) + Math.sin(j * 0.9 + i * 0.17 + seed * 2)
      const pick = noise(seed + i * 19 + j * 71)
      const tone = mural[Math.floor((drift * 1.6 + pick * 5 + 12) % mural.length)]
      quad([at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], 21, tone, null, 0.86 + 0.14 * pick)
    }
}
function cooler(block, x, y) {
  block(0xe9e7e0, x, y, 0.27, 0.8, 0.56, 0.36)
  block(0x4a4a49, x - 0.12, y, 0.456, 0.42, 0.42, 0.02)
}
function tallWindow(t, x, lo, hi, l, seed, frame = white) {
  const { panel, block } = t,
    mid = (lo + hi) / 2
  panel(0x5d5a55, x, lo - 0.06, hi + 0.06, 0.03, l + 0.12)
  panel(0xa9b7c2, x, lo, hi, 0.05, l, 6 + (seed % 6), 0.8)
  for (const u of [-0.48, -0.16, 0.16, 0.48]) block(frame, x + u * l, mid, 0.075, 0.07, hi - lo, 0.05)
  for (const y of [lo + 0.03, hi - 0.62, hi - 0.03]) block(frame, x, y, 0.075, l, 0.065, 0.05)
  block(shaded, x, lo - 0.1, 0.13, l + 0.24, 0.07, 0.26)
}
// Cream ground floor with thin painted lines, grey base and brown shutters.
function arcade(q, w, base, stores, t) {
  const { panel, block, strip, door, canopy } = t
  const span = w / q.bays,
    foot = 1.02
  panel(cream, 0, -0.5, base, 0.024, w)
  panel(plinth, 0, -0.5, foot, 0.05, w)
  strip(0x9c988f, foot, 0.07, 0.16)
  const n = Math.floor((base - foot - 0.3) / 0.47)
  for (let i = 0; i < q.bays; i++) {
    const x = (i + 0.5 - q.bays / 2) * span,
      mode = q.pattern[i]
    for (let j = 0; j < n; j++) {
      const y = foot + 0.38 + j * 0.47
      for (const s of sides)
        block(lines[(i * 2 + j + (s > 0 ? 1 : 0)) % 4], x + s * span * 0.405, y, 0.04, span * 0.17, 0.05, 0.035)
    }
    if (stores(x, span * 0.47)) continue
    const level = q.grade(x),
      l = Math.min(2.05, span * 0.6)
    if (mode === 'd') {
      door(x, Math.min(1.9, l), Math.min(2.7, base - 0.9), walnut, 0.112, level)
      block(plaster, x, Math.min(3.35, base - 0.45), 0.42, span * 0.8, 0.52, 0.8)
      block(0x9fb6c4, x, Math.min(3.35, base - 0.45), 0.83, span * 0.72, 0.36, 0.03)
    } else if (mode === 'p') {
      // Yerevan City has papered over the glass with tall posters.
      panel(0x4e342a, x, foot - 0.42, base - 0.42, 0.06, l * 0.86 + 0.24)
      panel(0xe9ece9, x, foot - 0.24, base - 0.98, 0.09, l * 0.86)
      block(0x2e4a3c, x, foot + 0.72, 0.1, 0.36, 1.35, 0.02)
      block(0x2e4a3c, x, foot + 1.66, 0.1, 0.13, 0.6, 0.02)
      block(0xe7c667, x, foot + 0.66, 0.115, 0.34, 0.42, 0.02)
    } else {
      const lo = mode === 'f' && i % 3 === 0 ? level : foot
      panel(0x3b261e, x, lo, base - 0.42, 0.06, l + 0.14)
      for (let y = lo + 0.1; y < base - 0.5; y += 0.19) block(shutter, x, y, 0.085, l, 0.15, 0.04)
    }
    if (mode === 'f') canopy(x, base - 0.52, span + 0.02, 0x6b4838, 0.85)
  }
  strip(shutter, base - 0.02, 0.09, 0.24)
}
function ministry(q, w, h, stores, t) {
  const { panel, block, strip, quad } = t
  const street = q.clearance === 2 && (q.k === 0 || q.k === 1 || q.k === 2)
  const base = 4.44,
    step = (h - base - 0.3) / (q.floors - 1)
  panel(plaster, 0, base, h, 0.022, w)
  if (street) arcade(q, w, base, stores, t)
  else panel(shaded, 0, -0.5, base, 0.022, w)
  strip(0xc9c3b6, h - 0.12, 0.24, 0.5)
  if (w < 1.9) return
  // On Hanrapetutyan a full-height mosaic strip stands beside the gateway.
  const edge = q.k === 0 ? 2.15 : 0
  if (edge) mosaic(quad, -w / 2 + edge / 2 + 0.06, base + 0.05, h - 0.3, edge, 0.045, q.id % 97)
  const span = (w - edge) / q.bays
  for (let j = 0; j < q.floors - 1; j++) {
    const y = base + j * step
    // The longest bands are below the first windows and towards Vardanants.
    if (street && j < 2) {
      const reach = j === 0 ? w - edge : q.k === 0 ? (w - edge) * 0.36 : w
      const x = j === 0 ? edge / 2 : (w - reach) / 2
      mosaic(quad, x, y + 0.05, y + 0.86, reach - 0.1, 0.045, 11 + j * 29 + q.k * 7)
    }
    for (let i = 0; i < q.bays; i++) {
      const x = -w / 2 + edge + (i + 0.5) * span,
        seed = q.id + i * 13 + j * 29
      const lo = y + 0.94,
        hi = y + step - 0.34
      if (!street && !stores(x, 0.6) && j === 0) tallWindow(t, x, 1.1, 3.1, 1.3, seed)
      tallWindow(t, x, lo, hi, Math.min(1.85, span * 0.56), seed)
      if (street && q.k === 0 && j === 1 && i === 2)
        mosaic(quad, x + span * 0.5, lo - 0.1, hi - 0.1, span * 0.36, 0.045, 57, 0.4)
      if (seed % 5 < 2) cooler(block, x + span * 0.44, lo + 0.18)
    }
  }
}
function flats(q, w, h, stores, t) {
  const { panel, block, strip, door, balcony, quad } = t
  const base = 3.62,
    step = (h - base - 0.3) / (q.floors - 1)
  panel(plaster, 0, -0.5, h, 0.022, w)
  panel(shaded, 0, -0.5, 0.62, 0.034, w)
  strip(0xc9c3b6, h - 0.12, 0.22, 0.46)
  if (w < 1.9) return
  const span = w / q.bays
  for (let i = 0; i < q.bays; i++) {
    const x = (i + 0.5 - q.bays / 2) * span,
      mode = q.pattern[i],
      level = q.grade(x)
    const taken = stores(x, span * 0.47)
    if (mode === 's') {
      if (!taken) {
        door(x, 1.75, 2.72, 0x6b3726, 0.112, level)
        block(shaded, x, 3.02, 0.5, 2.7, 0.14, 0.98)
      }
      // One narrow light on every landing, framed by a shallow white recess.
      panel(white, x, base + 0.1, h - 0.4, 0.036, 2.3)
      for (let j = 0; j < q.floors - 1; j++)
        tallWindow(t, x, base + j * step + 0.55, base + (j + 1) * step - 0.12, 1.5, q.id + j)
      continue
    }
    if (!taken && q.clearance === 2) {
      if (mode === 'b' && q.primary) {
        // The flower shop: painted front, pink bows and climbing plants.
        panel(white, x, level - 0.1, 3.18, 0.05, span * 0.9)
        door(x + 0.2, 1.05, 2.3, 0x3a3936, 0.1, level)
        panel(0x3c4a52, x - 1.35, 0.72, 2.3, 0.08, 1.3, 8, 0.8)
        for (let j = 0; j < 7; j++) {
          const u = x + (j - 3) * span * 0.13,
            y = 2.72 + (j % 2) * 0.16
          for (const s of sides) block(0xe79ab6, u + s * 0.13, y, 0.19, 0.24, 0.2, 0.16, s * 0.42)
          block(0xc96b90, u, y, 0.24, 0.09, 0.12, 0.14)
        }
        for (const s of sides)
          for (let j = 0; j < 9; j++)
            block(j % 3 ? 0x5d7440 : 0x9a5a86, x + s * 0.95 + Math.sin(j * 2.1 + s) * 0.16, 0.3 + j * 0.25, 0.22,
              0.42 - j * 0.02, 0.27, 0.3, j * 0.7)
      } else tallWindow(t, x, 1.05, 2.75, Math.min(1.7, span * 0.5), q.id + i)
    }
    for (let j = 0; j < q.floors - 1; j++) {
      const y = base + j * step,
        seed = q.id + i * 13 + j * 29,
        top = y + step
      if (mode === 'b' && q.clearance === 2) {
        const l = Math.min(3.7, span * 0.84)
        if (!j) {
          for (const s of sides) tallWindow(t, x + s * l * 0.26, y + 0.4, top - 0.4, l * 0.42, seed + s, walnut)
          cooler(block, x, top - 0.62)
          continue
        }
        // Boxed in with coloured sheets, under a rusty tin canopy.
        panel(0x2f2a28, x, y + 0.1, top - 0.35, 0.05, l * 0.94)
        for (const s of sides) panel(0x8a9aa4, x + s * l * 0.23, y + 0.9, top - 0.5, 0.07, l * 0.34, 7 + ((seed + s) % 4), 0.7)
        block(shaded, x, y + 0.06, 0.55, l, 0.2, 1.1)
        for (let a = 0; a < 3; a++)
          block(j === 1 ? 0xc08a72 : 0xd9d2c3, x + (a - 1) * l * 0.327, y + 0.68, 1.06, l * 0.31, 0.92, 0.05)
        for (const s of sides) {
          block(j === 1 ? 0xb67f68 : 0xcdc6b7, x + s * l * 0.49, y + 0.68, 0.55, 0.05, 0.92, 1.02)
          block(iron, x + s * l * 0.48, (y + 1.1 + top - 0.3) / 2, 1.05, 0.05, top - y - 1.4, 0.05)
        }
        quad(
          [
            [x - l * 0.53, top - 0.42, 1.24],
            [x + l * 0.53, top - 0.42, 1.24],
            [x + l * 0.53, top - 0.12, 0.05],
            [x - l * 0.53, top - 0.12, 0.05],
          ],
          21,
          0x6d3f33,
          null,
          0.8,
        )
        continue
      }
      tallWindow(t, x, y + 0.72, top - 0.38, Math.min(1.6, span * 0.46), seed)
      if (mode === 'o' && q.clearance === 2) balcony(x, y + 0.04, Math.min(2.9, span * 0.7), shaded, 0.95)
      else if (seed % 4 === 0) cooler(block, x + span * 0.34, y + 0.5)
    }
  }
}
export function hanra67(q, w, h, stores, t) {
  return q.type === 'mosaic' ? ministry(q, w, h, stores, t) : flats(q, w, h, stores, t)
}
