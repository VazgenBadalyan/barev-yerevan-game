import { arch, sash, rail, glassBalcony, aircon } from './prospectWalls.js'
import { drawEntries, wallEntries } from './entrances.js'
import { southeastWall } from './southWalls.js'
import { dressWall } from './frontDress.js'

const steel = 0x394045,
  pearl = 0xe7e3d9,
  blue = 0x4488ba,
  smoke = 0x657888,
  stone = 0xe3c7a5
const infill = {
  garage: 'shed',
  shed: 'shed',
  factory: 'mixed',
  roseHouse: 'mixed',
  stack: 'panel',
  stoneShop: 'mixed',
  villa: 'lane',
  yard: 'yard',
  school: 'school',
  tower: 'tower',
}

// Shared strips keep the mullions flush at the bends in the surveyed wall.
// Use the existing night shader for lit offices, without extra light sources.
function windows(f, x, y, t, w, d, tint, level, spacing = 1.52) {
  const n = Math.max(1, Math.round(w / spacing)),
    bay = w / n
  for (let i = 0; i < n; i++) {
    const a = x + (i + 0.5 - n / 2) * bay
    const lit = (i * 7 + level * 13 + Math.floor(Math.abs(x))) % 17 < (level === 0 ? 9 : 5)
    f.panel(a, y, t, d, bay + 0.004, tint, lit ? 28.2 : 28)
    if (i) f.panel(a - bay / 2, y, t, d + 0.025, 0.049, steel, 21)
  }
}

// A shallow barrel roof cantilevers out past the end of the office block.
function canopy(f, add, top) {
  const half = f.width / 2 + 1.65
  function point(i, z, h) {
    const s = i / 14 - 1
    return [s * half, top + 1.05 + 3.06 * (1 - s * s) + z * 0.029 + h, z + Math.min(0, (s + 0.8) * 13)]
  }
  for (let i = 0; i < 28; i++) {
    const a = point(i, 2.52, 0),
      b = point(i + 1, 2.52, 0)
    const c = point(i + 1, -21, 0),
      d = point(i, -21, 0)
    f.quad([a, b, c, d], 21, 0x636563)
    f.quad([d, c, b, a], 21, 0x343a3b)
    f.quad([a, b, point(i + 1, 2.52, 0.33), point(i, 2.52, 0.33)], 21, 0xc0c2be)
    if (i % 2 === 0) f.quad([a, d, point(i, -21, -0.2), point(i, 2.52, -0.2)], 21, steel)
    if (i % 4 === 2)
      for (const z of [-0.78, -16]) {
        const [x, y] = point(i, z, 0)
        add(x, (y + top) / 2, z, 0.27, y - top, 0.27, steel)
      }
  }
}

