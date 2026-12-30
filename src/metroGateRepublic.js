// The way into the metro at Republic Square: a court below the street, open to the sky
// through a flower of eight arcs, with the stone flower of the fountain in its middle.
// Drawn after photos. The numbers are in metroCourt.js.
//   rim         the funnel of tuff slabs around the opening, a carved ridge on every notch
//   umbrellas   eight round columns whose ribs carry the terrace
//   court       floor, walls with arches, stairs and their stepped walls
// The flower is in metroFlower.js, the doors are in metroGateDoors.js.
import * as T from 'three'
import { scene } from './engine.js'
import { Stone, masonry } from './stonework.js'
import { winter } from './season.js'
import { snowSheet } from './metroSnow.js'
import { spray } from './spray.js'
import { metroSign } from './metroSign.js'
import { flower } from './metroFlower.js'
import { squareDoors } from './metroGateDoors.js'
import { beams, bins, booth, buttress, cheeks, columns, courtSite, cusps, dais, lower as floor, metroFlights, notch, pointOnFlight, rim, rimPoint } from './metroCourt.js'

const { PI, abs, cos, sin, hypot, atan2, min, max, sqrt } = Math
const old = 33, // hewn tuff, dark with age
  sawn = 32,
  bare = 37,
  slabs = 1,
  steps = 38
const tuff = 0x8f7a72,
  wall = 0x75645d,
  dark = 0x554944,
  concrete = 0x9d9c99,
  paving = 0x67625e,
  basalt = 0x6b6764
const ceiling = -0.52

// Corners p0 p1 along the foot and p2 p3 back along the top, laid out in metres from u, v.
// Hewn blocks and floor slabs are larger here than in the houses.
const size = { [old]: 0.52, [slabs]: 0.7 }
const lay = (f, kind, tint, p, u = 0, v = 0, shade = 1) => {
  const w = hypot(p[1][0] - p[0][0], p[1][1] - p[0][1], p[1][2] - p[0][2]),
    h = hypot(p[3][0] - p[0][0], p[3][1] - p[0][1], p[3][2] - p[0][2])
  const k = size[kind] ?? 1
  const [a, b, c, d] = [(u * k) / 6.9, ((u + w) * k) / 6.9, (v * k) / 6.1, ((v + h) * k) / 6.1]
  f.quad(p, kind, tint, [[a, c], [b, c], [b, d], [a, d]], shade)
}
// A wall on the ground plan from a to b.
const upright = (f, a, b, lo, hi, kind, tint, shade) => lay(f, kind, tint, [[a[0], lo, a[1]], [b[0], lo, b[1]], [b[0], hi, b[1]], [a[0], hi, a[1]]], abs(a[0] - b[0]) > abs(a[1] - b[1]) ? a[0] : a[1], lo + 9, shade)
// A block over a rectangle that lies along a stair. Its foot is not drawn.
function block(f, q, from, to, v0, v1, lo, hi, tint, kind = old, top = tint) {
  const c = [[from, v0], [to, v0], [to, v1], [from, v1]].map(([u, v]) => pointOnFlight(q, u, v))
  for (let i = 0; i < 4; i++) upright(f, c[i], c[(i + 1) % 4], lo, hi, kind, tint)
  lay(f, sawn, top, c.map(([x, z]) => [x, hi, z]), c[0][0], c[0][1])
}

