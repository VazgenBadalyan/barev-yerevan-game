// What stands and hangs in Yerevan at New Year. Every drawing starts on the ground
// at 0, 0 and looks along +z. Its footprint for the collisions is in winterPlan.js.
import { Kit, TAU, azure, frost, honey, ivory, jade, look, ruby } from './winterKit.js'

const { sin, cos, PI, hypot, max, min } = Math
const sides = [-1, 1]
const snow = look('snow', 0xffffff, 0, 1.6),
  timber = look('plank', 0x8a5a36, 0, 1.5),
  timberDark = look('plank', 0x5d3a22, 0, 1.5),
  spray = look('spray', 0x5c8f62, 0, 0),
  frosted = look('frosted', 0xd3e4dd, 0, 0),
  steel = look('plain', 0x3a3f45),
  white = look('plain', 0xf4f6f8, 0.25),
  gold = look('plain', 0xe0ac4c, 0.12),
  red = look('plain', 0xb3202a, 0.08),
  black = look('plain', 0x16181a),
  carrot = look('plain', 0xe8782c)
const festive = [red, gold, look('plain', 0xd9dde2, 0.12), look('plain', 0x1f7f8c, 0.08), look('plain', 0xc9323b, 0.08)]

// Snow lies a little uneven on a slope: a, b at the eaves, c, d at the ridge.
function drift(o, a, b, c, d, thick) {
  const n = 5,
    mix = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t)
  let last
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      h = thick * (0.7 + 0.5 * o.chance())
    const lo = mix(a, b, t),
      hi = mix(d, c, t)
    const now = [lo, [lo[0], lo[1] + h * 0.8, lo[2]], [hi[0], hi[1] + h, hi[2]]]
    if (last) {
      o.quad(last[0], now[0], now[1], last[1], snow)
      o.quad(last[1], now[1], now[2], last[2], snow)
    }
    if (i === 0) o.tri(d, now[0], now[1], snow), o.tri(d, now[1], now[2], snow)
    if (i === n) o.tri(now[1], now[0], c, snow), o.tri(now[2], now[1], c, snow)
    last = now
  }
}
// Fir twigs around a line, with bulbs among them.
export function garland(o, a, b, { sag = 0, r = 0.09, colours = [honey], step = 0.16, size = 0.34, balls = 0 } = {}) {
  const l = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
    n = max(2, Math.round((l / 0.15) * o.fine))
  const q = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]
  for (let i = 0; i < n; i++) {
    const p = q(i / n),
      e = q(min(1, (i + 2.1) / n))
    for (let k = 0; k < 2; k++) {
      const t = PI * (k + o.chance(0.15, 0.85)),
        s = o.chance(0.75, 1.25)
      const tip = [e[0] + r * 0.5 * cos(t), e[1] + r * 0.7 * sin(t), e[2] + r * o.chance(0.1, 0.8)]
      const m = [cos(t) * 0.35, sin(t) * 0.35 + 0.35, 0.86]
      o.branch(o.chance() < 0.16 ? frosted : spray, p, tip, r * 2.5, 0, m, [s * 0.75, s * 1.15])
    }
  }
  const m = max(1, Math.round(l / step))
  for (let i = 0; i <= m; i++) {
    const p = q(i / m)
    o.bulb(p[0], p[1] + r * 0.5 * sin(i * 2.4), p[2] + r * 1.05, colours[i % colours.length], size)
  }
  for (let i = 1; i <= balls; i++) {
    const p = q(i / (balls + 1))
    o.ball(festive[i % festive.length], p[0], p[1] - r * 0.9, p[2] + r * 0.6, 0.062, 6, 4)
  }
}
export function wreath(o, x, y, z, r = 0.3) {
  const n = 12
  for (let i = 0; i < n; i++) {
    const a = (TAU * i) / n,
      b = (TAU * (i + 1)) / n
    garland(o, [x + r * cos(a), y + r * sin(a), z], [x + r * cos(b), y + r * sin(b), z], { r: r * 0.3, step: 9, size: 0 })
  }
  for (let i = 0; i < 9; i++) o.bulb(x + r * cos((i * TAU) / 9), y + r * sin((i * TAU) / 9), z + r * 0.32, honey, 0.26)
  for (let i = 0; i < 5; i++) o.ball(festive[i], x + r * cos(i * 1.2566 + 0.4), y + r * sin(i * 1.2566 + 0.4), z + r * 0.28, r * 0.15, 6, 4)
  bow(o, x, y - r, z + r * 0.36, r * 0.42)
}
function bow(o, x, y, z, s, skin = red) {
  for (const k of sides) {
    o.quad([x, y - s * 0.12, z], [x + k * s, y - s * 0.5, z + s * 0.2], [x + k * s, y + s * 0.5, z + s * 0.2], [x, y + s * 0.12, z], skin)
    if (k < 0) o.quad([x, y + s * 0.12, z], [x + k * s, y + s * 0.5, z + s * 0.2], [x + k * s, y - s * 0.5, z + s * 0.2], [x, y - s * 0.12, z], skin)
    o.tri([x, y, z], [x + k * s * 0.75, y - s * 1.3, z + 0.01], [x + k * s * 0.35, y - s * 1.4, z + 0.01], skin)
    o.tri([x + k * s * 0.35, y - s * 1.4, z + 0.01], [x + k * s * 0.75, y - s * 1.3, z + 0.01], [x, y, z], skin)
  }
  o.ball(skin, x, y, z + s * 0.12, s * 0.2, 6, 4)
}

