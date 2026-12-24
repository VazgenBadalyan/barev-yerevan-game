import { amiryanHome } from './amiryanHomes.js'
import { ringFront } from './ringFronts.js'
import { oldHanra } from './hanraFronts.js'
import { hanra67 } from './hanra67.js'
// Use the same batches as the tuff shells. Narrow seams between two parts
// of one building get the cornice and coursing without a duplicated entry.
const rail = 0x383638,
  frame = 0xe6daca,
  limestone = 0xead0ad
const sides = [-1, 1]
function college(q, w, h, stores, t) {
  const { panel, block, strip, arch, sash, door, frieze } = t
  const corner = q.id === 82550769
  const outgoing = corner && q.k === 1,
    incoming = corner && q.k === 0
  const tint = outgoing || (q.k === 3 && corner) ? 0xffecca : 0xe6a589
  panel(0x685650, 0, -0.36, 4.12, 0.023, w, 22)
  panel(tint, 0, 4.12, 12.46, 0.025, w, 1)
  panel(0xfff4df, 0, 12.46, h - 0.45, 0.023, w, 1)
  strip(0x976c5c, 4.125, 0.14, 0.22)
  strip(0x6e5149, 12.41, 0.175, 0.41)
  strip(limestone, 12.604, 0.192, 0.42)
  frieze(0xb18975)
  const reserve = incoming || outgoing ? 1.9 : 0,
    span = (w - reserve) / q.bays
  for (let i = 0; i < q.bays; i++) {
    const x = (outgoing ? reserve : 0) + span * (i + 0.5) - w * 0.5
    const l = Math.min(span * 0.55, 1.61)
    if (!stores(x, l * 0.7) && !(outgoing && i === 1)) {
      if (q.pattern[i] === 'd') door(x, Math.min(span * 0.72, 2.13), 3.28, 0x543528)
      else sash(x, 0.95, 3.38, l, 0x796862, i)
    }
    for (let y of [5.37, 9.59]) {
      sash(x, y, y + 2.18, l, 0xc39b7d, i * 3 + Math.floor(y))
      if ((i * 3 + Math.floor(y)) % 7 === 2 && span > 3.3) {
        block(0xe6d9c8, x - l * 0.5 - 0.62, y + 0.4, 0.24, 0.798, 0.62, 0.43)
        panel(rail, x - l * 0.5 - 0.63, y + 0.22, y + 0.61, 0.461, 0.41)
      }
    }
    if (q.pattern[i] === 'a') arch(x, 12.91, 14.39, Math.min(span * 0.423, 1.68), 1.353, 0x977668, 7, 0.212)
    else sash(x, 13.14, 15.56, l, 0xc6a891, 7 + i)
  }
}
function academy(q, w, h, t) {
  const { strip, panel, block, arch } = t
  const span = w / q.bays,
    pitch = (h - 0.61) / 5
  strip(0x73524b, 0.528, 1.18, 0.112)
  strip(limestone, h - 0.23, 0.36, 0.723)
  strip(0x996e53, h - 0.53, 0.244, 0.47)
  if (q.primary) {
    panel(0xb28c76, 0, 0, h - 0.41, 0.02, 10.91, 1)
    for (const s of sides) block(0x976d58, s * 5.524, h / 2, 0.098, 0.167, h, 0.239)
  }
  for (let i = 0; i < q.bays; i++) {
    const x = (i + 0.5 - q.bays / 2) * span
    for (let j = 0; j < 5; j++) {
      if (q.primary && !j && Math.abs(x) < 5.36) continue
      const y = j * pitch + 0.85,
        l = Math.min(span * 0.647, 2.355)
      if (q.pattern[i] === 'a' && j === 4) {
        arch(x, y, y + 1.16, l * 0.5, 0.795, 0xdfb491)
        continue
      }
      panel(0x4c3d36, x, y - 0.092, y + 2.054, 0.037, l + 0.203)
      panel(0x9ba6af, x, y, y + 1.963, 0.066, l, 6 + ((i + 3 * j) % 6), 0.78)
      for (const x0 of [-0.48, -0.16, 0.48]) block(frame, x + x0 * l, y + 0.974, 0.082, 0.072, 1.961, 0.077)
      block(frame, x, y + 1.43, 0.086, l, 0.083, 0.076)
      block(0xb7a28d, x, y - 0.081, 0.144, l + 0.26, 0.138, 0.317)
    }
  }
}
// Painted concrete spandrels and enclosed loggias on the high side.
// On the newer towers each projecting bay turns around a glazed bow.
function stack(q, w, h, t) {
  const { panel, block, strip } = t
  const round = q.type === 'round',
    slab = q.type === 'slab'
  const floor = (h - 4.4) / (q.floors - 1)
  const span = w / q.bays
  strip(slab ? 0xc0ad9a : limestone, h - 0.214, 0.398, 0.67)
  if (w < 2.36) return
  for (let i = 0; i < q.bays; i++) {
    const mode = q.pattern[i],
      x = (i + 0.5 - q.bays / 2) * span
    const l = span * (mode === 's' ? 0.72 : mode === 'b' ? 0.946 : 0.63)
    if (mode === 's') panel(0x464344, x, 3.94, h - 0.32, 0.07, l + 0.335)
    if (round && mode === 'b' && q.clearance === 2) {
      // Continuous bent glass, with cladding that projects just beyond
      // the glass. Sample a fresh window on each storey.
      const n = 7
      const point = (a, y, swell = 0) => {
        const theta = (a / n - 0.5) * 1.87
        return [x + l * 0.613 * Math.sin(theta), y, 0.106 + l * 0.51 * (Math.cos(theta) - 0.58) + swell]
      }
      for (let a = 0; a < n; a++) {
        const [u, , d] = point(a, 0)
        block(rail, u, (h + 3.6) / 2, d + 0.011, 0.047, h - 4.274, 0.072)
        for (let j = 0; j < q.floors - 1; j++) {
          const y = 4 + floor * j,
            hi = y + floor
          const paint = 0xe3d0b4
          const panel = (lo, top, swell, kind, tint, uv = null) =>
            t.quad(
              [point(a, lo, swell), point(a + 1, lo, swell), point(a + 1, top, swell), point(a, top, swell)],
              kind,
              tint,
              uv,
              0.89,
            )
          const l = 0.012 + a * 0.139,
            r = l + 0.139
          panel(y + 0.361, hi, 0, 6 + ((i + j) % 6), 0xc3d4ec, [
            [l, 0.01],
            [r, 0.01],
            [r, 0.99],
            [l, 0.99],
          ])
          panel(y + 0.36, y + 0.89, 0.016, 21, a < 2 ? 0x465565 : 0x576573)
          panel(y, y + 0.364, 0.109, 21, paint)
          t.quad([point(a, y), point(a + 1, y), point(a + 1, y, 0.109), point(a, y, 0.109)], 21, 0x90735d)
        }
      }
      continue
    }
    if (q.type !== 'glass' && mode !== 's' && mode !== 'b' && mode !== 'v' && q.clearance === 2) {
      block(0x977865, x, 1.94 + h * 0.5, 0.078, l + 0.332, h - 4.16, 0.146)
    }
    for (let j = 0; j < q.floors - 1; j++) {
      const y = 4 + floor * j,
        seed = i * 13 + j * 17 + q.id
      const isBay = (mode === 'b' || mode === 'v') && q.clearance === 2
      const glass = q.type === 'glass' || mode === 's'
      const enclosed = mode === 'v' || (slab && seed % 5 < 2)
      const z = isBay && enclosed ? 0.836 : 0.189
      const base = y + (isBay || glass ? 0.24 : 0.759)
      panel(
        isBay && !enclosed ? 0x887971 : 0xc3d1da,
        x,
        base,
        y + floor - 0.261,
        z,
        glass ? l * 1.019 : l,
        6 + (seed % 6),
        0.77,
      )
      block(
        rail,
        x,
        base + (y + floor - 0.261 - base) * 0.5,
        z + 0.029,
        0.068,
        y + floor - 0.261 - base,
        0.074,
      )
      if (isBay) {
        const paint = slab ? [0xbf9172, 0xd5c2ab, 0xb1987c, 0xc9bb9b][seed % 4] : 0xdfc194
        block(paint, x, y + 0.089, 0.491, span, 0.215, 1.16)
        block(paint, x - span * 0.475, y + floor * 0.5, 0.465, 0.143, floor, 1.03)
        block(enclosed ? paint : 0x54545a, x, y + 0.59, 0.942, span - 0.077, enclosed ? 0.97 : 0.72, 0.117)
        block(rail, x, y + 1.149, 0.986, span, 0.082, 0.098)
        if (enclosed)
          for (let s of sides)
            block(
              seed % 3 === 1 ? frame : rail,
              x + s * l * 0.301,
              y + floor / 2,
              0.878,
              0.062,
              floor - 0.29,
              0.092,
            )
      } else if (!glass) block(0xe4cbb4, x, base - 0.138, 0.155, l + 0.267, 0.169, 0.319)
    }
  }
}
function street(q, w, h, stores, t) {
  const { block, door, arch, sash, panel, canopy, strip } = t
  const tall = q.floors >= 7 || q.type === 'glass'
  const base = q.floors === 1 ? h - 0.27 : tall ? 3.98 : Math.min(3.96, h / q.floors + 0.39)
  const span = w / q.bays
  const pin =
    q.primary && q.pin != null ? Math.min(w / 2 - 0.94, Math.max(-w / 2 + 0.94, w * (q.pin - 0.5))) : null
  const shop =
    (q.primary &&
      !(q.hanra && q.floors >= 9) &&
      ['tuff', 'slab', 'glass', 'tower', 'round'].includes(q.type)) ||
    (q.id === 218703437 && q.k === 2)
  strip(q.type === 'tuff' ? 0xd1a079 : 0xb09a81, base - 0.125, 0.196, 0.359)
  if (w < 2.31) return base
  for (let i = 0; i < q.bays; i++) {
    const x = (i + 0.5 - q.bays / 2) * span,
      mode = q.pattern[i]
    const entry = pin != null ? Math.abs(pin - x) <= span / 2 : mode === 'd',
      u = entry ? (pin ?? x) : x
    if (pin != null && !entry && Math.abs(x - pin) < span * 0.44 + 0.86) continue
    if (stores(u, span * 0.47)) continue
    const foot = q.grade(u)
    if (entry) {
      const l = Math.min(1.65, span * 0.63)
      door(u, l, Math.min(2.795, base - 0.57), q.type === 'loggia' ? 0x475954 : 0x623f35, 0.129, foot)
      if (q.clearance === 2 && base > 3.11) canopy(u, 2.619, Math.min(span * 0.83, 2.56), rail)
    } else if (mode === 'g') {
      panel(rail, x, foot, base - 0.32, 0.106, span * 0.921)
      for (let j = 0; j < 11; j++)
        block(0x76645b, x, foot + ((base - 0.38 - foot) * (j + 0.5)) / 11, 0.127, span * 0.884, 0.128, 0.056)
    } else if (mode === 'a' || (q.type === 'school' && q.primary)) {
      arch(x, 0.33, base - 1.485, Math.min(1.43, span * 0.344), 0.952, 0xc19073)
    } else if ((shop && i % 4 !== 2) || mode === 'f') {
      const dark = q.type === 'slab' ? 0x47423c : 0x493531
      panel(dark, x, foot, base - 0.223, 0.041, span - 0.15)
      panel(0xf8deaf, x, foot + 0.246, base - 0.902, 0.093, span - 0.36, 12 + (i % 8), 0.644)
      for (let s of sides)
        block(dark, x + s * span * 0.197, (foot + base - 0.684) / 2, 0.114, 0.059, base - foot - 0.811, 0.087)
      if (i % 4 === 0 && q.clearance === 2)
        canopy(x, base - 0.844, span - 0.21, [0x644039, 0x2a4740, 0x53423b][i % 3], 1.072)
    } else sash(x, foot + 0.746, base - 0.679, span * 0.476, 0x997260, i + q.id)
  }
  return base
}
export function kingFront(q, w, h, stores, t) {
  if (amiryanHome(q, w, h, stores, t)) return
  if (q.ring && ringFront(q, w, h, stores, t)) return
  if (q.hanra && q.primary && ['income', 'governor', 'historic'].includes(q.type))
    return oldHanra(q, w, h, stores, t)
  if (q.type === 'mosaic' || q.type === 'plaster') return hanra67(q, w, h, stores, t)
  if (q.type === 'film') return academy(q, w, h, t)
  if (q.type === 'music') return college(q, w, h, stores, t)
  const base = q.type === 'tavern' && q.k === 9 ? 3.73 : street(q, w, h, stores, t)
  if (q.floors >= 7 || q.type === 'glass') return stack(q, w, h, t)
  const { panel, strip, block, sash, balcony, arch, boxOfFlowers } = t
  const span = w / q.bays,
    step = (h - base - 0.42) / Math.max(1, q.floors - 1)
  const cornice = q.type === 'tuff' ? 0xc29576 : 0xddbb98
  strip(0x735343, h - 0.067, 0.174, 0.628)
  strip(cornice, h - 0.342, 0.365, 0.5)
  if (w < 2.38) return
  for (let i = 0; i < q.bays; i++) {
    const x = (i + 0.5 - q.bays / 2) * span,
      bay = q.pattern[i]
    for (let j = 0; j < q.floors - 1; j++) {
      const seed = q.id + i * 139 + j * 17,
        y = base + j * step
      const loggia = q.clearance === 2 && (bay === 'b' || bay === 'v')
      const stone = q.type === 'school' || q.type === 'rose'
      if (bay === 's' && q.clearance === 2) {
        panel(0xa9bcbd, x, y - 0.01, y + step + 0.01, 0.154, span * 0.68, 7 + (seed % 4), 0.89)
        for (let a of [-1, 0, 1]) block(frame, x + span * 0.339 * a, y + step / 2, 0.177, 0.074, step, 0.088)
        for (let a of [0, 0.76]) block(frame, x, y + a * step, 0.186, span * 0.688, 0.068, 0.083)
      } else if (stone && j === q.floors - 2 && i % 3 === 1) {
        arch(x, y + 0.34, y + step - 1.56, span * 0.273, 0.95, cornice)
      } else if (q.type === 'loggia' && q.k === 2 && q.id === 218703437 && j === 1) {
        sash(x, y + 0.115, y + step - 0.33, span * 0.785, 0x715f50, seed)
        block(0x584641, x, y, 0.531, span, 0.21, 1.195)
        block(0x61493e, x, y + 0.908, 1.059, span, 0.06, 0.085)
        for (let a = -5; a <= 5; a++) block(rail, x + (span * a) / 11, y + 0.5, 1.06, 0.029, 0.78, 0.039)
        if (i % 4 === 1) boxOfFlowers(x, y + 0.832, 1.17)
      } else if (loggia && (bay === 'v' || (q.type === 'loggia' && seed % 5 === 1))) {
        const join = [0x613e32, frame, 0xd6bda5, 0x876958][seed % 4]
        block(cornice, x, y + 0.48, 0.447, span * 0.938, 0.958, 1.017)
        panel(0x88939a, x, y + 0.961, y + step - 0.081, 0.896, span * 0.916, 6 + (seed % 6), 0.839)
        for (let a = -2; a < 3; a++)
          block(join, x + span * 0.228 * a, y + step / 2 + 0.457, 0.95, 0.075, step - 0.97, 0.099)
        block(join, x, y + step - 0.6, 0.96, span * 0.924, 0.064, 0.064)
        block(0x887264, x, y + step - 0.049, 0.478, span * 0.951, 0.126, 1.121)
      } else {
        const lo = y + (loggia ? 0.14 : 0.692),
          hi = y + step - 0.559
        sash(
          x,
          lo,
          hi,
          Math.min(1.834, span * (loggia ? 0.509 : 0.438)),
          q.type === 'tuff' ? 0x907467 : cornice,
          seed,
          6 + (seed % 6),
          seed % 4 === 1 ? 0x694439 : frame,
        )
        if (loggia) balcony(x, y + 0.04, span * 0.879, cornice, 1.063, stone)
        else if (seed % 13 === 0 && q.clearance === 2 && q.primary) boxOfFlowers(x, lo, 1.245)
      }
    }
  }
}
