// The gate hall of Sasuntsi David, below the north end of the platform, and the way up:
// escalators between walls of tuff with the name in brass. The high middle part stands
// between the two tracks, the low sides with their little shops lie under them.
import * as T from 'three'
import { escalatorSize } from './metroParts.js'
import { painted } from './outingKit.js'
import { dim, field, laying } from './metroOpen.js'
import { carve } from './metroDavidReliefs.js'

const { PI, max, min, floor, sin, cos, ceil } = Math
// floor and ceilings, the inner walls, where the escalators begin and end, the high part.
export const gate = { deep: -5.3, wall: 4.35, high: 3.8, top: 54, from: 67, to: 87, ceiling: -0.45, aisle: -2.95, out: 9.4, way: [82.3, 86.7], end: 19 }
const { deep, wall, high, top, from, to, ceiling, aisle, out, way, end } = gate

// The figures are lit from above by the tubes: their upper sides shine, below them it is
// dark, and a dark line runs where they leave the wall.
const shapely = (stuff) => (group) => dim(group, (x, y, z, nx, ny) => max(0.12, 0.62 + 0.85 * ny), [stuff])

export async function davidGate({ heap, paint, plan, shaft, lower, crowd, parts, phone, set, stuff, night, daylight, step }) {
  const m = parts.materials, { red, cup, stone, raw, figure } = stuff, shape = shapely(figure), size = escalatorSize({ rise: -deep, lanes: 3 }), foot = top + size.run
  const tuffs = ['#9c7560', '#956d58', '#a47c66', '#8f6854', '#99725c', '#a07862'], ochres = ['#8d7053', '#87694c', '#93765a', '#816448', '#8a6d50', '#907357'], pales = ['#c3beb1', '#b9b4a6', '#cbc6ba', '#aeaa9e', '#bfb9aa'], greys = ['#6a6c6d', '#626465', '#727474', '#6a6967'], reds = ['#80584e', '#795147']
  const any = (list) => (roll) => list[floor(roll() * list.length)], rust = any(tuffs), ochre = any(ochres), pale = any(pales)
  const white = '#b9b3a4', alu = '#e4e4e0', line = '#f6f8ff'

  // ------------------------------------------------------------ the house over the escalators
  {
    const k = heap({ seed: 21 }), lay = laying(k, red, set.tuff, 6), pave = laying(k, stone, set.granite, 7)
    daylight(k)
    const roofTop = 7.4, shell = any(['#ab6350', '#a15947', '#b46e58', '#965140', '#a8614e'])
    // Outside: tall blocks of tuff on both sides, over the roof, and the small grey house.
    for (const s of [-1, 1]) lay.wall(s > 0 ? [5.05, 67.4] : [-5.05, 50], s > 0 ? [5.05, 50] : [-5.05, 67.4], -0.26, roofTop, { long: 1.2, high: 0.56, shade: shell })
    lay.wall([-5.05, 67.4], [5.05, 67.4], -0.2, roofTop, { long: 1.2, high: 0.56, shade: shell })
    lay.wall([5.05, 50], [-5.05, 50], 5.3, roofTop, { long: 1.2, high: 0.56, shade: shell })
    field(k, raw, [-5.05, roofTop, 67.4], [5.05, roofTop, 67.4], [5.05, roofTop, 50], [-5.05, roofTop, 50], { colour: '#8a8a86', cut: 9 })
    k.box(raw, -1, roofTop + 0.8, 60, 4.2, 1.6, 5, { colour: '#8f8f8b', cut: 3 })
    for (const z of [58.6, 61.4]) k.rod(raw, -1, roofTop + 1.6, z, -1, roofTop + 2.2, z, 0.42, { colour: '#7d7d7a', r1: 0.42 })
    // The metal sun on the side of the street.
    for (let i = 0; i < 24; i++) {
      const a = (i * PI) / 12, long = i % 2 ? 1.62 : 1.38
      k.rod(m.metal, 5.16, 4.9 + 0.5 * sin(a), 57.6 + 0.5 * cos(a), 5.16, 4.9 + long * sin(a), 57.6 + long * cos(a), 0.035, { colour: '#4a4038', sides: 5 })
    }
    for (const r of [0.5, 1.05, 1.62]) k.add(m.metal, new T.TorusGeometry(r, 0.045, 6, 30), 5.16, 4.9, 57.6, { ry: PI / 2, colour: '#4a4038' })
    // The wall of glass at the end of the platform, between two pieces of tuff.
    lay.wall([-wall, 50], [-5.05, 50], 0, 4.25, { long: 0.7, high: 0.46, shade: rust })
    lay.wall([5.05, 50], [wall, 50], 0, 4.25, { long: 0.7, high: 0.46, shade: rust })
    k.box(raw, 0, 4.05, 50.1, wall * 2, 0.5, 0.2, { colour: '#8f8a80', size: 2 })
    lay.done()
    k.lamp(0, 3.4, 52.4, { power: night ? 2 : 0.4, colour: 0xf2f6ff, reach: 9 })
    pave.floor(-wall, wall, 50, top, 0, { tone: () => 'grey', paint: (n, roll) => any(greys)(roll) })
    pave.done()
    k.done(shaft, { ambient: night ? 0x23252b : 0x4c4b49, corners: false })
    await step(0.56)
  }
  {
    const k = heap({ seed: 22 }), glass = m.glass, bar = (x, y, w, h, d = 0.09) => k.box(m.gloss, x, y, 50.04, w, h, d, { colour: alu, cut: 2 })
    daylight(k)
    k.lamp(0, 3.6, 53, { power: night ? 2.4 : 1, colour: 0xf2f6ff, reach: 10 })
    // In the evening the tubes of the platform light the doors from outside.
    if (night) k.lamp(0, 3.2, 47.4, { power: 1.5, colour: 0xf2f6ff, reach: 8 })
    // Posts, two rows of panes over the doors, six doors with green and red stickers.
    const w = wall * 2, door = 1.12, half = door * 3
    for (const x of [-wall + 0.05, -half - 0.05, 0, half + 0.05, wall - 0.05]) bar(x, 1.9, 0.09, 3.8)
    for (const y of [2.36, 3.06, 3.76]) bar(0, y, w, 0.09)
    for (const x of [-half / 2, half / 2]) bar(x, 3.1, 0.07, 1.4)
    for (const [y, h] of [[2.71, 0.62], [3.41, 0.62]]) k.box(glass, 0, y, 50.04, w, h, 0.02, { cut: 9 })
    for (const s of [-1, 1]) k.box(glass, s * (half + wall) / 2, 1.2, 50.04, wall - half, 2.3, 0.02, { cut: 9 })
    for (const s of [-1, 1]) plan.wall(s * (half + wall) / 2, 50.04, wall - half + 0.1, 0.16, { h: 4.3, clear: true })
    for (let i = 0; i < 6; i++) {
      // Four of them always stand open.
      const x = -half + i * door + (i < 3 ? 0 : door), s = i < 3 ? 1 : -1, open = i === 2 || i === 3 ? 0 : 1.32, a = s * open
      k.into(x, 0, 50.04, a)
      const c = (s * door) / 2
      for (const [dx, y, ww, h] of [[0.04 * s, 1.16, 0.08, 2.3], [(door - 0.05) * s, 1.16, 0.08, 2.3], [c, 0.1, door, 0.18], [c, 2.27, door, 0.08]]) k.box(m.gloss, dx, y, 0, ww, h, 0.05, { colour: alu, cut: 3 })
      k.box(glass, c, 1.2, 0, door - 0.14, 2.05, 0.014, { cut: 9 })
      k.rod(m.metal, (door - 0.17) * s, 0.75, -0.07, (door - 0.17) * s, 1.75, -0.07, 0.017, { colour: '#d8d8d4', sides: 6 })
      k.out()
      const px = x + (Math.cos(a) * s * door) / 2, pz = 50.04 - (Math.sin(a) * s * door) / 2
      plan.wall(px, pz, door, 0.07, { turn: a, h: 2.3, clear: true })
      const sx = x + Math.cos(a) * s * door * 0.5, sz = 50.04 - Math.sin(a) * s * door * 0.5
      if (!open) parts.board(k, { x: sx, y: 1.62, z: sz - 0.03, yaw: 0, w: 0.2, h: 0.2, key: 'way' + (i < 3), draw: sticker(i > 2) })
    }
    // Inside: walls of tuff with the name, a white ceiling with two lines of tubes.
    const lay = laying(k, red, set.tuff, 8)
    for (const s of [-1, 1]) {
      lay.wall(s > 0 ? [wall, 50.1] : [-wall, from], s > 0 ? [wall, from] : [-wall, 50.1], deep, high, { long: 1.05, high: 0.5, shade: rust })
      plan.wall(s * (wall + 0.35), (50 + from) / 2, 0.7, from - 50, { y: deep, h: high - deep })
      for (let z = 51.4; z < from - 1; z += 2.7) {
        k.box(m.gloss, s * 2.7, high - 0.05, z, 0.16, 0.07, 1.36, { colour: alu, cut: 2 })
        k.box(m.gloss, s * 2.7, high - 0.1, z, 0.05, 0.05, 1.28, { colour: line, glow: 2.4 })
      }
      k.lamp(s * 2.7, high - 0.35, (51 + from) / 2, { long: from - 51, ry: PI / 2, power: 0.3, colour: 0xf2f6ff, reach: 13 })
      // Tubes on the walls that run down with the steps.
      const a = [top + 1.6, 1.7], b = [foot - 1.4, deep + 2.2], n = 7
      for (let i = 0; i < n; i++) {
        const t0 = (i + 0.06) / n, t1 = (i + 0.94) / n, p = (t) => [s * (wall - 0.06), a[1] + (b[1] - a[1]) * t, a[0] + (b[0] - a[0]) * t]
        k.rod(m.gloss, ...p(t0), ...p(t1), 0.028, { colour: line, glow: 2.3, sides: 6 })
        k.lamp(s * (wall - 0.3), a[1] + (b[1] - a[1]) * ((i + 0.5) / n), a[0] + (b[0] - a[0]) * ((i + 0.5) / n), { power: 0.13, colour: 0xf2f6ff, reach: 6 })
      }
    }
    // What the walls give back, over the lower half of the steps.
    for (const s of [-1, 1]) k.lamp(s * 2.9, -1.3, 65, { long: 6, ry: PI / 2, power: night ? 2.2 : 0.7, colour: 0xf4f6ff, reach: 12 })
    field(k, m.matt, [-wall, high, 50.1], [wall, high, 50.1], [wall, high, from], [-wall, high, from], { colour: white })
    // Over the lower end: Great Mher and the lion.
    lay.wall([wall, from], [-wall, from], ceiling, high, { long: 1.05, high: 0.5, shade: rust })
    lay.done()
    field(k, raw, [-wall, ceiling, from], [wall, ceiling, from], [wall, ceiling, from + 0.6], [-wall, ceiling, from + 0.6], { colour: '#8d5540' })
    carve(k, figure, 'mher', { x: 2.3 * 0.98, y: ceiling + 0.02, z: from - 0.01, ry: PI })
    await step(0.63)
    const dark = { h: 0.34, deep: 0.012, look: 'thin', colour: 0x6d3826 }
    parts.letters(k, { ...dark, text: 'ՋՈՋ', x: 3.15, y: 2.85, z: from, yaw: 0 })
    parts.letters(k, { ...dark, text: 'ՄՀԵՐ', x: -3.1, y: 2.85, z: from, yaw: 0 })
    // The name: Armenian on the side of the railway, Russian towards the street.
    const brass = { deep: 0.06, look: 'serif', colour: 0xd2ad55 }
    parts.letters(k, { ...brass, text: 'ՍԱՍՈՒՆՑԻ', h: 0.36, x: -wall, y: 2.02, z: 59.7, yaw: PI / 2 })
    parts.letters(k, { ...brass, text: 'ԴԱՎԻԹ', h: 0.5, x: -wall, y: 1.96, z: 55.9, yaw: PI / 2 })
    parts.letters(k, { ...brass, text: 'САСУНЦИ', h: 0.36, x: wall, y: 2.02, z: 55.6, yaw: -PI / 2 })
    parts.letters(k, { ...brass, text: 'ДАВИД', h: 0.5, x: wall, y: 1.96, z: 59.3, yaw: -PI / 2 })
    await step(0.6)
    k.escalator = parts.escalator(k, { x: 0, z: foot, y: deep, yaw: 0, rise: -deep, lanes: ['down', 'up', 'up'], panel: 0x2a2927, deck: 0x34322f, lamps: null, vault: false })
    // Slopes of dark granite between the outer handrails and the walls.
    const inner = size.width / 2, h = (z) => k.escalator.height(foot - z)
    for (const s of [-1, 1]) for (let i = 0; i < 12; i++) {
      const z0 = foot + 0.3 - ((size.run + 0.6) * i) / 12, z1 = foot + 0.3 - ((size.run + 0.6) * (i + 1)) / 12, Y = (z) => h(min(foot, max(top, z))) + 0.86, a = s > 0 ? inner - 0.05 : -wall, b = s > 0 ? wall : -inner + 0.05
      field(k, stone, [a, Y(z0), z0], [b, Y(z0), z0], [b, Y(z1), z1], [a, Y(z1), z1], { colour: '#5d5f61', size: 1.4 })
    }
    for (const s of [-1, 1]) for (const [z, y, yaw] of [[foot + 0.3, deep, PI], [top - 0.3, 0, 0]]) {
      k.box(stone, (s * (inner + wall)) / 2, y + 0.43, z, wall - inner, 0.86, 0.06, { colour: '#5d5f61', size: 1.4 })
      // Nothing may show between the round end of the handrail and this stone.
      k.box(stone, s * inner, y + 0.39, z + (y ? -0.7 : 0.7), 0.9, 0.78, 0.05, { colour: '#2b2c2e', size: 1.4 })
      k.box(stone, s * (inner + 0.04), y + 0.42, z + (y ? -0.6 : 0.6), 0.05, 0.84, 1.2, { colour: '#5d5f61', size: 1.4 })
      plan.wall((s * (inner + wall)) / 2, z, wall - inner, 0.3, { y, h: 1.1, clear: true })
    }
    shape(k.done(shaft, { ambient: 0x302c29, corners: false }))
    await step(0.68)
  }
  plan.floor(0, (50 + top) / 2, wall * 2, top - 50)
  plan.wall(0, from + 0.3, wall * 2, 0.6, { y: ceiling, h: 4.4 })

  // ------------------------------------------------------------ the gate hall
  const Z = (from + to) / 2, long = to - from
  {
    const k = heap({ seed: 23 }), lay = laying(k, red, set.tuff, 12), mar = laying(k, cup, set.marble, 13), pave = laying(k, stone, set.granite, 14)
    // One line of tubes without a gap along the top of all four walls.
    const tubes = (x0, z0, x1, z1) => {
      const far = Math.hypot(x1 - x0, z1 - z0), n = ceil(far / 1.3), dx = (x1 - x0) / far, dz = (z1 - z0) / far
      for (let i = 0; i < n; i++) {
        const t = ((i + 0.5) / n) * far
        k.box(m.gloss, x0 + dx * t, ceiling - 0.075, z0 + dz * t, dx ? far / n - 0.06 : 0.055, 0.055, dx ? 0.055 : far / n - 0.06, { colour: line, glow: 2.6, cut: 3 })
      }
      k.lamp((x0 + x1) / 2, ceiling - 0.16, (z0 + z1) / 2, { long: far - 0.4, ry: dx ? 0 : PI / 2, power: 0.55, colour: 0xfff3dc, reach: 11 })
    }
    // What the white ceiling gives back to the room.
    k.lamp(0, ceiling - 0.4, Z, { long: long - 4, ry: PI / 2, power: 1.5, colour: 0xfff1da, reach: 13, down: true })
    const w = wall - 0.13
    tubes(-w, from + 0.7, -w, to - 0.1)
    tubes(w, from + 0.7, w, to - 0.1)
    tubes(-w, to - 0.13, w, to - 0.13)
    tubes(-w, from + 0.73, w, from + 0.73)
    field(k, m.matt, [-wall, ceiling, from + 0.6], [wall, ceiling, from + 0.6], [wall, ceiling, to], [-wall, ceiling, to], { colour: white })
    for (const s of [-1, 1]) lay.wall(s > 0 ? [wall, from] : [-wall, to], s > 0 ? [wall, to] : [-wall, from], aisle, ceiling, { long: 1.15, high: 0.5, shade: ochre })
    lay.wall([wall, to], [-wall, to], aisle, ceiling, { long: 1.15, high: 0.5, shade: ochre })
    const over = { fine: phone ? 0.06 : 0.032 }
    carve(k, figure, 'hero', { x: -wall, y: aisle + 0.02, z: 80.6, ry: PI / 2 }, over)
    carve(k, figure, 'horse', { x: -wall, y: aisle + 0.14, z: 73.4, ry: PI / 2 }, over)
    await step(0.74)
    carve(k, figure, 'shield', { x: wall, y: aisle + 0.05, z: 69.6, ry: -PI / 2 }, over)
    carve(k, figure, 'lady', { x: wall, y: aisle + 0.05, z: 73.4, ry: -PI / 2 }, over)
    carve(k, figure, 'group', { x: wall, y: aisle + 0.35, z: 81.6, ry: -PI / 2 }, over)
    carve(k, figure, 'sleeper', { x: 2.35, y: aisle + 0.08, z: to, ry: PI }, over)
    // Lines of carved words, worn until nobody can read them.
    for (const [x, z, yaw, seed] of [[-wall, 75.2, PI / 2, 1], [-wall, 83.6, PI / 2, 2], [wall, 79.9, -PI / 2, 3]]) parts.board(k, { x, y: aisle + 0.24, z, yaw, w: 2.6, h: 0.2, key: 'worn' + seed, draw: worn(seed) })
    lay.done()
    shape(k.done(lower, { ambient: 0x33291f, corners: false }))
    await step(0.8)

    // -------------------------------------------------------- the lower half
    const q = heap({ seed: 24 }), low = laying(q, cup, set.marble, 15), flat = laying(q, stone, set.granite, 16)
    q.lamps.push(...k.lamps)
    // Dim round lamps in the low sides and along the passage.
    const spots = []
    for (const s of [-1, 1]) for (const [x, z] of [[6.9, 70], [6.9, 75], [6.9, 80], [6.8, 84.5], [10.2, 84.5], [13.6, 84.5], [17, 84.5]]) spots.push([s * x, z])
    for (const [x, z] of spots) {
      q.rod(m.gloss, x, aisle, z, x, aisle - 0.06, z, 0.17, { colour: '#fff6e0', glow: 2.1, sides: 12 })
      q.lamp(x, aisle - 0.3, z, { power: 0.5, colour: 0xfff0d4, reach: 8 })
    }
    const wallOf = (a, b, more = {}) => low.wall(a, b, deep, aisle, { long: 0.8, high: 0.58, shade: pale, ...more })
    const solid = (x, z, w, d, more) => plan.wall(x, z, w, d, { y: deep, h: 3, ...more })
    // North wall under the sleeper; the corners where the passages leave stay open.
    wallOf([wall + 0.4, to], [-wall - 0.4, to])
    solid(0, to + 0.2, wall * 2 + 1, 0.4)
    // Square pillars that carry the high walls.
    for (const s of [-1, 1]) for (const z of [70.6, 74.6, 78.4, 81.8]) {
      const x = s * (wall + 0.34), r = 0.36
      for (const [a, b] of [[[x - r, z + r], [x + r, z + r]], [[x + r, z + r], [x + r, z - r]], [[x + r, z - r], [x - r, z - r]], [[x - r, z - r], [x - r, z + r]]]) wallOf(a, b, { long: 0.72 })
      solid(x, z, r * 2, r * 2)
    }
    // Ceilings of the sides, the floor with red strips.
    for (const s of [-1, 1]) {
      const a = s > 0 ? wall : -out, b = s > 0 ? out : -wall
      field(q, m.matt, [a, aisle, from], [b, aisle, from], [b, aisle, to], [a, aisle, to], { colour: '#cfc8b6' })
      const c = s > 0 ? out : -end, d = s > 0 ? end : -out
      field(q, m.matt, [c, aisle, way[0]], [d, aisle, way[0]], [d, aisle, way[1]], [c, aisle, way[1]], { colour: '#d9d2ba' })
    }
    const tone = (x, z) => (Math.abs(Math.abs(x) - 3.9) < 0.16 || (Math.abs(x) < 3.9 && (Math.abs(z - 80.9) < 0.16 || Math.abs(z - 72.6) < 0.16)) ? 'red' : 'grey'), paintOf = (n, roll) => any(n === 'red' ? reds : greys)(roll)
    flat.floor(-wall, wall, foot, to, deep, { tone, paint: paintOf })
    // A dark bed under the lower end of the escalators, and a bead where tuff meets marble.
    field(q, stone, [-wall - 0.2, deep - 0.03, 71], [wall + 0.2, deep - 0.03, 71], [wall + 0.2, deep - 0.03, foot - 2.4], [-wall - 0.2, deep - 0.03, foot - 2.4], { colour: '#5d5f61', size: 1.4 })
    for (const s of [-1, 1]) q.box(m.matt, s * (wall + 0.01), (deep + aisle) / 2, from - 0.01, 0.06, aisle - deep, 0.06, { colour: '#8d5540' })
    for (const s of [-1, 1]) {
      flat.floor(min(s * wall, s * out), max(s * wall, s * out), from, to, deep, { tone, paint: paintOf })
      flat.floor(min(s * out, s * (end + 3)), max(s * out, s * (end + 3)), way[0], way[1], deep, { tone: () => 'x', paint: (n, roll) => any(['#857f70', '#7d786b', '#767872', '#8c8677', '#7a7c77'])(roll) })
    }
    plan.floor(0, (foot + to) / 2, out * 2, to - foot, deep)
    for (const s of [-1, 1]) {
      plan.floor((s * (wall + out)) / 2, (from + foot) / 2, out - wall, foot - from, deep)
      plan.floor((s * (out + end)) / 2, (way[0] + way[1]) / 2, end - out, way[1] - way[0], deep)
    }
    low.done()
    flat.done()
    await step(0.86)
    shops({ k: q, m, parts, wallOf: (a, b, more) => low.wall(a, b, deep, aisle, { long: 0.8, high: 0.58, shade: pale, ...more }), solid, alu, phone })
    low.done()

    // Gates, the red booth, rails. Whoever comes down leaves beside the booth.
    parts.gates(q, { x: 1.25, z: 77, y: deep, yaw: 0, count: 5, kind: 'tripod' })
    const seat = parts.booth(q, { x: -2.0, z: 75.9, y: deep, yaw: PI, kind: 'red' }).seat
    parts.barrier(q, { from: [3.75, 77], to: [wall, 77], y: deep })
    parts.barrier(q, { from: [-1.25, 77.5], to: [-1.25, 76.4], y: deep })
    for (const x of [-1.02, 1.02]) parts.barrier(q, { from: [x, foot + 0.5], to: [x, foot + 1.9], y: deep })
    parts.hanging(q, { x: 0.4, y: -3.05, z: 78.3, yaw: PI, w: 1.9, h: 0.5, back: [['ԵԼՔ', 0.36, '#1d1d1d', 700], ['EXIT', 0.26, '#1d1d1d']], hang: 2.3, lines: [['ԴԵՊԻ ԳՆԱՑՔՆԵՐ', 0.34, '#1d1d1d', 700], ['TO THE TRAINS', 0.24, '#1d1d1d']] })
    parts.hanging(q, { x: 0.4, y: -3.05, z: 73.2, yaw: 0, w: 1.9, h: 0.5, hang: 2.3, lines: 'exit' })
    parts.plate(q, { x: 3.2, y: deep + 1.65, z: to - 0.01, yaw: 0, kind: 'rules' })
    parts.bin(q, { x: 3.7, z: 80.9, y: deep })
    parts.vending(q, { x: 6.3, z: 71.2, y: deep, yaw: 0, kind: 'orange' })
    parts.vending(q, { x: 7.4, z: 71.2, y: deep, yaw: 0, kind: 'orange' })
    await step(0.9)
    q.done(lower, { ambient: 0x3a352c, corners: false })
    await step(0.94)
    // The lid between the tracks.
    const lid = heap({ seed: 25 })
    daylight(lid)
    field(lid, raw, [-5, -0.1, to + 1], [5, -0.1, to + 1], [5, -0.1, 67.4], [-5, -0.1, 67.4], { colour: '#8b877e', cut: 6 })
    for (const s of [-1, 1]) field(lid, raw, ...(s > 0 ? [[5, -1.7, to + 1], [5, -1.7, 67], [5, -0.1, 67], [5, -0.1, to + 1]] : [[-5, -1.7, 67], [-5, -1.7, to + 1], [-5, -0.1, to + 1], [-5, -0.1, 67]]), { colour: '#77726a', cut: 6 })
    lid.done(shaft, { ambient: night ? 0x23252b : 0x4c4b49, corners: false })
    // Seen from below, the daylight behind the glass doors is only a bright picture.
    const far = heap({ seed: 26 })
    far.add(m.gloss, new T.PlaneGeometry(wall * 2, 3.7), 0, 1.9, 49.8, { colour: night ? '#3a3f48' : '#dfe6ea', glow: night ? 0.6 : 1.25 })
    return { seat, foot, run: size.run, card: far.done(lower, { corners: false }) }
  }
}

