// The way out of Gortsaranain: a hall of red tuff with a round window over the escalators,
// at their foot a room with eight sides under the tracks, its flat dome on eight ribs with a
// lamp of crystals, and on two sides of it a round portal into a small stone yard.
import * as T from 'three'
import { dice, painted } from './outingKit.js'
import { escalatorSize } from './metroParts.js'
import { arch, dim, facing, field, laying } from './metroOpen.js'

const { PI, abs, floor, hypot, max, min, round, sin, cos, ceil } = Math
const deep = -7.22, top = -58.5, size = escalatorSize({ rise: -deep, lanes: 3 }), foot = top - size.run
// The round room: its middle, from there to each of the eight walls, where the dome begins.
const R = 8.4, face = foot + 0.75, C = face - R, spring = 3.75, side = 2 * R * Math.tan(PI / 8), corner = R / cos(PI / 8)
export const down = { deep, top, foot, far: -68.7, wall: 4.35, high: 3.45, middle: C, R, door: 12.3, end: 21 }

export async function gortsaranainGate({ heap, paint, plan, shaft, lower, parts, phone, set, stuff, night, step }) {
  const m = parts.materials, { tuff, stone, raw, slab } = stuff, { wall, high, far } = down
  const alu = '#e6e7e4', line = '#f6f8ff', red = '#a07868'
  const blocked = (x, z, w, d, more) => plan.wall(x, z, w, d, { y: deep, h: spring + 1, ...more })

  // ------------------------------------------------------------ the escalator hall
  {
    const k = heap({ seed: 41 }), pave = laying(k, stone, set.granite, 42)
    const lines = [-3.25, -1.1, 1.1, 3.25], Z = (-50 + far) / 2
    if (!night) k.lamp(0, 2.4, -48.2, { power: 2.2, colour: 0xeaf0f8, reach: 12 })
    for (const x of lines) k.lamp(x, high - 0.4, Z, { long: 17, ry: PI / 2, power: 0.42, colour: 0xf1f6ff, reach: 12 })
    for (const s of [-1, 1]) {
      facing(k, tuff, [[s * wall, deep, face - 0.5], [s * wall, deep, -49.9], [s * wall, high, -49.9], [s * wall, high, face - 0.5]], [-s, 0, 0], { colour: red, size: 4.8, cut: 1 })
      plan.wall(s * (wall + 0.35), (face - 50) / 2, 0.7, -50 - face, { y: deep, h: high - deep })
      k.box(stone, s * (wall - 0.03), 0.09, (-50 + top) / 2, 0.06, 0.18, -50 - top, { colour: '#4a4c50', size: 1.4 })
      // Beside the glass doors the wall comes in.
      facing(k, tuff, [[s * 1.7, 0, -50.05], [s * wall, 0, -50.05], [s * wall, high, -50.05], [s * 1.7, high, -50.05]], [0, 0, -1], { colour: red, size: 4.8 })
      plan.wall((s * (1.7 + wall)) / 2, -49.8, wall - 1.7, 0.4, { h: high })
      // Tubes that run down with the steps.
      const a = [top + 1.2, 2.0], b = [far + 1.4, -2.3], n = 6
      for (let i = 0; i < n; i++) {
        const p = (t) => [s * (wall - 0.06), a[1] + (b[1] - a[1]) * t, a[0] + (b[0] - a[0]) * t]
        k.rod(m.gloss, ...p((i + 0.04) / n), ...p((i + 0.96) / n), 0.03, { colour: line, glow: 2.4, sides: 6 })
        const [x, y, z] = p((i + 0.5) / n)
        k.lamp(x - s * 0.25, y, z, { power: 0.13, colour: 0xf1f6ff, reach: 6 })
      }
    }
    facing(k, tuff, [[-1.7, 2.65, -50.05], [1.7, 2.65, -50.05], [1.7, high, -50.05], [-1.7, high, -50.05]], [0, 0, -1], { colour: red, size: 4.8 })
    // The lower half, down to the round room, is as bright as the upper.
    for (const s of [-1, 1]) k.lamp(s * 2.9, -3.4, -72.6, { long: 6, ry: PI / 2, power: 2.6, colour: 0xf4f7ff, reach: 12 })
    // The ceiling: rows of hollows with eight sides in grey-green concrete.
    const nx = 6, nz = 13, cx = (wall * 2) / nx, cz = (-50.05 - far) / nz, green = '#74776f', up = 0.42
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const x = -wall + (i + 0.5) * cx, z = far + (j + 0.5) * cz, c = 0.36
      const ring = (f, y) => [[1, c], [c, 1], [-c, 1], [-1, c], [-1, -c], [-c, -1], [c, -1], [1, -c]].map(([a, b]) => [x + a * cx * f, y, z + b * cz * f])
      const low = ring(0.4, high), hi = ring(0.27, high + up), out = ring(0.5, high)
      for (let q = 0; q < 8; q++) {
        const s = (q + 1) % 8, mx = x - (low[q][0] + low[s][0]) / 2, mz = z - (low[q][2] + low[s][2]) / 2
        facing(k, raw, [low[q], low[s], hi[s], hi[q]], [mx, -0.3, mz], { colour: green, size: 2, cut: 9 })
        facing(k, raw, [out[q], out[s], low[s], low[q]], [0, -1, 0], { colour: green, size: 2, cut: 9 })
        if (q % 2 === 0) {
          // The little corner between the eight sides and the square.
          const e = [x + (q === 0 || q === 6 ? 1 : -1) * cx * 0.5, high, z + (q < 4 ? 1 : -1) * cz * 0.5]
          facing(k, raw, [out[q], out[s], e, e], [0, -1, 0], { colour: green, size: 2, cut: 9 })
        }
      }
      facing(k, raw, [hi[0], hi[1], hi[2], hi[7]], [0, -1, 0], { colour: '#686a63', size: 2, cut: 9 })
      facing(k, raw, [hi[7], hi[2], hi[3], hi[6]], [0, -1, 0], { colour: '#686a63', size: 2, cut: 9 })
      facing(k, raw, [hi[6], hi[3], hi[4], hi[5]], [0, -1, 0], { colour: '#686a63', size: 2, cut: 9 })
    }
    for (const x of lines) for (let z = -51.4; z > far + 1; z -= 2.6) {
      k.box(m.gloss, x, high - 0.04, z, 0.13, 0.07, 2.0, { colour: alu, cut: 3 })
      k.box(m.gloss, x, high - 0.09, z, 0.05, 0.04, 1.9, { colour: line, glow: 2.4, cut: 3 })
    }
    // The far wall with the round window and its cross of bars.
    const low = -1.7, r = 0.8, wy = 1.75
    const hole = Array.from({ length: 25 }, (_, i) => [r * cos((i * PI) / 12), wy + r * sin((i * PI) / 12)])
    const border = (a) => {
      const c = cos(a), s = sin(a), t = min(abs(c) > 1e-6 ? wall / abs(c) : 99, s > 1e-6 ? (high - wy) / s : s < -1e-6 ? (wy - low) / -s : 99)
      return [c * t, wy + s * t]
    }
    const marks = [...new Set([...hole.map((_, i) => (i * PI) / 12), Math.atan2(high - wy, wall), PI - Math.atan2(high - wy, wall), PI + Math.atan2(wy - low, wall), 2 * PI - Math.atan2(wy - low, wall)])].sort((a, b) => a - b)
    for (let i = 0; i + 1 < marks.length; i++) {
      const [a, b] = [marks[i], marks[i + 1]], p = border(a + 1e-5), q = border(b - 1e-5)
      facing(k, tuff, [[r * cos(a), wy + r * sin(a), far], [p[0], p[1], far], [q[0], q[1], far], [r * cos(b), wy + r * sin(b), far]], [0, 0, 1], { colour: '#8d6a5c', size: 4.8, cut: 1 })
      facing(k, tuff, [[r * cos(a), wy + r * sin(a), far], [r * cos(b), wy + r * sin(b), far], [r * cos(b), wy + r * sin(b), far - 0.35], [r * cos(a), wy + r * sin(a), far - 0.35]], [-cos(a), -sin(a), 0], { colour: '#b9826a', size: 4.8 })
    }
    k.add(m.gloss, new T.CircleGeometry(r + 0.02, 28), 0, wy, far - 0.33, { colour: night ? '#26324a' : '#f3f7ff', glow: night ? 0.9 : 2.2 })
    for (const s of [-1, 1]) for (const o of [-0.09, 0.09]) if (s > 0) {
      k.box(m.metal, o * 1.6, wy, far - 0.26, 0.035, r * 2, 0.03, { colour: '#2d2a28' })
      k.box(m.metal, 0, wy + o * 1.6, far - 0.26, r * 2, 0.035, 0.03, { colour: '#2d2a28' })
    }
    for (const x of [-0.47, 0.47]) k.box(m.metal, x, wy, far - 0.27, 0.02, 1.3, 0.02, { colour: '#2d2a28' }).box(m.metal, 0, wy + x, far - 0.27, 1.3, 0.02, 0.02, { colour: '#2d2a28' })
    plan.wall(0, far - 0.3, wall * 2, 0.6, { y: low, h: high - low })
    await step(0.72)
    // Under it the ceiling follows the steps down to the arch of the round room.
    facing(k, raw, [[-wall, low, far], [wall, low, far], [wall, deep + 3.35, face - 0.6], [-wall, deep + 3.35, face - 0.6]], [0, -1, 0], { colour: '#a19c8e', cut: 1 })
    pave.floor(-wall, wall, top, -49.9, 0, { long: 0.8, deep: 0.4, tone: () => 'x', paint: (n, roll) => ['#5c5f63', '#56595c', '#626568', '#5a5a5b'][floor(roll() * 4)] })
    pave.done()
    // Glass doors to the platform: two wings stand open, side panes closed.
    for (const x of [-1.66, -0.86, 0.86, 1.66]) k.box(m.gloss, x, 1.32, -49.95, 0.08, 2.64, 0.09, { colour: alu, cut: 3 })
    k.box(m.gloss, 0, 2.2, -49.95, 3.4, 0.08, 0.09, { colour: alu, cut: 3 })
    k.box(m.gloss, 0, 2.62, -49.95, 3.4, 0.07, 0.09, { colour: alu, cut: 3 })
    k.box(m.glass, 0, 2.41, -49.95, 3.3, 0.36, 0.014, { cut: 9 })
    for (const s of [-1, 1]) {
      k.box(m.glass, s * 1.26, 1.14, -49.95, 0.74, 2.05, 0.014, { cut: 9 })
      k.box(m.gloss, s * 1.26, 0.1, -49.95, 0.8, 0.18, 0.05, { colour: alu })
      plan.wall(s * 1.27, -49.95, 0.86, 0.16, { h: 2.6, clear: true })
      const a = s * 1.34
      k.into(s * 0.84, 0, -49.95, a)
      for (const [dx, y, w, h] of [[-0.04 * s, 1.1, 0.07, 2.16], [-0.78 * s, 1.1, 0.07, 2.16], [-0.41 * s, 0.1, 0.78, 0.17], [-0.41 * s, 2.14, 0.78, 0.07]]) k.box(m.gloss, dx, y, 0, w, h, 0.045, { colour: alu, cut: 3 })
      k.box(m.glass, -0.41 * s, 1.12, 0, 0.68, 1.95, 0.014, { cut: 9 })
      k.out()
      plan.wall(s * 0.84 - (Math.cos(a) * s * 0.8) / 2, -49.95 + (Math.sin(a) * s * 0.8) / 2, 0.8, 0.07, { turn: a, h: 2.2, clear: true })
    }
    k.escalator = parts.escalator(k, { x: 0, z: foot, y: deep, yaw: PI, rise: -deep, lanes: ['down', 'up', 'up'], panel: 0x2a2927, deck: 0x34322f, lamps: null, vault: false })
    // Slopes of dark granite between the outer handrails and the walls.
    const inner = size.width / 2, h = (z) => k.escalator.height(z - foot), n = 14
    for (const s of [-1, 1]) {
      // Behind the end of the handrail there is a corner nobody comes out of again.
      plan.wall(s * 3.7, -75.75, 1.3, 0.5, { y: deep, h: 4.7 })
      for (let i = 0; i < n; i++) {
        const at = (q) => foot - 0.3 + ((size.run + 0.6) * q) / n, Y = (z) => h(min(top, max(foot, z))) + 0.86, a = s * (inner - 0.05), b = s * wall
        facing(k, stone, [[a, Y(at(i)), at(i)], [b, Y(at(i)), at(i)], [b, Y(at(i + 1)), at(i + 1)], [a, Y(at(i + 1)), at(i + 1)]], [0, 1, 0], { colour: '#5d5f61', size: 1.4 })
      }
      for (const [z, y] of [[foot - 0.3, deep], [top + 0.3, 0]]) {
        k.box(stone, (s * (inner + wall)) / 2, y + 0.43, z, wall - inner, 0.86, 0.06, { colour: '#5d5f61', size: 1.4 })
        // Nothing may show between the round end of the handrail and this stone.
        k.box(stone, s * inner, y + 0.39, z + (y ? 0.7 : -0.7), 0.9, 0.78, 0.05, { colour: '#2b2c2e', size: 1.4 })
        k.box(stone, s * (inner + 0.04), y + 0.42, z + (y ? 0.6 : -0.6), 0.05, 0.84, 1.2, { colour: '#5d5f61', size: 1.4 })
        plan.wall((s * (inner + wall)) / 2, z, wall - inner, 0.3, { y, h: 1.1, clear: true })
      }
    }
    parts.plate(k, { x: 0, y: 2.75, z: -61, yaw: PI, kind: 'rules' })
    parts.camera(k, { x: -1.2, y: high - 0.1, z: -53, yaw: 0 })
    parts.cabinet(k, { x: -wall, y: 1.3, z: -54, yaw: PI / 2, w: 0.6, h: 0.8, kind: 'fire' })
    k.done(shaft, { ambient: night ? 0x262523 : 0x34312e, corners: false })
    await step(0.8)
  }
  plan.floor(0, (-49.9 + top) / 2, wall * 2, -49.9 - top)

  // ------------------------------------------------------------ the room with eight sides
  const people = []
  {
    const k = heap({ seed: 43 }), pave = laying(k, stone, set.granite, 44), Y = deep + spring, peak = -1.98
    // The bunch of crystals, bowls of light on the pillars, tubes in the niches, and what
    // falls in from the escalators and through the portals.
    k.lamp(0, deep + 3.7, C, { power: 2.9, colour: 0xffe6c2, reach: 18 })
    k.lamp(0, deep + 0.2, C, { power: 2.0, colour: 0xf0dcc0, reach: 15 })
    k.lamp(0, -3.4, foot + 3.6, { long: 5, power: 1.5, colour: 0xf1f6ff, reach: 11 })
    if (!night) for (const s of [-1, 1]) k.lamp(s * 11, deep + 1.8, C, { power: 1.5, colour: 0xe8effa, reach: 9 })
    const angle = (i) => (i * PI) / 4, local = (i, u, z) => {
      const ry = angle(i) + PI
      return [R * sin(angle(i)) + u * cos(ry) + z * sin(ry), C + R * cos(angle(i)) - u * sin(ry) + z * cos(ry), ry]
    }
    const solid = (i, u, z, w, d, more) => {
      const [x, zz, ry] = local(i, u, z)
      blocked(x, zz, w, d, { turn: ry, ...more })
    }
    const opening = (i) => (i === 0 ? { r: 3.13, spring: 0.25, deep: 0.6 } : i % 4 === 2 ? { r: 2.55, spring: 0.4, deep: 0.8 } : { r: 2.35, spring: 0.25, deep: 1.1 })
    for (let i = 0; i < 8; i++) {
      const o = opening(i), [x, z, ry] = local(i, 0, 0)
      k.into(x, deep, z, ry)
      arch(k, tuff, { w: side, h: spring, r: o.r, spring: o.spring, deep: o.deep, colour: '#9f7362', inner: '#8f6655', shift: i * 1.7 })
      // A dark foot all along, and a plain moulding where the dome begins.
      for (const s of [-1, 1]) k.box(stone, s * (side / 2 + o.r) / 2, 0.09, 0.02, side / 2 - o.r, 0.18, 0.04, { colour: '#45474b', size: 1.4 })
      k.box(raw, 0, spring - 0.05, 0.07, side + 0.05, 0.13, 0.14, { colour: '#9c7a63', size: 2 })
      if (i % 2 || i === 4) {
        // A niche: a dark back wall, and one tube in its top.
        facing(k, tuff, [[-o.r, 0, -o.deep], [o.r, 0, -o.deep], [o.r, 3, -o.deep], [-o.r, 3, -o.deep]], [0, 0, 1], { colour: '#7a5142', cut: 0.8, size: 4.8 })
        solid(i, 0, -o.deep - 0.2, o.r * 2, 0.4)
        k.box(m.gloss, 0, o.spring + o.r - 0.14, -o.deep + 0.2, 1.3, 0.05, 0.06, { colour: line, glow: i === 4 ? 2.2 : 1.4 })
        const [lx, lz, turn] = local(i, 0, -o.deep + 0.5)
        k.lamp(lx, deep + o.spring + o.r - 0.4, lz, { long: 1.2, ry: turn, power: 0.45, colour: 0xf4f6f4, reach: 4.5 })
      }
      k.out()
      for (const s of [-1, 1]) solid(i, (s * (side / 2 + o.r)) / 2, -0.55, side / 2 - o.r, 1.1)
      // Bowls of milk glass, two on every pillar.
      const pillar = local(i, side / 2 - 0.02, 0.12), hx = pillar[0], hz = pillar[1], out = hypot(hx, hz - C)
      for (const s of [-1, 1]) {
        const lx = hx + (s * 0.2 * (hz - C)) / out, lz = hz - (s * 0.2 * hx) / out
        k.add(m.gloss, new T.SphereGeometry(0.095, phone ? 8 : 12, phone ? 5 : 8), lx, deep + 2.72, lz, { colour: '#fff1cf', glow: 2.3, s: [1, 1.25, 1] })
        k.rod(m.metal, lx, deep + 2.52, lz, lx, deep + 2.62, lz, 0.05, { colour: '#8a6d3f', r1: 0.085, sides: 8 })
      }
      if (i % 2) k.lamp(hx * 0.96, deep + 2.8, C + (hz - C) * 0.96, { power: 0.42, colour: 0xffdca6, reach: 6.5 })
    }
    // The dome: eight flat fields that rise to the middle, ribs of pale concrete below them.
    const rings = [1, 0.8, 0.58, 0.36, 0.13], up = (f) => Y + (peak - Y) * (1 - f ** 1.55)
    for (let i = 0; i < 8; i++) {
      const a = angle(i), P = (th, f) => [corner * f * sin(th), up(f), C + corner * f * cos(th)]
      for (let j = 0; j + 1 < rings.length; j++) facing(k, m.matt, [P(a - PI / 8, rings[j + 1]), P(a + PI / 8, rings[j + 1]), P(a + PI / 8, rings[j]), P(a - PI / 8, rings[j])], [0, -1, 0], { colour: '#a59b88', size: 3.4, cut: phone ? 2 : 1 })
      facing(k, m.matt, [P(a - PI / 8, 0.13), P(a + PI / 8, 0.13), [0, peak, C], [0, peak, C]], [0, -1, 0], { colour: '#a59b88' })
      // Thin raised lines that echo the eight sides, bent back at their ends.
      for (const [f, w] of [[0.7, 0.62], [0.42, 0.8]]) {
        const p = P(a - (PI / 8) * w, f), q = P(a + (PI / 8) * w, f)
        k.rod(raw, p[0], p[1] - 0.05, p[2], q[0], q[1] - 0.05, q[2], 0.035, { colour: '#efe2c6', sides: 4, caps: false })
        for (const [e, s] of [[p, -1], [q, 1]]) {
          const t = P(a + s * (PI / 8) * (w - 0.05), f + 0.13)
          k.rod(raw, e[0], e[1] - 0.05, e[2], t[0], t[1] - 0.05, t[2], 0.035, { colour: '#efe2c6', sides: 4, caps: false })
        }
      }
      // A rib: it starts low on the pillar and runs straight to the middle.
      const y0 = Y - 0.62, y1 = peak - 0.2, run = corner - 0.5, tilt = Math.atan2(y1 - y0, run)
      k.into(0, 0, C, a + PI / 8)
      k.box(raw, 0, (y0 + y1) / 2, run / 2 + 0.3, 0.44, 0.36, hypot(run, y1 - y0), { rx: tilt, colour: '#fff4dc', size: 2, cut: 0.9 })
      k.box(raw, 0, y0 - 0.02, corner - 0.36, 0.44, 0.75, 0.7, { colour: '#fff4dc', size: 2, cut: 0.6 })
      k.out()
    }
    await step(0.86)
    crystals(k, m, peak, phone)
    const shade = ['#595a5c', '#535456', '#5f6061', '#57534f'], paintOf = (n, roll) => (n === 'red' ? ['#75493e', '#6c4238'][floor(roll() * 2)] : shade[floor(roll() * 4)])
    // A ring of red granite follows the walls.
    const tone = (x, z) => (abs(max(abs(x), abs(z - C), (abs(x) + abs(z - C)) / 1.4142) - 6.1) < 0.2 ? 'red' : 'grey')
    // It ends where the first plate of the escalators begins; beside them the niches go on.
    pave.floor(-9.5, 9.5, C - 9.5, foot, deep, { long: 0.8, deep: 0.4, tone, paint: paintOf })
    for (const s of [-1, 1]) pave.floor(min(s * size.width / 2, s * 9.5), max(s * size.width / 2, s * 9.5), foot, C + 9.2, deep, { long: 0.8, deep: 0.4, tone, paint: paintOf })
    pave.done()
    plan.floor(0, C - 0.15, 19, 18.7, deep)

    // Gates across the room, the red booth, white rails. Behind them the escalators.
    const row = C + 3.75
    parts.gates(k, { x: 1.75, z: row, y: deep, yaw: PI, count: 5, kind: 'new' })
    people.push({ ...parts.booth(k, { x: -1.55, z: row + 0.35, y: deep, yaw: 0, kind: 'red' }).seat, style: 1, face: 9, shirt: 0x26324a, name: 'the attendant', lines: [['Բարև ձեզ։ Ձախ շարժասանդուղքը իջնում է։', 'Hello. The escalator on the left goes down.'], ['Այս ջահը դեռ հիսուն տարեկան չկա, բայց արդեն լեգենդ է։', 'That chandelier is not fifty yet, but it is a legend already.']] })
    for (const [a, b] of [[-8.1, -2.4], [4.0, 8.1]]) parts.barrier(k, { from: [a, row], to: [b, row], y: deep })
    for (const s of [-1, 1]) parts.barrier(k, { from: [s * 3.4, foot - 0.7], to: [s * 3.4, foot - 2.4], y: deep })
    // What stands in the niches.
    const niche = (i, u, z = -0.95) => {
      const [x, zz] = local(i, u, z)
      return { x, z: zz, y: deep, yaw: PI - angle(i) }
    }
    parts.ticketWindow(k, { ...niche(3, 0, -1.08), w: 1.6 })
    parts.ticketWindow(k, { ...niche(5, 0, -1.08), w: 1.6 })
    for (const u of [-0.75, 0.75]) parts.vending(k, { ...niche(4, u, -0.72), kind: 'orange' })
    parts.vending(k, { ...niche(4, 1.72, -0.7), kind: 'red' })
    for (const i of [1, 7]) {
      // A steel door, and a green plate above it.
      const [x, z, ry] = local(i, i === 1 ? -0.7 : 0.7, -1.07)
      k.into(x, deep, z, ry)
      k.box(m.gloss, 0, 1.02, 0, 0.95, 2.04, 0.05, { colour: '#6b7a70', cut: 2 })
      k.box(m.metal, 0.36, 1.0, 0.05, 0.03, 0.16, 0.04, { colour: '#b5b3ac' })
      k.out()
    }
    parts.bin(k, { ...niche(5, 1.9, 0.35), kind: 'steel' })
    parts.hanging(k, { x: 1.75, y: deep + 2.72, z: row + 0.1, yaw: 0, w: 2.0, h: 0.46, hang: 0.4, back: [['ԴԵՊԻ ԳՆԱՑՔՆԵՐ', 0.36, '#1d1d1d', 700], ['TO THE TRAINS', 0.25, '#1d1d1d']], lines: 'exit' })
    k.done(lower, { ambient: 0x2b221b, corners: false })
    await step(0.92)
    if (!phone) people.push({ x: 5.4, z: C - 2.6, y: deep, yaw: 0, style: 3, face: 14, shirt: 0x4a5a4c, path: [[6.6, C - 2.6], [-6.6, C - 2.6]], speed: 1.1 }, { x: -3.6, z: C - 4.4, y: deep, yaw: 0.4, pose: 'phone', style: 2, face: 6, shirt: 0x7b6a58 })
  }

  // ------------------------------------------------------------ through the portal
  // Built once for the north-west; the south-east has the same, turned by half a turn.
  const way = new T.Group(), other = new T.Group()
  {
    const k = heap({ seed: 45 }), grey = laying(k, slab, set.marble, 46), pave = laying(k, stone, set.granite, 47), D = down.door - R, r = 2.55, s0 = 0.4
    // Lamps stand in the frame of the station: x of the yard runs towards −z there.
    const lamp = (x, y, z, more) => k.lamp(R + z, deep + y, C - x, more)
    if (night) lamp(0, 5.4, D + 3.4, { power: 2.6, colour: 0xffd9a0, reach: 14 })
    else {
      lamp(-9, 13, D + 9, { power: 13, colour: 0xf0f5ff, reach: 42 })
      lamp(5, 7, D + 13, { power: 9, colour: 0xfff0d8, reach: 34 })
      lamp(0, 3.4, D + 4, { power: 1.6, colour: 0xf4f6ff, reach: 11 })
    }
    lamp(0, 2.5, 1.7, { power: 0.5, colour: 0xffeccb, reach: 6 })
    k.into(R, deep, C, PI / 2)
    // The passage: a round vault of tuff.
    const n = phone ? 12 : 22, ring = [[-r, 0], ...Array.from({ length: n + 1 }, (_, i) => [-r * cos((i * PI) / n), s0 + r * sin((i * PI) / n)]), [r, 0]]
    for (let i = 0; i + 1 < ring.length; i++) {
      const [a, b] = ring[i], [c, d] = ring[i + 1]
      for (let j = 0; j < 3; j++) {
        const z0 = 0.8 + (j * (D - 0.8)) / 3, z1 = 0.8 + ((j + 1) * (D - 0.8)) / 3
        facing(k, tuff, [[a, b, z0], [c, d, z0], [c, d, z1], [a, b, z1]], [-(a + c), 1 - (b + d), 0], { colour: '#9b6a57', size: 4.8, cut: 3 })
      }
    }
    k.rod(m.gloss, 0, s0 + r - 0.02, 1.8, 0, s0 + r - 0.12, 1.8, 0.17, { colour: '#fff3d8', glow: 2, sides: 12 })
    pave.floor(-r, r, 0.4, D + 0.6, 0.004, { long: 0.8, deep: 0.4, tone: () => 'x', paint: (_, roll) => ['#5d5e60', '#565759', '#636363'][floor(roll() * 3)] })
    // White metal and glass fill the arch. The two wings in the middle always stand open.
    const Z = D + 0.02, bar = (x, y, w, h, d = 0.08) => k.box(m.gloss, x, y, Z, w, h, d, { colour: alu, cut: 2 })
    bar(0, 2.2, r * 2 - 0.1, 0.1)
    bar(0, 2.55, 0.08, 0.75)
    for (const x of [-1.75, -0.88, 0.88, 1.75]) bar(x, 1.1, 0.09, 2.2)
    for (let i = 0; i < 14; i++) {
      const a = (i * PI) / 14, b = ((i + 1) * PI) / 14, q = r - 0.05
      k.rod(m.gloss, q * cos(a), s0 + q * sin(a), Z, q * cos(b), s0 + q * sin(b), Z, 0.05, { colour: alu, sides: 5 })
    }
    const fan = new T.Shape()
    fan.moveTo(-1.86, 2.24)
    for (let i = 0; i <= 16; i++) {
      const a = PI - 0.78 - ((PI - 1.56) * i) / 16
      fan.lineTo(r * 0.98 * cos(a), s0 + r * 0.98 * sin(a))
    }
    k.add(m.glass, new T.ShapeGeometry(fan), 0, 0, Z)
    for (const s of [-1, 1]) {
      k.box(m.glass, s * 2.1, 1.1, Z, 0.62, 2.1, 0.014, { cut: 9 })
      for (const [x, way_, a] of [[s * 0.9, s, 0], [s * 0.86, -s, s * 1.32]]) {
        k.into(x, 0, Z, a)
        for (const [dx, y, w, h] of [[0.05, 1.08, 0.07, 2.14], [0.79, 1.08, 0.07, 2.14], [0.42, 0.1, 0.8, 0.18], [0.42, 2.1, 0.8, 0.08]]) k.box(m.gloss, dx * way_, y, 0, w, h, 0.045, { colour: alu, cut: 3 })
        k.box(m.glass, 0.42 * way_, 1.1, 0, 0.68, 1.9, 0.014, { cut: 9 })
        for (const z of [-0.06, 0.06]) k.rod(m.metal, 0.72 * way_, 0.75, z, 0.72 * way_, 1.6, z, 0.016, { colour: '#d8d8d4', sides: 6 })
        k.out()
      }
    }
    // Outside: a wall of grey stone, rays of stone round the arch, the name, a carved band.
    const W = 11, H = 7.6, F = D + 0.55, tones = ['#b4b5b8', '#a6a7ab', '#bfbfc1', '#9b9ca1', '#adadb0'], stony = (roll) => tones[floor(roll() * tones.length)], R1 = 3.35
    for (let i = 0; i < 17; i++) {
      const a = PI - (PI * i) / 17, b = PI - (PI * (i + 1)) / 17, q = F + 0.06, tint = stony(grey.roll), P = (t, rr, z) => [rr * cos(t), s0 + rr * sin(t), z]
      grey.piece(tint, P(a, r, q), P(b, r, q), P(b, R1, q), P(a, R1, q))
      facing(k, slab, [P(a, R1, q), P(b, R1, q), P(b, R1, F), P(a, R1, F)], [cos(a), sin(a), 0], { colour: tint, size: 1.2 })
    }
    for (const s of [-1, 1]) grey.piece('#9b9fa2', [min(s * r, s * R1), 0, F + 0.06], [max(s * r, s * R1), 0, F + 0.06], [max(s * r, s * R1), s0, F + 0.06], [min(s * r, s * R1), s0, F + 0.06])
    for (let i = 0; i + 1 < ring.length; i++) facing(k, slab, [[...ring[i], D], [...ring[i + 1], D], [...ring[i + 1], F + 0.06], [...ring[i], F + 0.06]], [-(ring[i][0] + ring[i + 1][0]), 1 - (ring[i][1] + ring[i + 1][1]), 0], { colour: '#8f9497', size: 1.2 })
    // The courses give way to the arch, step by step; behind them the wall is whole.
    k.into(0, 0, F - 0.02)
    arch(k, slab, { w: W, h: H, r: R1 - 0.12, spring: s0, deep: 0, size: 1.4, colour: '#94999c' })
    k.out()
    const course = 0.38
    for (let y = 0; y < H - 0.01; y += course) {
      const t = max(0, y + course / 2 - s0), gap = t < R1 - 0.05 ? Math.sqrt((R1 - 0.05) ** 2 - t * t) : 0
      if (gap) for (const s of [-1, 1]) grey.wall(s > 0 ? [gap, F] : [-W / 2, F], s > 0 ? [W / 2, F] : [-gap, F], y, y + course, { long: 0.95, high: course, shade: stony })
      else grey.wall([-W / 2, F], [W / 2, F], y, y + course, { long: 0.95, high: course, shade: stony })
    }
    k.box(slab, 0, 6.1, F + 0.08, W, 0.16, 0.18, { colour: '#a3a7a8', size: 1.2 })
    k.box(slab, 0, H + 0.06, F, W, 0.14, 0.5, { colour: '#a3a7a8', size: 1.2 })
    for (let i = 0; i < 44; i++) k.add(slab, new T.SphereGeometry(0.075, 6, 4), -W / 2 + 0.125 + i * 0.25, 5.96, F + 0.05, { colour: '#9ea2a3', s: [1, 1.5, 0.8] })
    // The side walls of the yard, the one in the sun much brighter.
    for (const s of [-1, 1]) {
      const a = s > 0 ? [W / 2, F] : [-W / 2, F + 8.4], b = s > 0 ? [W / 2, F + 8.4] : [-W / 2, F]
      grey.wall(a, b, 0, s > 0 ? 6.4 : 4.6, { long: 0.95, high: course, shade: stony })
      k.box(slab, s * (W / 2 + 0.2), (s > 0 ? 6.4 : 4.6) + 0.07, F + 4.2, 0.5, 0.14, 8.4, { colour: '#a3a7a8', size: 1.2 })
    }
    grey.done()
    pave.floor(-W / 2, W / 2, D + 0.5, F + 8.4, 0, { long: 0.6, deep: 0.6, tone: () => 'x', paint: (_, roll) => ['#8f8d88', '#878580', '#96948e'][floor(roll() * 3)] })
    pave.done()
    const cut = { deep: 0.035, look: 'gortsaranain', colour: 0x73746f, x: 0, z: F, yaw: PI }
    parts.letters(k, { ...cut, text: 'ԿԱՐԵՆ ԴԵՄԻՐՃՅԱՆԻ ԱՆՎԱՆ', h: 0.2, y: 5.28, gap: 0.3 })
    parts.letters(k, { ...cut, text: 'ԵՐԵՎԱՆԻ ՄԵՏՐՈՊՈԼԻՏԵՆ', h: 0.2, y: 4.94, gap: 0.3 })
    parts.letters(k, { ...cut, text: 'ԳՈՐԾԱՐԱՆԱՅԻՆ', h: 0.42, y: 4.3, gap: 0.5, colour: 0x8f7b52 })
    // The street beyond is a picture: a low wall, trees, the office block of a factory.
    k.box(slab, 0, 0.5, F + 8.4, W, 1.0, 0.4, { colour: '#a5a8a8', size: 1.2 })
    const street = paint.lit({ map: painted(1024, 512, townOf(night), { repeat: false }) }), air = { glow: night ? 0.9 : 1.25 }
    // One round wall of sky without any edge overhead; behind the portal it starts over its top.
    const skyRing = (from, y0, y1) => {
      const g = new T.CylinderGeometry(15, 15, y1 - y0, phone ? 16 : 28, 1, true, from, PI).scale(-1, 1, 1), { uv } = g.attributes
      for (let i = 0; i < uv.count; i++) uv.setY(i, min(0.998, (y0 + (y1 - y0) * uv.getY(i) + 1.5) / 15))
      k.add(street, g, 0, (y0 + y1) / 2, F + 1.5, air)
    }
    for (const [from, low] of [[-PI / 2, -1.5], [PI / 2, 6.9]]) skyRing(from, low, 13.47), skyRing(from, 13.47, 52)
    k.out()
    const built = k.done(way, { ambient: night ? 0x2a2824 : 0x4d4a46, corners: false })
    await step(0.97)
    for (const o of built.children) other.add(new T.Mesh(o.geometry, o.material))
    other.rotation.y = PI
    other.position.z = 2 * C
    lower.add(way, other)
    for (const s of [-1, 1]) {
      const at = (z) => s * (R + z)
      plan.floor(at((0.9 + F + 8.2) / 2), C, F + 7.3, 5.1, deep)
      plan.floor(at(F + 4), C, 8, W - 0.4, deep)
      for (const q of [-1, 1]) {
        blocked(at(D / 2 + 0.3), C + q * (r + 0.3), D + 0.6, 0.6)
        blocked(at(D), C + q * 1.72, 0.16, 1.66, { clear: true })
        // The open wing.
        blocked(at(D + 0.42), C + q * 0.96, 0.8, 0.1, { clear: true })
        blocked(at(F - 0.2), C + (q * (r + W / 2)) / 2, 0.5, W / 2 - r)
        blocked(at(F + 4), C + (q * W) / 2, 8.6, 0.4)
      }
      blocked(at(F + 8), C, 0.6, W)
    }
  }
  const D = down.door
  return {
    people,
    doors: [{ x: D - 1.6, z: C, y: deep, yaw: -PI / 2 }, { x: -D + 1.6, z: C, y: deep, yaw: PI / 2 }],
    out: [{ x: D + 5.4 }, { x: -D - 5.4 }],
  }
}

