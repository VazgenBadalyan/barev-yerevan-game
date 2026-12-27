import { drawEntries, wallEntries } from './entrances.js'
import { sash, rail, aircon, arch } from './prospectWalls.js'
import { noragyughWall } from './noragyughWalls.js'
import { dressWall } from './frontDress.js'

const ash = 0x554e45,
  charcoal = 0x2a3031,
  stone = 0xe8dfce,
  green = 0x284539,
  wood = 0x75482e

// Draw only on the exposed end of No. 65. Its panel joints, water streaks,
// vents and repaired plaster replace the rows of windows on the longer walls.
function endWall(f, add, top, base, grade, side) {
  const w = f.width,
    n = side.length,
    bay = w / n,
    step = (top - base) / 5
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5 - n / 2) * bay,
      foot = grade(x)
    f.panel(x, foot - 0.3, base + step * 0.88, 0.027, bay, 0x847466, 27)
    if (i < 4) {
      f.panel(x, foot - 0.01, base + step * 0.74, 0.048, bay - 0.21, i === 0 ? 0x403c39 : 0x645c55, 25)
      add(x + 0.75, foot + 1, 0.102, 0.15, 0.07, 0.1, 0xc9b396)
    }
    for (let row = 1; row < 5; row++) {
      const y = base + row * step,
        r = i * 17 + row * 13
      const patched = (row === 1 && i < 3) || (row === 3 && i === 4)
      f.panel(
        x,
        y - 0.14,
        y + step - 0.16,
        0.028,
        bay - 0.049,
        patched ? 0xe1c68e : r % 3 === 0 ? 0xb9a080 : 0xc5b08c,
        patched ? 21 : 27,
      )
      f.panel(x, y + step - 0.24, y + step - 0.15, 0.05, bay, ash, 21)
      f.panel(x - bay * 0.49, y - 0.17, y + step - 0.15, 0.056, 0.081, 0x655748, 21)
      if (!patched) {
        for (let j = 0; j < 4; j++) {
          const edge = x - bay * 0.46 + (((r * 19 + j * 23) % 53) / 58) * bay,
            t = y + step - 0.237
          const height = 0.27 + ((r + j * 3) % 9) * 0.194
          f.quad(
            [
              [edge - 0.03, t - height, 0.061],
              [edge + 0.04, t - height, 0.061],
              [edge + 0.11, t, 0.061],
              [edge - 0.07, t, 0.061],
            ],
            21,
            j % 2 ? 0x88745e : 0xa28969,
          )
        }
        if (r % 5 === 0) {
          f.panel(x, y + 1.04, y + 1.62, 0.089, 0.49, 0x433930, 21)
          for (let j = 0; j < 3; j++)
            f.panel(x, y + 1.12 + 0.15 * j, y + 1.16 + 0.15 * j, 0.11, 0.49, 0x90826c, 21)
        }
      }
    }
  }
  for (const x of [-w * 0.47, w * 0.31, w * 0.473]) {
    add(x, (top + base) / 2, 0.177, 0.126, top - base, 0.13, 0x685545)
    for (let j = 1; j < 5; j++) add(x, base + j * step, 0.189, 0.192, 0.096, 0.198, ash)
  }
  add(0, top - 0.08, 0.121, w, 0.211, 0.326, ash)
  add(-w * 0.163, base + step - 0.31, 0.22, w * 0.675, 0.198, 0.51, 0x867662)
}

function balcony(f, add, x, y, w, h, d, frame) {
  // A light frame around a dark opening, with a projecting slab and glass parapet.
  add(x, y - 0.06, d * 0.5, w, 0.21, d + 0.058, frame)
  add(x - w * 0.46, y + h * 0.5, d * 0.52, w * 0.081, h, d, frame)
  f.panel(x, y + 0.097, y + 0.904, d, w - 0.11, 0x697775, 28)
  add(x, y + 0.939, d, w - 0.026, 0.057, 0.052, charcoal)
  add(x, y + 0.49, d, 0.042, 0.9, 0.05, charcoal)
}

