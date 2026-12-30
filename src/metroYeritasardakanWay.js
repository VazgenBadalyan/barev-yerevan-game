// The way between the street and the platforms of Yeritasardakan: the painted hall with two
// flights of stairs, the corridor that bends, the foot of the escalators and the round gate
// hall under the slanted glass tube.
//
// All three parts go along one line: from the arch of the platform hall (z 50) towards +z,
// round a quarter of a circle, and then towards +x up to the street.
import * as T from 'three'
import { phone } from './engine.js'
import { painted } from './outingKit.js'
import { haze, halos, mix, pane, skin, soft } from './metroPylonKit.js'

const { PI, abs, hypot, max, min, sin, cos, sqrt, asin, atan2 } = Math
const step = 0.16, tread = 0.32, count = 11
export const upper = 2 * count * step
const flight = [52.4, 52.4 + count * tread, 58.2, 58.2 + count * tread], end = 67
const W = 5.4, eaves = 6.8, top = 8.3, roofR = (W * W + (top - eaves) ** 2) / (2 * (top - eaves))
const level = (z) => (z < flight[0] ? 0 : z < flight[1] ? ((z - flight[0]) / (flight[1] - flight[0])) * (upper / 2) : z < flight[2] ? upper / 2 : z < flight[3] ? upper / 2 + ((z - flight[2]) / (flight[3] - flight[2])) * (upper / 2) : upper)
// The vault over the stairs, with rings like those of the hall.
const roofAt = (x, z) => {
  const q = ((((z - 50) / 3.4) % 1) + 1) % 1, ring = q < 0.6 ? sqrt(max(0, 1 - max(0, 1 - q / 0.05) ** 2)) * soft(0, 0.02, 0.6 - q) : 0
  return top - roofR + sqrt(roofR * roofR - x * x) - 0.11 * ring * (1 - soft(4.6, 5.4, abs(x)) * 0.6)
}
// Walks along a list of points.
const along = (list) => (t) => {
  const q = max(0, min(list.length - 1.00001, t * (list.length - 1))), i = Math.floor(q)
  return list[i].map((v, j) => mix(v, list[i + 1][j], q - i))
}
// Where a ray from (0, y0) leaves the room: at the side walls or under the vault.
function edgeOf(y0, dx, dy, roof) {
  let lo = 0, hi = 14
  for (let i = 0; i < 22; i++) {
    const q = (lo + hi) / 2, x = dx * q, y = y0 + dy * q
    if (abs(x) > W || y > roof(min(W, abs(x)))) hi = q
    else lo = q
  }
  return [dx * lo, y0 + dy * lo]
}

