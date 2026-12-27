// Wall coordinates run from -width/2 to width/2, with positive depth
// pointing outside. The geometry joins the district's indexed stone and trim
// batches, including the intrados, rails and glazing.
import { eminFront } from './eminHouse.js'
import { wallEntries, drawEntries } from './entrances.js'
import { dressWall } from './frontDress.js'
const iron = 0x403d3b,
  glass = 0xadc3cf,
  recess = 0x443b36

function arch(f, x, foot, rise, r, tint, depth, cap) {
  const center = foot + rise - r
  f.panel(x, foot, center, 0.082, r * 2, glass, 8, 0.67)
  const at = (i, d) => [x + r * Math.cos((i * Math.PI) / 16), center + r * Math.sin((i * Math.PI) / 16), d]
  for (let i = 0; i < 16; i++) {
    const a = at(i, depth),
      b = at(i + 1, depth)
    const c = at(i, 0.082),
      d = at(i + 1, 0.082)
    f.quad([a, [a[0], cap, depth], [b[0], cap, depth], b], 1, tint, null, 0.91)
    f.quad([a, b, d, c], 21, 0x7c685e, null, 0.8)
    f.quad([[c[0], center, 0.082], c, d, [d[0], center, 0.082]], 21, 0x26323a)
  }
  for (const s of [-1, 1]) {
    const u = x + s * r
    f.quad(
      [
        [u, foot, depth],
        [u, foot, 0.082],
        [u, center, 0.082],
        [u, center, depth],
      ],
      21,
      0x776454,
    )
  }
  f.panel(x, foot, center + r, 0.108, 0.076, iron, 21)
}

function studioGlass(f, x, lo, hi, width) {
  const pane = width / 3
  f.panel(x, lo, hi, 0.113, width, 0x26303c, 21)
  for (const s of [-1, 0, 1]) {
    const u = x + s * pane
    f.panel(u, lo + 0.12, hi - 0.13, 0.131, pane - 0.079, s === 0 ? 0x49626e : 0x3a4c5a, 21, 0.47)
    f.panel(u, lo + (hi - lo) * 0.66, lo + (hi - lo) * 0.66 + 0.055, 0.143, pane, iron, 21)
  }
}
function cascadeOffice(f, add, top, floor) {
  // Four staggered tiers step down towards the city. Each row has
  // one more arch and shares the masonry piers with the row above.
  const n = 5,
    bay = f.width / n,
    r = bay * 0.446
  const unit = 3.85
  const stone = 0xefe4d7
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5 - n / 2) * bay
    const bottom = floor(x) - 0.08
    const ledge = top - unit * 4
    if (ledge > bottom + 0.52) {
      f.panel(x, bottom, ledge, 0.09, bay, 0xbdafa2, 1, 0.67)
      if (ledge > bottom + 1.87) studioGlass(f, x, ledge - 1.6, ledge - 0.36, bay * 0.72)
    }
    let cap = top - 0.42
    for (let j = 0; j < 4; j++) {
      const foot = top - (j + 1) * unit
      if (foot < bottom - 0.1) break
      if (i < 2 + j) {
        const low = j === 0 && i === 0 ? Math.max(foot - unit, bottom) : foot
        arch(f, x, low, cap - low - 0.23, r, stone, 0.68, cap)
        add(x, low + 0.09, 0.38, 2 * r, 0.18, 0.76, 0xccbbae)
        const head = cap - 0.23 - r
        if (low < foot) {
          studioGlass(f, x, low + 0.16, foot - 0.14, 2 * r)
          add(x, foot, 0.172, 2 * r, 0.31, 0.12, iron)
        }
        if (head > foot + 0.3) studioGlass(f, x, foot + 0.047, head, 2 * r)
        if (j === 0 && i === 0) break
      } else {
        studioGlass(f, x, foot + 0.26, cap - 0.08, 2 * r)
        add(x, foot + 0.13, 0.28, bay, 0.28, 0.56, stone)
      }
      cap = foot
    }
    for (const s of [-1, 1])
      add(x + (s * (r + bay / 2)) / 2, (top + bottom) / 2, 0.36, bay / 2 - r, top - bottom, 0.72, stone)
  }
  add(0, top - 0.22, 0.34, f.width + 0.16, 0.56, 0.81, stone)
  add(0, top + 0.12, 0.36, f.width + 0.2, 0.095, 0.83, iron)
}