// Lit interiors behind dark frames at pedestrian height.
function lobby(f, add, x, y, t, w, index) {
  f.panel(x, y, t, 0.086, w, 0x343638, 21)
  // Only the cafe under the green awning opens onto the forecourt.
  // Continue the smoked lobby glass to the hotel and office entries.
  if (index != null) f.panel(x, y + 0.146, t - 0.083, 0.124, w - 0.123, 0x928773, 12 + index)
  else windows(f, x, y + 0.145, t - 0.089, w - 0.14, 0.127, 0x4c6476, 0)
  for (const side of [-1, 1])
    add(x + side * (w * 0.5 - 0.075), (t + y) * 0.5, 0.136, 0.081, t - y, 0.12, steel)
  f.panel(x, t - 0.666, t - 0.599, 0.177, w, steel, 21)
}
function doors(f, add, x, y, t, w) {
  const gold = 0xc7aa74
  f.panel(x, y, t, 0.226, w + 0.16, 0x312b28, 21)
  // A single interior spans both door leaves.
  f.panel(x, y + 0.087, t - 0.137, 0.254, w - 0.118, 0x756c62, 14)
  add(x, (y + t) * 0.5, 0.28, 0.094, t - y, 0.089, steel)
  for (const s of [-1, 1]) {
    add(x + 0.122 * s, y + 1.162, 0.346, 0.04, 0.799, 0.065, gold)
    add(x + s * w * 0.508, (y + t) * 0.5, 0.316, 0.081, t - y, 0.219, gold)
  }
  add(x, t - 0.143, 0.32, w + 0.2, 0.095, 0.216, gold)
}
function courtyard(q, k, f, add, sign, top, base, grade, free) {
  const { kind, floors, front, wall } = q,
    w = f.width,
    main = k === front
  const plaza = kind === 'erebuni',
    round = plaza && k <= 3
  const place = kind === 'place',
    wing = place && (k === 8 || k === 0)
  const pier = plaza && main ? 6.45 : 0
  const sill = base + ((kind === 'drum' ? 3 : 1) * (top - base)) / floors
  const n = floors - (kind === 'drum' ? 3 : 1),
    step = (top - sill) / n
  if (kind !== 'drum') {
    const count = Math.max(1, Math.round(w / 2.84)),
      span = w / count
    for (let i = 0; i < count; i++) {
      const x = (i + 0.5 - count / 2) * span
      if (!free(x, span * 0.46)) continue
      const y = grade(x)
      if ((place && (main || wing)) || (plaza && !round && k !== 7))
        lobby(f, add, x, y, sill, span, place && main ? [null, 0, 1, 2, 0, 2][i] : null)
      else windows(f, x, y, sill, span, 0.087, round ? blue : smoke, 0)
      add(x - span / 2, (y + sill) / 2, 0.088, 0.121, sill - y, 0.22, steel)
      f.panel(x, sill - 0.74, sill - 0.66, 0.13, span, steel, 21)
    }
  }
  for (let j = 0; j < n; j++) {
    const y = sill + step * j
    if (round) {
      windows(f, 0, y, y + step, w, 0.055, 0x368dc6, j + 1, 1.04)
      f.panel(0, y, y + 0.054, 0.091, w, steel, 21)
      continue
    }
    const low = wing ? 0.19 : plaza ? 0.46 : place ? 0.396 : 0.35
    const span = (w - pier) / (pier ? 2 : 1)
    for (const s of pier ? [-1, 1] : [0]) {
      const x = s * (span + pier) * 0.5
      f.panel(x, y, y + step * low, 0.065, span, plaza ? pearl : wall, plaza ? 21 : 1)
      windows(f, x, y + step * low, y + step - 0.114, span, 0.057, plaza ? 0x4b5c6d : smoke, j + 1)
      f.panel(x, y + step - 0.114, y + step, 0.072, span, steel, 21)
      if (plaza && j === n - 1) {
        for (let i = -1; i <= 1; i++)
          add(x + i * span * 0.33, y + step * 0.73, 0.13, 0.19, step * 0.55, 0.32, pearl)
      }
    }
    if (pier) {
      windows(f, 0, y, y + step, pier, 0.135, 0x24618e, j + 1)
      f.panel(0, y, y + 0.091, 0.182, pier, steel, 21)
    }
    if (wing) {
      add(0, y + 0.216, 0.482, w, 0.53, 1.058, 0xc38d6c)
      add(0, y + 0.86, 0.956, w, 0.072, 0.081, steel)
      for (let x = -w / 2 + 0.3; x < w / 2; x += 1.63) add(x, y + 0.658, 0.963, 0.048, 0.46, 0.048, steel)
    }
    if (kind === 'redEnds')
      for (const s of [-1, 1])
        f.panel(s * w * 0.357, y + 0.074, y + step - 0.07, 0.155, w * 0.128, 0xa14336, 21)
  }
  add(0, top, 0.075, w, 0.281, 0.397, plaza ? pearl : wall)
  if (plaza && main) {
    canopy(f, add, top)
    add(0, sill + 0.15, 0.995, 8.68, 0.315, 2.125, steel)
    sign(0, 0, sill + 0.16, 2.084, 6.85, 0.65)
    doors(f, add, 0, grade(0), sill, 3.45)
  }
  if (round) {
    if (k === 1) doors(f, add, 0, grade(0), sill - 0.395, w - 0.08)
    add(0, sill - 0.36, 0.537, w, 0.185, 1.26, steel)
    add(0, top + 0.22, 0.062, w, 0.219, 0.276, pearl)
  }
  if (place && main) {
    const x = -w * 0.225
    f.quad(
      [
        [x - w * 0.205, sill - 0.68, 1.96],
        [x + w * 0.205, sill - 0.68, 1.96],
        [x + w * 0.205, sill - 0.21, 0],
        [x - w * 0.205, sill - 0.21, 0],
      ],
      21,
      0x136152,
    )
    add(x, sill - 0.79, 1.92, w * 0.41, 0.259, 0.104, 0x155548)
    const entry = w * 0.235
    doors(f, add, entry, grade(entry) + 0.315, sill - 0.2, 4.82)
    add(entry, sill - 0.2, 1.24, 8.83, 0.192, 2.54, 0x46352f)
    sign(1, entry, sill - 0.087, 2.54, 6, 0.602)
    for (let i = 0; i < 3; i++)
      add(
        entry,
        grade(entry) + 0.059 + i * 0.109,
        0.675 - i * 0.18,
        6.83 - i * 0.31,
        0.118,
        1.39 - i * 0.33,
        0xc1b1a4,
      )
  }
  if (wing) add(0, sill - 0.353, 0.928, w, 0.227, 2, 0x914c38)
}