// ------------------------------------------------------------------ the painted hall
export function corner({ k, m, parts, plan, picture, arch, z0 }) {
  const { gloss, metal } = parts.materials, arcs = phone ? 14 : 28
  // The outline of the platform hall's vault, from its left foot to its right one, with the
  // direction outwards: [x, y, nx, ny].
  const outline = []
  for (const y of [1, 1.4, 1.85, 2.3, 2.8]) outline.push([-arch.bend(arch.inner, y), y, -1, 0])
  // Also the two rays that go right into the corners under the vault.
  const into = atan2(eaves + 0.1 - arch.axis, W), turns = [into, PI - into, ...Array.from({ length: arcs + 1 }, (_, i) => mix(PI - arch.a0 - 0.02, arch.a0 + 0.02, i / arcs))].sort((a, b) => b - a)
  for (const a of turns) {
    outline.push([arch.R * cos(a), arch.axis + arch.R * sin(a), cos(a), sin(a)])
  }
  for (const y of [2.8, 2.3, 1.85, 1.4, 1]) outline.push([arch.bend(arch.inner, y), y, 1, 0])
  const at = along(outline), us = outline.map((_, i) => i / (outline.length - 1)), fat = 0.72, out = 0.32
  // A thick cream roll round the arch.
  k.add(m.plaster, skin((u, v) => {
    const [x, y, nx, ny] = at(u), q = (v * PI) / 2
    return [x + nx * fat * (1 - cos(q)), y + ny * fat * (1 - cos(q)), z0 + out * sin(q)]
  }, 0, 0, { us, vs: phone ? [0, 0.5, 1] : [0, 0.2, 0.4, 0.6, 0.8, 1], to: [0, -0.2, 1] }), 0, 0, 0, { colour: 0xe6dcb2 })
  k.add(m.plaster, skin((u, v) => {
    const [x, y, nx, ny] = at(u)
    return [x + nx * fat, y + ny * fat, z0 + out * (1 - v)]
  }, 0, 1, { us, to: [0, 1, 0] }), 0, 0, 0, { colour: 0xb9ae88 })
  // The picture round it. Every point of the roll belongs to one at the edge of the wall.
  const front = z0 + 0.05, roof = (x) => roofAt(x, front) + 0.02
  const far = us.map((u) => {
    const [x, y] = at(u), s = Math.sign(x) || 1
    if (y < 2.85) return [s * W, mix(1, 3.45, (y - 1) / 1.8)]
    const l = hypot(x, y - arch.axis)
    return edgeOf(arch.axis, x / l, (y - arch.axis) / l, roof)
  }), farAt = along(far)
  k.add(m.picture, skin((u, v) => {
    const [x, y, nx, ny] = at(u), [a, b] = farAt(u)
    return [mix(x + nx * fat, a, v), mix(y + ny * fat, b, v), front]
  }, 0, 5, { us, to: [0, 0, 1], uv: (u, v) => {
    const [x, y, nx, ny] = at(u), [a, b] = farAt(u)
    return picture.at(1, (mix(x + nx * fat, a, v) + W) / (2 * W), mix(y + ny * fat, b, v) / 8.4)
  } }))
  for (const s of [-1, 1]) {
    // Stone feet under the ends of the roll.
    k.box(m.marble, s * (4.02 + W) / 2, 0.52, z0 + 0.24, W - 4.02, 1.04, 0.48, { size: 3.1, cut: 0.5, colour: 0xd9d3bd })
    // The long walls. Left goes away from you, right comes back.
    const x = s * W, strip = s < 0 ? 0 : 2
    k.add(m.picture, skin((u, v) => [x, v * eaves, mix(z0, end, u)], phone ? 10 : 20, phone ? 5 : 9, { to: [-s, 0, 0], uv: (u, v) => picture.at(strip, s < 0 ? 1 - u : u, v) }))
    plan.wall(s * (W + 0.2), (z0 + end) / 2, 0.4, end - z0, { h: 9 })
    plan.wall(s * 4.9, z0 + 0.25, 1.7, 0.5, { h: 3 })
    // Tubes under the vault, one after the other, a little off the wall.
    k.box(m.lintel, s * (W - 0.13), eaves - 0.02, (z0 + end) / 2, 0.26, 0.05, end - z0 - 0.1, { colour: 0xc9ccca, cut: 1.5 })
    const n = 10, long = (end - z0 - 0.8) / n
    for (let i = 0; i < n; i++) {
      const z = z0 + 0.4 + (i + 0.5) * long
      k.rod(gloss, s * (W - 0.12), eaves - 0.13, z - long / 2 + 0.05, s * (W - 0.12), eaves - 0.13, z + long / 2 - 0.05, 0.03, { colour: 0xf4faff, glow: 9, sides: 6 })
      if (i % 2) k.lamp(s * 3, 5.1, z - long / 2, { long: 2 * long, ry: PI / 2, power: 0.42, colour: 0xe9f5ff, reach: 14 })
    }
  }
  // The vault.
  const zs = []
  for (let z = z0; z < end - 0.01; z += 3.4) for (const q of phone ? [0, 0.05, 0.59, 0.62] : [0, 0.015, 0.05, 0.3, 0.585, 0.6, 0.62, 0.8]) if (z + q * 3.4 < end) zs.push(z + q * 3.4)
  zs.push(end)
  k.add(m.plaster, skin((u, v) => [mix(-W, W, u), roofAt(mix(-W, W, u), v), v], phone ? 10 : 22, 0, { vs: zs, to: [0, -1, 0], uv: (u, v) => [u * 3, v / 3.6] }), 0, 0, 0, { colour: 0xdfe4e4 })
  plan.wall(0, (z0 + end) / 2, 2 * W, end - z0, { y: 7.9, h: 1 })

  // ---------------------------------------------------------------- the stairs
  const M = 3.333, half = 3.3, deep = 0xe0e1e4
  const flat = (stuff, x, za, zb, y, colour, cut = 0.8) => k.add(stuff, pane([[-x, y, zb], [x, y, zb], [x, y, za], [-x, y, za]], { cut, to: [0, 1, 0], uv: [[zb / M, -x / M], [zb / M, x / M], [za / M, x / M], [za / M, -x / M]] }), 0, 0, 0, { colour })
  flat(m.floor, W, z0, flight[0], 0)
  flat(m.steps, half, flight[1], flight[2], upper / 2, deep)
  flat(m.floor, W, flight[3], end, upper)
  for (const [f, y0] of [[0, 0], [2, upper / 2]]) {
    for (let i = 0; i < count; i++) {
      const z = flight[f] + i * tread, y = y0 + i * step
      k.add(m.steps, pane([[-half, y, z], [half, y, z], [half, y + step, z], [-half, y + step, z]], { nu: 4, nv: 1, to: [0, 0, -1] }), 0, 0, 0, { colour: 0xffffff, size: M })
      if (i < count - 1) k.add(m.steps, pane([[-half, y + step, z + tread], [half, y + step, z + tread], [half, y + step, z], [-half, y + step, z]], { nu: 4, nv: 1, to: [0, 1, 0] }), 0, 0, 0, { colour: deep, size: M })
      // The worn front edge.
      k.box(m.steps, 0, y + step - 0.012, z - 0.008, 2 * half, 0.026, 0.03, { colour: 0xc9c9c6, size: M, cut: 2 })
    }
    plan.slope(0, (flight[f] + flight[f + 1]) / 2, 2 * half + 0.1, flight[f + 1] - flight[f], y0, y0 + upper / 2)
  }
  plan.floor(0, (z0 + flight[0]) / 2, 2 * W, flight[0] - z0 + 0.06)
  plan.floor(0, (flight[1] + flight[2]) / 2, 2 * half + 0.1, flight[2] - flight[1] + 0.06, upper / 2)
  plan.floor(0, (flight[3] + end) / 2, 2 * W, end - flight[3] + 0.06, upper)

  // Low walls of stone beside the stairs; behind them a sill in front of the painting.
  const marks = [52.1, ...flight, 62.2], high = 0.98, wide = 0.62
  for (const s of [-1, 1]) {
    for (let i = 0; i + 1 < marks.length; i++) {
      const a = marks[i], b = marks[i + 1], ya = level(a), yb = level(b), x0 = s * half, x1 = s * (half + wide), x2 = s * W
      const face = (p, stuff, colour, to, cut = 0.6) => k.add(stuff, pane(p, { cut, to }), 0, 0, 0, { colour, size: 3.1 })
      face([[x0, ya - 0.2, a], [x0, yb - 0.2, b], [x0, yb + high, b], [x0, ya + high, a]], m.marble, 0xd6d0ba, [-s, 0, 0])
      face([[x0 - s * 0.03, ya + high, a], [x0 - s * 0.03, yb + high, b], [x1, yb + high, b], [x1, ya + high, a]], m.marble, 0xc9c4b2, [0, 1, 0])
      face([[x0 - s * 0.03, ya + high - 0.09, a], [x0 - s * 0.03, yb + high - 0.09, b], [x0 - s * 0.03, yb + high, b], [x0 - s * 0.03, ya + high, a]], m.marble, 0xe6dfca, [-s, 0, 0])
      face([[x1, ya + high - 0.34, a], [x1, yb + high - 0.34, b], [x1, yb + high, b], [x1, ya + high, a]], m.marble, 0x9c9784, [s, 0, 0])
      face([[x1, ya + high - 0.34, a], [x1, yb + high - 0.34, b], [x2, yb + high - 0.34, b], [x2, ya + high - 0.34, a]], m.lintel, 0x585a55, [0, 1, 0])
      for (let z = a; z < b - 0.01; z += 0.9) {
        const c = min(b, z + 0.9), y = (level(z) + level(c)) / 2
        plan.wall(s * (half + W) / 2, (z + c) / 2, W - half, c - z, { y: y - 1, h: 1 + high + (level(c) - level(z)) / 2, clear: true })
      }
    }
    for (const [z, to] of [[marks[0], -1], [marks[5], 1]]) {
      const y = level(z)
      k.add(m.marble, pane([[s * (half - 0.03), y, z], [s * (half + wide), y, z], [s * (half + wide), y + high, z], [s * (half - 0.03), y + high, z]], { cut: 0.5, to: [0, 0, to] }), 0, 0, 0, { colour: 0xd9d3bd, size: 3.1 })
      k.add(m.marble, pane([[s * (half + wide), y, z], [s * W, y, z], [s * W, y + high - 0.34, z], [s * (half + wide), y + high - 0.34, z]], { cut: 0.5, to: [0, 0, to] }), 0, 0, 0, { colour: 0xb9b39e, size: 3.1 })
    }
  }
  // At their foot a yellow coffee machine on the left, a dark one for drinks on the right.
  coffee(k, m, parts, plan, -3.78, 51.6)
  parts.vending(k, { x: 3.78, z: 51.62, yaw: 0, kind: 'dark' })
  k.lamp(0, 4.4, 50.7, { power: 0.6, colour: 0xeef4f6, reach: 9 })
  k.lamp(0, 3.6, 56, { power: 0.5, colour: 0xeaf2f4, reach: 9 })

  // The wall towards the corridor, white round its mouth.
  const mouth = mouthOf(upper), mu = mouth.map((_, i) => i / (mouth.length - 1)), ma = along(mouth), lim = (x) => roofAt(x, end - 0.01) + 0.03
  const rim = along(mouth.map(([x, y]) => {
    const s = Math.sign(x) || 1, base = upper + 1.55
    if (y < base + 0.01) return [s * W, mix(upper, upper + 2.7, (y - upper) / 1.55)]
    const l = hypot(x, y - base)
    return edgeOf(base, x / l, (y - base) / l, lim)
  }))
  k.add(m.plaster, skin((u, v) => {
    const a = ma(u), b = rim(u)
    return [mix(a[0], b[0], v), mix(a[1], b[1], v), end - 0.02]
  }, 0, 4, { us: mu, to: [0, 0, -1], uv: (u, v) => [u * 3, v] }), 0, 0, 0, { colour: 0xe9ecea })
  for (const s of [-1, 1]) plan.wall(s * (2.55 + W) / 2, end + 0.15, W - 2.55, 0.4, { y: upper, h: 4 })
  parts.plate(k, { x: 0, y: upper + 3.62, z: end - 0.06, yaw: 0, kind: 'exit', glow: 1 })
}

