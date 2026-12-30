// The metro line itself in the open: ballast, sleepers, rails, the contact rail under its
// pale cover, cables on the walls, fences of concrete slabs, bridges, tunnel mouths,
// signals and all the boxes that stand beside a track.
import { dice } from './metroYardsPaint.js'
import { plant } from './metroYardsPlants.js'
import { mixed, stuff, toned } from './metroYardsKit.js'
import { alone, charbakh, david, frame, gortsaranain, land, paths, wallAt, zone, zoneEnds } from './metroYardsLand.js'

const { abs, ceil, cos, floor, hypot, max, min, PI, sin } = Math
const smooth = (a, b, x) => { const t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const rust = 0x584236, bright = 0xb0b2b4, stones = 0x928b80, sandy = 0xb9b19c, concrete = 0xaaa396, stoneGrey = 0x8a8e90
export const bedUnder = 0.23
// Where the island platforms stand, their halls draw everything themselves.
const island = (path, s) => path.id === 0 && ((s > david - 92 && s < david + 60) || (s > gortsaranain - 54 && s < gortsaranain + 96))
const islandHalf = (s) => (s < 7500 ? 5 : 4.7)
const inHall = (path, s) => path.id === 0 && s > gortsaranain - 53 && s < gortsaranain + 53
// The stop at the end of the branch.
export const buffer = charbakh + 62
const lastRail = (path) => (path.id === 1 ? buffer : path.to)
// Steps from a to b, never longer than "most", and always the same ones.
const steps = (a, b, most) => Array.from({ length: ceil((b - a) / most) + 1 }, (_, i, n = ceil((b - a) / most)) => a + ((b - a) * i) / n)
// Pieces of a stretch in which the surroundings stay the same.
function pieces(path, s0, s1) {
  const cuts = [s0, ...zoneEnds(path).filter((s) => s > s0 + 0.01 && s < s1 - 0.01), s1]
  return cuts.slice(1).map((b, i) => [cuts[i], b, zone(path, (cuts[i] + b) / 2)])
}
// The contact rail lies to the right of both tracks, and under the platform at a station.
function contact(path, s, dir) {
  if (path.id === 1) return s > charbakh - 60 ? -1 : 1
  for (const [stop, half] of [[david, 75], [gortsaranain, 62]]) if (abs(s - stop) < half) return -dir
  for (const [stop, half] of [[david, 88], [gortsaranain, 75]]) if (abs(s - stop) < half) return 0
  // Where the trains can change over to the other track there is a gap.
  if (s > 6905 && s < 6968) return 0
  return 1
}

export function corridor(w, path, s0, s1, { winter, phone }) {
  const roll = dice(floor(s0) * 7 + path.id), r = (a, b) => a + (b - a) * roll()
  const single = (s) => alone(path, s), tracks = single((s0 + s1) / 2) ? [0] : [-1, 1], at = (s, off) => { const f = frame(path, s, off); return f }
  const end = min(s1, lastRail(path))
  const bend = 5
  for (const [a, b, what] of pieces(path, s0, s1)) {
    if (what === 'bridge' || what === 'arch') deck(w, path, a, b, what, at)
    else bed(w, path, a, b, what, { at, tracks, winter })
    for (const side of [-1, 1]) wall(w, path, a, b, what, side, { at, roll, r, phone, tracks })
  }
  // ---------------------------------------------------------------- rails and sleepers
  if (end <= s0) return
  for (const dir of tracks) {
    const lane = (s) => { const f = at(s, 0); return at(s, dir * f.side) }
    const rows = steps(s0, end, bend).map(lane)
    for (const g of [-0.76, 0.76]) {
      w.pull('plain', [[g - 0.07, -0.18], [g - 0.036, -0.035], [g - 0.036, 0], [g + 0.036, 0], [g + 0.036, -0.035], [g + 0.07, -0.18]], rows, { colours: [rust, toned(rust, 0.8), bright, toned(rust, 0.8), rust], sorts: [0, 0, stuff.steel, 0, 0], ao: 0.85 })
    }
    for (let s = ceil(s0 / 0.56) * 0.56; s < end; s += 0.56) {
      const f = lane(s), grey = (floor(s / 90 + dir) % 5) === 0, c = grey ? toned(0xa49e92, 0.85 + roll() * 0.2) : toned(0x6a6158, 0.7 + roll() * 0.5), l = 1.32 + (grey ? 0 : roll() * 0.08), wide = 0.125, k = roll() * 0.02
      const p = (u, v, y) => [f.x + f.cos * u + f.sin * v, f.y + y - k, f.z + f.sin * u - f.cos * v]
      w.quad('wood', p(-l, -wide, -0.17), p(l, -wide, -0.17), p(l, wide, -0.17), p(-l, wide, -0.17), { colour: c, ao: 0.9 })
      if (!phone) for (const v of [-1, 1]) w.quad('wood', p(-l * v, -wide * v, -0.25), p(l * v, -wide * v, -0.25), p(l * v, -wide * v, -0.17), p(-l * v, -wide * v, -0.17), { colour: toned(c, 0.7), ao: 0.6 })
    }
    // ---------------------------------------------------------------- contact rail
    const each = 5
    for (let s = ceil(s0 / each) * each; s < s1; s += each) {
      const side = contact(path, s + each / 2, dir)
      if (!side || s + each > end) continue
      const off = 1.44 * side, f0 = lane(s + 0.05), f1 = lane(s + each - 0.12), dirt = r(0.88, 1.06)
      const cover = [[off - 0.14, -0.02], [off - 0.115, 0.16], [off, 0.23], [off + 0.115, 0.16], [off + 0.14, -0.02]]
      w.pull('plain', cover, [f0, f1], { colour: toned(0x969082, dirt), ao: 0.96, along: s })
      w.pull('plain', [[off - 0.05, 0.03], [off - 0.05, 0.13], [off + 0.05, 0.13], [off + 0.05, 0.03]], [f0, f1], { colour: 0x4a3c34, ao: 0.6 })
      // The black iron hook that holds it.
      const h = lane(s), q = (u, y, v = 0) => [h.x + h.cos * u + h.sin * v, h.y + y, h.z + h.sin * u - h.cos * v]
      w.rod('plain', q(off * 1.02, 0.27), q(off + 0.2 * side, 0.1), 0.03, { colour: 0x2b2725, sides: 4 }).rod('plain', q(off + 0.2 * side, 0.12), q(off + 0.16 * side, -0.24), 0.034, { colour: 0x2b2725, sides: 4 })
      w.rod('plain', q(off - 0.15, 0.17, 0), q(off + 0.02, 0.265, 0), 0.026, { colour: 0x2b2725, sides: 4 })
    }
  }
  furniture(w, path, s0, s1, { at, tracks, roll, r, winter, phone })
  if (path.id === 0 && s0 < change[1] && s1 > change[0]) crossover(w, max(s0, change[0]), min(s1, change[1]), at, roll)
}
// South of David the trains can change from the left track to the right one. The place is
// that of the map.
const change = [6907, 6964]
function crossover(w, a, b, at, roll) {
  const [c0, c1] = change, off = (s) => { const t = (s - c0) / (c1 - c0); return -1 + 2 * t * t * (3 - 2 * t) }
  const lane = (s) => {
    const f = at(s, 0), u = off(s) * f.side, turn = (off(s + 0.5) - off(s - 0.5)) * f.side, l = hypot(1, turn), m = [f.sin + f.cos * turn, f.sin * turn - f.cos].map((v) => v / l)
    // m is the way along the bent track; across it lies (-m.z, m.x).
    return { s, x: f.x + f.cos * u, y: f.y, z: f.z + f.sin * u, cos: -m[1], sin: m[0], u: abs(u), side: f.side }
  }
  const rows = steps(a, b, 3).map(lane)
  w.sheet('ballast', rows.map((f) => [[-1.7, -0.4], [-1.3, -0.24], [1.3, -0.24], [1.7, -0.4]].map(([u, y]) => [f.x + f.cos * u, f.y + y, f.z + f.sin * u])), { colours: [stones, stones, stones, stones], ao: [0.8, 0.92, 0.92, 0.8], snow: 40 })
  for (const g of [-0.76, 0.76]) w.pull('plain', [[g - 0.07, -0.18], [g - 0.036, -0.035], [g - 0.036, 0], [g + 0.036, 0], [g + 0.036, -0.035], [g + 0.07, -0.18]], rows, { colours: [rust, toned(rust, 0.8), bright, toned(rust, 0.8), rust], sorts: [0, 0, stuff.steel, 0, 0], ao: 0.85 })
  for (let s = ceil(a / 0.6) * 0.6; s < b; s += 0.6) {
    const f = lane(s)
    if (f.side - f.u < 0.7) continue
    const l = min(1.34, 0.4 + f.side - f.u), c = toned(0x6a6158, 0.7 + roll() * 0.5), p = (u, v) => [f.x + f.cos * u + f.sin * v, f.y - 0.185, f.z + f.sin * u - f.cos * v]
    w.quad('wood', p(-l, -0.125), p(l, -0.125), p(l, 0.125), p(-l, 0.125), { colour: c, ao: 0.9 })
  }
  // The box with the motor that moves the points, at both ends.
  for (const [s, side] of [[c0 + 3, -1], [c1 - 3, 1]]) if (s >= a && s < b) { const f = at(s, 0), u = side * (f.side + 1.9); w.box('plain', f.x + f.cos * u, f.y - 0.36, f.z + f.sin * u, 0.55, 0.34, 0.9, { yaw: f.yaw, colour: 0x6d6f6a, snow: 235 }) }
}

// ------------------------------------------------------------------ the ground of the line
function bed(w, path, a, b, what, { at, tracks, winter }) {
  const cuts = [a, ...[david - 92, david + 60, gortsaranain - 54, gortsaranain + 96].filter((s) => s > a + 0.1 && s < b - 0.1), b]
  for (let i = 0; i + 1 < cuts.length; i++) {
    const rows = steps(cuts[i], cuts[i + 1], 8).map((s) => at(s, 0)), hole = island(path, (cuts[i] + cuts[i + 1]) / 2)
    const point = (f, off, y) => [f.x + f.cos * off, f.y + y, f.z + f.sin * off]
    const lone = tracks.length === 1
    for (const dir of tracks) {
      const inner = (f) => (hole ? max(-1.75, islandHalf(f.s) - f.side) : -1.85)
      const side = dir || 1, flat = 'cut box'.includes(what)
      w.sheet('ballast', rows.map((f) => {
        const q = side * (lone ? 0 : f.side), n = inner(f)
        return [[n, hole ? -0.24 : -0.44], [max(n + 0.02, -1.4), -bedUnder], [0, -bedUnder - 0.01], [1.4, -bedUnder], [1.85, flat ? -0.3 : -0.44]].map(([u, y]) => point(f, q + side * u, y))
      }), { colours: [stones, stones, toned(stones, 0.84), stones, stones], ao: [0.8, 0.95, 0.9, 0.95, 0.85], snow: 40 })
      // From the ballast to the wall.
      const far = (f) => wallAt(path, f.s, side) - (what === 'slope' && side > 0 ? 0 : -0.02)
      if (what === 'slope' && side > 0) slope(w, path, rows, side, lone, point)
      else w.sheet(flat ? 'ballast' : 'earth', rows.map((f) => {
        const q = side * (lone ? 0 : f.side), d = max(1.9, far(f))
        return [[1.85, flat ? -0.3 : -0.44], [(1.85 + d) / 2, -0.42], [d, -0.38]].map(([u, y]) => point(f, q + side * u, y))
      }), { colours: flat ? [stones, toned(stones, 0.9), toned(stones, 0.7)] : (i) => mixed(sandy, 0x9a9c84, winter ? 0.1 : 0.2 + 0.3 * sin(i * 1.7) ** 2), ao: [0.85, 0.85, 0.55], snow: flat ? 20 : 150 })
      // A lone track has its other side here too.
      if (lone) w.sheet('earth', rows.map((f) => { const d = max(1.9, wallAt(path, f.s, -1)); return [[1.85, -0.44], [(1.85 + d) / 2, -0.42], [d, -0.38]].map(([u, y]) => point(f, -u, y)) }), { colours: () => sandy, ao: [0.85, 0.85, 0.55], snow: 150 })
    }
    if (!hole && !lone) w.sheet('earth', rows.map((f) => { const d = max(0.02, f.side - 1.85); return [[-d, -0.44], [0, -0.42], [d, -0.44]].map(([u, y]) => point(f, u, y)) }), { colours: (i) => mixed(0xaca496, 0x9a9c84, winter ? 0.15 : 0.2 + 0.4 * sin(i * 2.3) ** 2), ao: [0.85, 0.9, 0.85], snow: 90 })
  }
}
// Grass that goes up to the height of the street.
function slope(w, path, rows, side, lone, point) {
  w.sheet('earth', rows.map((f) => {
    const q = side * (lone ? 0 : f.side), up = max(0.1, -f.y), top = [3 + up * 1.7, up]
    return [[1.85, -0.44], [3, -0.36], [3 + up * 0.85, up * 0.48], top, [top[0] + 1.2, up - 0.02]].map(([u, y]) => point(f, q + side * u, y))
  }), { colours: [sandy, sandy, toned(sandy, 0.95), 0xa8a688, sandy], ao: [0.85, 0.85, 0.92, 1, 1], snow: 150 })
}

// ------------------------------------------------------------------ walls and fences
function wall(w, path, a, b, what, side, { at, roll, r, phone, tracks }) {
  const lone = tracks.length === 1, off = (f, d) => side * ((lone ? 0 : f.side) + d)
  const place = (s, d, y = 0) => { const f = at(s, 0), q = off(f, d); return { ...f, x: f.x + f.cos * q, z: f.z + f.sin * q, y: f.y + y } }
  const ground = (p) => land(p.x, p.z)
  if (what === 'bridge' || what === 'arch' || (what === 'slope' && side > 0) || (what === 'box')) return what === 'box' ? boxed(w, path, a, b, side, { place }) : undefined
  // Cast walls: they hold back the street, or hold up the line.
  if (what === 'cut' || what === 'ramp' || what === 'stone' || (what === 'slope' && side < 0)) {
    const stone = what === 'stone', list = steps(a, b, 4), name = stone ? 'brick' : 'cast', colour = stone ? stoneGrey : concrete, thick = 0.34
    const height = (p) => (stone ? 0.85 : what === 'ramp' ? 1.02 : max(1.1, -p.y + ground(p) + (what === 'slope' ? 0.5 : 1.9)))
    for (let i = 0; i + 1 < list.length; i++) {
      if (inHall(path, (list[i] + list[i + 1]) / 2)) continue
      const p = place(list[i], wallAt(path, list[i], side)), q = place(list[i + 1], wallAt(path, list[i + 1], side)), p1 = place(list[i], wallAt(path, list[i], side) + thick), q1 = place(list[i + 1], wallAt(path, list[i + 1], side) + thick)
      const hp = height(p), hq = height(q), c = toned(colour, r(0.92, 1.06)), top = stone ? 0.1 : 0.06

      // Pictures begin and end at the joints, and what has run down begins at the top.
      const flip = roll() < 0.5, u0 = list[i], u1 = list[i + 1], long = u1 - u0, low = 0.62
      const o = { colour: c, u0: flip ? long : 0, u1: flip ? 0 : long, seed: floor(roll() * 200) }, high = max(hp, hq) + 0.4
      if (high <= 4) w.quad(name, [p.x, p.y - 0.4, p.z], [q.x, q.y - 0.4, q.z], [q.x, q.y + hq, q.z], [p.x, p.y + hp, p.z], { ...o, low, v0: 4 - high, v1: 4 })
      else {
        // Below four metres the picture goes on as in a mirror, so that no edge is seen.
        const m = 1 - 3.98 / high, [mp, mq] = [p.y - 0.4 + (hp + 0.4) * m, q.y - 0.4 + (hq + 0.4) * m], half = low + (1 - low) * m
        w.quad(name, [p.x, mp, p.z], [q.x, mq, q.z], [q.x, q.y + hq, q.z], [p.x, p.y + hp, p.z], { ...o, low: half, v0: 0.02, v1: 4 })
        w.quad(name, [p.x, p.y - 0.4, p.z], [q.x, q.y - 0.4, q.z], [q.x, mq, q.z], [p.x, mp, p.z], { ...o, low, ao: half, v0: high - 3.98, v1: 0.02 })
      }
      const gp = ground(p1), gq = ground(q1)
      w.quad(name, [q1.x, min(gq, q.y) - 0.2, q1.z], [p1.x, min(gp, p.y) - 0.2, p1.z], [p1.x, p.y + hp, p1.z], [q1.x, q.y + hq, q1.z], { colour: c, low: 0.8, u0: -u1, u1: -u0 })
      w.quad(name, [p.x, p.y + hp, p.z], [q.x, q.y + hq, q.z], [q1.x, q.y + hq, q1.z], [p1.x, p.y + hp, p1.z], { colour: toned(c, 1.08), snow: 235 })
      // A cap that stands out a little.
      if (what !== 'ramp') for (const d of [-0.05, 0.05]) {
        const cp = place(list[i], wallAt(path, list[i], side) + (d < 0 ? d : thick + d)), cq = place(list[i + 1], wallAt(path, list[i + 1], side) + (d < 0 ? d : thick + d))
        w.quad('plain', [cp.x, p.y + hp - 0.16, cp.z], [cq.x, q.y + hq - 0.16, cq.z], [cq.x, q.y + hq + top, cq.z], [cp.x, p.y + hp + top, cp.z], { colour: toned(colour, 1.1) })
        if (d < 0) { const dp = place(list[i], wallAt(path, list[i], side) + thick + 0.05), dq = place(list[i + 1], wallAt(path, list[i + 1], side) + thick + 0.05); w.quad('plain', [cp.x, p.y + hp + top, cp.z], [cq.x, q.y + hq + top, cq.z], [dq.x, q.y + hq + top, dq.z], [dp.x, p.y + hp + top, dp.z], { colour: toned(colour, 1.12), snow: 235 }) }
      }
      // Pillars in the high walls.
      if (!stone && hp > 1.6 && i % 2 === 0) { const f = place(list[i], wallAt(path, list[i], side) - 0.09); w.box('cast', f.x, f.y - 0.4, f.z, 0.5, hp + 0.32, 0.22, { yaw: f.yaw + PI / 2, colour: toned(c, 0.97), low, ao: 0.95 }) }
      if (what === 'ramp') { const f = place(list[i], wallAt(path, list[i], side) + thick / 2), g = place(list[i + 1], wallAt(path, list[i + 1], side) + thick / 2); railing(w, f, g, hp - 0.02, hq - 0.02, 0.75, 0x8d9092) }
    }
  } else if (what === 'charbakh' && side < 0) {
    // The rough wall opposite the platform, with wire on top of it.
    const list = steps(a, min(b, charbakh + 74), 3)
    for (let i = 0; i + 1 < list.length; i++) {
      const p = place(list[i], 5.6), q = place(list[i + 1], 5.6), mid = charbakh - (list[i] + list[i + 1]) / 2, c = toned(0x9a8b70, r(0.92, 1.08)), u0 = list[i], u1 = list[i + 1]
      const top = 1.12 + 1.5
      for (const d of [0, 0.3]) { const e = place(list[i], 5.6 + d), g = place(list[i + 1], 5.6 + d); w.quad('cast', [e.x, e.y - 1.2, e.z], [g.x, g.y - 1.2, g.z], [g.x, g.y + top, g.z], [e.x, e.y + top, e.z], { colour: c, low: 0.6, u0, u1 }) }
      const e = place(list[i], 5.9), g = place(list[i + 1], 5.9)
      w.quad('plain', [p.x, p.y + top, p.z], [q.x, q.y + top, q.z], [g.x, g.y + top, g.z], [e.x, e.y + top, e.z], { colour: toned(c, 1.1), snow: 235 })
      if (mid > -2 || mid < -10) wire(w, place(list[i], 5.75, top), place(list[i + 1], 5.75, top), 0.7)
    }
  } else if (what === 'charbakh') {
    // Its corner behind the end of the track. The platform side belongs to the station.
    if (b > charbakh + 40) {
      const f = at(charbakh, 0), p = (u, v) => [f.x + f.cos * u - f.sin * v, f.z + f.sin * u + f.cos * v], line = [[-5.9, -74], [2, -78], [8, -74], [9, -62]]
      for (let i = 0; i + 1 < line.length; i++) { const [m, n] = [p(...line[i]), p(...line[i + 1])]; w.quad('cast', [m[0], f.y - 1.2, m[1]], [n[0], f.y - 1.2, n[1]], [n[0], f.y + 2.7, n[1]], [m[0], f.y + 2.7, m[1]], { colour: 0x9a8b70, low: 0.6 }); wire(w, { x: m[0], y: f.y + 2.7, z: m[1] }, { x: n[0], y: f.y + 2.7, z: n[1] }, 0.7) }
    }
  } else if (what === 'david' && side > 0) {
    // Low panels, once lime green, and behind them posts, cables and bushes.
    if (b < david - 100 || a > david + 116) return fence()
    for (let s = a; s < b - 0.1; s += 2) {
      const e = min(b, s + 1.94), p = place(s, 2.42), q = place(e, 2.42), c = roll() < 0.62 ? 0x7d8c55 : roll() < 0.5 ? 0x8f9780 : 0xa3a296
      w.quad('plain', [p.x, p.y - 0.4, p.z], [q.x, q.y - 0.4, q.z], [q.x, q.y + 1.5, q.z], [p.x, p.y + 1.5, p.z], { colour: toned(c, r(0.82, 1)), low: 0.6 })
      const f = place(s, 2.5)
      w.box('plain', f.x, f.y - 0.4, f.z, 0.07, 2.02, 0.07, { yaw: f.yaw, colour: 0x5a5a50 })
      const g = place(s, 4.6), h = place(min(b, s + 2), 4.6)
      if (s % 4 < 2) w.box('wood', g.x, g.y - 1.2, g.z, 0.16, 3.3, 0.16, { yaw: g.yaw, colour: 0x4a423a, snow: 220 })
      for (const y of [0.7, 1.35, 1.95]) w.rod('wood', [g.x, g.y + y, g.z], [h.x, h.y + y, h.z], 0.05, { sides: 4, colour: 0x3f3a34 })
    }
    cables(w, path, a, b, side, 4.5, { place, phone, up: 0.5 })
  } else fence()

  // The slabs with their ribs: each a step higher or lower than the last, some leaning.
  function fence() {
    const long = 2.5, cable = what !== 'david' && (path.id === 1 ? side < 0 : side < 0 ? a > 6780 : a < 6200)
    const first = ceil(a / long - 0.02) * long
    if (what === 'bank' || what === 'slab' || what === 'slope' || what === 'david') for (let s = first; s < b - 0.05; s += long) {
      const e = min(s + long - 0.03, b), p = place(s, wallAt(path, s, side)), q = place(e, wallAt(path, e, side)), step = r(-0.1, 0.12), tip = r(-0.07, 0.07), h = 1.72 + step
      const kind = roll(), old = kind < 0.05 && what !== 'david', sheet = what === 'david' && s < david - 10 && s > david - 70
      const c = sheet ? 0x7a2a32 : what === 'david' ? toned(mixed(0xb9b49a, 0x9fae88, r(0.2, 1)), r(0.9, 1.05)) : toned(mixed(0x9e9b95, 0x8a8780, roll()), r(0.86, 1.1)), back = side * 0.12, dx = p.cos * back, dz = p.sin * back, lx = p.cos * tip, lz = p.sin * tip
      const u0 = 0, flip = roll() < 0.5, name = sheet ? 'tin' : old ? 'wood' : roll() < 0.13 ? 'slabOld' : 'slab', y0 = -0.42
      const front = [[p.x, p.y + y0, p.z], [q.x, q.y + y0, q.z], [q.x + lx, q.y + h, q.z + lz], [p.x + lx, p.y + h, p.z + lz]], push = ([x, y, z]) => [x + dx, y, z + dz]
      const o = { colour: old ? toned(0x9a968c, r(0.85, 1.1)) : c, low: 0.62, u0: flip ? 2.5 : u0, u1: flip ? 0 : 2.5, v1: 2, seed: floor(roll() * 200) }
      w.quad(name, ...front, o)
      w.quad(name, push(front[1]), push(front[0]), push(front[3]), push(front[2]), { ...o, low: 0.8 })
      w.quad('plain', front[3], front[2], push(front[2]), push(front[3]), { colour: toned(c, 1.1), snow: 235 })
      w.quad('plain', front[1], push(front[1]), push(front[2]), front[2], { colour: toned(c, 0.7), ao: 0.7 })
      w.quad('plain', push(front[0]), front[0], front[3], push(front[3]), { colour: toned(c, 0.7), ao: 0.7 })
      // Posts of concrete between them.
      if (!sheet && kind > 0.4) { const g = place(s, wallAt(path, s, side) + 0.06); w.box('plain', g.x, g.y - 0.42, g.z, 0.24, 2.0 + step, 0.16, { yaw: g.yaw, colour: toned(c, 0.92), low: 0.7, snow: 235 }) }
    }
    if (cable) cables(w, path, a, b, side, 0, { place, phone })
  }
}
function wire(w, p, q, h) {
  const l = hypot(q.x - p.x, q.z - p.z)
  w.quad('mesh', [p.x, p.y, p.z], [q.x, q.y, q.z], [q.x, q.y + h, q.z], [p.x, p.y + h, p.z], { u0: 0, u1: l / 0.7, v1: h / 0.7 })
  w.rod('plain', [p.x, p.y, p.z], [p.x, p.y + h + 0.05, p.z], 0.022, { sides: 4, colour: 0x6b6d6a })
}
function railing(w, p, q, hp, hq, high, colour) {
  for (const y of [high, high * 0.52]) w.rod('plain', [p.x, p.y + hp + y, p.z], [q.x, q.y + hq + y, q.z], 0.028, { sides: 4, colour, snow: 160 })
  const n = max(1, Math.round(hypot(q.x - p.x, q.z - p.z) / 2))
  for (let i = 0; i < n; i++) { const t = i / n, x = p.x + (q.x - p.x) * t, z = p.z + (q.z - p.z) * t, y = p.y + hp + (q.y + hq - p.y - hp) * t; w.rod('plain', [x, y - 0.05, z], [x, y + high, z], 0.026, { sides: 4, colour }) }
}
// Bundles of black cables on iron arms, hanging through between them.
function cables(w, path, a, b, side, out, { place, phone, up = 0 }) {
  const n = phone ? 3 : 6, each = 2.5
  for (let k = 0; k < n; k++) {
    const y = up + 0.12 + k * 0.15 + (k % 2) * 0.04, d = 0.09 + (k % 3) * 0.05, rows = []
    for (let s = floor(a / each) * each; s <= b + 0.01; s += each / 2) {
      const sag = Math.round(s / (each / 2)) % 2 ? 0.05 + (((s * 7 + k * 13) % 5) / 5) * 0.12 : 0, t = max(a, min(b, s))
      rows.push(place(t, (out || wallAt(path, t, side)) - d, y - sag))
    }
    // Nobody sees them from below.
    w.pull('plain', phone ? [[0, -0.024], [0, 0.024]] : [[-0.024, -0.016], [0, 0.026], [0.024, -0.016]], rows, { colour: [0x24211f, 0x2c2828, 0x3a3634, 0x1d1b1b][(k + floor(a)) % 4], ao: 0.9 })
  }
  for (let s = ceil(a / each) * each; s < b; s += each) {
    const f = place(s, (out || wallAt(path, s, side)) - 0.13, up)
    w.box('plain', f.x, f.y + 0.02, f.z, 0.05, 1.0, 0.05, { yaw: f.yaw, colour: 0x4a3a30 })
  }
}

// ------------------------------------------------------------------ the short tunnel
function boxed(w, path, a, b, side, { place }) {
  const high = 4.3, list = steps(a, b, 4)
  for (let i = 0; i + 1 < list.length; i++) {
    const p = place(list[i], 2.32), q = place(list[i + 1], 2.32), u0 = list[i], u1 = list[i + 1], c = [concrete, 0x9c9484][i % 2]
    // Light comes in at both ends and goes quickly.
    const day = (s) => 0.1 + 0.75 * Math.exp(-min(s - 6319, 6396 - s) / 7)
    w.quad('cast', [p.x, p.y - 0.4, p.z], [q.x, q.y - 0.4, q.z], [q.x, q.y + high, q.z], [p.x, p.y + high, p.z], { colour: toned(c, 0.8), ao: day((u0 + u1) / 2), low: day((u0 + u1) / 2) * 0.7, u0, u1 })
    const f = frame(path, list[i]), g = frame(path, list[i + 1])
    w.quad('cast', [f.x, f.y + high, f.z], [g.x, g.y + high, g.z], [q.x, q.y + high, q.z], [p.x, p.y + high, p.z], { colour: toned(c, 0.8), ao: day((u0 + u1) / 2) * 0.8, u0, u1 })
    if (i % 3 === 1) { const l = place(list[i], 2.2); w.box('plain', l.x, l.y + 2.7, l.z, 0.08, 0.14, 0.5, { yaw: l.yaw, colour: 0xfff0d0, sort: stuff.signal }) }
  }
  cables(w, path, a, b, side, 0, { place, phone: true, up: 0.8 })
  // The beams over both mouths, with a railing where people cross above.
  if (side > 0) for (const s of [a, b]) if (abs(s - 6319) < 1 || abs(s - 6396) < 1) {
    const f = frame(path, s), wide = (f.side + 2.7) * 2, dir = s < 6350 ? -1 : 1
    w.box('cast', f.x + f.sin * 0.25 * -dir, f.y + high, f.z + f.cos * 0.25 * dir, wide, 1.25, 0.5, { yaw: f.yaw, colour: toned(concrete, 1.04), under: true, snow: 235 })
    const p = place(s, 2.6)
    const far = { ...p, x: 2 * f.x - p.x, z: 2 * f.z - p.z }
    railing(w, { ...p, y: f.y + high + 1.25 }, { ...far, y: f.y + high + 1.25 }, 0, 0, 1, 0x8d9092)
  }
}

// ------------------------------------------------------------------ bridges
function deck(w, path, a, b, what, at) {
  const rows = steps(a, b, 4).map((s) => at(s, 0)), P = (f, u, y) => [f.x + f.cos * u, f.y + y, f.z + f.sin * u], wide = (f) => f.side + 2.32
  for (const dir of [-1, 1]) {
    w.sheet('ballast', rows.map((f) => [[-1.85, -0.3], [-1.35, -bedUnder], [1.35, -bedUnder], [1.85, -0.3], [2.3, -0.3]].map(([u, y]) => P(f, dir * (f.side + u), y))), { colours: [stones, stones, stones, stones, stones], ao: [0.8, 0.95, 0.95, 0.85, 0.7], snow: 40 })
    if (what === 'bridge') {
      // Steel beams outside, a footway on brackets, a grey railing.
      for (const [d, t, h, c] of [[2.32, 0.12, 0.95, 0x7c8084], [2.2, 0.36, 0.28, 0x7c8084]]) for (let i = 0; i + 1 < rows.length; i++) {
        const p = rows[i], q = rows[i + 1], m = (f, e, y) => P(f, dir * (f.side + e), y - 0.85)
        w.quad('plain', m(p, d, 0), m(q, d, 0), m(q, d, h), m(p, d, h), { colour: c, low: 0.8 }).quad('plain', m(q, d + t, 0), m(p, d + t, 0), m(p, d + t, h), m(q, d + t, h), { colour: c, low: 0.85 }).quad('plain', m(p, d, h), m(q, d, h), m(q, d + t, h), m(p, d + t, h), { colour: toned(c, 1.15), snow: 235 })
      }
      for (let i = 0; i + 1 < rows.length; i++) {
        const p = P(rows[i], dir * (wide(rows[i]) + 0.75), 0), q = P(rows[i + 1], dir * (wide(rows[i + 1]) + 0.75), 0), o = ([x, y, z]) => ({ x, y, z })
        w.quad('tin', P(rows[i], dir * wide(rows[i]), 0.02), P(rows[i + 1], dir * wide(rows[i + 1]), 0.02), [q[0], q[1] + 0.02, q[2]], [p[0], p[1] + 0.02, p[2]], { colour: 0x8b8d8c, snow: 200 })
        railing(w, o(p), o(q), 0, 0, 1.05, 0x9a9da0)
      }
    }
  }
  w.sheet('ballast', rows.map((f) => [-1, 0, 1].map((k) => P(f, k * max(0.05, f.side - 1.85), -0.3))), { colours: [stones, stones, stones], ao: [0.8, 0.8, 0.8], snow: 40 })
  // A path of concrete slabs in the middle, and what grows beside it.
  if (rows[0].side > 3.4) {
    w.sheet('cast', rows.map((f) => [-0.62, 0.62].map((u) => P(f, u, -0.22))), { colours: () => toned(concrete, 1.08), ao: [0.9, 0.9], snow: 200 })
    const roll = dice(floor(a)), n = (b - a) * 0.7
    for (let i = 0; i < n; i++) { const f = at(a + (b - a) * roll(), 0), u = (0.8 + roll() * (f.side - 2.9)) * (roll() < 0.5 ? -1 : 1), p = P(f, u, -0.32); for (const k of [0, 1.6]) w.card('grass', p[0], p[1], p[2], 0.5 + roll() * 0.8, 0.25 + roll() * 0.5, k + i, { colour: roll() < 0.5 ? 0xa3ab86 : 0xb6b592, low: 0.7 }) }
  }
  // Its lower side, and the blocks it lies on.
  for (let i = 0; i + 1 < rows.length; i++) { const p = rows[i], q = rows[i + 1], y = -0.85; w.quad('cast', P(p, -wide(p) - 0.1, y), P(q, -wide(q) - 0.1, y), P(q, wide(q) + 0.1, y), P(p, wide(p) + 0.1, y), { colour: 0x8a8478, ao: 0.45 }) }
  if (what === 'bridge') for (const f of [rows[0], rows.at(-1)]) w.box('cast', f.x, -0.3, f.z, (wide(f) + 0.3) * 2, f.y - 0.5, 0.9, { yaw: f.yaw, colour: concrete, low: 0.7 })
  else {
    // Tamantsiner Street passes below a flat arch of grey stone.
    const n = 14, s0 = a + 5, s1 = b - 5, rise = 3.6, spring = 1.9, curve = (t) => spring + (rise * (1 - (2 * t - 1) ** 2))
    for (const dir of [-1, 1]) {
      const edge = (s) => { const f = at(s, 0); return { ...f, p: P(f, dir * (f.side + 2.66), 0) } }
      const post = (s, e, y0, t0) => { const p = edge(s).p, q = edge(e).p, top = edge(s).y + 0.85; w.quad('brick', [p[0], y0, p[2]], [q[0], t0, q[2]], [q[0], top, q[2]], [p[0], top, p[2]], { colour: stoneGrey, u0: s, u1: e, low: 0.85 }) }
      post(a, s0, -0.2, -0.2)
      for (let i = 0; i < n; i++) post(s0 + ((s1 - s0) * i) / n, s0 + ((s1 - s0) * (i + 1)) / n, i ? curve(i / n) : spring, i + 1 < n ? curve((i + 1) / n) : spring)
      post(s1, b, -0.2, -0.2)
      for (const s of [s0, s1]) { const p = edge(s).p; w.box('brick', p[0], -0.2, p[2], 0.7, spring + 0.5, 0.5, { yaw: edge(s).yaw, colour: toned(stoneGrey, 1.1) }) }
      const list = steps(a, b, 4)
      for (let i = 0; i + 1 < list.length; i++) {
        const [p, q] = [edge(list[i]), edge(list[i + 1])], o = ({ p: [x, y, z] }) => ({ x, y: y + 0.85, z })
        railing(w, o(p), o(q), 0, 0, 0.95, 0x26282a)
      }
    }
    for (let i = 0; i < n; i++) {
      const [t, u] = [i / n, (i + 1) / n], f = at(s0 + (s1 - s0) * t, 0), g = at(s0 + (s1 - s0) * u, 0), e = f.side + 2.66, h = (q, k, y) => [q.x + q.cos * k, y, q.z + q.sin * k]
      w.quad('brick', h(f, -e, curve(t)), h(g, -e, curve(u)), h(g, e, curve(u)), h(f, e, curve(t)), { colour: toned(stoneGrey, 0.8), ao: 0.5, v1: e * 2 })
    }
  }
}

// A wall with two round openings, where the tunnels begin.
export function mouth(w, path, s, dir) {
  const f = frame(path, s), R = 2.55, axis = 1.65, lone = f.side < 1, top = max(5.2, -f.y + 1.1), c = toned(concrete, 0.98), P = (u, y) => [f.x + f.cos * u, f.y + y, f.z + f.sin * u]
  const holes = lone ? [0] : [-f.side, f.side], n = 32, half = lone ? 3.1 : f.side
  for (const u of holes) {
    for (let i = 0; i < n; i++) {
      const [a, b] = [i, i + 1].map((k) => (k / n) * 2 * PI), ring = (t, r) => P(u + cos(t) * r, axis + sin(t) * r)
      // From the round edge out to a square round it.
      const out = (t) => { const x = cos(t), y = sin(t), k = 1 / max(abs(x), abs(y)); return P(u + x * k * half, axis + y * k * 2.9) }
      w.quad('plain', ring(a, R), ring(b, R), out(b), out(a), { colour: toned(c, 0.76), u0: u + a * 3, v0: 0, u1: u + b * 3, v1: 1.4 })
      // A rim of cast concrete.
      const p = ring(a, R + 0.3), q = ring(b, R + 0.3), d = 0.16 * dir, fwd = (e) => [e[0] + f.sin * d, e[1], e[2] - f.cos * d]
      w.quad('plain', fwd(ring(a, R - 0.02)), fwd(ring(b, R - 0.02)), fwd(q), fwd(p), { colour: toned(c, 1.1) }).quad('plain', p, q, fwd(q), fwd(p), { colour: toned(c, 0.8), ao: 0.8 }).quad('plain', ring(a, R - 0.02), ring(b, R - 0.02), fwd(ring(b, R - 0.02)), fwd(ring(a, R - 0.02)), { colour: toned(c, 0.6), ao: 0.6 })
    }
  }
  const wide = f.side + 3.4
  w.quad('cast', P(-wide, axis + 2.9), P(wide, axis + 2.9), P(wide, top), P(-wide, top), { colour: c, u0: 0 })
  for (const k of [-1, 1]) { const e = lone ? 3.1 : f.side * 2; if (e < wide + 0.6) w.quad('cast', P(k * e, -0.5), P(k * (wide + 0.4), -0.5), P(k * (wide + 0.4), axis + 2.9), P(k * e, axis + 2.9), { colour: c }) }
  const g = { x: f.x - f.sin * 0.2 * dir, z: f.z + f.cos * 0.2 * dir }
  w.box('plain', g.x, f.y + top - 0.02, g.z, wide * 2 + 0.6, 0.22, 0.75, { yaw: f.yaw, colour: toned(c, 1.1), snow: 235 })
  const a = P(-wide, top + 0.2), b = P(wide, top + 0.2)
  railing(w, { x: a[0], y: a[1], z: a[2] }, { x: b[0], y: b[1], z: b[2] }, 0, 0, 1, 0x8d9092)
}

// ------------------------------------------------------------------ what stands beside a track
export const signals = [
  // path, metres, track, which light: 0 green, 1 red
  [0, 5470, 1, 0], [0, 5735, -1, 0], [0, 6170, 1, 1], [0, 6480, -1, 0], [0, 6700, 1, 1], [0, 6892, 1, 0], [0, 6915, -1, 1], [0, 7118, -1, 0], [0, 7146, 1, 1], [0, 7420, 1, 0],
  [0, 7700, -1, 0], [0, 7985, 1, 0], [0, 8270, 1, 1], [0, 8478, -1, 0], [0, 8560, 1, 0], [0, 8760, -1, 1],
  [1, 9995, 1, 0], [1, 10340, 1, 1], [1, 10690, 1, 0], [1, 11060, 1, 1], [1, 11395, 1, 1],
]
function furniture(w, path, s0, s1, { at, tracks, roll, r, winter, phone }) {
  for (const [id, s, dir, red] of signals) if (id === path.id && s >= s0 && s < s1 && !(id === 0 && s > gortsaranain - 60 && s < gortsaranain + 60)) signal(w, path, s, dir, red)
  const lone = tracks.length === 1, put = (s, side, d, y = 0) => { const f = at(s, 0), q = side * ((lone ? 0 : f.side) + d); return { ...f, x: f.x + f.cos * q, z: f.z + f.sin * q, y: f.y + y } }
  // Lamp posts of wood or old rail, their tin shades leaning over the track.
  for (let s = ceil(s0 / 34) * 34; s < s1; s += 34) {
    const what = zone(path, s), side = path.id === 1 ? -1 : floor(s / 34) % 5 === 0 ? 1 : -1
    if (!['slab', 'bank', 'cut', 'slope'].includes(what) || s > lastRail(path)) continue
    const d = wallAt(path, s, side) - (what === 'cut' ? -0.17 : 0.3), f = put(s, side, d, what === 'cut' || what === 'slope' ? max(1.1, -at(s, 0).y + (what === 'cut' ? 1.9 : 0.45)) : -0.5), h = what === 'cut' ? 2.6 : 5.6 + r(-0.3, 0.4), lean = r(-0.12, 0.12)
    const top = [f.x + f.sin * lean, f.y + h, f.z - f.cos * lean], over = [top[0] - f.cos * side * 1.1, top[1] + 0.25, top[2] - f.sin * side * 1.1]
    w.rod('plain', [f.x, f.y, f.z], top, 0.085, { r1: 0.065, sides: 6, colour: roll() < 0.6 ? 0x6a5a4c : 0x584a42, snow: 0 })
    w.rod('plain', [top[0], top[1] - 0.25, top[2]], over, 0.024, { sides: 4, colour: 0x4b4440 })
    w.rod('plain', [over[0], over[1] + 0.05, over[2]], [over[0], over[1] - 0.12, over[2]], 0.05, { r1: 0.2, sides: 8, colour: 0xb4b6b2, snow: 200 })
    w.rod('plain', [over[0], over[1] - 0.1, over[2]], [over[0], over[1] - 0.2, over[2]], 0.055, { r1: 0.04, sides: 6, colour: 0xffe2b0, sort: stuff.lamp })
    // Its wire goes on to the next post.
    const g = put(s + 34, side, wallAt(path, s + 34, side) - 0.3, -0.5)
    if (zone(path, s + 34) === what && (path.id === 1 || floor(s / 34 + 1) % 5 !== 0) && side < 0) hang(w, top, [g.x, g.y + (what === 'cut' ? 5 : 5.6), g.z], 0.5, 0.012)
  }
  // Switch boxes, cabinets, number plates.
  for (let s = ceil(s0 / 23) * 23; s < s1; s += 23) {
    const what = zone(path, s), side = roll() < 0.5 ? -1 : 1, kind = roll()
    if (!['slab', 'bank', 'david', 'charbakh', 'cut', 'slope'].includes(what) || s > lastRail(path) - 4 || (what === 'david' && abs(s - david) < 70)) continue
    const d = what === 'cut' ? 1.95 : 2.05 + roll() * 0.3
    if (side > 0 && what === 'charbakh') continue
    const f = put(s, side, d, -0.42)
    if (kind < 0.36) {
      w.box('plain', f.x, f.y + 0.12, f.z, 0.42, 0.42, 0.34, { yaw: f.yaw + r(-0.15, 0.15), colour: 0x2f66b4, lid: 0x3f78c4, low: 0.7, snow: 220 })
      w.box('plain', f.x, f.y, f.z, 0.2, 0.14, 0.2, { yaw: f.yaw, colour: 0x4a4642 })
    } else if (kind < 0.6) {
      w.box('cast', f.x, f.y, f.z, 0.62, 0.16, 0.5, { yaw: f.yaw, colour: 0x9a968c })
      w.box('plain', f.x, f.y + 0.16, f.z, 0.52, 1.15, 0.4, { yaw: f.yaw + r(-0.05, 0.05), colour: 0xa9b6c4, lid: 0xb9c4d0, low: 0.72, snow: 220 })
      w.box('plain', f.x - f.cos * side * 0.262, f.y + 0.3, f.z - f.sin * side * 0.262, 0.012, 0.9, 0.3, { yaw: f.yaw, colour: 0x98a5b4 })
    } else if (kind < 0.86) {
      w.rod('plain', [f.x, f.y, f.z], [f.x, f.y + 0.75, f.z], 0.025, { sides: 4, colour: 0x6a665e })
      w.box('plain', f.x, f.y + 0.7, f.z, 0.44, 0.22, 0.03, { yaw: f.yaw, colour: 0xe6e4dc, snow: 0 })
      w.box('plain', f.x, f.y + 0.76, f.z, 0.24, 0.1, 0.034, { yaw: f.yaw, colour: 0x2a2826 })
    } else {
      // Something left lying about: a stack of old sleepers, or rails.
      const g = put(s, side, d + 0.25, -0.42)
      if (what === 'slab' || what === 'bank') for (let i = 0; i < 5; i++) w.box('wood', g.x, g.y + floor(i / 2) * 0.17, g.z, 0.24, 0.17, 2.5, { yaw: g.yaw + r(-0.06, 0.06) + (i % 2 ? 0.02 : 0), colour: toned(0x665c52, r(0.7, 1.2)), snow: 220 })
    }
  }
  // Grass and weeds, in the ballast and along the walls.
  const colour = winter ? 0xc2b8a0 : 0xb6b592
  for (let s = s0; s < min(s1, lastRail(path)); s += phone ? 2 : winter ? 1.3 : 0.8) {
    const what = zone(path, s)
    if (['bridge', 'arch', 'box', 'stone'].includes(what) || (what === 'cut' && roll() < 0.8)) continue
    const side = roll() < 0.5 ? -1 : 1, f = at(s, 0), edge = wallAt(path, s, side), middle = roll() < 0.5 && f.side > 2.4 && !island(path, s)
    if (what === 'charbakh' && side > 0) continue
    const q = middle ? r(-1, 1) * max(0.1, f.side - 1.9) : side * ((lone ? 0 : f.side) + (roll() < 0.7 ? edge - r(0.05, 0.5) : r(1.7, edge))), h = r(0.25, 0.75)
    const c = !winter && roll() < 0.45 ? 0x93a26c : colour
    for (let k = roll() < 0.5 ? 2 : 1; k--; ) w.card('grass', f.x + f.cos * q, f.y - 0.46, f.z + f.sin * q, r(0.5, 1), h, r(0, 6.3), { colour: toned(c, r(0.75, 1.1)), low: 0.7 })
  }
  // Here and there a bush has come up between the wall and the track.
  for (let s = s0 + r(2, 12); s < min(s1, lastRail(path)) - 1; s += r(9, 30)) {
    const what = zone(path, s), side = roll() < 0.5 ? -1 : 1, edge = wallAt(path, s, side), h = r(0.7, min(2.1, (edge - 1.75) * 1.25))
    if (!['slab', 'bank', 'slope'].includes(what) || edge < 2.9 || (what === 'slope' && side > 0)) continue
    const f = put(s, side, edge - h * 0.42 - 0.1)
    plant(w, { x: f.x, z: f.z, h }, { winter, phone }, f.y - 0.44)
  }
}
export function hang(w, a, b, sag, r = 0.014, colour = 0x33302e) {
  const n = 5
  let p = a
  for (let i = 1; i <= n; i++) {
    const t = i / n, q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]
    w.rod('plain', p, q, r, { sides: 3, colour })
    p = q
  }
}
// Black boards with round ends, a hood over each light. They stand to the right of their
// track and look at the trains that come.
function signal(w, path, s, dir, red) {
  const f = frame(path, s), lone = alone(path, s), q = dir * ((lone ? 0 : f.side) + (dir > 0 ? min(2.05, wallAt(path, s, 1) - 0.25) : 2.0)), x = f.x + f.cos * q, z = f.z + f.sin * q, y = f.y - 0.45, back = lone ? 1 : dir
  const face = (u, v) => [x + f.cos * u - f.sin * v * back, z + f.sin * u + f.cos * v * back]
  w.box('cast', x, y, z, 0.4, 0.25, 0.4, { yaw: f.yaw, colour: 0x8f8a80 })
  w.rod('plain', [x, y, z], [x, y + 4.3, z], 0.055, { sides: 6, colour: 0x8f8a80 })
  const one = (y0, lights) => {
    const h = lights.length * 0.42 + 0.16
    for (const [v, c] of [[0.1, 0x1d1a1a], [0.02, 0x262322]]) {
      const ring = []
      for (let i = 0; i < 14; i++) { const t = (i / 14) * 2 * PI; const [px, pz] = face(cos(t) * 0.29, v); ring.push([px, y0 + (sin(t) > 0 ? h - 0.29 : 0.29) + sin(t) * 0.29, pz]) }
      for (let i = 1; i + 1 < ring.length; i++) w.tri('plain', ring[0], ring[i], ring[i + 1], { colour: c })
      if (v > 0.05) for (let i = 0; i < 14; i++) { const [a, b] = [ring[i], ring[(i + 1) % 14]], b1 = face(0, 0.08), o = face(0, 0), d = [b1[0] - o[0], b1[1] - o[1]]; w.quad('plain', a, b, [b[0] - d[0], b[1], b[2] - d[1]], [a[0] - d[0], a[1], a[2] - d[1]], { colour: c }) }
    }
    lights.forEach((c, i) => {
      const cy = y0 + 0.29 + i * 0.42, n = 10
      const p = (t, r, v) => { const [px, pz] = face(cos(t) * r, v); return [px, cy + sin(t) * r, pz] }
      for (let k = 0; k < n; k++) {
        const [a, b] = [(k / n) * 2 * PI, ((k + 1) / n) * 2 * PI], [mx, mz] = face(0, 0.125)
        w.tri('plain', [mx, cy, mz], p(a, 0.1, 0.125), p(b, 0.1, 0.125), { colour: c ?? 0x15181a, sort: c ? stuff.signal : 0 })
        if (sin((a + b) / 2) > -0.35) w.quad('plain', p(a, 0.125, 0.1), p(b, 0.125, 0.1), p(b, 0.13, 0.36), p(a, 0.13, 0.36), { colour: 0x1d1a1a })
      }
    })
  }
  one(y + 3.5, red ? [null, 0xff2a18] : [0x18e070, null])
  if (floor(s) % 2) one(y + 2.5, red ? [null] : [null])
  const [px, pz] = face(0, 0.07)
  w.box('plain', px, y + 1.7, pz, 0.2, 0.62, 0.02, { yaw: f.yaw, colour: 0xeceae2 })
  for (let i = 0; i < 3; i++) { const [a, b] = face(0, 0.085); w.box('plain', a, y + 1.76 + i * 0.18, b, 0.1, 0.11, 0.02, { yaw: f.yaw, colour: 0x24211f }) }
}

