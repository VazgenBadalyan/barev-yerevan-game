// The back side of the city: factories, sheds, family houses and blocks of flats beside the
// open metro line. Every house stands on its real outline. Heights are real where the map
// has them; otherwise they follow from what kind of house it is.
import { ShapeUtils, Vector2 } from 'three'
import { dice, metres, layer } from './metroYardsPaint.js'
import { toned } from './metroYardsKit.js'
import { away, land } from './metroYardsLand.js'

const { abs, atan2, cos, floor, hypot, max, min, round, sin } = Math
// Tuff in its many shades, plaster, brick.
const tuffs = [0xc9a88c, 0xbd9480, 0xd0b496, 0xa98a72, 0xb7a48c, 0xc79f8a, 0x9c8a7c], plasters = [0xbeb6a4, 0xb0a58e, 0xb8b0a0, 0xa69c8a, 0xc0b294], greys = [0xa8a49a, 0x97948c, 0xb4aea2]
const tins = [0x8f9498, 0x9aa0a4, 0x7c8488, 0x8b4a40, 0x9c5a4c, 0xa7a49c, 0x6f7d86], felts = [0xa09c94, 0x8a8781, 0xb2ada2]
const pick = (list, k) => list[floor(k * list.length) % list.length]
// The ones that belong to somebody else: the halls and houses of the stations.
const others = new Set([218027636, 218006421, 1341093321, 1341093322, 219425317, 219425323])
// What is known about single houses. levels, sort, colour, walls.
const known = {
  406262029: { levels: 3, walls: 'brick', colour: 0xb49c88, up: 3.9, stairs: true },
  807973587: { levels: 5, walls: 'homes', colour: 0xc49a80, sort: 5 },
  218014395: { levels: 2, sort: 3, colour: 0xb3aa9a, walls: 'works', depot: true },
  57880951: { levels: 2, sort: 5, colour: 0xb6babc, walls: 'glass' },
  770806030: { levels: 4, sort: 5, colour: 0xaeb3b6, walls: 'glass' },
  33771275: { levels: 2, sort: 3, colour: 0xb9a58c },
  480076964: { levels: 4, sort: 3, colour: 0xc6a184, walls: 'works' },
  121835130: { levels: 2, sort: 3, colour: 0xb2a692 },
  478937608: { levels: 2, sort: 3, colour: 0xb7aa94, walls: 'shed', up: 4 },
  223099250: { levels: 3, sort: 3, colour: 0xc2a58c },
  132844493: { levels: 2, sort: 5, colour: 0xcfc9bc, walls: 'shed' },
  217590555: { levels: 4, sort: 3, colour: 0xbd9480 },
}
// How a house looks that the map knows little about.
export function looks({ id = 0, sort, levels, size, long, wide, key }) {
  const roll = dice(key), k = known[id] ?? {}, r1 = roll(), r2 = roll(), r3 = roll(), kind = k.sort ?? sort
  let floors = k.levels || levels, walls, up, colour, roof = 'flat', top = 'felt', topColour = pick(felts, r3), glass = true
  if (kind === 2 || (kind === 0 && floors >= 5)) {
    floors ||= size > 900 ? 9 : 4 + floor(r1 * 6)
    walls = r2 < 0.55 ? 'flats' : 'homes'
    up = walls === 'flats' ? 3 : 3.1
    colour = walls === 'flats' ? pick([...plasters, 0xc7a892, 0xb99c88], r3) : pick(tuffs, r3)
  } else if (kind === 1 || (kind === 0 && size < 170 && size > 45)) {
    floors ||= r1 < 0.62 ? 1 : 2
    walls = r2 < 0.8 ? 'homes' : 'shed'
    up = 3.3
    colour = r3 < 0.62 ? pick(tuffs, r1 + r3) : pick(plasters, r1 + r3)
    roof = 'hip'
    top = r2 < 0.45 ? 'slate' : 'tin'
    topColour = top === 'slate' ? pick([0xb6b2a8, 0xa09c92], r1) : pick(tins, r1 * 3)
  } else if (kind === 4 || size <= 45) {
    floors = 1
    walls = r1 < 0.4 ? 'tin' : 'brick'
    up = 2.7
    colour = walls === 'tin' ? pick([0x7d8b84, 0x8a5a48, 0x6f7f8c, 0x9a958a], r2) : pick(greys, r2)
    glass = false
    topColour = pick(felts, r1)
  } else if (kind === 5) {
    floors ||= r1 < 0.6 ? 2 : 3
    walls = r2 < 0.55 ? 'glass' : 'homes'
    up = walls === 'glass' ? 4 : 3.4
    colour = walls === 'glass' ? pick([0xb4b8ba, 0xa9aeb2, 0xb4aea2], r3) : pick(tuffs, r3)
  } else if (kind === 6) {
    floors ||= 3
    walls = 'homes'
    up = 3.4
    colour = pick(tuffs, r3)
  } else if (kind === 7) {
    floors = 1
    walls = null
    up = 4.4
    colour = 0x9a9d9f
    top = 'tin'
    topColour = pick(tins, r2)
  } else {
    // Works, stores and sheds, the most of what stands along this line.
    const big = size > 700
    floors ||= big && r1 < 0.45 ? 2 : big && r1 < 0.6 ? 3 : 1
    walls = big || floors > 1 ? 'works' : r2 < 0.6 ? 'shed' : 'brick'
    up = walls === 'works' ? (floors === 1 ? 6 : 4.2) : 4
    colour = walls === 'brick' ? pick([...greys, 0xb08a74], r3) : r3 < 0.7 ? pick(tuffs, r3 * 1.4) : pick(plasters, r3 * 3)
    if (wide < 26 && long > wide * 1.2 && r2 < 0.75 && floors < 3) {
      roof = 'gable'
      top = r3 < 0.45 ? 'slate' : 'tin'
      topColour = top === 'slate' ? pick([0xb6b2a8, 0xa09c92, 0xc0bbb0], r1) : pick(tins, r1 * 5)
    }
  }
  if (k.colour) colour = k.colour
  if (k.walls) walls = k.walls
  if (k.up) up = k.up
  return { floors, walls, up, colour, roof, top, topColour, glass, high: floors * up + (roof === 'flat' ? 0.5 : 0), roll, depot: k.depot, stairs: k.stairs, kind }
}
const unit = Object.fromEntries(['works', 'flats', 'homes', 'shed', 'glass', 'tuff', 'brick', 'tin', 'plain', 'cast'].map((n) => [n, metres[layer(n)]]))
// This picture shows four flats, two above two.
unit.flats = [6.4, 3]
const plainOf = { works: 'tuff', homes: 'tuff', flats: 'plain', shed: 'brick', glass: 'plain', brick: 'brick', tin: 'tin' }

