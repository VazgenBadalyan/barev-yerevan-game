import { drawEntries, wallEntries } from './entrances.js'
import { coreWall, loggia } from './coreWalls.js'
import { aircon, arch, sash } from './prospectWalls.js'
import { yardGate } from './southWalls.js'
import { dressWall } from './frontDress.js'

const dark = 0x393433,
  plaster = 0xd3c1a4,
  grey = 0x807770
const house = [0xab7564, 0xe0caae, 0xaa8e76, 0xd5987c, 0xc6bda5, 0xc49483, 0xb0a091]
const wood = [0x395852, 0x6e4434, 0xe4d9c1, 0x4b6873, 0x614d42]

// Joined houses share party walls. Apply each change of render at the
// projection of a roof seam, including where the lane bends around a corner.
function terrace(q, k, f, add, base, top, grade, occupied, entries) {
  const { tones, faces } = q.row,
    [mid, slope] = faces[k]
  const side = q.sides[k],
    pitch = f.width / side.length
  const index = (x) => Math.min(tones.length - 1, Math.max(0, Math.floor(mid + (x * slope) / f.width)))
  const first = index(-f.width / 2),
    last = index(f.width / 2)
  const boundaries = [-f.width / 2]
  for (let i = Math.min(first, last) + 1; i <= Math.max(first, last); i++)
    boundaries.push(((i - mid) * f.width) / slope)
  boundaries.push(f.width / 2)
  boundaries.sort((a, b) => a - b)
  const high = base + (top - base) * 0.5
  for (let j = 1; j < boundaries.length; j++) {
    const a = boundaries[j - 1],
      b = boundaries[j],
      span = b - a,
      x = (a + b) / 2
    if (span < 0.03) continue
    const i = index(x),
      seed = i + q.id,
      wall = house[seed % 7]
    f.panel(
      x,
      Math.min(grade(a), grade(b)) - 0.38,
      top,
      0.017,
      span,
      wall,
      seed % 3 === 0 ? 27 : seed % 3 === 1 ? 22 : 24,
    )
    f.panel(x, Math.min(grade(a), grade(b)) - 0.39, base + 0.48, 0.028, span, grey, 22)
    add(x, top - 0.064, 0.112, span, 0.14, 0.26, tones[i])
    if (span > 3.2) {
      const u = b - 0.17,
        h = top - grade(u)
      add(u, top - h * 0.5, 0.107, 0.083, h, 0.094, seed % 3 ? grey : dark)
      if (seed % 3) f.panel(x, high - 0.13, high + 0.05, 0.036, span, 0x896553, 21)
      if (span > 7.9 && seed % 4 === 1) {
        add(x, top + 0.91, -0.62, 0.45, 1.99, 0.47, 0x9c624c)
        add(x, top + 1.91, -0.62, 0.57, 0.11, 0.59, grey)
      }
    }
  }
  const half = side.length * 0.5
  let prev = -1
  for (let j = 0; j < side.length; j++) {
    const code = side[j]
    if (code === '-') continue
    const x = pitch * (j + 0.5 - half),
      i = index(x),
      seed = i + q.id,
      frame = wood[seed % 5],
      y = grade(x)
    const deep = !'vgw'.includes(code)
    const door =
      code === 'g' || (code === 'r' && i !== prev && i === index(x + pitch) && i !== index(x - pitch))
    prev = i
    if (!occupied(x, pitch * 0.47) && !entries.some((e) => Math.abs(e.offset - x) < pitch * 0.5 + 0.85)) {
      if (door) yardGate(f, add, x, y, pitch, high - y, seed)
      else {
        const width = Math.min(1.64, pitch * 0.6)
        sash(f, x, y + 0.76, width, 1.52, 0.054, frame, 0xcdbda8, 7 + (seed % 3))
        if (seed % 3 !== 2)
          for (let t = -2; t <= 2; t++)
            f.panel(x + t * width * 0.184, y + 0.77, y + 2.27, 0.152, 0.031, 0x372b27, 21)
      }
    }
    if (deep && seed % 5 <= 1 && pitch > 2.13)
      loggia(f, add, x, high, pitch - 0.04, top - high, 0.86, seed, seed % 2 === 0, true)
    else {
      sash(f, x, high + 0.68, pitch * (seed % 2 ? 0.69 : 0.52), 1.79, 0.049, frame, 0xc5c4bc, 9 - (seed % 3))
      if (deep && j % 6 === 0) aircon(f, add, x, high + 0.31, 0.105)
    }
  }
}