function centre(f, add, plate, top, grade, front) {
  const w = f.width,
    base = top - 8.4,
    cap = top - 1.82
  const n = Math.max(3, Math.round(w / 3.28))
  for (let i = 0; i < n; i++) {
    const x = w * ((i + 0.5) / n - 0.5)
    for (const [lo, hi] of [
      [base + 0.2, base + 3.39],
      [base + 3.46, cap],
    ]) {
      studioGlass(f, x, lo, hi, w / n - 0.047)
      add(x, (lo + hi) / 2, 0.154, 0.072, hi - lo, 0.089, iron)
    }
    for (let y = base - 3.36; y > grade(x) + 0.4; y -= 3.4) {
      f.panel(x, y, y + 1.32, 0.08, 1.19, recess, 21)
      f.panel(x, y + 0.08, y + 1.24, 0.105, 1.04, 0x7e8d92, 9)
    }
  }
  const sand = 0xd5b59a
  add(0, (top + cap) / 2, 1.17, w + 0.22, top - cap, 2.56, sand)
  add(0, top + 0.04, 1.22, w + 0.32, 0.14, 2.62, 0x655648)
  add(0, base - 0.07, 1.38, w + 0.41, 0.46, 3.14, sand)
  for (let i = 0; i <= n; i++) {
    const x = (w - 0.58) * (i / n - 0.5)
    const y = grade(x)
    add(x, (cap + base) / 2, 1.94, 0.42, cap - base, 0.42, sand)
    add(x, base + 0.21, 1.94, 0.46, 0.22, 0.46, 0x70635b)
    if (y < base - 0.27) add(x, (y + base) / 2, 1.29, 0.67, base - y + 0.29, 2.64, 0xc4a289)
    if (y < base - 1.72) add(x, base + 0.59, 2.85, 0.05, 0.97, 0.05, iron)
  }
  add(0, base + 1.08, 2.85, w, 0.067, 0.09, iron)
  if (front) {
    // Recessed return carrying the name, with a narrow green exhibit panel.
    const end = -w / 2 + 0.42
    add(end, base + 3.31, 1.19, 0.56, 6.62, 2.37, sand)
    add(end + 1.1, base + 3.16, 1.85, 1.68, 6.32, 0.178, 0x174139)
    for (let i = 0; i < 3; i++)
      add(end + 1.61, base + 5.67 - i * 0.348, 1.965, 0.236, 0.246, 0.076, [0x165f83, 0xe6d68b, 0x97382d][i])

    const u = -w * 0.216
    plate(0, u, top - 0.739, 2.461, 6.75, 0.52)
    plate(1, u, top - 1.254, 2.461, 6.75, 0.49)
  }
}

function balcony(f, add, x, y, width, step, kind, sarmen, level, index) {
  const screened = sarmen && level === 0
  const closed =
    kind === 'e' || (sarmen && ((level === 3 && [1, 2, 9].includes(index)) || (level === 4 && index > 9)))
  const depth = sarmen ? 1.18 : kind === 'l' ? 0.67 : 0.91
  const w = sarmen ? width : width * 0.93
  const sill = 0xc4ac95
  add(x, y + 0.083, depth * 0.48, w, 0.19, depth + 0.084, sill)
  if (closed) {
    f.panel(x, y + 0.17, y + step - 0.05, depth, w, 0xc2bfb4, 21)
    for (const s of [-1, 1]) {
      add(x + s * (w * 0.5 - 0.052), y + step * 0.5, depth * 0.5, 0.105, step, depth, sill)
      f.panel(x + s * w * 0.226, y + 0.94, y + step - 0.22, depth + 0.015, w * 0.435, glass, 7)
    }
    return
  }
  const height = screened ? step - 0.12 : 1.01
  add(x, y + 1.07, depth, w, 0.06, 0.065, iron)
  if (screened) add(x, y + height, depth, w, 0.07, 0.06, iron)
  if (kind === 'l' && !sarmen) {
    f.panel(x, y + 0.18, y + 1, depth - 0.055, w, 0x67747b, 21)
    for (const s of [-1, 1])
      add(x + s * (width / 2 - 0.064), y + step / 2, depth / 2, 0.133, step, depth, 0xcbb7a4)
  } else {
    const bars = Math.ceil(w / (screened ? 0.18 : 0.34))
    for (let i = 0; i < bars; i++)
      f.panel(x + w * (i / bars - 0.5), y + 0.16, y + height, depth, 0.038, iron, 21)
    for (const s of [-1, 1]) add(x + s * w * 0.495, y + 1.07, depth * 0.5, 0.047, 0.064, depth, iron)
  }
  if (sarmen && [2, 6, 11].includes(index) && level === 2) {
    add(x, y + 1.8, depth - 0.21, w, 0.023, 0.02, iron)
    for (let i = 0; i < 4; i++)
      f.panel(
        x + (i - 1.5) * 0.54,
        y + 1.22 + (i % 2) * 0.13,
        y + 1.82,
        depth - 0.202,
        0.46,
        [0xf1e9e1, 0x947e87, 0x465b74, 0xe5c3b0][i],
        21,
      )
  }
}

