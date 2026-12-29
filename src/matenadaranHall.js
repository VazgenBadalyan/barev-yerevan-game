import { face, flights, hall, landing, ledge, plinth } from './matenadaranPlan.js'
import { pedestal, scholars } from './matenadaranStatuesPlan.js'
import { spot } from './matenadaranOrnament.js'

// The hall of the manuscripts: one block of grey basalt, 33 metres wide and 22 high. The
// front steps back frame by frame to the window and the copper doors. Heights are metres
// above the terrace, "d" is the distance before the face of the wall.
export const colours = { wall: 0x919394, trim: 0x8b8d8f, dark: 0x6d6f71, glass: 0x171d22, roof: 0x7a7874, metal: 0x2b2c2d, plaster: 0xd3d3d0 }
const T = landing, PI = Math.PI
const y = (h) => T + h, z = (d) => face + d
const { main, upper, cheek, low, plate } = flights
const crown = 13.0, sill = upper.top

const round = (cx, cy, r, from, to, n) => Array.from({ length: n + 1 }, (_, i) => { const a = from + ((to - from) * i) / n; return [cx + r * Math.cos(a), cy + r * Math.sin(a)] })
export { round }
// The great frame round the front, seen from its outer edge inwards: [inset, depth]. A flat
// band stands a little before the wall, then comes a hollow and two narrow steps.
const frame = { w: 13.43, top: 19.35, band: 0.21, out: 0.045, cove: 0.28, bed: -0.36, steps: [[0.28, -0.44], [0.42, -0.53]] }
// A frame with an open foot: a flat ring between two outlines, both [half width, top].
function ring(m, [x0, t0], [x1, t1], foot, d) {
  m.face([[-x0, foot], [-x1, foot], [-x1, t1], [x1, t1], [x1, foot], [x0, foot], [x0, t0], [-x0, t0]].map(([a, b]) => [a, y(b), z(d)]))
}
// The inner sides of such a frame, from the front to the depth behind it.
export function reveal(m, a, b, top, foot, front, back) {
  m.side(a, y(foot), y(top), z(back), z(front), 1)
  m.side(b, y(foot), y(top), z(back), z(front), -1)
  m.under(a, b, y(top), z(back), z(front))
}
// The flat stones of an arch and the curved face under them.
function archStones(m, r0, r1, d, foot, sides = 28) {
  const outer = round(0, y(crown), r1, PI, 0, sides), inner = round(0, y(crown), r0, PI, 0, sides), n = [0, 0, 1]
  const along = (r) => outer.map((_, i) => [(i / sides) * PI * r * 3.1, 0.2])
  m.strip([[-r1, y(foot)], ...outer, [r1, y(foot)]].map(([a, b]) => [a, b, z(d)]).reverse(), [[-r0, y(foot)], ...inner, [r0, y(foot)]].map(([a, b]) => [a, b, z(d)]).reverse(),
    Array(sides + 3).fill(n), Array(sides + 3).fill(n), [[-1.6, 0], ...along(r1), [along(r1).at(-1)[0] + 1.6, 0]].map(([a]) => [a, 0.6]), [[-1.6, 0], ...along(r1), [along(r1).at(-1)[0] + 1.6, 0]].map(([a]) => [a, 0]))
}
function soffit(m, r, front, back, foot, sides = 28, shade = [1.15, 1.2]) {
  const line = [[-r, y(foot)], ...round(0, y(crown), r, PI, 0, sides), [r, y(foot)]]
  const dirs = [[1, 0, 0], ...round(0, 0, 1, PI, 0, sides).map(([a, b]) => [-a, -b, 0]), [-1, 0, 0]]
  const uv = (d) => line.map((_, i) => [((i - 1) / sides) * PI * r * 1.6, d * 0.8])
  m.strip(line.map(([a, b]) => [a, b, z(back)]), line.map(([a, b]) => [a, b, z(front)]), dirs, dirs, uv(front - back), uv(0), Array.isArray(shade) ? [...shade].reverse() : shade)
}