function rounded(f, x, y, w, h, tint, frame, rise) {
  const spring = y + h - rise
  f.panel(x, y - 0.12, spring, 0.055, w + 0.21, frame, 21)
  f.panel(x, y, spring, 0.08, w, tint, 8, 0.76)
  arch(f, x, spring, w / 2, rise, 0.104, 0, 0.133, frame)
  for (const dir of [-1, 0, 1]) {
    const offset = w * 0.255 * dir
    f.panel(x + offset, y, spring + rise * (dir === 0 ? 0.99 : 0.84), 0.132, 0.068, frame, 21)
  }
  f.panel(x, spring - 0.058, spring + 0.038, 0.136, w, frame, 21)
}

function brewery(f, add, sign, base, top, grade, side) {
  const w = f.width,
    n = 8,
    pitch = w / n
  f.panel(0, base + 0.37, top - 0.22, 0.021, w, 0xaf7662, 27)
  for (let j = 0; j < n; j++) {
    const x = (j + 0.5 - n * 0.5) * pitch,
      y = grade(x)
    const gate = side
      .slice(Math.floor((j * side.length) / n), Math.ceil(((j + 1) * side.length) / n))
      .includes('g')
    rounded(f, x, y + 0.09, pitch * 0.636, base + 3.56 - y, gate ? 0x74533b : 0x968577, 0xb07c62, 1.53)
    for (let dir of [-1, 1])
      rounded(f, x + dir * pitch * 0.204, base + 5.79, 1.51, 3.18, 0x7d827d, 0xb78a70, 0.65)
    add(x - pitch * 0.487, (top + y) / 2, 0.165, 0.468, top - y, 0.362, 0x995e4c)
    add(x - pitch * 0.487, y + 0.42, 0.186, 0.623, 0.94, 0.44, 0x66564b)
    add(x - pitch * 0.487, base + 3.98, 0.23, 0.605, 0.154, 0.52, 0xb98762)
  }
  for (let [at, h, d, c] of [
    [4.1, 0.146, 0.258, 0xb58665],
    [9.86, 0.17, 0.23, 0x865341],
    [10.24, 0.41, 0.53, 0xb28061],
  ])
    add(0, base + at, 0.096, w, h, d, c)
  // A raised stair bay caps the west end. Its footprint stays within
  // the long south range. The height above the eave is a photo estimate.
  const left = -0.5 * w + pitch * 0.54
  add(left, top + 3.54, -5.33, pitch * 1.04, 7.32, 10.65, 0x946554)
  f.panel(left, top, top + 7.17, 0.026, pitch * 1.04, 0xa86e5c, 27)
  for (const x of [left - 1.43, left + 1.43]) {
    rounded(f, x, top + 1.41, 1.38, 4.67, 0x7c8182, 0xc09878, 0.62)
  }
  for (const dir of [-1, 1]) {
    const offset = left + dir * pitch * 0.49
    add(offset, top + 3.4, 0.142, 0.42, 7.34, 0.29, 0x8a5343)
    for (let i = 0; i < 3; i++) {
      add(offset + dir * 0.264, top + 3.66, -2.55 - 3.16 * i, 0.063, 4.1, 1.57, 0x3c3e42)
    }
  }
  add(left, top + 7.16, -5.33, pitch * 1.15, 0.42, 11.35, 0xbc9373)
  add(left, top + 7.51, -5.33, pitch * 1.19, 0.32, 11.64, 0x573c32)
  for (let x of [-8, 0, 8]) add(x, top + 1.82, -0.35, 0.137, 3.86, 0.159, dark)
  sign(0, 0, top + 1.57, 0.09, 20.2, 2.24)
  sign(1, 0, top + 3.55, 0.087, 17, 1.62)
}

