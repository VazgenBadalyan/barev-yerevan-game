import { paint, phone, scene, std } from './engine.js'
import { gateGlass, Leaves, Shell } from './metroGateKit.js'
import { evening } from './squareShow.js'
import { arms, ceiling, floor, flowers, parapet, pillars, room, signs, site, stairs, street } from './metroGateBarekamutyunPlan.js'

// How the way down to Barekamutyun is drawn: two stairs in the pavement with pale stone
// walls and a dark coping, the low room under the square with its beams and the black
// meander on the wall, and the row of aluminium doors. Frame and heights as in the plan.
const { PI, abs, cos, exp, hypot, max, min, sin } = Math
const pale = 0xbdb8ac, dark = 0x505255, step = 0x9d988f, wallOf = 0xcfcfca, beamOf = 0xc9ccca, alu = 0xa9acab, tile = 0x5c5d5e
const clamp = (v) => min(1, max(0, v))
const [b, a] = stairs, t = 0.36
const slabs = { kind: 'courses', colour: pale, gloss: 0.16, cut: 1.6 }
const stone = { kind: 'steel', colour: dark, gloss: 0.42, cut: 2.4 }
const inside = { always: true, snow: 0 }

// ---- light
const tubes = []
for (let x = -7.6; x < 3; x += 2.2) for (const z of [-2.2, 2.2]) tubes.push([x, z])
const panels = [[4.6, -2.4], [4.6, 0], [4.6, 2.4], [6.6, -1.2], [6.6, 1.2]]
const mouth = ([x, , z]) => (abs(x - b.x) < 2 && z < -room.z ? -12.6 - z : abs(x - a.x) < 2.2 && z > room.z ? z - 5.7 : -99) // metres up the stair from its mouth
function lampAt(p, n) {
  const [x, y, z] = p, up = n[1] > 0.5 ? 1 : n[1] < -0.5 ? 0.55 : 0.8, out = mouth(p)
  if (y > ceiling + 0.5) return 0
  if (out > -99) return out > 0 ? 0.5 * exp(-out / 2.6) * up : up * (0.5 + 0.5 * exp(-abs(abs(z) - room.z) / 2.5))
  if (x > room.x1 + 0.05) return 0.85 * up
  let sum = 0.13
  for (const [u, v] of x < 3.4 ? tubes : panels) sum += 0.86 / (1.5 + (x - u) ** 2 + (z - v) ** 2)
  return sum * up
}
function skyAt(p, n) {
  const [x, y, z] = p, out = mouth(p)
  if (y > street(x, z) - 0.05) return 1
  if (out >= -0.05) return max(0.42, 1 - 0.46 * clamp((street(x, z) - y) / 4.4)) * (n[1] < -0.5 ? 0.6 : 1)
  if (out > -99) return 0.12 + 0.32 * exp(out / 1.6)
  return 0.12
}
const snowAt = ([x, y, z]) => {
  if (y > street(x, z) + 0.3) return 1
  const q = z < 0 ? b : a
  return 0.22 + 0.56 * clamp((abs(x - q.x) - 0.6) / 0.8)
}

// Upright faces: seen from the side s (1: from where x or z grows).
const helpers = (s) => {
  const f = (y, x, z) => (typeof y === 'function' ? y(x, z) : y)
  return {
    x(x, z0, z1, y0, y1, side, o) {
      const [p, q] = side > 0 ? [z1, z0] : [z0, z1]
      s.quad([x, f(y0, x, p), p], [x, f(y0, x, q), q], [x, f(y1, x, q), q], [x, f(y1, x, p), p], o)
    },
    z(z, x0, x1, y0, y1, side, o) {
      const [p, q] = side > 0 ? [x0, x1] : [x1, x0]
      s.quad([p, f(y0, p, z), z], [q, f(y0, q, z), z], [q, f(y1, q, z), z], [p, f(y1, p, z), z], o)
    },
    floor: (x0, x1, z0, z1, y, o) => s.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], o),
    ceiling: (x0, x1, z0, z1, y, o) => s.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], o),
  }
}