const panels = [[-11.42, -9.35], [-7.7, -5.6], [-3.99, 3.99], [5.6, 7.7], [9.35, 11.42]], panelTop = 17.44
const niche = { r: 0.765, spring: 16 }
const deep = { frame: -0.53, panel: -0.63, fold: -1.5, second: -1.32, third: -1.74, wall: flights.portal - face, glass: -2.22, door: flights.door - face }

// The hollow of the frame. Its lower corners are round like the end of a spoon.
function hollow(m) {
  const { w, top, cove, out, bed } = frame, n = 6, foot = ledge.high
  const at = (k) => { const a = (PI / 2) * (k / n); return [cove * (1 - Math.cos(a)), out + (bed - out) * Math.sin(a), Math.sin(a), Math.cos(a)] }
  for (let k = 0; k < n; k++) {
    const [i0, z0, s0, c0] = at(k), [i1, z1, s1, c1] = at(k + 1)
    // Over the top, seen from below.
    m.strip([[-w + i1, y(top - i1), z(z1)], [w - i1, y(top - i1), z(z1)]], [[-w + i0, y(top - i0), z(z0)], [w - i0, y(top - i0), z(z0)]], Array(2).fill([0, -c1, s1]), Array(2).fill([0, -c0, s0]), [[0, i1], [2 * w, i1]], [[0, i0], [2 * w, i0]])
    m.both(() => {
      const line = (i, d, c, s) => {
        const turn = Array.from({ length: 7 }, (_, j) => (PI / 2) * (j / 6)), r = cove - i
        const pts = [[w - i, y(top - i), z(d)], ...turn.map((a) => [w - cove + r * Math.cos(a), y(foot + cove - r * Math.sin(a)), z(d)])]
        return [pts, [[-c, 0, s], ...turn.map((a) => [-c * Math.cos(a), c * Math.sin(a), s])], pts.map((p) => [i, p[1]])]
      }
      const [p0, d0, u0] = line(i0, z0, c0, s0), [p1, d1, u1] = line(i1, z1, c1, s1)
      m.strip(p1, p0, d1, d0, u1, u0)
    })
  }
}

