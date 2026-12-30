// Yeritasardakan, opened in 1981: cream and white rings that roll along the vault like
// waves, pylons of pale marble bent like a «<» with a strip of ribbed bronze in the middle,
// light from behind the cornice, the metal relief «Youth» on the white end wall. At the
// other end stairs lead up between painted autumn trees into a bending corridor.
//
// Places: the platform hall (z −50…50), the painted hall with the stairs (50…67), the
// corridor that turns towards +x, the escalators, the round gate hall under the glass.
import * as T from 'three'
import { phone } from './engine.js'
import { escalatorSize, metroParts } from './metroParts.js'
import { painted } from './outingKit.js'
import { granite, halos, marble, mix, overEdge, pane, plaster, polished, relight, roomShine, rows, sills, skin, soft, tube } from './metroPylonKit.js'
import { youth, youthLight } from './metroYouth.js'
import { autumn } from './metroAutumn.js'
import { corner, corridor, funnelCut, gateRoom, upper } from './metroYeritasardakanWay.js'

const { PI, abs, hypot, max, min, round, sin, cos, asin, atan2, exp } = Math
const count = 15, half = 50, bay = (2 * half) / count
const pylon = 2, splay = 0.24, open = 2.2, ledge = 2.86
// The bent wall of a pylon, hall side and platform side: [y, x] from joint to joint.
const inner = [[0, 3.95], [1, 4.12], [1.85, 4.12], [2.8, 3.78]], outerSide = [[0, 5.52], [1, 5.34], [1.85, 5.34], [2.86, 5.66]]
export const bend = (list, y) => {
  let i = 1
  while (i < list.length - 1 && list[i][0] < y) i++
  const [a, b] = [list[i - 1], list[i]]
  return mix(a[1], b[1], (y - a[0]) / (b[0] - a[0]))
}
const R = 4.25, axis = 1.25, a0 = asin((ledge - axis) / R)
const lamp = [3.5, 2.97], side = [5.86, 3.06]

// ------------------------------------------------------------------ light
const cool = [0.955, 0.985, 1]
const hallLight = (x, y, z, nx, ny, nz, out) => {
  const X = abs(x), sx = x < 0 ? -nx : nx, t = soft(4, 5.4, X), up = 0.5 + 0.5 * ny
  let e = 0
  if (X < 5.3) {
    // The tubes on your own side stand behind the cornice for everything below it.
    const own = y > lamp[1] - 0.14 ? 1 : 0.04 + 0.3 * soft(1.4, 0.2, y) * max(0, ny), far = 1 - soft(4.2, 5.3, X)
    e += 1.02 * tube(lamp[0], lamp[1], X, y, sx, ny, 0.24, 0.06) * own + 1.25 * far * tube(-lamp[0], lamp[1], X, y, sx, ny, 0.3, 0.1) * (X > 3.6 && y < 2.9 ? 0.72 : 1)
  }
  if (X > 5) e += 1.15 * tube(side[0], side[1], X, y, sx, ny, 0.26, 0.08) * (y < side[1] - 0.2 && X < 5.8 ? 0.25 : 1) * soft(5, 5.3, X)
  // From everywhere: the bright vault above.
  const all = mix(0.16 + 0.2 * up, 0.2 + 0.23 * up, t) + 0.1 * soft(3.2, 3.8, X) * soft(3, 2.6, y) * abs(sx) + 0.12 * soft(3.4, 5.2, y) * soft(0, -1, ny), zz = abs(z - bay * round(z / bay))
  // In the opening between two pylons it gets darker towards the middle of the wall.
  const nook = X > 4.1 && X < 5.35 && zz > 1.9 ? 0.92 : 1, low = y < 0.45 && abs(ny) < 0.5 ? mix(0.66, 1, soft(0, 0.45, y)) : 1
  const foot = ny > 0.8 && y < 0.1 && zz < 2.2 ? 1 - 0.4 * (X < 4 ? soft(3.1, 3.95, X) : 0) : 1
  const v = (e + all) * nook * low * foot, creamy = 0.5 - 0.5 * ny
  out[0] = v * mix(cool[0], 0.985, creamy * 0.6)
  out[1] = v * mix(cool[1], 0.97, creamy * 0.5)
  out[2] = v * mix(cool[2], 0.93, creamy * 0.6)
}