// One wall: whole bays with whole windows in them, or none where it is too short.
function side(w, a, b, y, look, seed, near) {
  const l = hypot(b[0] - a[0], b[1] - a[1]), { walls, floors, up, colour, roof } = look, [bw] = unit[walls], bays = round(l / bw), H = floors * up, low = near ? 0.6 : 0.72
  const at = (p, h) => [p[0], y + h, p[1]], blind = bays < 1 || (seed * 7 + bays) % 9 === 0
  if (blind || !look.glass) w.quad(plainOf[walls], at(a, -0.6), at(b, -0.6), at(b, H), at(a, H), { colour, low, seed })
  else w.quad(walls, at(a, 0), at(b, 0), at(b, H), at(a, H), { colour, low, seed, u1: bays * bw, v1: floors * unit[walls][1] })
  const nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l, out = (p, h, d) => [p[0] + nx * d, y + h, p[1] + nz * d]
  if (!near || l < 1.2) return
  // A foot of darker stone, and a ledge below the roof.
  if (!blind) w.quad('plain', out(a, -0.8, 0.04), out(b, -0.8, 0.04), out(b, 0.55, 0.04), out(a, 0.55, 0.04), { colour: toned(colour, 0.6), low: 0.5 })
  if (roof === 'flat') {
    w.quad('plain', out(a, H - 0.05, 0.16), out(b, H - 0.05, 0.16), out(b, H + 0.24, 0.16), out(a, H + 0.24, 0.16), { colour: toned(colour, 1.1) })
    w.quad('plain', out(a, H + 0.24, 0.16), out(b, H + 0.24, 0.16), out(b, H + 0.24, -0.25), out(a, H + 0.24, -0.25), { colour: toned(colour, 1.05), snow: 235 })
    w.quad('plain', out(a, H - 0.05, 0), out(b, H - 0.05, 0), out(b, H - 0.05, 0.16), out(a, H - 0.05, 0.16), { colour: toned(colour, 0.7), ao: 0.6 })
  }
  // Pipes for the rain.
  if (l > 7 && walls !== 'glass') for (const t of [0.3 / l, 1 - 0.3 / l]) { const p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; w.rod('plain', out(p, 0, 0.12), out(p, H, 0.12), 0.055, { sides: 4, colour: 0x8c8a84 }) }
}
const centre = (p) => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length]
const areaOf = (p) => abs(p.reduce((s, [x, z], i) => { const [a, b] = p[(i + 1) % p.length]; return s + x * b - a * z }, 0) / 2)
// The four corners when a house is nearly a box, the long side first.
function square(p) {
  if (p.length !== 4) return null
  const l = [0, 1].map((i) => hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]))
  return l[0] >= l[1] ? p : [p[1], p[2], p[3], p[0]]
}
function pitched(w, p, y, high, look, out = 0.45) {
  // Eaves stand over the walls on all sides. p: the long side comes first.
  const mid = (a, b, t = 0.5) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], unit = (a, b) => { const l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }
  const u = unit(p[0], p[1]), v = unit(p[1], p[2]), q = p.map(([x, z], i) => { const a = i === 1 || i === 2 ? out : -out, b = i > 1 ? out : -out; return [x + u[0] * a + v[0] * b, z + u[1] * a + v[1] * b] })
  const hip = look.roof === 'hip', wide = hypot(q[2][0] - q[1][0], q[2][1] - q[1][1]), long = hypot(q[1][0] - q[0][0], q[1][1] - q[0][1])
  const rise = max(0.9, min(3.4, wide * (hip ? 0.24 : 0.19))), e = mid(q[0], q[3]), f = mid(q[1], q[2]), inset = hip ? min(0.45, wide / 2 / long) : 0, a = mid(e, f, inset), b = mid(e, f, 1 - inset), Y = y + high, drop = -(rise * out * 2) / wide
  const o = { colour: look.topColour, snow: 235, ao: 1, low: 0.95 }, h = (c, k) => [c[0], Y + k, c[1]], under = { colour: 0x6a5e50, ao: 0.5 }
  w.quad(look.top, h(q[0], drop), h(q[1], drop), h(b, rise), h(a, rise), { ...o, u1: long }).quad(look.top, h(q[2], drop), h(q[3], drop), h(a, rise), h(b, rise), { ...o, u1: long })
  if (hip) w.tri(look.top, h(q[1], drop), h(q[2], drop), h(b, rise), o).tri(look.top, h(q[3], drop), h(q[0], drop), h(a, rise), o)
  else for (const [c, d] of [[p[1], p[2]], [p[3], p[0]]]) w.tri(plainOf[look.walls] ?? 'brick', h(c, 0), h(d, 0), h(mid(c, d), rise * (1 - (out * 2) / wide)), { colour: look.colour })
  // The dark lower side of the eaves.
  for (const [i, j] of hip ? [[0, 1], [1, 2], [2, 3], [3, 0]] : [[0, 1], [2, 3]]) w.quad('plain', h(p[i], drop - 0.02), h(p[j], drop - 0.02), h(q[j], drop - 0.03), h(q[i], drop - 0.03), under)
  return { rise, a, b }
}
export function house(w, { id, sort, levels, p, x, z }) {
  if (others.has(id)) return
  // Nothing of a house may stand on the line itself.
  const d = p.map(([a, b]) => away(a, b)), close = min(...d)
  if (close < 5.4) return
  const size = areaOf(p), box = square(p), l = box ? hypot(box[1][0] - box[0][0], box[1][1] - box[0][1]) : Math.sqrt(size), wide = box ? hypot(box[2][0] - box[1][0], box[2][1] - box[1][1]) : l
  const look = looks({ id, sort, levels, size, long: l, wide, key: id % 99991 }), y = land(x, z), seed = id % 199, near = close < 75, high = look.floors * look.up, { roll } = look
  if (!box && look.roof !== 'flat') (look.roof = 'flat'), (look.top = 'slate')
  const pts = box ?? p
  if (look.walls) for (let i = 0; i < pts.length; i++) side(w, pts[i], pts[(i + 1) % pts.length], y, look, seed + i, near)
  else for (const [a, b] of pts) w.rod('plain', [a, y, b], [a, y + high, b], 0.12, { sides: 5, colour: 0x7c8084 })
  if (look.roof !== 'flat') {
    const { rise, a, b } = pitched(w, box, y, high, look)
    if (look.kind === 1 || size < 170) { const t = 0.3 + roll() * 0.4, c = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; w.box('brick', c[0], y + high + rise - 0.5, c[1], 0.5, 1.2, 0.5, { colour: 0xa8745c, snow: 220 }) }
    return
  }
  const faces = ShapeUtils.triangulateShape(pts.map(([a, b]) => new Vector2(a, b)), [])
  w.flat(look.top, pts, faces, y + high + (look.walls ? 0.02 : 0), { colour: look.topColour, snow: 225, turn: seed })
  if (!near || size < 90) return
  // What stands on roofs: vents, tanks, a lantern of glass over a long hall.
  const [cx, cz] = centre(pts), Y = y + high, turn = box ? atan2(box[1][1] - box[0][1], box[1][0] - box[0][0]) : 0, c = cos(turn), s = sin(turn), on = (u, v) => [cx + u * c - v * s, cz + u * s + v * c]
  if (!box) return
  if (look.kind === 3 || look.kind === 0) {
    if (size > 1400) for (let k = -1; k <= 1; k++) { const [a, b] = on(0, (k * wide) / 3.4); w.box('shed', a, Y, b, l * 0.8, 1.9, min(7, wide / 7), { yaw: turn, top: 'felt', colour: 0xb4b0a6, lid: 0x9a968e, snow: 230 }) }
    else for (let k = 0; k < 3; k++) { const [a, b] = on((roll() - 0.5) * l * 0.7, (roll() - 0.5) * wide * 0.6); w.rod('plain', [a, Y, b], [a, Y + 1.5, b], 0.28, { sides: 8, colour: 0x8d9092, cap: true, snow: 220 }) }
    if (roll() < 0.4 && size > 500) { const [a, b] = on(l * 0.5 + 2.2, (roll() - 0.5) * wide * 0.5), h = high + 12 + roll() * 16; w.rod('brick', [a, y, b], [a, y + h, b], 0.95, { r1: 0.62, sides: 10, colour: 0xa86f58, cap: true }) }
  } else if (look.kind === 2) {
    const [a, b] = on((roll() - 0.5) * l * 0.5, 0)
    w.box('brick', a, Y, b, 5, 2.8, 4, { yaw: turn, top: 'felt', colour: 0xb4ab9c, snow: 230 })
    for (let k = 0; k < 4; k++) { const [e, f] = on((roll() - 0.5) * l * 0.8, (roll() - 0.5) * wide * 0.6); w.rod('plain', [e, Y, f], [e, Y + 1.3, f], 0.6, { sides: 8, colour: 0xc9ccce, cap: true, snow: 220 }) }
  } else { const [a, b] = on((roll() - 0.5) * l * 0.4, 0); w.box('plain', a, Y, b, 2.2, 1.3, 1.4, { yaw: turn, colour: 0xc4c6c6, snow: 230 }) }
  if (look.stairs) fire(w, box, y, look)
}
// Black stairs of iron outside, from floor to floor.
function fire(w, p, y, look) {
  const mid = centre(p)
  // On the western end wall.
  let best = 0, far = -Infinity
  for (let i = 0; i < 4; i++) { const m = centre([p[i], p[(i + 1) % 4]]), t = -(m[0] - mid[0]); if (t > far) [best, far] = [i, t] }
  const a = p[best], b = p[(best + 1) % 4], l = hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, nx = uz, nz = -ux, at = (u, h, d) => [a[0] + ux * u + nx * d, y + h, a[1] + uz * u + nz * d], c = 0x24262a
  for (let f = 1; f <= look.floors; f++) {
    const h = f * look.up - 0.9, u0 = l / 2 - 2.4, u1 = l / 2 + 2.4
    w.quad('mesh', at(u0, h, 0.02), at(u1, h, 0.02), at(u1, h, 1.1), at(u0, h, 1.1), { u1: 9, v1: 2, colour: 0x555a60 })
    for (const t of [0.5, 1]) w.rod('plain', at(u0, h + t, 1.1), at(u1, h + t, 1.1), 0.025, { sides: 4, colour: c })
    for (let u = u0; u <= u1 + 0.1; u += 1.2) w.rod('plain', at(u, h - 0.1, 1.1), at(u, h + 1, 1.1), 0.025, { sides: 4, colour: c })
    if (f > 1) for (const d of [0.35, 1.0]) w.rod('plain', at(u0 + 0.4, h - look.up, d), at(u1 - 0.6, h, d), 0.05, { sides: 4, colour: c })
    if (f > 1) for (let k = 1; k < 14; k++) { const t = k / 14; w.quad('plain', at(u0 + 0.4 + (u1 - u0 - 1) * t, h - look.up + look.up * t, 0.35), at(u0 + 0.65 + (u1 - u0 - 1) * t, h - look.up + look.up * t, 0.35), at(u0 + 0.65 + (u1 - u0 - 1) * t, h - look.up + look.up * t, 1), at(u0 + 0.4 + (u1 - u0 - 1) * t, h - look.up + look.up * t, 1), { colour: c }) }
  }
}

// A house further away: a box, still with its windows and its own roof.
export function distant(w, { x, z, w: a, d: b, yaw, levels, sort }) {
  const long = max(a, b), wide = min(a, b), size = a * b, key = abs(x * 31 + z * 17) | 0, look = looks({ sort, levels, size, long, wide, key }), c = cos(yaw), s = sin(yaw), y = land(x, z)
  let p = [[-a / 2, -b / 2], [a / 2, -b / 2], [a / 2, b / 2], [-a / 2, b / 2]].map(([u, v]) => [x + u * c - v * s, z + u * s + v * c])
  if (b > a) p = [p[1], p[2], p[3], p[0]]
  const high = look.floors * look.up
  if (look.walls) for (let i = 0; i < 4; i++) side(w, p[i], p[(i + 1) % 4], y, look, (key + i) % 199, false)
  if (look.roof !== 'flat') pitched(w, p, y, high, look, 0.3)
  else {
    w.quad(look.top, ...[3, 2, 1, 0].map((i) => [p[i][0], y + high, p[i][1]]), { colour: look.topColour, snow: 225 })
    if (look.kind === 2) w.box('plain', x, y + high, z, 4, 2.6, 4, { yaw, colour: toned(look.colour, 0.9), snow: 230 })
  }
}

