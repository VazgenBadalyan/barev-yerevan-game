// Barekamutyun, "Friendship", opened in 1981: two rows of white marble columns under long
// trays of hammered golden metal with tubes on their edge, a ceiling of stretched film in
// which those tubes break into wavy lines, and at the end of the hall two kneeling girls
// with bread and grapes. Up the escalators: a round gate hall under a honeycomb of plaster.
import * as T from 'three'
import { phone } from './engine.js'
import { escalatorSize, metroParts } from './metroParts.js'
import { painted } from './outingKit.js'
import { bays, granite, halos, mix, pane, plaster, polished, relight, relightSlowly, roomShine, shape, skin, soft } from './metroPylonKit.js'
import { besideStairs, doorRow, gleaming, oldMarble, prism, relief, slopeTubes, veinedBricks } from './metroColumnKit.js'
import friendship from './metroFriendship.json'

const { PI, abs, hypot, max, min, sin, cos, exp, floor, atan2, sqrt } = Math
const bay = 4.5, count = 22, half = 49.5
// The cut through the hall, x > 0: a row of columns, its tray on both sides, the film over
// the middle, a plaster vault over the track.
const row = 3.2, high = 3.08, edge = 7.05, wall = 10.45, marbleTop = 2.86, lamp = [2.235, 3.6]
const tray = [[3.02, 2.93], [2.5, 3.17], [2.41, 3.22], [2.36, 3.29], [2.25, 3.52]]
const film = [[2.38, 3.66], [1.7, 4.9], [0, 5.55]]
const filmAt = (x) => (x > film[1][0] ? mix(film[1][1], film[0][1], (x - film[1][0]) / (film[0][0] - film[1][0])) : mix(film[2][1], film[1][1], x / film[1][0]))
const across = ([x, y]) => [2 * row - x, y]
const vault = Array.from({ length: 19 }, (_, i) => {
  const q = mix(-1.263, PI / 2, i / 18)
  return [6.9 + (q < 0 ? 3.06 : 3.7) * sin(q), 3 + 2 * cos(q)]
})
// Tubes: two to a bay, dark over the columns. z counts from a column.
const lit = 1.5
const gap = `float gap(float z,float w){z=abs(mod(z+${(half - bay / 2).toFixed(2)},4.5)-2.25);z=2.25-z;w=max(w,.015);
return smoothstep(.74-w,.74+w,z)*(1.-.8*(1.-smoothstep(.03,.05+w*.5,2.25-z))*(1.-smoothstep(.02,.2,w)));}`
const inBay = (z) => z + half - bay * floor((z + half) / bay) - bay / 2

function lightOfHall() {
  const line = (list, more) => list.slice(1).map(([x1, y1], i) => ({ x0: list[i][0], y0: list[i][1], x1, y1, ...more }))
  const brass = { paint: [0.2, 0.15, 0.07] }, white = { paint: [0.74, 0.75, 0.71] }, stone = { paint: [0.5, 0.5, 0.43], pass: 0.72 }
  return prism({
    near: 0.55,
    walls: [
      { x0: 0, y0: 0, x1: 2.65, y1: 0, paint: [0.075, 0.08, 0.078], name: 'floor' }, { x0: 2.65, y0: 0, x1: edge, y1: 0, paint: [0.075, 0.08, 0.078], name: 'platform' },
      { x0: edge, y0: 0, x1: edge, y1: -1.3, paint: [0.05, 0.05, 0.05] }, { x0: edge, y0: -1.3, x1: wall, y1: -1.3, paint: [0.06, 0.055, 0.05] },
      { x0: wall, y0: -1.3, x1: wall, y1: 0, paint: [0.06, 0.06, 0.06] }, { x0: wall, y0: 0, x1: wall, y1: marbleTop, paint: [0.56, 0.56, 0.49], name: 'marble' },
      ...line([...vault].filter((_, i) => i % 3 === 0), white), { x0: 6.9, y0: 5.0, x1: 6.91, y1: 5.0, ...white, name: 'vault' },
      { ...line([film[0], film[1]], white)[0], name: 'side' }, { x0: film[1][0], y0: film[1][1], x1: 0, y1: film[2][1], paint: [0.44, 0.45, 0.41], name: 'middle' },
      { x0: 3.02, y0: 2.93, x1: 2.41, y1: 3.22, ...brass, name: 'under' }, { x0: 2.41, y0: 3.22, x1: 2.25, y1: 3.52, ...brass, name: 'lip' },
      ...line([tray[0], tray[2], tray[4]].map(across), brass), { x0: 3.02, y0: 2.76, x1: 3.38, y1: 2.76, paint: [0.12, 0.11, 0.09] },
      { x0: 2.72, y0: 0, x1: 2.72, y1: 2.98, ...stone, name: 'row' }, { x0: 3.68, y0: 0, x1: 3.68, y1: 2.98, ...stone, name: 'back' },
    ],
    lamps: [{ x: lamp[0], y: lamp[1], power: 1.22, colour: 0xf8f9f6 }, { x: 2 * row - lamp[0], y: lamp[1], power: 1.05, colour: 0xf8f9f6 }],
  })
}