// A house of the fair: brown boards, an open counter under a gable full of twigs.
// `kind` picks the board and what lies under it, see winterSheet.js. Coffee has the pots
// and cups of the hot wine, the toys for the tree stand on the shelf of the gifts.
const shelf = (sign) => sign % 6
const walls = { brown: timber, dark: timberDark, blue: look('plank', 0x8fa9bf, 0, 1.5) }
export function house(o, { kind = 0, w = 2.7, d = 2.1, wall = 'brown', sign = kind % 8, lights = [honey] } = {}) {
  wall = walls[wall]
  const h = 2.18,
    ridge = 3.12,
    f = d / 2,
    l = -w / 2,
    r = w / 2
  o.box(wall, 0, 0, -f + 0.05, w, h, 0.1)
  for (const k of sides) o.box(wall, k * (w / 2 - 0.05), 0, 0, 0.1, h, d)
  // Counter, posts and the board below the roof.
  o.box(wall, 0, 0, f - 0.05, w, 0.98, 0.1)
  o.box(timberDark, 0, 0.98, f + 0.06, w + 0.1, 0.06, 0.5)
  for (const k of sides) o.box(timberDark, k * (w / 2 - 0.07), 1.04, f - 0.05, 0.14, h - 1.04, 0.14)
  o.box(timberDark, 0, h - 0.34, f - 0.03, w, 0.34, 0.12)
  // The lit inside with its shelves, and goods on the counter itself.
  o.quad([l + 0.1, 0.98, -f + 0.42], [r - 0.1, 0.98, -f + 0.42], [r - 0.1, h - 0.1, -f + 0.42], [l + 0.1, h - 0.1, -f + 0.42], look('goods' + shelf(sign), 0xffffff, 0.95, 0))
  o.quad([l + 0.1, 0.99, f], [r - 0.1, 0.99, f], [r - 0.1, 0.99, -f + 0.42], [l + 0.1, 0.99, -f + 0.42], look('plank', 0xc99a63, 0.5, 1.5))
  for (let i = 0; i < 6; i++) {
    const x = l + 0.35 + ((w - 0.7) * i) / 5
    if (shelf(sign) === 1) o.turned(festive[i % 5], x, f + 0.1, [[1.04, 0.05], [1.17, 0.055], [1.17, 0]], 7)
    else if (i % 2) o.ball(festive[(i + kind) % 5], x, 1.12, f + 0.1, 0.075, 7, 5)
    else o.box(look(['dots', 'stripes', 'flakes'][(i + kind) % 3], [0xb3202a, 0x1f5f46, 0xe8dcc4][(i / 2 + kind) % 3], 0.1, 0.4), x, 1.04, f + 0.1, 0.2, 0.15, 0.16)
  }
  o.quad([-0.92, h - 0.31, f + 0.04], [0.92, h - 0.31, f + 0.04], [0.92, h - 0.04, f + 0.04], [-0.92, h - 0.04, f + 0.04], look('sign' + sign, 0xffffff, 0.75, 0))
  // Gable, front and back, then the roof with snow.
  for (const [z, s] of [[f - 0.02, 1], [-f + 0.02, -1]])
    s > 0 ? o.tri([l, h, z], [r, h, z], [0, ridge, z], wall, { uv: [[0, 0], [1.8, 0], [0.9, 0.6]] }) : o.tri([r, h, z], [l, h, z], [0, ridge, z], wall, { uv: [[0, 0], [1.8, 0], [0.9, 0.6]] })
  const e = f + 0.38,
    out = w / 2 + 0.26,
    low = h - (0.26 * (ridge - h)) / (w / 2)
  for (const k of sides) {
    const a = [k * out, low, k * e],
      b = [k * out, low, -k * e],
      c = [0, ridge + 0.02, -k * e],
      g = [0, ridge + 0.02, k * e]
    o.quad(b, a, g, c, timberDark, { turn: true })
    o.quad(...[a, b, c, g].map(([x, y, z]) => [x, y + 0.05, z]), timberDark, { turn: true })
    drift(o, [a[0], a[1] + 0.05, a[2]], [b[0], b[1] + 0.05, b[2]], [c[0], c[1] + 0.05, c[2]], [g[0], g[1] + 0.05, g[2]], 0.13)
    garland(o, [k * out, low + 0.03, e], [0, ridge + 0.05, e], { colours: lights, step: 0.13 })
  }
  garland(o, [l, 0.93, f + 0.33], [0, 0.93, f + 0.33], { sag: 0.12, r: 0.07, colours: lights, balls: 2 })
  garland(o, [0, 0.93, f + 0.33], [r, 0.93, f + 0.33], { sag: 0.12, r: 0.07, colours: lights, balls: 2 })
  o.ball(look('plain', 0xffd79a, 1), 0, 1.92, f - 0.35, 0.07, 6, 4)
  o.bulb(0, 1.92, f - 0.35, honey, 1.7)
  o.glow(0, 0.03, f + 1.3, 3.1, honey, 0.62)
  // Many houses turn their back to a path, so that side is dressed as well. A
  // phone has no room for it.
  if (o.fine < 1) return
  o.at(0, 0, 0, PI, () => {
    for (const k of sides) garland(o, [k * out, low + 0.03, e], [0, ridge + 0.05, e], { r: 0.06, step: 0.2, colours: lights })
    wreath(o, 0, 1.62, f + 0.05, 0.3)
  })
}
// Red kiosk with a flat roof, as in Seasons Park.
export function kiosk(o, { kind = 0, w = 3.1, d = 2.3, sign = kind % 8 } = {}) {
  const h = 2.62,
    f = d / 2,
    skin = look('tin', 0xb3161f, 0.05, 1.2)
  o.box(skin, 0, 0, -f + 0.05, w, h, 0.1)
  for (const k of sides) o.box(skin, k * (w / 2 - 0.05), 0, 0, 0.1, h, d)
  o.box(skin, 0, 0, f - 0.05, w, 1.02, 0.1)
  o.box(white, 0, 1.02, f + 0.02, w + 0.06, 0.05, 0.42)
  o.box(skin, 0, h - 0.62, f, w + 0.02, 0.62, 0.14)
  o.quad([-1.2, h - 0.53, f + 0.08], [1.2, h - 0.53, f + 0.08], [1.2, h - 0.12, f + 0.08], [-1.2, h - 0.12, f + 0.08], look('sign' + sign, 0xffffff, 0.8, 0))
  o.quad([-w / 2 + 0.1, 1.02, -f + 0.42], [w / 2 - 0.1, 1.02, -f + 0.42], [w / 2 - 0.1, h - 0.4, -f + 0.42], [-w / 2 + 0.1, h - 0.4, -f + 0.42], look('goods' + shelf(sign), 0xffffff, 0.95, 0))
  o.box(snow, 0, h, 0, w + 0.24, 0.13, d + 0.3, { bottom: true })
  garland(o, [-w / 2, h + 0.02, f + 0.16], [w / 2, h + 0.02, f + 0.16], { sag: 0.05, colours: [ivory], balls: 4 })
  // Snowflakes painted on the low front.
  for (const x of [-0.9, 0, 0.9]) flake(o, x, 0.52, f + 0.012, 0.26, white)
  o.bulb(0, 1.9, f - 0.3, ivory, 1.5)
  o.glow(0, 0.03, f + 1.3, 3.2, ivory, 0.5)
  // The back looks at the main path of the park.
  o.at(0, 0, 0, PI, () => {
    garland(o, [-w / 2, h + 0.02, f + 0.16], [0, h + 0.02, f + 0.16], { sag: 0.16, colours: [ivory], balls: 3 })
    garland(o, [0, h + 0.02, f + 0.16], [w / 2, h + 0.02, f + 0.16], { sag: 0.16, colours: [ivory], balls: 3 })
    for (const [x, y, r] of [[-0.98, 1.3, 0.34], [0, 1.52, 0.5], [0.98, 1.3, 0.34], [-0.52, 0.62, 0.2], [0.52, 0.62, 0.2]]) flake(o, x, y, f + 0.012, r, white)
  })
  for (const k of sides) o.at(0, 0, 0, (k * PI) / 2, () => flake(o, 0, 1.5, w / 2 + 0.012, 0.46, white))
}
function flake(o, x, y, z, r, skin) {
  for (let i = 0; i < 6; i++) {
    const a = (TAU * i) / 6,
      u = [cos(a), sin(a)],
      v = [-u[1] * 0.075 * r, u[0] * 0.075 * r]
    o.quad([x - v[0], y - v[1], z], [x + u[0] * r - v[0], y + u[1] * r - v[1], z], [x + u[0] * r + v[0], y + u[1] * r + v[1], z], [x + v[0], y + v[1], z], skin)
    for (const k of sides) {
      const b = a + k * 0.75,
        p = [x + u[0] * r * 0.55, y + u[1] * r * 0.55],
        q = [p[0] + cos(b) * r * 0.32, p[1] + sin(b) * r * 0.32]
      o.tri([p[0], p[1], z], [q[0] + v[0], q[1] + v[1], z], [q[0] - v[0], q[1] - v[1], z], skin)
      o.tri([p[0], p[1], z], [q[0] - v[0], q[1] - v[1], z], [q[0] + v[0], q[1] + v[1], z], skin)
    }
  }
}
export function barrel(o) {
  o.turned(look('tin', 0xb3161f, 0, 1.2), 0, 0, [[0, 0.29], [0.88, 0.29]], 14)
  o.turned(snow, 0, 0, [[0.88, 0.31], [0.93, 0.27], [0.95, 0]], 14)
}

