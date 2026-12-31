// Republic Square, opened in 1981: twenty round arches on each side, every one cut in four
// steps out of a marble wall that leans into the hall, a row of tube chandeliers, a floor
// of dark red granite that mirrors them, and a whole wall of mirror at the southern end.
// Up the escalators lies the dark gate hall with its great lamp of hanging glass.
import * as T from 'three'
import { phone } from './engine.js'
import { escalatorSize, metroParts } from './metroParts.js'
import { painted } from './outingKit.js'
import { granite, halos, lookingGlass, marble, mix, overEdge, pane, plaster, polished, relight, roomShine, rows, sills, skin, soft, tube } from './metroPylonKit.js'
import { greaterArmenia } from './metroArmeniaMap.js'

const { PI, abs, hypot, max, min, round, sin, cos, asin, atan2, sqrt, exp } = Math
const bay = 5, count = 20, half = 50
// The wall: upright to the knee, then four skins that lean further and further into the
// hall. Where one ends, the edge of the next one shows: that is what makes the steps.
const foot = 3.72, knee = 0.7, lean = [0.066, 0.132, 0.198, 0.264], cornice = 4, crown = 5.4, spring = 0.8
const wide = [2, 2.12, 2.23, 2.34], tall = [2.8, 3.05, 3.3, 3.55]
const back = 5.75, bulbs = 3.55, tubeAt = [5.96, 3.12]
const wallAt = (y, s) => foot - s * max(0, y - knee)
const leg = 0.1
// The outline of step i, t from 0 at the left foot to 1 at the right one → [z, y].
function arch(i, t) {
  const side = (k) => [mix(2, wide[i], k * k), k * spring]
  if (t < leg) {
    const [z, y] = side(t / leg)
    return [-z, y]
  }
  if (t > 1 - leg) return side((1 - t) / leg)
  const a = ((t - leg) / (1 - 2 * leg)) * PI
  return [-wide[i] * cos(a), spring + (tall[i] - spring) * sin(a)]
}
// The half circle of the hall's vault over the cornice.
const rim = wallAt(cornice, lean[3]), arc = (rim * rim + (crown - cornice) ** 2) / (2 * (crown - cornice)), deep = crown - arc
const vaultAt = (t) => {
  const a = asin(rim / arc), q = mix(-a, a, t)
  return [arc * sin(q), deep + arc * cos(q)]
}

// ------------------------------------------------------------------ light
// Warm bulbs over the middle of every bay, cool tubes along both platforms.
const warm = [1, 0.9, 0.775], cool = [0.84, 0.95, 1]
const rule = (shift) => (x, y, z, nx, ny, nz, out) => {
  const X = abs(x), sx = x < 0 ? -nx : nx, zz = z - shift - bay * round((z - shift) / bay)
  let e = 0
  for (let k = -5; k <= 5; k++) {
    const zk = k * bay, dx = -X, dy = bulbs - y, dz = zk - zz, d2 = dx * dx + dy * dy + dz * dz, d = sqrt(d2), face = ((dx * sx + dy * ny + dz * nz * 1) / d + 0.1) / 1.1
    if (face <= 0) continue
    let one = face / (d2 + 0.7)
    // Through an arch only.
    if (X > foot + 0.02) {
      const t = (X - foot) / X, yc = mix(y, bulbs, t), zc = mix(zz, zk, t), q = (zc - bay * round(zc / bay)) / wide[0]
      one *= 1 - soft(0.9, 1.06, yc < spring ? abs(q) : hypot(q, (yc - spring) / (tall[0] - spring)))
    } else if (y > bulbs + 0.5) {
      // The bundle of tubes stands in the way of its own light: rays on the plaster.
      const far = hypot(x, z - shift - zk - bay * round((z - shift) / bay))
      one *= mix(0.22, 1, soft(0.15, 1.5, far)) * (1 - 0.3 * (1 - soft(0.9, 3.2, far)) * (0.5 + 0.5 * cos(9 * atan2(dz, dx))))
    }
    e += one
  }
  e *= 5.4
  // A step of the arch stands in the shade of the one above it.
  if (X < foot && y > knee && y < cornice - 0.1 && sx < -0.7) {
    const s = (foot - X) / (y - knee), i = lean.findIndex((q) => abs(q - s) < 0.004)
    if (i >= 0 && i < 3) {
      const h = y < spring ? abs(zz) / wide[i + 1] : hypot(zz / wide[i + 1], (y - spring) / (tall[i + 1] - spring))
      e *= mix(0.35, 1, soft(0, 0.075, 1 - h))
    }
  }
  const t = soft(foot - 0.1, back, X), up = 0.5 + 0.5 * ny
  let c = X > back - 0.02 ? 2.1 * tube(...tubeAt, X, y, sx, ny, 0.3) : 0
  // From everywhere: the bright vault above, the red floor below, white light from the side.
  const hall = (1 - t) * (0.13 + 0.17 * up), side = t * (0.25 + 0.2 * up)
  // Dark where the floor meets the stone.
  const nook = ny > 0.8 && y < 0.1 ? 1 - 0.45 * (abs(zz) > 1.75 ? soft(0.55, 0, foot - X) * (X < foot ? 1 : 0) : 0) : y < 0.5 && abs(ny) < 0.5 ? mix(0.62, 1, soft(0, 0.5, y)) : 1
  const below = 1 - up
  out[0] = (warm[0] * e + cool[0] * c + hall * mix(1, 0.92, below) + side * cool[0]) * nook
  out[1] = (warm[1] * e + cool[1] * c + hall * mix(0.9, 0.66, below) + side * cool[1]) * nook
  out[2] = (warm[2] * e + cool[2] * c + hall * mix(0.77, 0.5, below) + side * cool[2]) * nook
}