function sideDoor(f, add, grade, top, plate) {
  const y = grade(0)
  const h = Math.min(top - y - 0.16, 5.77)
  f.panel(0, y - 0.1, y + h, 0.053, 4.32, 0xc8c3bc, 1)
  // The low glass canopy and paired slat walls flank the lateral door.
  for (const s of [-1, 1]) {
    const w = f.width / 2 - 4.91
    f.panel(s * (4.91 + w / 2), grade(s * f.width * 0.38) - 0.45, top - 0.09, 0.058, w, 0x978d85, 21, 0.81)
    for (let i = 0; i < 8; i++) {
      const x = s * (4.98 + ((i + 0.5) * (w - 0.1)) / 8)
      const foot = grade(x)
      add(x, (top + foot) / 2, 0.176, 0.067, top - foot, 0.29, 0x666059)
    }
    add(s * 4.934, (top + grade(s * 4.934)) / 2, 0.25, 0.224, top - grade(s * 4.934), 0.56, 0xc0b9ae)
  }
  for (let i = -2; i <= 2; i++) add(i * 1.19, y + h + 0.081, 0.556, 0.051, 0.043, 1.16, iron)
  add(0, top - 0.19, 0.162, f.width, 0.256, 0.462, 0x3d4345)
  f.panel(0, y + 0.05, y + 2.81, 0.124, 2.01, iron, 21)
  studioGlass(f, 0, y + 0.09, y + 2.68, 1.81)
  for (const s of [-1, 1]) {
    add(1.93 * s, y + h / 2, 0.52, 0.97, h, 1.13, 0xa59a8c)
    add(3.65 * s, y + h * 0.42, 0.189, 2.45, h * 0.84, 0.4, 0x956642)
    for (let j = 0; j < 32; j++)
      f.panel(3.65 * s, y + j * h * 0.026, y + j * h * 0.026 + 0.096, 0.412, 2.44, 0xbc9160, 21)
    add(s * 0.11, y + 1.21, 0.214, 0.047, 0.613, 0.066, 0x918372)
  }
  add(0, y + h, 0.47, 4.87, 0.13, 1.31, 0x908b82)
  add(0, y + 0.06, 0.41, 3.02, 0.141, 1.15, 0x706559)
  plate(2, 0, y + 3.79, 0.186, 2.74, 0.474)
}

function garage(f, add, x, y, bay, head, stone) {
  const w = Math.min(bay - 0.22, 3.34),
    h = Math.min(2.52, head - y - 0.21)
  if (h < 1.85 || w < 1.52) return
  f.panel(x, y - 0.23, y + h + 0.12, 0.104, w + 0.21, recess, 21)
  f.panel(x, y - 0.2, y + h, 0.124, w, stone, 21)
  for (let i = 1; i <= 9; i++) f.panel(x, y + (i * h) / 10, y + (i * h) / 10 + 0.023, 0.143, w, iron, 21)
  add(x, y + h + 0.12, 0.14, w + 0.23, 0.21, 0.46, 0x99816f)
  add(x, y + 0.31, 0.169, 0.29, 0.06, 0.068, 0xd5c4ad)
}

function gable(f, add, x, y, w) {
  const dye = 0xe7c799
  f.quad(
    [
      [x - w / 2, y, 0.39],
      [x + w / 2, y, 0.39],
      [x, y + 1.2, 0.39],
      [x, y + 1.2, 0.39],
    ],
    1,
    dye,
  )
  const a = Math.atan2(1.2, w / 2)
  for (const s of [-1, 1])
    add(x + (s * w) / 4, y + 0.64, 0.24, Math.hypot(w / 2, 1.2) + 0.17, 0.144, 0.6, 0x935344, -s * a)
}