function gnomon(f, add, base, top, grade, occupied, entries) {
  const n = 14,
    bay = f.width / n
  for (let i = 0; i < n; i++) {
    const x = bay * (i + 0.5 - n / 2),
      y = grade(x)
    const outside = i < 2 || i >= n - 2
    if (!occupied(x, bay * 0.48) && !entries.some((e) => Math.abs(e.offset - x) < bay * 0.5 + 0.84)) {
      const door = i === 3 || i === 10
      sash(
        f,
        x,
        door ? y - 0.08 : y + 0.56,
        bay * (door ? 0.48 : 0.61),
        door ? 3.96 : 3.37,
        0.073,
        dark,
        0xc2aa96,
        door ? 10 : 9,
      )
    }
    const w = bay * (outside ? 0.48 : 0.72),
      frame = outside ? 0xd0b092 : 0xdbbea1
    sash(f, x, base + 5.66, w, 3.22, 0.061, frame, 0xafc7cf, 8)
    rounded(f, x, base + 10.26, w, 4.67, 0xa5bec6, frame, 1.39)
    for (let m of [-1, 1]) f.panel(x + w * m * 0.252, base + 5.75, base + 8.82, 0.138, 0.063, frame, 21)
    if (!outside) {
      add(x - bay * 0.5, base + 10.24, 0.188, 0.47, 11.59, 0.395, 0x935541)
      add(x - bay * 0.5, base + 15.79, 0.236, 0.714, 0.447, 0.526, 0xb77a5d)
      f.panel(x, base + 9.18, base + 9.85, 0.111, w, 0x904e39, 27)
    }
  }
  for (let [y, d] of [
    [base + 4.42, 0.37],
    [top - 1.066, 0.24],
    [top - 0.14, 0.561],
  ])
    add(0, y, 0.102, f.width, 0.25, d, 0xa56550)
}

// Each block at 4, 4/1 and 4/2 has a different mix of open and glazed
// rooms. The narrow returns are blind where they face the next slab.
function isakov(q, k, f, add, sign, base, top, grade) {
  const side = q.sides[k],
    step = (top - base) / 9
  if (f.width < 21) {
    if (f.width > 10) {
      f.panel(0, base + 1, top - 0.11, 0.032, f.width - 0.46, 0x9d6950, 27)
      if (q.id !== 220283491 && (k === 3 || k === 4)) {
        f.panel(0, base + 7, top - 3.15, 0.068, f.width * 0.77, 0x8aa73e, 21)
        sign(5, 0, base + 16.89, 0.099, f.width * 0.768, 19.67)
      }
    }
    const slot = side.indexOf('g')
    if (slot !== -1) {
      const x = f.width * ((slot + 0.5) / side.length - 0.5)
      sash(f, x, grade(x) - 0.06, 1.49, 2.55, 0.076, dark, 0x606460, 9)
      add(x, grade(x) + 2.64, 0.273, 2.23, 0.15, 0.56, plaster)
    }
    return
  }
  const bay = f.width / side.length
  for (let j = 0; j < side.length; j++) {
    const x = (j + 0.5 - side.length / 2) * bay,
      code = side[j]
    if (code === '-') continue
    const middle = j === 4 || j === 5,
      d = code === 'v' ? 0.225 : code === 'w' || code === 'g' ? 0.48 : 0.92
    if (!middle) add(x, top - 0.018, d * 0.36, bay, 0.34, d * 1.21, 0xa68b6a)
    for (let level = 0; level < 9; level++) {
      const seed = q.id + level * 11 + j * 3,
        y = base + level * step
      if (!level && code === 'g') {
        yardGate(f, add, x, grade(x), bay, base + step - grade(x), seed)
        continue
      }
      if (middle || !level) {
        sash(f, x, y + 0.847, bay * 0.57, 1.68, 0.067, seed % 4 ? plaster : grey, 0xabc3cd, 8)
        if (middle && level % 3 === 1) aircon(f, add, x, y + 0.473, 0.074)
      } else {
        const open = seed % 5 === 0 || seed % 11 === 3
        loggia(f, add, x, y, bay - 0.038, step, d, seed, !open, false)
        add(x, y + 0.113, d - 0.02, bay, 0.247, 0.122, seed % 4 === 2 ? 0xb4916b : 0xaea08c)
      }
    }
  }
}