function villa(f, add, k, x, y, w, h, d, row) {
  const projecting = row > 0 && d > 0.3 && (k === 2 || (k === 1 && Math.abs(x) < 3.5))
  const width = k === 2 ? 1.24 : Math.min(w * 0.64, 1.65)
  const sill = y + (projecting ? 0.16 : 0.78)
  sash(f, x, sill, width, h - (sill - y) - 0.49, 0.052, charcoal, 0x9babad, 8)
  if (projecting) {
    rail(add, x, y + 0.11, Math.min(w - 0.275, width + 0.54), k === 2 ? 0.49 : d)
    add(x, y + 0.014, d * 0.18, width + 0.74, 0.19, 0.482, stone)
  } else if (!row) {
    for (let i = -3; i <= 3; i++)
      add(x + (i * width) / 8, sill + (h - 1.26) / 2, 0.161, 0.029, h - 1.26, 0.036, charcoal)
    add(x, sill + 0.4, 0.161, width, 0.036, 0.038, charcoal)
  }
}

function campusDoor(f, add, sign, x, y, w) {
  const r = w * 0.385,
    spring = y + 2.19
  arch(f, x, spring, r, 0.83, 0.285, 0.26, 0.243, stone)
  sash(f, x, y + 0.052, 2 * r, 2.114, 0.161, wood, 0x958780)
  for (const s of [-1, 1]) add(x + s * (r + 0.119), y + 1.11, 0.22, 0.27, 2.24, 0.33, stone)
  add(x, y + 3.59, 0.323, w * 1.68, 0.55, 0.314, ash)
  sign(0, x, y + 3.59, 0.495, w * 1.62, 0.478)
  for (let j = 0; j < 3; j++) add(x, y + 0.13 - j * 0.071, 0.295 + j * 0.23, w + 0.44, 0.113, 0.37, 0xb69b7d)
}

function herbBox(f, add, x, y, z, w, seed) {
  const rim = y + 0.641
  add(x, y + 0.36, z, w, 0.51, 0.342, wood)
  add(x, rim, z, w + 0.045, 0.072, 0.382, 0x9c6544)
  add(x, y + 0.167, z, w + 0.032, 0.069, 0.368, ash)
  f.panel(x, y + 0.26, y + 0.54, z + 0.18, w - 0.084, 0xae785b, 25)
  // Small clumps of overlapping leaves. Keep these in the wall batch.
  const count = Math.max(3, Math.floor(w / 0.214))
  const colors = [0x435622, 0x5c742d, 0x758839, 0x384d24, 0x5e7436]
  for (let i = 0; i < count; i++) {
    const a = x + ((i + 0.5) / count - 0.5) * w
    for (let j = 0; j < 6; j++) {
      const t = i * 5.7 + seed + j * 2.4,
        h = 0.169 + 0.224 * (0.5 + 0.5 * Math.cos(t * 2.8)),
        dx = 0.158 * Math.cos(t),
        dz = 0.141 * Math.sin(t)
      f.quad(
        [
          [a - 0.021, rim, z],
          [a + dx * 0.6 + 0.092, rim + h * 0.56, z + dz * 0.64],
          [a + dx, rim + h, z + dz],
          [a + dx * 0.59 - 0.072, rim + h * 0.53, z + dz * 0.64],
        ],
        21,
        colors[(i + j + seed) % colors.length],
        null,
        1.37,
      )
    }
  }
}

