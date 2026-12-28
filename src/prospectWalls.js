import { drawEntries, wallEntries } from './entrances.js'
import { dressWall } from './frontDress.js'

const iron = 0x393538,
  slate = 0x4d4540,
  cream = 0xead8bb,
  shadow = 0x322b2b

// Arcs are built from pairs of concentric curves. Deep archways have an
// intrados all the way through the recorded gap. No panel covers the opening.
export function arch(f, x, spring, r, rise, z, depth, band, tint, cap = 0) {
  const n = r > 1.6 ? 22 : 10
  const arc = (i, b, d) => [
    x + (r + b) * Math.cos((i * Math.PI) / n),
    spring + (rise + b) * Math.sin((i * Math.PI) / n),
    d,
  ]
  for (let i = 0; i < n; i++) {
    const a = arc(i, 0, z),
      b = arc(i + 1, 0, z),
      c = arc(i + 1, band, z),
      d = arc(i, band, z)
    f.quad([a, d, c, b], 21, i % 4 ? tint : 0xb2977c, null, 0.88)
    if (cap) {
      const e = arc(i, 0, z - depth),
        g = arc(i + 1, 0, z - depth)
      f.quad([a, b, g, e], 22, 0x806d5e, null, 0.54)
      f.quad([d, [d[0], cap, z], [c[0], cap, z], c], 22, tint)
      f.quad([e, g, [g[0], cap, z - depth], [e[0], cap, z - depth]], 22, 0x946f59)
    } else {
      // The light of a window, not a black half round: from the street it was a hole.
      const at = ([px, py]) => [0.06 + (0.88 * (px - x + r)) / (2 * r), 0.6 + (0.34 * (py - spring)) / rise],
        low = [a[0], spring - 0.009, z],
        next = [b[0], spring - 0.009, z]
      f.quad([low, a, b, next], 8, 0x9eacb6, [low, a, b, next].map(at), 0.81)
    }
  }
  if (cap || rise < 0.7) return
  // Glazing bars: one upright and one across at the springing.
  f.panel(x, spring, spring + rise - 0.02, z + 0.014, 0.055, cream, 21)
  f.panel(x, spring - 0.03, spring + 0.035, z + 0.016, 2 * r - 0.03, cream, 21)
}
export function sash(f, x, y, width, height, z, frame, glazing, kind = 7) {
  f.panel(x, y - 0.066, y + height + 0.08, z, width + 0.164, shadow, 21)
  f.panel(x, y, y + height, z + 0.02, width, frame, 21)
  f.panel(x, y + 0.067, y + height - 0.068, z + 0.039, width - 0.144, glazing, kind, 0.81)
  f.panel(x, y + 0.042, y + height - 0.04, z + 0.056, 0.05, frame, 21)
  if (height > 1.34)
    f.panel(x, y + height * 0.71, y + height * 0.71 + 0.052, z + 0.057, width - 0.05, frame, 21)
}
export function rail(add, x, y, w, d, stone = false) {
  const color = stone ? 0xb88d6a : iron
  add(x, y - 0.064, d / 2, w + 0.17, 0.165, d + 0.13, stone ? 0xc99b72 : 0xa99682)
  add(x, y + 0.86, d, w + 0.04, 0.074, 0.074, color)
  const n = Math.ceil(w / (stone ? 0.24 : 0.245))
  for (let i = 0; i <= n; i++)
    add(x + (i / n - 0.5) * w, y + 0.425, d, stone ? 0.08 : 0.032, 0.859, stone ? 0.094 : 0.03, color)
  for (const sign of [-1, 1]) {
    const u = x + sign * w * 0.5
    add(u, y + 0.86, d / 2, 0.048, 0.059, d, color)
    if (d > 0.68) add(u, y + 0.41, 0.48 * d, 0.044, 0.824, 0.047, color)
    add(x + sign * w * 0.348, y - 0.244, 0.239, 0.121, 0.285, 0.445, slate)
  }
}
function passage(q, f, add, top, ground, grade) {
  const w = Math.abs(q.passage),
    x = Math.sign(q.passage) * (f.width + w) * 0.5
  const foot = grade(x),
    period = (top - ground) / q.floors
  const spring = foot + 2.26,
    cap = top - 0.03,
    depth = q.depth
  const rise = Math.min(2.22, w * 0.417),
    r = w / 2 - 0.12
  arch(f, x, spring, r, rise, 0.139, depth, 0.23, q.wall, cap)
  for (const s of [-1, 1]) {
    const y = grade(x + s * r)
    add(x + s * (r + 0.087), (spring + y) * 0.5, 0.09, 0.2, spring - y + 0.21, 0.414, 0x81634e)
    add(x + s * (r + 0.095), spring, 0.124, 0.372, 0.173, 0.528, 0xb08969)
  }
  add(x, cap, -depth / 2 + 0.147, w + 0.15, 0.133, depth + 0.14, q.roof ?? slate)
  for (let i = 1; i < 4; i++) {
    const z = (-i * depth) / 4
    add(x, foot + 4.399, z, 0.136, 0.11, depth / 3.7, 0x493d38)
    add(x, foot + 4.278, z, 0.405, 0.155, 0.758, 0x3c3631)
    add(x, foot + 4.182, z, 0.337, 0.078, 0.629, 0xffe5ac)
  }
  add(x, cap - 0.141, 0.154, w + 0.28, 0.244, 0.49, q.wall)
  // Continue the same window rhythms above the alley and at the back.
  const y = spring + rise + 0.37
  if (q.kind === 'heritage') {
    for (const side of [-1, 1])
      sash(f, x + side * 0.915, y + 0.16, 1.26, Math.min(2, cap - y - 0.46), 0.175, cream, 0xb6b1ab)
    if (q.id === 220513115) rail(add, x, y + 0.07, 4.03, 1.035)
  } else
    for (let j = 1; j < q.floors; j++) {
      const base = ground + j * period + 0.48
      if (base < y) continue
      for (const side of [-1, 1]) sash(f, x + side * 1.062, base, 1.313, period - 0.93, 0.17, cream, 0xbcbab5)
    }
}

