// Sasuntsi David: the station beside the railway. One platform in the open air under a roof
// of raw concrete, all stars and hexagons, that stands on a single row of marble cups. The
// gate hall lies below, between and under the tracks, with the epic carved in tuff.
//
// −z looks to Shengavit (south), +z to the centre (north). +x is Sevan street, −x the
// railway. The glass doors, the escalators and the gate hall are at the north end.
import * as T from 'three'
import { metroParts } from './metroParts.js'
import { painted } from './outingKit.js'
import { concrete, dim, field, granite, inSight, laying, marble, repeated, soft, surroundings, tuff, under, wetFloor } from './metroOpen.js'
import { davidGate, gate } from './metroDavidGate.js'

const { PI, abs, max, min, hypot, sqrt, sin, cos, floor } = Math
// The lattice: hexagons whose corners nearly touch, and between them triangles with a hole.
const row = 1, pitch = row / (sqrt(3) / 2), radius = 0.5, soffit = 4.2, hollow = 0.52
const bay = 12, edge = 5.05, beamIn = 5.2, lip = 3.5
const columns = [-42, -30, -18, -6, 6, 18, 30, 42]

// How far outside of the sunken rhombus a point lies. The rhombus reaches from column to
// column and its sides run along the ribs.
const outside = (x, z) => abs(x) * (sqrt(3) / 2) - min(z, bay - z) * 0.5

// The underside of the roof between two rows of z. rhombus: with the big sunken field.
// far: for bays in the distance, without the depth of the round holes.
function lattice(k, stuff, rows, { rhombus, phone, far = false }) {
  const p = [], n = [], idx = [], deepP = [], deepN = [], deepI = []
  const face = (P, N, I, points, normal) => {
    const at = P.length / 3
    for (const [x, y, z] of points) P.push(x, y, z), N.push(...normal)
    // Seen from the side the normal points to.
    const [a, b, c] = points, ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]
    const good = (uy * vz - uz * vy) * normal[0] + (uz * vx - ux * vz) * normal[1] + (ux * vy - uy * vx) * normal[2] > 0
    for (let i = 1; i + 1 < points.length; i++) good ? I.push(at, at + i, at + i + 1) : I.push(at, at + i + 1, at + i)
  }
  const down = [0, -1, 0], corner = (cx, cz, a, r = radius) => [cx + r * cos((a * PI) / 180), cz + r * sin((a * PI) / 180)]
  const open = (x, z) => abs(x) < beamIn + 0.1 && z > 0.5 && z < rows - 0.5 && (!rhombus || outside(x, z) > 0.9)
  for (let j = 0; j <= rows; j++) for (let i = -6; i <= 6; i++) {
    const x = (i + (j % 2) / 2) * pitch, z = j * row
    if (abs(x) > beamIn + 0.6) continue
    const ring = (r, y) => [0, 60, 120, 180, 240, 300].map((a) => { const [u, v] = corner(x, z, a, r); return [u, y, v] })
    if (!open(x, z)) {
      if ((!rhombus || outside(x, z) > -0.2) && z > 0.1 && z < rows - 0.1) face(p, n, idx, ring(radius, soffit), down)
    } else {
      const lo = ring(radius, soffit), mid = ring(radius * 0.93, soffit + hollow * 0.45), hi = ring(radius * 0.85, soffit + hollow)
      for (let q = 0; q < 6; q++) {
        const s = (q + 1) % 6, a = ((q + 0.5) * PI) / 3, out = [-cos(a) * 0.98, -0.2, -sin(a) * 0.98]
        if (far) {
          face(deepP, deepN, deepI, [lo[q], lo[s], hi[s], hi[q]], out)
          continue
        }
        face(deepP, deepN, deepI, [lo[q], lo[s], mid[s], mid[q]], out)
        face(deepP, deepN, deepI, [mid[q], mid[s], hi[s], hi[q]], out)
      }
      face(deepP, deepN, deepI, hi, down)
    }
    if (j === rows) continue
    // The two triangles between this row and the next.
    for (const [cx, cz, around] of [
      [x + pitch / 2, z + row / 3, [[x, z, 0], [x + pitch, z, 180], [x + pitch, z, 120], [x + pitch / 2, z + row, 300], [x + pitch / 2, z + row, 240], [x, z, 60]]],
      [x, z + (row * 2) / 3, [[x - pitch / 2, z + row, 300], [x, z, 120], [x, z, 60], [x + pitch / 2, z + row, 240], [x + pitch / 2, z + row, 180], [x - pitch / 2, z + row, 0]]],
    ]) {
      if (abs(cx) > beamIn || (rhombus && outside(cx, cz) < 0)) continue
      const points = around.map(([a, b, c]) => { const [u, v] = corner(a, b, c); return [u, soffit, v] })
      if (cz < 0.6 || cz > rows - 0.6 || (rhombus && outside(cx, cz) < 0.4)) {
        face(p, n, idx, points, down)
        continue
      }
      // A flat piece with a round hole: once the seat of a lamp.
      const sides = far ? 4 : phone ? 6 : 9, r = 0.092, hole = Array.from({ length: sides }, (_, i) => [cx + r * cos((i * 2 * PI) / sides), cz + r * sin((i * 2 * PI) / sides)])
      const all = [...points.map(([u, , v]) => ({ u, v, a: Math.atan2(v - cz, u - cx), out: true })), ...hole.map(([u, v]) => ({ u, v, a: Math.atan2(v - cz, u - cx), out: false }))].sort((s, t) => s.a - t.a)
      let o = all.filter((q) => q.out).at(-1), h = all.filter((q) => !q.out).at(-1)
      for (const q of all) {
        face(p, n, idx, [[o.u, soffit, o.v], [h.u, soffit, h.v], [q.u, soffit, q.v]], down)
        q.out ? (o = q) : (h = q)
      }
      if (phone || far) face(deepP, deepN, deepI, hole.map(([u, v]) => [u, soffit, v]), down)
      else {
        for (let q = 0; q < sides; q++) {
          const s = (q + 1) % sides, a = ((q + 0.5) * 2 * PI) / sides
          face(deepP, deepN, deepI, [[hole[q][0], soffit, hole[q][1]], [hole[s][0], soffit, hole[s][1]], [hole[s][0], soffit + 0.2, hole[s][1]], [hole[q][0], soffit + 0.2, hole[q][1]]], [-cos(a), 0, -sin(a)])
        }
        face(deepP, deepN, deepI, hole.map(([u, v]) => [u, soffit + 0.2, v]), down)
      }
    }
  }
  for (const [P, N, I, colour] of [[p, n, idx, '#98938a'], [deepP, deepN, deepI, '#8a857c']]) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(N, 3))
    g.setIndex(I)
    k.add(stuff, g, 0, 0, 0, { colour, size: 2 })
  }
}