// The big lamp: a ring of brass and a cone of crystals below it.
function crystals(k, m, peak, phone) {
  const y = deep + 4.25
  k.rod(m.metal, 0, peak, C, 0, y, C, 0.03, { colour: '#9c7a3e', sides: 6 })
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4
    k.rod(m.metal, 0, y + 0.35, C, 0.62 * cos(a), y, C + 0.62 * sin(a), 0.014, { colour: '#9c7a3e', sides: 4 })
    k.rod(m.metal, 0, y, C, 0.7 * cos(a), y, C + 0.7 * sin(a), 0.018, { colour: '#9c7a3e', sides: 4 })
  }
  k.add(m.metal, new T.TorusGeometry(0.72, 0.035, 6, phone ? 16 : 28), 0, y, C, { rx: PI / 2, colour: '#b08c48' })
  const drop = new T.OctahedronGeometry(0.085), roll = dice(8)
  for (let j = 0; j < 6; j++) {
    const r = 0.68 * (1 - j / 6.2), n = max(1, round((2 * PI * r) / (phone ? 0.24 : 0.16)))
    for (let i = 0; i < n; i++) {
      const a = ((i + (j % 2) / 2) / n) * 2 * PI
      k.add(m.gloss, drop, r * cos(a), y - 0.1 - j * 0.12 - roll() * 0.03, C + r * sin(a), { ry: roll() * 3, s: [0.85, 1.35, 0.85], colour: ['#fff4d8', '#ffe9bd', '#fffaf0'][i % 3], glow: 2 + roll() * 1.1 })
    }
  }
}

