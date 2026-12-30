// The metro in daylight: out of the tunnel beside Sevan street, over Kristapor street, along
// the railway and past the platform of Sasuntsi David. Close to the player the line stands
// in full detail, one stretch after the other, farther away in one coarse shape, and from
// other parts of the city it is not there at all. Where it lies: metroRailsPlan.js.
import * as T from 'three'
import { phone, scene } from './engine.js'
import { bed, bridge, cover, farEnd, gap, heading, middle, mouth, platform, rail, reach, thick, track, trainAt, wallAt } from './metroRailsPlan.js'
import { lineMaterial, made, Pile } from './metroRailsKit.js'
import { stationShell } from './metroRailsStation.js'
import { trainFleet } from './metroRailsTrain.js'
import { trainSound } from './metroRailsSound.js'

const { abs, max, min, hypot, sin, cos, floor, ceil, exp, PI } = Math
const luck = (n, k = 0) => { const v = sin(n * 12.9898 + k * 78.233) * 43758.5453; return v - floor(v) }

const long = (farEnd - mouth) / 19 // metres of one stretch
const stretches = Array.from({ length: 19 }, (_, i) => [mouth + i * long, mouth + (i + 1) * long])
const detail = phone ? 85 : 150 // so far away the full detail is shown
const seen = phone ? 420 : 900 // and so far the line at all

const { plain, concrete, stones, track: laid, tin, slab, steel, dark, lamp, earth } = made
const look = {
  wall: { c: 0xa39b8a, k: concrete, s: 0.1 },
  cope: { c: 0xaaa698, k: concrete, s: 0.92 },
  inner: { c: 0x8f8878, k: concrete, s: 0.05 },
  shoulder: { c: 0x857d70, k: stones, s: 0.86 },
  between: { c: 0x7d7364, k: earth, s: 0.62 },
  ties: { c: 0x827a6e, k: laid, s: 0.44 },
  tiesNear: { c: 0x827a6e, k: laid, s: 0.44, o: 1 },
  grass: { c: 0x8c7f55, k: earth, s: 0.95 },
  sleeper: { c: 0x54463a, k: plain, s: 0.4 },
  old: { c: 0x8f8b81, k: plain, s: 0.4 },
  iron: { c: 0x5d4334, k: steel },
  pipe: { c: 0xaaa79c, k: plain, s: 0.34 },
  hook: { c: 0x2b2725, k: plain },
  cable: { c: 0x211e1f, k: plain },
  rust: { c: 0x5b4638, k: plain },
  grey: { c: 0x787e7f, k: plain, s: 0.4 },
  girder: { c: 0x6f7b78, k: plain, s: 0.55 },
  under: { c: 0x3d423f, k: plain },
  tin: { c: 0x6b3b41, k: tin, s: 0.2 },
  lime: { c: 0x959e74, k: slab, s: 0.3 },
  wood: { c: 0x3f3a34, k: plain, s: 0.5 },
  black: { c: 0x1d1a1a, k: plain, s: 0.3 },
  post: { c: 0x8f8a80, k: plain },
  void: { c: 0x000000, k: dark },
  weed: { c: 0x92814e, k: earth, s: 0 },
}
// Three batches of slabs from different years, some whitewashed long ago.
const slabs = [0x9c978c, 0x928e85, 0xa7a297, 0x88877d, 0x959b8b].map((c) => ({ c, k: slab, s: 0.8 }))

// What stands on the wall at a place: 'railing', 'slab', 'tin' or 'lime'.
export function fenceKind(z, side) {
  if (z > bridge.from && z < bridge.to) return null
  if (z > cover.from && z < cover.to) return null
  if (side < 0) return z < 5712 ? 'railing' : z > 6284 && z < 6462 ? 'lime' : 'slab'
  if (z < 5228) return 'slab'
  if (z < 5700) return 'railing'
  return z > 6352 && z < 6404 ? 'tin' : 'slab'
}
const crest = (z) => { const b = bed(z); return max(0.1, b + 0.1) }

const steps = (a, b, d) => {
  const edges = [a, b, mouth, bridge.from, bridge.to, cover.from, cover.to].filter((z) => z >= a && z <= b).sort((p, q) => p - q), out = []
  for (let i = 1; i < edges.length; i++) {
    const n = max(1, ceil((edges[i] - edges[i - 1]) / d - 0.01))
    for (let k = 0; k < n; k++) out.push(edges[i - 1] + ((edges[i] - edges[i - 1]) * k) / n)
  }
  out.push(b)
  return out.filter((z, i) => !i || z - out[i - 1] > 0.01)
}
// Pieces of a range that lie in none of these gaps.
const without = (a, b, gaps) => {
  let parts = [[a, b]]
  for (const q of gaps) parts = parts.flatMap(([u, v]) => (q.from >= v || q.to <= u ? [[u, v]] : [[u, q.from], [q.to, v]].filter(([m, n]) => n - m > 0.05)))
  return parts
}