export function front(m) {
  const { wall, trim } = colours
  // Lamps stand on the terrace: the light fades upwards and leaves the niches dark.
  const flood = (p) => 0.5 * (1 - 0.32 * Math.min(1, Math.max(0, (p[1] - 3) / 18)))
  const lit = (k) => (p, n) => flood(p) * k * (0.55 + 0.45 * Math.max(0, n[2]))
  m.glow = lit(1)
  m.set('ashlar', wall, 0.18)
  const h = hall.half, foot = 3, { w, top, band, out, cove, bed, steps } = frame, gate = upper.half, sill = ledge.high - 0.115
  // The plain wall runs down to the plinth, the sill of the frame lies on it.
  const rise = [[gate, -0.4], [gate, sill], [w + band, sill], [w + band, top + band]]
  m.face([[-h, -0.4], ...rise.map(([a, b]) => [-a, b]), ...[...rise].reverse(), [h, -0.4], [h, hall.eaves], [-h, hall.eaves]].map(([a, b]) => [a, y(b), z(0)]))
  m.set('slab', trim)
  const round_ = Array.from({ length: 7 }, (_, j) => { const a = (PI / 2) * (j / 6); return [w - cove + cove * Math.cos(a), ledge.high + cove - cove * Math.sin(a)] })
  const inner = [[w, top], ...round_, [w - cove, sill]]
  m.face([[-w - band, sill], ...[...inner].reverse().map(([a, b]) => [-a, b]), ...inner, [w + band, sill], [w + band, top + band], [-w - band, top + band]].map(([a, b]) => [a, y(b), z(out)]))
  m.floor(-w - band, w + band, y(top + band), z(0), z(out))
  m.both(() => m.side(w + band, y(sill), y(top + band), z(0), z(out), 1))
  m.set('slab', 0xa9abad)
  hollow(m)
  let from = bed
  steps.forEach(([inset, to], i) => {
    reveal(m, inset - w, w - inset, top - inset, foot, from, to)
    const next = steps[i + 1]
    if (next) ring(m, [w - inset, top - inset], [w - next[0], top - next[0]], foot, to)
    from = to
  })
  const fw = w - 0.42, ft = top - 0.42
  m.set('ashlar', wall, 0.12)
  m.face([[-fw, foot], ...panels.flatMap(([a, b]) => [[a, foot], [a, panelTop], [b, panelTop], [b, foot]]), [fw, foot], [fw, ft], [-fw, ft]].map(([a, b]) => [a, y(b), z(deep.frame)]))
  for (const [a, b] of panels) reveal(m, a, b, panelTop, foot, deep.frame, deep.panel)
  for (const [a, b] of panels) {
    if (a < 0 && b > 0) continue
    const c = (a + b) / 2, { r, spring } = niche, head = round(c, y(spring), r, PI, 0, 16)
    m.set('ashlar', wall, 0.3)
    m.face([[a, y(foot)], [c - r, y(foot)], ...head, [c + r, y(foot)], [b, y(foot)], [b, y(panelTop)], [a, y(panelTop)]].map(([p, q]) => [p, q, z(deep.panel)]))
    // The fold of the niche: two slanting sides that meet in a corner, over them half a
    // cone of five fan stones. The stones give each other light, so they are paler inside. Little light of the lamps gets in.
    m.glow = (p, n) => flood(p) * (0.25 + 0.4 * Math.max(0, (p[2] - z(deep.fold)) / 0.87))
    const [P, F] = [z(deep.panel), z(deep.fold)]
    m.face([[c - r, y(foot), P], [c, y(foot), F], [c, y(spring), F], [c - r, y(spring), P]], { shade: [1.04, 1.4, 1.4, 1.04] })
    m.face([[c, y(foot), F], [c + r, y(foot), P], [c + r, y(spring), P], [c, y(spring), F]], { shade: [1.4, 1.04, 1.04, 1.4] })
    m.set('slab', wall)
    const n = 15, tone = [0.93, 1.02, 0.88, 0.99, 0.94], ringAt = (k, j) => { const t = PI - (PI * k) / n; return [c + r * j * Math.cos(t), y(spring) + r * j * Math.sin(t), F + (P - F) * j] }
    for (let k = 0; k < n; k++) for (const [j0, j1, dark] of [[0.02, 0.5, 1.2], [0.5, 1, 1.12]]) {
      const s = tone[(k / 3) | 0] * dark, x = ((k / 3) | 0) * 1.7 + c
      m.face([ringAt(k, j0), ringAt(k + 1, j0), ringAt(k + 1, j1), ringAt(k, j1)], { shade: s, uv: [[x, j0], [x + 0.1, j0], [x + 0.1, j1], [x, j1]] })
    }
    m.glow = lit(1)
  }
  centre(m, lit)
  plinths(m, lit)
}