function funnel(f) {
  const n = 14
  const at = (i, t, s, y) => {
    const [x, z] = rimPoint(i, t, s)
    return [x, y, z]
  }
  for (let i = 0; i < 8; i++) {
    let u = i * 3.1
    for (let j = 0; j < n; j++) {
      const a = (2 * j) / n - 1,
        b = (2 * (j + 1)) / n - 1
      const strip = (s, y, S, Y, tint, kind, v = 0, shade) => lay(f, kind, tint, [at(i, a, s, y), at(i, b, s, y), at(i, b, S, Y), at(i, a, S, Y)], u, v, shade)
      // Stones of another batch lie between the others.
      const tone = [0xb59b8b, 0xad9384, 0xbda394, 0xa68d7f, 0xb39a88][(i * 5 + j * 3) % 5]
      strip(1, -0.12, 1, rim.high - 0.12, 0x7f6d65, old)
      strip(1.012, rim.high - 0.12, 1.012, rim.high, 0x77665f, sawn)
      strip(1.012, rim.high, 0.86, rim.high - 0.04, 0x8a766e, sawn)
      strip(0.86, rim.high - 0.04, 0.42, 0.18, tone, sawn, 0.6)
      strip(0.42, 0.18, 0, rim.low, tone, sawn, 2.4)
      strip(0, rim.low, 0, rim.foot, 0x7a6861, old, 0, 0.9)
      strip(0, rim.foot, 0.2, rim.foot + 0.08, 0x5c6064, bare)
      strip(0.2, rim.foot + 0.08, 0.2, ceiling, 0x73797f, bare)
      u += hypot(at(i, b, 0.7, 0)[0] - at(i, a, 0.7, 0)[0], at(i, b, 0.7, 0)[2] - at(i, a, 0.7, 0)[2])
    }
  }
}
// The ridge between two arcs: a beam down the slope with a row of stone rolls on it, which
// ends over the court in a bracket.
function ridges(f) {
  const slope = (r) => rim.low + ((rim.high - rim.low) * (r - cusps[0])) / (cusps[1] - cusps[0])
  for (const { a } of columns) {
    const c = cos(a), s = sin(a)
    const p = (r, y, t) => [r * c - t * s, y, r * s + t * c]
    const slab = (r0, y0, R0, Y0, r1, y1, R1, Y1, half, tint) => {
      // four corners of the side: foot near, foot far, top far, top near
      for (const k of [-1, 1]) lay(f, old, tint, [p(r0, y0, k * half), p(r1, y1, k * half), p(R1, Y1, k * half), p(R0, Y0, k * half)])
      lay(f, sawn, tint, [p(R0, Y0, -half), p(R1, Y1, -half), p(R1, Y1, half), p(R0, Y0, half)])
      lay(f, old, tint, [p(r0, y0, -half), p(r0, y0, half), p(R0, Y0, half), p(R0, Y0, -half)])
      lay(f, old, tint, [p(r1, y1, -half), p(r1, y1, half), p(R1, Y1, half), p(R1, Y1, -half)])
    }
    const [low, high] = [cusps[0] - 0.05, cusps[1] + 0.1]
    slab(low, slope(low) - 0.1, low, slope(low) + 0.17, high, slope(high) - 0.1, high, slope(high) + 0.17, 0.19, 0x7a6861)
    slab(low - 0.42, -0.62, low - 0.5, -0.2, low + 0.62, -0.62, low + 0.62, -0.08, 0.24, 0x74635c)
    slab(low - 0.12, -1.2, low - 0.36, -0.62, low + 0.5, -1.2, low + 0.5, -0.62, 0.19, 0x695a53)
    // The rolls, eight-sided, their lower part is in the beam.
    const n = 12
    for (let k = 0; k <= n + 3; k++) {
      const small = k > n,
        r = small ? low - 0.36 + (k - n - 1) * 0.24 : low + 0.55 + ((high - low - 0.85) * k) / n,
        R = small ? 0.12 : 0.185,
        y = small ? -0.12 : slope(r) + 0.2,
        half = small ? 0.25 : 0.215
      const q = (j) => [r + R * cos((PI * j) / 4 - PI / 8), y + R * sin((PI * j) / 4 - PI / 8)]
      for (let j = 0; j < 5; j++) {
        const [r0, y0] = q(j), [r1, y1] = q(j + 1)
        f.quad([p(r0, y0, -half), p(r0, y0, half), p(r1, y1, half), p(r1, y1, -half)], 21, j === 2 ? 0x847169 : 0x74635c)
      }
      for (const t of [-half, half]) {
        const e = [0, 1, 2, 3, 4, 5].map((j) => p(...q(j), t))
        f.quad([e[0], e[1], e[2], e[3]], 21, 0x685953)
        f.quad([e[0], e[3], e[4], e[5]], 21, 0x685953)
      }
    }
  }
}
// Straight ribs run from the head of a column to the edge of the opening and to the ceiling
// behind it, with thin plates between them.
function umbrellas(f) {
  const inner = Array.from({ length: 8 }, (_, i) => [rim.centre * cos((i * PI) / 4), rim.centre * sin((i * PI) / 4)])
  // How far it is from a column to the edge of the opening in one direction.
  const free = (x, z, dx, dz) => {
    let best = 6.3
    for (const [cx, cz] of inner) {
      const b = (x - cx) * dx + (z - cz) * dz,
        c = (x - cx) ** 2 + (z - cz) ** 2 - (rim.inner + 0.3) ** 2,
        d = b * b - c
      if (d > 0 && -b - sqrt(d) > 0) best = min(best, -b - sqrt(d))
    }
    for (const [dist, speed] of [[25.8 - x, dx], [x + 25.8, -dx], [25.8 - z, dz], [z + 19.8, -dz]]) if (speed > 0.01) best = min(best, dist / speed)
    return best
  }
  const head = -2.2, ribs = 16
  for (const { x, z, a } of columns) {
    const ring = (k, r, y, turn = 0) => {
      const b = a + PI + ((k + turn) * 2 * PI) / ribs
      return [x + r * cos(b), y, z + r * sin(b)]
    }
    for (let k = 0; k < ribs; k++) {
      lay(f, bare, concrete, [ring(k, 0.47, floor, 0), ring(k + 1, 0.47, floor, 0), ring(k + 1, 0.41, head - 0.35, 0), ring(k, 0.41, head - 0.35, 0)], k * 0.18, 0, 0.92)
      const ends = [k, k + 1].map((j) => {
        const b = a + PI + (j * 2 * PI) / ribs, l = free(x, z, cos(b), sin(b))
        // Under the rim the ribs end at its lower edge.
        const e = [x + l * cos(b), z + l * sin(b)], in_ = hypot(...e) < 15.2 && l < 6.29
        return { b, l, y: in_ ? rim.foot + 0.16 : ceiling - 0.02 }
      })
      const tip = ({ b, l, y }, r = l, h = y, t = 0) => [x + r * cos(b) - t * sin(b), h, z + r * sin(b) + t * cos(b)]
      const [p, q] = ends
      const plate = [tip(p, 0.4, head), tip(q, 0.4, head), tip(q), tip(p)]
      f.quad(plate, bare, 0x838990, plate.map(([x, , z]) => [x / 6.9, z / 6.1]))
      // The rib under the seam.
      const foot = head - 0.35, w = 0.11
      for (const t of [-w, w]) lay(f, bare, concrete, [tip(p, 0.38, foot, t), tip(p, p.l, p.y - 0.17, t), tip(p, p.l, p.y, t), tip(p, 0.38, head, t)], k)
      lay(f, bare, 0x7b8084, [tip(p, 0.38, foot, -w), tip(p, p.l, p.y - 0.17, -w), tip(p, p.l, p.y - 0.17, w), tip(p, 0.38, foot, w)], k)
    }
  }
}
// The ceiling of the terrace, with the flower of the opening and the stairs left out.
function terrace(f) {
  const hole = []
  for (let i = 0; i < 8; i++) for (let j = 0; j < 10; j++) hole.push(new T.Vector2(...rimPoint(i, j / 5 - 1, 0.18)))
  const line = [[-26.4, -20], [26, -20], [26, 26], [-26.4, 26]].map((p) => new T.Vector2(...p))
  const all = [...line, ...hole]
  for (const tri of T.ShapeUtils.triangulateShape(line, [hole])) {
    const [a, b, c] = tri.map((k) => [all[k].x, ceiling, all[k].y])
    f.quad([a, b, c, c], bare, 0x787c7f, [a, b, c, c].map(([x, , z]) => [x / 6.9, z / 6.1]))
  }
}
const rect = (l, r, lo, hi, z = 0) => [[l, lo, z], [r, lo, z], [r, hi, z], [l, hi, z]]
// One bay of the wall with a round arch, which was a shop or a store once.
function arcade(e, x, w, hi) {
  const half = 1.32, spring = floor + 1.62, n = 8, deep = -0.55, top = spring + half
  for (const s of [-1, 1]) {
    const width = w / 2 - half
    lay(e, old, wall, rect(x + s * (half + width / 2) - width / 2, x + s * (half + width / 2) + width / 2, floor, hi), x + s * (half + width / 2) - width / 2, 0)
    lay(e, old, dark, [[x + s * half, floor, 0], [x + s * half, floor, deep], [x + s * half, spring, deep], [x + s * half, spring, 0]])
  }
  lay(e, old, wall, rect(x - half, x + half, top, hi), x - half, top - floor)
  for (let k = 0; k < n; k++) {
    const [a, b] = [k, k + 1].map((j) => [x + half * cos((PI * j) / n), spring + half * sin((PI * j) / n)])
    e.quad([[a[0], a[1], 0], [a[0], top, 0], [b[0], top, 0], [b[0], b[1], 0]], old, wall, [a, [a[0], top], [b[0], top], b]  .map(([u, v]) => [(u * size[old]) / 6.9, ((v - floor) * size[old]) / 6.1]))
    lay(e, old, dark, [[a[0], a[1], 0], [a[0], a[1], deep], [b[0], b[1], deep], [b[0], b[1], 0]])
  }
  e.panel(x, floor, top, deep, half * 2, 0x241d1a, 43, 0.6)
}
function court(f) {
  lay(f, slabs, paving, [[-26, floor, -20], [26, floor, -20], [26, floor, 26], [-26, floor, 26]])
  lay(f, slabs, paving, [[17.9, floor, 26], [22.8, floor, 26], [22.8, floor, 34.4], [17.9, floor, 34.4]], 43.9, 46)
  // The low round step under the flower, and the gutter that runs past the columns.
  const n = 48
  for (let k = 0; k < n; k++) {
    const p = (r, j, y) => [r * cos((2 * PI * j) / n), floor + y, r * sin((2 * PI * j) / n)]
    const R = dais.r, u = k * 1.35
    lay(f, slabs, 0x7a746e, [p(R, k, 0), p(R, k + 1, 0), p(R, k + 1, dais.high), p(R, k, dais.high)], u)
    lay(f, slabs, 0x6d6863, [p(R, k, dais.high), p(R, k + 1, dais.high), p(5, k + 1, dais.high), p(5, k, dais.high)], u)
    f.quad([p(14.7, k, 0.02), p(14.7, k + 1, 0.02), p(14.84, k + 1, 0.02), p(14.84, k, 0.02)], 21, 0x3a3634)
  }
  // Walls: the long sides have arches, the rest is plain.
  const right = f.shift(25.81, 3, PI / 2), back = f.shift(4.5, -19.81), left = f.shift(-25.81, -0.6, -PI / 2)
  for (let k = 0; k < 10; k++) arcade(right, (k - 4.5) * 4.58, 4.58, ceiling)
  for (let k = 0; k < 7; k++) arcade(back, (k - 2.4) * 4.6, 4.6, ceiling)
  lay(back, old, wall, rect(-20.7, -13.3, floor, ceiling))
  lay(back, old, wall, rect(18.86, 21.4, floor, ceiling))
  lay(left, old, wall, rect(-19.4, 19.4, floor, ceiling))
  upright(f, [-26, -19.81], [-20.3, -19.81], floor, ceiling, old, wall)
  // Beside the stair in the corner the wall comes forward.
  const [, z0] = pointOnFlight(metroFlights[0], 0, metroFlights[0].half)
  upright(f, [-18.29, 26], [-18.29, z0], floor, ceiling, old, wall)
  for (const [a, b] of [[-18.29, -1.5], [9, 17.9], [22.8, 26]]) upright(f, [b, 25.81], [a, 25.81], floor, ceiling, old, wall)
  for (const x of [17.94, 22.76]) upright(f, [x, 26], [x, 34.34], floor, ceiling, old, wall)
  upright(f, [17.9, 25.9], [22.8, 25.9], -1.25, ceiling, old, dark)
  lay(f, bare, 0x73797f, [[17.9, ceiling, 26], [22.8, ceiling, 26], [22.8, ceiling, 38], [17.9, ceiling, 38]])
}
function stairs(f) {
  for (const [i, q] of metroFlights.entries()) {
    const run = q.length / q.count, rise = -floor / q.count
    const p = (u, v, y) => { const [x, z] = pointOnFlight(q, u, v); return [x, y, z] }
    for (let k = 0; k < q.count; k++) {
      const u = k * run, y = -(k + 1) * rise
      lay(f, steps, k % 4 ? basalt : 0x7a746d, [p(u, -q.half, y), p(u, q.half, y), p(u + run, q.half, y), p(u + run, -q.half, y)], k * 0.7, k)
      lay(f, steps, 0x5a5450, [p(u, -q.half, y), p(u, q.half, y), p(u, q.half, y + rise), p(u, -q.half, y + rise)], k * 0.7)
    }
    // The light edge of the pavement above the first step.
    lay(f, bare, 0xbab6ae, [p(-0.42, -q.half, 0.02), p(-0.42, q.half, 0.02), p(0, q.half, 0.02), p(0, -q.half, 0.02)])
    for (const { side, wide, top, from, to } of cheeks[i]) {
      const near = side * q.half, far = side * (q.half + wide)
      block(f, q, from, to, near, far, -0.15, top, i ? 0x847169 : 0x847169, old, 0x957f76)
    }
    for (const side of [-1, 1]) upright(f, pointOnFlight(q, 0, side * q.half), pointOnFlight(q, i === 2 || (i === 0 && side > 0) ? q.length : q.open + 0.45, side * q.half), floor, -0.1, old, wall)
    for (const { side, wide, top, from, to } of buttress[i]) block(f, q, from, to, side * q.half, side * (q.half + wide), floor, top, wall, old, 0x7a6861)
    // The flat beam where the stair goes under the terrace.
    const at = q.open
    block(f, q, at, at + 0.45, -q.half, q.half, ceiling - 0.1, beams[i], 0x7a6861, old, 0x8f7a72)
    lay(f, old, dark, [p(at, -q.half, ceiling - 0.1), p(at, q.half, ceiling - 0.1), p(at + 0.45, q.half, ceiling - 0.1), p(at + 0.45, -q.half, ceiling - 0.1)])
  }
}