function coffee(k, m, parts, plan, x, z) {
  const { gloss, metal } = parts.materials
  k.box(gloss, x, 0.92, z, 0.94, 1.76, 0.76, { colour: 0xe2aa16, soft: 0.03, cut: 0.6 })
  k.box(gloss, x, 0.05, z, 0.9, 0.1, 0.72, { colour: 0x25221d })
  k.box(gloss, x, 1.83, z, 0.98, 0.07, 0.8, { colour: 0xb7820f, cut: 0.6 })
  k.box(gloss, x + 0.1, 0.92, z - 0.385, 0.34, 0.34, 0.03, { colour: 0x1b1816 })
  k.box(metal, x + 0.1, 0.77, z - 0.4, 0.3, 0.02, 0.09, { colour: 0xb0aea6 })
  const draw = (g, W, H) => {
    g.fillStyle = '#e2aa16'
    g.fillRect(-9, -9, W + 18, H + 18)
    g.fillStyle = '#2a2016'
    g.beginPath()
    g.arc(W / 2, H / 2, W * 0.43, 0, 2 * PI)
    g.fill()
    g.fillStyle = '#e9b62a'
    g.fillRect(W * 0.32, H * 0.42, W * 0.3, H * 0.24)
    g.lineWidth = W * 0.045
    g.strokeStyle = '#e9b62a'
    g.beginPath()
    g.arc(W * 0.63, H * 0.52, W * 0.07, -PI / 2, PI / 2)
    g.stroke()
    for (const q of [0.4, 0.54]) {
      g.beginPath()
      g.moveTo(W * q, H * 0.37)
      g.quadraticCurveTo(W * (q + 0.05), H * 0.32, W * q, H * 0.25)
      g.stroke()
    }
    g.font = `700 ${H * 0.1}px "Noto Sans Armenian","Inter",sans-serif`
    g.textAlign = 'center'
    g.fillText('ՍՈՒՐՃ', W / 2, H * 0.79)
  }
  parts.board(k, { x: x - 0.02, y: 1.42, z: z - 0.384, yaw: 0, w: 0.52, h: 0.52, key: 'coffee', draw })
  parts.board(k, { x, y: 1.4, z: z + 0.384, yaw: PI, w: 0.6, h: 0.6, key: 'coffee', draw })
  parts.board(k, { x: x + 0.474, y: 1.3, z, yaw: PI / 2, w: 0.56, h: 0.56, key: 'coffee', draw })
  k.lamp(x + 0.1, 1.05, z - 0.75, { power: 0.05, colour: 0xffe2a8, reach: 2 })
  plan.wall(x, z, 0.94, 0.76, { h: 1.85, clear: true })
}