function hotel(q, k, f, add, sign, top, base, grade, free) {
  const w = f.width,
    main = k === q.front,
    step = (top - base) / q.floors
  if (w < 6) {
    for (let j = 0; j < q.floors; j++)
      windows(f, 0, base + step * j, base + step * (j + 1), w, 0.047, blue, j)
    return
  }
  const span = w / 12
  for (let j = 0; j < q.floors; j++) {
    const y = base + step * j
    // The two interlocking strips change width at each setback.
    const edge = [4, 4, 4, 5, 5, 6, 6, 5, 5, 4, 4][j],
      end = [8, 8, 7, 7, 7, 8, 8, 8, 7, 7, 7][j]
    for (let i = 0; i < 12; i++) {
      const x = (i - 5.5) * span
      if (j === 0 && !free(x, span * 0.48)) continue
      if (i >= edge && i < end && j > 0) {
        f.panel(x, y, y + step, 0.08, span + 0.003, q.wall, 21)
        if (i === edge || i === end - 1)
          sash(f, x, y + 0.71, span * 0.625, step * 0.562, 0.11, steel, smoke, 28)
      } else {
        const t = j ? y : grade(x)
        windows(f, x, t, y + step, span, 0.22, i % 4 === 1 ? 0x4269a3 : 0x386eac, i + 3 * j, 2)
        f.panel(x + span * 0.49, t, y + step, 0.244, 0.042, 0x1b477c, 21)
        f.panel(x, y + step - 0.049, y + step, 0.245, span, 0x214d75, 21)
      }
    }
    if (j > 0 && j < q.floors - 1) {
      for (const s of [-1, 1]) {
        const len = span * (j % 2 ? 2.44 : 1.75),
          x = (s * (w - len)) / 2
        add(x, y + 0.34, 0.852, len, 0.755, 1.76, pearl)
        add(x, y + 0.82, 1.624, len, 0.066, 0.103, steel)
        add(s * (w * 0.5 - 0.094), y + step * 0.5, 0.81, 0.205, step, 1.73, pearl)
      }
    }
  }
  add(0, top, 0.18, w, 0.22, 0.58, pearl)
  if (main) {
    const y = base + step
    if (free(0, 1.6)) doors(f, add, 0, grade(0), y - 0.15, 3.1)
    add(0, y + 0.106, 1.38, 9.66, 0.93, 2.99, pearl)
    add(0, y - 0.342, 1.433, 9.52, 0.074, 2.91, steel)
    sign(2, 0, y + 0.165, 2.909, 5.43, 0.759)
    for (const s of [-1, 1]) add(3.99 * s, y - step * 0.5, 1.97, 0.625, step, 0.605, pearl)
  }
}
// Stone arcades are built bay by bay. Keep the rhythm across the three
// heights on the Lusavorich frontage, including its raised centre.
function archedBay(f, add, x, y, t, w, colour, depth = 0.16) {
  const r = w * 0.417,
    rise = Math.min((t - y) * 0.38, r * 1.07),
    spring = t - rise
  windows(f, x, y, spring, w * 0.832, 0.064, smoke, 1)
  arch(f, x, spring, r, rise, depth, 0, 0.19, colour)
  for (const s of [-1, 1])
    add(x + s * (r + 0.096), (spring + y) / 2, depth / 2, 0.182, spring - y, depth, colour)
  f.panel(x, spring - 0.128, spring, 0.15, w * 0.835, steel, 21)
}
function stoneFront(q, f, add, sign, top, base, grade, free) {
  const w = f.width,
    { kind, wall } = q,
    h = top - base
  const moscow = kind === 'moscow',
    crown = kind === 'crown',
    bank = kind === 'converse'
  const n = moscow ? 9 : crown ? 15 : bank ? 17 : 18,
    bay = w / n
  const y = base + h * (moscow ? 0.545 : crown ? 0.21 : 0.244)
  const upper = base + h * (moscow ? 0.786 : crown ? 0.781 : 0.742)
  const pillar = (x, b, t, r, d, tint) => {
    add(x, (b + t) * 0.5, d, r, t - b, d * 2, tint)
    for (const v of [b, t]) add(x, v, d, r + 0.155, 0.23, d * 2 + 0.18, tint)
  }
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5 - n / 2) * bay,
      land = grade(x),
      open = free(x, bay * 0.39)
    const centre = Math.abs(i - (n - 1) / 2)
    if (moscow) {
      if (open) {
        archedBay(f, add, x, land, y - 0.405, bay * 0.89, stone, 0.297)
        add(x, base + 3.28, 0.164, bay * 0.762, 0.241, 0.334, 0x453727)
      }
      for (const s of [-1, 1]) pillar(x + s * bay * 0.431, land + 0.18, y - bay * 0.371, 0.43, 0.4, stone)
      for (let l = 0; l < 4; l++)
        sash(
          f,
          x + bay * (l - 1.5) * 0.21,
          y + 0.39,
          bay * 0.154,
          upper - y - 0.96,
          0.124,
          0xb5aba1,
          smoke,
          28,
        )
      windows(f, x, upper + 0.421, top - 0.491, bay * 0.88, 0.087, smoke, i)
      pillar(x - bay * 0.482, upper + 0.23, top, 0.406, 0.23, stone)
      for (let l = 0; l < 9; l++)
        add(x + bay * (l - 4) * 0.109, top + 0.454, 0.092, 0.189, 0.836, 0.26, stone)
      add(x - bay * 0.5, top + 0.432, 0.107, 0.557, 0.996, 0.424, stone)
    } else if (crown) {
      const raised = centre <= 1 || i < 2 || i >= n - 2
      if (open) {
        f.panel(x, land, y, 0.057, bay, 0x504d4c, 27)
        windows(f, x, land, y - 0.46, bay * 0.795, 0.113, smoke, 0)
      }
      pillar(x - bay * 0.49, land + 0.166, y, 0.65, 0.41, 0x665e55)
      archedBay(f, add, x, y + 0.27, upper - 0.547, bay * 0.772, wall)
      for (let l = 1; l <= 3; l++)
        f.panel(x, y + (l * (upper - y)) / 4, y + (l * (upper - y)) / 4 + 0.146, 0.133, bay * 0.64, steel, 21)
      pillar(x - bay * 0.466, y + 0.33, upper - 0.23, 0.684, 0.32, wall)
      if (raised) {
        const lift = centre <= 1 ? 1.9 - centre * 0.36 : 0.94
        add(x, top + lift / 2, 0.08, bay, lift, 0.322, wall)
        archedBay(f, add, x, upper + 0.292, top - 0.476 + lift, bay * 0.89, wall, 0.426)
        add(x, top + lift, 0.31, bay + 0.2, 0.286, 1.16, stone)
      } else sash(f, x, upper + 0.951, bay * 0.561, top - upper - 1.895, 0.139, steel, smoke)
    } else {
      const focus = bank && i === 4
      if (focus) {
        if (open) archedBay(f, add, x, land, upper - 0.111, bay * 1.25, stone, 0.38)
        for (let l = 0; l < 3; l++)
          archedBay(f, add, x + (l - 1) * bay * 0.307, upper + 0.414, top - 0.65, bay * 0.302, wall)
      } else {
        const span = bank && i < 4 ? 0.319 : bank ? 0.479 : 0.565
        for (let j = 0; j < 3; j++) {
          if (!j && !open) continue
          const bottom = j === 0 ? land + 0.36 : base + h * j * 0.25 + 0.43
          sash(
            f,
            x,
            bottom,
            bay * span,
            base + h * (j + 1) * 0.25 - bottom - 0.564,
            0.109,
            steel,
            0x82939e,
            7 + ((i + j) % 3),
          )
        }
        archedBay(f, add, x, upper + 0.287, top - 0.751, bay * (bank ? 0.659 : 0.783), wall)
      }
      if (bank && i >= 5) pillar(x - bay * 0.493, base + 0.21, upper, 0.445, 0.19, wall)
    }
  }
  for (const yy of [y, upper, top]) add(0, yy, 0.207, w + 0.26, 0.286, 0.959, moscow ? stone : wall)
  if (moscow) {
    if (free(0, 1.42)) doors(f, add, 0, grade(0), base + 3.26, 2.8)
    add(0, top + 1, 0.123, w + 0.46, 0.252, 0.616, stone)
    sign(4, 0, y - 0.033, 0.706, 8, 0.902)
  }
  if (crown) {
    if (free(0, 1.42)) doors(f, add, 0, grade(0), y - 0.429, 2.8)
    add(0, y - 0.204, 1.04, 3.62 * bay, 0.57, 2.21, 0x494240)
    for (const s of [-1, 1]) pillar(s * bay * 1.49, base + 0.16, y - 0.24, 0.823, 1.14, 0x807266)
  }
  if (bank) sign(5, w * 0.202, top + 0.669, 0.815, 11.92, 1.394)
}