// Snow on everything under the sky: one thin sheet with uneven edges, drawn in winter only.
function snow() {
  const { quad, chance, done } = snowSheet()
  const n = 14
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < n; j++) {
      const at = (t, s, y, a) => { const [x, z] = rimPoint(i, t, s); return [x, y, z, a] }
      const a = (2 * j) / n - 1, b = (2 * (j + 1)) / n - 1
      const rows = [[1.022, rim.high + 0.035, 0.97], [0.86, rim.high + 0.01, 0.98], [0.42, 0.225, 0.95], [-0.012, rim.low + 0.045, 0.93]]
      for (let k = 1; k < rows.length; k++) {
        const [s, y, p] = rows[k - 1], [S, Y, q] = rows[k]
        quad(at(a, s, y, p), at(b, s, y, p), at(b, S, Y, q), at(a, S, Y, q))
      }
      quad(at(a, -0.012, rim.low + 0.045, 0.93), at(b, -0.012, rim.low + 0.045, 0.93), at(b, -0.012, rim.low - 0.02, 0.9), at(a, -0.012, rim.low - 0.02, 0.9))
      quad(at(a, 1.022, rim.high + 0.035, 0.95), at(b, 1.022, rim.high + 0.035, 0.95), at(b, 1.022, rim.high - 0.03, 0.9), at(a, 1.022, rim.high - 0.03, 0.9))
      // What fell through the opening lies on the floor below, and ends in the shade of the rim.
      const low = (t, r, y, a) => { const [x, z] = rimPoint(i, t, 0), l = r / hypot(x, z); return r ? [x * l, y, z * l, a] : [x, y, z, a] }
      const y = floor + dais.high + 0.02
      quad(low(a, 5.5, y, 0.8), low(b, 5.5, y, 0.8), low(b, dais.r - 0.05, y, 0.66), low(a, dais.r - 0.05, y, 0.66))
      const g = floor + 0.022, mid = (t) => { const p = low(t, dais.r + 0.04, g, 0.6), q = low(t, 0, g, 0.5); return [(p[0] + q[0]) / 2, g, (p[2] + q[2]) / 2, 0.55] }
      quad(low(a, dais.r + 0.04, g, 0.6), low(b, dais.r + 0.04, g, 0.6), mid(b), mid(a))
      const out = (t) => { const q = low(t, 0, g, 0), l = hypot(q[0], q[2]); return [q[0] * (1 + 0.5 / l), g, q[2] * (1 + 0.5 / l), 0] }
      quad(mid(a), mid(b), out(b), out(a))
    }
  for (const [i, q] of metroFlights.entries()) {
    const flat = (u0, u1, v0, v1, y, a) => quad(...[[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => { const [x, z] = pointOnFlight(q, u, v); return [x, y, z, a] }))
    for (const { side, wide, top, from, to } of cheeks[i]) flat(from - 0.02, to + 0.02, side * (q.half - 0.03), side * (q.half + wide + 0.03), top + 0.035, 0.95)
    flat(q.open - 0.02, q.open + 0.48, -q.half, q.half, beams[i] + 0.036, 0.95)
    // On the steps it is trodden away in the middle and stays at the walls.
    const run = q.length / q.count
    for (let k = 0; (k + 1) * run < q.open + 0.6; k++)
      for (const s of [-1, 1]) {
        const y = ((k + 1) * floor) / q.count + 0.02, w = 0.35 + chance() * 0.55
        const at = (u, v, a) => { const [x, z] = pointOnFlight(q, u, s * v); return [x, y, z, a] }
        quad(at(k * run, q.half, 0.9), at((k + 1) * run, q.half, 0.95), at((k + 1) * run, q.half - w, 0.55), at(k * run, q.half - w, 0.35))
        quad(at(k * run, q.half - w, 0.35), at((k + 1) * run, q.half - w, 0.55), at((k + 1) * run, 0.1, 0.12), at(k * run, 0.1, 0.02))
      }
  }
  return done('snow on the court')
}