// ------------------------------------------------------------------ one bay
// z 0 is the middle of a pylon, the two half openings lie at its ends.
// grade 2: for a computer, 1: for a phone, 0: far away and in the mirror of the floor.
const best = phone ? 1 : 2
function pylonOfBay(k, m, parts, track, grade) {
  const S = 3.1, far = grade ? 1 : 2.4, strip = 0.45, z1 = bay / 2
  for (let i = 0; i < 3; i++) {
    const [ya, xa] = inner[i], [yb, xb] = inner[i + 1], [yc, xc] = outerSide[i], [yd, xd] = outerSide[i + 1]
    for (const s of [-1, 1]) {
      // Two columns of slabs, their faces kinked at every joint.
      k.add(m.marble, pane([[xa, ya, s * strip], [xa, ya, s * pylon], [xb, yb, s * pylon], [xb, yb, s * strip]], { cut: 0.42 * far, to: [-1, 0, 0], uv: [[0, ya / S], [s * 0.5, ya / S], [s * 0.5, yb / S], [0, yb / S]] }))
      // The slanting sides of the opening.
      const top = min(yb, open), q = (top - ya) / (yb - ya)
      if (ya < open) k.add(m.marble, pane([[xa, ya, s * pylon], [xc, yc, s * (pylon + splay)], [mix(xc, xd, (top - yc) / (yd - yc)), top, s * (pylon + splay)], [mix(xa, xb, q), top, s * pylon]], { cut: 0.5 * far, to: [0, 0, s], uv: [[0, ya / S], [0.46, ya / S], [0.46, top / S], [0, top / S]] }), 0, 0, 0, { colour: 0xe9e7de })
      // The edge of the slabs beside the bronze.
      if (grade) k.add(m.marble, pane([[xa, ya, s * strip], [xa + 0.06, ya, s * strip], [xb + 0.06, yb, s * strip], [xb, yb, s * strip]], { nu: 1, nv: 1, to: [0, 0, -s] }), 0, 0, 0, { colour: 0x8f8c80 })
    }
    // Upright ribs of bronze.
    const ribs = [8, 11, 18][grade], us = [], shape = []
    for (let r = 0; r < ribs; r++) for (const [q, d] of grade ? [[0.06, 0], [0.3, 1], [0.62, 1], [0.86, 0]] : [[0, 1], [0.6, 0]]) (us.push((r + q) / ribs), shape.push(d))
    if (!grade) (us.push(1), shape.push(1))
    for (let r = 0; r + 1 < us.length; r++) {
      const za = mix(-strip, strip, us[r]), zb = mix(-strip, strip, us[r + 1]), da = grade ? 0.055 - 0.028 * shape[r] : 0.035, db = grade ? 0.055 - 0.028 * shape[r + 1] : 0.035, flat = shape[r] && (shape[r + 1] || !grade), hole = !shape[r] && (!shape[r + 1] || !grade)
      k.add(m.bronze, pane([[xa + da, ya, za], [xb + da, yb, za], [xb + db, yb, zb], [xa + db, ya, zb]], { nu: 1, nv: 1, to: [-1, 0, 0] }), 0, 0, 0, { colour: flat ? (grade ? 0x7c6945 : 0x67573a) : hole ? (grade ? 0x33291b : 0x483c28) : 0x54452c })
    }
    // Towards the platform: the same bend, seen from the other side.
    k.add(m.marble, pane([[xc, yc, -pylon - splay], [xc, yc, pylon + splay], [xd, yd, pylon + splay], [xd, yd, -pylon - splay]], { cut: 0.6 * far, to: [1, 0, 0], uv: [[0, yc / S], [1.4, yc / S], [1.4, yd / S], [0, yd / S]] }))
  }
  // A dark foot, as high as a shoe.
  for (const [x, w] of [[inner[0][1] - 0.012, 4], [outerSide[0][1] + 0.012, 4.4]]) for (const s of [-1, 1]) k.box(m.lintel, x, 0.045, (s * (strip + w / 2)) / 2, 0.03, 0.09, w / 2 - strip, { colour: 0x4a4a46, cut: 0.8 * far })
  // The lintel leans like the upper slabs; behind it a second, lighter and lower one.
  const xo = bend(inner, open), xt = bend(inner, 2.8), xq = bend(outerSide, open)
  for (const s of [-1, 1]) {
    const mouth = (x, y, a, b, stuff, colour, to) => k.add(stuff, pane([[x[0], y[0], s * a[0]], [x[0], y[0], s * b], [x[1], y[1], s * b], [x[1], y[1], s * a[1]]], { cut: 0.4 * far, to }), 0, 0, 0, { colour })
    mouth([xo + 0.012, xt + 0.012], [open, 2.8], [pylon, pylon], z1, m.lintel, 0x83878a, [-1, 0, 0])
    mouth([xo + 0.012, xo + 0.34], [open, open], [pylon, pylon + 0.06], z1, m.lintel, 0x8a8c8a, [0, -1, 0])
    mouth([xo + 0.34, xo + 0.34], [2.05, open], [pylon + 0.06, pylon + 0.06], z1, m.plaster, 0xb9bab4, [-1, 0, 0])
    mouth([xo + 0.34, xq], [2.05, 2.05], [pylon + 0.06, pylon + splay], z1, m.plaster, 0xc6c7c1, [0, -1, 0])
    mouth([xq, xq], [2.05, open], [pylon + splay, pylon + splay], z1, m.lintel, 0x83857f, [1, 0, 0])
    mouth([xq, bend(outerSide, 2.86)], [open, 2.86], [pylon + splay, pylon + splay], z1, m.lintel, 0x74776f, [1, 0, 0])
  }
  // The cornice and what lies on it: tubes in a row without a gap.
  const { gloss, metal } = parts.materials, five = grade ? 5 : 2, long = bay / five
  k.box(m.plaster, 3.76, ledge - 0.03, 0, 0.3, 0.06, bay, { colour: 0xb7b6ae, cut: 0.8 * far })
  k.box(m.plaster, 5.72, ledge + 0.03, 0, 0.3, 0.06, bay, { colour: 0xb7b6ae, cut: 0.8 * far })
  for (let i = 0; i < five; i++) {
    const z = (i - (five - 1) / 2) * long
    for (const [x, y, s] of [[3.7, ledge + 0.02, 1], [5.78, ledge + 0.08, -1]]) {
      if (grade) k.box(metal, x, y, z, 0.08, 0.05, long - 0.06, { colour: 0xdddeda, cut: 3 })
      k.rod(gloss, x, y + 0.055, z - long / 2 + 0.05, x, y + 0.055, z + long / 2 - 0.05, 0.022, { colour: 0xf6faff, glow: 9, sides: [3, 5, 6][grade], caps: grade > 0 })
    }
  }

  // The white vault over the track and the wall across it.
  const w = track + 1.95, x0 = 5.58, y0 = ledge + 0.06, y1 = 2.8, cx = (x0 + w) / 2, rise = 1.95, q = (w - x0) / 2, r = (q * q + rise * rise) / (2 * rise), a = asin(min(1, q / r))
  k.add(m.plaster, skin((u, v) => {
    const b = mix(-a, a, u)
    return [cx + r * sin(b), mix(y0, y1, u) - r * cos(a) + r * cos(b), (v - 0.5) * bay]
  }, phone ? 9 : 18, [1, 2, 3][grade], { to: [0, -1, 0], uv: (u, v) => [u * 2, v * 2] }), 0, 0, 0, { colour: 0xe8ebef })
  const G = bay / 2, V = 1.8
  k.add(m.marble, pane([[w, 0.3, -z1], [w, 0.3, z1], [w, y1, z1], [w, y1, -z1]], { cut: 0.8 * far, to: [-1, 0, 0], uv: [[0, 0.3 / V], [bay / G, 0.3 / V], [bay / G, y1 / V], [0, y1 / V]] }), 0, 0, 0, { colour: 0xe4e7e4 })
  if (grade) k.add(m.marble, pane([[w, y1, -z1], [w, y1, z1], [w + 0.1, y1, z1], [w + 0.1, y1, -z1]], { nu: 4, nv: 1, to: [0, 1, 0] }), 0, 0, 0, { size: 2 })
  k.add(m.lintel, pane([[w + 0.03, -1.7, -z1], [w + 0.03, -1.7, z1], [w + 0.03, 0.3, z1], [w + 0.03, 0.3, -z1]], { nu: grade ? 4 : 1, nv: grade ? 3 : 1, to: [-1, 0, 0] }), 0, 0, 0, { colour: 0x3a3a38 })
}
// The rings of the vault: over the pylon a cream one that hangs lower and has a rolled
// edge, over the opening a white one with a touch of blue.
const drop = 0.2, lip = 0.13, ringEnd = pylon + 0.04
const ringAt = (z) => {
  const d = ringEnd - abs(z)
  if (d <= 0) return 0
  const roll = d < lip ? Math.sqrt(1 - (1 - d / lip) ** 2) : 1
  return drop * roll * (0.86 + 0.14 * cos((PI * z) / (2 * ringEnd))) + 0.05 * soft(lip, 1.6, d)
}
function vaultOfBay(k, m, grade) {
  const arc = phone ? 14 : 30, at = (z) => (u) => {
    const a = mix(a0, PI - a0, u), r = R - ringAt(z)
    return [r * cos(a), axis + r * sin(a), z]
  }
  const cream = [0, 0.012, 0.045, 0.1, lip, 0.4, 0.9, 1.5, ringEnd], vs = [...cream.map((d) => d - ringEnd), ...cream.slice(0, -1).reverse().map((d) => ringEnd - d)]
  const ring = (list, colour) => k.add(m.plaster, skin((u, v) => at(v)(u), arc, 0, { vs: list, to: [0, -1, 0], uv: (u, v) => [u * 3, (v / bay) * 2] }), 0, 0, 0, { colour })
  ring(grade === 2 ? vs : vs.filter((_, i) => (grade ? i % 2 === 0 : [0, 2, 4, 8, 12, 14, 16].includes(i))), 0xece4c8)
  for (const s of [-1, 1]) ring((grade ? [ringEnd, 2.35, 2.85, bay / 2] : [ringEnd, bay / 2]).map((q) => s * q).sort((a, b) => a - b), 0xd9e1ee)
}
// The floor of half a bay: dark granite, pale lines, a darker band before the pylons and
// the yellow line that has run along every platform of the metro since about 2023.
function floorOfBay(k, m, edge) {
  const M = bay / 2, L = 0.06, xs = [0, 1.25, 2.5 - L, 2.5 + L, 2.86, 3.06, 3.3 - L, 3.3 + L, 3.95, 4.7, 5.52, 6.1 - L, 6.1 + L, edge - 0.62, edge - 0.51, edge], zs = [-bay / 2, -2.65 - L, -2.65 + L, -1.75, -0.6, 0.6, 1.75, 2.65 - L, 2.65 + L, bay / 2]
  for (let i = 0; i + 1 < xs.length; i++) for (let j = 0; j + 1 < zs.length; j++) {
    const x = (xs[i] + xs[i + 1]) / 2, z = (zs[j] + zs[j + 1]) / 2, Z = abs(z)
    if (x > 4.1 && x < 5.35 && Z < 1.8) continue
    const across = abs(Z - 2.65) < L && (x < 2.5 + L || (x > 3.3 - L && x < 6.1 + L)), along = Z < 2.65 + L && [2.5, 3.3, 6.1].some((q) => abs(x - q) < L)
    k.add(m.floor, pane([[xs[i], 0, zs[j + 1]], [xs[i + 1], 0, zs[j + 1]], [xs[i + 1], 0, zs[j]], [xs[i], 0, zs[j]]], { cut: 0.95, to: [0, 1, 0], uv: [[zs[j + 1] / M, xs[i] / M], [zs[j + 1] / M, xs[i + 1] / M], [zs[j] / M, xs[i + 1] / M], [zs[j] / M, xs[i] / M]] }), 0, 0, 0, { colour: i === xs.length - 3 ? yellow : across || along ? lineTone : x > 2.86 && x < 3.06 ? 0x8a8a90 : 0xffffff })
  }
}
const lineTone = new T.Color(1.85, 1.78, 1.6), yellow = new T.Color(4.4, 3, 0.16)