function office(q, k, f, add, sign, top, base, grade, free) {
  const w = f.width,
    gold = q.kind === 'fluted',
    corner = !gold && (k === 11 || k === 12)
  const count = Math.max(1, Math.round(w / (gold ? 2.38 : 4.31))),
    bay = w / count
  const y = base + (top - base) * 0.204,
    rows = q.floors - 1,
    step = (top - y) / rows
  for (let i = 0; i < count; i++) {
    const x = bay * (i + 0.5 - count / 2),
      land = grade(x)
    if (free(x, bay * 0.43)) windows(f, x, land, y, bay, 0.087, 0x456987, 0)
    if (!corner) {
      const dx = x - bay / 2 + 0.19
      add(dx, (land + y) / 2, 0.26, 0.419, y - land, 0.69, 0x805f47)
      add(dx, (y + top) / 2, 0.32, gold ? 0.881 : 0.676, top - y, gold ? 1.32 : 0.814, q.wall)
      if (gold) add(dx - 0.32, (y + top) / 2, 0.983, 0.1, top - y, 0.064, 0xffd080)
    }
    for (let j = 0; j < rows; j++) {
      const t = y + step * j,
        deep = !gold && k === 10 && i >= count - 2 && j >= rows - 4
      windows(
        f,
        x,
        t,
        t + step,
        bay,
        0.081,
        deep ? 0x192e4c : corner ? 0x328dad : gold ? 0x775941 : 0x507da0,
        j + i,
      )
      if (!corner && (!deep || j % 2 === 0) && (!gold || j === 0))
        add(x, t, 0.162, bay + 0.011, deep ? 0.354 : 0.701, 0.447, q.wall)
      if (deep && j % 2 === 0) rail(add, x, t + 0.144, bay - 0.64, 0.76)
    }
  }
  if (!corner) add(0, top, 0.147, w + 0.18, 0.55, 0.838, q.wall)
  if (k === q.front && !gold) sign(3, -w * 0.145, top + 0.672, 0.487, 8.2, 1.104)
}