function heritage(q, p, k, f, add, top, ground, grade, occupied, sign) {
  const number = +p.number,
    w = f.width,
    n = q.sides[k].length,
    bay = w / n,
    step = (top - ground) / q.floors
  const surround = number === 1 ? 0x776960 : number === 13 ? 0xb09579 : 0x998570
  const cornice = number === 15 || number === 9 ? 0x4b4141 : 0x6c5d53
  const vintage = number === 1 || number === 11 || number === 13
  const entries = wallEntries(p, k, occupied)
  if (!entries.length && [9, 11, 13].includes(number) && !occupied(0, 0.88))
    entries.push({ offset: 0, type: 1 })
  const free = (x, r) => !occupied(x, r) && !entries.some((a) => Math.abs(x - a.offset) < r + 1)
  // Long dressed tuff courses, darker socle, string courses and roof teeth.
  f.panel(0, Math.min(grade(-w / 2), grade(w / 2)) - 0.31, ground + 0.42, 0.029, w, 0x52463f, 22)
  for (let y = ground + 0.54; y < top - 0.24; y += number === 15 ? 0.416 : 0.369)
    f.panel(0, y, y + 0.034, 0.03, w, 0x453b36, 21)
  for (let j = 1; j <= q.floors; j++) {
    const y = ground + j * step
    add(0, y - 0.21, 0.145, w, 0.192, 0.318, cornice)
    add(0, y - 0.11, 0.186, w + 0.11, 0.083, 0.421, surround)
    if (vintage || number === 3) {
      const count = Math.floor(w / 0.37)
      for (let a = 0; a < count; a++)
        add(((a + 0.5 - count * 0.5) * w) / count, y - 0.36, 0.121, 0.126, 0.123, 0.224, surround)
    }
  }
  drawEntries(entries, f, add, grade, top)
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5 - n / 2) * bay,
      low = grade(x)
    const ww = Math.min(bay * 0.55, 1.63),
      pane = Math.min(2.04, step - 0.97)
    for (let j = 1; j < q.floors; j++) {
      const base = ground + step * j
      const bal = q.sides[k][i] === 'b' && (number !== 1 || j === 2)
      const hi = base + step - 0.776,
        lo = bal ? base + 0.153 : Math.max(base + 0.618, hi - 2.23)
      const metal = number === 15 ? 0x564c41 : 0xe0dcd2
      if (vintage) f.panel(x, lo - 0.14, hi + 0.187, 0.061, ww + 0.392, surround, 1)
      sash(f, x, lo, ww, hi - lo, 0.092, metal, number === 15 ? 0xe7bc85 : 0xbfbec0, number === 9 ? 8 : 7)
      add(x, lo - 0.091, 0.156, ww + 0.34, 0.126, 0.328, surround)
      if (number === 13) arch(f, x, hi + 0.082, ww * 0.594, 0.279, 0.148, 0, 0.126, 0xb59573)
      if (bal) rail(add, x, lo - 0.065, Math.min(2.2, bay * 0.89), 0.904)
      else if (vintage)
        for (const s of [-1, 1]) add(x + s * 0.374 * ww, lo - 0.239, 0.134, 0.167, 0.222, 0.26, cornice)
    }
    if (!free(x, ww * 0.52)) continue
    const hi = ground + step - 0.56
    if (number === 15 || number === 3) {
      const span = bay * 0.864
      f.panel(x, low - 0.068, hi, 0.079, span, 0x3d3835, 21)
      f.panel(
        x,
        low + 0.236,
        hi - 0.524,
        0.107,
        span - 0.143,
        0x9f8c76,
        i % 4 === 0 ? 7 : i % 4 === 2 ? 8 : 16,
        0.697,
      )
      add(x, hi - 0.26, 0.192, span + 0.043, 0.518, 0.32, slate)
      if (i % 3 === 0) sign(11 + ((i / 3) % 3), x, hi - 0.254, 0.39, span * 0.98, 0.451)
    } else {
      const lo = low + (number === 9 ? 0.71 : 0.48)
      sash(f, x, lo, ww, Math.min(hi - lo, pane), 0.087, 0xb0a491, 0xaaaeb0, 8)
      if (number === 11)
        for (let j = -2; j <= 2; j++)
          f.panel(x + j * ww * 0.165, lo, Math.min(hi, lo + pane), 0.153, 0.028, iron, 21)
      if (vintage)
        for (const side of [-1, 1])
          for (let j = 0; j < 6; j++)
            f.panel(
              x + side * (0.5 * ww + 0.166),
              lo - 0.09 + j * 0.36,
              lo + 0.228 + j * 0.36,
              0.148,
              0.213,
              surround,
              1,
            )
    }
  }
  if (number === 9) {
    add(0, grade(0) + 2.664, 0.593, 2.497, 0.163, 1.275, iron)
    for (const s of [-1, 1]) add(s * 0.594, grade(0) + 2.898, 0.593, 1.383, 0.114, 1.284, iron, -s * 0.366)
  }
  if (number === 15) {
    add(0, ground + step - 0.34, 0.488, w, 0.116, 0.99, 0x85695c)
    for (const t of [-0.36, 0.053, 0.379])
      add(t * w, (top + grade(w * t)) / 2, 0.223, 0.089, top - grade(w * t), 0.1, 0x7e7d74)
  }
  if (number === 1) {
    for (const [x, span] of [
      [-w * 0.26, 1.46],
      [-w * 0.105, 2.48],
    ]) {
      add(x, top + 1.254, -2.96, span, 1.754, 2.68, 0x7b8389)
      add(x, top + 2.14, -2.96, span + 0.29, 0.162, 2.97, 0x42484c)
      sash(f, x, top + 0.901, span - 0.22, 1.088, -1.607, 0xd4d9dc, 0x929da3)
    }
  } else if (number === 9 || number === 13) {
    for (const s of [-1, 1]) {
      const x = s * 0.243 * w
      add(x, top + 0.968, -3.8, 0.646, 2.08, 1.28, q.wall)
      add(x, top + 2.01, -3.8, 0.818, 0.146, 1.473, cornice)
    }
  }
}