// Boughs in rows with twigs that stick out, balls and lights.
export function fir(o, { h = 6, spread = 0.29, snowy = 0.32, colours = [honey, ivory], balls = festive, lights = 1, star = true, pot = false } = {}) {
  const fine = o.fine ** 0.7
  const foot = pot ? 0.42 : h * 0.045,
    r = (y) => max(0.02, h * spread * (1 - (y - foot) / (h - foot)) ** 0.92)
  if (pot) o.box(look('plank', 0x8a3a2a, 0, 0.8), 0, 0, 0, 0.5, 0.44, 0.5, { top: snow })
  else o.turned(timberDark, 0, 0, [[0, h * 0.028], [foot + 0.2, h * 0.026]], 7)
  const rows = Math.round((11 + h * 1.7) * fine)
  o.turned(look('needle', 0x1c3f2a, 0, 0.9), 0, 0, [[foot, r(foot) * 0.66], [h * 0.98, 0.01]], 9)
  for (let i = 0; i < rows; i++) {
    const t = i / rows,
      y = foot + (h * 0.985 - foot) * (1 - (1 - t) ** 1.12),
      R = r(y),
      n = max(5, Math.round((8 + R * 7.2) * fine))
    for (let j = 0; j < n; j++) {
      const a = (TAU * (j + i * 0.41 + o.chance(0, 0.5))) / n,
        out = R * o.chance(0.96, 1.2) + 0.03,
        from = max(0, out - max(0.34, R * 0.62) - 0.12)
      const lift = (out - from) * o.chance(0.28, 0.5)
      const skin = o.chance() < snowy ? frosted : spray,
        s = o.chance(0.72, 1.3)
      const m = [sin(a) * 0.62, 0.78, cos(a) * 0.62]
      o.branch(skin, [from * sin(a), y + lift, from * cos(a)], [out * sin(a), y - lift * 0.12, out * cos(a)], (out - from) * o.chance(0.62, 0.85), lift * 0.22, m, [s * 0.42, s * 1.12])
    }
  }
  // The leader, straight up under the star.
  for (let k = 0; k < 3; k++) o.branch(spray, [0, h * 0.9, 0], [0, h * 1.03, 0], h * 0.05 + 0.1, 0, [sin(k * 1.05), 0.2, cos(k * 1.05)])
  const count = Math.round(h * h * 0.62 + 6)
  for (let i = 0; i < count && balls; i++) {
    const y = foot + (h - foot) * 0.93 * (1 - Math.sqrt(1 - (i + 0.5) / count)),
      a = i * 2.4,
      s = 0.05 + 0.017 * h * (0.7 + 0.5 * o.chance())
    o.ball(balls[i % balls.length], r(y) * 1.02 * sin(a), y, r(y) * 1.02 * cos(a), min(s, 0.24), 7, 5)
  }
  const bulbs = Math.round(lights * (70 + h * h * 5.5))
  for (let i = 0; i < bulbs; i++) {
    const y = foot + (h - foot) * 0.97 * (1 - Math.sqrt(1 - (i + 0.5) / bulbs)),
      a = i * 2.39996
    o.bulb(r(y) * 1.07 * sin(a), y, r(y) * 1.07 * cos(a), colours[i % colours.length], 0.3 + 0.026 * h)
  }
  if (star) starOf(o, 0, h + h * 0.035, 0, 0.08 + h * 0.032)
  if (h > 3) o.glow(0, 0.11, 0, h * 0.62, colours[0], 0.4)
}
// Five points with a raised middle on both sides.
export function starOf(o, x, y, z, r, skin = look('plain', 0xffcf62, 0.9)) {
  const p = (i) => {
    const q = i % 2 ? r * 0.42 : r,
      a = PI / 2 + (TAU * i) / 10
    return [x + q * cos(a), y + q * sin(a), z]
  }
  for (let i = 0; i < 10; i++) {
    o.tri([x, y, z + r * 0.24], p(i), p(i + 1), skin)
    o.tri([x, y, z - r * 0.24], p(i + 1), p(i), skin)
  }
  o.bulb(x, y, z + r * 0.3, ivory, r * 3.6)
  o.bulb(x, y, z - r * 0.3, ivory, r * 3.6)
}