function ground(p, zs, fine) {
  const wide = gap(zs[0]) > 9.5 || gap(zs.at(-1)) > 9.5, ties = fine > 1 ? look.tiesNear : look.ties
  p.sweep(zs, (z) => {
    const b = bed(z), w = track(z, -1), e = track(z, 1), m = middle(z)
    return [[w - wallAt, b - 0.2], [w - 1.62, b], [w + 1.62, b], [m, b - 0.1], [e - 1.62, b], [e + 1.62, b], [e + wallAt, b - 0.2]]
  }, [look.shoulder, ties, wide ? look.grass : look.between, wide ? look.grass : look.between, ties, look.shoulder], { es: [-2.3, -1.62, 1.62, 0, -1.62, 1.62, 2.3] })
}
function rails(p, zs) {
  for (const side of [-1, 1])
    for (const o of [-0.76, 0.76])
      p.sweep(zs, (z) => {
        const x = track(z, side) + o, y = rail(z)
        return [[x - 0.07, y - 0.17], [x - 0.034, y - 0.13], [x - 0.036, y], [x + 0.036, y], [x + 0.034, y - 0.13], [x + 0.07, y - 0.17]]
      }, Array(5).fill(look.iron))
}
function sleepers(p, a, b) {
  const d = 0.55
  for (const side of [-1, 1])
    for (let i = ceil(a / d); i * d < b; i++) {
      const z = i * d
      if (z > bridge.from && z < bridge.to) continue
      const old = luck(i, side) > 0.86 || z > 6480
      p.box(track(z, side) + (luck(i, 3) - 0.5) * 0.06, bed(z) + 0.02, z, 2.64 + luck(i, 4) * 0.1, 0.16, old ? 0.24 : 0.25, old ? look.old : look.sleeper, { yaw: heading(z, side) - PI + (luck(i, 5) - 0.5) * 0.03, skip: 'b' })
    }
}
// The third rail under its round cover, held by black hooks. It lies west of each track, and
// under the edge of the platform in the station.
const thirdAt = (z, side) => (side < 0 && z > 6300 && z < 6448 ? 1 : -1) * 1.44
function thirdRail(p, a, b, fine) {
  for (const side of [-1, 1])
    for (const [u, v] of without(a, b, [{ from: 6278, to: 6300 }, { from: 6448, to: 6470 }].filter(() => side < 0))) {
      const n = fine > 1 ? 5 : 3
      p.sweep(steps(u, v, 5), (z) => {
        const x = track(z, side) + thirdAt(z, side), y = rail(z) + 0.13
        return Array.from({ length: n + 1 }, (_, i) => { const t = PI - (i / n) * PI; return [x + 0.135 * cos(t), y + 0.13 * sin(t) - (i % n ? 0 : 0.1)] })
      }, Array(n).fill(look.pipe))
      if (fine < 2) continue
      for (let z = ceil(u / 5) * 5; z < v; z += 5) {
        const x = track(z, side), o = thirdAt(z, side), s = Math.sign(o), y = rail(z)
        p.box(x + o, y + 0.14, z, 0.31, 0.29, 0.09, look.hook)
        p.box(x + o + s * 0.17, y - 0.02, z, 0.07, 0.42, 0.11, look.hook)
        p.box(x + o * 0.97, y - 0.18, z, 0.5, 0.07, 0.16, look.hook)
      }
    }
}
// The concrete on both sides: in the cutting it holds the street, on the ramps the line.
function walls(p, zs, side) {
  const s = side, put = (z) => {
    const x = track(z, s) + s * wallAt, b = bed(z), t = crest(z)
    const list = [[x, b - 0.35], [x, t], [x - s * 0.05, t], [x - s * 0.05, t + 0.12], [x + s * (thick + 0.05), t + 0.12], [x + s * (thick + 0.05), t], [x + s * thick, t], [x + s * thick, -0.12]]
    return s > 0 ? list : list.reverse()
  }
  const looks = [look.inner, look.under, look.cope, look.cope, look.cope, look.under, look.wall]
  p.sweep(zs, put, s > 0 ? looks : looks.reverse())
}
function pilasters(p, a, b) {
  for (const s of [-1, 1])
    for (let z = ceil(a / 6) * 6; z < b; z += 6) {
      const t = crest(z), yaw = heading(z, s) - PI
      if (z > bridge.from - 0.4 && z < bridge.to + 0.4) continue
      if (t > 0.7) p.box(track(z, s) + s * (wallAt + thick + 0.05), t / 2 - 0.05, z, 0.12, t + 0.1, 0.42, look.wall, { yaw, skip: 'bt' })
      const deep = t - bed(z)
      if (bed(z) < -0.7 && !(z > cover.from - 0.3 && z < cover.to + 0.3)) p.box(track(z, s) + s * (wallAt - 0.04), t - deep / 2, z, 0.1, deep, 0.36, look.inner, { yaw, skip: 'bt' })
    }
}
function fences(p, a, b, fine) {
  for (const s of [-1, 1]) {
    const d = 2.5
    for (let i = floor(a / d); i * d < b; i++) {
      const z = (i + 0.5) * d
      if (z < a || z >= b) continue
      const kind = fenceKind(z, s)
      if (!kind) continue
      const x = track(z, s) + s * (wallAt + thick / 2), y = crest(z) + 0.12, yaw = heading(z, s) - PI
      if (kind === 'railing') {
        // Grey steel posts and bars, welded and painted many times.
        const tilt = (y0) => crest(z + y0) - crest(z)
        for (const o of fine > 1 ? [-0.625, 0.625] : [0]) p.box(x, y + 0.53, z + o, 0.05, 1.06, 0.05, look.grey, { yaw })
        for (const h of [0.36, 0.7, 1.06]) p.rod([track(z - d / 2, s) + s * (wallAt + thick / 2), y + h + tilt(-d / 2), z - d / 2], [track(z + d / 2, s) + s * (wallAt + thick / 2), y + h + tilt(d / 2), z + d / 2], h > 1 ? 0.03 : 0.018, look.grey, fine > 1 ? 4 : 3)
        continue
      }
      const high = kind === 'lime' ? 1.25 : max(1.55, 2.02 - y) + (kind === 'tin' ? 0.12 : (luck(i, s) - 0.5) * 0.16)
      const q = kind === 'lime' ? look.lime : kind === 'tin' ? look.tin : { ...slabs[floor(luck(floor(i / 3), s * 7) * 3 + luck(i, s + 9) * 2.4) % 5], e: y - 2 }
      const lean = kind === 'slab' ? (luck(i, s + 4) - 0.5) * 0.035 : 0
      p.box(x + (luck(i, 2) - 0.5) * 0.05, y + high / 2 - 0.03, z, kind === 'tin' ? 0.05 : 0.1, high, d - 0.12, q, { yaw: yaw + lean, top: { ...q, s: 0.95 } })
      p.box(track(z - d / 2, s) + s * (wallAt + thick / 2), y + high / 2 + 0.02, z - d / 2, 0.17, high + 0.02, 0.17, kind === 'tin' ? look.rust : look.cope, { yaw })
      // Behind the low panels a dark fence of posts and rails keeps the bushes away.
      if (kind === 'lime') {
        const o = s * 0.75
        p.box(x + o, 1.3, z, 0.1, 2.6, 0.1, look.wood, { yaw })
        for (const h of [1.5, 2.45]) p.box(x + o, h, z, 0.05, 0.09, d, look.wood, { yaw })
      }
    }
  }
}
// Bundles of black cables on brackets along the inner side of the walls, with a sag.
function cables(p, a, b) {
  for (const s of [-1, 1])
    for (let i = floor(a / 3); i * 3 < b; i++) {
      const z = i * 3
      if (z < a || (z > cover.from - 3 && z < cover.to)) continue
      const t = crest(z), bottom = bed(z), at = (u) => track(u, s) + s * (wallAt - 0.09)
      if (t - bottom < 1.5) continue
      const n = min(6, floor((t - bottom - 0.6) / 0.22))
      p.box(at(z) + s * 0.03, bottom + 1 + n * 0.1, z, 0.05, n * 0.22 + 0.16, 0.05, look.hook)
      for (let k = 0; k < n; k++) {
        const sag = 0.05 + 0.13 * luck(i, k + s * 5), y = (u, m) => bed(u) + 1 + k * 0.21 - sag * m, r = 0.018 + 0.016 * luck(k, s)
        let last = [at(z), y(z, 0), z]
        for (const [u, m] of [[z + 0.8, 0.8], [z + 2.2, 0.8], [z + 3, 0]]) {
          const now = [at(u), y(u, m), u], up = [0, r], quad = [[last[0], last[1] - r, last[2]], [now[0], now[1] - r, now[2]], [now[0], now[1] + up[1], now[2]], [last[0], last[1] + up[1], last[2]]]
          p.quad(...(s > 0 ? quad : quad.reverse()), look.cable)
          last = now
        }
      }
    }
}
// Dry grass at the foot of the walls and between the tracks, straw coloured in winter too.
function weeds(p, a, b) {
  for (let i = floor(a * 1.4); i < b * 1.4; i++) {
    const z = (i + luck(i, 1)) / 1.4
    if (z < a || z > b || (z > bridge.from - 1 && z < bridge.to + 1) || (z > cover.from && z < cover.to)) continue
    if (z > platform.from - 3 && z < platform.to + 3) continue
    const r = luck(i, 2), s = r < 0.5 ? -1 : 1, out = luck(i, 3) > 0.45 && bed(z) > -0.2
    const x = out ? reach(z, s) + s * (0.12 + 0.3 * luck(i, 5)) : track(z, s) + (luck(i, 6) > 0.5 ? s * (1.75 + 0.4 * luck(i, 7)) : -s * (1.8 + 0.3 * luck(i, 7)))
    const y = out ? 0 : bed(z) - 0.08, h = 0.22 + 0.42 * luck(i, 8)
    for (let k = 0; k < 5; k++) {
      const w = luck(i, 10 + k) * 6.283, l = 0.1 + 0.16 * luck(i, 20 + k), u = [cos(w), sin(w)]
      const base = [x + u[0] * 0.05, y, z + u[1] * 0.05], tip = [x + u[0] * l, y + h * (0.6 + 0.4 * luck(i, 30 + k)), z + u[1] * l], v = [-u[1] * 0.018, u[0] * 0.018]
      p.tri([base[0] - v[0], y, base[2] - v[1]], [base[0] + v[0], y, base[2] + v[1]], tip, look.weed)
      p.tri([base[0] + v[0], y, base[2] + v[1]], [base[0] - v[0], y, base[2] - v[1]], tip, look.weed)
    }
  }
}
// Black boards with round ends on a thin post, one lamp with a hood in each. way: the
// direction it looks to, 1 south, −1 north. lit: which lamp burns, 0 green, 1 red.
const signals = [[5192, 1, 1, 0], [5196, -1, -1, 0], [5470, -1, -1, 0], [5716, 1, 1, 0], [5958, -1, -1, 1], [6248, 1, 1, 0], [6252, -1, -1, 0], [6300, -1, 1, 1], [6452, -1, 1, 1], [6506, 1, 1, 0], [6512, -1, -1, 0], [6664, 1, 1, 0], [6668, -1, -1, 1]]
function signal(p, [z, side, way, lit]) {
  // Between the tracks where they part, otherwise at the wall.
  const x = track(z, side) + (gap(z) > 5.4 && gap(z) < 9 ? -side * 1.95 : side * 2.02), y = bed(z) - 0.1
  p.rod([x, y, z], [x, y + 3.9, z], 0.05, look.post, 5)
  p.box(x, y + 0.5, z, 0.34, 0.9, 0.26, { c: 0xa9b6c4, k: plain, s: 0.7 })
  for (const [k, c] of [[0, 0x2fe07a], [1, 0xff3b22]]) {
    const h = y + 3.62 - k * 0.62, on = k === lit
    p.box(x, h, z, 0.36, 0.34, 0.09, look.black)
    for (const o of [-0.17, 0.17]) p.disc(x, h + o, z + way * 0.047, 0.18, look.black, { way, n: 10 })
    p.disc(x, h, z + way * 0.055, 0.09, on ? { c, k: lamp, g: 1 } : { c: 0x2a2322, k: made.glass }, { way, n: 10 })
    p.box(x, h + 0.12, z + way * 0.12, 0.24, 0.02, 0.16, look.black, { skip: '' })
  }
  p.box(x, y + 2.5, z + way * 0.06, 0.26, 0.2, 0.01, { c: 0xe4e2d8, k: plain })
}