// ------------------------------------------------------------------ one bay, looking to the left wall of nobody: x > 0
// grade 2: for a computer, 1: for a phone, 0: far away and in the mirror of the floor.
const best = phone ? 1 : 2
function sideOfBay(k, m, parts, grade) {
  const S = 2.5, arcs = [12, 14, 30][grade], feet = grade ? [0, 0.3, 0.6, 0.82] : [0, 0.6]
  const us = [...feet.map((q) => q * leg), leg, ...Array.from({ length: arcs }, (_, i) => leg + ((1 - 2 * leg) * (i + 1)) / arcs), ...feet.map((q) => 1 - q * leg).reverse()]
  // How far along the outline, for the joints of the stones.
  const run = (i, t) => (t - 0.5) * (PI * 0.5 * (wide[i] + tall[i] - spring) + 2 * spring)
  for (let i = 0; i < 3; i++) {
    // The face of a step, its stones cut towards the middle of the arch.
    const at = (t, v) => {
      const a = arch(i, t), b = arch(i + 1, t), y = mix(a[1], b[1], v)
      return [wallAt(y, lean[i]), y, mix(a[0], b[0], v)]
    }
    k.add(m.marble, skin(at, 0, 0, { us, vs: grade < 2 ? [0, 1] : [0, 0.45, 0.8, 1], to: [-1, 0, 0], uv: (t, v) => [run(i, t) / S, (i * 2 + 0.04 + v * 0.8) / 8] }), 0, 0, 0)
  }
  for (let i = 0; i < 4; i++) {
    // What you see of its thickness, always in the shade.
    const inner = i ? lean[i - 1] : 0
    const at = (t, v) => {
      const [z, y] = arch(i, t)
      return [mix(wallAt(y, inner), wallAt(y, lean[i]), v), y, z]
    }
    k.add(m.marble, skin(at, 0, 0, { us: us.slice(1, -1), vs: [0, 1], to: [0, -1, 0], uv: (t, v) => [run(i, t) / S, (i * 2 + 0.1 + v * 0.3) / 8] }), 0, 0, 0, { colour: i ? 0xbca893 : 0xc9bdad })
  }
  // The wall round the arch, up to the cornice, with half a wedge at each side.
  const tip = 2.45, notch = 0.14, edge = [[0, 0, -bay / 2], [0.1, 0.9, -bay / 2], [0.27, tip, -bay / 2], [0.385, cornice, -bay / 2 + notch], [0.615, cornice, bay / 2 - notch], [0.73, tip, bay / 2], [0.9, 0.9, bay / 2], [1, 0, bay / 2]]
  const outer = (t) => {
    let i = 1
    while (i < edge.length - 1 && edge[i][0] < t) i++
    const [a, b] = [edge[i - 1], edge[i]], q = (t - a[0]) / (b[0] - a[0])
    return [mix(a[2], b[2], q), mix(a[1], b[1], q)]
  }
  const more = [...new Set([...us, 0.27, 0.385, 0.615, 0.73])].sort((a, b) => a - b)
  k.add(m.marble, skin((t, v) => {
    const a = arch(3, t), b = outer(t), y = mix(a[1], b[1], v)
    return [wallAt(y, lean[3]), y, mix(a[0], b[0], v)]
  }, 0, 0, { us: more, vs: grade < 2 ? [0, 1] : [0, 0.33, 0.66, 1], to: [-1, 0, 0], uv: () => [0, 0] }), 0, 0, 0, { size: S })
  // The wedge: a deep upright cut that gets wider to the top.
  const depth = wallAt(tip, lean[3])
  for (const s of [-1, 1]) {
    const z = (s * bay) / 2, q = z - s * notch, top = wallAt(cornice, lean[3])
    k.add(m.marble, pane([[depth, tip, z], [depth, tip, z], [depth, cornice, q], [depth, cornice, z]], { nu: 1, nv: grade ? 4 : 1, to: [-1, 0, 0] }), 0, 0, 0, { colour: 0xb39c83, size: S })
    k.add(m.marble, pane([[depth, tip, z], [depth, tip, z], [top, cornice, q], [depth, cornice, q]], { nu: 1, nv: grade ? 4 : 1, to: [0, 0, s] }), 0, 0, 0, { colour: 0x927d66, size: S })
    k.add(m.marble, pane([[top, cornice, q], [depth, cornice, q], [depth, cornice, z], [top, cornice, z]], { nu: 1, nv: 1, to: [0, -1, 0] }), 0, 0, 0, { colour: 0x4a3e32, size: S })
  }
  // Where two bays meet their stones end: an upright joint under every wedge.
  k.add(m.plaster, skin((u, v) => [wallAt(v * tip, lean[3]) - 0.004, v * tip, bay / 2 + (u - 0.5) * 0.009], 1, grade ? 5 : 1, { to: [-1, 0, 0] }), 0, 0, 0, { colour: 0x74655a })
  // The upper edge of the marble, a hand in front of the plaster.
  k.add(m.marble, pane([[rim, cornice, -bay / 2], [rim, cornice, bay / 2], [rim + 0.09, cornice, bay / 2], [rim + 0.09, cornice, -bay / 2]], { nu: grade ? 6 : 1, nv: 1, to: [0, 1, 0] }), 0, 0, 0, { size: S })

  // The way through: a marble lip, then plaster, white above, cream paint below, a dark foot.
  const lip = foot + 0.22, low = leg + ((1 - 2 * leg) * asin((1.42 - spring) / (tall[0] - spring))) / PI, base = 0.018
  const through = (x0, x1, from, to, stuff, colour, out = 0, nx = [1, 2, 4][grade]) => {
    const list = [from, ...us.filter((t) => t > from + 0.004 && t < to - 0.004), to]
    k.add(stuff, skin((t, v) => {
      const [z, y] = arch(0, t)
      return [mix(x0, x1, v), y, z + (abs(z) > 0.01 ? Math.sign(z) * out * min(1, abs(z)) : 0)]
    }, 0, 0, { us: list, vs: Array.from({ length: nx + 1 }, (_, i) => i / nx), to: from > 0.4 ? [0, 0, -1] : to < 0.6 ? [0, 0, 1] : [0, -1, 0], uv: (t, v) => [run(0, t) / S, mix(x0, x1, v) / S] }), 0, 0, 0, { colour })
  }
  through(foot, lip, 0, 1, m.marble, 0xffffff, 0, 1)
  through(back - 0.16, back, 0, 1, m.marble, 0xe8efe9, 0, 1)
  for (const [a, b] of [[0, base], [1 - base, 1]]) through(lip, back - 0.16, a, b, m.plaster, 0x2f2823, 0.0)
  for (const [a, b] of [[base, low], [1 - low, 1 - base]]) through(lip, back - 0.16, a, b, m.plaster, 0xcfc4a0, 0.02)
  through(lip, back - 0.16, low, 1 - low, m.plaster, 0xeeebe0, 0.02)

  // The side of the platform: smooth marble, a ledge with tubes.
  const ledge = 3.02
  // Its outline: up one side, along the ledge, down the other.
  const plain = (t) => [mix(-bay / 2, bay / 2, min(1, max(0, (t - 0.27) / 0.46))), ledge * min(1, t / 0.27, (1 - t) / 0.27)]
  k.add(m.marble, skin((t, v) => {
    const a = arch(0, t), b = plain(t)
    return [back, mix(a[1], b[1], v), mix(a[0], b[0], v)]
  }, 0, 0, { us: more, vs: [[0, 1], [0, 0.5, 1], [0, 0.25, 0.5, 0.75, 1]][grade], to: [1, 0, 0], uv: () => [0, 0] }), 0, 0, 0, { size: S, colour: 0xe2e6e2 })
  const { gloss, metal } = parts.materials
  k.box(m.marble, back + 0.08, ledge + 0.03, 0, 0.3, 0.06, bay, { colour: 0xb4bbb4, size: S })
  for (let i = 0; i < 4; i++) {
    const z = (i - 1.5) * 1.25
    if (grade) k.box(metal, tubeAt[0] - 0.05, tubeAt[1] - 0.005, z, 0.09, 0.05, 1.18, { colour: 0xd9dad6, cut: 3 })
    k.rod(gloss, tubeAt[0] + 0.02, tubeAt[1] + 0.03, z - 0.57, tubeAt[0] + 0.02, tubeAt[1] + 0.03, z + 0.57, 0.024, { colour: 0xf2f8ff, glow: 2.6, sides: [3, 5, 7][grade], caps: grade > 0 })
  }
  // The white vault over the track.
  const w = m.track + 1.95, x0 = back, y0 = ledge + 0.06, y1 = 2.86, cx = (x0 + w) / 2, rise = 1.8, R = ((w - x0) ** 2 / 4 + rise * rise) / (2 * rise), a = asin(min(1, (w - x0) / 2 / R))
  k.add(m.plaster, skin((u, v) => {
    const q = mix(-a, a, u)
    return [cx + R * sin(q), mix(y0, y1, u) - R * cos(a) + R * cos(q), (v - 0.5) * bay]
  }, phone ? 8 : 16, [1, 2, 4][grade], { to: [0, -1, 0], uv: (u, v) => [u * 2, v * 2] }), 0, 0, 0, { colour: 0xe9ecec })
  // The wall across the track: grey-green marble over a dark foot.
  const G = 2.4
  k.add(m.green, pane([[w, 0.32, -bay / 2], [w, 0.32, bay / 2], [w, y1, bay / 2], [w, y1, -bay / 2]], { cut: grade ? 0.8 : 2, to: [-1, 0, 0], uv: [[0, 0.32 / G], [bay / G, 0.32 / G], [bay / G, y1 / G], [0, y1 / G]] }))
  if (grade) k.add(m.green, pane([[w, y1, -bay / 2], [w, y1, bay / 2], [w + 0.1, y1, bay / 2], [w + 0.1, y1, -bay / 2]], { nu: 3, nv: 1, to: [0, 1, 0] }), 0, 0, 0, { size: G })
  k.add(m.plaster, pane([[w + 0.03, -1.7, -bay / 2], [w + 0.03, -1.7, bay / 2], [w + 0.03, 0.32, bay / 2], [w + 0.03, 0.32, -bay / 2]], { nu: grade ? 3 : 1, nv: grade ? 3 : 1, to: [-1, 0, 0] }), 0, 0, 0, { colour: 0x3b3835 })
}
// The floor of half a bay, from the middle of the hall to the edge.
function floorOfBay(k, m, edge) {
  const M = 4.8, lay = (stuff, x0, x1, z0, z1, colour, cut = 0.62) => k.add(stuff, pane([[x0, 0, z1], [x1, 0, z1], [x1, 0, z0], [x0, 0, z0]], { cut, to: [0, 1, 0], uv: [[z1 / M, x0 / M], [z1 / M, x1 / M], [z0 / M, x1 / M], [z0 / M, x0 / M]] }), 0, 0, 0, { colour })
  lay(m.red, 0, foot, -bay / 2, bay / 2)
  lay(m.red, foot, back, -2.02, 2.02)
  lay(m.grey, back, edge - 0.62, -bay / 2, bay / 2)
  // The yellow line that has run along every platform of the metro since about 2023.
  lay(m.grey, edge - 0.62, edge - 0.51, -bay / 2, bay / 2, new T.Color(6.6, 5.3, 0.3))
  lay(m.grey, edge - 0.51, edge, -bay / 2, bay / 2)
}
// Bronze tubes of different lengths, bare bulbs at their ends.
function chandelier(k, { gloss, metal }, spots, grade) {
  const list = [[0, 0, 0]]
  for (let i = 0; i < 5; i++) list.push([0.1 * cos(i * 1.257), 0.1 * sin(i * 1.257), 0.12])
  for (let i = 0; i < 9; i++) list.push([0.195 * cos(i * 0.698 + 0.3), 0.195 * sin(i * 0.698 + 0.3), 0.3])
  k.rod(metal, 0, 5.02, 0, 0, crown + 0.02, 0, 0.012, { colour: 0x3a332c, sides: grade ? 5 : 3, caps: grade > 0 })
  k.rod(metal, 0, crown - 0.05, 0, 0, crown + 0.01, 0, 0.09, { colour: 0x4b443c, sides: grade ? 10 : 5 })
  list.forEach(([x, z, high], i) => {
    const y = bulbs + 0.22 + high + 0.1 * k.roll(), top = 5.0 - 0.16 * k.roll() + (i ? 0 : 0.1)
    k.rod(metal, x, y, z, x, top, z, 0.041, { colour: [0x6f5a43, 0x5b4a3a, 0x7a644a][i % 3], sides: [4, 6, 8][grade], caps: grade > 0 })
    if (grade) k.rod(gloss, x, y - 0.07, z, x, y + 0.01, z, 0.017, { colour: 0xd9d2c0, sides: 5 })
    k.add(gloss, new T.IcosahedronGeometry(0.036, grade < 2 ? 0 : 1), x, y - 0.1, z, { colour: 0xffe6bf, glow: 44 })
    if (i % 3 === 0) spots.push([x, y - 0.1, z, 0.15])
  })
  spots.push([0, bulbs + 0.34, 0, 0.62])
}