// ------------------------------------------------------------------ the station
export default async function build({ heap, paint, plan, group, crowd, stage, phone, stop, track, step }) {
  const parts = metroParts({ paint, plan, group, stop }), edge = track - 1.45, wall = track + 1.95
  const hall = new T.Group(), below = new T.Group(), stairs = new T.Group(), way = new T.Group(), climb = new T.Group(), gate = new T.Group()
  for (const g of [hall, below, stairs, way, climb, gate]) group.add(g)

  // ---------------------------------------------------------------- stone
  const m = {}
  m.marble = paint.lit({ roughness: 0.3, mirror: 0.9, map: marble({ rows: 4, across: 4, bond: 0.5, base: [210, 209, 203], spread: 8, cloud: [178, 176, 165], veins: [138, 131, 113], vein: 0.22, stain: [158, 143, 108], stains: 0.32, bright: 0.26, seed: 31, joint: 'rgba(84,80,68,.6)', drips: 0.16 }) })
  await step(0.1)
  const paper = plaster({ seed: 44, stains: 0.1, shade: [222, 220, 214] })
  m.plaster = paint.lit({ roughness: 0.62, mirror: 0.6, map: paper })
  m.lintel = paint.lit({ roughness: 0.55, mirror: 0.6 })
  m.bronze = paint.lit({ roughness: 0.36, metalness: 0.45, mirror: 1.2 })
  await step(0.16)
  const stone = granite({ metres: bay / 2, lane: bay / 2 / 6, lengths: [0.5, 0.8, 1.05], seed: 14, tones: [[113, 111, 108], [106, 105, 103], [120, 118, 114], [108, 104, 101], [116, 115, 111]], wear: 0.16, dust: [190, 190, 186], spread: 0.2 }), shiny = []
  const shine = polished({ power: 1, blur: 1, dark: 0.075, floors: () => shiny })
  m.floor = shine.finish(paint.lit({ map: stone.map, roughness: 0.4, mirror: 0.2 }), { tilt: stone.tilt, amount: 0.012, strong: 0.5, tint: [0.94, 0.98, 1] })
  // The steps are of the same stone, dull from many feet.
  m.steps = paint.lit({ map: stone.map, roughness: 0.55, mirror: 0.5 })
  await step(0.24)

  // ---------------------------------------------------------------- the platform hall
  const middle = Array.from({ length: count }, (_, i) => -half + bay / 2 + i * bay), sides = middle.flatMap((z) => [{ z, turn: 0 }, { z, turn: PI }])
  const tone = new T.Color(), chance = (i, k) => {
    const a = sin(i * k) * 43758.5453
    return a - Math.floor(a)
  }
  // The same bay finely worked and simply worked; see rows() in the kit.
  const bayOf = (build) => (grade) => {
    const k = heap({ seed: 5 })
    build(k, m, grade)
    return relight(k.done(null, { ambient: 0 }), hallLight)
  }
  const pylonAt = bayOf((k, m, grade) => pylonOfBay(k, m, parts, track, grade)), ringsAt = bayOf(vaultOfBay)
  const finePylon = pylonAt(best)
  await step(0.28)
  const pylons = rows(hall, finePylon, pylonAt(0), sides, {
    name: 'pylons', tints: (i, q) => (q === m.marble ? tone.setRGB(0.95 + 0.07 * chance(i, 12.99), 0.95 + 0.06 * chance(i, 12.99), 0.94 + 0.06 * chance(i, 7.7)) : tone.set(0xffffff)),
    slips: (i) => [Math.floor(chance(i, 78.23) * 4) / 4, Math.floor(chance(i, 31.4) * 4) / 4],
  })
  await step(0.32)
  const ground = rows(hall, bayOf((k) => floorOfBay(k, m, edge))(best), null, sides, { name: 'floor', slips: (i) => [chance(i, 5.5) > 0.5 ? 0.5 : 0, 0] })
  for (const o of ground.meshes) shiny.push(shine.watch(o))
  const rings = rows(hall, ringsAt(best), ringsAt(0), middle.map((z) => ({ z })), { name: 'rings', middle: 0 })
  await step(0.4)

  // ---------------------------------------------------------------- what stands there once
  const k = heap({ seed: 8 }), signs = heap(), names = { h: 0.35, colour: 0xa88446, deep: 0.05 }
  for (const s of [-1, 1]) {
    const yaw = (-s * PI) / 2
    parts.letters(signs, { text: s > 0 ? 'ԵՐԻՏԱՍԱՐԴԱԿԱՆ' : 'ЕРИТАСАРДАКАН', x: s * (wall - 0.012), y: 2.22, z: s * 4, yaw, w: 10.4, ...names })
    parts.letters(signs, { text: s > 0 ? 'ԵՐԻՏԱՍԱՐԴԱԿԱՆ' : 'ЕРИТАСАРДАКАН', x: s * (wall - 0.012), y: 2.22, z: s * 4 - 30, yaw, w: 10.4, ...names })
    for (const [i, z] of [-43, -39.4, -22, -18.4, -4.6, -1, 2.6, 16, 27, 30.6, 41].entries()) if (!phone || i % 2) parts.poster(k, { x: s * (wall - 0.02), y: 1.22, z: z * s, yaw, w: 2.9, h: 1.62, kind: i + (s > 0 ? 2 : 5), frame: 0x8e8f8c })
    await step(s < 0 ? 0.42 : 0.45)
    parts.strip(k, { x: s * (wall - 0.02), y: 1.8, z: -s * 11, yaw, dir: s > 0 ? 1 : -1, w: 4.4 })
    for (const e of [-1, 1]) {
      const back = e > 0 ? 0 : PI
      parts.tunnelMouth(k, { x: s * track, z: e * (half - 0.03), yaw: back, w: 7.2, top: 5.4, material: m.plaster, wall: 0xd6d8d6, ring: 0x94958f, deep: 0.6 })
      k.box(m.plaster, s * (5.3 + edge) / 2, 1.12, e * (half - 0.16), edge - 5.2, 2.24, 0.24, { colour: 0xdedfda })
      parts.cabinet(k, { x: s * 6.5, y: 1.02, z: e * (half - 0.28), yaw: back, w: 0.86, h: 1.96 })
      parts.plate(k, { x: s * 6.5, y: 1.55, z: e * (half - 0.4), yaw: back, kind: 'noEntry' })
      parts.clock(k, { x: s * (edge + 0.3), y: 3.66, z: e * (half - 0.35), yaw: back, dir: s > 0 ? 1 : -1, h: 0.2, colour: 0xff7a2a })
      plan.wall(s * (5.3 + edge) / 2, e * (half - 0.1), edge - 5, 0.4)
    }
    k.box(m.lintel, s * (edge - 0.1), -0.115, 0, 0.2, 0.19, 2 * half, { colour: 0x8c8d8c, cut: 1.25 })
    k.box(m.lintel, s * (edge - 0.42), -0.8, 0, 0.1, 1.3, 2 * half, { colour: 0x33332f, cut: 1.7 })
    // White letters on some of the dark lintels: where the trains go from here.
    for (const i of phone ? [4, 11] : [2, 6, 9, 12]) lintelList(k, paint, m, s, middle[i] + bay / 2)
    // Small orange lamps for the case that all others go out.
    for (const i of [1, 4, 7, 10, 13]) {
      k.box(parts.materials.gloss, s * 4.03, 1.98, middle[i] + 1.72 * s, 0.09, 0.15, 0.11, { colour: 0x3a3631, cut: 2 })
      k.box(parts.materials.gloss, s * 3.975, 1.97, middle[i] + 1.72 * s, 0.03, 0.1, 0.075, { colour: 0xff9a32, glow: 2.4, cut: 2 })
    }
  }
  await step(0.46)
  const seats = []
  for (const [s, i] of [[-1, 2], [1, 4], [-1, 7], [1, 9], [-1, 12]]) seats.push(...parts.bench(k, { x: s * 3.5, z: middle[i] + s * 1.2, yaw: (-s * PI) / 2, kind: 'wood', w: 1.6 }).seats)
  for (const [s, i] of [[-1, 5], [1, 10]]) parts.bin(k, { x: s * 5.95, z: middle[i] })
  parts.directions(k, { x: 0, y: 3.5, z: half - 14, yaw: PI, hang: 1.2 })
  parts.vending(k, { x: -3.62, z: -half + 4.4, yaw: PI / 2, kind: 'red' })
  // The small white door in the end wall, red letters say who may go in.
  const door = -half + 0.09
  k.box(m.plaster, 2.98, 1.02, door, 0.92, 2.04, 0.07, { colour: 0xe4e5e2, cut: 0.6 })
  for (const [x, w] of [[2.55, 0.05], [3.41, 0.05]]) k.box(m.plaster, x, 1.04, door + 0.05, w, 2.08, 0.05, { colour: 0xbcbdb8, cut: 0.7 })
  for (const y of [0.62, 1.24, 2.06]) k.box(m.plaster, 2.98, y, door + 0.05, 0.9, 0.05, 0.05, { colour: 0xbcbdb8, cut: 0.7 })
  parts.board(k, { x: 2.98, y: 1.66, z: door + 0.045, yaw: PI, w: 0.62, h: 0.44, key: 'staff', draw(g, W, H) {
    g.fillStyle = '#eceeea'
    g.fillRect(-9, -9, W + 18, H + 18)
    g.fillStyle = '#c23a2c'
    g.textAlign = 'center'
    g.font = `600 ${H * 0.17}px "Noto Sans Armenian","Inter",sans-serif`
    for (const [i, t] of ['ԿՈՂՄՆԱԿԻ', 'ԱՆՁԱՆՑ', 'ՄՈՒՏՔՆ', 'ԱՐԳԵԼՎՈՒՄ Է'].entries()) g.fillText(t, W / 2, H * (0.16 + i * 0.23), W * 0.94)
  } })
  plan.wall(0, -half - 0.1, 9, 0.5)
  // The white arch behind the relief.
  const wide = (y) => (y < ledge ? bend(inner, min(2.8, y)) + 0.1 : Math.sqrt(max(0, (R + 0.02) ** 2 - (y - axis) ** 2)))
  k.add(m.plaster, skin((u, v) => {
    // The rows lie closer to each other the flatter the arch becomes.
    const y = v < 0.4 ? (v / 0.4) * ledge : axis + (R + 0.02) * sin(mix(a0, PI / 2, (v - 0.4) / 0.6))
    return [mix(-wide(y), wide(y), u), y, -half + 0.04]
  }, 16, phone ? 12 : 24, { to: [0, 0, 1], uv: (u, v) => [u * 2, v * 1.4] }), 0, 0, 0, { colour: 0xf2f2ee })
  // At the other end the vault is a little wider than the arch to the painted hall: a pale
  // face closes what is left between them.
  const outline = []
  for (const y of [1, 1.4, 1.85, 2.3, 2.8]) outline.push([bend(inner, y), y, 1.6, 0])
  for (let i = 0, n = phone ? 7 : 14; i <= n; i++) {
    const a = mix(a0 + 0.02, PI / 2, i / n)
    outline.push([(R - drop) * cos(a), axis + (R - drop) * sin(a), 0.3 * cos(a), 0.3 * sin(a)])
  }
  for (const s of [-1, 1]) k.add(m.plaster, skin((u, v) => {
    const q = max(0, min(outline.length - 1.0001, u * (outline.length - 1))), i = Math.floor(q), p = outline[i].map((w, j) => mix(w, outline[i + 1][j], q - i))
    return [s * (p[0] + p[2] * v), p[1] + p[3] * v, half - 0.012]
  }, outline.length - 1, 1, { to: [0, 0, -1], uv: (u, v) => [u * 3, v * 0.3] }), 0, 0, 0, { colour: 0xe9e3cd })
  const once = relight(k.done(hall, { ambient: 0 }), endLight)
  for (const o of once.children) o.layers.enable(3)
  // The names on the walls are too small to be seen in the floor.
  relight(signs.done(hall, { ambient: 0 }), endLight)
  await step(0.52)

  // The relief as well: every plate when you stand before it, fewer folds from further away.
  const relief = []
  for (const fine of [best / 2, phone ? 0.3 : 0.4]) {
    const r = heap()
    youth(r, m.bronze, { x: -0.12, y: 0.3, z: -half + 0.06, fine })
    for (const o of relight(r.done(hall, { ambient: 0 }), youthLight(-half + 0.06)).children) {
      o.name = 'youth'
      relief.push(o)
    }
    await step(0.55)
  }
  relief[1].layers.enable(3)
  const beds = [-1, 1].map((s) => {
    const t = heap({ seed: 3 }), bed = new T.Group()
    parts.track(t, { x: s * track, z0: -half, z1: half })
    relight(t.done(bed, { ambient: 0 }), hallLight)
    below.add(bed)
    return bed
  })
  await step(0.64)

  // ---------------------------------------------------------------- the painted hall and its stairs
  const picture = await autumn({ phone, side: { wide: 17, high: 6.8 }, front: { wide: 10.8, high: 8.4 }, water: 3, step: () => step(0.68) })
  m.picture = paint.lit({ map: picture.map, roughness: 0.42, mirror: 0.55 })
  const st = heap({ seed: 17 })
  corner({ k: st, m, parts, plan, picture, arch: { R: R - drop, axis, a0, inner, bend }, z0: half })
  await step(0.76)
  for (const o of st.done(stairs, { ambient: 0x575b5f }).children) {
    if (o.material === m.floor) shiny.push(shine.watch(o))
    else o.layers.enable(3)
  }
  await step(0.8)

  // ---------------------------------------------------------------- corridor, escalators, gate hall
  const c = heap({ seed: 18 }), foot = corridor({ k: c, m, parts, plan })
  for (const o of c.done(way, { ambient: 0x4d5452 }).children) {
    if (o.material === m.floor) shiny.push(shine.watch(o))
    else o.layers.enable(3)
  }
  await step(0.86)
  const e = heap({ seed: 19 }), y1 = 18
  const lanes = ['down', 'still', 'up'], { run } = escalatorSize({ rise: y1 - upper, lanes })
  const ride = parts.escalator(e, { x: foot.x, z: foot.z, y: upper, yaw: PI / 2, rise: y1 - upper, lanes, panel: 0x7d2f22, deck: 0x7a3426, vault: { r: 3.5, axis: 1, colour: 0xf3f4f3, material: m.plaster, band: 0xa8231d, to: run - funnelCut }, posters: phone ? 0 : 3.4, flags: { colour: '#b9211f' }, lampPower: 0.3 })
  sills(e, m.plaster, ride, { x: foot.x, y: upper, z: foot.z, yaw: PI / 2 }, { colour: 0xb9b8b2, panel: 0x7d2f22, mouth: { from: run - funnelCut, to: run - 1.6, r: 4 } })
  for (const o of e.done(climb, { ambient: 0x868b91 }).children) o.layers.enable(3)
  await step(0.92)
  const top = gateRoom({ heap, parts, paint, plan, gate, m, shine, shiny, x: foot.x + ride.run, y: y1, z: foot.z, ride })
  await step(0.97)

  // ---------------------------------------------------------------- floors and walls to walk on and against
  plan.floor(0, 0, 2 * edge, 2 * half + 0.1)
  for (const s of [-1, 1]) {
    for (let i = 0; i < count; i++) {
      plan.wall(s * 4.73, middle[i], 1.3, 2 * pylon + 0.3, { h: 4.4 })
      plan.wall(s * 4.73, middle[i] + bay / 2, 1.3, bay - 2 * pylon, { y: 2.1, h: 2.2 })
    }
    plan.wall(s * 4.73, -half + 0.6, 1.3, 1.3, { y: 2.1, h: 2.2 })
    plan.wall(s * (wall + 0.2), 0, 0.5, 2 * half)
    plan.wall(s * 8.6, 0, 5, 2 * half, { y: 4.3, h: 2 })
    plan.wall(s * 3.9, 0, 0.7, 2 * half, { y: 3.9, h: 2 })
  }
  plan.wall(0, 0, 8, 2 * half, { y: 5.1, h: 1 })

  // ---------------------------------------------------------------- how stone and metal shine
  const env = roomShine(stage.renderer, [m.marble, m.plaster, m.lintel, m.bronze, m.floor, m.steps, m.picture, ...Object.values(parts.materials)], (x, y, z) => {
    // Two endless rows of tubes left and right above your head, the bright rings between.
    const flat = hypot(x, y) || 1e-3, row = exp(-((abs(x) / flat - 0.9) ** 2) * 90) * soft(0.04, 0.2, y), sky = 0.26 + 0.42 * max(0, y) * (0.8 + 0.2 * cos(atan2(z, y) * 9)), down = max(0, -y)
    return [row * 7 + sky * (1 - down) + 0.07 * down, row * 7.2 + sky * (1 - down) + 0.075 * down, row * 7.4 + sky * 0.98 * (1 - down) + 0.085 * down]
  })

  // ---------------------------------------------------------------- people
  const folk = [
    { ...seats[1], style: 3, face: 11, shirt: 0x4c5a48, name: 'the student', lines: [['«Երիտասարդական» նշանակում է երիտասարդների կայարան։ Համալսարանը վերևում է, մոտիկ։', 'Yeritasardakan means the station of the young. The university is up there, close by.'], ['Տեսա՞ր քանդակը պատին։ Ծա՞ռ է, քաղա՞ք, թե՞ երգեհոն։', 'Did you see the relief on the end wall? Is it a tree, a town or an organ?']] },
    { x: 6.55, z: -9, yaw: PI / 2, pose: 'phone', style: 4, face: 1, shirt: 0x2e3a4c },
    { x: -6.6, z: 3, yaw: -PI / 2, pose: 'stand', style: 5, face: 8, shirt: 0x7a4f43 },
    { x: 1.2, z: -30, yaw: PI, pose: 'stand', style: 6, face: 3, shirt: 0x65655c, path: [[1.3, -42], [1.2, 46]], speed: 1.35 },
    { x: -1.6, z: 28, yaw: 0, style: 1, face: 10, shirt: 0x54465e, path: [[-1.7, 47], [-1.5, -36]], speed: 1.25 },
    { x: 2, z: -18.6, yaw: -0.7, pose: 'chat', style: 3, face: 12, shirt: 0x8a6d46 }, { x: 1.35, z: -19.5, yaw: 2.5, pose: 'chat', style: 9, face: 13, shirt: 0x3d5562 },
    { ...seats[6], style: 7, face: 2, shirt: 0x47424a },
    { x: 6.6, z: 21, yaw: PI / 2, pose: 'phone', style: 8, face: 9, shirt: 0x85816f },
    { ...top.waiting, pose: 'phone', style: 3, face: 14, shirt: 0x70504a },
  ].filter((_, i) => !phone || [0, 1, 2, 3, 9].includes(i))
  const guard = { ...top.seat, style: 1, face: 11, shirt: 0x2b3f6b, name: 'the attendant', keeps: true, lines: [['Բարև ձեզ։ Շարժասանդուղքի վրա բռնվեք բազրիքից։', 'Hello. Please hold the handrail on the escalator.'], ['Ներքևում անցեք միջանցքով, հետո իջեք աստիճաններով՝ նկարված ծառերի միջով։', 'Down there take the corridor, then the stairs between the painted trees.']] }
  for (const q of [...folk, guard]) crowd.add(q)

  const zone = (p) => (p.y > y1 - 0.8 ? 'gate' : p.x > foot.x + 1.5 ? 'climb' : p.x > 7 || (p.z > 66 && p.y > upper - 0.4) ? 'way' : p.z > half + 1 ? 'stairs' : 'hall')
  return {
    mirror: shine.target,
    entry: top.entry,
    platform: { x: 0, z: 12, y: 0, yaw: 0 },
    exits: [{ ...top.exit, r: 2.4, text: 'Go up to Isahakyan Street' }],
    lens(p) {
      const x = abs(p.x), at = zone(p)
      if (at === 'climb') return { back: 2.1, up: 1.68, side: 0.2, fov: 62 }
      if (at === 'hall' && x > 3.7 && x < 5.5) return { back: 1.6, up: 1.55, side: 0.1, fov: 64 }
      if (at === 'hall' && x > 5.5) return { back: 2.3, up: 1.66, side: 0.3, fov: 62 }
      return { back: 3, up: 1.66, side: 0.46, fov: 60 }
    },
    where: (p) => [stop.hy, stop.name, { gate: 'GATE HALL', climb: 'ESCALATORS', way: 'CORRIDOR', stairs: 'PAINTED STAIRS', hall: 'YEREVAN METRO' }[zone(p)]],
    offers: () => [],
    update(dt, time, you, tables) {
      parts.update(dt, time, you, tables)
      // Only what can be seen from here is drawn.
      const at = zone(you), high = you.y - upper
      hall.visible = below.visible = at === 'hall' || at === 'stairs' || (at === 'way' && you.x < 4.5)
      stairs.visible = at !== 'gate' && at !== 'climb' && you.x < 13
      way.visible = at === 'way' || at === 'stairs' || (at === 'hall' && you.z > 10) || (at === 'climb' && high < 11)
      climb.visible = at === 'climb' || at === 'gate' || (at === 'way' && you.x > 6)
      gate.visible = at === 'gate' || at === 'climb' || (at === 'way' && you.x > 15)
      if (hall.visible) {
        for (const q of [pylons, rings, ground]) q.look(stage.camera)
        beds.forEach((bed, i) => { bed.visible = overEdge(pylons.eye, 2 * i - 1, edge) })
        const close = you.z < -half + 20
        relief[0].visible = close
        relief[1].layers.set(3)
        if (!close) relief[1].layers.enable(0)
      }
      for (const q of crowd.people) q.hidden = q.body.pos.y > y1 - 1 ? !gate.visible : !hall.visible
      shine.ready(at === 'gate' ? y1 : at === 'way' ? upper : at === 'climb' ? (high > 7 ? y1 : upper) : you.y > 1.7 ? upper : 0)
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
      shine.dispose()
      stone.tilt.dispose()
      paper.dispose()
      picture.map.dispose()
      top.dispose()
      for (const q of [pylons, rings, ground]) q.dispose()
    },
    // For tests in the browser.
    test: { pylons, rings, relief, hall, below, stairs, way, climb, gate, shiny, parts },
  }
}