function centre(m, lit) {
  const { wall, trim } = colours, cap = [11.57, 12.46], foot = 3
  m.set('ashlar', wall, 0.12)
  const half = 3.99, outer = 3.83
  m.face([[-half, cap[1]], [-outer, cap[1]], ...round(0, crown, outer, PI, 0, 32), [outer, cap[1]], [half, cap[1]], [half, panelTop], [-half, panelTop]].map(([a, b]) => [a, y(b), z(deep.panel)]))
  // The carved band stands a little before the wall.
  const n = 36, d = deep.panel + 0.09, band = (r) => round(0, y(crown), r, 0, PI, n), up = Array(n + 1).fill([0, 0, 1])
  m.set('carved', trim)
  for (let i = 0; i < 2; i++) {
    const cut = (list) => list.slice((i * n) / 2, ((i + 1) * n) / 2 + 1), uv = (b) => cut(Array.from({ length: n + 1 }, (_, k) => spot('band', (k / n) * 2 - i, b)))
    m.strip(cut(band(outer)).map(([a, b]) => [a, b, z(d)]), cut(band(3.27)).map(([a, b]) => [a, b, z(d)]), cut(up), cut(up), uv(1), uv(0))
  }
  m.set('slab', trim)
  for (const s of [-1, 1]) m.wall(...(s > 0 ? [3.27, outer] : [-outer, -3.27]), y(cap[1]), y(crown), z(d))
  const rim = [[outer, y(cap[1])], ...band(outer), [-outer, y(cap[1])]], out = [[1, 0, 0], ...round(0, 0, 1, 0, PI, n).map(([a, b]) => [a, b, 0]), [-1, 0, 0]]
  m.strip(rim.map(([a, b]) => [a, b, z(deep.panel)]), rim.map(([a, b]) => [a, b, z(d)]), out, out, rim.map((_, i) => [i * 0.3, 0]), rim.map((_, i) => [i * 0.3, 0.1]))
  // Three arches behind each other, each on its own pier.
  m.set('ashlar', wall, 0.1)
  soffit(m, 3.27, d, deep.second, cap[1])
  m.set('slab', wall)
  archStones(m, 2.65, 3.27, deep.second, cap[1])
  m.glow = lit(0.7)
  m.set('ashlar', wall, 0.1)
  soffit(m, 2.65, deep.second, deep.third, cap[1])
  m.set('slab', wall)
  archStones(m, 2.14, 2.65, deep.third, cap[1])
  m.glow = lit(0.5)
  soffit(m, 2.14, deep.third, deep.wall, cap[1], 28, 0.85)
  archStones(m, 1.82, 2.14, deep.wall, 8.61)
  soffit(m, 1.82, deep.wall, deep.glass, 8.61, 28, 0.7)
  m.glow = lit(1)
  m.set('ashlar', wall, 0.16)
  const piers = [[3.27, half, deep.panel, deep.second], [2.65, 3.27, deep.second, deep.third], [2.14, 2.65, deep.third, deep.wall]]
  for (const [i, [a, b, at, behind]] of piers.entries()) {
    m.glow = lit([1, 0.7, 0.5][i])
    for (const s of [-1, 1]) {
      m.wall(...(s > 0 ? [a, b] : [-b, -a]), y(foot), y(cap[0]), z(at))
      m.side(s * a, y(foot), y(cap[1]), z(behind), z(at), -s)
      capital(m, s, a, b, at, behind, cap)
    }
  }
  m.set('ashlar', wall, 0.1)
  // The wall between the piers with the door in its frames.
  const doorTop = 6.49
  m.glow = lit(0.55)
  m.face([[-2.14, sill], [-1.79, sill], [-1.79, 7.34], [1.79, 7.34], [1.79, sill], [2.14, sill], [2.14, 8.61], [-2.14, 8.61]].map(([a, b]) => [a, y(b), z(deep.wall)]))
  const frames = [[1.79, 7.34, deep.wall, deep.wall - 0.07], [1.6, 7.13, deep.wall - 0.07, deep.wall - 0.16], [1.29, 6.84, deep.wall - 0.16, deep.wall - 0.26], [0.97, doorTop, deep.wall - 0.26, deep.door]]
  m.set('slab', trim)
  frames.forEach(([a, t, from, to], i) => {
    reveal(m, -a, a, t, sill, from, to)
    const next = frames[i + 1]
    if (!next) return
    if (i) return ring(m, [a, t], [next[0], next[1]], sill, to)
    // The narrow border of slanting leaves.
    m.set('carved', trim)
    const [b, u] = next, strip = (p, q, r, s, l0, l1) => m.face([p, q, r, s].map(([e, g]) => [e, y(g), z(to)]), { uv: [spot('leaves', l0, 0), spot('leaves', l1, 0), spot('leaves', l1, 1), spot('leaves', l0, 1)] })
    for (const s of [-1, 1]) {
      const inner = s * b, outer2 = s * a, L = (u - sill) / 3.3
      const q = s > 0 ? [[inner, sill], [outer2, sill], [outer2, t], [inner, u]] : [[outer2, sill], [inner, sill], [inner, u], [outer2, t]]
      m.face(q.map(([e, g]) => [e, y(g), z(to)]), { uv: s > 0 ? [spot('leaves', 0, 0), spot('leaves', 0, 1), spot('leaves', L, 1), spot('leaves', L, 0)] : [spot('leaves', 0, 1), spot('leaves', 0, 0), spot('leaves', L, 0), spot('leaves', L, 1)] })
    }
    strip([-b, u], [b, u], [a, t], [-a, t], 0, 0.8)
    m.set('slab', trim)
  })
  // Dentils cut in two steps, and two rows of shells below them.
  m.glow = lit(0.8)
  const front_ = deep.wall
  m.box(-2.12, 2.12, y(8.24), y(8.38), z(front_), z(front_ + 0.24), { skip: 'blru' })
  const teeth = 16
  for (let i = 0; i < teeth; i++) {
    const c = -2.12 + ((i + 0.5) * 4.24) / teeth
    m.box(c - 0.09, c + 0.09, y(8.12), y(8.24), z(front_), z(front_ + 0.2), { skip: 'btu' })
    m.box(c - 0.045, c + 0.045, y(8.02), y(8.12), z(front_), z(front_ + 0.16), { skip: 'btu' })
  }
  m.box(-2.12, 2.12, y(7.52), y(7.57), z(front_), z(front_ + 0.13), { skip: 'blr' })
  m.set('carved', trim)
  m.face([[-2.12, y(7.57), z(front_ + 0.1)], [2.12, y(7.57), z(front_ + 0.1)], [2.12, y(7.97), z(front_ + 0.1)], [-2.12, y(7.97), z(front_ + 0.1)]], { uv: [spot('scales', 0, 0), spot('scales', 1, 0), spot('scales', 1, 1), spot('scales', 0, 1)] })
  m.set('slab', trim).floor(-2.12, 2.12, y(7.97), z(front_), z(front_ + 0.1))
  // The window, 5 strips of grille, and the copper doors.
  m.set('picture', 0xffffff)
  m.glow = () => 0.55
  const r = 1.82, high = crown + r - 8.61, shape = [[-r, 8.61], [r, 8.61], ...round(0, crown, r, 0, PI, 24)]
  m.face(shape.map(([a, b]) => [a, y(b), z(deep.glass)]), { uv: shape.map(([a, b]) => spot('window', 0.5 + a / (2 * r), (b - 8.61) / high)) })
  m.glow = () => 0.25
  m.face([[-0.97, sill], [0.97, sill], [0.97, doorTop], [-0.97, doorTop]].map(([a, b]) => [a, y(b), z(deep.door)]), { uv: [spot('door', 0, 0), spot('door', 1, 0), spot('door', 1, 1), spot('door', 0, 1)] })
}