// ---------------------------------------------------------------- pictures
const sticker = (red) => (g, W, H) => {
  g.fillStyle = red ? '#b9242c' : '#1f8a4c'
  g.beginPath()
  g.roundRect(0, 0, W, H, 3)
  g.fill()
  g.fillStyle = '#fff'
  g.font = `700 ${H * 0.3}px "Noto Sans Armenian","Inter",sans-serif`
  g.textAlign = 'center'
  g.fillText(red ? 'ԵԼՔ' : 'ՄՈՒՏՔ', W / 2, H * 0.62, W * 0.88)
}
// Cut strokes in stone that were letters once.
const worn = (seed) => (g, W, H) => {
  g.fillStyle = '#7f654c'
  g.fillRect(-9, -9, W + 18, H + 18)
  let x = 4, n = seed * 7
  g.lineCap = 'round'
  while (x < W - 10) {
    n = (n * 16807 + 11) % 2147483647
    const w = 5 + (n % 5), kind = n % 6
    if (n % 9) for (const [tone, d] of [['rgba(255,190,150,.32)', 0.9], ['rgba(58,22,12,.62)', 0]]) {
      g.strokeStyle = tone
      g.lineWidth = 1.5
      g.beginPath()
      const a = H * 0.24 + d, b = H * 0.8 + d
      if (kind < 2) g.moveTo(x + d, a), g.lineTo(x + d, b - 4), g.arc(x + w / 2 + d, b - 4, w / 2, PI, 0, true), g.lineTo(x + w + d, a + kind * 5)
      else if (kind < 4) g.moveTo(x + d, b), g.lineTo(x + d, a + 4), g.arc(x + w / 2 + d, a + 4, w / 2, PI, 0), kind === 3 && g.lineTo(x + w + d, b)
      else g.moveTo(x + d, a), g.lineTo(x + d, b), g.lineTo(x + w + d, b), kind === 5 && (g.moveTo(x + d, (a + b) / 2), g.lineTo(x + w - 1 + d, (a + b) / 2))
      g.stroke()
    }
    x += w + 5
  }
}
// A shelf of small things to buy. kind 0: bottles and creams, 1: tins and boxes, 2: china.
const shelf = (kind, rows = 6) => (g, W, H) => {
  const q = g.createLinearGradient(0, 0, 0, H)
  q.addColorStop(0, '#fbfcff')
  q.addColorStop(1, '#cfd6da')
  g.fillStyle = q
  g.fillRect(-9, -9, W + 18, H + 18)
  const tones = [['#c94f6d', '#e8b7c4', '#6d4a8f', '#f2efe9', '#3c6e8f', '#d99a3b', '#222'], ['#b7342a', '#e5c24a', '#2f6f4e', '#3f5fa0', '#e9e4d8', '#d9722e', '#7a4a2a'], ['#f7f6f2', '#dfe6ee', '#5a7ea8', '#f0e4d0', '#a9583e', '#e9ecec', '#cfa24e']][kind]
  let n = 5 + kind
  for (let j = 0; j < rows; j++) {
    const y = ((j + 1) * H) / rows - 2
    let x = 2
    while (x < W - 6) {
      n = (n * 48271 + 3) % 2147483647
      const w = 4 + (n % 7), h = (H / rows) * (0.42 + ((n >> 5) % 40) / 100)
      g.fillStyle = tones[(n >> 3) % tones.length]
      if (kind === 2 && n % 3) {
        g.beginPath()
        g.ellipse(x + w / 2, y - h / 2, w / 2 + 1, h / 2, 0, 0, 7)
        g.fill()
      } else {
        g.fillRect(x, y - h, w, h)
        g.fillRect(x + w * 0.3, y - h - 3, w * 0.4, 4)
      }
      g.fillStyle = 'rgba(255,255,255,.45)'
      g.fillRect(x + 0.6, y - h + 1, 1, h - 2)
      if (n % 2) {
        g.fillStyle = 'rgba(255,255,255,.75)'
        g.fillRect(x + 1, y - h * 0.6, w - 2, h * 0.22)
      }
      x += w + 1 + (n % 3)
    }
    g.fillStyle = 'rgba(90,100,110,.55)'
    g.fillRect(-9, y, W + 18, 2)
  }
}