// ---- what stands in the street: the two stairs
function trenches(o) {
  const s = new Shell({ light: (p, n) => [skyAt(p, n), lampAt(p, n)], snow: snowAt }), w = helpers(s)
  const top = (x, z) => street(x, z) + parapet - 0.1, low = (x, z) => street(x, z) - 0.3
  const cap = (x, z) => street(x, z) + parapet
  for (const q of stairs) {
    const l = q.x - q.w / 2, r = q.x + q.w / 2, z0 = q.z - q.d / 2, z1 = q.z + q.d / 2, way = q.down === 'z+' ? 1 : -1
    const foot = way > 0 ? z1 : z0, head = way > 0 ? z0 : z1
    s.stair(q, { tread: { kind: 'slabs', colour: step, gloss: 0.1, cut: 1.5 }, riser: { kind: 'plain', colour: 0x7a766e, cut: 1.5 } })
    // The walls end below the steps, a little under each of them.
    const n = 5
    for (let i = 0; i < n; i++) {
      const p = head + ((foot - head) * i) / n, e = head + ((foot - head) * (i + 1)) / n
      const under = (x, z) => max(floor, q.y0 - (abs(z - head) / q.d) * (q.y0 - q.y1) - 0.45)
      w.x(l, min(p, e), max(p, e), under, top, 1, slabs)
      w.x(r, min(p, e), max(p, e), under, top, -1, slabs)
    }
    const end = foot + way * t
    const [za, zb] = [min(head, end), max(head, end)]
    w.x(l - t, za, zb, low, top, -1, slabs)
    w.x(r + t, za, zb, low, top, 1, slabs)
    // over the mouth
    w.z(foot, l, r, ceiling, top, -way, slabs)
    w.z(end, l - t, r + t, low, top, way, slabs)
    s.block([l, ceiling, min(foot, end)], [r, ceiling + 0.02, max(foot, end)], { but: 'x z y+', ...slabs })
    // the coping of dark granite, and a block of it at the head of each wall
    s.block([l - t - 0.05, top, za], [l + 0.05, cap, zb], { but: way > 0 ? 'z-' : 'z+', ...stone })
    s.block([r - 0.05, top, za], [r + t + 0.05, cap, zb], { but: way > 0 ? 'z-' : 'z+', ...stone })
    s.block([l + 0.05, top, min(foot, end) - 0.05], [r - 0.05, cap, max(foot, end) + 0.05], { but: 'x', ...stone })
    for (const x of [l - t / 2, r + t / 2]) s.block([x - 0.27, low, min(head, head - way * 0.5)], [x + 0.27, (x, z) => cap(x, z) + 0.12, max(head, head - way * 0.5)], { but: 'y-', ...stone, cut: 1.2 })
    // hand rails of steel on both walls
    for (const [x, k] of [[l, 1], [r, -1]]) {
      const at = (z, h) => [x + k * 0.09, q.y0 - (abs(z - head) / q.d) * (q.y0 - q.y1) + h, z]
      s.bar(at(head + way * 0.2, 0.88), at(foot - way * 0.1, 0.88), 0.045, 0.045, { colour: 0xb7bab9, gloss: 0.7, snow: 0 })
      for (let i = 0; i < 7; i++) {
        const z = head + way * (0.5 + (i * (q.d - 0.8)) / 6), p = at(z, 0.8)
        s.block([min(x, p[0]), p[1], z - 0.015], [max(x, p[0]) + 0.01, p[1] + 0.09, z + 0.015], { but: 'y-', colour: 0x8f9291, gloss: 0.5, cut: 9, snow: 0 })
      }
    }
  }
  return s.build('Barekamutyun metro, stairs', o)
}