const papers = [
  ['dots', 0xb3202a, 0xe0ac4c],
  ['stripes', 0xf2efe6, 0xb3202a],
  ['flakes', 0x1f5f46, 0xe0ac4c],
  ['plain', 0xe0ac4c, 0xb3202a],
  ['flakes', 0x27508f, 0xf4f6f8],
  ['dots', 0xf4f1ea, 0x1f5f46],
]
export function gift(o, { s = 0.8, h = s * 0.86, paper = 0, lit = 0.12 } = {}) {
  const [cell, hex, band] = papers[paper % papers.length],
    skin = look(cell, hex, lit, max(0.4, s * 0.6)),
    tape = look('plain', band, lit + 0.06),
    t = s * 0.075
  o.box(skin, 0, 0, 0, s, h, s)
  o.box(skin, 0, h * 0.84, 0, s * 1.06, h * 0.18, s * 1.06, { bottom: true })
  o.box(tape, 0, 0, 0, t * 2, h * 1.025, s * 1.075)
  o.box(tape, 0, 0, 0, s * 1.075, h * 1.025, t * 2)
  for (let i = 0; i < 4; i++) {
    const a = (TAU * i) / 4 + 0.78,
      u = [sin(a), cos(a)],
      v = [-u[1] * t * 1.3, u[0] * t * 1.3],
      q = s * 0.31
    const lo = [0, h * 1.03, 0],
      p1 = [u[0] * q + v[0], h * 1.03 + q * 0.62, u[1] * q + v[1]],
      p2 = [u[0] * q - v[0], h * 1.03 + q * 0.62, u[1] * q - v[1]],
      e = [u[0] * q * 1.5, h * 1.03 + q * 0.12, u[1] * q * 1.5]
    o.tri(lo, p2, p1, tape), o.tri(lo, p1, p2, tape), o.tri(p1, p2, e, tape), o.tri(p2, p1, e, tape)
  }
}
export function pile(o, { s = 0.8, n = 4 } = {}) {
  for (let i = 0; i < n; i++) {
    const a = i * 2.3 + o.seed * 0.001,
      q = i ? s * (0.72 + 0.16 * i) : 0,
      k = s * (i ? 0.85 - 0.12 * i : 1)
    o.at(sin(a) * q, 0, cos(a) * q, a * 1.7, () => gift(o, { s: max(0.24, k), h: k * o.pick([0.7, 0.9, 1.15]), paper: i + (o.seed % 5) }))
  }
}
// White bars with a bow, lit from the edges: the frames in the dry basins.
export function frameGift(o, { s = 1.6 } = {}) {
  const h = s * 0.82,
    q = s / 2,
    bar = s * 0.035
  for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    o.box(white, x * q, 0, z * q, bar * 2, h, bar * 2)
    o.string([x * q, 0.05, z * q], [x * q, h, z * q], { sag: 0, step: 0.14, colour: ivory, size: 0.3, wire: 0 })
  }
  for (const y of [0.02, h])
    for (const k of sides) {
      o.rod(white, [-q, y, k * q], [q, y, k * q], bar)
      o.rod(white, [k * q, y, -q], [k * q, y, q], bar)
      if (y < 0.1) continue
      o.string([-q, y, k * q], [q, y, k * q], { sag: 0, step: 0.14, colour: ivory, size: 0.3, wire: 0 })
      o.string([k * q, y, -q], [k * q, y, q], { sag: 0, step: 0.14, colour: ivory, size: 0.3, wire: 0 })
    }
  for (const k of sides) o.rod(white, [-q * k, h, -q], [q * k, h, q], bar * 0.8)
  // A broad golden bow on top.
  for (let i = 0; i < 4; i++) {
    const a = (TAU * i) / 4 + 0.78,
      at = (r, y, w) => [r * sin(a) - w * cos(a), y, r * cos(a) + w * sin(a)],
      line = [[0, 0.02, 0.03], [0.17, 0.16, 0.08], [0.32, 0.17, 0.1], [0.38, 0.07, 0.09], [0.24, 0.0, 0.05]]
    for (let j = 1; j < line.length; j++) {
      const [p, q] = [line[j - 1], line[j]]
      o.quad(at(p[0] * s, h + p[1] * s, -p[2] * s), at(q[0] * s, h + q[1] * s, -q[2] * s), at(q[0] * s, h + q[1] * s, q[2] * s), at(p[0] * s, h + p[1] * s, p[2] * s), gold)
    }
  }
  o.glow(0, 0.11, 0, s * 1.5, ivory, 0.32)
}