// ------------------------------------------------------------------ one bay, x > 0
// A column is a long eight-sided post: narrow tips towards the hall and the platform, wide
// slanted flanks of two slabs, and at both sides a band behind a dark groove.
const half8 = [[-0.55, 0.085], [-0.17, 0.55], [-0.17, 0.5], [-0.13, 0.5], [-0.13, 0.565], [0.13, 0.565], [0.13, 0.5], [0.17, 0.5], [0.17, 0.55], [0.55, 0.085]]
function column(k, m) {
  const levels = phone ? [0, 0.4, 1.6, high] : [0, 0.12, 0.4, 0.9, 1.6, 2.3, 2.75, high]
  const face = (a, b, u0, u1, colour) => {
    for (const s of [-1, 1]) {
      const p = [row + a[0], a[1] * s], q = [row + b[0], b[1] * s], nz = s * (b[0] - a[0]), nx = -(b[1] - a[1])
      k.add(m.column, skin((u, v) => [mix(p[0], q[0], u), mix(0, high, v), mix(p[1], q[1], u)], 0, 0, { us: [0, 0.5, 1], vs: levels.map((y) => y / high), to: [nx, 0, nz], uv: (u, v) => [mix(u0, u1, u) / 6 + (s > 0 ? 0 : 0.5), v] }), 0, 0, 0, { colour })
    }
  }
  half8.slice(1).forEach((b, i) => {
    const a = half8[i], wide = i === 0 || i === 8, band = i === 4
    face(a, b, wide ? (i ? 2 : 0) : band ? 4.07 : 4.45, wide ? (i ? 4 : 2) : band ? 4.93 : 4.55, wide ? 0xffffff : band ? 0xe9e2d0 : 0x6d614b)
  })
  for (const s of [-1, 1]) k.add(m.column, skin((u, v) => [row + s * 0.55, mix(0, high, v), mix(-0.085, 0.085, u)], 1, 0, { vs: levels.map((y) => y / high), to: [s, 0, 0], uv: (u, v) => [(5.22 + 0.56 * u) / 6, v] }), 0, 0, 0, { colour: 0xf6f2e6 })
}
// The tray over the row: a dark belly, an edge that looks at the lamps across the hall, and
// folded thorns of metal where two sheets meet.
function trays(k, m, { metal, gloss }) {
  const sheets = 8, wide = bay / sheets, run = [0]
  tray.slice(1).forEach(([x, y], i) => run.push(run[i] + hypot(x - tray[i][0], y - tray[i][1])))
  for (const turn of [false, true]) {
    const at = turn ? across : (q) => q, to = turn ? 1 : -1
    // Belly and edge, each sheet a little bowed.
    for (let i = 0; i + 1 < tray.length; i++) {
      const a = at(tray[i]), b = at(tray[i + 1]), l = hypot(b[0] - a[0], b[1] - a[1]), n = [(-(b[1] - a[1]) / l) * (turn ? -1 : 1), ((b[0] - a[0]) / l) * (turn ? -1 : 1)], belly = i === 0
      k.add(m.brass, skin((u, v) => [mix(a[0], b[0], v), mix(a[1], b[1], v), (u - 0.5) * bay], phone ? 4 : 8, belly || i === 3 ? 2 : 1, { to: [n[0], n[1] || -1e-3, 0], uv: (u, v) => [u * bay, mix(run[i], run[i + 1], v)] }), 0, 0, 0, { colour: belly ? new T.Color(1.5, 1.32, 1.05) : new T.Color(1.6, 1.55, 1.4) })
    }
    // Thorns: they rise from the belly, are widest at the bend and end under the lamps.
    for (let s = 0; s < sheets; s++) {
      const z = (s + 0.5 - sheets / 2) * wide, w = 0.045, out = 0.06
      const p = [[2.78, 3.035, 0, 0], [2.405, 3.2, out, w], [2.345, 3.3, out, w * 0.8], [2.268, 3.49, 0.004, 0]].map(([x, y, o, q]) => [at([x - o * 0.75, y - o * 0.5]), at([x + 0.012, y + 0.006]), q])
      for (let i = 0; i < 3; i++) for (const e of [-1, 1]) {
        const [tip, foot, q] = p[i], [tip1, foot1, q1] = p[i + 1]
        k.add(m.brass, pane([[tip[0], tip[1], z], [foot[0], foot[1], z + e * q], [foot1[0], foot1[1], z + e * q1], [tip1[0], tip1[1], z]], { nu: 1, nv: 1, to: [to * 0.5, -0.4, e], uv: [[0.28, 0.7], [0.3, 0.72], [0.3, 0.75], [0.28, 0.75]] }), 0, 0, 0, { colour: i ? new T.Color(1.35, 1.2, 0.9) : new T.Color(1.1, 0.95, 0.72) })
      }
    }
    // The channel of the lamps: dark metal, two tubes and their rings.
    const [lx, ly] = at(lamp), [cx, cy] = at([2.335, 3.6])
    k.box(metal, cx, cy, 0, 0.1, 0.17, bay, { colour: 0x342d24, cut: bay })
    k.box(metal, at([2.262, 3.522])[0], 3.522, 0, 0.05, 0.022, bay, { colour: 0x4b4030, cut: bay })
    for (const s of [-1, 1]) {
      const z = s * (bay / 2 - lit / 2 - 0.02)
      k.rod(gloss, lx, ly, z - lit / 2 + 0.03, lx, ly, z + lit / 2 - 0.03, 0.043, { colour: 0xf4f9f2, glow: 14, sides: phone ? 5 : 8, caps: false })
      for (const e of [-1, 1]) k.rod(metal, lx, ly, z + e * (lit / 2 - 0.045), lx, ly, z + e * (lit / 2 - 0.005), 0.05, { colour: 0x8f908c, sides: phone ? 5 : 8, caps: false })
    }
  }
  // The beam from column to column: steel below, a line of gold on both sides.
  k.box(metal, row, 2.845, 0, 0.36, 0.17, bay, { colour: new T.Color(0.75, 0.73, 0.66), cut: bay })
  for (const s of [-1, 1]) {
    k.box(gloss, row + s * 0.186, 2.83, 0, 0.014, 0.075, bay, { colour: new T.Color(0.95, 0.72, 0.28), cut: bay })
    k.box(metal, row + s * 0.19, 2.905, 0, 0.03, 0.03, bay, { colour: 0x6b675c, cut: bay })
  }
}
const sideTone = 0xd6d8d2, middleTone = 0x8d9087
function filmOver(k, m) {
  const strip = (a, b, nu, colour, s) => k.add(m.film, skin((u, v) => [mix(a[0], b[0], u) * s, mix(a[1], b[1], u), (v - 0.5) * bay], nu, phone ? 2 : 6, { to: [0, -1, 0] }), 0, 0, 0, { colour })
  strip(film[0], film[1], phone ? 4 : 8, sideTone, 1)
  strip(film[1], film[2], phone ? 2 : 5, middleTone, 1)
}
function overTrack(k, m, { matt }) {
  k.add(m.plaster, skin((u, v) => {
    const i = max(0, min(17, floor(u * 18))), t = u * 18 - i, a = vault[i], b = vault[i + 1]
    return [mix(a[0], b[0], t), mix(a[1], b[1], t), (v - 0.5) * bay]
  }, phone ? 9 : 18, phone ? 1 : 2, { to: [0, -1, 0], uv: (u, v) => [u * 2, v * 1.5] }), 0, 0, 0, { colour: 0xdcdedb })
  // Two thin lines above the marble, a hollow behind its upper edge.
  for (const y of [3.22, 3.62]) {
    const x = 6.9 + 3.7 * sqrt(1 - ((y - 3) / 2) ** 2)
    k.box(matt, x - 0.006, y, 0, 0.014, 0.016, bay, { colour: 0x55564f, cut: bay })
  }
  k.box(matt, wall + 0.1, 2.93, 0, 0.1, 0.16, bay, { colour: 0x4a4a44, cut: bay })
  // Below the marble: dark concrete with the black shelf of the cables.
  k.box(matt, wall + 0.06, -0.86, 0, 0.1, 1.68, bay, { colour: 0x33342f, cut: bay })
  for (const y of [-0.42, -0.62, -0.82]) k.rod(matt, wall - 0.09, y, -bay / 2, wall - 0.09, y, bay / 2, 0.035, { colour: 0x151515, sides: 4, caps: false })
}
const M = 3.2
function trackWall(k, m) {
  k.add(m.brick, pane([[wall, -0.02, -bay / 2], [wall, -0.02, bay / 2], [wall, marbleTop, bay / 2], [wall, marbleTop, -bay / 2]], { cut: 0.75, to: [-1, 0, 0], uv: [[0, 0], [bay / M, 0], [bay / M, marbleTop / 2], [0, marbleTop / 2]] }))
  k.add(m.brick, pane([[wall, marbleTop, -bay / 2], [wall, marbleTop, bay / 2], [wall + 0.12, marbleTop, bay / 2], [wall + 0.12, marbleTop, -bay / 2]], { nu: 3, nv: 1, to: [0, 1, 0], uv: [[0, 0.41], [bay / M, 0.41], [bay / M, 0.45], [0, 0.45]] }))
}
const G = 4.8
function floorOf(k, m) {
  const lay = (x0, x1, colour, cut = 0.6) => k.add(m.floor, pane([[x0, 0, bay / 2], [x1, 0, bay / 2], [x1, 0, -bay / 2], [x0, 0, -bay / 2]], { cut, to: [0, 1, 0], uv: [[bay / 2 / G, x0 / G], [bay / 2 / G, x1 / G], [-bay / 2 / G, x1 / G], [-bay / 2 / G, x0 / G]] }), 0, 0, 0, { colour })
  lay(0, row, 0xffffff, phone ? 0.9 : 0.42)
  lay(row, 6.3, 0xffffff, phone ? 0.9 : 0.46)
  // A red line, then the black strip along the edge. Other stations have a yellow line today,
  // but photos of November 2024 still show the red one here and at Marshal Baghramyan.
  lay(6.3, 6.38, new T.Color(4.6, 0.75, 0.6))
  lay(6.38, edge - 0.2, 0xffffff)
  lay(edge - 0.2, edge, 0x4c4c4c)
}