function capital(m, s, a, b, at, behind, [low, high]) {
  const { trim } = colours, out = 0.07, x0 = a - out, x1 = Math.min(b + 0.02, 4.03), f = at + out
  const wide = x1 - x0, part = Math.min(1, wide / 0.8), body = high - 0.17
  const left = s > 0 ? x0 : -x1, right = s > 0 ? x1 : -x0
  m.set('carved', trim)
  m.face([[left, y(low), z(at) + 0.02], [right, y(low), z(at) + 0.02], [right, y(body), z(f)], [left, y(body), z(f)]], { uv: [spot('capital', 0, 0), spot('capital', part, 0), spot('capital', part, 1), spot('capital', 0, 1)] })
  const inner = s * (a - 0.02), top = s * x0, deepness = Math.min(1, (at - behind) / 0.8)
  const pts = s > 0 ? [[inner, y(low), z(behind)], [inner, y(low), z(at) + 0.02], [top, y(body), z(f)], [top, y(body), z(behind)]] : [[inner, y(low), z(at) + 0.02], [inner, y(low), z(behind)], [top, y(body), z(behind)], [top, y(body), z(f)]]
  m.face(pts, { uv: [spot('capital', 0, 0), spot('capital', deepness, 0), spot('capital', deepness, 1), spot('capital', 0, 1)] })
  m.set('slab', trim)
  m.box(left - (s > 0 ? 0.05 : 0), right + (s > 0 ? 0 : 0.05), y(body), y(high), z(behind), z(f + 0.05), { skip: 'bu' })
}