// ------------------------------------------------------------------ the bridge
// Two plate girders carry the tracks low between them, so that the ramps stay short.
const digits = { 4: '0110011', 2: '1101101', 3: '1111001' }
function number(p, text, x, y, z, h, way) {
  // Seven strokes for a digit, as on a stencil.
  const q = { c: 0x16181a, k: plain }, t = h * 0.13, w = h * 0.52, put = (cx, cy, a, b) => p.box(cx, cy, z, a, b, 0.012, q, { skip: way > 0 ? 'nb' : 'fb' })
  let at = x - way * (text.length - 1) * h * 0.36
  for (const ch of text) {
    if (ch === '.') put(at, y - h / 2 + t / 2, t, t)
    else [...digits[ch]].forEach((on, i) => {
      if (on === '0') return
      const l = -way * w / 2
      if (i === 0) put(at, y + h / 2, w, t)
      if (i === 1) put(at - l, y + h / 4, t, h / 2)
      if (i === 2) put(at - l, y - h / 4, t, h / 2)
      if (i === 3) put(at, y - h / 2, w, t)
      if (i === 4) put(at + l, y - h / 4, t, h / 2)
      if (i === 5) put(at + l, y + h / 4, t, h / 2)
      if (i === 6) put(at, y, w, t)
    })
    at += way * h * (ch === '.' ? 0.45 : 0.82)
  }
}
function overStreet(p, fine) {
  const { from, to } = bridge, m = (from + to) / 2, l = to - from + 0.7, y = rail(m), low = y - bridge.deep, yaw = heading(m) - PI
  // Deck with ballast, dark ribs below it.
  const zs = steps(from - 0.35, to + 0.35, 6), w = (z) => track(z, -1) - wallAt, e = (z) => track(z, 1) + wallAt
  p.sweep(zs, (z) => [[w(z), low + 0.12], [e(z), low + 0.12]], [look.under], { turn: true })
  if (fine) for (let z = from + 0.8; z < to; z += 1.65) p.box((w(z) + e(z)) / 2, low + 0.03, z, e(z) - w(z), 0.34, 0.16, look.under, { yaw, skip: 't' })
  for (const s of [-1, 1]) {
    const x = track(m, s) + s * (wallAt + 0.02), top = y + 0.92, h = top - low + 0.08
    p.box(x, low - 0.08 + h / 2, m, 0.05, h, l, look.girder, { yaw, skip: '' })
    for (const [v, a] of [[top, 0.42], [low - 0.08, 0.46]]) p.box(x, v, m, a, 0.045, l, look.girder, { yaw, skip: '' })
    if (fine)
      for (let i = 0; i <= 20; i++) {
        const z = from + 0.1 + (i * (l - 0.9)) / 20
        p.box(track(z, s) + s * (wallAt + 0.13), low - 0.08 + h / 2, z, 0.18, h - 0.06, 0.03, look.girder, { yaw, skip: 'bt' })
      }
    // Yellow and black on the edge that a lorry would meet first, and the height in the middle.
    for (let i = 0; i < 40; i++) {
      const z = from + 2.4 + i * 0.72
      if (!fine && i % 2) continue
      p.box(track(z, s) + s * (wallAt + 0.26), low - 0.02, z, 0.03, 0.2, 0.36, { c: i % 2 ? 0xd9a514 : 0x1a1a1a, k: plain, s: 0.1 }, { yaw })
    }
    const sx = track(m, s) + s * (wallAt + 0.36)
    p.disc(sx, low + 0.72, m, 0.44, { c: 0xe9e8e2, k: plain }, { axis: 'x', way: s, n: 20 })
    p.disc(sx + s * 0.012, low + 0.72, m, 0.44, { c: 0xb3191c, k: plain }, { axis: 'x', way: s, n: 20, inner: 0.35 })
    p.into(sx + s * 0.02, low + 0.72, m, s > 0 ? PI / 2 : PI / 2)
    number(p, '4.2', 0, 0, 0, 0.3, s > 0 ? -1 : 1)
    p.free()
    // The way for the people of the railway, outside of the girder.
    if (fine) {
      const o = s * (wallAt + 0.72)
      p.sweep(zs, (z) => [[track(z, s) + o - 0.4, top - 0.28], [track(z, s) + o + 0.4, top - 0.28]], [look.cope])
      p.sweep(zs, (z) => [[track(z, s) + o - 0.4, top - 0.34], [track(z, s) + o + 0.4, top - 0.34]], [look.under], { turn: true })
      for (let z = from; z <= to + 0.1; z += 1.65) {
        const u = track(z, s) + o + s * 0.38
        p.box(u, top + 0.24, z, 0.045, 1.1, 0.045, look.grey, { yaw })
        p.rod([track(z, s) + s * (wallAt + 0.1), low + 0.7, z], [u, top - 0.33, z], 0.03, look.girder, 4)
      }
      for (const h of [0.3, 0.55, 0.8]) p.rod([track(from, s) + o + s * 0.38, top + h, from], [track(to, s) + o + s * 0.38, top + h, to], 0.022, look.grey, 4)
    }
  }
  // The ends of the ramps, with the bench on which the girders lie.
  for (const [z, way] of [[from - 0.35, 1], [to + 0.35, -1]]) {
    const a = track(z, -1) - wallAt - thick, b = track(z, 1) + wallAt + thick
    p.box((a + b) / 2, low / 2 - 0.12, z - way * 0.1, b - a, low, 0.5, look.wall, { skip: 'b' })
    p.box((a + b) / 2, low - 0.3, z + way * 0.28, b - a - 0.4, 0.42, 0.5, look.cope, { skip: '' })
    for (const s of [-1, 1]) p.box(track(z, s) + s * (wallAt + thick / 2), (rail(z) + 1.2) / 2, z - way * 0.35, 0.62, rail(z) + 1.4, 0.9, look.wall)
  }
}