// ------------------------------------------------------------------ the station
export default async function build({ heap, paint, plan, group, crowd, stage, stop, track, step }) {
  const parts = metroParts({ paint, plan, group, stop }), { metal, gloss, matt, wood } = parts.materials
  const hall = new T.Group(), below = new T.Group(), way = new T.Group(), gate = new T.Group()
  for (const g of [hall, below, way, gate]) group.add(g)

  // ---------------------------------------------------------------- light and stone
  const cut = lightOfHall()
  await step(0.06)
  // The end walls also have a spotlight on each side, on the last tray.
  const spots = [[-2.35, 3.05, 4.6], [2.35, 3.05, 4.6]]
  const rule = (x, y, z, nx, ny, nz, out) => {
    const X = abs(x), sx = x < 0 ? -nx : nx, zz = inBay(z)
    // The curve of the vault is a row of straight lines in the cut: ask a little inside it.
    if (X > 3.9 && y > 2.88) cut.light(6.9 + (X - 6.9) * 0.93, 2.9 + (y - 2.9) * 0.94, sx, ny, nz, out)
    // Where the film bends down to the end walls it leaves its line in the cut.
    else if (X < film[0][0] && y > film[0][1] - 0.1) cut.light(X, min(y, filmAt(X) - 0.03), sx, ny, nz, out)
    else cut.light(X, y, sx, ny, nz, out)
    let e = 1
    // Close to the tubes one sees where they end.
    const d = min(hypot(X - lamp[0], y - lamp[1]), hypot(2 * row - X - lamp[0], y - lamp[1]))
    if (d < 4) e *= 1 - 0.42 * cos((2 * PI * zz) / bay) * exp(-d * 1.1)
    // Dark where stone meets the floor.
    if (abs(z) < half) {
      const near = max(0, hypot((X - row) / 1, zz / 1) - 0.5)
      if (y < 0.03 && ny > 0.5) e *= 1 - 0.55 * exp(-near / 0.22)
      else if (X > 2.5 && X < 3.9 && y < 1 && abs(ny) < 0.5) e *= mix(0.6, 1, soft(0, 0.45, y))
    }
    if (z < -half + 3.4) for (const [lx, ly, lz] of spots) {
      const dx = lx - x, dy = ly - y, dz = -half + lz - z, r = hypot(dx, dy, dz) || 1, f = (dx * nx + dy * ny + dz * nz) / r
      if (f > 0) e += (1.9 * f) / (r * r + 2.2) / max(0.05, out[1])
    }
    out[0] *= e
    out[1] *= e
    out[2] *= e
  }
  const fromHall = cut.picture([['floor'], ['side', 1], ['middle', 1], ['under', 0], ['lip', 0], ['row', 1]].map(([n, s]) => [n, sideOf(cut, n, s)]))
  const fromTrack = cut.picture([['platform'], ['marble', 1], ['vault', 1]].map(([n, s]) => [n, sideOf(cut, n, s)]))
  const bright = phone ? 24 : 34, tubesIn = [[...lamp, 0.045, bright]], tubesOut = [[2 * row - lamp[0], lamp[1], 0.045, bright]]
  const m = {}
  m.column = gleaming(paint.lit({ map: oldMarble({ seed: 5 }), roughness: 0.5, mirror: 0 }), { from: [...fromHall], tubes: [...tubesIn, ...tubesOut], gap, wave: 'slabs', blur: 0.022, base: [0.04, 0.04, 0.04] })
  await step(0.12)
  m.brick = gleaming(paint.lit({ map: veinedBricks({ seed: 8, base: [198, 203, 199], spread: 15, dark: [112, 119, 116], ochre: [176, 162, 134], power: 0.5 }), roughness: 0.5, mirror: 0 }), { from: fromTrack, tubes: tubesOut, gap, wave: 'slabs', slabs: [8, 8], blur: 0.03, base: [0.035, 0.035, 0.035] })
  await step(0.18)
  const paper = plaster({ seed: 12, stains: 0.1, shade: [222, 220, 214] })
  m.plaster = paint.lit({ map: paper, roughness: 0.8, mirror: 0.2 })
  m.film = gleaming(paint.lit({ roughness: 0.5, mirror: 0 }), { from: fromHall, tubes: tubesIn, gap, wave: 'film', blur: 0.0035, base: [0.05, 0.05, 0.05] })
  // The metal has hardly a colour of its own: it is a warm mirror full of dents.
  m.brass = gleaming(paint.lit({ map: brassPicture(), roughness: 0.6, mirror: 0 }), { from: fromHall, tubes: [...tubesIn, ...tubesOut], gap, wave: 'hammer', blur: 0.09, base: [0.5, 0.38, 0.17], more: 'float sheet=abs(fract(vMapUv.x/.5625)-.5)*.5625;float seam=1.-.7*smoothstep(.02,.004,sheet),edgeOf=smoothstep(.5,.62,vMapUv.y);seen=mix(seen,vec3(.2),.45*edgeOf);seen*=seam*mix(.2,.85+.3*smoothstep(0.,.5,dent),edgeOf);outgoingLight*=seam*mix(1.25,1.+.35*smoothstep(0.,.45,dent),edgeOf);' })
  await step(0.24)
  const grey = granite({ seed: 9, tones: [[72, 76, 75], [66, 70, 69], [80, 83, 81], [70, 72, 72]], lengths: [0.6, 0.6, 0.9, 1.2], lane: 0.6, wear: 0.12, spread: 0.2, dust: [150, 150, 140], joint: 'rgba(8,9,9,.8)' })
  const shiny = [], mirror = phone ? null : polished({ power: 0.85, blur: 1.1, dark: 0.07, floors: () => shiny })
  const stoneFloor = (g, options) => (mirror ? mirror.finish(paint.lit({ map: g.map, roughness: 0.4, mirror: 0.2 }), { tilt: g.tilt, ...options }) : null)
  m.floor = stoneFloor(grey, { amount: 0.012 }) ?? gleaming(paint.lit({ map: grey.map, roughness: 0.4, mirror: 0 }), { from: fromHall.slice(0, 1), tubes: [...tubesIn, ...tubesOut], gap, wave: 'floor', slabs: [6, 8], blur: 0.045, base: [0.03, 0.03, 0.03], more: 'seen=seen*.55+vec3(.1,.105,.11);' })
  await step(0.32)

  // ---------------------------------------------------------------- the hall, bay by bay
  const middle = Array.from({ length: count }, (_, i) => -half + bay / 2 + i * bay), sides = middle.flatMap((z) => [{ x: 0, z, turn: 0 }, { x: 0, z, turn: PI }])
  const tone = new T.Color(), some = (i, k) => { const a = sin(i * 12.9898 + k * 4.7) * 43758.5453; return a - floor(a) }
  const make = (fill, places, options) => {
    const k = heap({ seed: 5 })
    fill(k)
    // Worked out in the numbers of a bay in the middle: its column stands at z = 0.
    return bays(hall, relight(k.done(null, { ambient: 0 }), (x, y, z, ...q) => rule(x, y, z + bay / 2, ...q)), places, options)
  }
  make((k) => column(k, m), sides, { slips: (i) => [floor(some(i, 1) * 6) / 6, 0], tints: (i) => tone.setRGB(0.95 + 0.1 * some(i, 2), 0.95 + 0.095 * some(i, 2), 0.93 + 0.1 * some(i, 2) + 0.03 * some(i, 3)), name: 'columns' })
  make((k) => (trays(k, m, parts.materials), overTrack(k, m, parts.materials)), sides, { name: 'trays' })
  await step(0.4)
  make((k) => filmOver(k, m), sides.filter(({ z }) => abs(z) < half - bay), { name: 'film' })
  make((k) => trackWall(k, m), sides, { slips: (i) => [((sides[i].turn ? -1 : 1) * sides[i].z) / M, 0], name: 'track walls' })
  const ground = make((k) => floorOf(k, m), sides, { slips: (i) => [((sides[i].turn ? -1 : 1) * sides[i].z) / G, 0], name: 'floor' })
  const watch = (o) => mirror && shiny.push(mirror.watch(o))
  ground.forEach(watch)
  await step(0.46)

  // ---------------------------------------------------------------- what stands there once
  const k = heap({ seed: 8 })
  // Over the last bay the film bends down to the round end walls.
  for (const e of [-1, 1]) for (const s of [-1, 1]) for (const [a, b, colour] of [[film[0], film[1], sideTone], [film[1], film[2], middleTone]]) k.add(m.film, skin((u, v) => {
    const x = mix(a[0], b[0], u), y = mix(a[1], b[1], u), t = soft(0.42, 1.02, v), arch = 3.6 + 1.5 * sqrt(max(0, 1 - (x / 2.401) ** 2))
    return [x * s, mix(y, arch, t * t), e * (half - bay * (1 - v))]
  }, phone ? 6 : 12, phone ? 8 : 18, { to: [0, -1, 0] }), 0, 0, 0, { colour })
  const chalk = 0xf4eee0
  for (const s of [-1, 1]) k.box(matt, s * 2.74, 0.06, -half + 0.02, 2.04, 0.12, 0.04, { colour: 0x2b2a28, cut: 0.6 })
  plan.wall(0, -half - 0.1, 8, 0.6)
  plan.wall(0, -half + 0.2, 3.42, 0.36, { h: 1.06 })
  // The dark bench before it, two fire extinguishers, the lamps on both sides.
  k.box(wood, 0, 0.44, -half + 0.92, 2.1, 0.07, 0.42, { colour: 0x2a211b, cut: 0.7 })
  for (const x of [-0.92, -0.3, 0.3, 0.92]) k.box(metal, x, 0.21, -half + 0.92, 0.05, 0.42, 0.34, { colour: 0x232120 })
  plan.wall(0, -half + 0.92, 2.1, 0.44, { h: 0.47 })
  for (const s of [-1, 1]) {
    for (const [x, z] of [[s * 2.02, 0.34], [s * 2.28, 0.4]]) {
      k.rod(gloss, x, 0.02, -half + z, x, 0.5, -half + z, 0.085, { colour: 0xa8161c, sides: 12 })
      k.rod(gloss, x, 0.5, -half + z, x, 0.57, -half + z, 0.085, { r1: 0.03, colour: 0xa8161c, sides: 12 })
      k.rod(matt, x, 0.57, -half + z, x + 0.09 * s, 0.63, -half + z, 0.022, { colour: 0x191919, sides: 6 })
      k.box(gloss, x, 0.3, -half + z + 0.083, 0.09, 0.16, 0.012, { colour: 0xe8e4da })
    }
    plan.wall(s * 2.15, -half + 0.37, 0.5, 0.3, { h: 0.6 })
    k.rod(metal, s * 2.35, 3.22, -half + 4.6, s * 2.3, 3.08, -half + 4.5, 0.05, { colour: 0xd8d8d4 })
    k.add(gloss, new T.SphereGeometry(0.1, 14, 10), s * 2.27, 3.04, -half + 4.45, { colour: 0xffffff, glow: 2.4 })
  }
  // The names on both walls, posters, the list of stations.
  for (const s of [-1, 1]) {
    const yaw = (-s * PI) / 2, x = s * (wall - 0.012)
    parts.letters(k, { text: 'ԲԱՐԵԿԱՄՈՒԹՅՈՒՆ', x, y: 2.27, z: s > 0 ? 9 : 4.5, yaw, h: 0.4, deep: 0.08, w: 6.2, look: 'barekamutyun', colour: new T.Color(1.35, 1.25, 0.98) })
    // The first time a word is drawn it takes a while.
    if (s < 0) await step(0.47)
    parts.letters(k, { text: 'ДРУЖБА', x, y: 2.27, z: s > 0 ? -13.5 : -9, yaw, h: 0.4, deep: 0.08, w: 3.05, look: 'barekamutyun', colour: new T.Color(1.35, 1.25, 0.98) })
    if (s < 0) await step(0.48)
    parts.strip(k, { x, y: 1.75, z: s > 0 ? -22.5 : 18, yaw, dir: s > 0 ? 1 : -1, w: 4.4 })
    for (const [i, z] of [-36, -27, 27, 36].entries()) if (!phone || i % 2) parts.poster(k, { x: s * (wall - 0.02), y: 1.3, z: z * s, yaw, w: 2.9, h: 1.6, kind: i + (s > 0 ? 1 : 4), frame: 0x8d8c86 })
    for (const e of [-1, 1]) {
      const yaw2 = e > 0 ? 0 : PI, z = e * (half - 0.02)
      parts.tunnelMouth(k, { x: s * track, z, yaw: yaw2, span: s > 0 ? [3.7, 10.9] : [-10.9, -3.7], top: 5.1, material: m.plaster, wall: 0xd9dad6, ring: 0x8f908b, deep: 0.6 })
      // The end of the platform: a wall with a door for the staff, a clock over the track.
      k.box(m.plaster, s * 5.42, 1.15, e * (half - 0.13), 3.36, 2.3, 0.2, { colour: 0xd3d4cf, cut: 0.6 })
      parts.cabinet(k, { x: s * 4.7, y: 1.02, z: e * (half - 0.24), yaw: yaw2, w: 0.86, h: 1.98 })
      parts.plate(k, { x: s * 4.7, y: 1.55, z: e * (half - 0.36), yaw: yaw2, kind: 'noEntry' })
      parts.clock(k, { x: s * 6.3, y: 3.55, z: e * (half - 0.3), yaw: yaw2, dir: s > 0 ? 1 : -1, h: 0.2, colour: 0xff4a34 })
      plan.wall(s * 5.4, e * (half + 0.05), 3.5, 0.56)
    }
    k.box(matt, s * (edge - 0.1), -0.115, 0, 0.2, 0.22, 2 * half, { colour: 0x2a2b2a, cut: 1.2 })
    k.box(matt, s * (edge - 0.42), -0.8, 0, 0.1, 1.2, 2 * half, { colour: 0x232423, cut: 1.7 })
  }
  await step(0.52)
  // Light benches on carved feet in the middle of the hall.
  const seats = []
  for (const z of [-31.5, -13.5, 4.5, 22.5]) {
    k.box(m.plaster, 0, 0.43, z, 0.5, 0.085, 1.75, { colour: 0xe0c493, cut: 0.6, soft: 0.02 })
    for (const s of [-1, 1]) {
      // A foot like a baluster, on a small plate.
      const foot = new T.LatheGeometry([[0.13, 0], [0.13, 0.04], [0.085, 0.07], [0.12, 0.16], [0.105, 0.25], [0.06, 0.31], [0.1, 0.36], [0.14, 0.39]].map(([x, y]) => new T.Vector2(x, y)), phone ? 8 : 14)
      for (const e of [-1, 1]) k.add(m.plaster, foot, e * 0.12, 0, z + s * 0.55, { colour: 0xcfc3ab, s: [0.75, 1, 0.75] })
    }
    plan.wall(0, z, 0.5, 1.75, { h: 0.47 })
    // They sit back to back, one on each side.
    for (const s of [-1, 1]) seats.push({ x: s * 0.1, z: z + s * 0.4, y: 0, yaw: (s * PI) / 2, pose: 'sit', seat: 0.47, solid: false })
  }
  parts.directions(k, { x: 0, y: 2.55, z: 38, yaw: PI, w: 2.2, h: 1.1, hang: 1.9 })
  parts.bin(k, { x: 4.35, z: -20.25 + 0, kind: 'steel' })
  parts.bin(k, { x: -4.35, z: 15.75, kind: 'steel' })

  // The other end: a painted board in the half circle over the way out.
  const gapX = 2.62, gapY = 2.86
  k.add(m.plaster, pane([[-3.76, gapY, half], [3.76, gapY, half], [3.76, 5.7, half], [-3.76, 5.7, half]], { cut: phone ? 1 : 0.5, to: [0, 0, -1] }), 0, 0, 0, { colour: chalk })
  for (const s of [-1, 1]) {
    k.add(m.plaster, pane([[s * gapX, 0, half], [s * 3.76, 0, half], [s * 3.76, gapY, half], [s * gapX, gapY, half]], { cut: 0.6, to: [0, 0, -1] }), 0, 0, 0, { colour: chalk })
    plan.wall(s * 3.2, half + 0.6, 1.16, 1.2)
  }
  plan.wall(0, half + 0.6, 6, 1.2, { y: gapY, h: 3 })
  parts.board(k, { x: 0, y: 3.62, z: half - 0.06, yaw: 0, w: 3.3, h: 1.02, key: 'friends', draw: boardPicture })
  const once = await relightSlowly(k.done(hall, { ambient: 0 }), rule, () => step(0.55))
  for (const o of once.children) o.layers.enable(3)
  await step(0.6)

  // The girls with bread and grapes.
  const girls = await relief({ paint, path: 'textures/metro-friendship.jpg', data: friendship, warm: [0.72, 0.655, 0.55], least: 0.5, from: fromHall, tubes: tubesIn, gap, gloss: 0.06 })
  const r = heap()
  // Wall and ledge in the same paint: a corner of the picture where nothing is modelled.
  const plainWall = (g) => {
    const { uv } = g.attributes
    for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.012, 0.988)
    return g
  }
  const low = 1.07 - 0.028, wide2 = friendship.w / 2, topOf = low + friendship.h
  for (const [x0, x1, y0, y1] of [[-3.76, -wide2, 0, 5.7], [wide2, 3.76, 0, 5.7], [-wide2, wide2, topOf, 5.7], [-wide2, wide2, 0, low]]) r.add(girls.material, plainWall(pane([[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]], { cut: phone ? 0.8 : 0.3, to: [0, 0, 1] })), 0, 0, -half + 0.012, { colour: chalk })
  for (const [q, to] of [[[[-1.71, 0, 0.32], [1.71, 0, 0.32], [1.71, 1.06, 0.32], [-1.71, 1.06, 0.32]], [0, 0, 1]], [[[-1.71, 1.06, 0.32], [1.71, 1.06, 0.32], [1.71, 1.06, 0], [-1.71, 1.06, 0]], [0, 1, 0]], ...[-1, 1].map((s) => [[[s * 1.71, 0, 0], [s * 1.71, 0, 0.32], [s * 1.71, 1.06, 0.32], [s * 1.71, 1.06, 0]], [s, 0, 0]])]) r.add(girls.material, plainWall(pane(q, { cut: 0.35, to })), 0, 0, -half, { colour: chalk })
  r.add(girls.material, girls.geometry, 0, 1.07 - 0.028, -half + 0.012, { colour: chalk })
  const sculpture = relight(r.done(hall, { ambient: 0 }), (x, y, z, nx, ny, nz, out) => rule(x, y, z < -half + 0.3 && ny < 0.5 ? -half + 0.012 : z, nx, ny, nz, out))
  for (const o of sculpture.children) o.layers.enable(3)
  const t = heap({ seed: 3 })
  for (const s of [-1, 1]) parts.track(t, { x: s * track, z0: -half - 0.5, z1: half + 0.5 })
  for (const o of t.done(below, { ambient: 0 }).children) (relight({ children: [o] }, rule), await step(0.67))
  await step(0.68)

  // ---------------------------------------------------------------- the way up
  const y1 = 18, foot = half + 10.5, tunnel = 6.6, f = heap({ seed: 12 }), R = 3.34, axis = 1.15
  // The boards are old painted plastic: they mirror the white vault only a little, else the
  // orange brown looks pink from below.
  const boards = paint.lit({ roughness: 0.46, mirror: 0.3 }), brown = 0x945a34
  const stairs = parts.escalator(f, { x: 0, z: foot, y: 0, yaw: PI, rise: y1, lanes: ['down', 'still', 'up'], panel: 0x7a1f1c, deck: brown, lamps: 'lines', lampPower: 0.46, vault: { r: R, axis, colour: 0xf0f0ec, material: m.plaster, band: 0xa3161a, to: escalatorSize({ rise: y1, lanes: 3 }).run - tunnel } })
  besideStairs(f, gloss, stairs, { z: foot, to: stairs.run - 2.9, colour: brown, panel: 0x7a1f1c, band: 0x9c1c1e, bandTo: stairs.run - tunnel })
  slopeTubes(f, parts.materials, stairs, { z: foot, to: stairs.run - tunnel, sides: phone ? 5 : 7 })
  const topZ = foot + stairs.run
  // The lamps of the hall above also reach the upper end of the boards.
  for (const q of [2.5, 6.5]) f.lamp(0, y1 + 3.2 - q * 0.35, topZ - q, { long: 5, power: 0.27, colour: 0xfbefe4 })
  lobby({ f, m, parts, plan, z0: half, z1: foot, R, axis, gapX, gapY, chalk, floorStuff: m.floor })
  await step(0.76)
  const lower = f.done(way, { ambient: 0x6a6a67 })
  for (const o of lower.children) {
    if (o.material === gloss) o.material = boards
    if (o.material === m.floor) watch(o)
    else o.layers.enable(3)
  }
  plan.floor(0, (half + foot) / 2, 2 * R, foot - half + 0.06)
  await step(0.84)
  const top = gateHall({ heap, parts, paint, plan, gate, m, stoneFloor, watch, vault: { r: R, y: stairs.height(stairs.run - tunnel) + axis, back: tunnel }, y: y1, z: topZ })
  await step(0.94)

  // ---------------------------------------------------------------- floors and walls
  plan.floor(0, 0, 2 * edge, 2 * half + 0.1)
  for (const s of [-1, 1]) {
    for (const z of middle) plan.round(s * row, z, 0.55, { h: 3.1 })
    plan.wall(s * row, 0, 1.9, 2 * half, { y: 2.78, h: 1 })
    plan.wall(s * (wall + 0.2), 0, 0.5, 2 * half)
    plan.wall(s * 7, 0, 5.5, 2 * half, { y: 4.7, h: 1 })
  }
  plan.wall(0, 0, 5, 2 * half, { y: 5.1, h: 1 })

  // How metal and plaster shine: the bright film above, the dark floor below.
  const env = roomShine(stage.renderer, [m.plaster, m.floor, boards, ...Object.values(parts.materials)], (x, y) => {
    const e = y > 0 ? 0.35 + 0.35 * y : 0.12 - 0.05 * y, t = exp(-((abs(atan2(x, y)) - 0.9) ** 2) * 60) * 2.6
    return [e + t, e + t * 1.02, e * 0.96 + t]
  })

  // ---------------------------------------------------------------- people
  const folk = [
    { x: 5.2, z: 7.6, yaw: PI / 2, pose: 'phone', style: 3, face: 2, shirt: 0x39424e },
    { x: -5.4, z: -7.2, yaw: -PI / 2, pose: 'stand', style: 2, face: 5, shirt: 0x6d5b4c },
    { ...seats[2], style: 1, face: 7, shirt: 0x5a4f62, name: 'the woman on the bench', lines: [['Բարեկամություն նշանակում է ընկերություն։', 'The name means friendship. In Russian it was written on the wall as well.'], ['Աղջիկները հաց ու խաղող են բռնել։', 'The two girls at the end of the hall hold bread and grapes. We used to meet in front of them.']] },
    { ...seats[5], style: 6, face: 3, shirt: 0x3c4a44 },
    { x: 1.5, z: -26, yaw: PI, style: 4, face: 8, shirt: 0x7a7468, path: [[1.6, -41], [1.7, 44]], speed: 1.2 },
    { x: -1.6, z: 27, yaw: 0, style: 9, face: 9, shirt: 0x7b3f45, path: [[-1.7, 45], [-1.6, -40]], speed: 1.25 },
    { x: -2.0, z: -44.6, yaw: 0.35, pose: 'phone', style: 5, face: 11, shirt: 0x53604f },
    { x: 1.55, z: 30.4, yaw: 0.9, pose: 'chat', style: 5, face: 12, shirt: 0x44505f }, { x: 2.3, z: 29.8, yaw: -2.2, pose: 'chat', style: 9, face: 13, shirt: 0x8a5a55 },
    { x: 5.5, z: -23.5, yaw: PI / 2, pose: 'phone', style: 6, face: 14, shirt: 0x8a8577 },
    { x: 3.4, y: y1, z: top.middle + 6.3, yaw: 0.5, pose: 'phone', style: 4, face: 6, shirt: 0x3f4a3c },
  ].filter((_, i) => !phone || [0, 1, 2, 6, 10].includes(i))
  const guard = { ...top.seat, style: 1, face: 4, shirt: 0x2b3f6b, name: 'the attendant', keeps: true, lines: [['Բարև ձեզ։ Քարտը մոտեցրեք կարդացողին։', 'Hello. Hold your card to the reader.'], ['Սա վերջին կայարանն է հյուսիսում։', 'This is the last station in the north. All trains go to the centre.']] }
  for (const q of [...folk, guard]) crowd.add(q)

  let beat = 0
  return {
    mirror: mirror?.target,
    entry: { x: 0, z: top.doors - 4.8, y: y1, yaw: 0 },
    platform: { x: 0, z: 14, y: 0, yaw: 0 },
    exits: [{ x: 0, z: top.doors - 0.5, y: y1, r: 3.2, text: 'Go up to the street' }],
    lens(p) {
      if (p.y > 0.6 && p.y < y1 - 0.6) return { back: 2.1, up: 1.68, side: 0.2, fov: 62 }
      if (abs(p.x) > 2.4 && abs(p.x) < 4) return { back: 1.9, up: 1.62, side: 0.2, fov: 63 }
      if (abs(p.x) > 4) return { back: 2.4, up: 1.66, side: 0.3, fov: 62 }
      return { back: 3, up: 1.66, side: 0.46, fov: 60 }
    },
    where: (p) => [stop.hy, stop.name, p.y > y1 - 1 ? 'GATE HALL' : p.y > 0.6 || p.z > half ? 'ESCALATORS' : 'YEREVAN METRO'],
    offers: () => [],
    update(dt, time, you, tables) {
      parts.update(dt, time, you, tables)
      // Only what can be seen from here is drawn.
      const up = you.y > 14 || you.z > topZ - 6, low = you.y < 10.5 && you.z < topZ - 2
      hall.visible = below.visible = low
      gate.visible = up || you.z > foot - 6
      way.visible = !low || you.z > -20
      // On the stairs the floors are far away: there the mirror rests every other time.
      mirror?.ready(up ? y1 : 0, you.y < 2.5 || you.y > y1 - 2 || (beat = (beat + 1) % 3) === 0)
      if (mirror) for (const q of crowd.people) {
        // Only who stands close to you is mirrored in the floor.
        const close = hypot(q.body.pos.x - you.x, q.body.pos.z - you.z) < 13
        if (q.floored === close) continue
        q.floored = close
        q.body.group.traverse((o) => (close ? o.layers.enable(3) : o.layers.disable(3)))
      }
    },
    dispose() {
      env.dispose()
      mirror?.dispose()
      grey.tilt.dispose()
      top.dispose()
      paper.dispose()
      group.traverse((o) => o.isInstancedMesh && o.dispose())
    },
    // For tests in the browser.
    test: { hall, below, way, gate, mirror, m, cut, parts, top },
  }
}
// Which face of a wall in the cut looks into the hall: the one that got more light.
function sideOf(cut, name, guess) {
  const w = cut.lines.find((q) => q.name === name), sum = w.out.map((a) => a.reduce((x, y) => x + y, 0))
  return sum[0] === sum[1] ? guess ?? 0 : sum[0] > sum[1] ? 0 : 1
}
// Sheet metal, brown and gold, never quite clean.
function brassPicture() {
  return painted(256, 256, (g, W, H) => {
    g.fillStyle = '#6a5426'
    g.fillRect(0, 0, W, H)
    for (let i = 0; i < 260; i++) {
      const a = sin(i * 12.99) * 43758.5, b = sin(i * 78.2) * 12543.1, x = (a - floor(a)) * W, y = (b - floor(b)) * H, r = 8 + (i % 7) * 5, s = g.createRadialGradient(x, y, 0, x, y, r)
      const c = i % 3 ? '40,28,10' : '170,140,70'
      s.addColorStop(0, `rgba(${c},.13)`)
      s.addColorStop(1, `rgba(${c},0)`)
      g.fillStyle = s
      g.fillRect(x - r, y - r, 2 * r, 2 * r)
    }
  })
}
// The board over the way out: three views of Armenia under a red line of words.
function boardPicture(g, W, H) {
  g.fillStyle = '#d8c48c'
  g.fillRect(-9, -9, W + 18, H + 18)
  g.strokeStyle = '#9b7a34'
  g.lineWidth = 4
  g.strokeRect(6, 6, W - 12, H - 12)
  g.fillStyle = '#a32a22'
  g.fillRect(W * 0.16, H * 0.12, W * 0.68, H * 0.2)
  g.fillStyle = '#fff'
  g.font = `700 ${H * 0.13}px "Noto Sans Armenian","Inter",sans-serif`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText('ԵՐԵՎԱՆԻ ՄԵՏՐՈՊՈԼԻՏԵՆ', W / 2, H * 0.225, W * 0.62)
  const view = (x, sky, far, land, extra) => {
    const y = H * 0.42, w = W * 0.25, h = H * 0.46
    g.save()
    g.beginPath()
    g.rect(x, y, w, h)
    g.clip()
    g.fillStyle = sky
    g.fillRect(x, y, w, h)
    g.fillStyle = far
    g.beginPath()
    g.moveTo(x, y + h * 0.72)
    for (const [i, j] of [[0.18, 0.6], [0.42, 0.24], [0.52, 0.34], [0.62, 0.5], [0.76, 0.38], [0.9, 0.56], [1, 0.66]]) g.lineTo(x + w * i, y + h * j)
    g.lineTo(x + w, y + h)
    g.lineTo(x, y + h)
    g.fill()
    g.fillStyle = land
    g.fillRect(x, y + h * 0.74, w, h * 0.3)
    extra?.(x, y, w, h)
    g.restore()
  }
  view(W * 0.08, '#8fb4d4', '#e8eef2', '#6d8a4a')
  view(W * 0.375, '#b9cfdc', '#8d8f86', '#3f7fa6', (x, y, w, h) => {
    g.fillStyle = '#5b4438'
    g.fillRect(x + w * 0.42, y + h * 0.5, w * 0.12, h * 0.26)
    g.beginPath()
    g.moveTo(x + w * 0.4, y + h * 0.5)
    g.lineTo(x + w * 0.48, y + h * 0.32)
    g.lineTo(x + w * 0.56, y + h * 0.5)
    g.fill()
  })
  view(W * 0.67, '#d9c3a4', '#b08a78', '#8a5a48', (x, y, w, h) => {
    g.fillStyle = '#d7a48c'
    for (let i = 0; i < 7; i++) g.fillRect(x + w * (0.06 + i * 0.13), y + h * (0.5 + 0.06 * (i % 3)), w * 0.1, h * 0.4)
  })
}