// A deer drawn with wire and white lights, both flanks the same.
const flank = [
  [-0.62, 0], [-0.55, 0.5], [-0.66, 0.86], [-0.6, 1.12], [-0.1, 1.08], [0.32, 1.16], [0.52, 1.5], [0.62, 1.74], [0.86, 1.7], [0.98, 1.58], [0.74, 1.5], [0.62, 1.2], [0.5, 0.92], [0.46, 0.5], [0.5, 0], [0.38, 0], [0.32, 0.46], [0.28, 0.78], [-0.3, 0.78], [-0.42, 0.46], [-0.5, 0], [-0.62, 0],
]
const antler = [[0.62, 1.74], [0.5, 2.02], [0.6, 2.32]],
  tines = [[[0.5, 2.02], [0.32, 2.14]], [[0.54, 2.16], [0.7, 2.24]], [[0.52, 1.98], [0.72, 2.02]]]
export function deer(o, { colour = ivory } = {}) {
  const line = (list, z, close) => {
    for (let i = 1; i < list.length; i++) {
      const [a, b] = [list[i - 1], list[i]]
      o.rod(white, [a[0], a[1], z], [b[0], b[1], close ?? z], 0.014, 3)
      const n = max(1, Math.round(hypot(b[0] - a[0], b[1] - a[1]) / 0.11))
      for (let k = 0; k < n; k++) o.bulb(a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n, z, colour, 0.27)
    }
  }
  for (const k of sides) {
    line(flank, k * 0.17)
    line(antler, k * 0.07, k * 0.24)
    for (const t of tines) line(t, k * 0.16)
    for (let i = 0; i < 6; i++) line([[-0.5 + i * 0.18, 0.8], [-0.44 + i * 0.18, 1.08]], k * 0.18)
  }
  for (const [x, y] of flank.filter(([, y]) => y > 0.7)) o.rod(white, [x, y, -0.17], [x, y, 0.17], 0.012, 3)
  o.bulb(0.99, 1.6, 0, ruby, 0.7)
  o.glow(0, 0.11, 0, 1.7, colour, 0.35)
}
export function sleigh(o) {
  for (const k of sides) {
    const p = [[-0.95, 0.12], [0.75, 0.12], [1.05, 0.3], [1.08, 0.55]]
    for (let i = 1; i < p.length; i++) o.rod(gold, [p[i - 1][0], p[i - 1][1], k * 0.42], [p[i][0], p[i][1], k * 0.42], 0.03)
    for (const x of [-0.6, 0.45]) o.rod(gold, [x, 0.12, k * 0.42], [x, 0.42, k * 0.4], 0.025)
    o.string([-0.9, 1.05, k * 0.47], [0.7, 0.72, k * 0.47], { sag: 0.1, step: 0.12, colour: ivory, size: 0.3, wire: 0 })
  }
  o.box(red, -0.1, 0.4, 0, 1.5, 0.36, 0.9, { top: look('knit', 0x7b1f22, 0, 0.5) })
  o.box(red, -0.88, 0.4, 0, 0.12, 0.72, 0.9)
  for (let i = 0; i < 4; i++) o.at(-0.5 + i * 0.3, 0.76, (i % 2 ? 1 : -1) * 0.17, i, () => gift(o, { s: 0.3, paper: i }))
}
export function snowman(o, { s = 1, scarf = 0xb3202a } = {}) {
  o.at(0, 0, 0, 0, () => {
    o.ball(snow, 0, 0.42, 0, 0.5, 12, 8)
    o.ball(snow, 0, 1.08, 0, 0.36, 12, 8)
    o.ball(snow, 0, 1.6, 0, 0.25, 12, 8)
    const wool = look('knit', scarf, 0, 0.3)
    o.turned(wool, 0, 0, [[1.33, 0.25], [1.37, 0.29], [1.44, 0.27], [1.45, 0.2]], 12)
    o.box(wool, 0.16, 0.98, 0.33, 0.13, 0.4, 0.05)
    o.turned(black, 0, 0, [[1.76, 0.31], [1.79, 0.31], [1.79, 0.19], [2.08, 0.2], [2.09, 0]], 12)
    o.turned(red, 0, 0, [[1.8, 0.195], [1.86, 0.2]], 12)
    for (const k of sides) {
      o.ball(black, k * 0.09, 1.66, 0.225, 0.028, 6, 4)
      o.rod(timberDark, [k * 0.32, 1.14, 0], [k * 0.78, 1.42, 0.08], 0.022, 4)
      o.rod(timberDark, [k * 0.66, 1.35, 0.06], [k * 0.72, 1.55, 0.1], 0.014, 3)
    }
    for (let i = 0; i < 5; i++) o.ball(black, 0.02 * (i - 2) * 2.4, 1.52 - 0.012 * (4 - (i - 2) ** 2) * 0.9, 0.235, 0.014, 5, 3)
    for (const y of [1.22, 1.07, 0.92]) o.ball(black, 0, y, 0.345 + (y < 1 ? 0.0 : 0.01), 0.032, 6, 4)
    o.rod(carrot, [0, 1.6, 0.23], [0.01, 1.58, 0.46], 0.032, 6)
  }, s)
}
// Glossy ball with bands of orange and cream.
export function balloon(o, { r = 1, hex = 0xe2742c } = {}) {
  const a = look('plain', hex, 0.16),
    b = look('plain', 0xf6ead0, 0.16)
  o.ball(a, 0, r * 0.97, 0, r, 24, 12, (j) => (j % 4 < 2 ? a : b))
  o.turned(gold, 0, 0, [[r * 1.93, r * 0.16], [r * 2.1, r * 0.15], [r * 2.1, 0]], 10)
}