// ---- below the square
// The band of the meander as a walk on a grid of 0.3 m: right, up, left, down.
const meander = 'r4u5r3d6r3u4r2d2l1d1r3u6r5d4l3u2r1d1r1u0d2r4u5r2d6r3u6r4d3l2d2r4u5r3d5r2'
function band(draw, long) {
  let x = 0.4, y = 0.75
  for (const [, way, n] of meander.matchAll(/([rlud])(\d)/g)) {
    const [dx, dy] = { r: [1, 0], l: [-1, 0], u: [0, 1], d: [0, -1] }[way], X = x + dx * n * 0.24, Y = min(2.45, max(0.5, y + dy * n * 0.29))
    if (X > long - 0.4) break
    draw(min(x, X) - 0.09, max(x, X) + 0.09, min(y, Y) - 0.09, max(y, Y) + 0.09)
    x = X
    y = Y
  }
}
function below(o) {
  const s = new Shell({ light: (p, n) => [skyAt(p, n), lampAt(p, n)], snow: () => 0 }), w = helpers(s)
  const { x0, x1, z } = room, plates = { kind: 'tiles', colour: wallOf, gloss: 0.3, cut: 1.3, ...inside }, ground = { kind: 'tiles', colour: tile, gloss: 0.5, cut: 1.4, ...inside }
  const concrete = { kind: 'concrete', colour: beamOf, cut: 1.6, ...inside }, deep = ceiling + 0.3, y = floor
  const sides = (q) => [q.x - q.w / 2, q.x + q.w / 2]
  const [bl, br] = sides(b), [al, ar] = sides(a)
  w.floor(x0, x1, -z, z, y, ground)
  // walls, open where the ways from the stairs come in
  for (const [p, q] of [[x0, bl], [br, x1]]) w.z(-z, p, q, y, deep, 1, plates)
  for (const [p, q] of [[x0, al], [ar, x1]]) w.z(z, p, q, y, deep, -1, plates)
  w.x(x0, -z, z, y, deep, 1, plates)
  for (const { x, z0, z1, w: wide } of arms) {
    const l = x - wide / 2, r = x + wide / 2
    // as far as below the last step, which the stair leaves out
    w.floor(l, r, z0 < 0 ? z0 - 0.34 : z0, z0 < 0 ? z1 : z1 + 0.34, y, ground)
    w.x(l, z0, z1, y, ceiling, 1, plates)
    w.x(r, z0, z1, y, ceiling, -1, plates)
    w.ceiling(l, r, z0, z1, ceiling, concrete)
    const face = z0 < 0 ? z1 : z0
    w.z(face, l, r, ceiling, deep, z0 < 0 ? 1 : -1, concrete)
  }
  // a grating at the foot of each stair
  for (const [q, at] of [[b, -12.35], [a, 5.45]]) w.floor(q.x - q.w / 2, q.x + q.w / 2, at - 0.14, at + 0.14, y + 0.012, { kind: 'grille', colour: 0x6a6b6a, gloss: 0.4, ...inside })
  // beams across, tubes between them
  w.ceiling(x0, 3.4, -z, z, deep, { ...concrete, colour: 0xbdbbb3 })
  for (let x = x0 + 0.55; x < 3.4; x += 1.1) if (abs(x - pillars[0][0]) > 0.3) s.block([x - 0.12, ceiling, -z], [x + 0.12, deep, z], { but: 'y+ z', ...concrete, cut: 2.1 })
  for (const [x, v] of tubes) {
    s.block([x - 0.09, deep - 0.07, v - 0.66], [x + 0.09, deep - 0.01, v + 0.66], { but: 'y+', colour: 0xbfc1be, cut: 9, ...inside })
    s.block([x - 0.03, deep - 0.13, v - 0.6], [x + 0.03, deep - 0.075, v + 0.6], { but: 'y+', colour: 0xffffff, lamp: 3, cut: 9, ...inside })
  }
  // a heavy beam lies on the pillars
  s.block([pillars[0][0] - 0.34, ceiling - 0.14, -z], [pillars[0][0] + 0.34, deep, z], { but: 'y+ z', ...concrete, cut: 1.4 })
  // square plates over the last metres before the doors
  s.block([3.4, ceiling - 0.02, -z], [3.46, deep, z], { but: 'y+ x+ z', ...concrete })
  w.ceiling(3.4, x1, -z, z, ceiling - 0.02, { kind: 'tiles', colour: 0xd6d6d0, cut: 1.5, ...inside })
  for (const [x, v] of panels) w.ceiling(x - 0.28, x + 0.28, v - 0.58, v + 0.58, ceiling - 0.04, { colour: 0xffffff, lamp: 2.7, cut: 9, ...inside })
  for (const [x, v] of pillars) s.block([x - 0.28, y, v - 0.28], [x + 0.28, ceiling - 0.14, v + 0.28], { but: 'y', kind: 'granite', colour: 0x72726f, gloss: 0.36, cut: 1.5, ...inside })
  // The black meander on the wall opposite the first stair and on the end wall.
  const ink = { colour: 0x2a2a2a, gloss: 0.25, cut: 9, ...inside }
  band((u, U, v, V) => U < al - x0 - 0.1 && w.z(z - 0.02, al - U, al - u, y + v, y + V, -1, ink), 7.4)
  band((u, U, v, V) => w.x(x0 + 0.02, -z + u, -z + U, y + v, y + V, 1, ink), 2 * z)
  band((u, U, v, V) => w.z(z - 0.02, ar + u, ar + U, y + v, y + V, -1, ink), x1 - ar)
  doors(s, w)
  hall(s, w)
  bouquets(s)
  return s.build('Barekamutyun metro, passage', o, { shadow: false })
}

