import { rustaveliFront } from './rustaveliFronts.js'
import { kingFront } from './kingPapFronts.js'
import { paronyanFront } from './paronyanFronts.js'
import { mosFront } from './moskovyanFronts.js'
import { nalFront } from './nalbandyanFronts.js'
import { crescent, sideStreet } from './demirchyanFronts.js'
import { apartmentFront } from './tamanyanHomes.js'
import { facultyFront } from './teryanWings.js'
import { narBlock } from './narDosHomes.js'
import { koghFront } from './koghHomes.js'
import { gateFront } from './gateHomes.js'
import { laneHouse, avenueBlock } from './southernBlocks.js'
import { ridgeFront } from './norkHomes.js'
import { yardElevation } from './noragyugh.js'
import { kocharFront } from './kocharHomes.js'
import { cliffFront } from './cliffHomes.js'
import { cascadeFace } from './museumHomes.js'
import { verandaFront } from './centreHomes.js'
import { parkFront } from './eastHomes.js'
import { laneFront } from './kondFronts.js'
import { yardFront } from './southHomes.js'
export function prospectFace(row, axis, id, primary, width, yaw, floors) {
  const design = row.get(id)
  if (!design || width < 2.24) return null
  const along = Math.abs(Math.cos(yaw - axis)) > 0.89
  if (!primary && width < (along ? 5.8 : 11.5)) return null
  const n = Math.round(width / 3.82)
  const bays = Math.min(
    Math.floor(width / 2.6) || 1,
    Math.max(1, primary && Math.abs(n - design.bays) <= 3 ? design.bays : n),
  )
  return { ...design, prospect: true, bays, primary, floors }
}

// All masonry, glazing and ironwork use the streamed house batches. The
// pavement drops several metres across some of the blocks above Isahakyan.
const dark = 0x413836,
  iron = 0x302e2d,
  ivory = 0xf8e3c2,
  gray = 0x77706b,
  wood = 0x795039