// ------------------------------------------------------------------ the foot of the escalators
function lobby({ f, m, parts, plan, z0, z1, R, axis, gapX, gapY, chalk, floorStuff }) {
  const { metal, gloss, matt } = parts.materials, z2 = z0 + 1.25, dado = 2.02, a0 = Math.asin((dado - axis) / R)
  // A short dark passage under the wall, then the vault of the escalators begins.
  for (const s of [-1, 1]) f.add(m.plaster, pane([[s * gapX, 0, z0], [s * gapX, 0, z2], [s * gapX, gapY, z2], [s * gapX, gapY, z0]], { cut: 0.6, to: [-s, 0, 0] }), 0, 0, 0, { colour: 0xd9d8d0 })
  f.add(m.plaster, pane([[-gapX, gapY, z0], [gapX, gapY, z0], [gapX, gapY, z2], [-gapX, gapY, z2]], { cut: 0.6, to: [0, -1, 0] }), 0, 0, 0, { colour: 0xcfcec6 })
  const roof = Array.from({ length: 21 }, (_, i) => {
    const a = mix(a0, PI - a0, i / 20)
    return [(R + 0.02) * cos(a), axis + (R + 0.02) * sin(a)]
  })
  f.pull(m.plaster, roof, z2, z1 + 0.5, { smooth: true, inward: true, size: 3, colour: 0xf0f0ec, cut: 1.1 })
  // Back wall over the passage, seen when you come down.
  f.add(m.plaster, pane([[-R, gapY, z2], [R, gapY, z2], [R, 4.6, z2], [-R, 4.6, z2]], { cut: 0.6, to: [0, 0, 1] }), 0, 0, 0, { colour: chalk })
  const lit = [z2 + 0.8, z2 + 2.5, z2 + 4.2, z2 + 5.9]
  for (const s of [-1, 1]) {
    f.add(m.plaster, pane([[s * gapX, 0, z2], [s * R, 0, z2], [s * R, gapY, z2], [s * gapX, gapY, z2]], { cut: 0.6, to: [0, 0, 1] }), 0, 0, 0, { colour: chalk })
    const x = s * (R - 0.06)
    f.add(m.brick, pane([[x, 0, z2], [x, 0, z1], [x, dado, z1], [x, dado, z2]], { cut: 0.7, to: [-s, 0, 0], uv: [[z2 / M, 0], [z1 / M, 0], [z1 / M, dado / 2], [z2 / M, dado / 2]] }), 0, 0, 0, { colour: 0xe4dcc8 })
    f.box(m.plaster, s * (R - 0.03), dado + 0.02, (z2 + z1) / 2, 0.08, 0.04, z1 - z2, { colour: 0xb9b5a8, cut: 1.2 })
    f.box(matt, s * (R - 0.075), 0.06, (z2 + z1) / 2, 0.03, 0.12, z1 - z2, { colour: 0x35322d, cut: 1.2 })
    plan.wall(s * (R + 0.08), (z0 + z1) / 2, 0.3, z1 - z0 + 0.4)
    const lx = s * 1.5, ly = axis + sqrt(R * R - 2.25) - 0.06
    for (const z of lit) f.rod(gloss, lx, ly, z, lx, ly, z + 1.5, 0.03, { colour: 0xf4f8ff, glow: 2.4, sides: 7 })
    f.lamp(s * 1.45, ly - 0.15, (lit[0] + lit[3] + 1.5) / 2, { long: 6.6, ry: PI / 2, power: 0.42, colour: 0xf3f6ff })
  }
  // The floor goes on as in the hall.
  f.add(floorStuff, pane([[-R, 0, z1], [R, 0, z1], [R, 0, z0], [-R, 0, z0]], { cut: 0.7, to: [0, 1, 0], uv: [[z1 / G, -R / G], [z1 / G, R / G], [z0 / G, R / G], [z0 / G, -R / G]] }))
  // The cabin of the attendant between the lanes, white rails.
  parts.booth(f, { x: 1.02, z: z1 - 2.6, yaw: 0, kind: 'red' })
  parts.barrier(f, { from: [-1.02, z1 - 0.3], to: [-1.02, z1 - 1.7] })
  parts.barrier(f, { from: [1.02, z1 - 0.3], to: [1.02, z1 - 1.5] })
  parts.plate(f, { x: 0, y: 3.55, z: z1 - 1.4, yaw: 0, kind: 'exit', glow: 1 })
  parts.cabinet(f, { x: -R + 0.09, y: 1.35, z: z1 - 4.2, yaw: PI / 2, w: 0.5, h: 0.8, kind: 'fire' })
  void metal
}