export default async function david({ heap, paint, plan, group, crowd, stage, phone, stop, track, light = {}, step }) {
  const night = (light.evening ?? 0) > 0.5, winter = !!light.winter
  const parts = metroParts({ paint, plan, group, stop }), m = parts.materials
  const set = { granite: granite(), marble: marble(), tuff: tuff() }
  const raw = paint.lit({ map: concrete(), roughness: 0.93, mirror: 0.3 }), cup = paint.lit({ map: set.marble.map, roughness: 0.42, mirror: 0.7 }), red = paint.lit({ map: set.tuff.map, roughness: 0.9, mirror: 0.25 })
  const ground = wetFloor(paint, set.granite.map, { near: 0.96, far: 0.66 }), stone = paint.lit({ map: set.granite.map, roughness: 0.3, mirror: 0.7 })
  // Carved figures: finer than a wall, without its joints.
  const figure = paint.lit({ map: painted(256, 256, (g, w, h) => {
    g.fillStyle = '#e4ddd6'
    g.fillRect(0, 0, w, h)
    for (let i = 0; i < 1500; i++) {
      g.fillStyle = ['rgba(90,50,34,.2)', 'rgba(255,246,232,.25)', 'rgba(70,40,28,.16)'][i % 3]
      g.fillRect((i * 61.7) % w, (i * 97.3) % h, 1 + (i % 3) * 0.7, 1 + (i % 2))
    }
  }), roughness: 0.85, mirror: 0.2 })
  await step(0.08)

  // The way to the sun in the frame of this hall.
  const sun = new T.Vector3(...(light.sun ?? [0.51, 0.62, 0.6])).normalize().transformDirection(new T.Matrix4().extractRotation(group.matrix).invert())
  // Under the straight edge of the roof the sun reaches this far in.
  const sunny = night || sun.x > -0.05 ? null : -5.6 - ((lip + 0.05) * sun.x * -1) / -sun.y
  const upper = new T.Group(), shaft = new T.Group(), lower = new T.Group(), twins = []
  group.add(upper, shaft, lower)

  // Daylight comes from both sides: the bright sky low over the fences, and what the ground
  // throws back up at the ceiling. The sunny strip on the floor lights the roof as well.
  function daylight(k) {
    const long = { long: 130, ry: PI / 2 }
    if (night) {
      for (const s of [-1, 1]) k.lamp(s * 13, 5, 0, { ...long, power: 1.6, colour: 0x7f93bd, reach: 40 })
      return
    }
    for (const s of [-1, 1]) {
      k.lamp(s * 15, 6.5, 0, { ...long, power: s < 0 ? 19 : 15, colour: s < 0 ? 0xf2f4ff : 0xeef3f0, reach: 48 })
      k.lamp(s * 9, -2.2, 0, { ...long, power: s < 0 ? 8 : 5, colour: s < 0 ? 0xfff0dc : 0xeef0e0, reach: 34 })
    }
    if (sunny !== null) k.lamp((sunny - edge) / 2, -0.2, 0, { ...long, power: 0.6, colour: 0xffe8cc, reach: 12 })
  }
  const soft_ = night ? 0x23252b : 0x4c4b49

  // ------------------------------------------------------------ the roof, one bay of it
  const bays = columns.slice(0, -1).map((z) => [0, 0, z]), pieces = []
  // Tubes along the four sides of a rhombus, from the column at 0 to the one at 12.
  const tubes = []
  for (const s of [-1, 1]) for (const end of [0, 1]) for (let i = 0; i < 5; i++) {
    const t = (i + 0.72) / 5.6, off = 0.46, x = s * (3.464 * t - off * 0.866), z = 6 * t + off * 0.5
    tubes.push([x, end ? bay - z : z, (end ? 1 : -1) * s * (PI / 3)])
  }
  function lit(k, from, to) {
    // The lamps of the neighbours count too.
    if (night) for (let b = from; b <= to; b++) for (const s of [-1, 1]) for (const end of [0, 1]) {
      const x = s * 1.6, z = (end ? 9.1 : 2.9) + b * bay
      k.lamp(x, soffit - 0.12, z, { long: 5.4, ry: (end ? 1 : -1) * s * (PI / 3), power: 1.5, colour: 0xe9f1ff, reach: 14 })
    }
  }
  const hollowDark = (x, y) => (y > soffit + 0.02 ? 1 - 0.62 * soft(0, hollow, y - soffit) : 1)
  const roof = []
  // A bay with its rhombus, finely worked and, for the distance, simply worked.
  for (const far of [false, true]) {
    const k = heap({ seed: 11 })
    daylight(k)
    lit(k, -1, 1)
    lattice(k, raw, 12, { rhombus: true, phone, far })
    await step(far ? 0.18 : 0.14)
    // The four beams round the rhombus, and the plain field over it.
    for (const s of [-1, 1]) for (const end of [0, 1]) {
      const a = (end ? 1 : -1) * s * (PI / 3)
      k.into(s * (1.732 - 0.05 * 0.866), 0, (end ? 9 : 3) + (end ? -1 : 1) * 0.025, a)
      k.box(raw, 0, soffit + 0.2, 0, 7.0, 1.0, 0.62, { colour: '#9b968c', size: 2, cut: phone || far ? 2 : 0.8 })
      k.out()
    }
    field(k, raw, [-3.6, soffit + 0.6, 12], [-3.6, soffit + 0.6, 0], [3.6, soffit + 0.6, 0], [3.6, soffit + 0.6, 12], { colour: '#7a746a', size: 3 })
    for (const [x, z, a] of tubes) {
      k.box(m.gloss, x, soffit - 0.06, z, 1.2, 0.07, 0.11, { colour: '#d9d8d2', ry: a, cut: 3 })
      k.box(m.gloss, x, soffit - 0.12, z, 1.14, 0.035, 0.04, { colour: night ? '#f2f6ff' : '#e6e8ea', ry: a, cut: 3, glow: night ? 4.5 : 0 })
    }
    const row = repeated(upper, dim(k.done(null, { ambient: soft_, corners: false }), hollowDark, [raw]), bays)
    pieces.push(row)
    far ? (roof[0].far = [row]) : roof.push({ places: bays, fine: [row], near: 19, middle: 6, round: 11 })
    await step(far ? 0.22 : 0.16)
  }
  // Both ends of the roof have no rhombus.
  for (const far of [false, true]) {
    const k = heap({ seed: 12 })
    daylight(k)
    if (night) k.lamp(0, soffit - 0.3, 3, { power: 2.4, colour: 0xe9f1ff, reach: 13 })
    lattice(k, raw, 8, { rhombus: false, phone, far })
    const places = [[0, 0, 42], [0, 0, -50]], row = repeated(upper, dim(k.done(null, { ambient: soft_, corners: false }), hollowDark, [raw]), places)
    pieces.push(row)
    far ? (roof[1].far = [row]) : roof.push({ places, fine: [row], near: 19, middle: 4, round: 10 })
    await step(far ? 0.28 : 0.26)
  }

  // ------------------------------------------------------------ a column with its two arms
  {
    const k = heap({ seed: 13 }), lay = laying(k, cup, set.marble, 3), tones = ['#a9a79d', '#a3a19a', '#adaaa0', '#9a9994', '#8f8f8c', '#a6a297', '#b1aea4', '#a5a39b']
    daylight(k)
    lit(k, -1, 0)
    // Six corners at a height: narrow at the foot, wide at the shoulder, narrow again above.
    const ring = (y) => {
      const t = y < shoulder ? y / shoulder : 1 - (y - shoulder) / (soffit - shoulder), w = y < shoulder ? 0.53 + 0.42 * t : 0.62 + 0.33 * t, d = y < shoulder ? 0.42 + 0.1 * t : 0.52, f = 0.4
      return [[w, 0], [f, d], [-f, d], [-w, 0], [-f, -d], [f, -d]]
    }
    const shoulder = 3.28, heights = [0.17, 0.6, 1.04, 1.48, 1.93, 2.38, 2.83, shoulder, 3.74, 4.2]
    for (let h = 0; h + 1 < heights.length; h++) {
      const y0 = heights[h], y1 = heights[h + 1], a = ring(y0), b = ring(y1)
      for (let q = 0; q < 6; q++) {
        const s = (q + 1) % 6, wide = hypot(b[q][0] - b[s][0], b[q][1] - b[s][1]), cut = wide > 0.62 ? [0, 0.36 + 0.28 * lay.roll(), 1] : [0, 1]
        const at = (r, y, t) => [r[s][0] + (r[q][0] - r[s][0]) * t, y, r[s][1] + (r[q][1] - r[s][1]) * t]
        for (let i = 0; i + 1 < cut.length; i++) lay.piece(tones[floor(lay.roll() * tones.length)], at(a, y0, cut[i]), at(a, y0, cut[i + 1]), at(b, y1, cut[i + 1]), at(b, y1, cut[i]))
      }
    }
    lay.done()
    // The foot of red granite.
    const foot = ring(0.17).map(([x, z]) => [x * 1.07, z * 1.07])
    for (let q = 0; q < 6; q++) {
      const s = (q + 1) % 6
      field(k, stone, [foot[s][0], 0, foot[s][1]], [foot[q][0], 0, foot[q][1]], [foot[q][0], 0.18, foot[q][1]], [foot[s][0], 0.18, foot[s][1]], { colour: '#7d5247', size: 1.2 })
      field(k, stone, [foot[s][0], 0.18, foot[s][1]], [foot[q][0], 0.18, foot[q][1]], [ring(0.17)[q][0], 0.18, ring(0.17)[q][1]], [ring(0.17)[s][0], 0.18, ring(0.17)[s][1]], { colour: '#7d5247', size: 1.2 })
    }
    // The arms: deep at the column, their underside rises to the edge of the roof.
    const cut = phone ? 2 : 0.7, z = 0.45, tint = { colour: '#9c978d', size: 2, cut }
    for (const s of [-1, 1]) {
      const A = [s * 0.5, 3.3], B = [s * 5.25, 3.74]
      const front = (zz) => (zz > 0 === s > 0 ? [[A[0], A[1], zz], [B[0], B[1], zz], [B[0], soffit + 0.05, zz], [A[0], soffit + 0.05, zz]] : [[B[0], B[1], zz], [A[0], A[1], zz], [A[0], soffit + 0.05, zz], [B[0], soffit + 0.05, zz]])
      field(k, raw, ...front(z), tint)
      field(k, raw, ...front(-z), tint)
      const [a, b] = s > 0 ? [A, B] : [B, A]
      field(k, raw, [a[0], a[1], -z], [b[0], b[1], -z], [b[0], b[1], z], [a[0], a[1], z], tint)
    }
    k.shade(0, 1.6, 0, 1.1, 3.2, 0.8)
    // Loudspeakers at the shoulders.
    for (const s of [-1, 1]) {
      k.rod(m.gloss, s * 1.0, 3.5, 0.5, s * 1.1, 3.42, 0.66, 0.07, { colour: '#4b4a48', r1: 0.13, sides: 8 })
      k.box(m.gloss, s * 0.98, 3.54, 0.48, 0.05, 0.12, 0.1, { colour: '#4b4a48', cut: 3 })
    }
    const piece = k.done(null, { ambient: soft_ })
    const all = repeated(upper, piece, columns.map((z) => [0, 0, z]))
    pieces.push(all)
    if (!phone) twins.push(under(upper, all))
    roof.push({ places: columns.map((z) => [0, 0, z]), fine: phone ? [all] : [all, twins.at(-1)], round: 2.2 })
    await step(0.34)
  }

  // ------------------------------------------------------------ the floor
  const greys = ['#616467', '#5a5d61', '#686b6e', '#54575b', '#636463'], reds = ['#80564b', '#774d44', '#885f53', '#71483f'], pales = ['#97968f', '#8f8e89', '#9d9c95']
  const stones = { grey: greys, red: reds, pale: pales, line: ['#e2bd12'] }
  const pick = (name, roll) => stones[name][floor(roll() * stones[name].length)], warm = new T.Color(1.12, 1, 0.84)
  const inSun = (name, roll) => '#' + new T.Color(pick(name, roll)).multiply(warm).getHexString()
  // Red bands: a line from column to column that opens into a meander on both sides.
  const bands = [[-0.15, 0.15, -6, 6]]
  for (const s of [-1, 1]) {
    // Turned by half a turn from one side of the column to the other.
    const add = (x0, x1, z0, z1) => bands.push(s > 0 ? [x0, x1, z0, z1] : [-x1, -x0, -z1, -z0])
    add(-2.4, -0.15, 1.8, 2.1)
    add(-2.4, -2.1, 1.8, 4.5)
    add(-2.4, -0.6, 4.2, 4.5)
    add(-0.9, -0.6, 2.7, 4.5)
    add(-1.65, -0.6, 2.7, 3)
    add(-1.65, -1.35, 2.7, 3.6)
    add(0.15, 1.8, 3.3, 3.6)
    add(1.5, 1.8, 1.8, 3.6)
    add(1.5, 3, 1.8, 2.1)
    add(2.7, 3, 1.8, 6)
  }
  const isRed = (x, z) => bands.some(([a, b, c, d]) => x > a && x < b && z > c && z < d)
  const plain = (x, z) => (isRed(x, z) ? 'red' : 'grey')
  // Only the middle is a mirror: under the edge lies the contact rail.
  function paving(lay, rim, z0, z1, tone, glow) {
    const strip = (x0, x1, how, to = rim) => {
      const cut = sunny !== null && sunny > x0 && sunny < x1 ? [x0, sunny, x1] : [x0, x1]
      for (let i = 0; i + 1 < cut.length; i++) {
        const lit = sunny !== null && (cut[i] + cut[i + 1]) / 2 < sunny
        if (lit !== glow) continue
        to.floor(cut[i], cut[i + 1], z0, z1, 0, { paint: lit ? inSun : pick, ...how })
      }
    }
    for (const s of [-1, 1]) {
      const side = (a, b, how) => strip(min(s * a, s * b), max(s * a, s * b), how)
      side(4.55, edge, { long: 1, deep: 0.5, along: true, tone: () => 'pale' })
      side(4.44, 4.55, { long: 1.4, deep: 0.11, along: true, tone: () => 'line' })
      side(4.05, 4.44, { long: 0.6, deep: 0.39, along: true, tone: () => 'red' })
    }
    strip(-4.05, 4.05, { tone }, lay)
  }
  const sunOn = night ? 0 : 2.2
  {
    const k = heap({ seed: 14 }), lay = laying(k, ground, set.granite, 9), rim = laying(k, stone, set.granite, 19)
    daylight(k)
    lit(k, -1, 0)
    for (const glow of sunny === null ? [false] : [false, true]) {
      paving(lay, rim, -6, 6, plain, glow)
      lay.done(glow ? sunOn : 0)
      rim.done(glow ? sunOn : 0)
    }
    k.shade(0, 1.6, 0, 1.0, 3.2, 0.8)
    pieces.push(repeated(upper, k.done(null, { ambient: soft_ }), columns.map((z) => [0, 0, z])))
    await step(0.42)
  }

  // ------------------------------------------------------------ along the whole platform
  const L = 50
  {
    const k = heap({ seed: 15 }), lay = laying(k, ground, set.granite, 10), rim = laying(k, stone, set.granite, 20), band = laying(k, red, set.tuff, 4)
    daylight(k)
    if (night) for (let z = -44; z <= 44; z += 11) k.lamp(0, soffit - 0.3, z, { power: 1.5, colour: 0xe9f1ff, reach: 12 })
    for (const [a, b] of [[-L, -48], [48, L]]) {
      for (const glow of sunny === null ? [false] : [false, true]) {
        paving(lay, rim, a, b, () => 'grey', glow)
        lay.done(glow ? sunOn : 0)
        rim.done(glow ? sunOn : 0)
      }
    }
    const tuffs = ['#c0664a', '#b55c42', '#ca7252', '#a8533d', '#bb6a4f', '#b0583f']
    const rust = (roll) => tuffs[floor(roll() * tuffs.length)]
    for (const s of [-1, 1]) {
      // The edge of the roof: smooth concrete inside, a leaning band of tuff outside.
      const cut = { cut: phone ? 3 : 1.5, size: 2, colour: '#a09b91' }
      const pts = [[beamIn, soffit + 0.7], [beamIn + 0.1, lip + 0.05], [5.56, lip]]
      for (let i = 0; i < 2; i++) {
        const [a, b] = [pts[i], pts[i + 1]], P = (q, z) => [s * q[0], q[1], z]
        s > 0 ? field(k, raw, P(a, L), P(a, -L), P(b, -L), P(b, L), cut) : field(k, raw, P(a, -L), P(a, L), P(b, L), P(b, -L), cut)
      }
      band.wall(s > 0 ? [5.56, L] : [-5.56, -L], s > 0 ? [5.56, -L] : [-5.56, L], lip, 5.35, { long: 1.1, high: 0.46, shade: rust, lean: 0.36 })
      field(k, raw, ...(s > 0 ? [[5.2, 5.36, L], [5.94, 5.36, L], [5.94, 5.36, -L], [5.2, 5.36, -L]] : [[-5.94, 5.36, L], [-5.2, 5.36, L], [-5.2, 5.36, -L], [-5.94, 5.36, -L]]), { cut: 8, size: 3, colour: '#8d8d88' })
      // The side of the platform: a thick slab, and dark concrete that stands back.
      const F = (x, y0, y1, colour, a = -L - 15, b = L + 17) => (s > 0 ? field(k, raw, [x, y0, b], [x, y0, a], [x, y1, a], [x, y1, b], { colour, cut: 4 }) : field(k, raw, [-x, y0, a], [-x, y0, b], [-x, y1, b], [-x, y1, a], { colour, cut: 4 }))
      F(edge, -0.26, 0, '#a5a099')
      F(4.86, -1.7, -0.2, '#6c675f')
    }
    // The flat roof.
    field(k, raw, [-5.4, 5.3, L], [5.4, 5.3, L], [5.4, 5.3, -L], [-5.4, 5.3, -L], { cut: 12, size: 3, colour: '#8d8d88' })
    band.done()
    k.done(upper, { ambient: soft_, corners: false })
    await step(0.5)
  }
  plan.floor(0, 0, edge * 2, L * 2)
  for (const z of columns) {
    plan.wall(0, z, 1.0, 0.86, { h: 2.0 })
    plan.wall(0, z, 1.9, 1.0, { y: 2.0, h: 3 })
  }

  // ------------------------------------------------------------ what lies under the shine
  if (!phone) {
    // The roof and the bright strips of sky, once more upside down.
    const k = heap({ seed: 16 }), sky = night ? '#0c1220' : '#dfe6ee', green = night ? '#070a0c' : winter ? '#8c8f86' : '#77885c', roofed = night ? '#26272a' : '#38342d'
    field(k, m.gloss, [-edge, -soffit - 0.2, L], [edge, -soffit - 0.2, L], [edge, -soffit - 0.2, -L], [-edge, -soffit - 0.2, -L], { colour: night ? '#3a3b3e' : '#4b463d', cut: 6, glow: night ? 0.5 : 0.75 })
    const view = paint.lit({ map: painted(64, 128, (g, w, h) => {
      const q = g.createLinearGradient(0, 0, 0, h)
      for (const [at, colour] of [[0, green], [0.18, green], [0.34, sky], [0.7, sky], [0.74, roofed], [1, roofed]]) q.addColorStop(at, colour)
      g.fillStyle = q
      g.fillRect(0, 0, w, h)
    }) })
    for (const s of [-1, 1]) {
      const x = s * 4.06, g = new T.PlaneGeometry(L * 2, soffit)
      k.add(view, g, x, -soffit / 2 - 0.02, 0, { ry: (-s * PI) / 2, glow: night ? 0.8 : 1.5 })
    }
    if (night) for (const z of columns.slice(0, -1)) for (const [x, dz, a] of tubes) k.box(m.gloss, x, -soffit + 0.1, z + dz, 1.14, 0.04, 0.09, { colour: '#f2f6ff', ry: a, cut: 3, glow: 5 })
    k.done(upper, { corners: false })
    await step(0.52)
  }

  // ------------------------------------------------------------ what stands about
  const places = []
  {
    const k = heap({ seed: 17 }), band = laying(k, red, set.tuff, 18)
    daylight(k)
    if (night) for (let z = -46; z <= 44; z += 10) k.lamp(0, soffit - 0.3, z, { power: 1.6, colour: 0xe9f1ff, reach: 11 })
    const rust = (roll) => ['#ab6350', '#a15947', '#b46e58', '#965140'][floor(roll() * 4)]
    // The south house: white panels and windows of a hall that never opened, tuff above it.
    const white = '#dcdcd6', S = -L
    for (const s of [-1, 1]) band.wall(s > 0 ? [edge, S] : [-edge, S - 15], s > 0 ? [edge, S - 15] : [-edge, S], 3.4, 7.4, { long: 1.2, high: 0.56, shade: rust })
    for (const s of [-1, 1]) band.wall(s > 0 ? [3.7, S - 0.6] : [-3.7, S - 15], s > 0 ? [3.7, S - 15] : [-3.7, S - 0.6], -0.1, 3.45, { long: 0.9, high: 0.46, shade: rust })
    band.wall([-edge, S], [edge, S], 5.3, 7.4, { long: 1.2, high: 0.56, shade: rust })
    band.wall([edge, S - 15], [-edge, S - 15], -1.7, 7.4, { long: 1.2, high: 0.56, shade: rust })
    band.wall([3.3, S + 0.02], [3.75, S + 0.02], 0, 3.6, { long: 0.6, high: 0.46, shade: rust })
    band.wall([-3.75, S + 0.02], [-3.3, S + 0.02], 0, 3.6, { long: 0.6, high: 0.46, shade: rust })
    band.done()
    field(k, raw, [-edge, 3.4, S - 15], [edge, 3.4, S - 15], [edge, 3.4, S], [-edge, 3.4, S], { colour: '#8f8a80', cut: 3 })
    field(k, raw, [-edge, 0, S], [edge, 0, S], [edge, 0, S - 15], [-edge, 0, S - 15], { colour: '#76736c', cut: 3 })
    k.box(m.gloss, 0, 2.1, S - 0.02, 6.6, 4.2, 0.06, { colour: white, cut: 1.5 })
    for (let i = 0; i <= 6; i++) k.box(m.gloss, -3.3 + i * 1.1, 2.1, S + 0.03, 0.06, 4.2, 0.06, { colour: '#f0f0ec', cut: 3 })
    for (const y of [0.05, 1.0, 2.15, 3.2]) k.box(m.gloss, 0, y, S + 0.03, 6.6, 0.06, 0.06, { colour: '#f0f0ec', cut: 3 })
    for (const i of [0, 1, 3, 4]) for (const [y, h] of [[1.58, 1.05], [2.68, 0.95]]) k.box(m.stone, -2.75 + i * 1.1, y, S + 0.02, 1.0, h, 0.03, { colour: y < 2 ? '#4d5758' : '#69777a', cut: 3 })
    k.rod(m.metal, -1.1 + 1.0, 1.0, S + 0.08, -1.1 + 1.0, 1.16, S + 0.08, 0.02, { colour: '#77756f' })
    plan.wall(0, S - 0.2, 7.5, 0.5, { h: 4.2 })
    // Narrow ways past it, closed for passengers by a low gate.
    for (const s of [-1, 1]) {
      for (let i = 0; i < 9; i++) k.box(m.metal, s * (3.85 + i * 0.14), 0.52, S - 0.3, 0.035, 0.98, 0.02, { colour: '#6d4a3a', cut: 2 })
      for (const y of [0.16, 0.92]) k.box(m.metal, s * 4.4, y, S - 0.3, 1.22, 0.05, 0.03, { colour: '#6d4a3a', cut: 2 })
      plan.wall(s * 4.4, S - 0.3, 1.4, 0.5, { h: 1.2, clear: true })
    }
    // Benches between the columns, along the platform, with people on some of them.
    for (const [x, z, yaw] of [[1.5, 36, PI / 2], [-1.5, 24, -PI / 2], [1.5, 12, PI / 2], [-1.5, 0.8, -PI / 2], [1.5, -12, PI / 2], [-1.5, -24, -PI / 2], [0, -36, 0]]) places.push(...parts.bench(k, { x, z, yaw, kind: 'wood', w: 1.8 }).seats)
    parts.vending(k, { x: 0, z: 27.8, yaw: 0, kind: 'dark' })
    parts.vending(k, { x: 0.1, z: -16.2, yaw: PI, kind: 'red' })
    parts.bin(k, { x: 3.6, z: 48.9, kind: 'wood' })
    parts.bin(k, { x: 0.9, z: -19.4, kind: 'wood' })
    // The dry fountain: a thin post on the middle line.
    k.box(m.wood, 0, 0.5, -26.2, 0.2, 1, 0.2, { colour: '#5d4436', cut: 1 })
    k.box(m.metal, 0, 1.01, -26.2, 0.17, 0.02, 0.17, { colour: '#9a968c', cut: 1 })
    plan.wall(0, -26.2, 0.24, 0.24, { h: 1.1, clear: true })
    // Where the trains go, the time, and plates on the columns.
    for (const [z, yaw] of [[33, 0], [-9, PI], [-33, PI]]) parts.directions?.(k, { x: 0, y: 2.95, z, yaw, w: 2.1, h: 0.95, hang: 0.75 })
    for (const [x, z] of [[2.9, 21], [-2.9, 9], [2.9, -3], [-2.9, -21]]) parts.hanging(k, { x, y: 3.0, z, yaw: x > 0 ? 0 : PI, w: 1.6, h: 0.62, hang: 0.9, draw: poster(z), key: 'poster' + z, glow: night ? 1 : 0.75 })
    parts.clock(k, { x: 3.9, y: 3.0, z: S + 0.5, yaw: PI, dir: 1, h: 0.24, second: true, hang: 1.0 })
    parts.clock(k, { x: -3.9, y: 3.0, z: 48.6, yaw: 0, dir: -1, h: 0.24, second: true, hang: 1.0 })
    for (const z of columns) parts.plate(k, { x: 0, y: 1.72, z: z - 0.47, yaw: 0, kind: 'noSmoking' })
    k.done(upper, { ambient: soft_, corners: false })
    await step(0.54)
  }

  const seen = inSight(upper, roof)
  const env = surroundings(stage.renderer, [ground, stone, cup, m.metal, m.gloss, m.stone].filter(Boolean), (g, w, h) => {
    g.fillStyle = night ? '#15171c' : '#4a453c'
    g.fillRect(0, 0, w, h)
    g.fillStyle = night ? '#1a1c20' : '#5e5f60'
    g.fillRect(0, h / 2, w, h / 2)
    for (const c of [w / 4, (w * 3) / 4]) {
      const q = g.createLinearGradient(0, h * 0.3, 0, h * 0.53)
      q.addColorStop(0, night ? '#131a2a' : '#eef3fa')
      q.addColorStop(0.75, night ? '#0d1119' : '#dfe5e6')
      q.addColorStop(1, night ? '#0a0c0e' : '#8d967a')
      g.fillStyle = q
      g.fillRect(c - w * 0.2, h * 0.33, w * 0.4, h * 0.2)
    }
    if (night) {
      g.fillStyle = '#ffffff'
      for (let i = 0; i < 8; i++) g.fillRect(i * 32 + 8, h * 0.2, 14, 3)
    }
  })

  const below = await davidGate({ heap, paint, plan, shaft, lower, crowd, parts, phone, set, stuff: { red, cup, stone, raw, figure }, night, daylight, step })

  // People: some wait, some sit, one or two are on their way. Nobody stands where you arrive.
  const seatAt = (z, i = 0) => places.filter((q) => abs(q.z - z) < 1.3)[i]
  const folk = [
    { x: 3.2, z: 27, yaw: PI / 2, pose: 'phone', style: 3, face: 8, shirt: 0x2f3b4c },
    { ...seatAt(24), style: 7, face: 4, shirt: 0x6b4a4a, name: 'an old lady', lines: [['Գնացքը հիմա կգա, բալես։', 'The train will be here in a moment, dear.'], ['Այս տանիքի տակ միշտ քամի է։', 'There is always a wind under this roof.']] },
    { ...seatAt(12, 1), style: 4, face: 13, shirt: 0x37424a },
    { x: -3.1, z: 6.4, yaw: -PI / 2, pose: 'stand', style: 8, face: 14, shirt: 0x7c7263 },
    { x: 2.7, z: -5.2, yaw: 2.6, pose: 'chat', style: 9, face: 1, shirt: 0x5b6a5a }, { x: 3.4, z: -6.1, yaw: -0.5, pose: 'chat', style: 0, face: 3, shirt: 0x8b8f96 },
  ].concat(phone ? [] : [
    { ...seatAt(-12), style: 6, face: 15, shirt: 0x54463c }, { x: -2.9, z: -29, yaw: -PI / 2, pose: 'phone', style: 5, face: 2, shirt: 0x9a9384 },
    { x: 2.3, z: 10, yaw: 0, style: 6, face: 8, shirt: 0x3a4a5e, path: [[2.4, -32], [2.0, 30]], speed: 1.2 },
  ])
  for (const q of folk) crowd.add(q).up = true
  const hall = [{ ...below.seat, style: 1, face: 11, shirt: 0x26324a, name: 'the attendant', lines: [['Քարտը մոտեցրեք ու անցեք։', 'Hold your card to the gate and go through.'], ['Զգույշ, շարժասանդուղքը նոր է, արագ է գնում։', 'Careful, the escalator is new and runs fast.']] }]
  if (!phone) hall.push({ x: -3.5, z: 79.9, yaw: -PI / 2, y: gate.deep, style: 9, face: 3, shirt: 0x7d5a63 }, { x: 3.0, z: 81, y: gate.deep, yaw: PI / 2, style: 3, face: 14, shirt: 0x4b5358, path: [[3.0, 84.4], [10.4, 84.0], [2.6, 84.4], [-10.6, 84.0]], speed: 1.15 }, { x: 10.6, z: 86.2, y: gate.deep, yaw: 0, pose: 'phone', style: 4, face: 12, shirt: 0x6a4f38 })
  for (const q of hall) crowd.add(q).up = false
  const doors = [{ x: gate.end - 1.4, z: 84.5, y: gate.deep, yaw: -PI / 2 }, { x: -gate.end + 1.4, z: 84.5, y: gate.deep, yaw: PI / 2 }]
  return {
    entry: doors[0],
    entries: doors,
    platform: { x: 3.0, z: 38.5, yaw: 0 },
    exits: [
      { ...doors[0], x: gate.end - 0.7, r: 1.9, gate: 0, text: 'Go up to Sevan Street' },
      { ...doors[1], x: -gate.end + 0.7, r: 1.9, gate: 1, text: 'Go up to the railway station' },
    ],
    below: (p) => p.y < -3.4,
    lens: (p) => (p.y < -0.6 ? { back: 2.5, up: 1.66, side: 0.4, fov: 62 } : { back: 2.9, up: 1.68, side: 0.5, fov: 60 }),
    sky: night ? { hemisphere: [0xe4ebf8, 0x5c5c62, 1.7], sun: [0xeaf1ff, 0.7, 0.15, 0.95, 0.2] } : { hemisphere: [0xe9f0f8, 0x9a9080, 2.6], sun: [0xffe9c8, 0.7, ...(light.sun ?? [0.51, 0.62, 0.6])] },
    where: () => [stop.hy, stop.name, 'YEREVAN METRO'],
    update(dt, t, you, tables) {
      // What nobody can see from where you are is not drawn.
      upper.visible = you.y > -3.4
      lower.visible = you.y < -0.5 || you.z > 48
      below.card.visible = !upper.visible
      if (upper.visible) seen.look(stage.camera)
      for (const q of crowd.people) q.hidden = q.up === undefined ? false : !(q.up ? upper : lower).visible
      parts.update(dt, t, you, tables)
    },
    dispose() {
      for (const q of [...pieces, ...twins]) q.free()
      env.dispose()
    },
  }
}