// Eight jets rise around the heart and eight low ones stand between the outer shells.
function jets(clock) {
  spray(
    clock,
    (spout) => {
      for (let j = 0; j < 8; j++) {
        const a = (j * PI) / 4, c = cos(a), s = sin(a), b = a + notch
        for (let i = -2; i <= 2; i++) spout(c * 1.2 - i * s * 0.28, floor + 1.35, s * 1.2 + i * c * 0.28, 1.13 * cos(a + i * 0.151), 11.4 - i * i * 0.45, 1.13 * sin(a + i * 0.151), 240, 0.5, a * 0.5)
        for (let i = -2; i <= 2; i++) spout(cos(b) * 7.1, floor + 0.8, sin(b) * 7.1, -2 * cos(b + i * 0.2), 4 - i * i * 0.13, -2 * sin(b + i * 0.2), 90, 0.18, a)
      }
    },
    floor + 0.6,
  )
  return scene.children.at(-1)
}

// What stands in the court: two round bins of slats, and a glazed stall that is shut.
function things(f) {
  for (const [x, z] of bins) for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6, b = a + PI / 6 - 0.07, r = 0.25
    const ring = (t, r, y) => [x + r * cos(t), floor + y, z + r * sin(t)]
    f.quad([ring(a, r, 0.06), ring(b, r, 0.06), ring(b, r + 0.02, 0.76), ring(a, r + 0.02, 0.76)], 21, i % 3 ? 0x5d4a3c : 0x69574a)
    f.quad([ring(a, r - 0.05, 0.04), ring(a + PI / 6, r - 0.05, 0.04), ring(a + PI / 6, r - 0.05, 0.7), ring(a, r - 0.05, 0.7)], 21, 0x1b1a18)
    f.quad([ring(a, r + 0.03, 0.78), ring(a + PI / 6, r + 0.03, 0.78), ring(a + PI / 6, r - 0.05, 0.78), ring(a, r - 0.05, 0.78)], 21, 0x4b4d4c)
  }
  const { x, z, w, d, high } = booth, l = x - w / 2, r = x + w / 2, u = z - d / 2, v = z + d / 2
  for (const [a, b] of [[[l, u], [l, v]], [[l, v], [r, v]], [[r, u], [l, u]]]) {
    const e = f.b.edge(a, b), n = max(1, Math.round(hypot(b[0] - a[0], b[1] - a[1]) / 0.9)), one = hypot(b[0] - a[0], b[1] - a[1]) / n
    e.panel(0, floor, floor + 0.85, 0, n * one, 0xb9bcba, 42)
    for (let i = 0; i < n; i++) {
      const c = (i + 0.5 - n / 2) * one
      e.panel(c, floor + 0.88, floor + high - 0.36, -0.02, one - 0.06, 0x3a4448, 55)
      e.panel(c - one / 2 + 0.02, floor, floor + high - 0.3, 0.02, 0.05, 0xd5d8d5, 21)
    }
    e.panel(0, floor + high - 0.36, floor + high, 0.03, n * one, 0xd5d8d5, 21)
    e.panel(0, floor + 0.83, floor + 0.89, 0.03, n * one, 0xd5d8d5, 21)
  }
  f.quad([[l, floor + high, u], [r, floor + high, u], [r, floor + high, v], [l, floor + high, v]], 21, 0x8f9391)
}
export function squareCourt(build) {
  const time = { value: 0 }
  const seasons = []
  const group = build(courtSite, 'Հանրապետության հրապարակ · Մետրո', () => {
    const b = new Stone(masonry(1), true, 0, (x, z) => ({ x, z })),
      f = b.frame(0, 0)
    funnel(f)
    ridges(f)
    umbrellas(f)
    terrace(f)
    court(f)
    stairs(f)
    things(f)
    squareDoors(f)
    b.finish('metro court of tuff')
    flower()
    // Signs stand where one goes down, across the way. The one at the wide stair stands
    // behind the beam, over the covered part.
    for (const [i, u, v] of [[0, 13, -0.6], [1, -0.7, 3.1], [2, -0.8, 3.2]]) {
      const q = metroFlights[i], [x, z] = pointOnFlight(q, u, v)
      const wall = metroSign(x, z, PI / 2 - atan2(q.dz, q.dx))
      // Whoever walks on the steps below it does not run into it.
      if (u > q.open) wall.deck = true
    }
    seasons.push([snow(), 1], [jets(time), 0])
  })
  return (p, t) => {
    group.visible = hypot(p.x - courtSite.origin.x, p.z - courtSite.origin.z) < 339
    for (const [part, cold] of seasons) if (part) part.visible = !!winter.value === !!cold
    time.value = t
    return group.visible
  }
}