// Agatangeghos 29. The setback above the two shop floors carries
// a stone balustrade and a low pediment over each group of tall windows.
function pediments(f, add, top, base, grade, free) {
  const w = f.width,
    bay = w / 14,
    step = (top - base) / 5,
    brick = 0xa16a57
  for (let i = 0; i < 14; i++) {
    const x = (i - 6.5) * bay
    if (free(x, bay * 0.427)) {
      if (i % 7 === 3 || i % 7 === 5)
        lobby(f, add, x, grade(x), base + step - 0.49, bay * 0.86, i % 7 === 3 ? 6 : 1)
      else sash(f, x, base + 0.561, bay * 0.553, step * 0.554, 0.11, steel, smoke)
    }
    for (let j = 1; j < 5; j++) {
      const y = base + j * step
      sash(f, x, y + 0.583, bay * 0.536, step * 0.521, 0.101, 0xd3c5ad, smoke, 7 + ((i + j) % 3))
      if (i % 7 >= 2 && i % 7 <= 4 && j >= 2) add(x, y + 0.509, 0.143, bay * 0.639, 0.132, 0.334, brick)
      if ((i + 2 * j) % 11 === 0) aircon(f, add, x + bay * 0.377, y + 0.617, 0.108)
    }
  }
  for (const s of [-1, 1]) {
    const x = s * 3.5 * bay,
      y = base + 2 * step
    rail(add, x, y, bay * 3.37, 0.97, true)
    for (const t of [-1.49, -0.5, 0.5, 1.49]) {
      const u = x + t * bay
      add(u, (y + top) / 2, 0.198, 0.459, top - y, 0.504, brick)
      for (const h of [y + 0.211, top - 0.318]) add(u, h, 0.251, 0.747, 0.28, 0.619, 0xb07861)
    }
    for (const t of [-1, 1]) {
      const d = t * bay * 1.763
      f.quad(
        [
          [x, top - 0.161, 0.133],
          [x + d, top - 0.161, 0.133],
          [x + d, top + 0.19, 0.133],
          [x, top + 1.27, 0.133],
        ],
        21,
        brick,
      )
      f.quad(
        [
          [x, top + 1.09, 0.249],
          [x + d, top, 0.249],
          [x + d, top + 0.24, 0.249],
          [x, top + 1.33, 0.249],
        ],
        21,
        0xc69373,
      )
    }
  }
  for (const y of [base + step, base + 2 * step, top]) add(0, y, 0.114, w, 0.229, 0.511, brick)
}