// Quiet posters under the roof: places of the city, no real companies.
const poster = (n) => (g, W, H) => {
  const [a, b, hy, en] = [['#1f8a92', '#e07a2c', 'ՍԱՍՈՒՆՑԻ ԴԱՎԻԹ', 'The epic lives on'], ['#2f5f8a', '#e8b23a', 'ՍԵՎԱՆ', 'One hour from here'], ['#7a2f3a', '#e9dcc0', 'ՄԱՏԵՆԱԴԱՐԱՆ', 'Open Tuesday to Saturday'], ['#3f7a52', '#f0e2b0', 'ԾԻՐԱՆԻ ՇՈՒԿԱ', 'Fresh every morning']][abs(n) % 4]
  g.fillStyle = a
  g.fillRect(-9, -9, W + 18, H + 18)
  g.fillStyle = b
  g.beginPath()
  g.moveTo(W * 0.62, -9)
  g.lineTo(W + 9, -9)
  g.lineTo(W + 9, H + 9)
  g.lineTo(W * 0.46, H + 9)
  g.fill()
  g.fillStyle = '#fff'
  g.font = `700 ${H * 0.2}px "Noto Sans Armenian","Inter",sans-serif`
  g.fillText(hy, W * 0.06, H * 0.42, W * 0.5)
  g.font = `500 ${H * 0.13}px "Noto Sans Armenian","Inter",sans-serif`
  g.fillText(en, W * 0.06, H * 0.68, W * 0.46)
  g.beginPath()
  g.arc(W * 0.8, H * 0.5, H * 0.26, 0, 7)
  g.fill()
  g.fillStyle = a
  g.beginPath()
  g.arc(W * 0.8, H * 0.5, H * 0.17, 0, 7)
  g.fill()
}