function terraceBay(f, add, sign, x, y, bay, level, d, main, door, index) {
  const z = Math.min(d, 1.2)
  // One continuous dining room across three windows. A transom separates
  // the banner from the door where the grade drops away on the left.
  const cap = Math.min(level - 0.236, y + 3.24),
    half = bay * 0.49
  const u = 0.006 + ((index + 2) % 3) * 0.329
  if (door) f.panel(x, y - 0.012, cap, 0.079, bay - 0.061, 0xe4caa1, 12)
  else
    f.quad(
      [
        [x - half, y, 0.079],
        [x + half, y, 0.079],
        [x + half, cap, 0.079],
        [x - half, cap, 0.079],
      ],
      14,
      0xe1cba9,
      [
        [u, 0.01],
        [u + 0.326, 0.01],
        [u + 0.326, 0.99],
        [u, 0.99],
      ],
    )
  if (level - cap > 0.42) {
    f.panel(x, cap, level - 0.19, 0.094, bay, 0x668885, 28)
    add(x, cap, 0.116, bay, 0.128, 0.152, wood)
  }
  if (!door) {
    add(x, cap - 0.24, z * 0.61, 0.038, 0.445, 0.038, charcoal)
    add(x, cap - 0.49, z * 0.61, 0.37, 0.17, 0.359, 0xe5b875)
    add(x, cap - 0.617, z * 0.61, 0.247, 0.097, 0.228, 0xffe4ab)
  }
  for (const s of [-1, 1]) {
    add(x + s * bay * 0.462, (level + y) / 2, 0.124, 0.134, level - y, 0.167, green)
    add(x + s * bay * 0.294, (level + y) / 2, 0.101, 0.06, level - y, 0.092, wood)
  }
  add(x, level - 0.183, z * 0.5, bay, 0.145, z + 0.12, wood)
  add(x - bay * 0.471, (level + y) / 2, z, 0.135, level - y, 0.134, wood)
  for (let j = -2; j <= 2; j++)
    add(x + j * 0.192 * bay, level - 0.068, z * 0.51, 0.088, 0.12, z + 0.169, 0x96653e)
  if (door && main) {
    // A stone ledge, fluted timber below it and a brass rim on the sign.
    const reach = z + 0.053
    add(x, y + 0.49, z * 0.54, bay - 0.31, 0.974, z, wood)
    f.panel(x, y + 0.128, y + 0.908, reach, bay - 0.42, 0x93694b, 25)
    for (let i = -5; i <= 5; i++)
      add(x + bay * 0.076 * i, y + 0.528, reach + 0.037, 0.028, 0.814, 0.051, 0x4f3830)
    add(x, y + 1.006, z * 0.54, bay - 0.17, 0.132, z + 0.197, 0xd1baa1)
    add(x + bay * 0.31, y + 1.205, z * 0.871, 0.425, 0.254, 0.195, 0x333236)
    add(x, cap - 0.152, z + 0.048, bay - 0.08, 0.652, 0.11, 0xb38f52)
    add(x, cap - 0.152, z + 0.112, bay - 0.134, 0.594, 0.058, green)
    sign(1, x, cap - 0.152, z + 0.174, bay - 0.284, 0.481)
  } else {
    herbBox(f, add, x, y, z, bay - 0.38, index)
  }
}

// The terrain rises across many individual plots. Carry one horizontal
// floor datum around the building and step the lower wall down to the road.
function footing(f, add, x, foot, base, bay, kind, gate) {
  const rise = base - foot
  if (rise < 0.68) return
  f.panel(x, foot - 0.29, base + 0.144, 0.022, bay, kind === 'terrace' ? 0x978c80 : 0x978579, 27)
  if (rise > 2.95 && !gate) {
    if (kind === 'terrace') {
      sash(f, x, base - 1.8, bay - 0.24, 1.516, 0.06, charcoal, 0x718692, 28)
    } else {
      const height = Math.min(2.42, rise - 0.43)
      f.panel(x, foot - 0.04, foot + height, 0.058, bay - 0.28, 0x554f4b, 25)
      add(x, foot + height, 0.128, bay - 0.159, 0.117, 0.262, ash)
    }
  } else if (!gate && rise > 1.4) f.panel(x, base - 0.84, base - 0.36, 0.069, bay * 0.53, ash, 8)
}