// ------------------------------------------------------------------ the station
export default async function build({ heap, paint, plan, group, crowd, stage, phone, stop, track, step }) {
  const parts = metroParts({ paint, plan, group, stop }), edge = track - 1.45, outer = track + 1.95
  const hall = new T.Group(), below = new T.Group(), gate = new T.Group(), way = new T.Group()
  for (const g of [hall, below, way, gate]) group.add(g)

  // ---------------------------------------------------------------- stone
  const m = { track }
  const paper = plaster()
  m.marble = paint.lit({ roughness: 0.24, mirror: 1, map: marble({ rows: 8, across: 4, bond: 0.5, base: [198, 194, 187], spread: 10, cloud: [172, 166, 156], veins: [128, 116, 102], vein: 0.32, stain: [166, 116, 76], stains: 0.3, bright: 0.34, seed: 11, joint: 'rgba(104,88,72,.55)', drips: 0.1 }) })
  await step(0.12)
  m.green = paint.lit({ roughness: 0.3, mirror: 0.8, map: marble({ rows: 6, across: 4, bond: 0.5, base: [158, 166, 159], spread: 8, cloud: [134, 146, 138], veins: [104, 114, 107], vein: 0.24, stain: [128, 122, 98], stains: 0.2, seed: 23, joint: 'rgba(60,70,62,.7)' }) })
  m.plaster = paint.lit({ roughness: 0.72, mirror: 0.45, map: paper })
  await step(0.2)
  const red = granite({ seed: 6, tones: [[82, 40, 31], [88, 44, 33], [76, 37, 30], [92, 50, 38], [80, 43, 36]], lengths: [0.4, 0.4, 0.62, 0.85], lane: 0.6, grain: 1.1, wear: 0.1, dust: [150, 116, 100], spread: 0.2 })
  await step(0.28)
  const grey = granite({ seed: 9, tones: [[92, 83, 78], [86, 78, 74], [98, 87, 80], [88, 76, 70]], lengths: [0.6, 0.6, 0.9], lane: 0.6, wear: 0.16, spread: 0.16 })
  const shiny = []
  const gloss = polished({ power: 1, blur: 1, dark: 0.085, floors: () => shiny })
  m.red = gloss.finish(paint.lit({ map: red.map, roughness: 0.34, mirror: 0.15 }), { tilt: red.tilt, amount: 0.011, strong: 0.62, tint: [1, 0.86, 0.76] })
  m.grey = gloss.finish(paint.lit({ map: grey.map, roughness: 0.4, mirror: 0.15 }), { tilt: grey.tilt, amount: 0.014, strong: 0.55 })
  const floors = new Set([m.red, m.grey])
  await step(0.36)

  // ---------------------------------------------------------------- the hall, one bay of it
  const middle = Array.from({ length: count }, (_, i) => -half + bay / 2 + i * bay), sides = middle.flatMap((z) => [{ x: 0, z, turn: 0 }, { x: 0, z, turn: PI }])
  const spots = []
  // The same bay finely worked and simply worked; see rows() in the kit.
  const bayOf = (seed, build) => (grade) => {
    const k = heap({ seed })
    build(k, grade)
    return relight(k.done(null, { ambient: 0 }), rule(0))
  }
  const sideAt = bayOf(5, (k, grade) => sideOfBay(k, m, parts, grade)), vaultOf = bayOf(7, (k, grade) => {
    // As many corners across for each grade, or a gap would open between two of them.
    k.add(m.plaster, skin((u, v) => [...vaultAt(u), (v - 0.5) * bay], phone ? 12 : 26, [phone ? 3 : 5, 4, 10][grade], { to: [0, -1, 0], uv: (u, v) => [u * 2, v * 2] }), 0, 0, 0, { colour: 0xc9c1b7 })
    chandelier(k, parts.materials, grade ? spots : [], grade)
  })
  const side = sideAt(best)
  await step(0.42)
  const plainSide = sideAt(0)
  await step(0.45)
  const tone = new T.Color(), stoneTone = (i) => {
    const a = sin(i * 12.9898) * 43758.5453, q = a - Math.floor(a)
    return tone.setRGB(0.95 + 0.08 * q, 0.95 + 0.07 * q, 0.95 + 0.05 * q)
  }
  const slab = (i, n) => {
    const a = sin(i * 78.233) * 9631.77, q = a - Math.floor(a)
    return Math.floor(q * n) / n
  }
  const stones = { tints: (i, q) => (q === m.marble || q === m.green ? stoneTone(i) : tone.set(0xffffff)), slips: (i) => [slab(i, 4), slab(i + 7, 4)], name: 'arches' }
  const slabs = { slips: (i) => [((sides[i].turn ? -1 : 1) * sides[i].z) / 4.8, 0], name: 'floor' }
  const floorBay = bayOf(6, (k) => floorOfBay(k, m, edge))(best), domes = middle.map((z) => ({ z })), overhead = vaultOf(best)
  await step(0.48)
  const plainVault = vaultOf(0)
  // The hall itself and, over there, the hall in the mirror.
  const hallIn = (place) => [rows(place, side, plainSide, sides, stones), rows(place, overhead, plainVault, domes, { name: 'vault', middle: 0 }), rows(place, floorBay, null, sides, slabs)]
  const here = hallIn(hall)
  for (const o of here[2].meshes) shiny.push(gloss.watch(o))
  hall.add(halos(middle.flatMap((z) => spots.map(([x, y, c, s]) => [x, y, z + c, s])), { colour: 0xffddb4, power: 1 }))
  hall.children.at(-1).layers.enable(3)
  await step(0.52)

  // ---------------------------------------------------------------- what stands there once
  const k = heap({ seed: 8 }), signs = heap(), names = { h: 0.29, colour: 0xc9a25a, deep: 0.05 }
  for (const s of [-1, 1]) {
    // Both names stand on each wall, one after the other as you walk.
    const yaw = -s * PI / 2
    await step(s < 0 ? 0.52 : 0.57)
    parts.letters(signs, { text: 'ՀԱՆՐԱՊԵՏՈՒԹՅԱՆ ՀՐԱՊԱՐԱԿ', x: s * (outer - 0.012), y: 2.4, z: 10, yaw, w: 13, ...names })
    parts.letters(signs, { text: 'ПЛОЩАДЬ РЕСПУБЛИКИ', x: s * (outer - 0.012), y: 2.4, z: -12, yaw, w: 10.5, ...names })
    await step(s < 0 ? 0.54 : 0.58)
    for (const [i, z] of [-38, -34.6, -24, -20.6, -5, -1.4, 2.2, 5.8, 20, 23.6, 34, 37.6].entries()) if (!phone || i % 2) parts.poster(k, { x: s * (outer - 0.02), y: 1.32, z: z * s, yaw, w: 3.1, h: 1.75, kind: i + (s > 0 ? 0 : 3), frame: 0x8e8f8c })
    await step(s < 0 ? 0.55 : 0.59)
    parts.strip(k, { x: s * (outer - 0.02), y: 1.9, z: -s * 14, yaw, dir: s > 0 ? 1 : -1, w: 4.6 })
    // The far ends of the platforms: the round mouth of the tunnel, and a door for the staff.
    for (const e of [-1, 1]) {
      parts.tunnelMouth(k, { x: s * track, z: e * (half - 0.03), yaw: e > 0 ? 0 : PI, w: 7.2, top: 5.2, material: m.plaster, wall: 0xcfd2cf, ring: 0x8f928e, deep: 0.6 })
      k.box(m.plaster, s * (back + edge) / 2, 1.12, e * (half - 0.16), edge - back + 0.1, 2.24, 0.24, { colour: 0xd8d9d4 })
      parts.cabinet(k, { x: s * (back + 0.75), y: 1.02, z: e * (half - 0.28), yaw: e > 0 ? 0 : PI, w: 0.86, h: 1.96 })
      parts.plate(k, { x: s * (back + 0.75), y: 1.55, z: e * (half - 0.4), yaw: e > 0 ? 0 : PI, kind: 'noEntry' })
      parts.clock(k, { x: s * (edge + 0.3), y: 3.62, z: e * (half - 0.35), yaw: e > 0 ? 0 : PI, dir: s > 0 ? 1 : -1, h: 0.2, colour: 0xff4a34 })
      plan.wall(s * (back + edge) / 2, e * (half - 0.1), edge - back + 0.2, 0.4)
    }
    // Under the edge.
    k.box(m.plaster, s * (edge - 0.1), -0.115, 0, 0.2, 0.19, 2 * half, { colour: 0x8b8580, cut: 1.25 })
    k.box(m.plaster, s * (edge - 0.42), -0.8, 0, 0.1, 1.3, 2 * half, { colour: 0x37332f, cut: 1.7 })
  }
  await step(0.6)
  // Glowing boards hang in some arches, stone benches stand along the feet of the pylons.
  for (const s of [-1, 1]) for (const i of phone ? [4, 14] : [2, 7, 12, 17]) parts.hanging(k, { x: s * 4.85, y: 2.36, z: middle[i], yaw: -s * PI / 2, w: 1.7, h: 0.5, hang: 0.2, key: 'to' + s, lines: s > 0
    ? [['ԴԵՊԻ ԿԱՅԱՐԱՆՆԵՐ', 0.13, '#1d1d1d', 700], ['ԶՈՐԱՎԱՐ ԱՆԴՐԱՆԻԿ · ՍԱՍՈՒՆՑԻ ԴԱՎԻԹ', 0.13, '#1d1d1d', 600], ['ԳՈՐԾԱՐԱՆԱՅԻՆ · ՇԵՆԳԱՎԻԹ', 0.13, '#1d1d1d', 600], ['ԳԱՐԵԳԻՆ ՆԺԴԵՀԻ ՀՐԱՊԱՐԱԿ', 0.13, '#b32a26', 600]]
    : [['ԴԵՊԻ ԿԱՅԱՐԱՆՆԵՐ', 0.14, '#1d1d1d', 700], ['ԵՐԻՏԱՍԱՐԴԱԿԱՆ', 0.14, '#1d1d1d', 600], ['ՄԱՐՇԱԼ ԲԱՂՐԱՄՅԱՆ', 0.14, '#1d1d1d', 600], ['ԲԱՐԵԿԱՄՈՒԹՅՈՒՆ', 0.14, '#b32a26', 600]] })
  const seats = []
  for (const [s, i] of [[-1, 3], [1, 6], [-1, 10], [1, 13], [-1, 16]]) {
    const z = middle[i] + bay / 2
    seats.push(...parts.bench(k, { x: s * 3.32, z, yaw: -s * PI / 2, kind: 'stone', w: 1.5, colour: 0xcdb994 }).seats)
  }
  for (const [s, i] of [[-1, 6], [1, 12]]) parts.bin(k, { x: s * 6.05, z: middle[i] + bay / 2 })

  await step(0.63)
  // The mirror: a dark rail before it, and the seams of its panes.
  for (const x of [-2.6, -0.87, 0.87, 2.6]) k.rod(parts.materials.metal, x, 0, -half + 0.32, x, 0.34, -half + 0.32, 0.025, { colour: 0x4a4038 })
  k.box(parts.materials.metal, 0, 0.36, -half + 0.32, 6.9, 0.05, 0.07, { colour: 0x4a4038, cut: 1.5 })
  plan.wall(0, -half - 0.1, 8, 0.9)

  // The wall towards the escalators with the map over the way.
  const gapX = 2.62, gapY = 2.46
  for (const s of [-1, 1]) {
    k.add(m.plaster, pane([[s * gapX, 0, half], [s * foot, 0, half], [s * wallAt(gapY + 0.14, lean[3]), gapY + 0.14, half], [s * gapX, gapY + 0.14, half]], { cut: 0.6, to: [0, 0, -1] }), 0, 0, 0, { colour: 0xeeece4 })
    k.box(m.marble, s * (gapX + 0.52), 0.08, half - 0.015, 1.1, 0.16, 0.03, { colour: 0xd9cdb6, size: 2.5 })
    k.box(m.plaster, s * (gapX + 0.05), gapY / 2, half + 0.7, 0.1, gapY, 1.4, { colour: 0xeeece4, cut: 0.6 })
    // Folding gates, open.
    for (let i = 0; i < 13; i++) k.box(parts.materials.metal, s * (gapX - 0.05 - (i % 2) * 0.035), 1.18, half + 0.24 + i * 0.075, 0.05, 2.3, 0.035, { colour: 0x55575a, cut: 3 })
    plan.wall(s * 3.2, half + 0.7, 1.16, 1.4)
  }
  k.box(m.plaster, 0, gapY + 0.1, half + 0.72, 2 * gapX, 0.2, 1.4, { colour: 0xe9e8e2, cut: 0.6 })
  k.box(parts.materials.gloss, 0, gapY - 0.03, half + 0.7, 1.2, 0.05, 0.14, { colour: 0xf4f8ff, glow: 2.2 })
  plan.wall(0, half + 0.7, 6, 1.4, { y: gapY, h: 3 })
  // Red machine, the list of stations on its stand, an ornament in the last wedge.
  parts.vending(k, { x: 2.86, z: half - 0.8, yaw: PI / 2 + 0.0, kind: 'red' })
  k.into(-3.05, 0, half - 1.5, { ry: PI / 2 + 0.5 })
  for (const s of [-1, 1]) k.rod(parts.materials.metal, s * 0.36, 0, 0, s * 0.36, 1.86, 0.18, 0.014, { colour: 0x2b3466 })
  k.box(parts.materials.gloss, 0, 0.02, 0.05, 0.8, 0.03, 0.5, { colour: 0x2b3466 })
  k.out()
  parts.board(k, { x: -3.05 + 0.1, y: 1.36, z: half - 1.56, yaw: PI / 2 - 0.5, w: 0.78, h: 1.0, key: 'stand', draw: standPicture })
  plan.wall(-3.1, half - 1.5, 0.5, 0.8, { h: 1.8, clear: true })
  await step(0.65)
  const once = relight(k.done(hall, { ambient: 0 }), rule(bay / 2))
  for (const o of once.children) o.layers.enable(3)
  await step(0.67)
  // The names on the walls are too small to be seen in the floor.
  relight(signs.done(hall, { ambient: 0 }), rule(bay / 2))
  await step(0.68)

  const map = painted(1024, 460, greaterArmenia, { repeat: false }), sheet = paint.lit({ map, roughness: 0.5, mirror: 0.4 })
  const lunette = heap()
  {
    const low = gapY + 0.09, w = 2 * wallAt(low, lean[3]) + 0.06, high = crown + 0.02, pts = []
    for (const [x, y] of [[w / 2, low], [rim + 0.03, cornice]]) pts.push([x, y])
    for (let i = 1; i < 24; i++) {
      const [x, y] = vaultAt(1 - i / 24)
      pts.push([x * 1.01, y + 0.02])
    }
    pts.push([-rim - 0.03, cornice], [-w / 2, low])
    const g = new T.ShapeGeometry(new T.Shape(pts.map(([x, y]) => new T.Vector2(-x, y)))), { uv, position } = g.attributes
    for (let i = 0; i < uv.count; i++) uv.setXY(i, position.getX(i) / 6.6 + 0.5, (position.getY(i) - low) / (high - low))
    lunette.add(sheet, g, 0, 0, half - 0.05, { ry: PI })
    lunette.add(m.plaster, g, 0, 0, half - 0.012, { ry: PI, colour: 0x4a4038 })
  }
  const map3 = relight(lunette.done(hall, { ambient: 0 }), rule(bay / 2))
  for (const o of map3.children) o.layers.enable(3)

  const beds = [-1, 1].map((s) => {
    const t = heap({ seed: 3 }), bed = new T.Group()
    parts.track(t, { x: s * track, z0: -half, z1: half })
    relight(t.done(bed, { ambient: 0 }), rule(bay / 2))
    below.add(bed)
    return bed
  })
  await step(0.74)

  // Beyond the glass the hall goes on, darker and a little brown.
  const twin = new T.Group(), there = hallIn(twin), copies = []
  twin.scale.z = -1
  twin.position.z = -2 * half
  hall.add(twin)
  shiny.push(...there[2].meshes)
  if (!phone) for (const o of [...once.children, ...map3.children]) {
    const q = new T.Mesh(o.geometry, o.material)
    copies.push(q)
    twin.add(q)
  }
  const pane3 = new T.Mesh(new T.PlaneGeometry(8, 5.7), new T.MeshBasicMaterial({ map: glassPicture(), transparent: true, depthWrite: false }))
  pane3.position.set(0, 2.8, -half + 0.05)
  pane3.renderOrder = 6
  pane3.layers.enable(3)
  hall.add(pane3)
  const glass = phone ? null : lookingGlass(hall, -half)

  // ---------------------------------------------------------------- up to the gate hall
  const y1 = 15, startZ = half + 11, f = heap({ seed: 12 }), R = 3.5, axis = 1
  const lanes = ['down', 'still', 'up'], funnel = 4.8, { run } = escalatorSize({ rise: y1, lanes })
  const stairs = parts.escalator(f, { x: 0, z: startZ, y: 0, yaw: PI, rise: y1, lanes, panel: 0x5e2118, deck: 0xa8472c, lamps: 'candles', lampEvery: 5, lampPower: 0.7, vault: { r: R, axis, colour: 0xefe3d6, material: m.plaster, band: 0x7c2a1e, to: run - funnel }, posters: phone ? 0 : 6 })
  sills(f, m.plaster, stairs, { x: 0, y: 0, z: startZ, yaw: PI }, { reach: R, colour: 0x8c7f74, panel: 0x5e2118, mouth: { from: run - funnel, to: run - 1.6, r: 4 } })
  const topZ = startZ + stairs.run, z0 = half + 1.4
  // The low hall at the foot: a dado of yellowish marble, a white vault.
  const a0 = asin((2.04 - axis) / (R + 0.03)), roof = Array.from({ length: 21 }, (_, i) => {
    const a = mix(a0, PI - a0, i / 20)
    return [(R + 0.03) * cos(a), axis + (R + 0.03) * sin(a)]
  })
  f.pull(m.plaster, roof, z0, startZ + 0.6, { smooth: true, inward: true, size: 3, colour: 0xf1f0ea, cut: 1.2 })
  for (const s of [-1, 1]) {
    f.box(m.marble, s * (R + 0.02), 1.04, (z0 + startZ) / 2, 0.14, 2.08, startZ - z0, { size: 2.5, colour: 0xf2ead6, cut: 0.8 })
    f.box(m.plaster, s * (R - 0.045), 0.07, (z0 + startZ) / 2, 0.03, 0.14, startZ - z0, { colour: 0x5a5048 })
    plan.wall(s * (R + 0.1), (z0 + startZ) / 2, 0.3, startZ - z0 + 0.4)
    f.lamp(s * 1.5, 3.9, (z0 + startZ) / 2, { long: 7, ry: PI / 2, power: 1.15, colour: 0xf3f6ff })
    for (let i = 0; i < 5; i++) f.rod(parts.materials.gloss, s * 1.5, axis + sqrt(R * R - 2.25) - 0.05, z0 + 1 + i * 1.6, s * 1.5, axis + sqrt(R * R - 2.25) - 0.05, z0 + 2.4 + i * 1.6, 0.025, { colour: 0xf4f8ff, glow: 2.2 })
  }
  f.add(m.plaster, pane([[-R, 0, z0], [R, 0, z0], [R, 4.6, z0], [-R, 4.6, z0]], { cut: 0.7, to: [0, 0, 1] }).translate(0, gapY, 0), 0, 0, 0, { colour: 0xf0efe9 })
  for (const s of [-1, 1]) f.add(m.plaster, pane([[s * gapX, 0, z0], [s * R, 0, z0], [s * R, gapY, z0], [s * gapX, gapY, z0]], { cut: 0.7, to: [0, 0, 1] }), 0, 0, 0, { colour: 0xf0efe9 })
  parts.booth(f, { x: 1.02, z: startZ - 2.7, yaw: 0, kind: 'slats' })
  parts.barrier(f, { from: [-1.02, startZ - 0.3], to: [-1.02, startZ - 1.9] })
  parts.barrier(f, { from: [1.02, startZ - 0.3], to: [1.02, startZ - 1.6] })
  parts.cabinet(f, { x: -R + 0.1, y: 1.4, z: startZ - 4, yaw: PI / 2, w: 0.5, h: 0.8 })
  parts.plate(f, { x: 0, y: 2.62, z: startZ - 0.4, yaw: 0, kind: 'exit', glow: 1 })
  await step(0.8)
  // Its floor is laid with the grey stone of the platforms.
  floorPiece(f, m.grey, -R + 0.05, R - 0.05, half, startZ, 0, 4.8)
  const lower = f.done(way, { ambient: 0x7a746b })
  for (const o of lower.children) {
    if (floors.has(o.material)) shiny.push(gloss.watch(o))
    else o.layers.enable(3)
  }
  plan.floor(0, (half + startZ) / 2, 2 * R, startZ - half + 0.06)
  await step(0.86)

  const top = await gateHall({ step, heap, parts, paint, plan, gate, m, gloss, shiny, y: y1, z: topZ, dip: stairs.height(run - funnel) - y1, phone })
  await step(0.94)

  // ---------------------------------------------------------------- floors and walls
  plan.floor(0, 0, 2 * edge, 2 * half + 0.1)
  for (const s of [-1, 1]) for (let i = 0; i <= count; i++) {
    const z = -half + i * bay, x = s * (foot + back) / 2
    plan.wall(x, z, back - foot + 0.12, 1.04, { h: 4.4 })
    // Over the shoulders of the arch only a camera would fit.
    if (i < count) {
      plan.wall(x, z + bay / 2, back - foot, bay, { y: 2.72, h: 2.4 })
      for (const e of [-1, 1]) plan.wall(x, z + bay / 2 + e * 1.76, back - foot, 0.5, { y: 1.74, h: 1.2 })
    }
  }
  // The leaning wall over your head, the vaults, the walls across the tracks.
  for (const s of [-1, 1]) {
    plan.wall(s * 3.6, 0, 1.1, 2 * half, { y: 2.9, h: 2 })
    plan.wall(s * (outer + 0.2), 0, 0.5, 2 * half)
    plan.wall(s * 9, 0, 5, 2 * half, { y: 4.1, h: 2 })
  }
  plan.wall(0, 0, 9, 2 * half, { y: 5.0, h: 1 })

  // ---------------------------------------------------------------- how stone and metal shine
  const env = roomShine(stage.renderer, [m.marble, m.green, m.plaster, m.red, m.grey, sheet, ...Object.values(parts.materials)], (x, y, z) => {
    // The row of chandeliers over your head, the white tubes far to both sides.
    const flat = hypot(x, y) || 1e-3, row = exp(-((x / flat) ** 2) * 26) * soft(0.1, 0.45, y) * (0.6 + 0.4 * cos(atan2(z, y) * 9)), sky = 0.3 + 0.35 * max(0, y), down = max(0, -y)
    return [row * 8 + sky * (1 - down) + 0.1 * down, row * 6.6 + sky * 0.86 * (1 - down) + 0.05 * down, row * 4.6 + sky * 0.68 * (1 - down) + 0.035 * down]
  })

  // ---------------------------------------------------------------- people
  const folk = [
    { x: -6.6, z: -6, yaw: -PI / 2, pose: 'phone', style: 3, face: 2, shirt: 0x39424e },
    { x: 6.55, z: 4.5, yaw: PI / 2, pose: 'stand', style: 2, face: 5, shirt: 0x6d5b4c },
    { ...seats[2], style: 1, face: 7, shirt: 0x5d4a52, name: 'the woman on the bench', lines: [['Հայելու մեջ դահլիճը երկու անգամ երկար է։ Փոքր ժամանակ վազում էի դեպի այն։', 'In the mirror the hall is twice as long. As a child I used to run towards it.'], ['Շարժասանդուղքի վրա կանգնեք աջ կողմում, ձախը շտապողների համար է։', 'Stand on the right of the escalator, the left is for those in a hurry.']] },
    { x: 1.3, z: -19, yaw: PI, pose: 'stand', style: 4, face: 3, shirt: 0x7a7468, path: [[1.4, -44], [1.5, 44]], speed: 1.2 },
    { x: -1.5, z: 24, yaw: 0, style: 6, face: 9, shirt: 0x2f3c46, path: [[-1.6, 46], [-1.4, -38]], speed: 1.3 },
    { x: -2.1, z: -31.2, yaw: 0.9, pose: 'chat', style: 5, face: 11, shirt: 0x53604f }, { x: -1.3, z: -31.8, yaw: -2.2, pose: 'chat', style: 9, face: 12, shirt: 0x8a5a55 },
    { ...seats[5], style: 5, face: 1, shirt: 0x474d57 },
    { x: 6.7, z: -22, yaw: PI / 2, pose: 'phone', style: 6, face: 14, shirt: 0x8a8577 },
    { x: -5.4, y: y1, z: topZ + 11.6, yaw: 1.9, pose: 'phone', style: 4, face: 6, shirt: 0x3f4a3c },
  ].filter((_, i) => !phone || [0, 1, 2, 3, 9].includes(i))
  const guard = { ...top.seat, style: 1, face: 4, shirt: 0x2b3f6b, name: 'the attendant', keeps: true, lines: [['Բարև ձեզ։ Քարտը կամ հեռախոսը մոտեցրեք դարպասին։', 'Hello. Hold your card or your phone to the gate.'], ['Մետրոն աշխատում է մինչև երեկոյան տասնմեկը։', 'The metro is open until eleven in the evening.']] }
  for (const q of [...folk, guard]) crowd.add(q)
  const near = []

  const seen = { hall: true, gate: true }
  return {
    mirror: gloss.target,
    entry: { x: 0, z: top.doors - 2.4, y: y1, yaw: 0 },
    platform: { x: 0, z: 12, y: 0, yaw: 0 },
    exits: [{ x: 0, z: top.doors - 0.5, y: y1, r: 2.6, text: 'Go up to Republic Square' }],
    lens(p) {
      const z = abs(p.z), x = abs(p.x)
      if (p.y > 0.6 && p.y < y1 - 0.6) return { back: 2.1, up: 1.68, side: 0.2, fov: 62 }
      if (z < half && x > foot - 0.4 && x < back + 0.2) return { back: 1.7, up: 1.6, side: 0.12, fov: 64 }
      if (z < half && x > back) return { back: 2.4, up: 1.66, side: 0.3, fov: 62 }
      return { back: 3, up: 1.66, side: 0.46, fov: 60 }
    },
    where(p) {
      return [stop.hy, stop.name, p.y > y1 - 1 ? 'GATE HALL' : p.y > 0.6 || p.z > half ? 'ESCALATORS' : 'YEREVAN METRO']
    },
    offers: () => [],
    update(dt, time, you, tables) {
      parts.update(dt, time, you, tables)
      // Only what can be seen from here is drawn.
      const up = you.y > 11.5 || you.z > topZ - 6, low = you.y < 13.2 && you.z < topZ - 1.5
      seen.gate = up || you.z > half + 2.5
      seen.hall = low
      hall.visible = below.visible = seen.hall
      gate.visible = seen.gate
      way.visible = you.z > -6 || !low
      twin.visible = pane3.visible = you.z < 40
      if (low) {
        for (const q of here) q.look(stage.camera)
        beds.forEach((bed, i) => { bed.visible = overEdge(here[0].eye, 2 * i - 1, edge) })
        // From far away the mirror is a small dark picture: no floor under it, no small things.
        const deep = you.z < -22
        if (twin.visible) for (const q of there) q.look(stage.camera, 9, you.z < -22)
        for (const o of copies) o.visible = deep
      }
      for (const q of crowd.people) q.hidden = q.body.pos.y > y1 - 1 ? !gate.visible : !low
      gloss.ready(up ? y1 : 0)
      if (glass) {
        near.length = 0
        if (you.y < 1 && you.z < -half + 24) {
          near.push(stage.player.group)
          for (const q of crowd.people) if (q.shown && q.body.pos.y < 1 && q.body.pos.z < -half + 22) near.push(q.body.group)
        }
        glass.show(near)
      }
      if (!phone) for (const q of crowd.people) {
        // Only who stands close to you is mirrored in the floor.
        const close = hypot(q.body.pos.x - you.x, q.body.pos.z - you.z) < 9
        if (q.floored === close) continue
        q.floored = close
        q.body.group.traverse((o) => (close ? o.layers.enable(3) : o.layers.disable(3)))
      }
    },
    dispose() {
      env.dispose()
      gloss.dispose()
      glass?.dispose()
      red.tilt.dispose()
      grey.tilt.dispose()
      top.dispose()
      paper.dispose()
      for (const q of [...here, ...there]) q.dispose()
    },
    // For tests in the browser.
    test: { here, there, hall, below, way, gate, twin, gloss, shiny, parts },
  }
}