// The two ledges the wall stands on, the stairs between their cheeks.
function plinths(m, lit) {
  const { trim, wall } = colours, { cap, neck } = pedestal
  m.glow = (p, n) => 0.3 * Math.max(0.2, n[2])
  // One moulding: a hollow curve under a flat cap, for the sill and round the pedestals.
  const mould = [[0, ledge.high - cap - neck], ...[0.25, 0.5, 0.75, 1].map((t) => [pedestal.out * (1 - Math.cos((t * PI) / 2)), ledge.high - cap - neck * (1 - Math.sin((t * PI) / 2) * 0.92)]), [pedestal.out, ledge.high - cap], [pedestal.out, ledge.high]].map(([a, b]) => [a, y(b)])
  m.both((_, way) => {
    const gate = upper.half, end = ledge.half
    m.set('slab', trim)
    m.sweep([[gate, z(0)], [end - pedestal.out, z(0)], [end - pedestal.out, z(-0.1)]], mould, { ends: false })
    m.floor(gate, end, y(ledge.high), z(-2.1), z(pedestal.out))
    m.set('ashlar', wall, 0.3)
    m.side(gate, y(main.top - 0.1), y(ledge.high), z(deep.wall), z(pedestal.out), -1)
    // The pedestals of the scholars, two courses under the moulding.
    for (const { u } of scholars) {
      if (u < 0 === way > 0) continue
      const c = Math.abs(u), h = pedestal.w / 2, f = pedestal.front, back = z(0)
      m.set('ashlar', 0x7f8288, 0.35)
      m.box(c - h, c + h, y(plinth.high - 0.02), y(ledge.high - cap - neck), back, f, { skip: 'bt' })
      m.set('slab', 0x7e8187)
      m.sweep([[c - h, back], [c - h, f], [c + h, f], [c + h, back]], mould, { ends: false })
      m.floor(c - h - pedestal.out, c + h + pedestal.out, y(ledge.high + 0.001), back, f + pedestal.out)
      // The rough sole under the feet, of the darker stone of the figures.
      const [sw, sh, sd] = pedestal.sole
      m.set('slab', 0x72787d)
      m.box(c - sw / 2, c + sw / 2, y(ledge.high), y(ledge.high + sh), pedestal.v - sd / 2, pedestal.v + sd / 2, { skip: 'b' })
    }
    // The plinth: tall sawn slabs, streaked by the rain, on a low course that stands out,
    // under a round cushion of stone.
    const o = plinth.out, t = plinth.high, w = plinth.half, line = [[cheek.to, z(o)], [w, z(o)]]
    m.set('stand', 0x8d918f)
    m.wall(cheek.to, w, y(0.74), y(t - 0.3), z(o))
    m.set('slab', trim)
    m.sweep(line, [[0, y(-0.1)], [0, y(0.5)], [0.05, y(0.52)], [0.05, y(0.74)], [0, y(0.76)]], { ends: false })
    const cushion = (e = 0) => [[e, y(t - 0.31)], [e + 0.05, y(t - 0.305)], [e + 0.05, y(t - 0.255)], ...[-1, -0.6, -0.2, 0.2, 0.6, 1].map((k) => [e + 0.045 + 0.125 * Math.cos((k * PI) / 2), y(t - 0.125 + 0.125 * Math.sin((k * PI) / 2))]), [e - 0.16, y(t)]]
    m.sweep(line, cushion(), { ends: false })
    // Dust of many years lies in the groove behind the cushion.
    m.set('slab', 0x5d564e)
    m.floor(cheek.to, w, y(t - 0.004), z(o) - 0.2, z(o) - 0.15)
    m.set('slab', trim)
    m.floor(cheek.to - 0.2, w, y(t - 0.004), z(0), z(o) - 0.2)
    // The cheeks of the great flight carry the same cushion on three sides.
    const { from, to, front: end2 } = cheek, back = z(o) - 0.3
    m.set('stand', 0x8b8e8d)
    m.box(from, to, y(0.1), y(main.top - 0.3), back, end2, { skip: 'bt' })
    m.set('slab', trim)
    m.sweep([[from, z(0)], [from, end2], [to, end2], [to, z(o)]], cushion(), { ends: false })
    m.floor(from + 0.16, to - 0.16, y(main.top - 0.002), z(0), end2 - 0.16)
    m.box(low.from, low.to, y(0.1), y(low.high), end2, low.front, { skip: 'b' })
  })
  // The steps, worn a little, and the landing between the two flights. The lowest step is a
  // plate that carries the low cheeks too.
  const first = main.top / main.count
  m.set('tread', 0x8a8a88)
  m.both(() => {
    m.wall(main.half, plate, y(-0.05), y(first), main.foot)
    m.side(plate, y(-0.05), y(first), cheek.front, main.foot, 1)
    m.floor(main.half, plate, y(first), cheek.front, main.foot)
    m.face([[plate, y(-0.05), cheek.front], [cheek.to, y(-0.05), cheek.front], [cheek.to, y(first), cheek.front], [plate, y(first), cheek.front]])
  })
  for (const q of [main, upper]) for (let k = 0; k < q.count; k++) {
    const low = q.base + ((q.top - q.base) * k) / q.count, high = q.base + ((q.top - q.base) * (k + 1)) / q.count, at = q.foot - k * q.tread, last = k === q.count - 1
    m.set('tread', k % 2 ? 0x868684 : 0x8c8c8a)
    m.wall(-q.half, q.half, y(low - 0.01), y(high), at, { shade: [0.72, 0.72, 0.95, 0.95] })
    m.floor(-q.half, q.half, y(high), last ? (q === main ? upper.foot : flights.door) : at - q.tread, at)
  }
}