// What you see from the yard: sky, a pink office block with ribbons of windows, a chimney,
// a far row of trees in the haze and a near one. The picture is wider than high on the
// wall, so everything round is drawn narrow.
const townOf = (night) => (g, w, h) => {
  const q = g.createLinearGradient(0, 0, 0, h), roll = dice(77), ground = h * 0.9, thin = 0.64
  for (const [at, c] of night ? [[0, '#0c1424'], [0.7, '#1f2a40'], [1, '#2a2c33']] : [[0, '#5f93cc'], [0.45, '#9dc0e2'], [0.72, '#d3dfe6'], [1, '#c9c6b8']]) q.addColorStop(at, c)
  g.fillStyle = q
  g.fillRect(0, 0, w, h)
  const block = (x, wide, high, tone, shade, floors) => {
    g.fillStyle = tone
    g.fillRect(x, ground - high, wide, high)
    // The side in the shadow and the edge of the roof give it a body.
    g.fillStyle = shade
    g.fillRect(x + wide, ground - high + 2, wide * 0.16, high)
    g.fillRect(x - 1, ground - high, wide + 2, 2)
    for (let i = 0; i < floors; i++) {
      const y = ground - high + 8 + (i * (high - 6)) / floors, tall = (high / floors) * 0.46
      for (let e = x + 4; e < x + wide - 6; e += 7) {
        const v = roll()
        g.fillStyle = night ? (v > 0.74 ? '#e9c680' : '#1d2129') : ['#4d5963', '#5b6872', '#6d7a82', '#8b9498'][floor(v * 4)]
        g.fillRect(e, y, 5, tall)
      }
    }
  }
  block(96, 190, 128, night ? '#3a3036' : '#b3907f', night ? '#2a2329' : '#8e7265', 6)
  block(352, 150, 62, night ? '#2d2f34' : '#a9a498', night ? '#222429' : '#87837a', 3)
  block(676, 230, 104, night ? '#33343a' : '#ab9c88', night ? '#26272c' : '#85796a', 5)
  g.fillStyle = night ? '#24262c' : '#9f9c95'
  g.beginPath()
  g.moveTo(590, ground)
  g.lineTo(592, ground - 176)
  g.lineTo(599, ground - 176)
  g.lineTo(601, ground)
  g.fill()
  // A crown is a few balls of leaves, each lit from above and dark below.
  const tree = (x, high, wide, haze) => {
    g.fillStyle = night ? '#15171a' : haze ? '#7d7a70' : '#4a4036'
    g.fillRect(x - 1.5, ground - high * 0.5, haze ? 2 : 3, high * 0.5)
    const leaf = haze ? 1.8 : 2.4, many = haze ? 60 : 150
    for (let b = 0; b < (haze ? 4 : 8); b++) {
      const r = wide * (0.3 + roll() * 0.2), X = x + (roll() - 0.5) * wide * 1.1 * thin, Y = ground - high * 0.66 - (roll() - 0.45) * high * 0.42, tone = 0.86 + roll() * 0.28
      for (let i = 0; i < many; i++) {
        const a = roll() * 2 * PI, d = Math.sqrt(roll()), u = cos(a) * d, v = sin(a) * d, light = (0.42 + 0.3 * (1 - v) + (roll() - 0.5) * 0.3) * tone * (0.62 + (0.45 * i) / many)
        const c = night ? [16 + light * 14, 22 + light * 18, 18 + light * 12] : [104, 118, 66].map((n, k) => n * light * 1.15 + (haze ? [70, 78, 74][k] : 0))
        g.fillStyle = `rgb(${c.map(round)})`
        g.beginPath()
        g.ellipse(X + u * r * thin, Y + v * r * 0.9, leaf * thin, leaf, 0, 0, 7)
        g.fill()
      }
    }
  }
  for (let i = 0; i < 26; i++) tree((i + roll()) * (w / 26), 40 + roll() * 22, 34, true)
  for (let i = 0; i < 11; i++) tree((i + 0.2 + roll() * 0.6) * (w / 11), 78 + roll() * 56, 50 + roll() * 22, false)
  g.fillStyle = night ? '#1c1d20' : '#8d8a82'
  g.fillRect(0, ground, w, h - ground)
}