export function cascadeWall(...args) {
  return dressWall(drawCascadeWall, args)
}
function drawCascadeWall(q, p, k, f, add, plate, top, ground, grade, occupied) {
  const { sides, feature, floors } = q
  const plan = sides[k],
    w = f.width
  const active = k === p.front,
    step = (top - ground) / floors
  if (feature === 'emin' && active) return eminFront(p, k, f, add, top, ground, grade, occupied)
  const lip = q.roof == null ? 0xbca78f : 0x695141
  add(0, top - 0.05, 0.06, w + 0.045, 0.21, 0.31, lip)
  if (feature === 'grocer' && [0, 1, 2].includes(k)) {
    const street = grade(0)
    const ledge = Math.min(top - 0.17, street + 2.99)
    f.panel(0, Math.min(grade(-w / 2), grade(w / 2)) - 0.23, ledge, 0.042, w, 0x553e36, 21)
    add(0, ledge, 0.197, w, 0.13, 0.46, 0x4a3331)
    if (ledge + 0.32 < top) {
      f.panel(0, ledge + 0.05, top - 0.1, 0.044, w, 0xcb967c, 1)
      for (let i = 0; i < 3; i++)
        f.panel(0, ledge + 0.12 + i * 0.088, ledge + 0.165 + i * 0.088, 0.061, w, 0x765647, 21)
    }
    drawEntries(wallEntries(p, k, occupied), f, add, grade, top)
    return
  }
  if (!plan || !plan.replaceAll('-', '')) return
  if (feature === 'arch' && k === 18) return cascadeOffice(f, add, top, grade)
  if (feature === 'centre' && [0, 2, 8].includes(k)) return centre(f, add, plate, top, grade, k === 0)
  if (feature === 'atelier' && active) return sideDoor(f, add, grade, top, plate)
  const sarmen = feature === 'sarmen' && k === 7
  const round = feature === 'round'
  const high = round || feature === 'link'
  const bay = w / plan.length
  const doors = wallEntries(p, k, occupied)
  if (active && !p.entrances?.length && w >= 2.2 && !occupied(0, 0.92) && feature !== 'substation') {
    const pos = plan.indexOf('t')
    const i = pos >= 0 ? pos : Math.floor(plan.length / 2)
    if (plan[i] !== '-') doors.push({ offset: (i + 0.5) * bay - w / 2, type: floors > 2 ? 1 : 2 })
  }
  const blocked = (x, r) => occupied(x, r) || doors.some((d) => Math.abs(d.offset - x) < r + 1.05)
  drawEntries(doors, f, add, grade, top)
  if (feature === 'substation') {
    for (const s of [-1, 1])
      for (let i = 0; i < 7; i++)
        f.panel(w * 0.23 * s, top - 0.62 - i * 0.116, top - 0.546 - i * 0.116, 0.046, w * 0.286, iron, 21)
    return
  }
  if (sarmen) {
    add(0, top + 0.14, 0.618, w + 0.32, 0.21, 1.49, 0x746861)
    add(0, top - 0.24, 1.207, w, 0.089, 0.09, 0x6a6663)
    for (const x of [-w * 0.433, -w * 0.087, w * 0.187, w * 0.44]) {
      const y = grade(x)
      add(x, (ground + y) / 2, 0.36, 0.431, ground - y + 0.14, 0.77, 0xa78a77)
    }
  }
  if (feature === 'hills' && active && w > 14) plate(3, 0, ground + 2.93, 0.469, 4.7, 0.61)
  if (high || sarmen || feature === 'civic' || feature === 'veranda') {
    for (let j = 0; j < floors; j++)
      add(0, ground + j * step + 0.025, 0.121, w + 0.124, 0.209, 0.337, sarmen ? 0xae9281 : 0xe0d1c2)
  }
  for (let i = 0; i < plan.length; i++) {
    const kind = plan[i]
    if (kind === '-') continue
    const x = bay * (i + 0.5) - w / 2
    const foot = grade(x)
    const wall = kind === 't'
    const wide = 'pelba'.includes(kind)
    const balconyBay = 'bel'.includes(kind) && bay > 1.94
    const pane = Math.min(bay * (wide ? 0.79 : 0.59), wall ? 1.09 : wide ? 3.11 : 1.84)
    const industrial = ['civic', 'atelier', 'office', 'arch'].includes(feature)
    const shade = kind === 'e' ? 0xa1aca9 : glass
    if (high && !blocked(x, bay * 0.43)) {
      const lo = foot + 0.16,
        hi = ground + step - 0.24
      studioGlass(f, x, lo, hi, bay * 0.866)
      add(x, hi + 0.06, 0.27, bay * 0.98, 0.11, 0.52, 0x4b4847)
    }
    if (wall && floors > 1) f.panel(x, foot, top - 0.29, 0.042, bay * 0.76, high ? 0x605958 : 0x987e6c, 21)
    if (sarmen) {
      if (i % 2 === 0)
        add(x - bay / 2 + 0.064, (ground + top) * 0.5, 0.534, 0.28, top - ground, 1.11, 0xb39680)
      if ([2, 7, 12].includes(i)) {
        const u = x - bay * 0.5
        add(u, (top + foot) * 0.5, 1.26, 0.157, top - foot, 0.157, 0x8e9899)
        for (let j = 0; j < floors; j++) add(u, ground + step * j + 0.33, 1.26, 0.227, 0.127, 0.23, 0x686b6a)
      }
      if (ground - foot > 1.15) f.panel(x, ground - 0.96, ground - 0.44, 0.081, 0.79, 0x302928, 21)
    }
    if (kind === 'a') {
      const r = bay * 0.206
      for (const s of [-1, 1])
        arch(f, x + s * bay * 0.236, top - step + 0.16, step - 0.56, r, 0xe7c799, 0.368, top)
      gable(f, add, x, top, bay)
      for (const s of [-1, 1])
        add(x + s * bay * 0.472, (top + ground) / 2, 0.182, 0.19, top - ground, 0.392, 0xe4c493)
      if (!blocked(x, bay * 0.43) && step > 2.7)
        arch(f, x, ground + 0.07, step * 1.78, bay * 0.421, 0xe7c799, 0.37, ground + 2 * step)
    }
    // Continuous level lines across corners, with lower openings only
    // where the hill drops enough to expose their entire height.
    const low = sarmen ? 0 : -Math.min(5, Math.max(0, Math.floor((ground - foot + 0.23) / step)))
    for (let j = low; j < floors; j++) {
      const y = ground + step * j,
        near = y < foot + 2.59
      if (kind === 'a' && (j === floors - 1 || (j >= 0 && j < 2 && !blocked(x, bay * 0.43)))) continue
      if (high && j === 0 && !blocked(x, bay * 0.43)) continue
      if (near && blocked(x, pane / 2)) continue
      if (near && (kind === 'g' || (j < 0 && active && i % 3 === 0 && !industrial))) {
        garage(f, add, x, foot, bay, y + step, kind === 'g' ? 0x575956 : 0x735146)
        continue
      }
      const lo = y + (balconyBay && (j > 0 || sarmen || high) ? 0.21 : wall ? 0.45 : industrial ? 0.62 : 0.82)
      const hi = y + step - (wall ? 0.25 : industrial ? 0.38 : 0.52)
      if (lo < foot + 0.07 || lo + 0.61 > hi) continue
      if (balconyBay && j >= 0 && (j > 0 || sarmen || high)) {
        f.panel(x, y + 0.12, y + step - 0.1, 0.068, bay * 0.96, sarmen ? 0x82766b : 0x615753, 21, 0.53)
        balcony(f, add, x, y, bay, step, kind, sarmen, j, i)
      }
      if (kind === 'a') {
        for (const s of [-1, 1]) f.panel(x + s * bay * 0.222, lo, hi, 0.086, bay * 0.364, shade, 7)
      } else {
        f.panel(x, lo - 0.085, hi + 0.104, 0.087, pane + 0.15, recess, 21)
        f.panel(x, lo, hi, 0.115, pane, shade, wall ? 8 : wide ? 7 : 9, 0.83)
        if (!high && (!wide || industrial)) add(x, lo - 0.089, 0.137, pane + 0.26, 0.136, 0.28, 0xdac3ad)
        if (industrial || sarmen) f.panel(x, lo, hi, 0.14, 0.06, iron, 21)
        if (feature === 'office' || feature === 'arch') studioGlass(f, x, lo, hi, pane)
        if (feature === 'civic' && j === 0)
          for (let b = -2; b <= 2; b++) f.panel(x + b * pane * 0.18, lo, hi, 0.16, 0.036, iron, 21)
      }
    }
    if (ground - foot > 1.48 && !sarmen && !blocked(x, bay * 0.45)) {
      const lvl = ground + low * step
      if (lvl > foot + 1.21) f.panel(x, lvl - 0.81, lvl - 0.39, 0.078, Math.min(1.14, bay * 0.53), iron, 21)
    }
  }
  if (feature === 'villa' && w > 14) gable(f, add, 0, top, w * 0.35)
  if (floors < 3 && active && w > 4 && !feature) {
    const x = -w / 2 + 0.215
    add(0, top - 0.43, 0.223, w, 0.071, 0.079, 0xb9873b)
    add(x, (top - 0.43 + grade(x)) / 2, 0.218, 0.096, top - 0.43 - grade(x), 0.104, 0xb9873b)
  }
}