function office(k, f, add, sign, base, top, grade) {
  const curve = k >= 3 && k <= 7,
    w = f.width,
    step = (top - base) / 9
  const colour = 0xb79464
  f.panel(0, Math.min(grade(-w / 2), grade(w / 2)) - 0.18, top + 0.05, 0.03, w, 0x415e80, 21)
  const n = Math.ceil(w / 1.68)
  for (let i = 0; i < 9; i++) {
    const y = base + i * step
    f.panel(0, y + 0.09, y + step - 0.087, 0.063, w, curve ? 0x91b0df : 0xabc8d9, 8, 0.98, n)
    for (let j = 0; j < n; j++) f.panel(w * (j / n - 0.5), y, y + step, 0.1, 0.068, 0x40506a, 21)
    if (curve) continue
    if (i >= 6 || i === 0) add(0, y + step - 0.31, 0.137, w, 0.64, 0.336, colour)
    else {
      const a = k === 8 ? -1 : 1
      for (let j = 0; j < 2; j++) {
        const x = a * (0.28 - j * 0.16) * w
        if (w > 8) add(x, y + step / 2, 0.126, 1.15, step, 0.285, colour)
      }
    }
  }
  add(0, top + 0.124, 0.057, w, 0.34, 0.29, colour)
  if (k === 2) {
    add(0, base + 3.49, 0.65, w * 0.63, 0.35, 1.45, 0x263b49)
    sign(4, 0, base + 4.17, 0.231, 6.5, 1.15)
  }
}

function rooftopCourt(k, f, add, sign, base, top, grade) {
  const width = f.width
  const n = Math.round(width / 4.21),
    bay = width / n
  for (let i = 0; i < n; i++) {
    const x = bay * (i + 0.5 - n / 2)
    f.panel(x, grade(x) - 0.31, top - 4, 0.06, bay, 0x543e37, 22)
    f.panel(x, top - 4, top, 0.052, bay, 0x617180, 8, 0.52)
    add(x - bay * 0.5, top - 1.37, 0.149, 0.16, 10.35, 0.158, 0x342c2a)
    for (let j = 0; j < 6; j++)
      f.panel(x + ((j - 2.5) * bay) / 6, top, top + 3.67, 0.082, 0.024, 0x413b39, 21)
  }
  for (let j = 0; j < 15; j++)
    add(0, top - 4.9 + j * 0.356, 0.208, width, 0.176, 0.234, j % 4 === 0 ? 0x493634 : 0x352e2c)
  for (let h of [0.19, 1.94, 3.65]) add(0, top + h, 0.14, width, 0.072, 0.1, dark)
  if (k === 0) {
    for (const x of [-width * 0.31, width * 0.25]) {
      sash(f, x, grade(x) - 0.055, 3.21, 3.34, 0.084, dark, 0xb5aa9f, 11)
      add(x, grade(x) + 3.55, 0.4, 4.26, 0.183, 0.95, dark)
    }
  }
  if (k === 3 || k === 0) sign(3, 0, base + 3.91, 0.225, 10.67, 1.41)
}