function housing(q, k, f, add, top, base, grade, free) {
  const w = f.width,
    { kind, wall, floors, sides } = q,
    plan = sides[k],
    bay = w / plan.length
  const step = (top - base) / floors,
    round = kind === 'roundBay',
    weave = kind === 'weave'
  for (let i = 0; i < plan.length; i++) {
    const code = plan[i],
      x = (i + 0.5 - plan.length / 2) * bay
    if (code === '-' || bay < 0.86) continue
    if (free(x, bay * 0.411)) {
      if (round || weave) {
        f.panel(x, grade(x), base + step - 0.447, 0.071, bay * 0.941, 0xbdb9ad, 12 + (i % 8))
        add(x, base + step - 0.235, 0.206, bay, 0.47, 0.533, round ? 0x26588a : 0x504840)
      } else sash(f, x, base + 0.498, bay * 0.596, step * 0.635, 0.091, steel, smoke)
    }
    if (kind === 'portico')
      add(x - bay * 0.451, base + (top - base) / 2, 0.164, 0.388, top - base, 0.49, wall)
    for (let j = 1; j < floors; j++) {
      const y = base + j * step,
        r = (i * 13 + j * 17 + i * j + q.id) % 19
      const curve = round && (w < 5.6 || code === 'b' || i === 0)
      if (curve) {
        windows(f, x, y + 0.12, y + step - 0.15, bay * 0.858, 0.082, smoke, j)
        for (let l = -4; l < 4; l++) {
          const point = (i, h) => [x + i * bay * 0.119, y + h, 0.239 + 0.813 * (1 - (i * i) / 16)]
          for (const [bottom, t, colour] of [
            [-0.04, 0.769, 0xdfceb6],
            [0.806, 0.867, steel],
          ]) {
            f.quad([point(l, bottom), point(l + 1, bottom), point(l + 1, t), point(l, t)], 21, colour)
          }
          f.quad(
            [
              point(l, 0),
              point(l + 1, 0),
              [x + (l + 1) * bay * 0.119, y, 0.02],
              [x + l * bay * 0.119, y, 0.02],
            ],
            21,
            0x977e63,
          )
        }
      } else if (weave && ('clb'.includes(code) || r % 3 === 0)) {
        const enclosed = code !== 'b' && r !== 1 && r !== 8 && r !== 12
        glassBalcony(f, add, x, y, bay * 0.933, step, enclosed)
        if (!enclosed) sash(f, x, y + 0.22, bay * 0.576, step * 0.761, 0.082, steel, smoke)
        const tint = [0xab7257, 0xb7a570, 0x976f60, 0xd0bbaa, 0x818d77, 0x945939][r % 6]
        const sill = enclosed ? 0.87 + 0.134 * (r % 4) : 0.836
        f.panel(x, y + 0.045, y + sill, 1.014, bay * 0.949, tint, 21)
        if (enclosed) {
          f.panel(x, y + step - 0.289 - 0.132 * (r % 3), y + step - 0.043, 0.979, bay * 0.945, tint, 21)
          if (r % 3 === 1) f.panel(x + bay * 0.361, y + sill, y + step - 0.21, 0.966, bay * 0.219, tint, 21)
        }
        if (r === 4) aircon(f, add, x, y + 0.92, 1.1)
      } else {
        sash(
          f,
          x,
          y + 0.632,
          bay * (code === 't' ? 0.319 : 0.581),
          step * 0.566,
          0.08,
          kind === 'timber' ? 0x5b3928 : steel,
          smoke,
          7 + (r % 3),
        )
        if (weave && r === 9) aircon(f, add, x, y + 0.24, 0.13)
      }
    }
  }
  if (kind === 'timber') add(0, base + step, 0.752, w, 0.318, 1.634, 0x62402f)
  if (weave) {
    add(0, top - 0.272, 0.469, w, 0.66, 1.12, 0xe2bd50)
    add(0, top - step + 0.066, 0.429, w, 0.388, 1.028, 0xceac53)
  } else add(0, top, 0.083, w, 0.277, 0.72, wall)
}