// Tilted return panes on the projecting bays. Positive depth faces the road.
function facet(f, x, w, lo, hi, d, side, tint, kind = 21) {
  const a = w / 2
  for (const [l, r, u, v] of [
    [-a, -a * 0.57, 0.03, d],
    [-a * 0.57, a * 0.57, d, d],
    [a * 0.57, a, d, 0.03],
  ]) {
    f.quad(
      [
        [x + l, lo, u + side],
        [x + r, lo, v + side],
        [x + r, hi, v + side],
        [x + l, hi, u + side],
      ],
      kind,
      tint,
      null,
      0.814,
    )
  }
}
function sil(f, add, top, ground, step, sign) {
  const span = f.width * 0.135
  for (const s of [-1, 1]) {
    for (const p of [1, 2]) {
      const x = s * span * (p + 0.017)
      for (let j = 1; j < 6; j++) {
        const y = ground + j * step,
          hi = y + step
        const tint = j <= 2 ? 0x497b66 : 0x5075a5
        f.panel(x, y, hi, 0.026, span, 0x403432, 21)
        facet(f, x, span - 0.031, y - 0.02, hi, 0.985, 0, 0x242629)
        facet(f, x, span - 0.01, y, hi - 1.68, 1, 0.026, 0xd2c2ae, 1)
        facet(f, x, span - 0.122, hi - 1.55, hi - 0.114, 0.973, 0.065, tint)
        facet(f, x, span - 0.148, hi - 1.512, hi - 1.416, 0.975, 0.067, j <= 2 ? 0x619779 : 0x86b1dc)
        for (const u of [-0.286, -0.093, 0.093, 0.286])
          add(x + u * span, hi - 0.816, 1.05, 0.066, 1.647, 0.065, iron)
      }
      add(x, top, 0.522, span, 0.149, 1.243, cream)
      add(x, ground + step, 0.55, span, 0.192, 1.129, iron)
    }
    for (const a of [3, 3.52])
      for (let j = 1; j < 6; j++)
        sash(f, s * span * a, ground + (j + 0.168) * step, span * 0.283, step * 0.563, 0.104, cream, 0xb5bebd)
  }
  const y = ground + step
  add(0, (y + top) / 2, 0.067, span * 0.94, top - y, 0.137, 0xa56a51)
  sign(0, 0, top - 1.56, 0.165, 3.38, 1.442)
  for (let i = 0; i < 8; i++) {
    const yy = top - 3.16 - i * 1.502
    sign(1 + i, 0, yy, 0.165, 1.31, 1.23)
    if (i % 2 === 1)
      for (const s of [-1, 1]) sash(f, s * 1.73, yy - 0.414, 0.589, 0.966, 0.176, iron, 0x688194)
  }
}
function gold(f, add, top, base, sign) {
  const w = f.width,
    lo = base + 3.41
  const n = 49,
    m = 9
  // Only these panels sample the opposite tower row in the stone shader.
  f.panel(0, lo, top, 0.074, w, 0x765029, 21)
  for (let j = 0; j < m; j++) {
    const y = lo + (j * (top - lo)) / m,
      up = lo + ((j + 1) * (top - lo)) / m
    for (let i = 0; i < n; i++) {
      const span = w / n,
        x = (i + 0.5 - n / 2) * span
      const vent = (j === 2 || j === 5) && (i % 5 === 2 || i === 34)
      const tint = i % 13 === 0 ? 0xffbb42 : (i + j) % 7 ? 0xf7c05d : 0xeaba65
      f.panel(x, y + 0.019, up - 0.018, 0.104, span - 0.031, tint, 26)
      if (vent) {
        f.panel(x, y + 0.12, up - 0.084, 0.123, span * 0.72, 0x332e2c, 21)
        f.quad(
          [
            [x - 0.37 * span, y + 0.29, 0.544],
            [x + 0.37 * span, y + 0.29, 0.544],
            [x + 0.37 * span, up - 0.081, 0.14],
            [x - 0.37 * span, up - 0.081, 0.14],
          ],
          21,
          0x906734,
        )
      }
    }
  }
  add(0, top, 0.172, w, 0.13, 0.41, 0x59412e)
  for (let i = 0; i < 9; i++) {
    const x = ((i - 4) * w) / 9
    add(x, lo - 0.228, 0.13, w / 9, 0.448, 0.226, 0x45332a)
    sign(9 + (i % 2), x, lo - 0.212, 0.264, 3.21, 0.341)
  }
}
export function aircon(f, add, x, y, d) {
  add(x, y, d + 0.16, 0.68, 0.453, 0.35, 0xd7d0bf)
  for (let i = 0; i < 4; i++)
    f.panel(x - 0.062, y - 0.134 + 0.073 * i, y - 0.102 + 0.073 * i, d + 0.341, 0.402, 0x544f4e, 21)
}
function shopBay(f, x, y, w, hi, slot, arched, gold) {
  const width = w * 0.859,
    rise = arched ? Math.min(0.967, width * 0.326) : 0
  const lintel = Math.max(y + 1.55, hi - rise)
  f.panel(x, y - 0.05, lintel, 0.059, width + 0.21, 0x4b3e3b, 21)
  f.panel(
    x,
    y + 0.183,
    lintel - 0.089,
    0.081,
    width - 0.071,
    0xb1a08b,
    gold ? (slot % 3 === 1 ? 8 : 19) : [7, 16, 20, 8, 18, 15, 9][slot % 7],
    0.68,
  )
  f.panel(x, y + 0.06, lintel, 0.105, 0.063, iron, 21)
  if (arched) arch(f, x, lintel, width / 2, rise, 0.115, 0, 0.194, 0xaa8262)
}
function yardGate(f, add, x, y, w, h) {
  f.panel(x, y - 0.087, y + h, 0.082, w + 0.134, 0x554738, 21)
  for (const s of [-1, 1]) {
    f.panel(x + w * s * 0.25, y + 0.01, y + h - 0.145, 0.114, w * 0.483, 0x62534a, 21)
    for (let i = 0; i < 5; i++)
      f.panel(x + s * (0.043 + i * 0.102) * w, y + 0.041, y + h - 0.117, 0.126, 0.042, 0x4d4238, 21)
  }
  add(x, y + h + 0.076, 0.247, w + 0.363, 0.12, 0.583, 0x7d7163)
}
export function glassBalcony(f, add, x, y, w, h, enclosed) {
  const edge = 0.89
  add(x, y - 0.019, 0.474, w + 0.152, 0.166, 1.034, 0xb29780)
  if (!enclosed) {
    add(x, y + 0.423, 0.876, w, 0.852, 0.125, 0xa4836b)
    for (const s of [-1, 1]) add(x + s * (w * 0.5 - 0.044), y + 0.421, 0.465, 0.102, 0.85, 0.854, 0xab8974)
    add(x, y + 0.905, 0.872, w + 0.025, 0.051, 0.141, iron)
    return
  }
  const metal = 0xdcd5c4
  for (const side of [-1, 1]) {
    add(x + side * (w * 0.5 - 0.035), y + h / 2, 0.453, 0.09, h, 0.915, 0x967967)
  }
  f.panel(x, y + 0.055, y + h, edge, w, metal, 21)
  f.panel(x, y + 0.718, y + h - 0.12, edge + 0.017, w - 0.164, 0x9fb3b8, 7, 0.88)
  for (const s of [-1, 0, 1])
    f.panel(x + w * s * 0.228, y + 0.67, y + h - 0.046, edge + 0.052, 0.057, metal, 21)
  add(x, y + h - 0.04, 0.52, w + 0.19, 0.142, 1.12, 0x716356)
}