// The tree made only of light that stands before the National Gallery: tiers of
// ovals between straight lines, warm white.
export function lightTree(o, { h = 14, r = 3.4 } = {}) {
  const n = 20,
    at = (y, a, k = 1) => [k * r * (1 - y / h) * sin(a), y, k * r * (1 - y / h) * cos(a)]
  const mast = look('plain', 0xd9d3c4, 0.05)
  o.turned(mast, 0, 0, [[0, 0.16], [h, 0.05]], 6)
  for (let i = 0; i < n; i++) {
    const a = (TAU * i) / n
    o.string(at(0.1, a), at(h - 0.05, a), { sag: 0, step: 0.17, colour: honey, size: 0.34, wire: 0.012, skin: mast })
  }
  const tiers = 7
  for (let t = 0; t < tiers; t++) {
    const lo = (h * 0.95 * (1 - (1 - t / tiers) ** 1.25)),
      hi = h * 0.95 * (1 - (1 - (t + 1) / tiers) ** 1.25),
      mid = (lo + hi) / 2,
      q = r * (1 - mid / h)
    for (let i = 0; i < Math.round(TAU * r * (1 - lo / h) / 0.15); i++) o.bulb(...at(lo, i * 0.15 / max(0.2, r * (1 - lo / h)), 1.03), ivory, 0.42)
    const ovals = max(5, Math.round((TAU * q) / ((hi - lo) * 0.92)))
    for (let j = 0; j < ovals; j++) {
      const a = (TAU * (j + (t % 2) / 2)) / ovals,
        w = (PI / ovals) * 0.86,
        m = Math.round(14 + 14 * (1 - t / tiers))
      for (let k = 0; k < m; k++) {
        const e = (TAU * k) / m
        o.bulb(...at(mid + (hi - lo) * 0.42 * sin(e), a + w * cos(e), 1.05), ivory, 0.5)
      }
      o.bulb(...at(mid, a, 1.06), honey, 0.95)
    }
  }
  starOf(o, 0, h + 0.55, 0, 0.62)
  o.glow(0, 0.04, 0, r * 2.6, honey, 0.8)
}
// Rings of white bulbs that overlap like a chain, on short feet, in a circle.
export function ringFence(o, { r = 6, n = 28, gap = 0 } = {}) {
  const s = (PI * r) / n * 1.32
  for (let i = 0; i < n; i++) {
    const a = (TAU * (i + 0.5)) / n
    if (Math.abs(Math.atan2(sin(a), cos(a))) < gap) continue
    const m = 22,
      p = (t, k = s) => {
        const u = k * cos(t)
        return [r * sin(a) + u * cos(a), 0.3 + s + k * sin(t), r * cos(a) - u * sin(a)]
      }
    for (let j = 0; j < m; j++) {
      o.rod(white, p((TAU * j) / m), p((TAU * (j + 1)) / m), 0.018, 3)
      o.bulb(...p((TAU * j) / m, s * 1.01), ivory, 0.36)
    }
    for (let j = 0; j < 9; j++) o.bulb(...p((TAU * j) / 9, s * 0.42), frost, 0.3)
    o.rod(white, [r * sin(a), 0, r * cos(a)], [r * sin(a), 0.32, r * cos(a)], 0.03, 4)
  }
}