export function aygestanWall(...args) {
  return dressWall(drawAygestanWall, args)
}
function drawAygestanWall(q, p, k, f, add, sign, top, base, grade, occupied) {
  const { kind, front, floors } = q,
    side = q.sides[k]
  if (!side || !side.match(/[^-]/)) return
  const n = side.length,
    w = f.width,
    bay = w / n,
    step = (top - base) / floors,
    primary = front === k
  if (q.shape !== 'flat' && kind !== 'gableVilla') {
    noragyughWall(q, p, k, f, add, sign, top, base, grade, occupied)
    if (!primary) return
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5 - n / 2) * bay,
        c = side[i]
      if (c === '-' || c === 'g' || occupied(x, bay * 0.45)) continue
      const y = grade(x),
        r = q.id + 17 * i
      if (base - y > 0.79) {
        f.panel(x, y - 0.21, base + 0.13, 0.029, bay, 0x887666, 27)
        if (base - y > 1.4) f.panel(x, base - 0.77, base - 0.337, 0.049, bay * 0.48, charcoal, 8)
      }
      if (c === 'v' || c === 'w' || p.entrances?.length) continue
      if (r % 7 === 0 && floors > 1) aircon(f, add, x + bay * 0.304, base + step - 0.428, 0.108)
      if ((kind === 'orchard' || kind === 'vine') && r % 3 === 1) {
        add(x, y + 0.238, 0.864, bay * 0.827, 0.468, 0.281, 0x966143)
        for (let j = -2; j <= 2; j++)
          add(
            x + j * bay * 0.154,
            y + 0.532,
            0.85,
            bay * 0.167,
            0.279 + 0.085 * ((r + j) % 4),
            0.263,
            j % 2 ? 0x616831 : 0x4d6037,
          )
      }
    }
    return
  }
  if (kind === 'slab' && primary) return endWall(f, add, top, base, grade, side)
  const entries = wallEntries(p, k, occupied)
  drawEntries(entries, f, add, grade, top)
  if (!side.includes('-')) {
    add(0, top - 0.013, 0.095, w, 0.198, 0.223, kind === 'gableVilla' ? ash : stone)
    if (kind === 'gableVilla') {
      for (let j = 1; j < 28; j++)
        f.panel(0, base + (j * step) / 7, base + (j * step) / 7 + 0.019, 0.024, w, 0xb5aa9a, 21)
      add(w / 2 - 0.106, (base + top) / 2, 0.129, 0.114, top - base, 0.125, ash)
    }
  }
  for (let i = 0; i < n; i++) {
    const c = side[i]
    if (c === '-') continue
    const x = (i + 0.5 - n / 2) * bay,
      foot = grade(x),
      gate = c === 'g',
      open = c !== 'v' && c !== 'w' && !gate
    const d = c === 'v' ? 0.166 : open ? 1.133 : 0.454
    const clear =
      !occupied(x, bay * 0.434) && !entries.some((e) => Math.abs(e.offset - x) < bay * 0.46 + 0.751)
    const facade = kind === 'terrace' && [12, 13, 15, 17, 19, 21].includes(k)
    if (clear) footing(f, add, x, foot, base, bay, kind, gate)
    if (kind === 'residence' && primary && !gate) {
      add(x, foot + 0.24, 0.834, bay, 0.636, 0.18, 0xbdb3a3)
      add(x, foot + 1.56, 0.838, bay, 0.043, 0.044, charcoal)
      for (let j = 0; j < 12; j++)
        add(x + bay * (j / 12 - 0.5), foot + 1.093, 0.837, 0.035, 1.241, 0.041, charcoal)
    }
    for (let row = 0; row < floors; row++) {
      if (!row && !clear) continue
      const y = base + row * step,
        r = (q.id + 13 * k + 11 * i + 17 * row) % 113
      if (!row && (kind === 'lanj' || kind === 'gardenWing') && (primary || k === 3 || k === 4 || k === 0)) {
        terraceBay(f, add, sign, x, foot, bay, y + step, d, primary && kind === 'lanj', gate, i)
        continue
      }
      if (!row && gate) {
        if (kind === 'school' && primary) campusDoor(f, add, sign, x, foot, bay)
        else {
          const width = Math.min(bay * 0.78, 2.3)
          if (base - foot > 2.98) f.panel(x, base - 1.83, base - 0.243, 0.059, bay - 0.24, 0x788491, 28)
          sash(f, x, foot + 0.04, width, 2.43, 0.041, charcoal, 0x93a1a4, 8)
          add(x, foot + 2.65, d * 0.479, width + 0.319, 0.183, d, charcoal)
          add(x - 0.079, foot + 1.01, 0.155, 0.044, 0.482, 0.084, stone)
        }
        if (base - foot < 2.94) continue
      }
      if (kind === 'gableVilla') {
        villa(f, add, k, x, y, bay, step, d, row)
      } else if (kind === 'residence') {
        const deck =
          (open || (gate && row > 0)) && (primary ? [2, 3, 5, 6].includes(i) : [1, 4, 8, 10, 15].includes(k))
        if (deck) {
          f.panel(x, y, y + step, 0.03, bay, 0x988f81, 21)
          sash(f, x, y + 0.146, bay * 0.71, step - 0.529, 0.057, charcoal, 0x85959b, 28.2)
          balcony(f, add, x, y + 0.038, bay, step, d, q.wall)
          add(x + bay * 0.46, y + step / 2, d * 0.5, bay * 0.081, step, d, q.wall)
          if (row === floors - 1) add(x, top - 0.14, d * 0.5, bay, 0.277, d + 0.06, q.wall)
        } else if (!primary || (i !== 0 && i !== 8)) {
          sash(
            f,
            x,
            y + 0.65,
            Math.min(bay * 0.5, primary ? 1.01 : 1.49),
            step - 0.993,
            0.037,
            charcoal,
            0x7a8a99,
            28,
          )
        }
      } else if (kind === 'terrace') {
        const dark = k === 15 ? i < 2 || i === 6 : k === 21 ? i > 1 : [5, 12, 16, 20, 0].includes(k)
        const tone = dark ? 0x88614c : stone
        f.panel(x, y, y + step, 0.035, bay, tone, 21)
        if (facade && open && !dark) {
          sash(f, x, y + 0.191, bay * 0.77, step - 0.632, 0.066, charcoal, 0x8294ae, 28.2)
          balcony(f, add, x, y + 0.016, bay, step, d, tone)
          add(x + bay * 0.424, y + step * 0.5, d * 0.49, bay * 0.15, step, d, tone)
          if (row === floors - 1) add(x, top - 0.168, d * 0.48, bay, 0.36, d + 0.143, stone)
        } else {
          sash(f, x, y + 0.58, bay * 0.645, step - 1.079, 0.073, charcoal, 0x7991aa, 28.2)
        }
      } else if (kind === 'tower' || kind === 'slab' || kind === 'band' || kind === 'rise') {
        const block = kind === 'tower',
          band = kind === 'band',
          slab = kind === 'slab'
        const inset = (block && n < 4) || (slab && n < 7)
        if (inset && n === 1) continue
        const height = step * (block ? 0.601 : 0.55)
        const frame = r % 6 < 2 ? ash : r % 5 === 3 ? 0x854b30 : stone
        const ledge = band ? 0xe8ddc5 : r % 5 === 4 ? 0xa8957b : r % 9 === 3 ? 0xb69270 : 0xb8a788
        const wide = !inset && (block || band || i % 4 === 1)
        const depth = wide && open ? 0.34 : 0.059
        const sill = y + step * 0.297
        f.panel(x, y - 0.032, sill + 0.013, depth, bay - 0.023, ledge, block ? 27 : 21)
        if (wide) add(x, sill, depth * 0.51, bay, 0.114, depth + 0.104, ash)
        if (!inset || i === 0) {
          sash(
            f,
            x,
            sill + 0.012,
            bay * (wide ? 0.921 : 0.59),
            height,
            depth + 0.02,
            frame,
            r % 4 ? 0xb6b7b2 : 0x94928a,
            7 + (r % 3),
          )
          if (wide && r % 3 === 1)
            f.panel(x + bay * 0.244, sill + 0.082, sill + height - 0.05, depth + 0.092, 0.061, frame, 21)
          if (wide && row === 1 && block && primary) {
            for (let t = -4; t <= 4; t++)
              f.panel(x + bay * t * 0.094, sill, sill + height, depth + 0.104, 0.032, ash, 21)
            if (i === 1) f.panel(x + bay * 0.34, sill - 1.03, sill + 0.124, depth + 0.19, 0.632, 0x4674a9, 21)
          }
          if (open && r % 11 === 0) aircon(f, add, x - bay * 0.279, sill - 0.412, depth)
        }
        if (row === 0 && block && i === 0)
          add(x - bay * 0.421, (base + top) / 2, 0.561, 0.091, top - base, 0.097, ash)
      } else {
        const garden = kind === 'lanj' || kind === 'gardenWing'
        const long = kind === 'ribbon' || kind === 'school' || kind === 'curve'
        const recess = garden && open && row > 0
        if (long) add(x, y + 0.435, 0.074, bay, 0.15, 0.19, kind === 'school' ? 0x995443 : stone)
        sash(
          f,
          x,
          y + (recess ? 0.164 : 0.727),
          bay * (garden ? 0.805 : long ? 0.755 : 0.56),
          step - (recess ? 0.617 : 1.205),
          0.047,
          garden ? green : stone,
          0x9aaab2,
          garden ? 28.2 : 8,
        )
        if (recess) {
          balcony(f, add, x, y + 0.045, bay, step, d, wood)
          if (row === floors - 1) add(x, top - 0.139, d * 0.49, bay, 0.238, d + 0.143, wood)
        } else if (kind === 'court' && row && open && i % 3 === 1) rail(add, x, y, bay * 0.766, d)
        else if (open && r % 13 === 0) aircon(f, add, x, y + 0.33, 0.077)
      }
    }
  }
}