// Markets have independent shutters and awnings. The larger engineering
// sheds use a clerestory and fewer, wider loading bays instead of balconies.
function workshop(q, k, f, add, sign, base, top, grade, entries, occupied) {
  const side = q.sides[k],
    bay = f.width / side.length
  const market = q.kind === 'surmalu' || q.kind === 'bazaar'
  for (let j = 0; j < side.length; j++) {
    const code = side[j]
    if (code === '-') continue
    const x = bay * (j + 0.5 - side.length / 2),
      y = grade(x),
      seed = q.id + j + k
    const front = k === q.front || code === 'r',
      deep = !'vwg'.includes(code)
    const clear = !occupied(x, bay * 0.47) && !entries.some((e) => Math.abs(e.offset - x) < bay * 0.5 + 0.83)
    if (clear && (code === 'g' || (front && market))) {
      const hi = Math.min(y + 3.18, top - 0.46)
      const closed = code !== 'g' && seed % 4 === 2
      f.panel(x, y - 0.09, hi, 0.064, bay - 0.08, dark, 21)
      f.panel(
        x,
        y + 0.09,
        hi - 0.094,
        0.106,
        bay - 0.248,
        closed ? 0x886e61 : 0xc3a07c,
        closed ? 25 : 15 + (seed % 5),
      )
      if (closed) {
        for (let i = 1; i < 8; i++)
          f.panel(x, y + ((hi - y) * i) / 8, y + ((hi - y) * i) / 8 + 0.057, 0.135, bay - 0.239, grey, 21)
      } else f.panel(x, y, hi, 0.128, 0.063, dark, 21)
      const d = deep ? 1.16 : 0.259
      add(
        x,
        hi + 0.093,
        d * 0.5,
        bay,
        0.18,
        d,
        market ? [0x743839, 0x294739, 0x5d514b][Math.floor(j / 3) % 3] : dark,
      )
    }
    if (top - y > 5.12) {
      const tall = top - y > 11
      for (let level = 0; level < (tall ? q.floors - 1 : 1); level++) {
        const h = top - 0.62 - (tall ? (level * (top - base)) / q.floors : 0)
        f.panel(x, h - 1.47, h, 0.075, bay - 0.32, market ? 0x86888d : 0x9ea7a4, 9, 0.74)
        f.panel(x, h - 1.47, h, 0.115, 0.054, grey, 21)
      }
    }
    if (j % 2 === 0) add(x - bay * 0.466, (top + y) / 2, 0.09, 0.17, top - y, 0.16, grey)
  }
  if (q.kind === 'brewery' && [3, 4, 5, 6, 18].includes(k)) {
    for (let i = 0; i < side.length; i++)
      if (side[i] !== '-' && side[i] !== 'g') {
        let x = bay * (i + 0.5 - side.length / 2)
        rounded(f, x, base + 3.14, bay * 0.52, 3.91, 0x778383, 0xb38970, 0.77)
      }
  }
  if (q.kind === 'surmalu' && k === q.front) sign(2, 0, top - 0.97, 0.242, 12.44, 1.83)
}

export function southwestWall(...args) {
  return dressWall(drawSouthwestWall, args)
}
function drawSouthwestWall(q, p, k, f, add, sign, top, base, grade, occupied) {
  const side = q.sides[k]
  if (!side || !side.replaceAll('-', '')) return
  const kind = q.kind
  const entries = wallEntries(p, k, occupied)
  // Tsaturyan 34/2 has both a three metre height and two mapped levels.
  // Keep both source attributes. Fit one visible storey under its low eave.
  if (p.measured && (top - base) / q.floors < 2.2)
    return coreWall({ ...q, floors: 1 }, p, k, f, add, sign, top, base, grade, occupied)
  if (q.row) terrace(q, k, f, add, base, top, grade, occupied, entries)
  else if (kind === 'brewery' && k === q.front) brewery(f, add, sign, base, top, grade, side)
  else if (kind === 'gnomon' && k === q.front) gnomon(f, add, base, top, grade, occupied, entries)
  else if (kind === 'digitain') office(k, f, add, sign, base, top, grade)
  else if (kind === 'foodpark') rooftopCourt(k, f, add, sign, base, top, grade)
  else if (kind === 'isakov') isakov(q, k, f, add, sign, base, top, grade)
  else if (['works', 'hallSouth', 'brewery', 'surmalu', 'bazaar', 'gnomon'].includes(kind))
    workshop(q, k, f, add, sign, base, top, grade, entries, occupied)
  else return coreWall(q, p, k, f, add, sign, top, base, grade, occupied)
  drawEntries(entries, f, add, grade, top)
}