// Eight narrow leaves of aluminium, some of them open, and upright slats above them.
const leaves = 8, wide = (2 * room.z) / leaves, high = 2.2
const ajar = { 1: -1.35, 3: 1.4, 4: -1.3, 5: 1.25 }
function doors(s, w) {
  const x = room.x1, { z } = room, metal = { kind: 'plain', colour: alu, gloss: 0.6, cut: 1.6, ...inside }
  for (const [y, h] of [[high, 0.09], [ceiling - floor - 0.09, 0.09]]) s.block([x - 0.05, floor + y, -z], [x + 0.05, floor + y + h, z], { but: 'z', ...metal })
  for (let i = 0; i <= 76; i++) {
    const v = -z + 0.06 + (i * (2 * z - 0.12)) / 76
    s.block([x - 0.035, floor + high + 0.09, v - 0.022], [x + 0.035, ceiling - 0.09, v + 0.022], { but: 'y x+', ...metal, cut: 9 })
  }
  w.x(x + 0.06, -z, z, floor + high + 0.09, ceiling - 0.09, -1, { colour: 0x2b2c2c, cut: 3, ...inside })
  for (let i = 0; i <= leaves; i++) {
    const v = -z + i * wide
    s.block([x - 0.05, floor, max(-z, v - 0.035)], [x + 0.05, floor + high, min(z, v + 0.035)], { but: 'y', ...metal })
  }
  for (let i = 0; i < leaves; i++) {
    const p = leaf(i), bar = (u0, u1, y0, y1, d = 0.02) => {
      const c = [p(u0, y0, -d), p(u1, y0, -d), p(u1, y1, -d), p(u0, y1, -d)], e = [p(u0, y0, d), p(u1, y0, d), p(u1, y1, d), p(u0, y1, d)]
      s.quad(...c, metal)
      s.quad(e[1], e[0], e[3], e[2], metal)
      s.quad(e[0], c[0], c[3], e[3], metal)
      s.quad(c[1], e[1], e[2], c[2], metal)
    }
    const W = wide - 0.08
    bar(0, 0.09, 0.02, high - 0.02)
    bar(W - 0.09, W, 0.02, high - 0.02)
    bar(0.09, W - 0.09, 0.02, 0.24)
    bar(0.09, W - 0.09, high - 0.13, high - 0.02)
    bar(W - 0.17, W - 0.13, 0.85, 1.4, 0.06)
  }
}
// A place on a leaf: u from its hinge, y up, d through it. Seen from the room, z falls to the right.
function leaf(i) {
  const odd = i % 2, hinge = room.z - i * wide - (odd ? wide - 0.04 : 0.04), turn = ajar[i] ?? 0, way = odd ? 1 : -1
  const c = cos(turn), k = abs(sin(turn))
  // Mirrored leaves keep their front to the room.
  return (u, y, d) => {
    const v = odd ? wide - 0.08 - u : u, l = odd ? v : u
    return [room.x1 + l * k + d * c, floor + y, hinge + way * l * c + d * k * way * -1]
  }
}
// The first metres of the round hall, as one sees them through the glass.
function hall(s, w) {
  const x = room.x1 + 0.08, X = x + 5.6, Z = room.z + 0.6, gold = { kind: 'granite', colour: 0xd9cba1, gloss: 0.45, cut: 1.4, ...inside }
  w.floor(room.x1, X, -Z, Z, floor, { kind: 'tiles', colour: 0x7d5a48, gloss: 0.66, cut: 1.5, ...inside })
  w.ceiling(x, X, -Z, Z, ceiling + 0.35, { kind: 'coffers', colour: 0xe6ddc9, cut: 1.5, ...inside })
  w.x(X, -Z, Z, floor, ceiling + 0.35, -1, gold)
  w.z(-Z, x, X, floor, ceiling + 0.35, 1, gold)
  w.z(Z, x, X, floor, ceiling + 0.35, -1, gold)
  // the bright mouth of the escalators in the far wall
  for (let i = 0; i < 4; i++) {
    const r = 2.5 - i * 0.24, n = 12, at = (k, q) => [X - 0.03 - i * 0.03, floor + 0.3 + r * sin((k / n) * PI) * q, -r * cos((k / n) * PI) * -1 * q]
    for (let k = 0; k < n; k++) s.quad(at(k, 0.001), at(k + 1, 0.001), at(k + 1, 1), at(k, 1), { colour: i % 2 ? 0xc9d4de : 0xefe9dd, lamp: 1.5 - i * 0.16, cut: 9, double: true, ...inside })
  }
  for (let i = 0; i < 6; i++) {
    const v = -2.9 + i * 1.12
    s.block([x + 2.3, floor, v - 0.13], [x + 3.6, floor + 1.02, v + 0.13], { but: 'y-', colour: 0xb6b8b7, gloss: 0.75, cut: 2, ...inside })
  }
}
// Buckets with cut flowers on a low stand beside the doors.
function bouquets(s) {
  let seed = 11
  const luck = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const { x, z, w, d } = flowers, tints = [0xb3262e, 0xe8e2d6, 0xd9a6b4, 0xd8b23c, 0xc4568a, 0xe0e0e6]
  s.block([x - w / 2, floor, z - d / 2], [x + w / 2, floor + 0.42, z + 0.02], { but: 'y-', kind: 'plain', colour: 0x5a4433, cut: 1.5, ...inside })
  for (let i = 0; i < 9; i++) {
    const back = i < 5, u = x - w / 2 + 0.24 + (back ? i * 0.43 : 0.2 + (i - 5) * 0.43), v = back ? z - 0.17 : z + 0.2, y = floor + (back ? 0.42 : 0), tint = tints[(i * 5) % 6]
    s.post(u, v, y, y + 0.32, 0.13, { n: 7, colour: [0x44545c, 0x2f5a46, 0x8c8f8d][i % 3], gloss: 0.3, cap: false, ...inside })
    // Heads of flowers: small tilted leaves that cross, with some green between them.
    for (let k = 0; k < 26; k++) {
      const a = luck() * 2 * PI, r = 0.17 * Math.sqrt(luck()), p = [u + r * cos(a), y + 0.6 + luck() * 0.1 - r * 0.9, v + r * sin(a)], e = 0.026 + luck() * 0.014, green = k % 5 === 0
      for (const [turn, lean] of [[a, 0.5], [a + 1.6, 0.5], [a + 0.8, -0.25]]) {
        const c = e * cos(turn), g = e * sin(turn), up = e * (1 - abs(lean) * 0.4), o = [c * lean, g * lean]
        s.quad([p[0] - g - o[0], p[1] - up, p[2] + c - o[1]], [p[0] + g - o[0], p[1] - up, p[2] - c - o[1]], [p[0] + g + o[0], p[1] + up, p[2] - c + o[1]], [p[0] - g + o[0], p[1] + up, p[2] + c + o[1]], { colour: green ? 0x3f5a34 : tint, cut: 9, double: true, ...inside })
      }
      const f = 0.02 * sin(a), h = 0.02 * cos(a)
      s.quad([p[0] - f, p[1], p[2] + h], [p[0] + f, p[1], p[2] - h], [u + (p[0] - u) * 0.6 + f, y + 0.28, v + (p[2] - v) * 0.6 - h], [u + (p[0] - u) * 0.6 - f, y + 0.28, v + (p[2] - v) * 0.6 + h], { colour: 0x37502f, cut: 9, double: true, ...inside })
    }
  }
}