// ------------------------------------------------------------------ the tunnels
// It gets dark in there faster than any light of the sun would tell.
const shadeOf = (hex, k) => ((((hex >> 16) & 255) * k) << 16) | ((((hex >> 8) & 255) * k) << 8) | ((hex & 255) * k)
function portal(p, fine) {
  const z = mouth, a = track(z, -1), b = track(z, 1), y = rail(z) + 1.65, r = 2.55, face = new T.Shape()
  const w = a - wallAt - thick, e = b + wallAt + thick, low = bed(z) - 0.4
  face.moveTo(w, low).lineTo(e, low).lineTo(e, 0.12).lineTo(w, 0.12).closePath()
  for (const x of [a, b]) face.holes.push(new T.Path().absarc(x, y, r, 0, 2 * PI, true))
  p.add(new T.ShapeGeometry(face, fine ? 20 : 10), { ...look.inner, s: 0 }, (u, v) => [u, v, z])
  p.box((w + e) / 2, 0.62, z - 0.2, e - w, 1.0, 0.34, look.wall, { top: look.cope })
  p.box((w + e) / 2, 0.06, z + 0.02, e - w - 0.7, 0.16, 0.34, look.cope, { skip: 'n' })
  for (const [side, x0] of [[-1, a], [1, b]]) {
    const n = fine ? 20 : 10, deep = 46
    if (fine) {
      p.disc(x0, y, z + 0.1, r + 0.24, { ...look.cope, s: 0 }, { n: 24, inner: r - 0.02 })
      for (let i = 0; i < 24; i++) {
        const u = (i / 24) * 2 * PI, v = ((i + 1) / 24) * 2 * PI, q = (t, d, l) => [x0 + d * cos(t), y + d * sin(t), l]
        p.quad(q(u, r + 0.24, z), q(v, r + 0.24, z), q(v, r + 0.24, z + 0.1), q(u, r + 0.24, z + 0.1), look.cope)
      }
    }
    // Rings of concrete, a rib every metre close to the mouth.
    let last = null
    for (let d = 0; d <= deep; d += d < 12 && fine ? 1 : 6) {
      const u = z - d, c = track(u, side), h = rail(u) + 1.65, k = 0.72 * exp(-d / 7)
      if (last)
        for (let i = 0; i < n; i++) {
          const s = (i / n) * 2 * PI, t = ((i + 1) / n) * 2 * PI, q = (g, w) => [g.c + r * cos(w), g.h + r * sin(w), g.u]
          p.quad(q(last, s), q(last, t), q({ c, h, u }, t), q({ c, h, u }, s), { c: shadeOf(0x8a8275, last.k * (floor(d) % 2 && d < 12 ? 0.8 : 1)), k: last.k > 0.03 ? plain : dark })
        }
      last = { c, h, u, k }
    }
    p.disc(last.c, last.h, last.u, r, look.void, { n })
    if (fine) for (const d of [3, 10, 18]) p.box(track(z - d, side) + side * 2.05, rail(z - d) + 2.9, z - d, 0.1, 0.12, 0.34, { c: 0xffe2ae, k: lamp, g: 1 }, { skip: '' })
  }
  if (fine) {
    const zs = Array.from({ length: 9 }, (_, i) => z - 24 + i * 3)
    for (const side of [-1, 1]) {
      for (let i = 0; i < 8; i++) {
        const k = 0.85 * exp(-(24 - i * 3 - 1.5) / 7), pair = [zs[i], zs[i + 1]]
        p.sweep(pair, (u) => [[track(u, side) - 2.1, bed(u) - 0.1], [track(u, side) + 2.1, bed(u) - 0.1]], [{ c: shadeOf(0x6d665c, k), k: stones }])
        for (const o of [-0.76, 0.76]) p.sweep(pair, (u) => [[track(u, side) + o - 0.036, rail(u)], [track(u, side) + o + 0.036, rail(u)]], [{ c: shadeOf(0x9a958c, k), k: plain }])
      }
    }
  }
}
function underSidings(p, a, b, fine) {
  for (const [z, way] of [[cover.from, -1], [cover.to, 1]]) {
    if (z < a || z >= b) continue
    // way: where the open air is. The front of the slab with the sidings on it, and a railing.
    const w = track(z, -1) - wallAt - thick, e = track(z, 1) + wallAt + thick
    p.box((w + e) / 2, -0.2, z - way * 0.2, e - w, 0.66, 0.44, look.wall, { skip: '', top: look.cope })
    p.box((w + e) / 2, 0.62, z - way * 0.2, e - w, 1, 0.3, look.wall, { top: look.cope })
    if (!fine) {
      const low = [w, bed(z) - 0.3, z], q = [low, [e, low[1], z], [e, -0.45, z], [w, -0.45, z]]
      p.quad(...(way > 0 ? q : q.reverse()), look.void)
      continue
    }
    let last = z
    for (const d of [2, 5, 9, 14, 20, 28]) {
      const u = z - way * d, k = 0.8 * exp(-(d - 1.5) / 6.5), pair = u < last ? [u, last] : [last, u], c = { c: shadeOf(0x857d70, k), k: d > 20 ? dark : plain }
      p.sweep(pair, (v) => [[track(v, -1) - wallAt, -0.42], [track(v, -1) - wallAt, bed(v) - 0.2], [track(v, 1) + wallAt, bed(v) - 0.2], [track(v, 1) + wallAt, -0.42]], [c, { ...c, k: d > 20 ? dark : stones }, c])
      p.sweep(pair, (v) => [[track(v, -1) - wallAt, -0.42], [track(v, 1) + wallAt, -0.42]], [{ c: shadeOf(0x8a857a, k * 0.7), k: d > 20 ? dark : plain }], { turn: true })
      for (const side of [-1, 1]) for (const o of [-0.76, 0.76]) p.sweep(pair, (v) => [[track(v, side) + o - 0.036, rail(v)], [track(v, side) + o + 0.036, rail(v)]], [{ c: shadeOf(0xa09b92, k), k: plain }])
      last = u
    }
    const w1 = track(last, -1) - wallAt, e1 = track(last, 1) + wallAt, q = [[w1, bed(last) - 0.3, last], [e1, bed(last) - 0.3, last], [e1, -0.42, last], [w1, -0.42, last]]
    p.quad(...(way > 0 ? q : q.reverse()), look.void)
  }
}
// Where the map ends the line goes under a road bridge, as it does a little farther south.
function lastBridge(p, fine) {
  const z = farEnd, w = track(z, -1) - 16, e = track(z, 1) + 16, m = (w + e) / 2
  p.box(m, 5.9, z + 7, e - w, 0.9, 14, look.wall, { skip: 'f' })
  p.box(m, 6.85, z + 0.2, e - w, 1, 0.24, look.cope)
  for (const x of [track(z, -1) - 4.6, track(z, 1) + 4.6, middle(z)]) p.box(x, 2.7, z + 0.9, 0.9, 5.6, 0.9, look.wall)
  for (const s of [-1, 1]) {
    // Banks of earth carry the road down to the ground on both sides.
    const x = s < 0 ? w : e, far = x + s * 46, q = [[x, 6.3, z], [far, 0, z + 2], [far, 0, z + 12], [x, 6.3, z + 14]]
    p.quad(...(s > 0 ? [q[0], q[3], q[2], q[1]] : q), look.grass)
    const f = [[x, 6.3, z], [x + s * 2, -0.1, z - 7], [far, 0, z + 2]]
    p.tri(...(s > 0 ? [f[1], f[2], f[0]] : f), look.grass)
    p.tri(...(s > 0 ? [[x, 6.3, z], [track(z, s) + s * 6, -0.1, z], [x + s * 2, -0.1, z - 7]] : [[x + s * 2, -0.1, z - 7], [track(z, s) + s * 6, -0.1, z], [x, 6.3, z]]), look.grass)
  }
  p.quad([w, -0.2, z + 13], [e, -0.2, z + 13], [e, 5.5, z + 13], [w, 5.5, z + 13], look.void)
  if (fine) for (let x = w + 1; x < e; x += 2) p.box(x, 7.7, z + 0.2, 0.05, 0.8, 0.05, look.grey)
}