// A gate of light over a way: two posts, twigs, and words for the New Year.
export function arch(o, { w = 7, h = 4.6, words = 0, colours = [honey, ivory] } = {}) {
  const q = w / 2,
    spring = h * 0.62,
    p = (t) => [q * cos(t), spring + (h - spring) * sin(t), 0]
  for (const k of sides) {
    o.box(timberDark, k * q, 0, 0, 0.26, spring, 0.26)
    garland(o, [k * q, 0.2, 0.16], [k * q, spring, 0.16], { r: 0.15, colours, step: 0.12, balls: 4 })
    o.at(k * (q + 0.1), 0, 0.72, k, () => pile(o, { s: 0.62, n: 2 }))
  }
  for (let i = 0; i < 12; i++) {
    const a = p((PI * i) / 12),
      b = p((PI * (i + 1)) / 12)
    o.rod(timberDark, a, b, 0.09, 5)
    for (const z of [0.1, -0.1]) garland(o, [a[0], a[1], z], [b[0], b[1], z], { r: 0.17, colours, step: 0.11, balls: 1 })
  }
  const l = w * 0.36
  for (const k of sides) {
    const z = k * 0.13
    const c = [[-l, h * 0.68, z], [l, h * 0.68, z], [l, h * 0.68 + l * 0.25, z], [-l, h * 0.68 + l * 0.25, z]]
    if (k > 0) o.quad(c[0], c[1], c[2], c[3], look('wide' + words, 0xffffff, 0.8, 0))
    else o.quad(c[1], c[0], c[3], c[2], look('wide' + words, 0xffffff, 0.8, 0))
  }
  o.box(timberDark, 0, h * 0.68 - 0.04, 0, l * 2 + 0.1, 0.05, 0.24)
  for (const k of sides) o.rod(steel, [k * l * 0.8, h * 0.68 + l * 0.25, 0], [k * l * 0.8, spring + (h - spring) * sin(Math.acos(min(1, (l * 0.8) / q))), 0], 0.015, 3)
  o.glow(0, 0.035, 0, w * 0.62, honey, 0.5)
}
// Light on a pole: a snowflake or a star as large as a cartwheel.
export function sparkle(o, x, y, z, r, { colours = [ivory, frost], face = 0, rays = 8 } = {}) {
  o.at(x, y, z, face, () => {
    for (let i = 0; i < rays; i++) {
      const a = (TAU * i) / rays + PI / 2,
        l = i % 2 ? r * 0.62 : r
      o.rod(white, [0, 0, 0], [l * cos(a), l * sin(a), 0], 0.012, 3)
      const n = Math.round(l / 0.13)
      for (let j = 1; j <= n; j++) o.bulb((l * j * cos(a)) / n, (l * j * sin(a)) / n, 0, colours[(i + (j > n * 0.7 ? 1 : 0)) % colours.length], 0.36)
      if (i % 2) continue
      for (const k of sides)
        for (let j = 1; j <= 3; j++) o.bulb(l * 0.62 * cos(a) + 0.1 * j * r * cos(a + k * 0.8), l * 0.62 * sin(a) + 0.1 * j * r * sin(a + k * 0.8), 0, colours[1], 0.3)
    }
    o.bulb(0, 0, 0, colours[0], 0.95)
  })
}
// Lights wound around a trunk and up into the first branches of a bare tree.
export function woundTree(o, { h = 10, r = 0.2, colour = honey } = {}) {
  const { fine } = o
  const top = min(4.4, h * 0.42),
    n = Math.round(46 * fine)
  for (let i = 0; i < n; i++) {
    const t = i / n,
      a = t * TAU * 11
    o.bulb((r + 0.05) * (1.15 - 0.4 * t) * sin(a), 0.25 + top * t, (r + 0.05) * (1.15 - 0.4 * t) * cos(a), colour, 0.36)
  }
  for (let k = 0; k < 6; k++) {
    const a = (TAU * k) / 6 + h,
      m = Math.round(9 * fine)
    for (let i = 1; i <= m; i++) {
      const t = i / m
      o.bulb(h * 0.17 * t * sin(a), top + h * 0.26 * t * (1.2 - 0.35 * t), h * 0.17 * t * cos(a), colour, 0.34)
    }
  }
  o.glow(0, 0.03, 0, 2.4, colour, 0.28)
}
// Blue tent over the skates.
export function tent(o, { w = 5.4, d = 3.6, hex = 0x1c4f9c } = {}) {
  const cloth = look('plain', hex, 0.05),
    h = 2.3
  for (const x of sides) for (const z of sides) o.box(white, (x * w) / 2, 0, (z * d) / 2, 0.07, h, 0.07)
  const c = [[-w / 2, h, d / 2], [w / 2, h, d / 2], [w / 2, h, -d / 2], [-w / 2, h, -d / 2]],
    top = [0, h + 1.25, 0]
  for (let i = 0; i < 4; i++) {
    const a = c[i],
      b = c[(i + 1) % 4]
    o.tri(a, b, top, cloth), o.tri(b, a, top, cloth)
    const f = (v) => [v[0], v[1] - 0.32, v[2]]
    o.quad(f(a), f(b), b, a, cloth), o.quad(f(b), f(a), a, b, cloth)
    o.string(a, b, { sag: 0.05, step: 0.22, colour: ivory, size: 0.36, wire: 0 })
  }
  // Benches to change shoes, and skates on a rack.
  for (const z of [-0.5, 0.9]) o.box(timber, 0, 0.42, z, w * 0.7, 0.06, 0.36), o.box(timberDark, -w * 0.3, 0, z, 0.08, 0.42, 0.3), o.box(timberDark, w * 0.3, 0, z, 0.08, 0.42, 0.3)
  o.box(timberDark, 0, 0, -d / 2 + 0.2, w * 0.86, 1.5, 0.3)
  for (let i = 0; i < 12; i++) for (const y of [0.55, 1.05, 1.5]) o.box(i % 3 ? white : black, -w * 0.38 + (i * w * 0.76) / 11, y, -d / 2 + 0.28, 0.1, 0.2, 0.24)
  o.bulb(0, h - 0.1, 0, ivory, 2)
  o.glow(0, 0.035, 0, 4, ivory, 0.5)
}
// One length of the fence around the ice, from a to b, with its cloth on both sides.
export function board(o, a, b, y, n) {
  const l = hypot(b[0] - a[0], b[1] - a[1]),
    skins = [look('board' + (n % 8), 0xffffff, 0.1, 0), look('board' + ((n + 3) % 8), 0xffffff, 0.1, 0)]
  const up = 1.06
  const p = (q, h, off = 0) => [q[0] + ((b[1] - a[1]) / l) * off, y + h, q[1] - ((b[0] - a[0]) / l) * off]
  o.quad(p(a, 0.06, -0.03), p(b, 0.06, -0.03), p(b, up, -0.03), p(a, up, -0.03), skins[0])
  o.quad(p(b, 0.06, 0.03), p(a, 0.06, 0.03), p(a, up, 0.03), p(b, up, 0.03), skins[1])
  o.rod(look('plain', 0x2b62b8), p(a, up), p(b, up), 0.05, 5)
  for (const q of [a, b]) o.rod(steel, p(q, 0), p(q, up), 0.03, 4)
}
// Post of a string of lights, wound with twigs, a star on top.
export function pole(o, { h = 5.4 } = {}) {
  o.turned(timberDark, 0, 0, [[0, 0.1], [h, 0.06]], 6)
  o.turned(snow, 0, 0, [[0, 0.34], [0.16, 0.24], [0.2, 0]], 8)
  garland(o, [0, 0.4, 0.05], [0, h - 0.2, 0.03], { r: 0.13, colours: [honey, ivory], step: 0.2 })
  garland(o, [0, h - 0.2, -0.03], [0, 0.4, -0.05], { r: 0.13, colours: [honey, ivory], step: 0.2 })
  starOf(o, 0, h + 0.24, 0, 0.27)
}
// The light tower of Seasons Park: a red foot, a lattice mast and a lantern.
export function tower(o, { h = 10 } = {}) {
  const tin = look('tin', 0xb3161f, 0.05, 1.2)
  o.turned(tin, 0, 0, [[0, 0.92], [1.1, 0.86], [1.12, 0.5]], 16)
  o.turned(snow, 0, 0, [[1.12, 0.9], [1.2, 0.8], [1.22, 0]], 16)
  const foot = 0.42,
    head = 0.2
  const leg = (i, y) => {
    const a = (TAU * i) / 4 + PI / 4,
      r = foot + ((head - foot) * (y - 1.1)) / (h - 1.1)
    return [r * sin(a), y, r * cos(a)]
  }
  for (let i = 0; i < 4; i++) {
    o.rod(red, leg(i, 1.1), leg(i, h), 0.035, 4)
    o.string(leg(i, 1.2), leg(i, h), { sag: 0, step: 0.24, colour: ivory, size: 0.36, wire: 0 })
    for (let k = 0; k < 9; k++) o.rod(red, leg(i, 1.1 + ((h - 1.1) * k) / 9), leg(i + 1, 1.1 + ((h - 1.1) * (k + 1)) / 9), 0.018, 3)
  }
  o.turned(tin, 0, 0, [[h, 0.34], [h + 0.08, 0.34], [h + 0.1, 0.2]], 12)
  o.turned(look('plain', 0xffe2a8, 1), 0, 0, [[h + 0.1, 0.2], [h + 0.55, 0.2]], 12)
  o.turned(tin, 0, 0, [[h + 0.55, 0.34], [h + 0.9, 0.04]], 12)
  for (let i = 0; i < 8; i++) o.bulb(0.24 * sin((TAU * i) / 8), h + 0.33, 0.24 * cos((TAU * i) / 8), ivory, 1.3)
  starOf(o, 0, h + 1.15, 0, 0.26)
  o.glow(0, 0.03, 0, 7, ivory, 0.55)
}
export const colours = { azure, frost, honey, ivory, jade, ruby }
export { Kit, look }