// The moulding under the roof, the plain sides and the roof with its glass lanterns.
export function body(m) {
  const { wall, trim, glass, roof } = colours, { half: h, back, eaves, top } = hall
  m.glow = (p, n) => (n[2] > 0.5 ? 0.3 : n[0] ? 0.05 : 0)
  m.set('slab', trim)
  m.sweep([[-h, back], [-h, face], [h, face], [h, back]], [[0, 20.7], [0.13, 20.75], [0.13, 20.92], [0.2, 20.97], [0.2, 21.24], [0.27, 21.32], [0.4, 21.4], [0.56, 21.47], [0.6, 21.5], [0.6, 21.82], [0.55, 21.9], [-0.5, 21.9]].map(([a, b]) => [a, y(b)]), { closed: true })
  m.set('roof', roof)
  m.floor(-h + 0.4, h - 0.4, y(top - 0.02), back + 0.4, face - 0.4)
  // Four bays of windows on both long sides: a pair under the eaves, three under one great
  // arch, three more, and a single one at the foot.
  m.both((_, side) => {
    m.at(h, (face + back) / 2, PI / 2, () => {
      const half = (face - back) / 2, low = side > 0 ? -9 : -0.5, holes = [], win = (c, foot, spring, r) => holes.push([[c - r, foot], [c + r, foot], ...round(c, spring, r, 0, PI, 8)])
      win(-11.8, 12.1, 14.1, 0.42)
      for (let i = 0; i < 4; i++) {
        const c = half - 5.5 - 6.1 * i
        for (const k of [-0.52, 0.52]) win(c + k, 16.4, 17.6, 0.37)
        for (const k of [-1.15, 0, 1.15]) {
          win(c + k, 10.9, k ? 13 : 13.7, 0.42)
          win(c + k, 5.9, k ? 7.8 : 8.3, 0.42)
        }
        if (side > 0) win(c, -0.6, 1, 0.6)
      }
      m.set('ashlar', wall, 0.45)
      m.face([[-half, y(low), 0], [half, y(low), 0], [half, y(eaves), 0], [-half, y(eaves), 0]], { holes: holes.map((q) => q.map(([a, b]) => [a, y(b), 0])) })
      const dirs = (q) => q.map((p, i) => { const a = q[(i + q.length - 1) % q.length], b = q[(i + 1) % q.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l, 0] })
      for (const q of holes) {
        const line = [...q, q[0]], d = dirs(q), n = [...d, d[0]], uv = (k) => line.map((_, i) => [i * 0.4, k])
        m.set('slab', trim)
        m.strip(line.map(([a, b]) => [a, y(b), 0]), line.map(([a, b]) => [a, y(b), -0.28]), n, n, uv(0), uv(0.28), [1, 0.7])
        m.set('metal', glass)
        m.face(q.map(([a, b]) => [a, y(b), -0.28]))
      }
      // The great arches lie on the wall as a thin edge.
      m.set('slab', trim)
      for (let i = 0; i < 4; i++) {
        const c = half - 5.5 - 6.1 * i, line = (r) => round(c, y(13.4), r, 0, PI, 16), n = Array(17).fill([0, 0, 1]), uv = (k) => line(1).map((_, j) => [j * 0.9, k])
        m.strip(line(2.25).map((p) => [...p, 0.05]), line(1.95).map((p) => [...p, 0.05]), n, n, uv(0), uv(0.3))
        const out = round(0, 0, 1, 0, PI, 16).map(([a, b]) => [a, b, 0]), into = out.map(([a, b]) => [-a, -b, 0])
        m.strip(line(2.25).map((p) => [...p, 0]), line(2.25).map((p) => [...p, 0.05]), out, out, uv(0), uv(0.05))
        m.strip(line(1.95).map((p) => [...p, 0.05]), line(1.95).map((p) => [...p, 0]), into, into, uv(0), uv(0.05), 0.7)
      }
    })
  })
  m.set('ashlar', wall, 0.4)
  m.face([[h, y(-1), back], [-h, y(-1), back], [-h, y(eaves), back], [h, y(eaves), back]])
  // Low rooms and air conditioners at the back of the roof, one can see them from the hill.
  const light = 0xc7c4ba, up = y(top)
  for (const [a, b, deepness, high] of [[-5, 5.6, 4.6, 2.4], [-13.2, -8.6, 4, 2.2], [9.4, 13.6, 4, 2.2]]) {
    m.set('plaster', light)
    m.box(a, b, up, up + high, back + 0.8, back + 0.8 + deepness, { skip: 't' })
    m.set('roof', roof)
    m.box(a - 0.25, b + 0.25, up + high, up + high + 0.22, back + 0.6, back + 1.05 + deepness)
  }
  m.set('metal', 0xb9bcbd)
  for (const c of [-7.4, 7.5]) m.box(c - 0.9, c + 0.9, up, up + 1.9, back + 1.4, back + 3.2)
  m.set('slab', trim)
  for (const s of [-1, 1]) m.box(s > 0 ? h - 0.75 : -h + 0.2, s > 0 ? h - 0.2 : -h + 0.75, up, up + 0.75, back + 0.6, -19)
  for (const [u, v, r] of [[0, -17, 1.45], [-9.6, -13, 0.85], [-9.6, -16.4, 0.85], [-9.6, -19.8, 0.85]]) {
    m.set('metal', 0xaab4ba)
    m.lathe(u, v, [[r * 1.25, up], [r * 1.25, up + 0.18], [r, up + 0.3], [r, up + 0.62]], 16)
    m.set('metal', 0x9fb6c2)
    m.lathe(u, v, [[r * 1.12, up + 0.62], [0.05, up + 0.62 + r * 0.62]], 16)
  }
  // The little ball of a camera on the edge above the door.
  m.set('metal', 0x3a3b3c)
  m.pipe([[-0.1, up - 0.05, face + 0.3], [-0.1, up + 0.32, face + 0.3]], 0.03, 6)
  m.lathe(-0.1, face + 0.3, [[0.02, up + 0.3], [0.1, up + 0.36], [0.12, up + 0.46], [0.07, up + 0.56], [0.01, up + 0.59]], 10)
}