// ---- glass of the doors, the small plates on them and the white box with the blue М
function panes(o) {
  const g = new Leaves(), W = wide - 0.08
  for (let i = 0; i < leaves; i++) {
    const p = leaf(i)
    g.quad(p(0.09, 0.24, 0), p(W - 0.09, 0.24, 0), p(W - 0.09, high - 0.13, 0), p(0.09, high - 0.13, 0))
  }
  const m = g.build('Barekamutyun metro, glass', gateGlass(), o)
  m.receiveShadow = false
  m.renderOrder = 2
  return m
}
const sheet = () =>
  paint(512, 256, (g, w, h) => {
    g.fillStyle = '#e9ebea'
    g.fillRect(0, 0, w, h)
    g.strokeStyle = '#c3c8ca'
    g.lineWidth = 5
    g.strokeRect(2, 2, 252, 252)
    // The pointed letter with straight feet.
    g.fillStyle = '#27408f'
    g.beginPath()
    for (const [x, y] of [[30, 212], [30, 197], [42, 197], [84, 46], [92, 46], [128, 148], [164, 46], [172, 46], [214, 197], [226, 197], [226, 212], [160, 212], [160, 197], [174, 197], [156, 118], [128, 204], [100, 118], [82, 197], [96, 197], [96, 212]]) g.lineTo(x, y)
    g.fill()
    const plate = (y, colour, text) => {
      g.fillStyle = colour
      g.fillRect(272, y + 38, 224, 62)
      g.beginPath()
      g.arc(384, y + 40, 36, PI, 0)
      g.fill()
      g.strokeStyle = g.fillStyle = '#eef0ea'
      g.lineWidth = 6
      g.beginPath()
      g.arc(382, y + 26, 13, PI * 0.95, PI * 2)
      g.lineTo(395, y + 40)
      g.stroke()
      g.font = '700 34px "Noto Sans Armenian","Inter",sans-serif'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillText(text, 384, y + 70, 206)
    }
    plate(12, '#2c7a4b', 'ՄՈՒՏՔ')
    plate(136, '#a8332f', 'ՄՈՒՏՔ ՉԿԱ')
  })