// fine: 2 on a computer, 1 on a phone, 0 from far.
function stretch(p, a, b, fine) {
  for (const [u, v] of without(a, b, [cover])) {
    const zs = steps(u, v, fine ? 4 : 12)
    ground(p, zs, fine)
    if (fine) rails(p, zs)
  }
  if (fine > 1) for (const [u, v] of without(a, b, [cover])) sleepers(p, u, v)
  if (fine) for (const [u, v] of without(a, b, [cover])) thirdRail(p, u, v, fine)
  for (const [u, v] of without(a, b, [bridge, cover]))
    for (const s of [-1, 1]) {
      if (fine) walls(p, steps(u, v, 4), s)
      else {
        // From far the wall and the fence on it are one thing.
        const top = (z) => (fenceKind(z + 0.01, s) === 'railing' ? crest(z) + 0.12 : max(2, crest(z) + 1.6))
        const at = (z) => [[track(z, s) + s * wallAt, bed(z) - 0.3], [track(z, s) + s * (wallAt + 0.05), top(z)], [track(z, s) + s * (wallAt + thick), top(z)], [track(z, s) + s * (wallAt + thick), -0.1]]
        const kind = fenceKind((u + v) / 2, s) === 'railing' ? look.wall : slabs[1], q = [look.inner, look.cope, kind]
        p.sweep(steps(u, v, 12), (z) => (s > 0 ? at(z) : at(z).reverse()), s > 0 ? q : q.reverse())
      }
    }
  if (fine) {
    if (fine > 1) pilasters(p, a, b)
    fences(p, a, b, fine)
    if (fine > 1) {
      cables(p, a, b)
      weeds(p, a, b)
    }
    for (const q of signals) if (q[0] >= a && q[0] < b) signal(p, q)
  }
  if (a <= mouth) portal(p, fine)
  if (bridge.from >= a && bridge.from < b) overStreet(p, fine)
  underSidings(p, a, b, fine)
  if (b >= farEnd - 0.1) lastBridge(p, fine)
}