export function plazaWall(...args) {
  return dressWall(drawPlazaWall, args)
}
function drawPlazaWall(q, p, k, f, add, sign, top, base, grade, occupied) {
  const { kind, front, sides } = q
  const shared = infill[kind]
  if (shared || (sides[k]?.includes('-') && sides[k].match(/[^-]/))) {
    return southeastWall({ ...q, kind: shared || 'mixed' }, p, k, f, add, sign, top, base, grade, occupied)
  }
  const entries = wallEntries(p, k, occupied)
  drawEntries(entries, f, add, grade, top)
  if (!sides[k]?.match(/[^-]/)) return
  const free = (x, r) => !occupied(x, r) && !entries.some((e) => Math.abs(e.offset - x) < r + 1)
  if (kind === 'pediment' && k === front) return pediments(f, add, top, base, grade, free)
  if (['erebuni', 'place', 'redEnds', 'ribbon', 'drum'].includes(kind))
    courtyard(q, k, f, add, sign, top, base, grade, free)
  else if (kind === 'mosaic') hotel(q, k, f, add, sign, top, base, grade, free)
  else if (['crown', 'moscow', 'academy', 'converse'].includes(kind) && k === front)
    stoneFront(q, f, add, sign, top, base, grade, free)
  else if (kind === 'grid' || kind === 'fluted') office(q, k, f, add, sign, top, base, grade, free)
  else housing(q, k, f, add, top, base, grade, free)
}