const sides = [-1, 1]
export function prospectFront(q, w, h, stores, tools) {
  if (q.style === 'rustaveli') return rustaveliFront(q, w, h, stores, tools)
  if (q.style === 'kingPap') return kingFront(q, w, h, stores, tools)
  if (q.style === 'paronyan') return paronyanFront(q, w, h, stores, tools)
  if (q.style === 'moskovyan') return mosFront(q, w, h, stores, tools)
  if (q.style === 'nalbandyan') return nalFront(q, w, h, stores, tools)
  if (q.style === 'crescent') return crescent(q, w, h, tools)
  if (q.style === 'sideStreet') return sideStreet(q, w, h, stores, tools)
  if (q.style === 'tamanyan') return apartmentFront(q, w, h, stores, tools)
  if (q.style === 'faculty') return facultyFront(q, w, h, stores, tools)
  if (q.style === 'narBlock') return narBlock(q, w, h, stores, tools)
  if (q.style === 'koghbatsi') return koghFront(q, w, h, stores, tools)
  if (q.style === 'ironGate') return gateFront(q, w, h, stores, tools)
  if (q.style === 'laneHouse' || q.style === 'depot') return laneHouse(q, w, h, stores, tools)
  if (q.style === 'glassBay' || q.style === 'avenueStone') return avenueBlock(q, w, h, stores, tools)
  if (q.style === 'slope') return ridgeFront(q, w, h, stores, tools)
  if (q.style === 'vineyard') return yardElevation(q, w, h, stores, tools)
  if (q.style === 'kochar') return kocharFront(q, w, h, stores, tools)
  if (q.style === 'cliff') return cliffFront(q, w, h, stores, tools)
  if (q.style === 'cascade') return cascadeFace(q, w, h, stores, tools)
  if (q.style === 'veranda') return verandaFront(q, w, h, stores, tools)
  if (['officeCourt', 'offWhite', 'parkBay'].includes(q.style)) return parkFront(q, w, h, stores, tools)
  if (q.style === 'lane') return laneFront(q, w, h, stores, tools)
  if (q.style === 'courtyard' || q.style === 'workshop') return yardFront(q, w, h, stores, tools)
  const { id, style, grade, wall, primary, bays: n } = q
  const {
    block,
    strip,
    panel,
    frieze,
    pier,
    arch,
    sash,
    door,
    canopy,
    balcony,
    boxOfFlowers,
    pediment,
    bar,
  } = tools
  const bay = w / n,
    center = (i) => bay * (i + 0.5 - n / 2),
    doorBay = q.doorBay ?? Math.floor(n / 2)
  const screen = style === 'screens',
    arcade = style === 'loggia',
    brackets = style === 'corbel'
  const basalt = style === 'basalt',
    tower = style === 'bayTower'
  const kiosk = style === 'kiosk',
    slabs = style === 'slabs',
    modern = style === 'studio' || slabs || tower || screen
  const rose = style === 'rose',
    rust = style === 'rust',
    civic = style === 'institution',
    yellow = style === 'ochre'
  const street = primary || w > 16,
    formal = !kiosk && !modern && style !== 'yard'
  const trim = basalt
    ? 0xb88b6c
    : tower
      ? 0xecd3b6
      : rust
        ? 0xc47b5b
        : rose
          ? 0xb78c77
          : yellow
            ? 0xeed3a7
            : modern
              ? 0xc0ac9d
              : 0xe3c19e
  const plinth = rose || rust ? 0x65544e : yellow ? 0x967454 : modern ? 0x87736b : 0x896f61
  const levels = kiosk ? 1 : Math.min(q.floors, Math.max(1, Math.floor(h / 2.79)))
  const base = levels === 1 ? h - 0.25 : Math.min(h * 0.55, h / levels + (street && !modern ? 0.68 : 0.13))
  const step = (h - base - 0.5) / Math.max(1, levels - 1)
  panel(
    plinth,
    0,
    Math.min(grade(-w / 2), grade(w / 2)) - 0.93,
    kiosk || rose || style === 'arcades' ? base : 0.62,
    0.018,
    w,
    1,
  )
  if (formal && street) frieze(trim)
  else strip(modern ? dark : trim, h - 0.15, 0.33, 0.43)
  if (levels > 1) strip(trim, base, 0.215, 0.536)
  if (yellow && street && w > 16) {
    for (const s of sides) bar(dark, s * w * 0.28, h + 0.05, 0, h + 1.7, 0.19, 0.212, 0.49)
    for (let i = 1; i < 5; i++) block(wall, 0, h + i * 0.293, 0.03, w * 0.56 * (1 - i * 0.18), 0.304, 0.37)
  }
  if (rose && w > 26)
    for (const s of sides) {
      // Dark rusticated wings against a rose upper wall, as at no. 9.
      const edge = w * 0.165
      panel(0x8c7368, s * (w / 2 - edge / 2), base, h - 1.08, 0.024, edge, 1)
      for (let j = 0; j < levels - 1; j++)
        block(trim, s * (w / 2 - edge / 2), base + j * step, 0.123, edge + 0.13, 0.143, 0.373)
    }
  if (!modern && street && w > 7 && !kiosk) {
    for (const s of sides)
      pier(rose ? plinth : wall, s * (w / 2 - 0.235), 0.415, h - 0.69, 0.44, rose || style === 'library')
  }
  if (slabs || style === 'terraces')
    for (let j = 1; j < levels - 1; j++) strip(modern ? gray : trim, base + j * step, 0.119, 0.28)
  function enclosed(x, y, head, l, d) {
    block(trim, x, y, d * 0.5, l + 0.12, 0.19, d + 0.17)
    for (const s of sides) block(wall, x + s * (l / 2 - 0.063), (head + y) / 2, d / 2, 0.129, head - y, d)
    panel(0x8d9fa8, x, y + 0.1, head, d - 0.023, l - 0.17, 9)
    for (let j = -2; j <= 2; j++) block(wood, x + j * l * 0.187, (head + y) / 2, d, 0.062, head - y, 0.069)
    block(wood, x, head - 0.442, d, l, 0.074, 0.067)
    block(trim, x, head + 0.092, d * 0.48, l + 0.19, 0.178, d + 0.233)
  }
  function ledge(x, y, l, seed) {
    block(trim, x, y, 0.497, l, 0.152, 1.169)
    const finish = seed % 7 === 1 ? 0x9c7969 : wall
    block(finish, x, y + 0.5, 1.04, l, 0.819, 0.123)
    block(iron, x, y + 0.997, 1.06, l, 0.058, 0.067)
    for (const s of sides) block(finish, x + s * (l * 0.5 - 0.064), y + 0.524, 0.53, 0.122, 0.93, 1.11)
  }
  for (let j = 0; j < n; j++) {
    const x = center(j),
      foot = grade(x),
      gap = stores(x, bay * 0.48),
      l = Math.min(bay * 0.559, 2.08)
    const seed = (id % 149) + j * 17,
      entry = !q.hasMappedDoor && primary && (j === doorBay || (w > 62 && Math.abs(j - doorBay) % 8 === 0))
    const head = foot + Math.min(3.29, base - 0.352)
    if (!gap) {
      if (entry && !kiosk) {
        door(x, Math.min(1.72, bay * 0.56), Math.min(2.712, base - 0.44), rust ? 0x512518 : wood, 0.162, foot)
        if (rust || style === 'portico') pediment(x, 2.882, Math.min(2.08, bay * 0.74), trim)
        else canopy(x, Math.min(2.78, base - 0.395), Math.min(bay - 0.13, 2.61), modern ? gray : dark, 0.855)
      } else if (kiosk || (street && !q.residential && !civic && style !== 'yard')) {
        const pane = bay * 0.808
        if ((style === 'arcades' || style === 'portico' || basalt) && bay >= 2.81 && head - foot > 2.92) {
          arch(x, foot + 0.091, head - 0.91, Math.min(pane / 2, 1.272), 0.855, trim, 12 + (seed % 9))
        } else {
          panel(dark, x, foot - 0.095, head, 0.038, pane + 0.212)
          panel(0xffe4c4, x, foot + 0.14, head - 0.214, 0.066, pane, 12 + (seed % 9), 0.906)
          for (const s of [-1, 0, 1])
            block(iron, x + s * pane * 0.447, (foot + head) / 2, 0.103, 0.078, head - foot, 0.096)
          block(iron, x, head - 0.613, 0.094, pane, 0.08, 0.088)
          if (!modern && seed % 5 === 3 && n >= 3)
            canopy(x, head - 0.2, bay * 0.948, [0x253e31, 0x73302a, 0x493131][j % 3], 1.27)
        }
      } else sash(x, foot + 0.728, Math.min(base - 0.58, foot + 2.862), l, trim, seed)
    }
    if (kiosk) continue
    if (!gap && foot < -0.752) block(plinth, x, (foot - 0.07) / 2, 0.034, bay - 0.016, -foot + 0.11, 0.053)
    const bayMiddle = Math.abs(j - (n - 1) / 2) < 1.51
    const pilaster = (style === 'portico' && bayMiddle) || (style === 'library' && j % 5 === 2)
    if (pilaster && j > 0) pier(trim, x - bay * 0.5, base + 0.11, h - 0.781, 0.413, false)
    if (rust && entry) {
      arch(x, base + 0.146, h - 2.34, Math.min(bay * 0.317, 1.3), 1.179, trim, 10)
      for (const k of sides)
        block(0xae6349, x + bay * 0.412 * k, (h + base) / 2, 0.133, 0.216, h - base, 0.268)
      for (let k = 1; k < levels - 1; k++) block(wood, x, base + step * k, 0.196, bay * 0.544, 0.115, 0.11)
      continue
    }
    for (let k = 1; k < levels; k++) {
      const y = base + (k - 1) * step,
        hi = y + step - 0.49,
        s = seed + k * 23,
        top = k === levels - 1
      // Two-storey timber bays with opaque lower panels on the uphill row.
      if (street && [173938869, 217836312, 133000060].includes(id) && (j + id) % 4 < 2 && k > 1) {
        const width = bay * 0.91,
          oak = id === 217836312 ? 0x603f31 : 0x87523b
        enclosed(x, y + 0.04, hi, width, 1.115)
        block(oak, x, y + 0.387, 1.139, width, 0.652, 0.087)
        for (const side of sides)
          block(0xb2805a, x + side * width * 0.243, y + 0.389, 1.191, width * 0.43, 0.461, 0.059)
        if (top) block(iron, x, hi + 0.214, 0.673, width + 0.19, 0.108, 1.57)
        if (s % 3 === 1) boxOfFlowers(x, y + 0.714, 1.293)
        continue
      }
      if (screen) {
        // Long runs of partly glazed porches, divided by open precast screens.
        const glazed = (id + j * 11 + k) % 5 < 2
        const l = bay * 0.893
        panel(0x36383a, x, y + 0.016, y + step - 0.009, 0.063, bay - 0.027)
        panel(0xc6d0cf, x, y + 0.147, hi, 0.137, l * 0.86, 6 + (s % 6), 0.71)
        block(trim, x, y, 0.554, bay, 0.146, 1.36)
        block(0x786e65, x, y + 0.09, 1.081, l, 0.115, 0.287)
        if (glazed) {
          panel(0xa7b6bb, x, y + 0.176, y + step - 0.121, 1.165, l, 7 + ((s + 1) % 5))
          for (let m = -2; m <= 2; m++)
            block(trim, x + l * 0.239 * m, y + 0.5 * step, 1.203, 0.053, step - 0.12, 0.063)
        }
        if ((id + j) % 4 === 0) {
          for (let v = -1; v < 2; v++)
            for (const d of sides)
              bar(
                wall,
                x + (l * (v - 0.483)) / 3,
                y + (d === 1 ? 0.133 : step - 0.133),
                x + (l * (v + 0.483)) / 3,
                y + (d === 1 ? step - 0.133 : 0.133),
                1.242,
                0.115,
                0.179,
              )
        } else {
          block(wall, x, y + 0.561, 1.199, l, 0.83, 0.182)
          block(ivory, x, y + 1.002, 1.223, l, 0.064, 0.112)
        }
        block(wall, x - 0.479 * bay, y + step * 0.5, 0.56, 0.154, step, 1.411)
        if (top) block(trim, x, y + step + 0.18, 0.559, bay, 0.396, 1.53)
        continue
      }
      if (arcade && (j % 5 !== 0 || j === doorBay)) {
        const l = bay * 0.806
        panel(0x664737, x, y + 0.026, y + step - 0.036, 0.083, l + 0.191)
        sash(x, y + 0.233, hi - 0.054, l * 0.753, wall, s)
        if (k === levels - 1) arch(x, y + 0.219, hi - 0.92, l * 0.479, 0.877, trim, 6 + (s % 5))
        block(trim, x, y + 0.087, 0.532, bay, 0.21, 1.232)
        for (const dir of sides)
          block(wall, x + dir * bay * 0.445, y + step * 0.5, 0.492, bay * 0.117, step, 1.26)
        block(iron, x, y + 0.976, 1.133, l, 0.083, 0.079)
        for (let m = -4; m <= 4; m++) block(iron, x + (m * l) / 9, y + 0.55, 1.128, 0.039, 0.831, 0.055)
        if ((s + id) % 5 === 1) boxOfFlowers(x, y + 0.922, 1.228)
        continue
      }
      if (brackets && (j === doorBay || j % 3 === 1)) {
        sash(x, y + 0.197, hi, l, wall, s)
        balcony(x, y + 0.052, bay * 0.839, wall, 1.032, false)
        for (const d of sides) {
          const u = x + d * bay * 0.286
          block(trim, u, y - 0.184, 0.311, 0.237, 0.319, 0.626)
          block(wall, u, y - 0.352, 0.184, 0.199, 0.278, 0.411)
        }
        if (k === levels - 1) pediment(x, hi + 0.168, l + 0.419, wall)
        continue
      }
      if (tower) {
        const wide = bay * 0.828,
          stack = (j + id) % 4 < 2 && k < levels - 1
        const depth = stack ? 0.172 : 0.069
        panel(0x34444b, x, y + 0.019, hi + 0.179, depth - 0.036, wide + 0.142)
        for (const dir of sides) {
          panel(
            0xb1d4de,
            x + dir * wide * 0.25,
            y + 0.138,
            hi + 0.099,
            depth,
            wide * 0.471,
            6 + ((s + j) % 6),
            0.82,
          )
          block(trim, x + dir * bay * 0.453, y + step * 0.5, 0.233, bay * 0.091, step - 0.01, 0.489)
        }
        if (stack) {
          block(wall, x, y + 0.065, 0.613, bay * 0.948, 0.264, 1.46)
          block(trim, x, y + 0.188, 1.337, bay * 0.95, 0.142, 0.101)
          panel(0x668698, x, y + 0.267, y + 0.966, 1.241, wide + 0.168, 10)
          block(iron, x, y + 0.997, 1.241, wide + 0.195, 0.065, 0.072)
          for (const dir of sides)
            block(wall, x + dir * bay * 0.445, y + 0.579, 0.738, bay * 0.076, 0.891, 1.12)
        } else block(wall, x, y + 0.036, 0.138, bay - 0.015, 0.502, 0.352)
        if (top) block(trim, x, h + 0.08, 0.279, bay, 0.333, 0.82)
        continue
      }
      if (basalt) {
        const width = Math.min(1.868, bay * 0.526)
        if (k === 1 && step > 2.85) arch(x, y + 0.368, hi - 0.717, width * 0.5, 0.727, trim, 6 + (s % 6))
        else sash(x, y + 0.493, hi, width, trim, s, 6 + (s % 6), ivory)
        for (let m = 0; m < 7; m++) {
          const face = m % 2 ? wall : 0x70584d
          block(
            face,
            x - bay * 0.432,
            y + (step * (m + 0.5)) / 7,
            0.114,
            bay * 0.126,
            step / 7 - 0.036,
            0.295,
          )
        }
        if (street && ((j + id) % 3 === 1 || entry))
          balcony(x, y + 0.104, bay * 0.849, 0x856f5e, 0.962, false)
        else block(trim, x, y + 0.366, 0.147, width + 0.277, 0.142, 0.337)
        continue
      }
      const recess =
        street &&
        ((style === 'terraces' && (id === 49735117 ? j % 4 !== 0 : j % 3 === 1)) ||
          (slabs && j % 4 < 2) ||
          (style === 'corner' && j % 3 === 0) ||
          (style === 'library' && j % 5 === 0))
      const rails =
        street &&
        !modern &&
        !civic &&
        ((rose && (j % 4 === 2 || j === doorBay)) ||
          (rust && j % 3 === 1) ||
          (pilaster && k === 1) ||
          (yellow && j % 4 === 0) ||
          (style === 'arcades' && k === 2 && j % 3 === 0))
      const round =
        street &&
        top &&
        (style === 'arcades' ||
          (civic && bayMiddle) ||
          (yellow && j % 3 === 0) ||
          (style === 'portico' && bayMiddle))
      if (recess && (s % 4 === 0 || (q.aram && (slabs || style === 'terraces') && s % 5 <= 1))) {
        const depth = q.aram ? 1.19 + 0.135 * (s % 3) : 1.06
        enclosed(x, y + 0.056, hi, bay * 0.896, depth)
        if (q.aram) {
          block([0x996958, 0x877b6f, 0xd4b698][s % 3], x, y + 0.52, depth + 0.052, bay * 0.86, 0.764, 0.091)
          if (s % 2) boxOfFlowers(x, y + 0.912, depth + 0.199)
          for (const k of sides)
            // Consoles of the same stone. In black they were seen as bars floating in the shade.
            block(trim, x + k * bay * 0.307, y - 0.139, depth * 0.27, 0.168, 0.29, depth * 0.56)
        }
        continue
      }
      const low = y + (recess || rails ? 0.215 : 0.577)
      if (round) arch(x, low, hi - 0.798, Math.min(0.947, l / 2), 0.755, trim, (s % 6) + 6)
      else if (modern || !street) {
        const opening = Math.min(2.43, bay * 0.738)
        panel(0x4a4040, x, low - 0.075, hi + 0.081, 0.044, opening + 0.18)
        panel(0xb3b9c7, x, low, hi, 0.064, opening, 6 + (s % 6))
        block(s % 9 === 0 ? wood : ivory, x, (hi + low) / 2, 0.088, 0.065, hi - low, 0.087)
        block(trim, x, low - 0.096, 0.118, opening + 0.272, 0.135, 0.277)
      } else {
        sash(x, low, hi, l, rose && j % 4 ? 0xaa7d68 : trim, s, 6 + (s % 6), s % 9 === 3 ? wood : ivory)
        if ((civic && k === 1) || (rose && !top && j % 4 === 1)) pediment(x, hi + 0.284, l + 0.524, trim)
      }
      if (recess) ledge(x, y + 0.023, bay * 0.87, s)
      else if (rails) {
        balcony(
          x,
          y + 0.034,
          Math.min(bay - 0.136, 2.8),
          trim,
          1.051,
          style === 'portico' || (rose && k === levels - 2),
        )
        if (s % 4 === 1) boxOfFlowers(x, y + 0.968, 1.42)
      } else if (s % 11 === 1 && !round && !civic && bay > 3.05) {
        const a = x + bay * 0.328
        block(0xd7d2c6, a, y + 0.611, 0.303, 0.782, 0.51, 0.437)
        for (let v = -1; v <= 1; v++) block(gray, a, y + 0.614 + v * 0.079, 0.533, 0.47, 0.03, 0.033)
      }
    }
  }
}