// A floor of polished slabs, x0…x1 and z0…z1, divided for the light.
export function floorPiece(k, stuff, x0, x1, z0, z1, y, M, cut = 0.8) {
  k.add(stuff, pane([[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]], { cut, to: [0, 1, 0], uv: [[z1 / M, x0 / M], [z1 / M, x1 / M], [z0 / M, x1 / M], [z0 / M, x0 / M]] }))
}
// Old glass before the dark: panes with seams, some blind spots along the edges.
function glassPicture() {
  return painted(512, 384, (g, W, H) => {
    g.clearRect(0, 0, W, H)
    g.fillStyle = 'rgba(38,24,14,.42)'
    g.fillRect(0, 0, W, H)
    for (let i = 0; i < 90; i++) {
      const x = ((i * 97.3) % W), y = H - ((i * i * 7.7) % (H * 0.35)), r = 4 + ((i * 13) % 26), a = g.createRadialGradient(x, y, 0, x, y, r)
      a.addColorStop(0, 'rgba(120,96,70,.10)')
      a.addColorStop(1, 'rgba(120,96,70,0)')
      g.fillStyle = a
      g.fillRect(x - r, y - r, 2 * r, 2 * r)
    }
    g.fillStyle = 'rgba(16,10,7,.8)'
    for (let i = 1; i < 8; i++) g.fillRect((W * i) / 8 - 0.7, 0, 1.4, H)
    for (let i = 1; i < 5; i++) g.fillRect(0, (H * i) / 5 - 0.7, W, 1.4)
  }, { repeat: false })
}
function standPicture(g, W, H) {
  g.fillStyle = '#27315f'
  g.fillRect(-9, -9, W + 18, H + 18)
  g.fillStyle = '#d9dde6'
  g.fillRect(W * 0.05, H * 0.17, W * 0.9, H * 0.78)
  g.fillStyle = '#fff'
  g.font = `700 ${H * 0.06}px "Noto Sans Armenian","Inter",sans-serif`
  g.textAlign = 'center'
  g.fillText('ԵՐԵՎԱՆԻ ՄԵՏՐՈՊՈԼԻՏԵՆ', W / 2, H * 0.09, W * 0.9)
  for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) {
    g.fillStyle = '#f7f7f3'
    g.fillRect(W * (0.09 + i * 0.21), H * (0.22 + r * 0.24), W * 0.18, H * 0.2)
    g.fillStyle = 'rgba(40,46,70,.55)'
    for (let j = 0; j < 6; j++) g.fillRect(W * (0.105 + i * 0.21), H * (0.245 + r * 0.24 + j * 0.026), W * (0.09 + 0.05 * ((i * 3 + j * 5 + r) % 3) / 2), H * 0.008)
  }
}

