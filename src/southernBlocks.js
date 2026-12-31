import { narDesign } from './narDosHomes.js'
import walls from './southernWalls.json' with { type: 'json' }

// Street groups are keyed by footprint piece, not by address text. This
// keeps outbuildings unnumbered and preserves separately surveyed wings.
export function southPlot(id, x, z) {
  if (z < 11000 || z > 41800 || x < -18000 || x > 9000) return null
  return walls[id + ':' + x + ':' + z] || null
}
const towers = new Set([375138508, 820393301, 1003840527, 1003840528, 1047146244, 1366694437, 1390415684])
const courses = new Map([
  [33046508, 0xb59184],
  [33046515, 0xa98e83],
  [173301314, 0x997e75],
  [424591396, 0xc29782],
  [220283506, 0xa89486],
  [33046514, 0xcfb896],
])
export function southHeight(p, h, pts) {
  if (!p?.southPlot || p.floors || p.measured || p.estimate) return h
  if (!['yes', 'house', 'detached', 'terrace'].includes(p.use)) return h
  let area = 0
  for (let [i, a] of pts.entries()) {
    let b = pts[(i + 1) % pts.length]
    area += a.x * b.z - a.z * b.x
  }
  area = Math.abs(area) / 2
  if (area < 58) return 3.39
  if (p.use === 'yes' && area > 320) return h
  if (area > 217 && p.number && p.southPlot[0] === 'b') return 9.74
  return area > 125 ? 6.85 : Math.min(h, 6.52)
}
const colours = {
  n: [0xd0ac8c, 0xb98672, 0xba9784, 0xc5a280, 0x9d7463],
  v: [0x916c5b, 0xb38a77, 0xac9074, 0xd3b8a0, 0xbca790],
  a: [0xab9189, 0xdfb89f, 0xc8a692, 0xb99684, 0xdebd9b],
  m: [0xb2927c, 0xc3bab1, 0xaba29d, 0xd3af8b, 0xafa294],
  b: [0xce9c83, 0xd6b18a, 0xa98773, 0xd1b69a, 0xdfc1a5],
  t: [0xb39485, 0xc58466, 0xc9a890, 0x9a8277, 0xccc3af],
  r: [0xb29b91, 0xd9b996, 0xa48b81, 0xb89a85, 0xdeceb5],
}
const gates = [0x305966, 0x893933, 0x38675c, 0x637374, 0x444b49, 0x966647, 0x6d5240, 0x606a86]
const roofs = [0x988680, 0xae5941, 0x8c8a83, 0x845554, 0x626d7d, 0x837469]
const metal = 0x332f2f,
  ivory = 0xece0c9,
  rock = 0x625655