// The heap of black gravel and the wooden buffer behind it, at Charbakh.
export function trackEnd(w) {
  const path = paths[1], f = frame(path, buffer), P = (u, v) => [f.x + f.cos * u + f.sin * v, f.z + f.sin * u - f.cos * v], c = 0x5a5650
  const n = 12, top = P(0, 3.6)
  for (let i = 0; i < n; i++) { const [a, b] = [i, i + 1].map((k) => { const t = (k / n) * 2 * PI; return P(cos(t) * 2.7, 3.6 + sin(t) * 4) }); w.tri('ballast', [a[0], f.y - 0.45, a[1]], [b[0], f.y - 0.45, b[1]], [top[0], f.y + 1, top[1]], { colour: c, snow: 120 }) }
  for (const u of [-0.8, 0.8]) { const [x, z] = P(u, 1.2); w.box('wood', x, f.y - 0.4, z, 0.26, 1.5, 0.26, { yaw: f.yaw, colour: 0x6a5846, snow: 220 }) }
  const [x, z] = P(0, 1.0)
  w.box('wood', x, f.y + 0.62, z, 2.5, 0.3, 0.26, { yaw: f.yaw, colour: 0x7a6450, snow: 220 })
  for (const u of [-1.05, -0.5, 0, 0.5, 1.05]) { const [a, b] = P(u, 0.86); w.box('plain', a, f.y + 0.64, b, 0.24, 0.26, 0.02, { yaw: f.yaw, colour: u % 1 ? 0xb8392e : 0xe6e2d8 }) }
}