export function metroRails() {
  const group = new T.Group(), material = lineMaterial()
  group.name = 'Մետրո · the open line'
  group.visible = false
  scene.add(group)
  let coarse = null, parts = null, last = 1e9
  const near = new Map()
  const piece = (geometry, x, z, shadow) => {
    const o = new T.Mesh(geometry, material)
    o.position.set(x, 0, z)
    o.receiveShadow = true
    o.castShadow = shadow
    group.add(o)
    return o
  }
  // The whole line from far. Two meshes show the parts before and behind the near ones.
  function wake() {
    const p = new Pile(-6610, 5940), ends = [0]
    for (const [a, b] of stretches) {
      stretch(p, a, b, 0)
      ends.push(p.index.length)
    }
    const g = p.done()
    parts = [0, 1].map(() => {
      const q = new T.BufferGeometry()
      for (const key of Object.keys(g.attributes)) q.setAttribute(key, g.attributes[key])
      q.setIndex(g.index)
      q.boundingSphere = g.boundingSphere
      const o = piece(q, p.x, p.z, false)
      o.castShadow = false
      return o
    })
    coarse = ends
  }
  const shell = stationShell(group, material), fleet = trainFleet(group), sound = trainSound()
  const away = (p) => {
    const z = max(mouth, min(farEnd, p.z))
    return hypot(p.x - middle(z), p.z - z)
  }
  let trains = []
  function update(p, t) {
    const d = away(p)
    group.visible = d < seen
    if (!group.visible) {
      if (near.size && d > seen + 150) {
        for (const o of near.values()) drop(o)
        near.clear()
      }
      if (trains.length) sound.stop()
      trains = []
      return
    }
    if (!coarse) wake()
    // One stretch at a time, the nearest first, a little before it is needed.
    let want = null, best = detail + 60, first = stretches.length, end = 0
    stretches.forEach(([a, b], i) => {
      const u = max(a, min(b, p.z)), r = hypot(p.x - middle(u), p.z - u), o = near.get(i)
      if (!o && r < best) [want, best] = [i, r]
      if (o && r > detail + 130) {
        drop(o)
        near.delete(i)
      } else if (o) {
        o.visible = r < detail
        o.castShadow = !phone && r < 70
        if (o.visible) [first, end] = [min(first, i), max(end, i + 1)]
      }
    })
    if (want !== null) {
      const [a, b] = stretches[want], m = (a + b) / 2, pile = new Pile(middle(m), m)
      stretch(pile, a, b, phone ? 1 : 2)
      const o = piece(pile.done(), pile.x, pile.z, false)
      o.visible = best < detail
      near.set(want, o)
      if (o.visible) [first, end] = [min(first, want), max(end, want + 1)]
    }
    // A stretch between two near ones that is still missing keeps its coarse shape.
    if (first < end) {
      for (let i = first; i < end; i++) if (!near.get(i)?.visible) end = min(end, i)
      for (let i = end; i < stretches.length; i++) if (near.get(i)) near.get(i).visible = false
    } else first = end = stretches.length
    parts[0].geometry.setDrawRange(0, coarse[first])
    parts[1].geometry.setDrawRange(coarse[end], coarse.at(-1) - coarse[end])
    parts[0].visible = first > 0
    parts[1].visible = end < stretches.length
    shell.update(p)
    if (update.test.hold != null) t = update.test.hold
    trains = [...trainAt(t, 1), ...trainAt(t, -1)]
    fleet.update(trains, p, t, min(0.1, abs(t - last)))
    sound.update(trains, p, t)
    last = t
  }
  const drop = (o) => {
    group.remove(o)
    o.geometry.dispose()
  }
  // For pictures: hold stops the clock of the trains.
  update.test = group.userData.test = { hold: null, group, get trains() { return trains }, near, get shell() { return shell } }
  return update
}