export function printHouse(id, p, h) {
  if (!p?.southPlot) return null
  const [district, defaultFront, edges] = p.southPlot
  const front = p.southeast?.front ?? p.southwest?.front ?? defaultFront
  const seed = (id * 17 + edges.length * 47 + front * 51) % 14897
  const floors = p.floors || Math.max(1, Math.round(h / 3.37))
  const small = ['detached', 'house', 'terrace', 'semidetached_house', 'yes'].includes(p.use) && floors <= 3
  const util =
    /garage|warehouse|industrial|service|hangar/.test(p.use) || (p.use === 'yes' && h < 4 && district === 'm')
  const style = towers.has(id)
    ? 'glassBay'
    : courses.has(id)
      ? 'avenueStone'
      : util
        ? 'depot'
        : small
          ? 'laneHouse'
          : /school|government|kindergarten|civic|sports/.test(p.use)
            ? 'officeCourt'
            : /retail|commercial|office|hotel/.test(p.use)
              ? 'studio'
              : floors >= 8
                ? 'slabs'
                : district === 'a'
                  ? 'avenueStone'
                  : 'veranda'
  return {
    id,
    district,
    seed,
    style,
    floors,
    edges,
    // A mapped door is more precise than the default face of a plot.
    // Keep the original face in the seed so moving a door never repaints it.
    front: p.pin ? p.front : front,
    material:
      p.material === 'brick'
        ? 23
        : p.material === 'plaster'
          ? 24
          : p.material === 'tuff'
            ? 1
            : district === 'b'
              ? [1, 23, 22, 24][seed % 4]
              : [24, 22, 23, 22, 1][seed % 5],
    wall: towers.has(id) ? 0xead9be : courses.get(id) || colours[district][seed % 5],
    roof: roofs[seed % 6],
    paint: gates[seed % 8],
    residential: false,
    spacing: util ? 5.31 : small ? 2.99 + (seed % 9) * 0.098 : style === 'avenueStone' ? 3.399 : 3.836,
    ...narDesign(id),
    pin: p.pin ? (p.sign === 1 ? p.pin / 100 : 1 - p.pin / 100) : null,
  }
}
const pair = [-1, 1]
function grille(q, tools, x, y, w) {
  const { block, bar } = tools
  for (let j = -2; j <= 2; j++) block(metal, x + j * w * 0.183, y, 0.234, 0.028, 1.18, 0.033)
  for (let s of pair) {
    block(metal, x, y + s * 0.571, 0.238, w, 0.037, 0.049)
    for (let k of pair) bar(metal, x + s * w * 0.286, y, x, y + k * 0.345, 0.237, 0.029)
  }
}
function steelGate(q, tools, x, y, w, t) {
  const { block, bar, panel } = tools
  const c = q.paint,
    n = q.seed % 2 ? 2 : 3
  panel(metal, x, y - 0.1, y + t + 0.136, 0.046, w + 0.24)
  for (let i = 0; i < n; i++) {
    const a = x + w * ((i + 0.5) / n - 0.5),
      l = w / n
    block(c, a, y + t / 2, 0.116, l - 0.031, t, 0.103)
    for (let k of pair) block(rock, a, y + t * 0.484 + k * t * 0.405, 0.174, l - 0.056, 0.045, 0.067)
    if (q.seed % 3)
      for (let d of pair)
        for (let k of pair)
          bar(metal, a + d * l * 0.39, y + t * 0.51, a, y + t * (0.51 + k * 0.319), 0.174, 0.039)
    else
      for (let k = -2; k <= 2; k++)
        block(metal, a + k * l * 0.167, y + t * 0.483, 0.171, 0.02, t * 0.778, 0.032)
  }
  block(0xb8a281, x + 0.074, y + 1.043, 0.214, 0.18, 0.043, 0.062)
  block(rock, x, y + t + 0.178, 0.154, w + 0.39, 0.155, 0.365)
}
// A drying rail outside a glazed loggia. The brackets, cord and folded
// hems fit inside the deepest clearance class, away from the next wall.
function linen(block, x, y, w, seed) {
  const cloth = [0xebdfcb, 0x904e4b, 0x688998, 0xc5beb1, 0x3d5168]
  const l = w * 0.417
  for (let s of pair) block(metal, x + s * l, y, 1.052, 0.038, 0.038, 0.546)
  block(rock, x, y, 1.311, l * 2, 0.023, 0.027)
  for (let i = 0; i < 3; i++) {
    const u = x + (i - 1) * l * 0.636,
      k = (seed + i * 3) % 5,
      h = 0.488 + k * 0.105
    const colour = cloth[k]
    block(colour, u, y - h * 0.5, 1.312, l * 0.532, h, 0.041)
    block(ivory, u, y - h + 0.071, 1.337, l * 0.53, 0.036, 0.015)
    block(colour, u, y - 0.066, 1.273, l * 0.531, 0.149, 0.046)
    for (let s of pair) block(0xa88b61, u + l * s * 0.182, y, 1.351, 0.034, 0.108, 0.034)
  }
}
export function laneHouse(q, w, h, stores, t) {
  const { block, panel, strip, bar, door, boxOfFlowers, canopy } = t
  const { seed, paint, primary, bays, depth, district, doorBay, floors } = q
  if (!depth || h < 2.21) return
  const full = depth === 3,
    edge = w / 2 - 0.175,
    bay = w / bays
  const levels = Math.min(floors, Math.max(1, Math.floor(h / 2.57)))
  const step = h / levels,
    service = q.style === 'depot'
  const sill = 0x908273,
    trim = seed % 3 ? ivory : 0xbca081
  const wide = primary && full && district !== 'a' && seed % 3 !== 1
  // Rough footing, gutter, pipe drops and the yellow gas branch that clears the gate.
  panel(rock, 0, -0.5, 0.37, 0.026, w, 22)
  strip(q.roof, h - 0.031, 0.104, full ? 0.49 : 0.215)
  if (!primary && w < 2.87) return
  if (depth >= 2 && w > 2.99) {
    block(sill, edge, h * 0.5, 0.134, 0.089, h, 0.139)
    if ((primary || district === 't') && !service) {
      const u = seed % 2 ? edge - 0.37 : -edge + 0.37
      block(0xb9842e, 0, 2.71, 0.197, w, 0.063, 0.073)
      block(0xb9842e, u, 1.985, 0.186, 0.059, 1.473, 0.06)
      block(0xb5ac97, u, 1.511, 0.187, 0.32, 0.397, 0.184)
      block(metal, u, 1.54, 0.289, 0.169, 0.077, 0.031)
    }
  }
  for (let i = 0; i < bays; i++) {
    const x = bay * (i + 0.5) - w / 2,
      no = seed + i * 13
    const entrance = primary && i === doorBay
    if (!stores(x, bay * 0.45)) {
      if (service || (entrance && (wide || district === 'r' || bay > 3.51))) {
        const l = Math.min(bay - 0.38, service ? 4.25 : 2.923)
        steelGate(q, t, x, 0, l, Math.min(2.399, step - 0.413))
        if (service && step > 3.8) panel(0x85959b, x, 2.871, step - 0.331, 0.119, l, 8)
      } else if (entrance) {
        door(x, Math.min(1.458, bay - 0.354), 2.218, paint)
        if (full && w > 3.06) canopy(x, 2.51, Math.min(bay - 0.04, 2.467), seed % 3 ? paint : q.roof, 0.876)
      } else if (!primary && no % 4 === 1) {
        panel(rock, x, 1.946, 2.397, 0.061, Math.min(1.23, bay - 0.38), 7)
      } else {
        const l = Math.min(bay - 0.51, 1.444 + (no % 5) * 0.115)
        panel(metal, x, 0.763, 2.312, 0.042, l + 0.194)
        panel(0x969d9e, x, 0.88, 2.19, 0.064, l, 6 + (no % 6))
        for (let k of pair) block(trim, x + k * l * 0.483, 1.547, 0.106, 0.063, 1.441, 0.071)
        block(trim, x, 1.547, 0.1, 0.067, 1.441, 0.065)
        block(trim, x, 1.886, 0.098, l, 0.078, 0.074)
        block(sill, x, 0.78, 0.151, l + 0.384, 0.151, 0.311)
        if (depth > 1 && no % 3) grille(q, t, x, 1.51, l)
        if (full && no % 7 === 1) boxOfFlowers(x, 0.983, l * 0.71)
      }
    }
    for (let j = 1; j < levels; j++) {
      const y = j * step
      const loggia = full && (district === 'b' || district === 'r' || no % 3 === 1) && bay > 2.36
      const l = loggia ? bay - 0.19 : Math.min(bay - 0.524, 1.697),
        z = loggia ? 0.73 : 0.087
      if (loggia) {
        block(rock, x, y + 0.014, 0.41, bay, 0.173, 0.831)
        block(paint, x, y + 1.395, 0.48, l, 2.59, 0.46)
        for (let k of pair)
          bar(rock, x + k * l * 0.33, y - 0.557, x + k * l * 0.33, y - 0.079, 0.311, 0.063, 0.608)
        block(trim, x, y + 0.789, 0.737, l, 0.099, 0.099)
        for (let k = 0; k < 4; k++) block(0x866a59, x, y + 0.207 + k * 0.139, 0.736, l, 0.071, 0.076)
      }
      panel(metal, x, y + 0.801, y + 2.54, z + 0.011, l + 0.055)
      panel(0xafbcc2, x, y + 0.848, y + 2.47, z + 0.022, l - 0.11, 6 + ((no + j) % 6))
      const count = loggia ? 4 : 2
      for (let k = 0; k <= count; k++)
        block(trim, x + l * (k / count - 0.5), y + 1.667, z + 0.064, 0.053, 1.766, 0.071)
      block(trim, x, y + 2.045, z + 0.07, l, 0.055, 0.068)
      block(trim, x, y + 2.54, z + 0.07, l + 0.18, 0.103, 0.124)
      if (loggia && (no + 7 * j) % 5 === 1) linen(block, x, y + 1.29, l, no)
      if (!loggia && no % 2 && full) boxOfFlowers(x, y + 0.809, l * 0.76)
      if (!loggia && no % 4 === 0 && depth > 1 && bay > 2.94) {
        block(0xc8c2ae, x - bay * 0.38, y + 0.608, 0.216, 0.687, 0.479, 0.361)
        block(rock, x - bay * 0.38, y + 0.612, 0.411, 0.441, 0.292, 0.065)
      }
    }
  }
}
export function avenueBlock(q, w, h, stores, t) {
  const { panel, strip, block, arch, balcony } = t
  const { id, style, floors, depth, primary, doorBay } = q
  if (!depth || h < 2.38) return
  const rounded = style === 'glassBay',
    n = q.bays,
    bay = w / n,
    dy = h / floors
  if (!primary && w < 2.94) return
  const width = Math.min(1.83, bay - 0.54)
  strip(rock, h - 0.115, 0.221, 0.33)
  strip(ivory, h - 0.263, 0.157, 0.419)
  for (let i = 0; i < n; i++) {
    const x = bay * (i + 0.5) - w / 2,
      seed = (id + i) % 101
    const arc = rounded && depth === 3 && w >= 18 && (i === 1 || i === n - 2)
    if (!stores(x, bay * 0.434)) {
      if (!rounded && (primary || seed % 3 === 1)) {
        const r = Math.min(bay * 0.384, 1.185)
        arch(x, 0.085, Math.min(2.101, dy - 1.13), r, 0.86, 0xbfa596, primary && i === doorBay ? 10 : 8)
        if (primary && i === doorBay)
          t.door(x, Math.min(1.677, r * 1.68), Math.min(2.192, dy - 0.98), 0x55372d)
      } else panel(0x838d94, x, 0.189, dy - 0.531, 0.051, Math.min(bay - 0.37, 2.39), 8)
    }
    for (let j = 1; j < floors; j++) {
      const y = j * dy
      if (arc) {
        // The 18/4 apartment complex has stacked glazed bays. Segment the
        // arc in plan, including the projecting floor slab and mullions.
        for (let k = -3; k <= 3; k++) {
          const a = k * 0.232,
            z = 0.123 + 1.09 * Math.cos(a),
            u = x + bay * 0.586 * Math.sin(a),
            l = bay * 0.127
          block(0x3e5365, u, y + dy * 0.48, z, l + 0.106, dy * 0.883, 0.167)
          block(0xb6ab9b, u - l * 0.481, y + dy * 0.47, z + 0.091, 0.038, dy * 0.878, 0.076)
          for (let g of [0.011, 0.916]) block(ivory, u, y + dy * g, z + 0.052, l + 0.177, 0.172, 0.214)
          block(0x252c33, u, y + dy * 0.676, z + 0.093, l + 0.135, 0.07, 0.072)
        }
      } else {
        const side = seed % 5 === 2 && depth > 1
        const lo = y + (side ? 0.18 : 0.759),
          hi = y + dy - 0.584
        panel(0x3f3832, x, lo - 0.076, hi + 0.054, 0.038, width + 0.209)
        panel(rounded ? 0x8c9daa : 0xabb6bb, x, lo, hi, 0.065, width, 6 + ((seed + j) % 6))
        block(ivory, x, (lo + hi) / 2, 0.104, 0.068, Math.max(0.139, hi - lo), 0.091)
        block(0xc4a18c, x, lo - 0.13, 0.094, width + 0.32, 0.152, 0.227)
        if (side && depth === 3 && j % 3 !== 0) balcony(x, y, width + 0.628, rock, 0.861)
        if (!side && !rounded && depth > 1 && (j * 7 + i) % 5 === 0 && bay > 2.614) {
          block(0xc8c4b7, x + width * 0.566, y + 0.324, 0.183, 0.715, 0.445, 0.343)
          block(rock, x + width * 0.566, y + 0.324, 0.375, 0.47, 0.304, 0.044)
        }
      }
    }
  }
}