// ------------------------------------------------------------------ the corridor
// Its cut: upright stone, stone that leans outwards, a low white vault. From the left foot
// over the crown to the right foot, [across, up].
const dado = [[2.5, 0], [2.5, 0.8], [2.66, 1.55]], crownUp = 3.3
function mouthOf(y0) {
  const arcs = phone ? 10 : 18, list = []
  for (const [q, y] of dado) list.push([-q, y0 + y])
  for (let i = 1; i < arcs; i++) {
    const a = PI - (PI * i) / arcs
    list.push([2.66 * cos(a), y0 + 1.55 + (crownUp - 1.55) * sin(a)])
  }
  for (const [q, y] of [...dado].reverse()) list.push([q, y0 + y])
  return list
}
const Rb = 8.6, straight = 1.2, arcLong = (Rb * PI) / 2, last = 8.4, whole = straight + arcLong + last, zc = end + straight + Rb
// The middle line: s metres after the stairs → [x, z, direction x, direction z].
function line(s) {
  if (s < straight) return [0, end + s, 0, 1]
  if (s > straight + arcLong) return [Rb + s - straight - arcLong, zc, 1, 0]
  const a = (s - straight) / Rb
  return [Rb * (1 - cos(a)), end + straight + Rb * sin(a), sin(a), cos(a)]
}
const spot = (s, q, y) => {
  const [x, z, dx, dz] = line(s)
  return [x - dz * q, upper + y, z + dx * q]
}
export function corridor({ k, m, parts, plan }) {
  const { gloss, metal } = parts.materials, S = 3.1, M = 3.333, nx = phone ? 14 : 34, ss = Array.from({ length: nx + 1 }, (_, i) => i / nx), mid = line(whole / 2)
  const wave = (s) => 0.045 * cos((2 * PI * s) / 2.9)
  for (const e of [-1, 1]) {
    const inward = [mid[3] * e, 0, -mid[2] * e]
    for (const [[q0, y0], [q1, y1], colour] of [[dado[0], dado[1], 0xf4f3ec], [dado[1], dado[2], 0xe2e1d6]]) k.add(m.marble, skin((u, v) => spot(u * whole, e * mix(q0, q1, v), mix(y0, y1, v)), 0, 2, { us: ss, to: inward, uv: (u, v) => [(u * whole) / S, mix(y0, y1, v) / S] }), 0, 0, 0, { colour })
    k.add(m.lintel, skin((u, v) => spot(u * whole, e * (2.5 - 0.02), v * 0.1), 0, 1, { us: ss, to: inward }), 0, 0, 0, { colour: 0x474944 })
    // Walls for the feet, piece by piece along the bend.
    const n = 20
    for (let i = 0; i < n; i++) {
      const a = spot((whole * i) / n, e * 2.62, 0), b = spot((whole * (i + 1)) / n, e * 2.62, 0)
      plan.fence(a[0], a[2], b[0], b[2], { thick: 0.3, y: upper, h: 3.4 })
    }
  }
  const arcs = phone ? 9 : 18
  k.add(m.plaster, skin((u, v) => {
    const a = PI - PI * v, s = u * whole
    return spot(s, 2.66 * cos(a), 1.55 + (crownUp - 1.55 + wave(s)) * sin(a))
  }, 0, arcs, { us: ss, to: [0, -1, 0], uv: (u, v) => [(u * whole) / 3, v * 2] }), 0, 0, 0, { colour: 0xe6ebe8 })
  k.add(m.floor, skin((u, v) => spot(u * whole, mix(-2.55, 2.55, v), 0), 0, 6, { us: ss, to: [0, 1, 0], uv: (u, v) => {
    const [x, , z] = spot(u * whole, mix(-2.55, 2.55, v), 0)
    return [z / M, x / M]
  } }))
  for (let i = 0; i < 14; i++) {
    const s = (whole * (i + 0.5)) / 14, [x, z, dx, dz] = line(s)
    plan.floor(x, z, 5.7, whole / 14 + 0.9, upper, { turn: atan2(dx, dz) })
  }
  // One row of tubes along the crown.
  const tubes = 15
  for (let i = 0; i < tubes; i++) {
    const s0 = (whole * (i + 0.04)) / tubes, s1 = (whole * (i + 0.96)) / tubes, a = spot(s0, 0, 3.05), b = spot(s1, 0, 3.05), c = spot((s0 + s1) / 2, 0, 2.4)
    k.rod(gloss, ...a, ...b, 0.036, { colour: 0xf4fbf8, glow: 9, sides: 6 })
    k.rod(metal, a[0], a[1] + 0.075, a[2], b[0], b[1] + 0.075, b[2], 0.05, { colour: 0xcfd2cd, sides: 5 })
    k.lamp(c[0], c[1], c[2], { power: 0.2, colour: 0xe6f3ec, reach: 9 })
  }
  // Red flags in the straight part, a camera, two small doors, a poster.
  const flag = (g, w, h) => {
    g.fillStyle = '#b9211f'
    g.fillRect(-9, -9, w + 18, h + 18)
    g.fillStyle = '#fff'
    g.textAlign = 'center'
    g.font = `700 ${h * 0.24}px "Noto Sans Armenian","Inter",sans-serif`
    g.fillText('ԵՐԵՎԱՆԻ', w / 2, h * 0.36, w * 0.9)
    g.fillText('ՄԵՏՐՈ', w / 2, h * 0.68, w * 0.9)
  }
  for (let i = 0; i < 4; i++) {
    const x = Rb + 1 + i * 1.9
    for (const e of [-1, 1]) parts.board(k, { x: x + e * 0.012, y: upper + 2.62, z: zc, yaw: (e * PI) / 2, w: 0.82, h: 0.5, key: 'flag', draw: flag })
    for (const e of [-0.33, 0.33]) k.rod(metal, x, upper + 2.86, zc + e, x, upper + 3.22, zc + e, 0.006, { colour: 0x777777, sides: 4 })
  }
  const eye = spot(6.4, -2.1, 2.35), dir = line(6.4)
  parts.camera(k, { x: eye[0], y: eye[1], z: eye[2], yaw: atan2(-dir[2], dir[3]) })
  for (const [s, e] of [[3.2, 1], [11.5, -1]]) {
    const p = spot(s, e * 2.47, 0.98), d = line(s)
    parts.cabinet(k, { x: p[0], y: p[1], z: p[2], yaw: atan2(d[3] * e, d[2] * e), w: 0.84, h: 1.9 })
  }
  parts.poster(k, { x: Rb + 4.4, y: upper + 1.02, z: zc - 2.47, yaw: PI, w: 1.9, h: 1.2, kind: 3, frame: 0x8e8f8c })
  parts.plate(k, { x: Rb + 0.6, y: upper + 2.5, z: zc, yaw: -PI / 2, kind: 'exit', glow: 1 })

  // ---------------------------------------------------------------- the foot of the escalators
  const x0 = Rb + last, long = 7.6, x1 = x0 + long, R = 3.5, axis = 1, side = 3.5, turn = { ry: -PI / 2 }, high = 2.05
  k.into(x0, upper, zc, turn)
  const b0 = asin((high - 0.05 - axis) / (R + 0.03)), roof = Array.from({ length: 21 }, (_, i) => {
    const a = mix(b0, PI - b0, i / 20)
    return [(R + 0.03) * cos(a), axis + (R + 0.03) * sin(a)]
  })
  k.pull(m.plaster, roof, -long - 0.6, 0, { smooth: true, inward: true, size: 3, colour: 0xf3f4f1, cut: 1 })
  for (const s of [-1, 1]) {
    k.box(m.marble, s * (side + 0.02), high / 2, -long / 2, 0.14, high, long, { size: S, colour: 0xf0e4c4, cut: 0.7 })
    k.box(m.marble, s * (side - 0.02), high + 0.02, -long / 2, 0.26, 0.05, long, { size: S, colour: 0xf4ead0, cut: 1 })
    k.box(m.lintel, s * (side - 0.06), 0.06, -long / 2, 0.03, 0.12, long, { colour: 0x4c4b46, cut: 1 })
    for (let i = 0; i < 4; i++) k.rod(gloss, s * 1.7, axis + sqrt(R * R - 2.89) - 0.05, -0.5 - i * 1.8, s * 1.7, axis + sqrt(R * R - 2.89) - 0.05, -2.2 - i * 1.8, 0.025, { colour: 0xf4f8ff, glow: 2.6 })
    k.lamp(s * 1.6, 3.7, -long / 2, { long: 6.6, ry: PI / 2, power: 0.62, colour: 0xf4f6ff })
  }
  // The end of the corridor seen from here: a white wall round its mouth, with a thick edge.
  const mouth = mouthOf(0), mu = mouth.map((_, i) => i / (mouth.length - 1)), ma = along(mouth), base = 1.55
  const wide = along(mouth.map(([x, y]) => {
    const s = Math.sign(x) || 1
    if (y < base + 0.01) return [s * side, mix(0, high, y / base)]
    const l = hypot(x, y - base), dx = x / l, dy = (y - base) / l, up = base - axis, b = up * dy, q = -b + sqrt(max(0, b * b - up * up + (R + 0.05) ** 2))
    return [dx * q, base + dy * q]
  }))
  k.add(m.plaster, skin((u, v) => {
    const a = ma(u), b = wide(u)
    return [mix(a[0], b[0], v), mix(a[1], b[1], v), -0.03]
  }, 0, 3, { us: mu, to: [0, 0, -1] }), 0, 0, 0, { colour: 0xeff0ec })
  k.add(m.plaster, skin((u, v) => {
    const [x, y] = ma(u), q = 1 + 0.045 * (v < 0.5 ? 0 : 1)
    return [x * q * 0.995, y > base ? base + (y - base) * q : y, -0.03 - 0.12 * (v < 0.5 ? v * 2 : 1)]
  }, 0, 0, { us: mu, vs: [0, 0.499, 1], to: [0, 0, -1] }), 0, 0, 0, { colour: 0xd8dad4 })
  k.out()
  const M2 = 3.333
  k.add(m.floor, pane([[x0, upper, zc + side], [x1, upper, zc + side], [x1, upper, zc - side], [x0, upper, zc - side]], { cut: 0.8, to: [0, 1, 0], uv: [[(zc + side) / M2, x0 / M2], [(zc + side) / M2, x1 / M2], [(zc - side) / M2, x1 / M2], [(zc - side) / M2, x0 / M2]] }))
  plan.floor((x0 + x1) / 2, zc, long + 0.1, 2 * side, upper)
  for (const s of [-1, 1]) {
    plan.wall((x0 + x1) / 2, zc + s * (side + 0.1), long + 0.4, 0.3, { y: upper, h: 4 })
    plan.wall(x0 + 0.1, zc + s * 3.05, 0.4, 0.95, { y: upper, h: 4 })
  }
  // The attendant's booth between the lanes, rails, an old brass dial in the wall.
  parts.booth(k, { x: x1 - 2.9, z: zc - 1.02, y: upper, yaw: -PI / 2, kind: 'red' })
  parts.barrier(k, { from: [x1 - 0.3, zc - 1.02], to: [x1 - 1.6, zc - 1.02], y: upper })
  parts.barrier(k, { from: [x1 - 0.3, zc + 1.02], to: [x1 - 1.9, zc + 1.02], y: upper })
  k.box(metal, x0 + 3.1, upper + 1.35, zc + side - 0.07, 0.56, 0.86, 0.04, { colour: 0x7a6a4c, cut: 1 })
  k.rod(metal, x0 + 3.1, upper + 1.42, zc + side - 0.08, x0 + 3.1, upper + 1.42, zc + side - 0.13, 0.2, { colour: 0x4c4436, sides: 20 })
  parts.hanging(k, { x: x1 - 0.4, y: upper + 2.85, z: zc, yaw: -PI / 2, w: 1.5, h: 0.44, lines: 'exit', back: [['ԴԵՊԻ ԳՆԱՑՔՆԵՐԸ', 0.3, '#1d1d1d', 700], ['To the trains', 0.2, '#1d1d1d', 500]], hang: 1.3 })
  return { x: x1, z: zc }
}