// The little shops: white frames and lit shelves under the reliefs, caps and bags on wire
// racks along the passage.
function shops({ k, m, parts, wallOf, solid, alu, phone }) {
  const D = deep, tall = aisle - deep
  // A front of glass from a to b along z at x, its face looks towards the middle.
  function front(x, z0, z1, kinds) {
    const s = Math.sign(x), yaw = (-s * PI) / 2, n = kinds.length, w = (z1 - z0) / n
    for (let i = 0; i < n; i++) {
      const z = z0 + (i + 0.5) * w
      if (kinds[i] !== null) {
        parts.board(k, { x: x + s * 0.32, y: D + 1.36, z, yaw, w, h: 1.5, key: 'shelf' + kinds[i], draw: shelf(kinds[i]), glow: 1.05 })
        parts.board(k, { x: x + s * 0.02, y: D + 0.34, z, yaw, w: w - 0.08, h: 0.52, key: 'under' + (i % 3), draw: panel(i % 3), glow: 0 })
      } else k.box(m.gloss, x + s * 0.05, D + 1.05, z, 0.04, 2, w - 0.1, { colour: '#eef0ee', cut: 3 })
      parts.board(k, { x: x + s * 0.0, y: D + 2.2, z, yaw, w: w - 0.06, h: 0.24, key: 'over' + (i % 3), draw: panel(3 + (i % 3)), glow: 0.9 })
      k.box(m.glass, x, D + 1.36, z, 0.012, 1.45, w, { cut: 9 })
    }
    for (let i = 0; i <= n; i++) k.box(m.gloss, x - s * 0.01, D + tall / 2, z0 + i * w, 0.08, tall, 0.07, { colour: alu, cut: 3 })
    for (const y of [0.05, 0.62, 2.07, tall - 0.03]) k.box(m.gloss, x - s * 0.01, D + y, (z0 + z1) / 2, 0.08, 0.07, z1 - z0, { colour: alu, cut: 3 })
    k.lamp(x - s * 0.5, D + 1.5, (z0 + z1) / 2, { long: z1 - z0 - 0.6, ry: PI / 2, power: 0.4, colour: 0xeef4ff, reach: 6 })
    solid(x + s * 0.3, (z0 + z1) / 2, 0.7, z1 - z0)
  }
  // East: one bright row under the hero. West: a glass case, a white door, marble.
  front(-wall - 0.12, 74.96, 78.04, [0, 1, 0])
  front(-wall - 0.12, 78.76, 81.44, [1, null, 0])
  front(wall + 1.9, 74.8, 78.2, [2, 2, null])
  // The rest of the low sides ends at walls.
  wallOf([-wall - 0.02, 70.24], [-wall - 0.02, from])
  solid(-wall - 0.3, (from + 70.24) / 2, 0.6, 70.24 - from)
  wallOf([wall + 0.02, from], [wall + 0.02, 70.24])
  solid(wall + 0.3, (from + 70.24) / 2, 0.6, 70.24 - from)
  for (const s of [-1, 1]) {
    // Behind the pillars, and beside the passage.
    wallOf(s > 0 ? [out, from] : [-out, way[0]], s > 0 ? [out, way[0]] : [-out, from])
    solid(s * (out + 0.2), (from + way[0]) / 2, 0.4, way[0] - from)
    wallOf(s > 0 ? [wall, 70.24] : [-out, 70.24], s > 0 ? [out, 70.24] : [-wall, 70.24])
    solid((s * (wall + out)) / 2, 70, out - wall, 0.4)
    wallOf(s > 0 ? [end + 3, way[1]] : [-wall, way[1]], s > 0 ? [wall, way[1]] : [-end - 3, way[1]])
    solid((s * (wall + end)) / 2, way[1] + 0.2, end - wall + 6, 0.4)
    wallOf(s > 0 ? [out, way[0]] : [-end - 3, way[0]], s > 0 ? [end + 3, way[0]] : [-out, way[0]])
    solid((s * (out + end)) / 2, way[0] - 0.2, end - out + 6, 0.4)
    // North of the passage the hall ends in one line with it.
    // Glass doors at the end of the passage, daylight from the stairs beyond.
    const X = s * end, mid = (way[0] + way[1]) / 2, w = way[1] - way[0]
    for (let i = 0; i <= 4; i++) k.box(m.gloss, X, D + tall / 2, way[0] + (i * w) / 4, 0.09, tall, 0.09, { colour: alu, cut: 3 })
    for (const y of [0.06, 2.06, tall - 0.04]) k.box(m.gloss, X, D + y, mid, 0.07, 0.1, w, { colour: alu, cut: 3 })
    k.box(m.glass, X, D + tall / 2, mid, 0.014, tall, w, { cut: 9 })
    for (const z of [mid - 0.12, mid + 0.12]) k.rod(m.metal, X - s * 0.09, D + 0.75, z, X - s * 0.09, D + 1.75, z, 0.017, { colour: '#d8d8d4', sides: 6 })
    solid(X, mid, 0.2, w)
    for (let i = 0; i < 9; i++) k.box(m.stone, X + s * (3 + i * 0.31), D + 0.15 * (i + 0.5), mid, 0.31, 0.15 * (i + 1), w, { colour: '#8d897f', cut: 2 })
    k.box(m.gloss, X + s * 5.9, D + tall / 2 + 0.7, mid, 0.05, tall + 1.4, w, { colour: '#dce6f0', glow: 1.7, cut: 9 })
    for (const z of way) k.box(m.stone, X + s * 4.5, D + 2.2, z + (z === way[0] ? -0.1 : 0.1), 3.4, 4.4, 0.2, { colour: '#a9a498', cut: 1.5 })
    k.box(m.gloss, X + s * 4.4, D + tall + 1.35, mid, 3.4, 0.05, w, { colour: '#dce6f0', glow: 1.5, cut: 9 })
    // The low ceiling goes on behind the doors, up to where the stairs begin.
    k.box(m.matt, X + s * 1.42, D + tall + 0.05, mid, 2.76, 0.1, w, { colour: '#d9d2ba', cut: 3 })
    k.box(m.matt, X + s * 2.77, D + tall + 0.7, mid, 0.06, 1.4, w, { colour: '#d9d2ba', cut: 3 })
    k.lamp(X + s * 4.6, D + 2.4, mid, { power: 5, colour: 0xe6efff, reach: 13 })
    parts.hanging(k, { x: X - s * 1.6, y: aisle - 0.27, z: mid, yaw: (-s * PI) / 2, w: 2.1, h: 0.42, hang: 0.1, lines: s > 0 ? [['ՍԵՎԱՆԻ ՓՈՂՈՑ', 0.36, '#1d1d1d', 700], ['Sevan Street', 0.27, '#1d1d1d']] : [['ԵՐԿԱԹՈՒՂԱՅԻՆ ԿԱՅԱՐԱՆ', 0.32, '#1d1d1d', 700], ['Railway Station', 0.27, '#1d1d1d']] })
  }
  market({ k, m, parts, solid, alu, phone })
}
// Coloured strips of a shop front, without any name of a firm.
const panel = (kind) => (g, W, H) => {
  const tones = ['#f4f4f0', '#e9eef4', '#f6ecd9', '#c8342c', '#f2f2ee', '#2f5fa8'][kind]
  g.fillStyle = tones
  g.fillRect(-9, -9, W + 18, H + 18)
  const dots = ['#c8342c', '#e59a2c', '#3f8f5a', '#2f5fa8', '#8d4a8f']
  for (let i = 0; i < 9; i++) {
    g.fillStyle = kind > 2 ? 'rgba(255,255,255,.85)' : dots[(i + kind) % 5]
    if (kind === 4) g.fillStyle = dots[i % 5]
    if (kind > 2) g.fillRect(((i * 37 + kind * 11) % 100) * 0.01 * W, H * 0.3, W * 0.06, H * 0.4)
    else {
      g.beginPath()
      g.arc(((i * 29 + 9) % 100) * 0.01 * W, H * (0.3 + ((i * 17) % 45) * 0.01), H * (0.1 + (i % 3) * 0.05), 0, 7)
      g.fill()
    }
  }
}
function market({ k, m, parts, solid, alu, phone }) {
  const caps = ['#1f2a44', '#22242a', '#b8a06a', '#7d2530', '#d8d3c4', '#4a5a3a', '#6b6f76', '#c9a3a8', '#2f4d78', '#3a2c26'], roll = k.roll
  const dome = new T.SphereGeometry(0.105, phone ? 6 : 9, phone ? 3 : 4, 0, 2 * PI, 0, PI / 2), peak = new T.CylinderGeometry(0.1, 0.1, 0.012, phone ? 6 : 9, 1, false, -PI / 2, PI)
  for (const s of [-1, 1]) {
    // A wire rack along the north side, full from floor to ceiling.
    const x0 = s * 10.4, x1 = s * 16.4, z = way[1] - 0.22, step = phone ? 0.42 : 0.27
    for (let x = min(x0, x1); x <= max(x0, x1) + 0.01; x += 1) k.rod(m.metal, x, deep, z + 0.06, x, aisle - 0.12, z + 0.06, 0.012, { colour: '#8d8f90', sides: 4 })
    for (let j = 0; j < (phone ? 5 : 8); j++) {
      const y = aisle - 0.36 - j * (phone ? 0.4 : 0.245)
      k.rod(m.metal, x0, y + 0.13, z, x1, y + 0.13, z, 0.007, { colour: '#8d8f90', sides: 4 })
      for (let x = min(x0, x1) + 0.12; x < max(x0, x1); x += step) {
        if (roll() < 0.05) continue
        const colour = caps[floor(roll() * caps.length)], rx = -0.75 + roll() * 0.2, ry = PI + (roll() - 0.5) * 0.5
        k.into(x, y, z - 0.05, { rx, ry })
        k.add(m.rough, dome, 0, 0, 0, { colour })
        k.add(m.rough, peak, 0, 0.0, 0.07, { colour, ry: 0, s: [0.95, 1, 1.2] })
        k.out()
      }
    }
    // Bags in a heap below.
    for (let x = min(x0, x1) + 0.3; x < max(x0, x1); x += 0.44) k.box(m.rough, x, deep + 0.17, z - 0.2, 0.38, 0.32, 0.3, { colour: caps[floor(roll() * caps.length)], soft: 0.08, ry: (roll() - 0.5) * 0.5 })
    solid((x0 + x1) / 2, way[1] - 0.25, 6.2, 0.7, { clear: true })
    // Toys, glasses and small things opposite, in white cases.
    for (let i = 0; i < 3; i++) {
      const x = s * (11 + i * 2.1)
      k.box(m.gloss, x, deep + 0.45, way[0] + 0.3, 1.9, 0.9, 0.55, { colour: '#e6e6e1', cut: 2 })
      k.box(m.glass, x, deep + 1.3, way[0] + 0.3, 1.86, 0.8, 0.5, { cut: 9 })
      parts.board(k, { x, y: deep + 1.31, z: way[0] + 0.07, yaw: PI, w: 1.84, h: 0.78, key: 'case' + (i % 2), draw: shelf(1 + (i % 2), 3), glow: 0.95 })
      for (const y of [1.3, 1.7]) k.box(m.gloss, x, deep + y, way[0] + 0.3, 1.88, 0.03, 0.54, { colour: alu, cut: 9 })
      for (const e of [-0.93, 0.93]) k.box(m.gloss, x + e, deep + 1.3, way[0] + 0.56, 0.04, 0.84, 0.04, { colour: alu, cut: 9 })
      k.lamp(x, deep + 1.5, way[0] + 0.9, { power: 0.18, colour: 0xf2f6ff, reach: 4 })
    }
    solid(s * 13.1, way[0] + 0.3, 6.1, 0.65, { clear: true })
  }
}