// ------------------------------------------------------------------ the round gate hall
// Golden marble in the warm light of many small spots, and over it a honeycomb: deep
// six-sided holes that touch with their corners, and in every triangle between them a lamp.
function gateHall({ heap, parts, paint, plan, gate, m, stoneFloor, watch, vault, y, z }) {
  const R = 10, h = 3.5, c = z + R - 0.7, dz = c + sqrt(R * R - 3.9 * 3.9), k = heap({ seed: 21 }), { metal, gloss, matt, glass } = parts.materials
  const warm = [0.92, 0.77, 0.56]
  // Light falls from everywhere above; it comes back golden from the walls and the floor.
  const rule = (px, py, pz, nx, ny, nz, out) => {
    const r = hypot(px, pz - c), v = py - y, up = max(0, ny), low = max(0, -ny), side = 1 - abs(ny), cold = pz < z - 0.1 ? soft(z - 0.1, z - 3, pz) : 0
    let e = up * 0.98 + side * (0.44 + 0.2 * (1 - soft(0, h, v))) + low * 0.3
    if (up > 0.5 && v < 0.05) e *= 1 - 0.35 * soft(R - 1.2, R, r)
    if (side > 0.5) e *= mix(0.62, 1, soft(0, 0.35, v)) * (r > R - 0.6 ? 0.86 + 0.14 * cos(atan2(px, pz - c) * 38) * soft(1, 3.4, v) : 1)
    out[0] = e * mix(warm[0], 0.7, cold)
    out[1] = e * mix(warm[1], 0.8, cold)
    out[2] = e * mix(warm[2], 0.98, cold)
  }
  const gold = paint.lit({ map: veinedBricks({ across: 8, rows: 8, base: [222, 210, 180], spread: 20, dark: [124, 110, 74], ochre: [196, 162, 100], power: 0.36, seed: 15, joint: 'rgba(74,58,34,.85)' }), roughness: 0.4, mirror: 0.6 })
  const red = granite({ dots: phone ? 512 : 1024, seed: 17, tones: [[126, 88, 60], [118, 82, 56], [134, 95, 66], [112, 78, 54]], lengths: [0.6, 0.9, 0.9, 1.2], lane: 0.6, wear: 0.14, spread: 0.16, dust: [214, 170, 120], joint: 'rgba(52,28,14,.7)' })
  const ground = stoneFloor(red, { amount: 0.012, strong: 0.8 }) ?? paint.lit({ map: red.map, roughness: 0.32, mirror: 1 })
  // The floor, a round plate cut at the doors and at the mouth of the escalators.
  const rim = (a) => { const x = R * sin(a), zz = c - R * cos(a); return [x, max(z - 0.02, min(dz, zz))] }
  {
    const rings = phone ? 6 : 14, round = phone ? 28 : 56, p = [], n = [], t = [], idx = []
    for (let j = 0; j <= rings; j++) for (let i = 0; i <= round; i++) {
      const [x, zz] = rim((i / round) * 2 * PI), v = max(1e-3, j / rings)
      p.push(x * v, y, mix(c, zz, v))
      n.push(0, 1, 0)
      t.push(0, 0)
      if (j && i) {
        const b = j * (round + 1) + i, a = b - round - 1
        idx.push(a - 1, a, b, a - 1, b, b - 1)
      }
    }
    k.add(ground, shape(p, n, t, idx), 0, 0, 0, { size: G })
  }
  plan.floor(0, (z + dz) / 2, 2 * R, dz - z + 0.1, y)

  // The wall: upright slabs, golden in this light. Over the arch it begins higher.
  const arch = { r: 4.25, y: y - 0.75 }, over = (x) => (abs(x) < arch.r ? arch.y + sqrt(arch.r * arch.r - x * x) : y), S = 2.4
  const a1 = Math.asin(3.9 / R), us = []
  for (let i = 0; i <= (phone ? 60 : 110); i++) us.push(i / (phone ? 60 : 110))
  // Two halves, from the arch round to the doors.
  const halves = [us.filter((u) => u < 0.5 - a1 / 2 / PI), us.filter((u) => u > 0.5 + a1 / 2 / PI)]
  halves[0].push(0.5 - a1 / 2 / PI)
  halves[1].unshift(0.5 + a1 / 2 / PI)
  halves.forEach((part, i) => {
    k.add(gold, skin((u, v) => {
      const a = u * 2 * PI, x = R * sin(a), zz = c - R * cos(a), from = zz < c ? max(y, over(x)) : y
      return [x, mix(from, y + h + 0.5, v), zz]
    }, 0, 0, { us: part, vs: [0, 0.12, 0.4, 0.7, 1], to: [i ? 1 : -1, 0, 0], uv: (u, v) => {
      const a = u * 2 * PI, x = R * sin(a), from = cos(a) > 0 ? max(y, over(x)) : y
      // The picture lies on its side: its bricks stand upright here.
      return [mix(from - y, h + 0.5, v) / (0.9 * 8), (a * R) / S]
    } }))
    k.add(matt, skin((u, v) => [(R - 0.02) * sin(u * 2 * PI), y + v * 0.14, c - (R - 0.02) * cos(u * 2 * PI)], 0, 1, { us: part.filter((u) => abs(sin(u * 2 * PI) * R) > (cos(u * 2 * PI) > 0 ? 4.15 : 0)), to: [i ? 1 : -1, 0, 0] }), 0, 0, 0, { colour: 0x3b2a1c })
  })
  for (let i = 0; i < 40; i++) {
    const a = ((i + 0.5) / 40) * 2 * PI, x = (R + 0.12) * sin(a), zz = c - (R + 0.12) * cos(a)
    if ((abs(x) < 4 && zz < c) || (zz > c && abs(x) < 3.7)) continue
    plan.wall(x, zz, 1.62, 0.3, { turn: -a, y, h: 3.6 })
  }

  // Four white arches, one inside the other.
  const steps = 4, deep = 0.34, thick = 0.2, front = c - sqrt(R * R - arch.r * arch.r) + 0.12
  for (let i = 0; i < steps; i++) {
    const r = arch.r - i * thick, zf = front - i * deep, a0 = Math.asin((y - arch.y) / r), low = Math.asin((y - arch.y - 0) / (r - thick))
    const at = (q, u, b) => { const a = mix(b, PI - b, u); return [q * cos(a), arch.y + q * sin(a)] }
    // The face of the arch, and its inner side back to the next one.
    k.add(m.plaster, skin((u, v) => { const p = at(r, u, a0), q = at(r - thick, u, low); return [mix(p[0], q[0], v), mix(p[1], q[1], v), zf] }, phone ? 20 : 40, 1, { to: [0, 0, 1] }), 0, 0, 0, { colour: 0xf6f0e4 })
if (i < steps - 1) k.add(m.plaster, skin((u, v) => { const q = at(r - thick, u, low); return [q[0], q[1], zf - v * deep] }, phone ? 20 : 40, 1, { to: [0, -1, 0] }), 0, 0, 0, { colour: 0xe2dccf })
    // The innermost one goes on as a tunnel, down to where the vault of the escalators ends.
    else k.add(m.plaster, skin((u, v) => {
      const q = mix(r - thick, vault.r - 0.02, v), yy = mix(arch.y, vault.y, v), a = mix(Math.asin((mix(y - 0.1, vault.y - 0.4, v) - yy) / q), PI / 2, 1 - abs(2 * u - 1)), t = u < 0.5 ? a : PI - a
      return [q * cos(t), yy + q * sin(t), mix(zf, z - vault.back, v)]
    }, phone ? 20 : 40, 8, { to: [0, -1, 0] }), 0, 0, 0, { colour: 0xd4dee8 })
    if (!i) k.add(m.plaster, skin((u, v) => { const q = at(r, u, a0); return [q[0], q[1], zf - v * 1.6] }, phone ? 20 : 40, 1, { to: [0, 1, 0] }), 0, 0, 0, { colour: 0xe9e2d3 })
  }
  for (const s of [-1, 1]) {
    plan.wall(s * 3.9, front - 0.9, 1.4, 2.4, { y: y - 2, h: 5.6 })
    // Below the arches, beside the escalators.
    k.box(m.plaster, s * 3.2, y - 0.75, front - 2.1, 0.1, 1.6, 2.6, { colour: 0xb9c4cf, cut: 0.6 })
  }
  plan.wall(0, front - 0.6, 8, 1.4, { y: y + 2.3, h: 1.5 })

  // The honeycomb. One hole with its six walls, its two triangles and their lamps.
  const pitch = 1.08, side = pitch / 2, inner = 0.3, up = 0.36, one = heap({ seed: 4 }), corner = (r, i, yy) => [r * cos((i * PI) / 3), yy, r * sin((i * PI) / 3)], roofTone = 0xf2ead9
  for (let i = 0; i < 6; i++) {
    const a = corner(side - 0.045, i, 0), b = corner(side - 0.045, i + 1, 0), a1 = corner(inner, i, up), b1 = corner(inner, i + 1, up), mid = [-(a[0] + b[0]), 0, -(a[2] + b[2])]
    one.add(m.plaster, pane([a, b, b1, a1], { nu: phone ? 1 : 2, nv: phone ? 1 : 2, to: mid }), 0, 0, 0, { colour: roofTone })
    one.add(m.plaster, pane([corner(side, i, 0), corner(side, i + 1, 0), b, a], { nu: 1, nv: 1, to: [0, -1, 0] }), 0, 0, 0, { colour: roofTone })
  }
  const flat = (r, n, yy) => {
    const g = new T.CircleGeometry(r, n)
    return g.rotateX(PI / 2).translate(0, yy, 0)
  }
  one.add(m.plaster, flat(inner, 6, up), 0, 0, 0, { colour: 0xcfc6b4 })
  for (const s of [-1, 1]) {
    const tz = (s * side * 2) / sqrt(3), g = new T.CircleGeometry(side / sqrt(3), 3).rotateX(PI / 2).rotateY(s > 0 ? -PI / 2 : PI / 2)
    one.add(m.plaster, g, 0, 0, tz, { colour: roofTone })
    one.add(metal, new T.LatheGeometry([[0.08, 0], [0.097, -0.015], [0.114, 0]].map(([r, h]) => new T.Vector2(r, h)), phone ? 8 : 12), 0, 0, tz, { colour: 0xb9a888 })
  }
  const cell = one.done(null, { ambient: 0 }), out = [0, 0, 0]
  relight(cell, (px, py, pz, nx, ny, nz, o) => {
    // It is lit from below, by the floor: the deeper, the darker.
    const e = ny < -0.5 ? (py > 0.2 ? 0.27 : 0.5) : mix(0.42, 0.2, soft(0, up, py)) * (0.86 + 0.24 * nz + 0.14 * nx)
    o[0] = e
    o[1] = e * 0.79
    o[2] = e * 0.55
  })
  void out
  const cells = [], lamps = []
  for (let j = -12; j <= 12; j++) for (let i = -12; i <= 12; i++) {
    const x = (i + (j & 1) * 0.5) * pitch, zz = (j * pitch * sqrt(3)) / 2
    if (hypot(x, zz) > R + 0.7 || c + zz > dz + 0.7 || c + zz < z - 0.7) continue
    cells.push({ x, z: c + zz })
    for (const s of [-1, 1]) if (hypot(x, zz + (s * pitch) / sqrt(3)) < R - 0.3 && c + zz + (s * pitch) / sqrt(3) < dz - 0.2 && c + zz + (s * pitch) / sqrt(3) > z + 0.5) lamps.push([x, c + zz + (s * pitch) / sqrt(3)])
  }
  const comb = new T.Group()
  comb.position.y = y + h
  gate.add(comb)
  bays(comb, cell, cells, { name: 'honeycomb' })
  const eye = heap()
  eye.add(gloss, flat(0.09, phone ? 8 : 14, -0.004), 0, 0, 0, { colour: 0xffffff, glow: 1 })
  const burning = (i) => (i * 7919) % 11 < 5, shades = new T.Color()
  bays(comb, eye.done(null, { ambient: 0 }), lamps.map(([x, zz]) => ({ x, z: zz })), { tints: (i) => (burning(i) ? shades.setRGB(7, 5.4, 3.4) : shades.setRGB(0.1, 0.085, 0.06)), name: 'spots' })
  const stars = halos(lamps.filter((_, i) => burning(i)).map(([x, zz]) => [x, y + h - 0.03, zz, 0.3]), { colour: 0xffd9a0, power: 0.55 })
  gate.add(stars)
  // Nothing of the city falls through the holes at the rim.
  k.box(matt, 0, y + h + up + 0.06, c, 2 * R + 1, 0.05, 2 * R + 1, { colour: 0x2a241c })
  plan.wall(0, c, 2 * R, 2 * R, { y: y + h, h: 1 })

  // Doors to the ring under the square, and a glimpse of it.
  const n = 8, dw = 0.95
  k.box(gold, 0, y + 2.98, dz + 0.02, 8, 1.06, 0.1, { size: 2.4, cut: 0.6 })
  for (let i = 0; i < 62; i++) k.box(metal, -3.75 + i * 0.123, y + 2.78, dz - 0.05, 0.03, 0.56, 0.05, { colour: 0xa7a9a6 })
  for (const yy of [2.5, 3.07]) k.box(metal, 0, y + yy, dz - 0.05, 7.7, 0.04, 0.07, { colour: 0xa7a9a6, cut: 1 })
  doorRow(k, parts, { x: 0, z: dz, y, yaw: 0, count: n, w: dw, h: 2.2, colour: 0xb7b9b5 })
  plan.wall(0, dz + 0.3, 9, 0.4, { y, h: 3.4, clear: true })
  const day = new T.Mesh(new T.PlaneGeometry(9.5, 2.6), new T.MeshBasicMaterial({ map: underpass() }))
  day.position.set(0, y + 1.25, dz + 1.6)
  day.rotation.y = PI
  day.layers.enable(3)
  gate.add(day)

  // Gates across the hall, the booth, rails with red boards, machines at the wall.
  const gz = c + 1.6
  const row = parts.gates(k, { x: 0.35, z: gz, y, yaw: 0, count: 6 })
  const w = row.width / 2
  const booth = parts.booth(k, { x: 0.35 - w - 0.9, z: gz + 0.1, y, yaw: 0, kind: 'slats' })
  const wallX = sqrt(R * R - 1.6 * 1.6) - 0.1
  parts.barrier(k, { from: [-wallX, gz], to: [0.35 - w - 1.75, gz], y, panel: 'red' })
  parts.barrier(k, { from: [0.35 + w + 0.1, gz], to: [wallX, gz], y, panel: 'red' })
  // Rails lead to the escalators.
  for (const s of [-1, 1]) parts.barrier(k, { from: [s * 3.2, front + 0.2], to: [s * 4.1, front + 3.2], y, panel: 'red' })
  // At the wall: a red cash machine in its own little house, snacks, tickets.
  const place = (a, off = 0.55) => ({ x: (R - off) * sin(a), z: c - (R - off) * cos(a), yaw: a + PI })
  const kiosk = place(0.72, 0.62)
  k.into(kiosk.x, y, kiosk.z, -kiosk.yaw)
  k.box(gloss, 0, 1.1, 0.1, 1.7, 2.2, 0.8, { colour: 0xb3121f, cut: 0.6 })
  k.box(gloss, 0, 2.28, -0.02, 1.8, 0.24, 1.06, { colour: 0xe9e6e0, cut: 0.6 })
  k.add(gloss, new T.CylinderGeometry(0.42, 0.42, 0.04, 28).rotateX(PI / 2), 0, 1.35, -0.32, { colour: 0xf0eeea, s: [0.8, 1.15, 1] })
  k.box(gloss, 0, 1.42, -0.345, 0.34, 0.26, 0.02, { colour: 0x27475c, glow: 0 })
  k.box(metal, 0, 1.1, -0.36, 0.3, 0.05, 0.05, { colour: 0x8f8f8c })
  k.out()
  plan.wall(kiosk.x, kiosk.z, 1.8, 1, { turn: -kiosk.yaw, y, h: 2.4 })
  for (const [a, kind] of [[1.02, 'dark'], [2.28, 'orange'], [2.42, 'red']]) {
    const q = place(a, 0.5)
    parts.vending(k, { ...q, y, kind })
  }
  const window_ = place(-2.2, 0.12)
  parts.ticketWindow(k, { ...window_, y, w: 1.8 })
  parts.bin(k, { ...place(-2.55, 0.6), y })
  for (const [a, i] of [[-0.75, 2], [-1.15, 5], [-1.85, 0], [1.5, 3]]) parts.poster(k, { ...place(a, 0.12), y: y + 1.75, w: 1.5, h: 1.0, kind: i })
  parts.hanging(k, { x: 0.6, y: y + 2.75, z: gz - 0.5, yaw: 0, w: 1.3, h: 0.4, lines: 'exit', hang: 0.6 })
  const made = relight(k.done(gate, { ambient: 0 }), rule)
  for (const o of made.children) {
    if (o.material === ground) watch(o)
    else o.layers.enable(3)
  }
  void glass
  return { seat: booth.seat, doors: dz, middle: c, dispose: () => red.tilt.dispose() }
}
// Behind the doors: the ring under the square, a white wall with its black meander.
function underpass() {
  return painted(512, 144, (g, W, H) => {
    const wallOf = g.createLinearGradient(0, 0, 0, H)
    wallOf.addColorStop(0, '#6d6a62')
    wallOf.addColorStop(0.22, '#c9c7bf')
    wallOf.addColorStop(0.74, '#b9b6ad')
    wallOf.addColorStop(0.76, '#6b665e')
    wallOf.addColorStop(1, '#4b4741')
    g.fillStyle = wallOf
    g.fillRect(0, 0, W, H)
    g.filter = 'blur(1.4px)'
    g.fillStyle = '#e9eef0'
    for (let i = 0; i < 6; i++) g.fillRect(20 + i * 86, 8, 46, 7)
    g.strokeStyle = '#2a2a28'
    g.lineWidth = 5
    for (let x = -20; x < W; x += 52) {
      g.beginPath()
      g.moveTo(x, 84)
      g.lineTo(x, 54)
      g.lineTo(x + 34, 54)
      g.lineTo(x + 34, 72)
      g.lineTo(x + 18, 72)
      g.lineTo(x + 18, 64)
      g.moveTo(x, 84)
      g.lineTo(x + 52, 84)
      g.stroke()
    }
    g.fillStyle = '#8f8b81'
    for (const x of [120, 330]) g.fillRect(x, 14, 24, 96)
    g.filter = 'none'
  }, { repeat: false })
}