// ------------------------------------------------------------------ the gate hall
// A round white room. Its ceiling opens into the great tube that leans over the street and
// ends in a round glass with a white grid: here the day comes in.
export const funnelCut = 4.6
export function gateRoom({ heap, parts, paint, plan, gate, m, shine, shiny, x, y, z, ride }) {
  const { gloss, metal, glass } = parts.materials, k = heap({ seed: 25 }), X = x - 1.6, R = 7.7, fc = 6.2, low = 3.5, more = 1.7, doorAt = 13.25, doorWide = 3.05
  // Inside this frame: i to the right (+z), up, and −f forward (+x).
  k.into(X, y, z, { ry: -PI / 2 })

  k.lamp(0, 2.3, 1.2, { power: 0.42, colour: 0xf3f4f4, reach: 8 })
  // The wall over the escalators, the funnel behind it, and one thick white rib around.
  // The tunnel of the escalators ends funnelCut metres before their top; there it lies this much lower.
  const dip = ride.height(ride.run - funnelCut) - y, deep = funnelCut - 1.6
  const ring = 4, lip = 3.47, seat = 0.15, hw = sqrt(R * R - fc * fc), tall = low + more + 0.1
  k.add(m.plaster, skin((u, v) => {
    const a = u * PI, c = cos(a), s = sin(a), q = min(abs(c) > 1e-6 ? (hw + 0.05) / abs(c) : 1e9, s > 1e-6 ? (tall - seat) / s : 1e9)
    return [mix(ring, q, v) * c, seat + mix(ring, q, v) * s, 0]
  }, 0, 3, { us: [...Array.from({ length: 37 }, (_, i) => i / 36), atan2(tall - seat, hw + 0.05) / PI, 1 - atan2(tall - seat, hw + 0.05) / PI].sort((a, b) => a - b), to: [0, 0, -1] }), 0, 0, 0, { colour: 0xeef0ef })
  k.add(m.plaster, skin((u, v) => {
    const a = u * PI, r = mix(ring, lip, v), up = mix(seat, 1 + dip, v * v)
    return [r * cos(a), up + r * sin(a), v * deep]
  }, phone ? 16 : 30, 4, { to: [0, -1, 0] }), 0, 0, 0, { colour: 0xf3f4f3 })
  // The funnel ends a little inside the tunnel (3.5), and a narrow collar closes the step: two
  // arches with different corners would leave black dots between them.
  k.add(m.plaster, skin((u, v) => {
    const a = u * PI, r = mix(lip, 3.62, v)
    return [r * cos(a), 1 + dip + r * sin(a), deep]
  }, phone ? 16 : 30, 1, { to: [0, 0, 1] }), 0, 0, 0, { colour: 0xe9eae8 })
  for (const s of [-1, 1]) {
    // Its side ends along the same line as the funnel, or a black slit would be left.
    k.add(m.plaster, skin((u, v) => [s * mix(ring, lip, u), mix(-1.6, mix(seat, 1 + dip, u * u), v), u * deep], 4, 3, { to: [-s, 0, 0] }), 0, 0, 0, { colour: 0xe6e7e4 })
    k.box(m.plaster, s * (ring + 0.33), seat / 2, -0.3, 0.72, seat, 0.62, { colour: 0xe2e3e0 })
  }
  k.add(m.plaster, skin((u, v) => {
    const a = u * PI, b = v * PI, r = ring + 0.33 - 0.36 * cos(b)
    return [r * cos(a), seat + r * sin(a), -0.62 * max(0, sin(b)) ** 0.7]
  }, phone ? 18 : 36, phone ? 5 : 9, { to: [0, 0, -1] }), 0, 0, 0, { colour: 0xf7f8f7 })
  // The back of the rib's inner edge: from the steps below the daylight shone through there.
  k.add(m.plaster, skin((u, v) => {
    const a = u * PI, r = mix(ring - 0.03, ring + 0.1, v)
    return [r * cos(a), seat + r * sin(a), 0.004]
  }, phone ? 18 : 36, 1, { to: [0, 0, 1] }), 0, 0, 0, { colour: 0xe4e6e5 })

  // How high the ceiling lies: a looks back over the escalators at 0, to the doors at PI.
  const oc = 5.2, rise = (a) => low + more * (1 - soft(0, 1.15, abs(a > PI ? a - 2 * PI : a)))
  // The round wall: warm marble, white above. From the escalators to the doors on each side.
  const b0 = asin(hw / R), b1 = PI - asin(doorWide / R), n = phone ? 9 : 18
  for (const s of [-1, 1]) {
    const at = (t, up) => {
      const b = mix(b0, b1, t)
      return [s * R * sin(b), up, -(fc - R * cos(b))]
    }
    k.add(m.marble, skin((u, v) => at(u, 2.5 * v), n, 4, { to: [-s, 0, 0], uv: (u, v) => [(u * R * (b1 - b0)) / 3.1, (v * 2.5) / 3.1] }), 0, 0, 0, { colour: s < 0 ? 0xf4e2bd : 0xf0ece2 })
    k.add(m.plaster, skin((u, v) => {
      const p = at(u, 0)
      return at(u, mix(2.5, rise(atan2(abs(p[0]), oc + p[2])) + 0.12, v))
    }, n + 6, 2, { to: [-s, 0, 0] }), 0, 0, 0, { colour: 0xf0f1f0 })
    k.add(m.lintel, skin((u, v) => {
      const p = at(u, v * 0.12)
      return [p[0] * 0.997, p[1], p[2]]
    }, n, 1, { to: [-s, 0, 0] }), 0, 0, 0, { colour: 0x4c4b48 })
    for (let i = 0; i < 12; i++) {
      const p = at(i / 12, 0), q = at((i + 1) / 12, 0)
      plan.fence(X - p[2], z + p[0], X - q[2], z + q[0], { thick: 0.3, y, h: 4 })
    }
    plan.wall(X - 0.1, z + s * (3.25 + hw) / 2, 0.4, hw - 3.25 + 0.3, { y, h: 5 })
    plan.wall(X - 1.6, z + s * 3.7, 3.2, 0.4, { y: y - 2, h: 7 })
  }
  plan.wall(X - 0.1, z, 0.4, 7.4, { y: y + 4.1, h: 2 })

  // The ceiling round the opening.
  const wallPoint = (a) => {
    const dx = sin(a), df = -cos(a), b = df * (oc - fc), q = -b + sqrt(b * b - (oc - fc) ** 2 + R * R)
    const cut = df < -1e-6 ? min(q, oc / -df) : q
    return [dx * cut, oc + df * cut]
  }
  const holePoint = (a) => [5 * sin(a), max(0.35, oc - 5 * cos(a))]
  const turns = Array.from({ length: phone ? 33 : 57 }, (_, i, l = phone ? 32 : 56) => i / l)
  k.add(m.plaster, skin((u, v) => {
    const a = u * 2 * PI, p = holePoint(a), q = wallPoint(a)
    return [mix(p[0], q[0], v), rise(a), -mix(p[1], q[1], v)]
  }, 0, 4, { us: turns, to: [0, -1, 0] }), 0, 0, 0, { colour: 0xeceeee })
  // The tube itself: from the opening to the round glass, which stands square to its axis.
  const tilt = PI / 6, gf = 11.6, gy = 9.6, gr = 5
  k.add(m.plaster, skin((u, v) => {
    const a = u * 2 * PI, p = holePoint(a), up = gr * cos(a), q = [gr * sin(a), gf - sin(tilt) * up, gy + cos(tilt) * up], t = v < 0.08 ? 0 : (v - 0.08) / 0.92, w = v < 0.08 ? 0.3 * (v / 0.08) : 0.3 * (1 - t)
    return [mix(p[0], q[0], t), rise(a) * (1 - t) + q[2] * t + w, -mix(p[1], q[1], t)]
  }, 0, 0, { us: turns, vs: phone ? [0, 0.08, 0.4, 0.7, 1] : [0, 0.04, 0.08, 0.22, 0.4, 0.6, 0.8, 1], to: [0, 1, 0.5] }), 0, 0, 0, { colour: 0xf6f8f8 })
  k.into(0, gy, -gf, { rx: tilt })
  for (let i = -4; i <= 4; i++) {
    const g = i * 1.11, l = sqrt(max(0.2, gr * gr - g * g))
    k.box(gloss, g, 0, 0, 0.075, 2 * l, 0.1, { colour: 0xf2f4f3, cut: 2 })
    k.box(gloss, 0, g, 0.01, 2 * l, 0.075, 0.1, { colour: 0xf2f4f3, cut: 2 })
  }
  k.out()
  // Day: strongest under the glass.
  for (const [i, up, f, p] of [[0, 8.2, 10, 1.9], [-2.6, 7.4, 9, 1.1], [2.6, 7.4, 9, 1.1], [0, 5.2, 5.5, 0.55]]) k.lamp(i, up, -f, { power: p, colour: 0xe8f1ff, reach: 26 })
  // Tubes on the ceiling left and right.
  for (const s of [-1, 1]) for (const f of [4.2, 5.6, 7.4, 8.8]) {
    k.rod(gloss, s * 6.1, low - 0.06, -f, s * 6.1, low - 0.06, -f - 1.25, 0.024, { colour: 0xf4f8ff, glow: 2.6, sides: 6 })
    k.box(metal, s * 6.1, low - 0.015, -f - 0.62, 0.09, 0.05, 1.3, { colour: 0xdcdedb, cut: 3 })
  }
  for (const s of [-1, 1]) k.lamp(s * 6, low - 0.5, -7, { long: 6, ry: PI / 2, power: 0.45, colour: 0xf0f6ff, reach: 9 })

  // ---------------------------------------------------------------- the doors
  const dw = 0.98, doors = 6, frame = 0xb5b6b0
  k.box(gloss, 0, 2.5, -doorAt, 2 * doorWide + 0.3, 0.42, 0.14, { colour: 0x23221f, cut: 1 })
  k.box(m.plaster, 0, 3.12, -doorAt, 2 * doorWide + 0.5, 0.86, 0.1, { colour: 0xe4e5e1, cut: 0.8 })
  for (let i = 0; i <= doors; i++) k.box(metal, (i - doors / 2) * dw, 1.15, -doorAt, 0.07, 2.3, 0.1, { colour: frame, cut: 1 })
  for (let i = 0; i < doors; i++) {
    const c = (i - (doors - 1) / 2) * dw
    for (const h of [0.06, 1, 2.2]) k.box(metal, c, h, -doorAt, dw - 0.07, h === 1 ? 0.05 : 0.1, 0.05, { colour: frame, cut: 1 })
    k.box(glass, c, 1.15, -doorAt, dw - 0.1, 2.1, 0.012)
    k.rod(metal, c + dw * 0.32, 0.85, -doorAt + 0.07, c + dw * 0.32, 1.3, -doorAt + 0.07, 0.014, { colour: 0xe2e2de })
  }
  k.lamp(0, 1.6, -doorAt + 0.4, { long: 5, power: 0.8, colour: 0xf4eedd, reach: 9 })

  // A red kiosk with a cash machine at the right, looking at you.
  k.into(-5.35, 0, -9.3, { ry: 0.95 })
  k.box(gloss, 0, 1.6, 0.05, 2.7, 3.2, 1.1, { colour: 0xb3201d, cut: 0.7 })
  k.box(gloss, 0, 1.12, 0.61, 2.3, 1.9, 0.04, { colour: 0xe9e4e0, cut: 0.7 })
  k.box(metal, -0.55, 1.12, 0.65, 0.72, 1.6, 0.06, { colour: 0x8f9295, cut: 0.8 })
  k.box(gloss, -0.55, 1.42, 0.69, 0.42, 0.3, 0.02, { colour: 0x3f6f9c, glow: 0.7 })
  k.box(gloss, -0.55, 1.02, 0.7, 0.34, 0.16, 0.05, { colour: 0x2c2d2f })
  k.out()
  k.out()

  const place = (i, f) => [X + f, z + i]
  const [kx, kz] = place(-5.35, 9.3)
  plan.wall(kx, kz, 1.4, 2.8, { turn: 0.95, y, h: 3 })
  // The sign of the kiosk: its own front looks to local +z turned by 0.95.
  const wx = -5.35 + sin(0.95) * 0.63, wf = 9.3 - cos(0.95) * 0.63
  parts.board(k, { x: place(wx, wf)[0], y: y + 2.62, z: place(wx, wf)[1], yaw: atan2(-cos(0.95), -sin(0.95)), w: 2.3, h: 0.5, key: 'atm', draw(g, w, h) {
    g.fillStyle = '#b3201d'
    g.fillRect(-9, -9, w + 18, h + 18)
    g.fillStyle = '#fff'
    g.textAlign = 'center'
    g.font = `800 ${h * 0.5}px "Noto Sans Armenian","Inter",sans-serif`
    g.fillText('ԲԱՆԿՈՄԱՏ  ATM', w / 2, h * 0.52, w * 0.92)
  } })
  for (let i = 0; i < doors; i++) {
    const [a, b] = place((i - (doors - 1) / 2) * dw, doorAt - 0.03), into = i >= doors / 2
    parts.board(k, { x: a, y: y + 1.62, z: b, yaw: -PI / 2, w: 0.4, h: 0.19, key: into ? 'in' : 'out', draw(g, w, h) {
      g.fillStyle = into ? '#1f9a4c' : '#c1272d'
      g.fillRect(-9, -9, w + 18, h + 18)
      g.fillStyle = '#fff'
      g.font = `800 ${h * 0.6}px "Noto Sans Armenian","Inter",sans-serif`
      g.textAlign = 'center'
      g.fillText(into ? 'ՄՈՒՏՔ' : 'ԵԼՔ', w / 2, h * 0.54, w * 0.9)
    } })
  }
  plan.wall(X + doorAt + 0.3, z, 0.3, 7, { y, h: 5, clear: true })

  // Gates, the booth beside them, rails to both walls.
  const gf0 = 6.7, row = parts.gates(k, { x: X + gf0, z: z + 0.9, y, yaw: -PI / 2, count: 7 }), a = 0.9 + row.width / 2, b = 0.9 - row.width / 2
  parts.barrier(k, { from: place(a + 0.05, gf0), to: place(7.55, gf0), y })
  const booth = parts.booth(k, { x: X + gf0 - 0.1, z: z + b - 0.95, y, yaw: -PI / 2, kind: 'slats' })
  plan.wall(X + gf0, z + b - 0.2, 0.3, 0.6, { y, h: 1, clear: true })
  parts.barrier(k, { from: place(b - 1.75, gf0), to: place(-7.55, gf0), y })
  parts.vending(k, { x: X + 9.9, z: z + 5.95, y, yaw: PI + 0.55, kind: 'orange' })
  parts.ticketWindow(k, { x: X + 6.4, z: z + R - 0.12, y, yaw: 0, w: 1.7 })
  parts.poster(k, { x: X + 3.4, y: y + 1.55, z: z - 6.99, yaw: PI - 0.36, w: 1.9, h: 1.3, kind: 2 })
  parts.hanging(k, { x: X + gf0 + 0.2, y: y + 2.75, z: z + 1.4, yaw: -PI / 2, w: 1.3, h: 0.42, lines: 'exit', hang: 1.6 })
  parts.bin(k, { x: X + 12.4, z: z + 3.9, y })
  // The floor, open where the escalators arrive.
  const M = 3.333, lay = (f0, f1, i0, i1) => k.add(m.floor, pane([[X + f0, y, z + i1], [X + f1, y, z + i1], [X + f1, y, z + i0], [X + f0, y, z + i0]], { cut: 0.85, to: [0, 1, 0], uv: [[(z + i1) / M, (X + f0) / M], [(z + i1) / M, (X + f1) / M], [(z + i0) / M, (X + f1) / M], [(z + i0) / M, (X + f0) / M]] }), 0, 0, 0, { colour: new T.Color(1, 0.96, 0.92) })
  lay(1.6, doorAt + 1.4, -R, R)
  for (const s of [-1, 1]) lay(0, 1.6, s < 0 ? -R : 3.04, s < 0 ? -3.04 : R)
  plan.floor(X + (doorAt + 0.6) / 2, z, doorAt + 1.4, 2 * R + 0.4, y)

  for (const o of k.done(gate, { ambient: 0x7f858c, ground: 0.8 }).children) {
    if (o.material === m.floor) shiny.push(shine.watch(o))
    else o.layers.enable(3)
  }

  // Sky behind the glass, the sunken yard behind the doors.
  const sky = new T.Mesh(new T.CircleGeometry(gr + 0.4, 40), new T.MeshBasicMaterial({ map: skyPicture(), color: new T.Color(1.35, 1.38, 1.42), side: T.DoubleSide }))
  sky.position.set(X + gf + 0.35, y + gy + 0.2, z)
  sky.rotation.set(0, -PI / 2, 0)
  sky.rotateX(tilt)
  const yard = new T.Mesh(new T.PlaneGeometry(9, 4.6), new T.MeshBasicMaterial({ map: yardPicture(), color: 0xc4c8cc }))
  yard.position.set(X + doorAt + 2.4, y + 2, z)
  yard.rotation.y = -PI / 2
  const haze2 = halos([[X + gf - 0.6, y + gy - 0.3, z, 6.5]], { colour: 0xdce9ff, power: 0.16 })
  for (const o of [sky, yard, haze2]) {
    o.layers.enable(3)
    gate.add(o)
  }
  return {
    seat: booth.seat,
    entry: { x: X + 11.2, z, y, yaw: -PI / 2 },
    exit: { x: X + doorAt - 0.5, z, y },
    waiting: { x: X + 10.4, z: z - 3.4, y, yaw: 2.4 },
    dispose() {},
  }
}
const skyPicture = () => painted(512, 512, (g, W, H) => {
  const s = g.createLinearGradient(0, 0, 0, H)
  s.addColorStop(0, '#6f9fd0')
  s.addColorStop(0.7, '#b5d2e8')
  s.addColorStop(1, '#e4eef2')
  g.fillStyle = s
  g.fillRect(0, 0, W, H)
  g.drawImage(haze(256, 256, [255, 255, 255], (v) => 0.9 * soft(0.5, 0.7, v), { seed: 90, cells: [3, 4], octaves: 5 }), 0, 0, W, H)
}, { repeat: false })
// Out of focus: the steps up to Isahakyan Street, a wall of holey travertine, trees.
const yardPicture = () => painted(512, 256, (g, W, H) => {
  g.fillStyle = '#e6ecee'
  g.fillRect(0, 0, W, H)
  g.filter = 'blur(3px)'
  for (let i = 0; i < 26; i++) {
    g.fillStyle = ['#7f9150', '#94a35c', '#6a7c45', '#a9b377'][i % 4]
    g.beginPath()
    g.ellipse((i * 83) % W, H * 0.13 + ((i * 29) % 26), 34, 22, 0, 0, 2 * PI)
    g.fill()
  }
  g.fillStyle = '#b7ab92'
  g.fillRect(0, H * 0.26, W, H * 0.2)
  for (let i = 0; i < 10; i++) {
    const v = 172 - i * 5
    g.fillStyle = `rgb(${v},${v - 5},${v - 12})`
    g.fillRect(0, H * (0.46 + i * 0.044), W, H * 0.046)
    g.fillStyle = 'rgba(70,62,54,.5)'
    g.fillRect(0, H * (0.46 + i * 0.044), W, 2)
  }
  g.fillStyle = '#8f887c'
  g.fillRect(0, H * 0.9, W, H * 0.1)
  g.fillStyle = '#5b554c'
  for (const x of [120, 330]) g.fillRect(x, H * 0.3, 8, H * 0.6)
  g.filter = 'none'
}, { repeat: false })
