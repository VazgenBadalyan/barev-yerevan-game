import { balconyLife, enclosed } from './livedIn.js'
import { prospectFront } from './mashtotsFronts.js'
import { avenueFront } from './boulevardFronts.js'
import { dress } from './frontDress.js'
// All details go into the same tile batches as the surrounding homes.
// Local X follows the mapped street edge and Z faces the sidewalk.
const cream = 0xebd1ad,
  iron = 0x292323,
  wood = 0x6c4734,
  basalt = 0x514744,
  honey = 0xb6794f
const sides = [-1, 1]
export function historicFront(face, f, box, sign, ground, height, tint, stores, avenue = null) {
  const house = {
    id: avenue?.id ?? Math.round(f.X * 7 + f.Z),
    front: avenue ? !!avenue.primary : true,
    floors: avenue?.floors,
    grade: (x) => ground + (avenue?.grade?.(x) ?? 0),
  }
  return dress(f, box, house, (list, clean) => drawFront(face, f, list, sign, ground, height, tint, stores, avenue, clean))
}
// clean: frontDress.js cuts the windows into the wall and makes sills and frames.
function drawFront(face, f, box, sign, ground, height, tint, stores, avenue, clean = false) {
  const [type, , , , count] = face || [avenue.style, 0, 0, 0, avenue.bays],
    w = f.width,
    bay = w / count
  const center = (i) => (i + 0.5) * bay - w / 2
  const y = (h) => ground + h
  const block = (color, x, h, z, l, t, d, roll = 0) => box(x, y(h), z, l, t, d, color, roll)
  const strip = (color, h, t, d = 0.35) => block(color, 0, h, d * 0.37, w + 0.06, t, d)
  const panel = (color, x, b, t, z, l, k = 21, shade = 1) => f.panel(x, y(b), y(t), z, l, color, k, shade)
  const letters = (i, x, h, z, l, t) => sign(i, x, y(h), z, l, t)
  const dot = (x, h, z) => [x, y(h), z]
  function bar(color, x, h, X, H, z, t, d = t) {
    block(
      color,
      (x + X) / 2,
      (h + H) / 2,
      z,
      Math.hypot(X - x, H - h) + 0.014,
      t,
      d,
      Math.atan2(H - h, X - x),
    )
  }
  function capLine(color, x, h, l, d = 0.33) {
    block(color, x, h, d * 0.47, l, 0.166, d)
    block(color, x, h + 0.13, d * 0.37, l - 0.112, 0.096, d * 0.72)
  }
  // Teeth and brackets under the eaves come from the wall material, with their shadows.
  function teeth(color, lo, hi, z, x = 0, l = w) {
    const n = Math.max(1, Math.round(l / 0.6))
    f.quad([dot(x - l / 2, lo, z), dot(x + l / 2, lo, z), dot(x + l / 2, hi, z), dot(x - l / 2, hi, z)], 44, color, [[0, 0], [n, 0], [n, 1], [0, 1]])
  }
  function frieze(color) {
    strip(basalt, height - 0.04, 0.14, 0.71)
    strip(color, height - 0.24, 0.24, 0.62)
    teeth(color, height - 0.66, height - 0.36, 0.16)
    strip(color, height - 0.72, 0.12, 0.31)
  }
  function pier(color, x, lo, hi, width = 0.79, rustic = true) {
    if (rustic) {
      // Long and short stones in turn have their joints in the material.
      panel(color, x, lo, hi, 0.25, width, 40)
      for (const side of sides) {
        const u = x + side * width * 0.5
        f.quad([dot(u, lo, 0), dot(u, lo, 0.25), dot(u, hi, 0.25), dot(u, hi, 0)], 21, color, null, 0.8)
      }
    } else {
      block(color, x, (lo + hi) / 2, 0.107, width, hi - lo, 0.236)
      for (const side of sides)
        block(color, x + side * width * 0.41, (lo + hi) / 2, 0.188, 0.082, hi - lo, 0.169)
    }
    for (const edge of [hi - 0.11, lo + 0.11]) block(color, x, edge, 0.173, width + 0.22, 0.22, 0.45)
  }
  // Voussoirs have individual radial joints and a proud keystone.
  function arch(x, lo, spring, r, rise, color, kind = 8, trim = 0.167) {
    const n = r > 1 ? 15 : 11
    const glass = kind >= 12 ? 0xffe8ca : 0xa6b3c3
    panel(glass, x, lo, spring, 0.047, r * 2, kind, 0.58)
    for (const s of sides)
      block(color, x + s * (r + trim * 0.49), (lo + spring) / 2, 0.088, trim, spring - lo, 0.204)
    const at = (i, u, z) => dot(x + (r + u) * Math.cos(i), spring + (rise + u) * Math.sin(i), z)
    for (let i = 0; i < n; i++) {
      const a = (i * Math.PI) / n,
        b = ((i + 1) * Math.PI) / n
      const key = i === Math.floor(n / 2),
        up = key ? trim * 1.58 : trim,
        depth = key ? 0.24 : 0.196
      const m = dot(x, spring, 0.047)
      f.quad([at(a, 0, 0.047), at(b, 0, 0.047), m, m], 21, kind < 12 ? 0x66727a : 0x352f30, null, 0.8)
      f.quad(
        [
          at(a + 0.008, 0, depth),
          at(a + 0.008, up, depth),
          at(b - 0.008, up, depth),
          at(b - 0.008, 0, depth),
        ],
        21,
        color,
        null,
        0.83,
      )
      f.quad([at(a, 0, 0.04), at(a, 0, depth), at(b, 0, depth), at(b, 0, 0.04)], 21, color, null, 0.58)
      if (i > 0 && i % 2 === 1)
        bar(wood, x, spring, x + Math.cos(a) * r, spring + rise * Math.sin(a), 0.095, 0.04)
    }
    block(wood, x, spring, 0.074, r * 2, 0.102, 0.074)
    block(wood, x, (lo + spring) / 2, 0.076, 0.072, spring - lo, 0.085)
    if (lo > 0.36) block(color, x, lo - 0.076, 0.114, r * 2 + trim * 2 + 0.22, 0.155, 0.38)
  }
  function sash(x, base, head, l, edge, seed, kind = 6 + (seed % 6), woodwork = 0xe6d7bc) {
    const h = head - base,
      mid = base + h / 2
    if (clean) {
      panel(kind >= 12 ? 0xfff4d9 : 0x9fadb8, x, base, head, 0.057, l, kind, 0.76)
      if (avenue?.residential && !['vineyard', 'slope'].includes(avenue.style) && base < 1.49 && kind < 12) {
        for (const i of [-1, 0, 1]) block(iron, x + i * l * 0.3, mid, 0.265, 0.03, h, 0.031)
        if (seed % 7 === 3) boxOfFlowers(x, base, l * 0.718)
      }
      return
    }
    panel(0x403633, x, base - 0.124, head + 0.124, 0.031, l + 0.221)
    panel(kind >= 12 ? 0xfff4d9 : 0x9fadb8, x, base, head, 0.057, l, kind, 0.76)
    for (const s of sides) {
      block(edge, x + s * (l / 2 + 0.151), mid, 0.101, 0.161, h + 0.375, 0.198)
      block(woodwork, x + s * l * 0.465, mid, 0.094, 0.084, h, 0.083)
    }
    block(woodwork, x, mid, 0.095, 0.068, h, 0.082)
    block(woodwork, x, head - h * 0.286, 0.096, l, 0.067, 0.087)
    block(edge, x, base - 0.128, 0.155, l + 0.49, 0.164, 0.384)
    capLine(edge, x, head + 0.17, l + 0.54)
    if (avenue?.residential && !['vineyard', 'slope'].includes(avenue.style) && base < 1.49 && kind < 12) {
      // Street-level window grilles, with alternate pots on the outer sill.
      for (let i = -3; i <= 3; i++) block(iron, x + i * l * 0.141, mid, 0.265, 0.03, h, 0.031)
      for (const s of sides) block(iron, x, mid + h * 0.318 * s, 0.263, l, 0.045, 0.037)
      if (seed % 7 === 3) boxOfFlowers(x, base, l * 0.718)
    }
  }
  function door(x, width, head, paint = wood, z = 0.112, base = 0) {
    if (base < 0) {
      block(iron, x, base * 0.5, z, width + 0.17, -base + 0.04, 0.12)
      for (const side of sides)
        block(paint, x + side * width * 0.248, base * 0.5, z + 0.064, width * 0.483, -base + 0.04, 0.068)
    }
    block(iron, x, head / 2, z, width + 0.17, head + 0.12, 0.12)
    for (const s of sides) {
      const u = x + s * width * 0.248
      block(paint, u, head / 2, z + 0.064, width * 0.483, head, 0.068)
      panel(0xbdb2a5, u, 0.71, head - 0.25, z + 0.117, width * 0.36, 8)
      block(paint, u, head - 0.61, z + 0.135, width * 0.39, 0.065, 0.068)
      block(basalt, u, 0.4, z + 0.152, width * 0.355, 0.42, 0.044)
      block(0xd3ac64, x + s * 0.122, 1.071, z + 0.194, 0.046, 0.349, 0.082)
    }
    block(0x938578, x, base + 0.058, 0.294, width + 0.41, 0.125, 0.596)
  }
  function canopy(x, h, l, color, reach = 1.15) {
    f.quad(
      [
        dot(x - l / 2, h, reach),
        dot(x + l / 2, h, reach),
        dot(x + l / 2, h + 0.378, 0.061),
        dot(x - l / 2, h + 0.378, 0.061),
      ],
      21,
      color,
      null,
      0.73,
    )
    block(color, x, h - 0.113, reach, l, 0.25, 0.074)
    block(cream, x, h - 0.218, reach + 0.035, l, 0.031, 0.03)
    for (const s of sides) block(iron, x + s * (l / 2 - 0.091), h - 0.223, reach * 0.5, 0.048, 0.052, reach)
  }
  function balcony(x, base, l, color, d = 1.02, stone = false) {
    const rail = stone ? color : iron
    const seed = Math.abs(Math.round(((avenue?.id ?? 0) % 907) + x * 89 + base * 63 + w * 11))
    const occupied = avenue && !stone && l > 1.6 && base > 2.8 && height - base > 2.6
    const expanded = occupied && avenue.residential && seed % 8 < 3
    if (expanded) d += 0.11 + 0.092 * ((seed >> 3) % 4)
    block(color, x, base, d * 0.47, l, 0.177, d + 0.25)
    if (expanded) {
      enclosed(f, box, x, y(base), l, d, y(base + 2.465), seed)
      return
    }
    if (occupied) balconyLife(f, box, x, y(base), l, d, seed)
    block(rail, x, base + 0.974, d, l, 0.096, 0.103)
    block(rail, x, base + 0.196, d, l, 0.083, 0.088)
    // frontIron.js sees a row of bars and makes the rail of this house out of it.
    const n = clean ? Math.max(4, Math.ceil(l / 0.5)) : Math.round(l / (stone ? 0.283 : 0.158))
    for (let i = 0; i <= n; i++) {
      const u = x + (i / n - 0.5) * (l - 0.071)
      block(rail, u, base + 0.57, d, stone ? 0.12 : 0.042, 0.818, 0.066)
      if (clean) continue
      if (stone) block(color, u, base + 0.49, d, 0.193, 0.225, 0.167)
      else if (i % 3 === 0) block(rail, u, base + 0.613, d, 0.136, 0.136, 0.062, 0.7854)
    }
    for (const s of sides) {
      block(rail, x + s * (l / 2 - 0.037), base + 0.974, d / 2, 0.078, 0.096, d)
      block(color, x + s * l * 0.34, base - 0.196, d * 0.32, 0.173, 0.32, d * 0.72)
      for (let i = 1; i < (clean ? 2 : 6); i++)
        block(rail, x + s * (l / 2 - 0.03), base + 0.55, (d * i) / 6, 0.048, 0.838, 0.044)
    }
  }
  // Tapered tufts that lean out of the pot, some hang over its edge, with small flowers.
  function boxOfFlowers(x, base, l) {
    // It stands against the wall, on the sill.
    block(0xa9683f, x, base, 0.27, l, 0.2, 0.24)
    const n = Math.min(44, Math.round(l / 0.036)),
      greens = [0x506835, 0x48612a, 0x5f7a3c, 0x3f5530]
    const stir = (k) => {
      const v = Math.sin((k + x * 3.1 + base) * 91.7) * 43758.5453
      return v - Math.floor(v)
    }
    for (let j = 0; j < n; j++) {
      const u = x + l * ((j + 0.5) / n - 0.5),
        r = stir(j),
        hangs = j % 4 === 3,
        w = 0.04 + 0.035 * stir(j + 40),
        side = (stir(j + 80) - 0.5) * 0.24,
        y0 = base + (hangs ? 0.12 : 0.08),
        y1 = hangs ? base - 0.06 - 0.22 * r : base + 0.2 + 0.16 * r,
        z0 = hangs ? 0.37 : 0.18 + 0.17 * r,
        z1 = z0 + (hangs ? 0.05 : 0.07)
      const low = [dot(u - w, y0, z0), dot(u + w, y0, z0)],
        high = [dot(u + side + w * 0.35, y1, z1), dot(u + side - w * 0.35, y1, z1)]
      f.quad(hangs ? [high[1], high[0], low[1], low[0]] : [...low, ...high], 21, greens[Math.floor(r * 4)], null, 0.86 + 0.2 * stir(j + 9))
      if (j % 5 < 2) {
        const y = Math.max(y0, y1) - 0.02,
          z = z1 + 0.02
        f.quad([dot(u - 0.035, y, z), dot(u + 0.035, y, z), dot(u + 0.035, y + 0.07, z), dot(u - 0.035, y + 0.07, z)], 21, j % 2 ? 0xd73137 : 0xeeb1a2)
      }
    }
  }
  function pediment(x, h, l, color) {
    for (const s of sides) bar(color, x, h + 0.371, x + l * 0.53 * s, h, 0.182, 0.131, 0.33)
    block(color, x, h - 0.06, 0.146, l, 0.093, 0.239)
  }
  function garland(left, right, h, d) {
    const at = (t) => h - 0.471 * 4 * t * (1 - t)
    let n = Math.floor((right - left) / 0.493)
    for (let i = 0; i < n; i++) {
      const u = left + ((i + 0.5) * (right - left)) / n
      bar(
        iron,
        left + (i * (right - left)) / n,
        at(i / n),
        left + ((i + 1) * (right - left)) / n,
        at((i + 1) / n),
        d,
        0.023,
      )
      block(0xffedab, u, at((i + 0.5) / n) - 0.072, d, 0.084, 0.122, 0.095)
    }
  }
  function mansard(u, l, base, deep) {
    const p = (side, end, t) =>
      dot(
        u + side * l * (t ? 0.331 : 0.5),
        base + (t ? 2.17 : 0),
        end === 1 ? (t ? -0.69 : 0.33) : t ? -deep + 0.81 : -deep,
      )
    for (const k of sides) {
      f.quad([p(k, -1, 0), p(k, 1, 0), p(k, 1, 1), p(k, -1, 1)], 21, 0x716e6b, null, 0.83)
      f.quad([p(-1, k, 0), p(1, k, 0), p(1, k, 1), p(-1, k, 1)], 21, 0x817e78, null, 0.83)
    }
    f.quad([p(-1, 1, 1), p(1, 1, 1), p(1, -1, 1), p(-1, -1, 1)], 21, 0x78726b)
    block(basalt, u, base + 1.04, -0.057, 0.775, 0.77, 0.612)
    block(0x252b30, u, base + 0.99, 0.266, 0.51, 0.468, 0.098)
    pediment(u, base + 1.35, 0.932, 0xa69b8c)
  }
  if (type === 'mov') {
    // No. 12, Pushkin. The western bay continues into the adjoining two-storey frontage.
    const trim = 0xcf8144,
      base = 0xc55b2e,
      navy = 0x243b76,
      plaster = 0xffeaca
    const gate = 1.6958 - w / 2
    panel(plaster, 0, -0.36, height - 0.23, 0.016, w)
    panel(base, 0, -0.48, 1.38, 0.028, w)
    strip(trim, 1.387, 0.092, 0.118)
    strip(trim, 4.928, 0.135, 0.262)
    strip(trim, 5.285, 0.153, 0.299)
    strip(trim, height - 0.151, 0.257, 0.548)
    strip(0x994522, height - 0.367, 0.079, 0.4)
    for (const u of [-6.29, -3.44, -0.54, 2.37, 5.4]) {
      sash(u, 6.13, height - 1.09, 1.113, trim, 2)
    }
    for (const u of [-2.569, 1.437, 5.4]) {
      sash(u, 1.95, 4.037, 1.062, trim, 4)
      for (const s of sides) block(trim, u + s * 0.68, 3.01, 0.167, 0.121, 2.711, 0.118)
      canopy(u, 4.06, 1.456, navy, 0.874)
      letters(13, u, 3.954, 0.918, 1.37, 0.202)
      panel(0x794022, u, 0.038, 0.769, 0.057, 0.756)
      for (let j = 0; j < 5; j++) block(0x6e4835, u, 0.512 + 0.046 * j, 0.082, 0.756, 0.031, 0.06)
    }
    block(0xbb6d3c, 3.523, height / 2, 0.16, 0.091, height, 0.117)
    arch(gate, 0, 3.32, 1.415, 1.414, trim, 8, 0.112)
    block(trim, gate, 3.338, 0.149, 3.13, 0.115, 0.34)
    for (let i = -2; i <= 2; i++) {
      const u = i * 0.459,
        h = 1.391 * Math.sqrt(1 - (u / 1.415) ** 2)
      block(0xffefcd, gate + u, 3.365 + h / 2, 0.16, 0.063, h, 0.081)
    }
    block(0xffefcd, gate, 3.422, 0.253, 2.81, 0.081, 0.06)
    return
  }
  // End bays and cornices sit above a continuous shadowed stone plinth.
  if (avenue)
    return (avenue.prospect ? prospectFront : avenueFront)(avenue, w, height, stores, {
      letters,
      // World-height conversion for folded glass bays spanning several panels.
      quad: (points, kind, tint, uv, shade) =>
        f.quad(
          points.map(([x, h, z]) => dot(x, h, z)),
          kind,
          tint,
          uv,
          shade,
        ),
      mansard,
      pediment,
      block,
      strip,
      panel,
      bar,
      capLine,
      frieze,
      pier,
      arch,
      sash,
      door,
      canopy,
      balcony,
      boxOfFlowers,
    })
  if (type === 'blueGlass') {
    // Abovyan 3/2. A glazed box sits forward of the dark tiled wings.
    panel(0x504d49, 0, 0.09, height, 0.055, w)
    for (let i = 0; i < 17; i++) panel(0x6d6661, 0, 0.64 * i, 0.64 * i + 0.023, 0.075, w)
    for (let i = -11; i <= 11; i++) panel(0x736c66, i * 0.792, 0.1, height, 0.075, 0.021)
    for (let i = 0; i < 4; i++)
      for (const x of [-0.352, -0.104])
        panel(0x845847, w * x, 0.613 + i * 0.487, 0.802 + i * 0.487, 0.086, w * 0.081)
    block(0x2c302e, 1.395, 3.551, 0.146, 5.827, 6.933, 0.166)
    panel(0x9ebabc, 1.381, 0.226, 3.344, 0.249, 5.036, 29.21)
    for (const y of [2.517, 3.23, 4.767, 6.893]) block(0x8d877d, 1.409, y, 0.496, 5.574, 0.122, 0.979)
    for (let j = 0; j < 6; j++) {
      const x = 1.402 + (j - 2.5) * 0.89
      panel(0x667b83, x, 5.371, 6.76, 0.764, 0.869, 29.12)
      panel(0x4e8cca, x, 7.146, height - 0.082, 0.767, 0.914, 29.1)
      panel(0x95a09e, x + 0.44, 5.339, height, 0.791, 0.059)
    }
    for (const y of [5.384, 6.338, 7.156, 8.388, 9.845, 10.968])
      block(0x9a9e99, 1.404, y, 0.8, 5.349, 0.071, 0.09)
    door(w * 0.361, 1.969, 2.413, 0x70706c)
    for (let i = -3; i <= 3; i++)
      block(i % 2 ? 0xb52921 : cream, w * 0.361 + i * 0.294, 2.452, 0.632, 0.297, 0.253, 1.19)
    return
  }
  const dark = ['aoks', 'oldStone', 'vostan', 'salon', 'bakery', 'carpet', 'corner'].includes(type)
  const detail = dark ? 0x635048 : 0xab7356
  const plinth = dark ? 0x50433c : 0x8b6d5b
  panel(plinth, 0, -0.52, 0.63, 0.021, w, 1)
  if (type === 'artists' || type === 'artsWing') {
    panel(0x55524f, 0, -0.22, 3.62, 0.035, w, 34)
    strip(basalt, 3.74, 0.23)
    strip(basalt, 16.73, 0.44, 0.82)
    strip(basalt, 20.27, 0.26, 0.68)
    if (type === 'artists') {
      arch(0, 0.12, 2.62, 1.438, 1.378, basalt, 9, 0.23)
      door(0, 2.548, 2.58, 0x372c27)
      letters(10, 0, 5.29, 0.242, 8.77, 0.884)
      for (const s of sides) {
        letters(s === -1 ? 11 : 12, s * 3, 2.61, 0.157, 2.31, 1.23)
        for (const t of [1.89, 3.15, 4.1]) pier(0xb2603f, s * t, 6.13, 16.48, 0.446, false)
      }
      arch(0, 6.89, 11.51, 1.75, 2.04, 0xb2603f, 9, 0.175)
      sash(0, 17.47, 19.71, 1.88, 0xc39177, 3)
    } else {
      for (let i = 0; i < count; i++) {
        const x = center(i)
        arch(x, 0.26, 3.52, 1.14, 1.36, basalt, 9)
        for (const h of [5.78, 10.68]) {
          sash(x, h, h + 3.52, 1.63, 0x88675a, i)
          if (i === 0) balcony(x, h, 2.49, 0x978577, 1.06, true)
        }
        pediment(x, 14.86, 2.31, basalt)
        sash(x, 17.34, 19.66, 1.35, 0xbb7453, 2)
      }
    }
    return
  }
  if (type === 'gallery' || type === 'loggia' || type === 'highrise' || type === 'ribbon') {
    const levels = type === 'highrise' ? 14 : type === 'gallery' ? 5 : type === 'ribbon' ? 3 : 6
    const story = (height - 4.18) / (levels - 1)
    const broad = type === 'ribbon'
    if (broad) {
      // One continuous iron balcony at No. 9, behind the canopy.
      const ledgeY = 4.36 + story
      block(0x867360, 0, ledgeY, 0.557, w - 0.991, 0.27, 1.173)
      for (const y of [0.261, 0.739, 0.911]) panel(iron, 0, ledgeY + y, ledgeY + y + 0.056, 1.142, w - 0.985)
      const n = Math.ceil((w - 1) / 0.18)
      for (let i = 0; i <= n; i++)
        panel(iron, (i / n - 0.5) * (w - 1), ledgeY + 0.132, ledgeY + 0.915, 1.136, 0.032)
    }
    strip(detail, 4.026, 0.258, 0.65)
    strip(detail, height - 0.141, 0.263, 0.49)
    for (let i = 0; i < count; i++) {
      const x = center(i),
        l = bay * 0.64
      if (!stores(x, bay * 0.447)) {
        if (broad) sash(x, 0.67, 3.38, l, basalt, i)
        else if (i === Math.floor(count / 2)) door(x, 1.85, 3.17, 0x625347)
        else sash(x, 0.245, 3.54, bay * 0.81, basalt, i, 12 + (i % 9), iron)
      }
      for (let j = 1; j < levels; j++) {
        const base = 4.18 + story * (j - 1)
        const balconyBay =
          type === 'gallery'
            ? i % 6 === 2 || i % 6 === 3
            : type === 'loggia'
              ? i % 4 === 0 || i % 4 === 1
              : false
        const low = base + (balconyBay ? 0.14 : 0.66)
        const high = base + story - 0.62
        if (balconyBay) {
          // Alternating open bays and enclosed winter balconies.
          panel(0x5a443b, x, base, high + 0.29, 0.041, bay - 0.02, 1, 0.42)
          const enclosed = (j * 7 + i) % 9 < 2
          panel(
            enclosed ? 0xacbfca : 0x887e76,
            x,
            low,
            high,
            enclosed ? 1.02 : 0.081,
            bay - 0.35,
            6 + ((i + j) % 6),
            0.77,
          )
          block(tint, x - bay / 2 + 0.061, (low + high) * 0.5, 0.548, 0.146, story, 1.1)
          block(cream, x, base, 0.511, bay, 0.176, 1.13)
          block(iron, x, base + 0.97, 1.049, bay, 0.082, 0.094)
          if (enclosed) {
            for (let k = -1; k <= 1; k++)
              block(cream, x + (k * bay) / 3, base + story / 2, 1.075, 0.049, story, 0.051)
          } else {
            panel(tint, x, base + 0.07, base + 0.822, 1.039, bay - 0.047, 4)
            if ((i + j) % 3 === 0) boxOfFlowers(x, base + 0.894, 1.74)
          }
        } else {
          panel(0x544942, x, low - 0.08, high + 0.076, 0.038, l + 0.2)
          panel(0xacb9ca, x, low, high, 0.056, l, 6 + ((i + j) % 6), 0.82)
          block(cream, x, low - 0.103, 0.124, l + 0.32, 0.134, 0.283)
          panel(cream, x, low, high, 0.077, 0.084)
          if ((i + j) % 5 === 0) block(0xe1d6c7, x + l * 0.5 + 0.32, high - 0.42, 0.19, 0.624, 0.516, 0.394)
        }
      }
    }
    if (broad)
      for (const x of [-w * 0.23, w * 0.24]) {
        block(0x867d76, x, 8.75, 0.671, w * 0.412, 0.29, 1.51)
        block(0xadaba2, x, 9.14, 1.32, w * 0.412, 0.738, 0.167)
      }
    if (type === 'highrise') for (let i = 1; i <= 5; i++) strip(0xb59272, 4.18 + story * i * 2, 0.31, 0.516)
    return
  }
  frieze(detail)
  if (type === 'aoks') {
    const edge = 0x675d52
    for (let i = 0; i < count; i++) {
      const u = center(i),
        side = i === 0 || i === count - 1
      if (side) {
        mansard(u, bay + 1.1, height - 0.03, 4.34)
        block(edge, u, 5.51, 0.138, bay + 0.12, 10.78, 0.36)
      }
      const offset = side ? 0.353 : 0
      if (side) {
        // Recess the main panes into the shallow corner pavilions.
        panel(0x6a605a, u, 0.62, 10.9, 0.335, bay - 0.08, 1)
        for (const j of [0, 1]) {
          const h = j ? 6.12 : 1.52
          panel(cream, u, h, h + 3.26, 0.36, 1.92)
          panel(0x6a757d, u, h + 0.111, h + 3.15, 0.378, 1.7, 9)
          block(cream, u, h + 1.6, 0.409, 0.105, 3.22, 0.11)
          block(cream, u, h + 2.46, 0.41, 1.728, 0.088, 0.126)
        }
        for (const t of [1.36, 5.37, 9.66, 10.56]) block(edge, u, t, 0.32, bay + 0.22, 0.218, 0.48)
        pediment(u, 9.82, 2.56, basalt)
      } else {
        if (i === 3) door(0, 1.81, 3.83, wood)
        else sash(u, 1.42, 4.48, 1.69, 0x514a46, i, 6 + (i % 5), 0xf5ece2)
        arch(u, 6.24, 8.68, 1.03, 1.35, edge, 6 + (i % 5), 0.23)
      }
      if (i === 3) letters(15, u, 4.36, 0.205, 1.82, 0.445)
      if (i !== 0) pier(edge, u - bay / 2, 0.68, 10.86, 0.53)
      if (offset) balcony(u, 5.77, bay + 0.21, edge, 1.28, true)
    }
    strip(edge, 5.22, 0.32, 0.56)
    strip(edge, 1, 0.166, 0.46)
    mansard(0, 5.62, height, 3.67)
    pediment(0, height + 0.12, 5.62, edge)
    return
  }
  if (dark) {
    const bakery = type === 'bakery',
      carpet = type === 'carpet',
      corner = type === 'corner'
    const breakY = height * 0.486
    strip(0x352f2c, breakY, 0.237, 0.54)
    strip(detail, breakY + 0.22, 0.213, 0.385)
    strip(plinth, 0.67, 0.193, 0.451)
    const cornerAt = carpet ? -w / 2 : corner ? w / 2 : null
    for (let i = 0; i <= count; i++) {
      const x = -w / 2 + i * bay
      if (i === 0 || i === count || i % 3 === 0) pier(detail, x, 0.7, height - 0.677, 0.635)
    }
    for (let i = 0; i < count; i++) {
      const x = center(i)
      const firstDoor = bakery
        ? i === 3
        : type === 'vostan'
          ? i === 5
          : carpet
            ? i === 1
            : i === Math.floor(count / 2)
      if (firstDoor) {
        arch(x, 0.16, 3.06, 0.961, 1.05, detail, 9, 0.24)
        door(x, 1.775, 2.915, 0x462f22)
      } else if (!stores(x, 1)) {
        arch(x, 0.72, 3.06, 0.944, 0.876, detail, bakery ? 13 : carpet || corner ? 18 : 12 + (i % 3))
      }
      if (bakery || type === 'vostan' || type === 'salon')
        arch(x, breakY + 0.68, height - 2.33, 0.926, 1.015, detail, 6 + (i % 6), 0.244)
      else sash(x, breakY + 0.736, height - 1.49, 1.584, detail, i, 6 + (i % 6), 0xb09a83)
      if (!corner && i === Math.floor(count / 2))
        balcony(x, breakY + 0.345, Math.min(5.12, bay * 1.62), detail)
      if (i % 3 === 2) boxOfFlowers(x, breakY + 0.612, 1.63)
    }
    if (bakery) {
      canopy(-0.15, 3.71, 8.84, 0x221f1a, 1.52)
      letters(0, -0.15, 4.553, 0.347, 4.28, 0.85)
      for (const s of sides) canopy(6.97 * s, 3.65, 4.33, 0x29231e, 1.237)
    }
    if (type === 'vostan') {
      for (let i = 0; i < 13; i++)
        block(0x76625b, ((i - 6) * w) / 13, height + 0.14, 0.134, w / 27, 0.356, 0.472)
      for (const s of [-1, 1]) block(0x785b52, s * bay * 1.324, 6.767, 0.149, 0.285, 6.153, 0.27)
      letters(1, 5.6, 4.411, 0.273, 6.53, 0.593)
      letters(3, -6.62, 4.37, 0.297, 4.39, 0.577)
      for (const x of [-6.7, 5.87]) canopy(x, 3.28, 6.65, 0x452923, 0.94)
    }
    if (type === 'salon') letters(2, 0, 4.428, 0.27, 4.8, 0.556)
    if (carpet || corner) {
      // Faceted wooden oriel turning the Pushkin corner.
      const s = carpet ? -1 : 1
      const x = cornerAt - s * 1.49
      block(0x432e23, x, 6.952, 0.542, 3.01, 3.81, 1.214)
      for (let j = -1; j <= 1; j++) {
        panel(0xb3b6aa, x + j * 0.927, 5.89, 8.44, 1.173, 0.812, 8)
        block(0x815f45, x + j * 0.927, 8.065, 1.214, 0.841, 0.084, 0.074)
      }
      for (const h of [5.12, 5.44, 8.67, 8.98]) block(0x372720, x, h, 0.638, 3.29, 0.173, 1.381)
      block(wood, x - s * 1.46, 7.012, 0.643, 0.107, 3.58, 1.162)
      canopy(x - s * 1.93, 3.47, 6.57, 0x76382d, 1.15)
      letters(carpet ? 16 : 6, x - s * 1.97, 4.14, 0.337, 4.29, 0.46)
      if (carpet) {
        letters(4, 5.04, 4.318, 0.322, 3.22, 0.444)
        letters(5, -4.7, 4.316, 0.328, 3.822, 0.462)
        for (const u of [-w * 0.26, w * 0.29]) {
          panel(0x9b3e27, u, 0.69, 3.94, 0.275, 1.133, 4)
          block(wood, u, 4.01, 0.27, 1.31, 0.089, 0.14)
        }
      }
    }
    if (type === 'oldStone') balcony(-bay, breakY + 0.31, 2.77, detail)
    return
  }
  if (type === 'ochre') {
    for (const s of sides) {
      pier(honey, s * 2.25, 0.49, height - 0.69, 0.56, false)
      sash(s * bay, 2.46, height - 1.35, 1.16, 0xb9926c, s + 3, 9, honey)
    }
    door(0, 1.77, 2.84, honey)
    arch(0, 3.77, 5.43, 0.854, 0.941, honey, 6)
    pediment(0, height + 0.11, 5.31, honey)
    return
  }
  const gallery = type === 'dalan'
  const surround = gallery ? 0xc89670 : 0xb56040
  const main = gallery ? 5 : Math.floor(count / 2)
  const mid = gallery ? 3.91 : 4.11
  strip(surround, mid, 0.154, 0.391)
  for (let i = 0; i < count; i++) {
    const x = center(i)
    const focal = gallery ? i === 3 : i === main
    const wide = focal ? Math.min(2.04, bay * 0.66) : 1.27
    if (gallery) {
      arch(
        x,
        i === 5 ? 0.071 : 0.69,
        2.56,
        0.759,
        0.394,
        surround,
        i === 5 ? 8 : i < 4 ? 7 + (i % 4) : 18,
        0.122,
      )
      if (i === 5) door(x, 1.4, 2.55, 0x4e341f)
    } else if (
      (type === 'ochreHouse' && Math.abs(x - 10.3) < 2.1) ||
      (type === 'provence' && Math.abs(x) < 2)
    ) {
      // The canopy and entrance occupy these ground-floor bays.
    } else if (!stores(x, 1.01)) {
      sash(x, 1, 3.26, 1.42, surround, i, 7)
      if (i === main) pediment(x, 3.599, 2.327, surround)
      else if (i % 3 !== 1) canopy(x, 3.068, 1.929, 0x802832, 0.764)
      boxOfFlowers(x, 0.901, 1.34)
    }
    sash(x, focal ? mid + 0.486 : mid + 1.041, height - 1.193, wide, surround, i)
    if (focal) balcony(x, mid + 0.375, bay * 1.127, gallery ? iron : cream, 1.145, !gallery)
  }
  if (gallery) {
    letters(9, center(5), 3.301, 0.222, 3.93, 0.442)
    garland(-w / 2, w / 2, 3.81, 1.393)
    for (const s of sides) block(iron, s * (w / 2 - 0.08), 1.91, 1.39, 0.061, 3.81, 0.062)
  } else if (type === 'ochreHouse' || type === 'provence') {
    const x = type === 'provence' ? 0 : 10.3
    door(x, 1.394, 2.934, wood, 0.234)
    canopy(x, 3.031, 2.45, 0x982923)
    letters(7, x, 2.915, 1.209, 1.935, 0.218)
    if (type === 'ochreHouse') letters(8, -9.99, 3.71, 0.219, 4.74, 0.43)
  }
}