// Each gap has two separately mapped faces. Leave the mapped doors in
// place, but omit shop and apartment glazing inside the vault.
const innerWalls = new Map([
  [218664818, [1, 3]],
  [218697577, [0, 2]],
  [220513115, [2, 1]],
  [220513119, [2, 1]],
  [222273304, [2, 1]],
  [473426850, [2, 1]],
])

export function avenueWall(...args) {
  return dressWall(drawAvenueWall, args)
}
function drawAvenueWall(q, p, k, f, add, sign, top, base, grade, occupied) {
  const { kind, floors, sides } = q,
    plan = sides[k],
    w = f.width
  const primary = k === q.front
  const step = (top - base) / floors
  const trim =
    kind === 'rose' ? 0xae7a60 : kind === 'ochre' ? 0xd2a47b : kind === 'heritage' ? 0x6c5e50 : 0xd6b59a
  const entries = wallEntries(p, k, occupied)
  if (k === innerWalls.get(q.id)?.[kind === 'wing' ? 1 : 0]) {
    const length = Math.min(q.depth, w)
    f.panel(0, Math.min(grade(-w / 2), grade(w / 2)) - 0.12, base + 0.454, 0.047, w, 0x544b47, 22)
    add(0, base + 2.26, 0.074, length, 0.095, 0.097, 0x695b47)
    for (const s of [-1, 1]) {
      add(s * w * 0.32, base + 2.3, 0.106, 0.118, 0.226, 0.118, iron)
      add(s * w * 0.32, base + 2.17, 0.152, 0.445, 0.116, 0.169, 0xffdf9f)
    }
    drawEntries(entries, f, add, grade, top)
    return
  }
  if (primary && q.passage) passage(q, f, add, top, base, grade)
  if (primary && kind === 'heritage') return heritage(q, p, k, f, add, top, base, grade, occupied, sign)
  if (primary && kind === 'gold') gold(f, add, top, base, sign)
  if (primary && kind === 'sil') sil(f, add, top, base, step, sign)
  if (!plan || !plan.replaceAll('-', '')) {
    drawEntries(entries, f, add, grade, top)
    return
  }
  const n = plan.length,
    bay = w / n
  const publicFace =
    primary &&
    ['arcade', 'ochre', 'gold', 'bay', 'band', 'gallery', 'store', 'colonnade', 'sil', 'end'].includes(kind)
  const store = publicFace || (primary && kind === 'rose' && (q.passage || p.use === 'retail'))
  const low = Math.min(grade(-w / 2), grade(w / 2)) - 0.62
  const lintel = base + step
  const cap = kind === 'gallery' ? 0x49814f : kind === 'store' ? q.roof || iron : trim
  const dark = kind === 'ochre' || kind === 'sil' || kind === 'tower'
  const frontEntry = plan.indexOf('g')
  if (p.front === k && !p.entrances?.length && frontEntry < 0 && !store && !occupied(0, 0.94) && w > 2.1) {
    const idx = plan.indexOf('t') >= 0 ? plan.indexOf('t') : Math.floor(n / 2)
    const x = bay * (idx + 0.5 - n / 2)
    if (plan[idx] !== '-' && !occupied(x, 0.91)) entries.push({ offset: x, type: floors > 3 ? 1 : 2 })
  }
  const blocked = (x, r) => occupied(x, r) || entries.some((e) => Math.abs(e.offset - x) < r + 1.08)
  if (primary) {
    f.panel(
      0,
      low,
      lintel - 0.147,
      0.021,
      w,
      dark ? 0x685a53 : kind === 'end' ? 0xefe7d8 : kind === 'gold' ? 0xb2987d : 0x967765,
      kind === 'end' ? 21 : 22,
      0.86,
    )
    if (floors > 1) add(0, lintel - 0.058, 0.14, w, 0.161, 0.323, dark ? 0x6b5245 : trim)
    if (kind === 'ochre' || kind === 'band' || kind === 'colonnade') {
      f.panel(0, top - step, top - 0.178, 0.035, w, kind === 'band' ? 0xb36550 : 0xdcab71, 1)
      add(0, top - step, 0.164, w, 0.196, 0.386, trim)
    }
    if (floors < 3 && w > 4) add(0, top - 0.198, 0.25, w, 0.143, 0.56, cap)
  }
  if (!(primary && kind === 'gold')) add(0, top - 0.046, 0.091, w + 0.026, 0.169, 0.262, q.roof ?? slate)
  if (primary && kind === 'end') {
    for (let i = 1; i < 5; i++) f.panel((i / 5 - 0.5) * w, lintel, top, 0.049, 0.048, 0x70504b, 21)
    for (let j = 1; j < floors; j++)
      f.panel(0, base + j * step, base + j * step + 0.035, 0.052, w, 0x7b564c, 21)
    add(0, lintel, 0.54, w + 0.23, 0.22, 1.2, 0xb8b4a8)
  }
  const portal = primary && kind === 'ministry' ? entries[0] : null
  if (portal) {
    const x = portal.offset,
      radius = Math.min(2.61, w * 0.139)
    const sill = grade(x),
      crown = top - step,
      wood = 0x672f25
    f.panel(x, sill - 0.059, crown, 0.064, radius * 2, 0x5c4942, 21)
    arch(f, x, crown, radius, step * 0.6, 0.251, 0, 0.38, trim)
    for (const s of [-1, 1]) {
      add(x + s * (radius + 0.203), (crown + sill) / 2, 0.274, 0.467, crown - sill, 0.643, trim)
      add(x + s * (radius + 0.202), crown, 0.278, 0.634, 0.236, 0.743, trim)
    }
    for (let j = 1; j < floors - 1; j++) {
      const y = base + j * step
      for (const s of [-1, 0, 1])
        sash(f, x + s * 1.34, y + 0.294, 1.257, step - 0.633, 0.098, wood, 0x8b999c, 8)
      if (j === 2 || j === 4) rail(add, x, y + 0.065, 4.258, 0.719)
    }
    f.panel(x, sill, lintel, 0.097, 4.41, wood, 21)
    for (const s of [-1, 0, 1]) {
      const u = x + s * 1.38
      f.panel(u, sill + 0.524, lintel - 0.872, 0.129, 1.194, 0x623f2e, s === 0 ? 21 : 8)
      f.panel(u, lintel - 0.763, lintel - 0.203, 0.132, 1.206, 0x85614d, 8)
      add(u - 0.503, sill + 1.43, 0.177, 0.045, 0.473, 0.087, 0xc7a15b)
    }
    for (let j = 0; j < 3; j++)
      add(x, sill + 0.087 - j * 0.084, 0.203 + j * 0.26, 4.718 + j * 0.23, 0.178, 0.339, 0xa9988a)
    f.panel(x + 3.476, sill + 1.796, sill + 2.316, 0.246, 0.825, 0x275577, 21)
  }
  drawEntries(portal ? entries.slice(1) : entries, f, add, grade, top)
  for (let i = 0; i < n; i++) {
    const shape = plan[i]
    if (shape === '-') continue
    const x = (i + 0.5 - n / 2) * bay,
      foot = grade(x)
    if (portal && Math.abs(x - portal.offset) < 3.33) continue
    const sashWidth = Math.min(bay * 0.604, 1.693)
    const column = primary && kind === 'colonnade' && shape === 'b'
    const archHead = primary && (shape === 'a' || ['colonnade', 'arcade', 'ochre'].includes(kind))
    const tower = shape === 't'
    const projected = primary && kind === 'bay' && (tower || (p.number === '8' && i === 0))
    const d = projected ? 0.604 : 0.059
    if (projected) add(x, (top + lintel) / 2, 0.302, bay - 0.045, top - lintel, 0.575, 0xa8725b)
    if (column) {
      for (const s of [-1, 1])
        add(x + bay * 0.465 * s, (top + lintel) / 2, 0.845, 0.191, top - lintel, 0.268, trim)
    }
    if (!blocked(x, bay * 0.432)) {
      const hi = lintel - 0.287
      if (shape === 'g') {
        yardGate(f, add, x, foot, Math.min(bay - 0.221, 3.489), Math.min(2.81, hi - foot - 0.086))
      } else if (store || shape === 'v') {
        const arched = archHead && bay > 2.43
        shopBay(
          f,
          x,
          foot,
          bay,
          Math.min(hi, foot + (kind === 'gold' ? 2.906 : 3.652)),
          i,
          arched,
          kind === 'gold',
        )
        if (!arched && (kind === 'store' || kind === 'gallery' || (kind === 'rose' && i % 3 === 0))) {
          const col = kind === 'gallery' ? 0x488d53 : kind === 'rose' ? 0x872f30 : cap
          const drop = Math.min(hi, foot + 2.725)
          add(x, drop, 0.49, bay - 0.064, 0.184, 1.057, col)
          add(x, drop - 0.141, 0.992, bay - 0.052, 0.223, 0.083, col)
        }
      } else {
        sash(
          f,
          x,
          foot + 0.52,
          sashWidth,
          Math.max(0.73, Math.min(1.689, hi - foot - 0.526)),
          0.066,
          0xc9bbad,
          0x9ca9ae,
        )
      }
    }
    if (primary && ['end', 'sil', 'gold'].includes(kind)) continue
    for (let j = 1; j < floors; j++) {
      const y = base + step * j
      const balcony = 'ble'.includes(shape)
      const height = step - (archHead && j === floors - 1 ? 1.226 : 0.941)
      const material = j % 3 === 0 && shape === 'w' ? 0x6a6760 : 0xe2d5c6
      const lo = y + (balcony ? 0.14 : 0.5)
      if (shape === 'p' && bay > 2.7) {
        for (const s of [-1, 1])
          sash(f, x + bay * s * 0.211, lo, bay * 0.319, height, d, material, 0xb9c7ce, 8)
      } else {
        const width = tower ? sashWidth * 0.684 : balcony ? Math.min(bay * 0.667, 2.257) : sashWidth
        const glint = shape === 'v' ? 0x7f94a0 : 0xb7c4cc
        if (kind === 'gallery' && primary)
          f.panel(x, y + 0.1, y + step - 0.085, 0.07, bay - 0.04, 0x718b8f, 21)
        else sash(f, x, lo, width, height + (balcony ? 0.301 : 0), d, material, glint, tower ? 9 : 7)
        if (archHead && j === floors - 1)
          arch(f, x, lo + height + 0.082, width * 0.517, 0.344, d + 0.1, 0, 0.118, trim)
      }
      if (balcony) {
        const span = Math.min(3.38, bay * 0.887)
        if (shape === 'b' && !column) rail(add, x, y + 0.057, span, 0.765, kind === 'arcade')
        else glassBalcony(f, add, x, y, span, step, shape === 'e' || (!column && j > 1 && (i + j) % 3 === 0))
      } else if (primary && bay > 2.6) {
        add(x, lo - 0.136, d + 0.107, shape === 'p' ? bay * 0.831 : sashWidth + 0.26, 0.124, 0.224, trim)
        if (shape === 'w' && bay > 3.18 && j % 3 === (i + 1) % 3)
          aircon(f, add, x + bay * 0.373, y + 0.702, d)
        if (tower && kind === 'ministry' && j === floors - 1)
          arch(f, x, lo + height + 0.063, 0.728, 0.382, 0.146, 0, 0.119, trim)
      }
    }
  }
  if (primary && w > 6 && kind !== 'sil' && kind !== 'gold' && kind !== 'end') {
    const x = -w * 0.5 + 0.216
    if (!blocked(x, 0.11)) add(x, (top + grade(x)) / 2, 0.225, 0.092, top - grade(x), 0.095, 0x736053)
  }
}