// On the end wall the light of both rows arrives from the front.
function endLight(x, y, z, nx, ny, nz, out) {
  if (z < -half + 0.2 && nz > 0.5 && abs(x) < 4.4) {
    const near = (s) => 1 / (hypot(s * 3.6 - x, 2.95 - y) + 0.9)
    const e = 0.3 + 0.52 * (near(1) + near(-1)) + 0.1 * soft(0, 4.5, y)
    out[0] = e * 0.985
    out[1] = e
    out[2] = e
    return
  }
  // The pale face around the arch to the painted hall: both rows shine along it.
  if (z > half - 0.02 && nz < -0.5 && abs(x) < 5.8) {
    out[0] = out[1] = out[2] = 0.46 + 0.2 * soft(1, 2.8, y)
    return
  }
  hallLight(x, y, z, nx, ny, nz, out)
}

// The list of the stations, white on the dark lintel, leaning with it.
function lintelList(k, paint, m, s, z) {
  const key = 'list' + s
  m[key] ??= paint.lit({ roughness: 0.55, mirror: 0.6, map: painted(512, 128, (g, W, H) => {
    g.fillStyle = '#83878a'
    g.fillRect(0, 0, W, H)
    g.fillStyle = '#e9ebe8'
    g.textAlign = 'center'
    const rows = s > 0
      ? ['ԴԵՊԻ ԿԱՅԱՐԱՆՆԵՐ', 'ՀԱՆՐԱՊԵՏՈՒԹՅԱՆ ՀՐԱՊԱՐԱԿ · ԶՈՐԱՎԱՐ ԱՆԴՐԱՆԻԿ', 'ՍԱՍՈՒՆՑԻ ԴԱՎԻԹ · ԳՈՐԾԱՐԱՆԱՅԻՆ · ՇԵՆԳԱՎԻԹ', 'ԳԱՐԵԳԻՆ ՆԺԴԵՀԻ ՀՐԱՊԱՐԱԿ']
      : ['ԴԵՊԻ ԿԱՅԱՐԱՆՆԵՐ', 'ՄԱՐՇԱԼ ԲԱՂՐԱՄՅԱՆ', 'ԲԱՐԵԿԱՄՈՒԹՅՈՒՆ']
    rows.forEach((text, i) => {
      g.font = `${i ? 500 : 700} ${H * 0.17}px "Noto Sans Armenian","Inter",sans-serif`
      g.fillText(text, W / 2, H * (s > 0 ? 0.2 : 0.29) + i * H * 0.22, W * 0.96)
    })
  }, { repeat: false }) })
  const lo = 2.28, hi = 2.72, x = (y) => bend(inner, y) - 0.012, w = 0.86
  // Read from the hall: its left end lies at the reader's left.
  k.add(m[key], pane([[s * x(lo), lo, z - s * w], [s * x(lo), lo, z + s * w], [s * x(hi), hi, z + s * w], [s * x(hi), hi, z - s * w]], { nu: 3, nv: 1, to: [-s, 0, 0] }))
}