function pictures(o) {
  const g = new Leaves(), px = (x, y, w, h) => [x / 512, y / 256, w / 512, h / 256]
  const h = 0.36
  for (const { x, z } of signs) for (const k of [1, -1]) {
    const y = street(x, z) + 2.62
    g.quad([x - k * h, y, z + k * 0.095], [x + k * h, y, z + k * 0.095], [x + k * h, y + 2 * h, z + k * 0.095], [x - k * h, y + 2 * h, z + k * 0.095], px(0, 0, 256, 256))
  }
  for (const [i, red] of [[0, 1], [2, 1], [6, 0], [7, 0]]) {
    const p = leaf(i)
    g.quad(p(0.3, 1.42, -0.012), p(0.7, 1.42, -0.012), p(0.7, 1.62, -0.012), p(0.3, 1.62, -0.012), px(272, red ? 136 : 12, 224, 100))
  }
  const map = sheet(), stuff = std(0xffffff, { map, roughness: 0.5, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: 0 })
  const m = g.build('Barekamutyun metro, sign', stuff, o)
  m.onBeforeRender = () => (stuff.emissiveIntensity = 0.02 + 0.5 * evening.value)
  return m
}
function post(o) {
  const s = new Shell(), metal = { colour: 0x8a9094, gloss: 0.4, cut: 9 }
  for (const { x, z } of signs) {
    const y = street(x, z)
    s.post(x, z, y - 0.2, y + 2.62, 0.035, { n: 8, ...metal, cap: false })
    s.block([x - 0.38, y + 2.6, z - 0.09], [x + 0.38, y + 3.36, z + 0.09], { ...metal, colour: 0xdfe2e1 })
  }
  return s.build('Barekamutyun metro, sign post', o)
}

export function gateBarekamutyun(build) {
  let low = []
  // A phone draws a place only when it is shown for the first time, see whenNear.js.
  const place = build(site, 'Barekamutyun metro', () => {
    trenches(scene)
    pictures(scene)
    post(scene)
    low = [below(scene), panes(scene)]
  }, 0)
  return (p) => {
    const d = hypot(p.x - site.origin.x, p.z - site.origin.z)
    place.visible = d < (phone ? 130 : 190)
    for (const m of low) m.visible = d < 45
  }
}