// ------------------------------------------------------------------ the gate hall
// Rough red-brown stone, beams of concrete that run from the walls to a square in the
// middle, and there the lamp: rings of hanging glass around cold tubes.
async function gateHall({ step, heap, parts, paint, plan, gate, m, gloss, shiny, y, z, dip, phone }) {
  const k = heap({ seed: 21 }), h = 9, z0 = z - 1.6, z1 = z0 + 18, mid = (z0 + z1) / 2, wallTop = y + 4.9, square = 3.3, { metal, gloss: smooth, rough } = parts.materials
  const tuff = paint.lit({ roughness: 0.95, mirror: 0.3, map: marble({ rows: 8, across: 5, bond: 0.5, base: [104, 72, 60], spread: 12, cloud: [84, 57, 47], veins: [60, 40, 34], vein: 0.1, stain: [132, 92, 74], stains: 0.16, bright: 0.05, joint: 'rgba(30,18,14,.7)', light: 'rgba(200,140,112,.12)', gap: 2, seed: 41 }) })
  const stone = granite({ dots: phone ? 512 : 1024, seed: 17, tones: [[96, 74, 54], [90, 69, 50], [102, 79, 58], [86, 66, 50]], lengths: [0.6, 0.6, 0.9], lane: 0.6, wear: 0.14, spread: 0.18 })
  const floor = gloss.finish(paint.lit({ map: stone.map, roughness: 0.36, mirror: 0.25 }), { tilt: stone.tilt, amount: 0.012, strong: 1 })
  await step(0.9)
  // Open where the plates of the escalators lie.
  floorPiece(k, floor, -h, h, z0 + 1.6, z1, y, 4.8, 0.9)
  for (const s of [-1, 1]) floorPiece(k, floor, s < 0 ? -h : 3.04, s < 0 ? -3.04 : h, z0, z0 + 1.6, y, 4.8, 0.9)
  plan.floor(0, mid, 2 * h, z1 - z0, y)

  // The wall over the escalators with its great half circle.
  const ring = 4, seat = y + 0.15, open = (a) => [ring * cos(a), seat + ring * sin(a)]
  const outerOf = (a) => {
    const c = cos(a), s = sin(a), q = min(abs(c) > 1e-6 ? h / abs(c) : 1e9, s > 1e-6 ? (wallTop - seat) / s : 1e9)
    return [q * c, seat + q * s]
  }
  k.add(tuff, skin((u, v) => {
    const a = u * PI, p = open(a), q = outerOf(a)
    return [mix(p[0], q[0], v), mix(p[1], q[1], v), z0]
  }, 0, 0, { us: [...new Set([...Array.from({ length: 41 }, (_, i) => i / 40), atan2(wallTop - seat, h) / PI, 1 - atan2(wallTop - seat, h) / PI])].sort((a, b) => a - b), vs: [0, 0.25, 0.5, 0.75, 1], to: [0, 0, 1] }), 0, 0, 0, { size: 2.6 })
  for (const s of [-1, 1]) k.add(tuff, pane([[s * ring, y, z0], [s * h, y, z0], [s * h, seat, z0], [s * ring, seat, z0]], { cut: 0.8, to: [0, 0, 1] }), 0, 0, 0, { size: 2.6 })
  // The funnel behind it, peach and shining.
  k.add(m.plaster, skin((u, v) => {
    const a = u * PI, r = mix(ring, 3.5, v), up = mix(seat, y + 1 + dip, v * v)
    return [r * cos(a), up + r * sin(a), z0 - v * 3.2]
  }, phone ? 16 : 30, 5, { to: [0, -1, 0] }), 0, 0, 0, { colour: 0xf6d5bd })
  // Its two sides end along the same line, or a black slit would be left.
  for (const s of [-1, 1]) k.add(m.plaster, skin((u, v) => [s * mix(ring, 3.5, u), mix(y - 1.6, mix(seat, y + 1 + dip, u * u), v), z0 - u * 3.2], 5, 3, { to: [-s, 0, 0] }), 0, 0, 0, { colour: 0xe9c4ab })
  for (const s of [-1, 1]) k.lamp(s * 2.5, y + 2.4, z0 - 1.4, { power: 0.55, colour: 0xffc9a0, reach: 7 })

  // The two side walls.
  for (const s of [-1, 1]) {
    k.box(tuff, s * (h + 0.1), y + 2.45, mid, 0.2, 4.9, z1 - z0, { size: 2.6, cut: 0.9 })
    k.box(rough, s * (h - 0.02), y + 0.08, mid, 0.05, 0.16, z1 - z0, { colour: 0x2f2520, cut: 1.5 })
    plan.wall(s * (h + 0.2), mid, 0.5, z1 - z0, { y, h: 5 })
    // Beside the mouth of the escalators.
    plan.wall(s * (h + 3.25) / 2, z0 - 0.1, h - 3.25, 0.4, { y, h: 5 })
    plan.wall(s * 3.7, z0 - 1.6, 0.4, 3.2, { y: y - 2, h: 7 })
  }
  plan.wall(0, z0 - 0.1, 7.4, 0.4, { y: y + 3.6, h: 2 })

  // Beams like a folded star: from points along the square to points along the walls and back.
  const beam = (ax, az, bx, bz, w = 0.17, lift = 0) => {
    const long = hypot(bx - ax, bz - az), ry = atan2(-(bz - az), bx - ax), drop = 0.5
    k.into((ax + bx) / 2, y + 4.28 + lift, mid + (az + bz) / 2, { ry })
    k.box(rough, 0, 0.14, 0, long, drop, w, { colour: 0x8d897f, size: 1.7, cut: 0.9 })
    k.out()
  }
  for (const [c, s] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
    const at = (u, v) => [c * u - s * v, s * u + c * v], a = [-1, -0.5, 0, 0.5, 1].map((q) => at(square + 0.5, q * (square + 0.5))), b = [-1, -0.62, -0.25, 0.25, 0.62, 1].map((q) => at(h, q * h))
    const links = [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2], [2, 3], [3, 3], [3, 4], [4, 4]]
    for (const [i, j] of links) beam(...a[i], ...b[j])
  }
  // The edge of the square, slanting inwards, the dark well above it, and the slab around.
  const q0 = square + 0.75, q1 = square, low = y + 3.98, slab = wallTop - 0.05
  for (const [c, s] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
    const at = (u, v, yy) => [c * u - s * v, yy, mid + s * u + c * v]
    k.add(rough, pane([at(h, -h, slab), at(h, h, slab), at(q0, q0, slab), at(q0, -q0, slab)], { cut: 1.2, to: [0, -1, 0] }), 0, 0, 0, { colour: 0x757066, size: 1.7 })
    k.add(rough, pane([at(q0, -q0, low + 0.42), at(q0, q0, low + 0.42), at(q0, q0, slab), at(q0, -q0, slab)], { cut: 0.9, to: [c, 0, s] }), 0, 0, 0, { colour: 0x8d897d, size: 1.7 })
    k.add(rough, pane([at(q0, -q0, low + 0.42), at(q0, q0, low + 0.42), at(q1, q1, low), at(q1, -q1, low)], { cut: 0.8, to: [c * 0.6, -1, s * 0.6] }), 0, 0, 0, { colour: 0xa09b8e, size: 1.7 })
    k.add(rough, pane([at(q1, -q1, low), at(q1, q1, low), at(q1 + 0.2, q1 + 0.2, low + 0.5), at(q1 + 0.2, -q1 - 0.2, low + 0.5)], { cut: 0.8, to: [-c, 0, -s] }), 0, 0, 0, { colour: 0x8d897d, size: 1.7 })
    k.add(rough, pane([at(q1 + 0.2, -q1 - 0.2, low + 0.5), at(q1 + 0.2, q1 + 0.2, low + 0.5), at(q1 + 0.2, q1 + 0.2, low + 1.6), at(q1 + 0.2, -q1 - 0.2, low + 1.6)], { cut: 0.8, to: [-c, 0, -s] }), 0, 0, 0, { colour: 0x24221f, size: 1.7 })
  }
  k.lamp(0, y + 0.5, mid, { power: 0.9, colour: 0xc9b89a, reach: 16 })
  k.box(rough, 0, low + 1.6, mid, 2 * square + 0.8, 0.06, 2 * square + 0.8, { colour: 0x12110f })
  // Cold tubes along the square and the light they give.
  for (const [c, s] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
    const r = square - 0.5
    for (const v of [-1.55, 0, 1.55]) {
      const p = [c * r - s * v, mid + s * r + c * v], a = 0.7
      k.rod(smooth, p[0] - s * a, low + 0.72, p[1] + c * a, p[0] + s * a, low + 0.72, p[1] - c * a, 0.03, { colour: 0xe6fff0, glow: 3, sides: 6 })
    }
    k.lamp(c * r, low + 0.35, mid + s * r, { long: 5, ry: s ? 0 : PI / 2, power: 1.15, colour: 0xe2f2dc, reach: 15 })
  }

  const shimmer = []
  for (const [c, s] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) for (let v = -2.6; v <= 2.7; v += 0.52) shimmer.push([c * (square - 0.5) - s * v, low + 0.66, mid + s * (square - 0.5) + c * v, 0.62])
  const haze = halos(shimmer, { colour: 0xdff2dc, power: 0.3 })
  haze.layers.enable(3)
  gate.add(haze)

  // Doors to the court: narrow aluminium, dark glass above, daylight behind.
  const dz = z1, dw = 0.98, n = 6
  for (const s of [-1, 1]) {
    k.box(tuff, s * (h + n * dw / 2 + 0.5) / 2, y + 1.3, dz + 0.1, h - n * dw / 2 - 0.5, 2.6, 0.2, { size: 2.6, cut: 0.9 })
    plan.wall(s * (h + 3.5) / 2, dz + 0.1, h - 3.5, 0.5, { y, h: 5 })
  }
  plan.wall(0, dz + 0.35, 8, 0.3, { y, h: 5, clear: true })
  k.box(smooth, 0, y + 2.46, dz, 2 * h, 0.34, 0.12, { colour: 0x1b1a19, cut: 1.5 })
  k.box(parts.materials.glass, 0, y + 3.8, dz, 2 * h, 2.3, 0.02)
  k.box(smooth, 0, y + 3.8, dz + 0.3, 2 * h, 2.4, 0.04, { colour: 0x1d2526, cut: 1.5 })
  for (let i = 0; i <= 18; i++) k.box(metal, -h + i, y + 3.75, dz - 0.03, 0.05, 2.3, 0.07, { colour: 0x3a3937, cut: 3 })
  k.box(metal, 0, y + 3.7, dz - 0.03, 2 * h, 0.05, 0.07, { colour: 0x3a3937, cut: 3 })
  const frame = 0xc2c3be
  for (let i = 0; i <= n; i++) k.box(metal, (i - n / 2) * dw, y + 1.15, dz, 0.07, 2.3, 0.1, { colour: frame, cut: 1 })
  k.box(metal, 0, y + 2.27, dz, n * dw, 0.07, 0.1, { colour: frame, cut: 1 })
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * dw
    for (const yy of [0.06, 1.0, 2.2]) k.box(metal, x, y + yy, dz, dw - 0.07, yy === 1 ? 0.05 : 0.1, 0.05, { colour: frame, cut: 1 })
    k.box(parts.materials.glass, x, y + 1.15, dz, dw - 0.1, 2.1, 0.012)
    k.rod(metal, x + dw * 0.32, y + 0.85, dz - 0.07, x + dw * 0.32, y + 1.3, dz - 0.07, 0.014, { colour: 0xe2e2de })
    parts.board(k, { x, y: y + 1.62, z: dz - 0.03, yaw: 0, w: 0.4, h: 0.19, key: i < 3 ? 'in' : 'out', draw: (g, W, H) => {
      g.fillStyle = i < 3 ? '#1f9a4c' : '#c1272d'
      g.fillRect(-9, -9, W + 18, H + 18)
      g.fillStyle = '#fff'
      g.font = `800 ${H * 0.6}px "Noto Sans Armenian","Inter",sans-serif`
      g.textAlign = 'center'
      g.fillText(i < 3 ? 'ՄՈՒՏՔ' : 'ԵԼՔ', W / 2, H * 0.54, W * 0.9)
    } })
  }
  const day = new T.Mesh(new T.PlaneGeometry(11, 3.2), new T.MeshBasicMaterial({ map: courtPicture() }))
  day.position.set(0, y + 1.5, dz + 2.6)
  day.rotation.y = PI
  day.layers.enable(3)
  gate.add(day)
  k.lamp(0, y + 1.5, dz + 0.5, { long: 5.4, power: 1.1, colour: 0xdfeaff, reach: 12 })

  // Gates in the middle, rails with blue boards to both walls, the booth, a kiosk.
  const gz = z0 + 9.6
  parts.gates(k, { x: -0.6, z: gz, y, yaw: 0, count: 6 })
  parts.barrier(k, { from: [-h + 0.1, gz], to: [-3.6, gz], y, panel: 'blue' })
  parts.barrier(k, { from: [4.1, gz], to: [h - 0.1, gz], y, panel: 'blue' })
  parts.barrier(k, { from: [-3.6, gz], to: [-4.6, gz + 1.9], y, panel: 'blue' })
  plan.wall(2.55, gz, 0.6, 0.3, { y, h: 1, clear: true })
  const booth = parts.booth(k, { x: 3.3, z: gz + 0.1, y, yaw: 0.0, kind: 'slats' })
  parts.vending(k, { x: -h + 0.5, z: gz + 5.6, y, yaw: PI / 2, kind: 'orange' })
  parts.vending(k, { x: -h + 0.55, z: gz + 4, y, yaw: PI / 2, kind: 'red' })
  parts.ticketWindow(k, { x: h - 0.2, z: gz + 4.4, y, yaw: -PI / 2, w: 1.8 })
  k.lamp(h - 0.9, y + 1.7, gz + 4.4, { power: 0.3, colour: 0xffe2b0, reach: 4 })
  parts.poster(k, { x: -h + 0.03, y: y + 1.75, z: z0 + 5, yaw: PI / 2, w: 2.7, h: 1.7, kind: 1 })
  parts.poster(k, { x: h - 0.03, y: y + 1.75, z: z0 + 6.4, yaw: -PI / 2, w: 2.7, h: 1.7, kind: 4 })
  parts.hanging(k, { x: 1.2, y: y + 2.9, z: gz - 0.2, yaw: 0, w: 1.3, h: 0.42, lines: 'exit', hang: 1.1 })
  parts.bin(k, { x: 5, z: z1 - 0.7, y })
  const made = k.done(gate, { ambient: 0x67604f })
  for (const o of made.children) {
    if (o.material === floor) shiny.push(gloss.watch(o))
    else o.layers.enable(3)
  }

  // Hundreds of glass cylinders: two rings, and a small knot in the middle.
  const list = [], rows = phone ? [0, 1] : [0, 1, 2], pitch = phone ? 0.24 : 0.155
  const hangRing = (r, top, long, lines) => {
    for (const q of lines) {
      const e = r + (q - 1) * 0.17, per = Math.floor((2 * e) / pitch)
      for (let s = 0; s < 4; s++) for (let i = 0; i < per; i++) {
        const v = -e + (i + 0.5) * ((2 * e) / per), [c, d] = [[1, 0], [0, 1], [-1, 0], [0, -1]][s], roll = k.roll()
        list.push([c * e - d * v, top - 0.12 * q - 0.07 * roll, d * e + c * v, long * (0.85 + 0.3 * roll)])
      }
    }
  }
  hangRing(square - 0.45, low + 0.9, 0.42, rows)
  hangRing(1.5, low + 1.15, 0.4, rows.slice(0, 2))
  hangRing(0.42, low + 1.2, 0.4, [1])
  const rod = new T.CylinderGeometry(0.045, 0.045, 1, phone ? 5 : 8, 1).translate(0, -0.5, 0)
  const ice = new T.MeshStandardMaterial({ color: 0xcfe0cf, roughness: 0.25, emissive: 0xe2f4e0, emissiveIntensity: 1.5, map: icePicture(), emissiveMap: null })
  ice.emissiveMap = ice.map
  const lamp = new T.InstancedMesh(rod, ice, list.length), at = new T.Matrix4(), tint = new T.Color()
  list.forEach(([x, yy, zz, l], i) => {
    lamp.setMatrixAt(i, at.makeScale(1, l, 1).setPosition(x, yy, mid + zz))
    // Close to the cold tubes the glass is full of light, in the inner ring it only glimmers.
    const e = abs(max(abs(x), abs(zz)) - (square - 0.5)), b = 0.32 + 2.6 * exp(-e * e * 10)
    lamp.setColorAt(i, tint.setRGB(b, b, b))
  })
  // Its light is its own: the colour of each piece also counts for what it gives off.
  ice.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n#ifdef USE_COLOR_INSTANCING\n#endif\ntotalEmissiveRadiance*=vColor;')
  }
  lamp.frustumCulled = false
  lamp.layers.enable(3)
  lamp.name = 'the great lamp'
  gate.add(lamp)
  return {
    seat: booth.seat, doors: dz,
    dispose() {
      stone.tilt.dispose()
      lamp.dispose()
    },
  }
}
// Glass with bubbles and frost.
function icePicture() {
  return painted(128, 128, (g, W, H) => {
    g.fillStyle = '#8f9a90'
    g.fillRect(0, 0, W, H)
    for (let i = 0; i < 420; i++) {
      const a = sin(i * 12.99) * 43758.5, b = sin(i * 78.2) * 12543.1, x = (a - Math.floor(a)) * W, y = (b - Math.floor(b)) * H, v = i % 3 ? 235 : 60
      g.fillStyle = `rgba(${v},${v + 8},${v},.42)`
      g.fillRect(x, y, 2 + (i % 5), 3 + (i % 9))
    }
  })
}
// What one sees of the court through the glass: bright, out of focus.
function courtPicture() {
  return painted(512, 160, (g, W, H) => {
    const sky = g.createLinearGradient(0, 0, 0, H)
    sky.addColorStop(0, '#8f8d88')
    sky.addColorStop(0.35, '#dfe3e4')
    sky.addColorStop(0.62, '#c9c6bf')
    sky.addColorStop(1, '#8d8780')
    g.fillStyle = sky
    g.fillRect(0, 0, W, H)
    g.filter = 'blur(3px)'
    g.fillStyle = '#6d4a3d'
    g.fillRect(0, H * 0.28, W, H * 0.34)
    for (let i = 0; i < 9; i++) {
      g.fillStyle = i % 2 ? '#d7dbda' : '#3b2a24'
      g.beginPath()
      g.ellipse(30 + i * 57, H * 0.62, 19, H * 0.26, 0, PI, 0)
      g.fill()
    }
    g.fillStyle = '#a59d90'
    for (const x of [90, 250, 420]) g.fillRect(x, H * 0.05, 13, H * 0.72)
    g.fillStyle = '#b9b5ad'
    g.beginPath()
    g.ellipse(W / 2, H * 0.74, 150, 16, 0, 0, 2 * PI)
    g.fill()
    g.filter = 'none'
  }, { repeat: false })
}
