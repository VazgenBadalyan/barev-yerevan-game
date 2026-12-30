// Marshal Baghramyan, opened in 1981, the plainest hall of the line and one of the
// brightest: square columns of stained white marble, a glossy film of white and beige
// stripes, a dark corridor of granite, iron benches back to back, and a wall like crumpled
// cloth with the head of the marshal before it. Upstairs a house of dark steel and glass
// with a concrete bridge right through it.
import * as T from 'three'
import { phone } from './engine.js'
import { escalatorSize, metroParts } from './metroParts.js'
import { painted } from './outingKit.js'
import { bays, granite, marble, mix, pane, plaster, polished, relight, relightSlowly, roomShine, skin, soft } from './metroPylonKit.js'
import { besideStairs, carvedHead, doorRow, gleaming, oldMarble, prism, relief, slopeTubes, veinedBricks } from './metroColumnKit.js'
import cloth from './metroCloth.json'

const { PI, abs, hypot, max, min, sin, cos, exp, floor, sqrt, asin } = Math
const bay = 4.5, count = 22, half = 49.5
// The cut through the hall, x > 0. The columns are square; over them a dark flat underside,
// at its edge a white board with the tubes before it, then the round film.
const inner = 2.6, thick = 1.15, row = inner + thick / 2, high = 2.9, edge = 7.05, wall = 10.45, marbleTop = 3
const lip = [2.28, high], ledge = [2.37, 3.2], spring = [2.43, 3.5], lamp = [2.12, 3.16], out = [4.1, high], outTop = [4.05, 3.32], lamp2 = [4.24, 3.1]
const stripes = [2.43, 1.85, 0.66, 0], filmY = (x) => 3.1 + 1.67 * sqrt(max(0, 1 - (x / 2.5) ** 2))
const vault = Array.from({ length: 19 }, (_, i) => {
  const q = mix(-1.394, PI / 2, i / 18)
  return [7.1 + (q < 0 ? 3.098 : wall - 7.1) * sin(q), 3 + 2 * cos(q)]
})
// Pairs of tubes, dark over the columns.
const pair = 1.24
const gap = `float gap(float z,float w){z=abs(mod(z+${(half - bay / 2).toFixed(2)},4.5)-2.25);w=max(w,.015);z=2.25-z;
return (1.-smoothstep(${pair.toFixed(2)}-w,${pair.toFixed(2)}+w,z))*(1.-.8*(1.-smoothstep(.03,.05+w*.5,z))*(1.-smoothstep(.02,.2,w)));}`
const inBay = (z) => z + half - bay * floor((z + half) / bay) - bay / 2

function lightOfHall() {
  const line = (list, more) => list.slice(1).map(([x1, y1], i) => ({ x0: list[i][0], y0: list[i][1], x1, y1, ...more }))
  const white = { paint: [0.76, 0.76, 0.75] }, sheet = [0.44, 0.45, 0.46], stone = { paint: [0.55, 0.52, 0.46], pass: 0.74 }, floorOf = [0.09, 0.095, 0.095]
  const film = (a, b, paint, name) => [0, 1, 2].map((i) => {
    const x0 = mix(a, b, i / 3), x1 = mix(a, b, (i + 1) / 3)
    return { x0, y0: filmY(x0), x1, y1: filmY(x1), paint, name: name + i }
  })
  return prism({
    near: 0.3,
    walls: [
      { x0: 0, y0: 0, x1: inner, y1: 0, paint: floorOf, name: 'floor' }, { x0: inner, y0: 0, x1: edge, y1: 0, paint: floorOf, name: 'platform' },
      { x0: edge, y0: 0, x1: edge, y1: -1.3, paint: [0.05, 0.05, 0.05] }, { x0: edge, y0: -1.3, x1: wall, y1: -1.3, paint: [0.06, 0.055, 0.05] },
      { x0: wall, y0: -1.3, x1: wall, y1: 0, paint: [0.05, 0.05, 0.05] }, { x0: wall, y0: 0, x1: wall, y1: marbleTop, paint: [0.55, 0.46, 0.34], name: 'marble' },
      ...line(vault.filter((_, i) => i % 3 === 0), white), { x0: 7.1, y0: 5, x1: 7.11, y1: 5, ...white, name: 'vault' },
      ...film(stripes[0], stripes[1], sheet, 'outer'), ...film(stripes[1], stripes[2], [0.32, 0.29, 0.22], 'beige'), ...film(stripes[2], stripes[3], sheet, 'middle'),
      { x0: lip[0], y0: lip[1], x1: ledge[0], y1: ledge[1], paint: [0.45, 0.45, 0.44], name: 'ledge' }, { x0: ledge[0], y0: ledge[1], x1: spring[0], y1: spring[1], paint: [0.2, 0.2, 0.19] },
      { x0: lip[0], y0: high, x1: out[0], y1: high, paint: [0.05, 0.053, 0.05], name: 'soffit' }, { x0: out[0], y0: out[1], x1: outTop[0], y1: outTop[1], paint: [0.7, 0.7, 0.68] },
      { x0: inner + 0.03, y0: 0, x1: inner + 0.03, y1: high, ...stone, name: 'row' }, { x0: inner + thick - 0.03, y0: 0, x1: inner + thick - 0.03, y1: high, ...stone, name: 'back' },
    ],
    lamps: [{ x: lamp[0], y: lamp[1], power: 1.35, colour: 0xf6f8f8 }, { x: lamp2[0], y: lamp2[1], power: 1.9, colour: 0xf6f8f8 }],
  })
}

// ------------------------------------------------------------------ one bay, x > 0
function column(k, m) {
  const a = thick / 2, across = phone ? 4 : 8, up = phone ? 6 : 14
  // Four faces of two slabs. The light of the tubes falls past the edge of the ceiling and
  // draws a slanted shadow on two of them, so these are divided finely.
  const face = (p, q, to, from, more) => k.add(m.column, skin((u, v) => [mix(p[0], q[0], u), high * v, mix(p[1], q[1], u)], more ? across : 2, up, { to, uv: (u, v) => [(from + 2 * u) / 4, v] }))
  face([row - a, a], [row - a, -a], [-1, 0, 0], 0)
  face([row - a, -a], [row + a, -a], [0, 0, -1], 2, true)
  face([row + a, -a], [row + a, a], [1, 0, 0], 1)
  face([row + a, a], [row - a, a], [0, 0, 1], 3, true)
}
function overhead(k, m, { matt, gloss, metal }) {
  k.add(matt, pane([[lip[0], high, -bay / 2], [out[0], high, -bay / 2], [out[0], high, bay / 2], [lip[0], high, bay / 2]], { cut: 0.6, to: [0, -1, 0] }), 0, 0, 0, { colour: 0xd4d4c8 })
  // The white board, the dark hollow behind the tubes.
  k.add(m.film, pane([[lip[0], lip[1], -bay / 2], [lip[0], lip[1], bay / 2], [ledge[0], ledge[1], bay / 2], [ledge[0], ledge[1], -bay / 2]], { nu: phone ? 4 : 8, nv: 1, to: [-1, -0.2, 0] }), 0, 0, 0, { colour: 0x8f9290 })
  k.add(matt, pane([[ledge[0], ledge[1], -bay / 2], [ledge[0], ledge[1], bay / 2], [spring[0], spring[1], bay / 2], [spring[0], spring[1], -bay / 2]], { nu: phone ? 2 : 4, nv: 1, to: [-1, 0, 0] }), 0, 0, 0, { colour: 0x6b6d69 })
  k.box(metal, lip[0] - 0.012, high + 0.012, 0, 0.03, 0.03, bay, { colour: 0x9c9f9d, cut: bay })
  k.add(m.plaster, pane([[out[0], out[1], -bay / 2], [out[0], out[1], bay / 2], [outTop[0], outTop[1], bay / 2], [outTop[0], outTop[1], -bay / 2]], { nu: 4, nv: 1, to: [1, 0, 0] }), 0, 0, 0, { colour: 0xd6d8d6 })
  for (const [x, y, s] of [[...lamp, 1], [...lamp2, -1]]) for (const e of [-1, 1]) {
    const z = e * (bay / 2 - pair / 2)
    k.box(metal, x + s * 0.06, y + 0.045, z, 0.09, 0.03, pair - 0.05, { colour: 0x7f8280, cut: 2 })
    k.rod(gloss, x, y, z - pair / 2 + 0.05, x, y, z + pair / 2 - 0.05, 0.042, { colour: 0xffffff, glow: 16, sides: phone ? 5 : 8, caps: false })
    for (const q of [-1, 1]) k.box(metal, x + s * 0.01, y + 0.01, z + q * (pair / 2 - 0.03), 0.07, 0.09, 0.03, { colour: 0x8a8d8b })
  }
}
const chalkWhite = 0x8b908f, beige = 0x7c7665
function filmOver(k, m) {
  const strip = (a, b, nu, colour) => k.add(m.film, skin((u, v) => {
    const x = mix(a, b, u)
    return [x, filmY(x), (v - 0.5) * bay]
  }, nu, phone ? 2 : 5, { to: [0, -1, 0] }), 0, 0, 0, { colour })
  strip(stripes[0], stripes[1], phone ? 4 : 7, chalkWhite)
  strip(stripes[1], stripes[2], phone ? 4 : 7, beige)
  strip(stripes[2], stripes[3], phone ? 2 : 4, 0x7f807d)
}
const M = 3.6, G = 4.8
function overTrack(k, m, { matt }) {
  k.add(m.plaster, skin((u, v) => {
    const i = max(0, min(17, floor(u * 18))), t = u * 18 - i, a = vault[i], b = vault[i + 1]
    return [mix(a[0], b[0], t), mix(a[1], b[1], t), (v - 0.5) * bay]
  }, phone ? 9 : 18, phone ? 1 : 2, { to: [0, -1, 0], uv: (u, v) => [u * 2, v * 1.5] }), 0, 0, 0, { colour: 0xe2e4e4 })
  k.box(matt, wall + 0.05, 3.01, 0, 0.12, 0.03, bay, { colour: 0x7a776c, cut: bay })
  // The dark foot of the wall, dirty from the brakes.
  k.box(matt, wall + 0.06, -0.86, 0, 0.1, 1.68, bay, { colour: 0x57504a, cut: bay })
}
function trackWall(k, m) {
  k.add(m.brick, pane([[wall, -0.02, -bay / 2], [wall, -0.02, bay / 2], [wall, marbleTop, bay / 2], [wall, marbleTop, -bay / 2]], { cut: 0.75, to: [-1, 0, 0], uv: [[0, 0], [bay / M, 0], [bay / M, marbleTop / 2.4], [0, marbleTop / 2.4]] }))
}
function floorOf(k, m) {
  const lay = (x0, x1, colour, cut = 0.6) => k.add(m.floor, pane([[x0, 0, bay / 2], [x1, 0, bay / 2], [x1, 0, -bay / 2], [x0, 0, -bay / 2]], { cut, to: [0, 1, 0], uv: [[bay / 2 / G, x0 / G], [bay / 2 / G, x1 / G], [-bay / 2 / G, x1 / G], [-bay / 2 / G, x0 / G]] }), 0, 0, 0, { colour })
  lay(0, row, 0xaeaca4, phone ? 0.9 : 0.4)
  lay(row, 6.42, 0xaeaca4, phone ? 0.9 : 0.42)
  lay(6.42, 6.53, new T.Color(3.6, 0.72, 0.68))
  lay(6.53, edge, 0xaeaca4)
}

// ------------------------------------------------------------------ the station
export default async function build({ heap, paint, plan, group, crowd, stage, stop, track, light, step }) {
  const parts = metroParts({ paint, plan, group, stop }), { metal, gloss, matt, stone } = parts.materials
  const hall = new T.Group(), below = new T.Group(), way = new T.Group(), gate = new T.Group()
  for (const g of [hall, below, way, gate]) group.add(g)

  // ---------------------------------------------------------------- light and stone
  const cut = lightOfHall()
  await step(0.06)
  const rule = (x, y, z, nx, ny, nz, o) => {
    const X = abs(x), sx = x < 0 ? -nx : nx, zz = inBay(z)
    // Curves are rows of straight lines in the cut: ask a little inside them.
    if (X > 4.2 && y > marbleTop - 0.02) cut.light(7.1 + (X - 7.1) * 0.93, 2.9 + (y - 2.9) * 0.93, sx, ny, nz, o)
    else if (X < 2.44 && y > 3.45) cut.light(X * 0.97, y - 0.035, sx, ny, nz, o)
    else cut.light(X, y, sx, ny, nz, o)
    let e = 1
    const d = min(hypot(X - lamp[0], y - lamp[1]), hypot(X - lamp2[0], y - lamp2[1]))
    if (d < 4) e *= 1 - (X > 4.2 && y > 3 ? 0.14 : 0.45) * cos((2 * PI * zz) / bay) * exp(-d * 1.1)
    if (abs(z) < half) {
      const near = max(0, abs(X - row) - thick / 2, abs(zz) - thick / 2)
      if (y < 0.03 && ny > 0.5) e *= 1 - 0.5 * exp(-near / 0.2)
      else if (X > 2.5 && X < 3.9 && y < 1 && abs(ny) < 0.5) e *= mix(0.66, 1, soft(0, 0.4, y))
    }
    // The tubes also shine along the hall on whatever stands across it.
    if (z < -half + 1.6 && X < 2.8 && y > 0.02) e *= 1.25
    for (const c of [0, 1, 2]) o[c] *= e
  }
  const side = (name) => {
    const sum = cut.lines.find((q) => q.name === name).out.map((a) => a.reduce((x, y) => x + y, 0))
    return [name, sum[0] > sum[1] ? 0 : 1]
  }
  const fromHall = cut.picture(['floor', 'outer1', 'beige1', 'middle1', 'soffit', 'row'].map(side)), fromTrack = cut.picture(['platform', 'marble', 'vault'].map(side))
  const bright = phone ? 24 : 34, tubesIn = [[...lamp, 0.036, bright]], tubesOut = [[...lamp2, 0.036, bright]]
  const m = {}
  m.column = gleaming(paint.lit({ map: oldMarble({ seed: 21, across: 4, rows: 5, base: [212, 212, 208], rust: [142, 122, 84], stains: 0.34, foot: 0.62, spread: 10 }), roughness: 0.5, mirror: 0 }), { from: fromHall, tubes: [...tubesIn, ...tubesOut], gap, wave: 'slabs', slabs: [4, 5], blur: 0.03, base: [0.03, 0.03, 0.03] })
  await step(0.12)
  m.brick = gleaming(paint.lit({ map: veinedBricks({ seed: 31, across: 6, rows: 8, tones: [[218, 204, 172], [208, 188, 156], [202, 172, 144], [198, 195, 176], [224, 212, 186], [186, 154, 124], [220, 208, 182], [204, 196, 170], [184, 183, 171], [196, 176, 150]], dark: [158, 116, 82], ochre: [204, 164, 108], power: 0.45, spread: 9, joint: 'rgba(92,78,58,.7)' }), roughness: 0.5, mirror: 0 }), { from: fromTrack, tubes: tubesOut, gap, wave: 'slabs', slabs: [6, 8], blur: 0.014, base: [0.07, 0.07, 0.07] })
  await step(0.18)
  const paper = plaster({ seed: 18, stains: 0.12, shade: [226, 225, 220] })
  m.plaster = paint.lit({ map: paper, roughness: 0.8, mirror: 0.2 })
  m.film = gleaming(paint.lit({ roughness: 0.5, mirror: 0 }), { from: fromHall, tubes: [[...lamp, 0.036, bright * 3]], gap, wave: 'sheets', blur: 0.003, base: [0.14, 0.14, 0.14] })
  const black = marble({ rows: 8, across: 6, bond: 0.5, base: [90, 94, 88], spread: 8, cloud: [58, 62, 60], veins: [98, 104, 100], vein: 0.1, stain: [96, 92, 78], stains: 0.04, bright: 0.08, joint: 'rgba(12,12,12,.85)', light: 'rgba(150,156,150,.14)', seed: 44, drips: 0.12 })
  m.black = gleaming(paint.lit({ map: black, roughness: 0.4, mirror: 0 }), { from: fromHall, tubes: tubesIn, gap, wave: 'slabs', slabs: [6, 8], blur: 0.016, base: [0.07, 0.07, 0.07] })
  m.granite = paint.lit({ map: black, roughness: 0.32, mirror: 0.9 })
  await step(0.24)
  const grey = granite({ seed: 14, tones: [[86, 88, 86], [80, 82, 80], [92, 94, 91], [84, 85, 84]], lengths: [0.6, 0.6, 0.9], lane: 0.6, wear: 0.16, spread: 0.2, dust: [160, 158, 146], joint: 'rgba(12,12,12,.8)' })
  const shiny = [], mirror = phone ? null : polished({ power: 0.85, blur: 1.1, dark: 0.075, floors: () => shiny }), watch = (o) => mirror && shiny.push(mirror.watch(o))
  m.floor = mirror ? mirror.finish(paint.lit({ map: grey.map, roughness: 0.4, mirror: 0.2 }), { tilt: grey.tilt, amount: 0.012 }) : gleaming(paint.lit({ map: grey.map, roughness: 0.4, mirror: 0 }), { from: fromHall.slice(0, 1), tubes: [...tubesIn, ...tubesOut], gap, wave: 'floor', slabs: [6, 8], blur: 0.045, base: [0.03, 0.03, 0.03], more: 'seen=seen*.55+vec3(.1,.105,.11);' })
  // Upstairs it lies in daylight, so there it is another skin on the phone.
  m.ground = mirror ? m.floor : paint.lit({ map: grey.map, roughness: 0.3, mirror: 1 })
  await step(0.32)

  // ---------------------------------------------------------------- the hall, bay by bay
  const middle = Array.from({ length: count }, (_, i) => -half + bay / 2 + i * bay), both = (list) => list.flatMap((z) => [{ x: 0, z, turn: 0 }, { x: 0, z, turn: PI }]), sides = both(middle)
  // The film and the tubes go on over the dark corridor.
  const corridor = half + 2 * bay, long = both([...middle, half + bay / 2, half + bay * 1.5])
  const tone = new T.Color(), some = (i, k) => { const a = sin(i * 12.9898 + k * 4.7) * 43758.5453; return a - floor(a) }
  const make = (fill, places, options) => {
    const k = heap({ seed: 5 })
    fill(k)
    // Worked out in the numbers of a bay in the middle: its column stands at z = 0.
    return bays(hall, relight(k.done(null, { ambient: 0 }), (x, y, z, ...q) => rule(x, y, z + bay / 2, ...q)), places, options)
  }
  make((k) => column(k, m), sides, { slips: (i) => [floor(some(i, 1) * 4) / 4, 0], tints: (i) => tone.setRGB(0.96 + 0.09 * some(i, 2), 0.95 + 0.09 * some(i, 2), 0.92 + 0.09 * some(i, 2) + 0.05 * some(i, 3)), name: 'columns' })
  await step(0.38)
  make((k) => (overhead(k, m, parts.materials), filmOver(k, m)), long, { name: 'ceiling' })
  await step(0.42)
  make((k) => overTrack(k, m, parts.materials), sides, { name: 'track vaults' })
  make((k) => trackWall(k, m), sides, { slips: (i) => [((sides[i].turn ? -1 : 1) * sides[i].z) / M, 0], name: 'track walls' })
  make((k) => floorOf(k, m), sides, { slips: (i) => [((sides[i].turn ? -1 : 1) * sides[i].z) / G, 0], name: 'floor' }).forEach(watch)
  await step(0.46)

  // ---------------------------------------------------------------- what stands there once
  const k = heap({ seed: 8 })
  for (const s of [-1, 1]) {
    const yaw = (-s * PI) / 2, x = s * (wall - 0.012), letters = { x, yaw, h: 0.3, deep: 0.03, look: 'baghramyan', colour: 0x4a3a2a, align: 'left' }
    // Two rows with very wide gaps; the lower one begins further left.
    for (const z0 of [16, -12]) {
      const left = s > 0 ? z0 - 3.4 : z0 + 3.4, forth = s > 0 ? 1 : -1
      parts.letters(k, { ...letters, text: 'ՄԱՐՇԱԼ', y: 2.3, z: left + forth * 2.1, w: 4.2 })
      if (s < 0 && z0 > 0) await step(0.48)
      parts.letters(k, { ...letters, text: 'ԲԱՂՐԱՄՅԱՆ', y: 1.84, z: left, w: 6.9 })
    }
    parts.strip(k, { x, y: 1.55, z: s > 0 ? 6 : 26, yaw, dir: s > 0 ? 1 : -1, w: 4.6 })
    for (const [i, z] of [-37, -28, 0.5, 30].entries()) if (!phone || i % 2) parts.poster(k, { x: s * (wall - 0.02), y: 1.25, z: z * s, yaw, w: i % 2 ? 1.5 : 2.6, h: i % 2 ? 2 : 1.6, kind: i + (s > 0 ? 2 : 5), frame: i % 2 ? null : 0x8d8c86 })
    for (const e of [-1, 1]) {
      const yaw2 = e > 0 ? 0 : PI, z = e * (half - 0.02)
      parts.tunnelMouth(k, { x: s * track, z, yaw: yaw2, span: s > 0 ? [3.7, 10.9] : [-10.9, -3.7], top: 5.1, material: m.plaster, wall: 0xdcddda, ring: 0x8f908b, deep: 0.6 })
      k.box(m.plaster, s * 5.42, 1.15, e * (half - 0.13), 3.36, 2.3, 0.2, { colour: 0xd8d8d2, cut: 0.6 })
      parts.cabinet(k, { x: s * 4.7, y: 1.02, z: e * (half - 0.24), yaw: yaw2, w: 0.86, h: 1.98 })
      parts.plate(k, { x: s * 4.7, y: 1.55, z: e * (half - 0.36), yaw: yaw2, kind: 'noEntry' })
      parts.clock(k, { x: s * 6.4, y: 3.45, z: e * (half - 0.3), yaw: yaw2, dir: s > 0 ? 1 : -1, h: 0.2, colour: 0xff4a34 })
      plan.wall(s * 5.4, e * (half + 0.05), 3.5, 0.56)
    }
    k.box(matt, s * (edge - 0.1), -0.115, 0, 0.2, 0.22, 2 * half, { colour: 0x5a5a57, cut: 1.2 })
    k.box(matt, s * (edge - 0.42), -0.8, 0, 0.1, 1.2, 2 * half, { colour: 0x2a2826, cut: 1.7 })
    // Beside the relief, and where the row of columns ends in the corridor.
    k.add(m.plaster, pane([[s * 2.64, 0, -half], [s * 3.76, 0, -half], [s * 3.76, high, -half], [s * 2.64, high, -half]], { cut: 0.5, to: [0, 0, 1] }), 0, 0, 0, { colour: 0xdedcd6 })
    k.add(m.black, pane([[s * inner, 0, half], [s * 3.76, 0, half], [s * 3.76, high, half], [s * inner, high, half]], { cut: 0.6, to: [0, 0, -1], uv: [[0, 0], [0.4, 0], [0.4, 1], [0, 1]] }))
    k.add(m.black, pane([[s * inner, 0, half], [s * inner, 0, corridor], [s * inner, high, corridor], [s * inner, high, half]], { cut: 0.5, to: [-s, 0, 0], uv: [[half / 4, 0], [corridor / 4, 0], [corridor / 4, high / 3], [half / 4, high / 3]] }))
    plan.wall(s * (inner + 0.6), (half + corridor) / 2, 1.2, corridor - half)
  }
  // Iron benches back to back in the middle, the sheet with the ways, two bins.
  const seats = []
  for (const z of [-31.5, -9, 13.5]) seats.push(...parts.bench(k, { x: 0, z, yaw: PI / 2, kind: 'double', w: 1.6 }).seats)
  parts.directions(k, { x: 0, y: 2.6, z: 36, yaw: PI, w: 2.2, h: 1.1, hang: 1.5 })
  for (const [x, z] of [[4.3, -18], [-4.3, 9]]) parts.bin(k, { x, z, kind: 'steel' })
  k.add(m.floor, pane([[-inner, 0, corridor], [inner, 0, corridor], [inner, 0, half], [-inner, 0, half]], { cut: 0.6, to: [0, 1, 0], uv: [[corridor / G, -inner / G], [corridor / G, inner / G], [half / G, inner / G], [half / G, -inner / G]] }), 0, 0, 0, { colour: 0xaeaca4 })
  // The end of the film over the frame.
  k.add(m.plaster, pane([[-2.7, high - 0.2, corridor], [2.7, high - 0.2, corridor], [2.7, 4.9, corridor], [-2.7, 4.9, corridor]], { cut: 0.4, to: [0, 0, -1] }), 0, 0, 0, { colour: 0xc9ccca })
  // The pillar before the wall of cloth, grey-pink granite in two pieces.
  const px = -half + 1.15, pillar = { colour: 0x857469, size: 1.4, cut: 0.35 }
  k.box(stone, 0, 0.13, px, 0.7, 0.26, 0.7, { ...pillar, colour: 0x776459 })
  k.box(stone, 0, 0.7, px, 0.67, 0.87, 0.67, pillar).box(stone, 0, 1.585, px, 0.67, 0.885, 0.67, pillar)
  k.box(stone, 0, 1.139, px, 0.655, 0.012, 0.655, { colour: 0x3a302b })
  plan.wall(0, px, 0.7, 0.7, { h: 2.1 })
  for (const x of [-2.1, -1.78]) k.box(gloss, x, 3.24, -half + 0.12, 0.17, 0.17, 0.07, { colour: 0xf2f2ee })
  const once = await relightSlowly(k.done(hall, { ambient: 0 }), rule, () => step(0.5))
  for (const o of once.children) mirror && o.material === m.floor ? watch(o) : o.layers.enable(3)
  await step(0.56)

  // The wall of cloth, and the head: a plain old soldier, nobody's portrait.
  const sheet = await relief({ paint, path: 'textures/metro-cloth.jpg', data: cloth.wall, warm: [0.72, 0.65, 0.56], least: 0.5, from: fromHall, tubes: tubesIn, gap, gloss: 0.05 })
  const r = heap()
  r.add(sheet.material, sheet.geometry, 0, -0.054, -half + 0.01, { colour: 0xf0ece4 })
  const cover = relight(r.done(hall, { ambient: 0 }), (x, y, z, nx, ny, nz, o) => rule(x, max(0.05, y), -half + 0.01, nx, ny, nz, o))
  await step(0.58)
  const headStuff = paint.lit({ color: 0xb3a68e, roughness: 0.38, mirror: 0.5 }), bust = new T.Group()
  // Fine for whoever stands before it, plain for the rest of the hall.
  const heads = (phone ? [2] : [1, 3]).map((fine) => new T.Mesh(carvedHead(cloth.head, fine), headStuff))
  // Lit where it stands: its corners in the numbers of the hall.
  for (const o of heads) o.geometry.scale(1.09, 1.04, 1.08).translate(0, 2.02, px)
  bust.add(...heads)
  await step(0.6)
  for (const o of heads) (relight({ children: [o] }, rule), await step(0.62))
  hall.add(bust)
  for (const o of [...cover.children, ...heads]) o.layers.enable(3)
  const t = heap({ seed: 3 })
  for (const s of [-1, 1]) parts.track(t, { x: s * track, z0: -half - 0.5, z1: half + 0.5 })
  for (const o of t.done(below, { ambient: 0 }).children) (relight({ children: [o] }, rule), await step(0.65))
  await step(0.66)

  // ---------------------------------------------------------------- the way up
  const y1 = 18, sleeve = 7.6, foot = corridor + 7, f = heap({ seed: 12 }), R = 3.34, axis = 1.15, run = escalatorSize({ rise: y1, lanes: 3 }).run
  const stairs = parts.escalator(f, { x: 0, z: foot, y: 0, yaw: PI, rise: y1, lanes: ['down', 'still', 'up'], wood: true, panel: 0xb58534, deck: 0xc8963f, trim: 0xc9c8c2, lamps: 'lines', lampPower: 0.46, vault: { r: R, axis, colour: 0xf0f0ec, material: m.plaster, band: 0x96201c, to: run - sleeve } })
  besideStairs(f, parts.materials.wood, stairs, { z: foot, to: run - 3.25, colour: 0xc8963f, panel: 0xb58534, waist: [run - sleeve, 3.215], band: 0x8c211c })
  slopeTubes(f, parts.materials, stairs, { z: foot, to: run - sleeve, sides: phone ? 5 : 7 })
  const topZ = foot + run
  // The day of the hall above reaches the head of the escalators.
  for (const [q, power] of [[0.6, 0.85], [3.4, 0.55]]) f.lamp(0, y1 + 3.4 - q * 0.35, topZ - q, { long: 5, power: power * (1 - 0.6 * (light?.evening ?? 0)), colour: 0xf2f6f4 })
  foyer({ f, m, parts, plan, z0: corridor, z1: foot, R, axis })
  await step(0.76)
  const lower = f.done(way, { ambient: 0x656664 })
  for (const o of lower.children) o.material === m.floor && mirror ? watch(o) : o.layers.enable(3)
  plan.floor(0, (half + foot) / 2, 2 * R, foot - half + 0.06)
  await step(0.84)
  const top = gateHall({ heap, parts, plan, gate, m, watch, light, y: y1, z: topZ, R, axis })
  await step(0.94)

  // ---------------------------------------------------------------- floors and walls
  plan.floor(0, 0, 2 * edge, 2 * half + 0.1)
  for (const s of [-1, 1]) {
    for (const z of middle) plan.wall(s * row, z, thick, thick)
    plan.wall(s * row, 0, 1.9, 2 * half, { y: high, h: 0.8 })
    plan.wall(s * (wall + 0.2), 0, 0.5, 2 * half)
    plan.wall(s * 7, 0, 5.5, 2 * half, { y: 4.7, h: 1 })
  }
  plan.wall(0, 2, 5, 2 * half + 12, { y: 4.65, h: 1 })
  plan.wall(0, -half - 0.05, 8, 0.6)

  // What metal and plaster see: the bright film above, a dark floor; upstairs the windows.
  const env = roomShine(stage.renderer, [m.plaster, m.floor, m.granite, m.ground, headStuff, ...Object.values(parts.materials)], (x, y) => {
    const e = y > 0 ? 0.4 + 0.3 * y : 0.13 - 0.05 * y, w = exp(-((y - 0.28) ** 2) * 40) * 1.1
    return [e * 0.96 + w * 0.9, e + w, e + w * 1.08]
  })

  // ---------------------------------------------------------------- people
  const folk = [
    { ...seats[1], style: 1, face: 7, shirt: 0x5a4f62, name: 'the woman on the bench', lines: [['Նայե՛ք առաստաղին. լույսերը պարում են։', 'Look up at the ceiling: the lamps dance in it when a train comes.'], ['Ամռանն այստեղ զով է։', 'It is cool here in summer. Half the people on these benches are not waiting for a train.']] },
    { ...seats[2], style: 5, face: 3, shirt: 0x3c4a44 },
    { x: 5.4, z: 5.2, yaw: PI / 2, pose: 'phone', style: 3, face: 2, shirt: 0x39424e },
    { x: -5.5, z: -12.6, yaw: -PI / 2, pose: 'stand', style: 2, face: 5, shirt: 0x6d5b4c },
    { x: 1.6, z: -24, yaw: PI, style: 4, face: 8, shirt: 0x7a7468, path: [[1.7, -43], [1.6, 52]], speed: 1.2 },
    { x: -1.6, z: 30, yaw: 0, style: 9, face: 9, shirt: 0x4d5f7a, path: [[-1.6, 54], [-1.7, -42]], speed: 1.25 },
    { x: 2.05, z: -44.4, yaw: 0.35, pose: 'stand', style: 6, face: 11, shirt: 0x53604f },
    { x: 1.5, z: 27.6, yaw: 0.9, pose: 'chat', style: 5, face: 12, shirt: 0x44505f }, { x: 2.2, z: 27, yaw: -2.2, pose: 'chat', style: 9, face: 13, shirt: 0x8a5a55 },
    { x: 5.6, z: -26, yaw: PI / 2, pose: 'phone', style: 6, face: 14, shirt: 0x8a8577 },
    { x: 2.4, y: y1, z: topZ + 21.4, yaw: PI, pose: 'phone', style: 4, face: 6, shirt: 0x232c3e },
  ].filter((_, i) => !phone || [0, 2, 3, 6, 10].includes(i))
  const guard = { ...top.seat, style: 1, face: 4, shirt: 0x2b3f6b, name: 'the attendant', keeps: true, lines: [['Բարև ձեզ։ Քարտը մոտեցրեք կարդացողին։', 'Hello. Hold your card to the reader.'], ['Այգու կողմի դուռը փակ է։', 'The door to the park is closed today. Please use the stairs to the avenue.']] }
  for (const q of [...folk, guard]) crowd.add(q)

  let beat = 0
  return {
    mirror: mirror?.target,
    entry: { x: top.door.x + 2, z: top.door.z, y: y1, yaw: PI / 2 },
    platform: { x: 0, z: 18, y: 0, yaw: 0 },
    exits: [{ x: top.door.x + 0.5, z: top.door.z, y: y1, r: 2.8, text: 'Go up to Baghramyan Avenue' }],
    lens(p) {
      if (p.y > 0.6 && p.y < y1 - 0.6) return { back: 2.1, up: 1.68, side: 0.2, fov: 62 }
      if (p.y < 1 && abs(p.x) > 2.2 && abs(p.x) < 4.2) return { back: 1.9, up: 1.62, side: 0.2, fov: 63 }
      if (p.y < 1 && abs(p.x) > 4) return { back: 2.4, up: 1.66, side: 0.3, fov: 62 }
      return { back: 3, up: 1.66, side: 0.46, fov: 60 }
    },
    where: (p) => [stop.hy, stop.name, p.y > y1 - 1 ? 'GATE HALL' : p.y > 0.6 || p.z > corridor ? 'ESCALATORS' : 'YEREVAN METRO'],
    offers: () => [],
    update(dt, time, you, tables) {
      parts.update(dt, time, you, tables)
      // Only what can be seen from here is drawn.
      const up = you.y > 14 || you.z > topZ - 6, low = you.y < 10.5 && you.z < topZ - 3
      hall.visible = below.visible = low
      if (heads[1]) heads[0].visible = !(heads[1].visible = you.z > -half + 20)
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
      paper.dispose()
      group.traverse((o) => o.isInstancedMesh && o.dispose())
    },
    // For tests in the browser.
    test: { hall, below, way, gate, mirror, m, cut, parts, top },
  }
}

// ------------------------------------------------------------------ the foot of the escalators
// Wider than the corridor: walls of dark granite, a white vault, the glass cabin.
function foyer({ f, m, parts, plan, z0, z1, R, axis }) {
  const { gloss, matt, metal } = parts.materials, dado = 2.3, a0 = asin((dado - axis) / R), jamb = 0.5, z2 = z0 + jamb
  const roof = Array.from({ length: 21 }, (_, i) => {
    const a = mix(a0, PI - a0, i / 20)
    return [(R + 0.02) * cos(a), axis + (R + 0.02) * sin(a)]
  })
  f.pull(m.plaster, roof, z2, z1 + 0.5, { smooth: true, inward: true, size: 3, colour: 0xf0f0ec, cut: 1.1 })
  // A heavy dark frame between both, as in every deep station: a gate may close here.
  for (const s of [-1, 1]) {
    f.box(matt, s * (inner + 0.02), high / 2, z0 + jamb / 2, 0.36, high, jamb + 0.06, { colour: 0x2f3438, cut: 0.7 })
    f.box(m.granite, s * (inner + R + 0.1) / 2, high / 2, z2 - 0.05, R - inner + 0.1, high, 0.1, { size: 3, cut: 0.6, colour: 0xc8c8c8 })
    const x = s * (R - 0.05)
    f.add(m.granite, pane([[x, 0, z2], [x, 0, z1], [x, dado, z1], [x, dado, z2]], { cut: 0.6, to: [-s, 0, 0], uv: [[z2 / 4, 0], [z1 / 4, 0], [z1 / 4, dado / 3], [z2 / 4, dado / 3]] }), 0, 0, 0, { colour: 0xe8e8e8 })
    f.box(matt, s * (R - 0.03), dado + 0.02, (z2 + z1) / 2, 0.08, 0.04, z1 - z2, { colour: 0x4a4d4b, cut: 1.2 })
    plan.wall(s * (R + 0.08), (z0 + z1) / 2, 0.3, z1 - z0 + 0.4)
    plan.wall(s * (inner + R) / 2 + s * 0.1, z0 + jamb / 2, R - inner + 0.3, jamb)
    const lx = s * 1.5, ly = axis + sqrt(R * R - 2.25) - 0.06
    for (let i = 0; i < 3; i++) f.rod(gloss, lx, ly, z2 + 0.8 + i * 1.7, lx, ly, z2 + 2.3 + i * 1.7, 0.03, { colour: 0xf4f8ff, glow: 2.4, sides: 7 })
    f.lamp(s * 1.45, ly - 0.15, z2 + 3.2, { long: 5, ry: PI / 2, power: 0.5, colour: 0xf3f6ff })
  }
  f.box(matt, 0, high - 0.1, z0 + jamb / 2, 2 * inner, 0.2, jamb + 0.06, { colour: 0x2f3438, cut: 0.7 })
  f.add(m.plaster, pane([[-R, high, z2], [R, high, z2], [R, 4.6, z2], [-R, 4.6, z2]], { cut: 0.6, to: [0, 0, 1] }), 0, 0, 0, { colour: 0xe4e4de })
  f.add(m.floor, pane([[-R, 0, z1], [R, 0, z1], [R, 0, z0], [-R, 0, z0]], { cut: 0.7, to: [0, 1, 0], uv: [[z1 / G, -R / G], [z1 / G, R / G], [z0 / G, R / G], [z0 / G, -R / G]] }))
  parts.booth(f, { x: -1.02, z: z1 - 2.2, yaw: 0, kind: 'slats' })
  for (const x of [-1.02, 1.02]) parts.barrier(f, { from: [x, z1 - 0.3], to: [x, z1 - 1.3] })
  parts.plate(f, { x: 0, y: 3.6, z: z1 - 1.2, yaw: 0, kind: 'exit', glow: 1 })
  parts.cabinet(f, { x: -R + 0.08, y: 1.4, z: z1 - 3.4, yaw: PI / 2, w: 0.5, h: 0.8 })
  void metal
}

// ------------------------------------------------------------------ the glass house
// Half sunk into the slope: dark granite up to 2.5 m, above it glass on all sides, a black
// roof on steel beams. The bridge to the park goes through its upper half.
function gateHall({ heap, parts, plan, gate, m, watch, light, y, z, R, axis }) {
  const W = 12, z0 = z - 3.2, z1 = z0 + 27.2, h = 5.6, sill = 2.5, k = heap({ seed: 21 }), { metal, gloss, matt, rough, glass, wood, stone } = parts.materials
  const mid = (z0 + z1) / 2, bridge = [z0 + 11.5, z0 + 16.5], day = 1 - 0.93 * (light?.evening ?? 0), night = 1 - day
  // Daylight through four walls of glass; in the evening the bulbs and tubes.
  const from = [[-W, 0, 1], [W, 0, 1], [0, z0, 0], [0, z1, 0]]
  const rule = (px, py, pz, nx, ny, nz, o) => {
    const v = py - y
    let e = 0.05
    for (const [wx, wz, sideways] of from) {
      const dx = sideways ? wx - px : 0, dz = sideways ? 0 : wz - pz, dy = 4.3 - v, l = hypot(dx, dy, dz) || 1, face = (dx * nx + dy * ny + dz * nz) / l
      if (face > -0.1) e += (1.2 * (face + 0.1)) / 1.1 / (1 + (l * l) / 46)
    }
    // Under the bridge it is darker.
    const under = soft(bridge[0] - 1.5, bridge[0] + 0.6, pz) * (1 - soft(bridge[1] - 0.6, bridge[1] + 1.5, pz)) * (v < 2.95 ? 1 : 0)
    e *= 1 - 0.4 * under * (ny > 0.3 ? 1 : 0.6)
    if (ny < -0.5) e = 0.1 + 0.16 * exp(-min(W - abs(px), pz - z0, z1 - pz) / 4)
    if (v < 0.35 && v > 0 && abs(ny) < 0.5) e *= mix(0.66, 1, soft(0, 0.35, v))
    // The passage of the escalators gets what falls in from the front.
    if (pz < z0 - 0.02 && pz > z0 - 5) e = 0.12 + 0.4 * exp((pz - z0) / 2.2)
    const lamps = 0.2 + 0.16 * max(0, ny) + 0.1 * (1 - abs(ny))
    o[0] = e * day * 0.94 + lamps * (0.4 + 0.9 * night)
    o[1] = e * day + lamps * (0.36 + 0.78 * night)
    o[2] = e * day * 1.06 + lamps * (0.28 + 0.56 * night)
  }

  // The floor with the well of the escalators.
  const lay = (x0, x1, a, b, cut = 1.1) => k.add(m.ground, pane([[x0, y, b], [x1, y, b], [x1, y, a], [x0, y, a]], { cut, to: [0, 1, 0], uv: [[b / G, x0 / G], [b / G, x1 / G], [a / G, x1 / G], [a / G, x0 / G]] }), 0, 0, 0, { colour: 0xc9bdb2 })
  const well = 3.12
  lay(-W, W, z - 0.02, z1)
  lay(-W, -well, z0, z - 0.02)
  lay(well, W, z0, z - 0.02)
  plan.floor(0, (z + z1) / 2, 2 * W, z1 - z, y)
  for (const s of [-1, 1]) {
    plan.floor((s * (W + well)) / 2, (z0 + z) / 2, W - well, z - z0 + 0.04, y)
    k.box(m.granite, s * (well - 0.03), y - 0.7, (z0 + z) / 2, 0.06, 1.4, z - z0, { size: 3, cut: 0.8, colour: 0x9a9a9a })
  }

  // Granite below, glass above. Doors under the ends of the bridge.
  const doorZ = z0 + 18.2, dw = 0.95, n = 4, gapHalf = (n * dw) / 2 + 0.05
  const block = (x0, za, x1, zb, to, low = 0, up = sill) => k.add(m.granite, pane([[x0, y + low, za], [x1, y + low, zb], [x1, y + up, zb], [x0, y + up, za]], { cut: 0.8, to, uv: [[(x0 + za) / 4, low / 3], [(x1 + zb) / 4, low / 3], [(x1 + zb) / 4, up / 3], [(x0 + za) / 4, up / 3]] }), 0, 0, 0, { colour: 0xd8c6ba })
  for (const s of [-1, 1]) {
    block(s * W, z0, s * W, doorZ - gapHalf, [-s, 0, 0])
    block(s * W, doorZ + gapHalf, s * W, z1, [-s, 0, 0])
    block(s * W, doorZ - gapHalf, s * W, doorZ + gapHalf, [-s, 0, 0], 2.24)
    plan.wall(s * (W + 0.15), mid, 0.4, z1 - z0, { y, h: 7 })
    // The ledge under the glass.
    k.box(stone, s * (W - 0.02), y + sill + 0.02, mid, 0.16, 0.05, z1 - z0, { colour: 0x4a4744, cut: 1.5 })
  }
  block(-W, z1, W, z1, [0, 0, -1])
  k.box(stone, 0, y + sill + 0.02, z1 - 0.02, 2 * W, 0.05, 0.16, { colour: 0x4a4744, cut: 1.5 })
  plan.wall(0, z1 + 0.15, 2 * W, 0.4, { y, h: 7 })
  // The escalators come up through a low opening in the granite. Behind it a short passage
  // with a flat ceiling leads to the end of their vault.
  const low = 2.14, za = z - 7.6, side = 3.22, centre = y - 2.61 + axis
  block(-W, z0, -side, z0, [0, 0, 1])
  block(side, z0, W, z0, [0, 0, 1])
  block(-side, z0, side, z0, [0, 0, 1], low)
  k.box(stone, 0, y + sill + 0.02, z0 + 0.02, 2 * W, 0.05, 0.16, { colour: 0x4a4744, cut: 1.5 })
  k.add(m.plaster, pane([[-side, y + low, za], [side, y + low, za], [side, y + low, z0], [-side, y + low, z0]], { cut: 0.8, to: [0, -1, 0] }), 0, 0, 0, { colour: 0xe2e2dc })
  k.add(m.plaster, skin((u, v) => {
    const a = PI * u, c = cos(a), s = sin(a), r = R - 0.03, q = max(r, min(abs(c) > 1e-6 ? (side + 0.1) / abs(c) : 1e9, s > 1e-6 ? (y + low + 0.05 - centre) / s : 1e9))
    return [mix(r, q, v) * c, centre + mix(r, q, v) * s, za]
  }, phone ? 20 : 36, 2, { to: [0, 0, 1] }), 0, 0, 0, { colour: 0xe2e2dc })
  for (const s of [-1, 1]) {
    k.add(m.granite, pane([[s * side, y - 3.4, za], [s * side, y - 1.2, z0], [s * side, y + low, z0], [s * side, y + low, za]], { cut: 0.8, to: [-s, 0, 0], uv: [[za / 4, -1.1], [z0 / 4, -0.4], [z0 / 4, low / 3], [za / 4, low / 3]] }))
    k.rod(gloss, s * 1.3, y + low - 0.05, za + 0.8, s * 1.3, y + low - 0.05, za + 2.3, 0.02, { colour: 0xf4f8ff, glow: 2.6, sides: 6 })
    plan.wall((s * (W + 3.1)) / 2, z0 - 0.15, W - 3.1, 0.4, { y, h: 7 })
  }
  plan.wall(0, z0 - 0.1, 7, 0.3, { y: y + low, h: 4 })

  // Black steel: posts between the panes, one bar across, beams under the roof.
  const steel = 0x24262a, top = y + h
  const frame = (x0, za, x1, zb, low) => {
    const long = hypot(x1 - x0, zb - za), bars = Math.round(long / 1.22), along = abs(x1 - x0) > 1
    for (let i = 0; i <= bars; i++) {
      const t = i / bars
      k.box(metal, mix(x0, x1, t), (y + low + top) / 2, mix(za, zb, t), 0.06, top - y - low, 0.08, { colour: steel, cut: 1.7 })
    }
    for (const yy of [y + low + 0.05, y + (low + h) / 2 + 0.3, top - 0.08]) k.box(metal, (x0 + x1) / 2, yy, (za + zb) / 2, along ? long : 0.07, 0.07, along ? 0.07 : long, { colour: steel, cut: 3 })
    k.box(glass, (x0 + x1) / 2, (y + low + top) / 2, (za + zb) / 2, along ? long : 0.012, top - y - low, along ? 0.012 : long, { cut: 9 })
  }
  for (const s of [-1, 1]) frame(s * W, z0, s * W, z1, sill)
  frame(-W, z1, W, z1, sill)
  frame(-W, z0, W, z0, sill)
  k.add(matt, pane([[-W, top, z0], [W, top, z0], [W, top, z1], [-W, top, z1]], { cut: 1.7, to: [0, -1, 0] }), 0, 0, 0, { colour: 0x4b494c })
  for (let i = 0; i <= 8; i++) k.box(metal, 0, top - 0.24, z0 + i * 3.4, 2 * W, 0.46, 0.2, { colour: 0x35343a, cut: 1.7 })
  for (const x of [-6, 0, 6]) k.box(metal, x, top - 0.14, mid, 0.16, 0.26, z1 - z0, { colour: 0x35343a, cut: 1.7 })

  // The bridge, concrete, five metres wide; its rails show above it.
  k.box(rough, 0, y + 3.5, (bridge[0] + bridge[1]) / 2, 2 * W, 1.1, bridge[1] - bridge[0], { colour: 0xb9b5a6, size: 2.6, cut: 1 })
  for (const e of bridge) {
    for (let x = -W + 0.6; x < W; x += 1.9) k.box(metal, x, y + 4.5, e, 0.06, 0.95, 0.06, { colour: 0x8b9296 })
    for (const yy of [4.98, 4.6, 4.25]) k.box(metal, 0, y + yy, e, 2 * W, yy > 4.9 ? 0.08 : 0.04, 0.05, { colour: 0x8b9296, cut: 3 })
  }
  plan.wall(0, (bridge[0] + bridge[1]) / 2, 2 * W, bridge[1] - bridge[0], { y: y + 2.95, h: 1.2 })

  // Long lamps and bare bulbs hang below the beams and the bridge.
  for (const [x, zz, low] of [[-4, 5.2, 5], [4, 5.2, 5], [-4, 9.4, 5], [4, 9.4, 5], [-4, 19.6, 5], [4, 19.6, 5], [-6, 12.6, 2.9], [0, 12.6, 2.9], [6, 12.6, 2.9], [-6, 15.5, 2.9], [0, 15.5, 2.9], [6, 15.5, 2.9], [-4, 24, 5], [4, 24, 5]]) {
    k.box(gloss, x, y + low - 0.05, z0 + zz, 1.3, 0.09, 0.16, { colour: 0xdadbd6, cut: 2 })
    k.rod(gloss, x - 0.58, y + low - 0.115, z0 + zz, x + 0.58, y + low - 0.115, z0 + zz, 0.02, { colour: 0xf4f8ff, glow: 2.6, sides: 6 })
  }
  for (const [x, zz, low] of [[-1.8, 5.2, 5], [1.8, 9.4, 5], [-3, 13.2, 2.95], [3, 13.2, 2.95], [-3, 15, 2.95], [3, 15, 2.95], [1.8, 24, 5]]) {
    k.rod(rough, x, y + low, z0 + zz, x, y + low - 0.22, z0 + zz, 0.008, { colour: 0x111111, sides: 4 })
    k.rod(rough, x, y + low - 0.22, z0 + zz, x, y + low - 0.29, z0 + zz, 0.022, { colour: 0x1b1b1b, sides: 7 })
    k.add(gloss, new T.SphereGeometry(0.045, 9, 7), x, y + low - 0.35, z0 + zz, { colour: 0xffe2b0, glow: 4.5 })
  }

  // Doors: to the stairs of the avenue at −x, to the park at +x, closed today.
  for (const s of [-1, 1]) doorRow(k, parts, { x: s * (W - 0.04), z: doorZ, y, yaw: (-s * PI) / 2, count: n, w: dw, h: 2.16, colour: 0x8d9092, ways: () => (s > 0 ? 'in' : 'out') })
  parts.plate(k, { x: W - 0.12, y: y + 1.35, z: doorZ - 0.5, yaw: -PI / 2, kind: 'noEntry' })
  parts.hanging(k, { x: -W + 3.4, y: y + 2.5, z: bridge[1] - 0.4, yaw: PI / 2, w: 1.3, h: 0.4, lines: 'exit', hang: 0.3 })

  // The counter at the far wall: books behind it, a round clock over it.
  const cz = z1 - 1.1
  k.box(gloss, -1.5, y + 0.5, cz, 9, 1, 0.12, { colour: 0xb7964e, cut: 1 })
  k.box(wood, -1.5, y + 1.04, cz + 0.15, 9.1, 0.07, 0.62, { colour: 0x7a5a30, cut: 1.2 })
  for (const x of [-6, 3]) k.box(gloss, x, y + 0.5, cz + 0.5, 0.1, 1, 1.1, { colour: 0xb7964e })
  plan.wall(-1.5, cz + 0.45, 9.2, 1.4, { y, h: 1.1 })
  for (const [x, w] of [[-4.2, 2.6], [-1.4, 2.6], [1.4, 2.6]]) parts.board(k, { x, y: y + 1.62, z: z1 - 0.03, yaw: 0, w, h: 1.24, key: 'books', draw: books })
  const clock = [5.1, y + 2.2, z1 - 0.06], now = new Date(), hour = ((now.getHours() % 12) / 12 + now.getMinutes() / 720) * 2 * PI, minute = (now.getMinutes() / 60) * 2 * PI
  k.add(gloss, new T.CylinderGeometry(0.24, 0.24, 0.05, 28).rotateX(PI / 2), ...clock, { colour: 0x3a3a3a })
  k.add(gloss, new T.CylinderGeometry(0.22, 0.22, 0.06, 28).rotateX(PI / 2), ...clock, { colour: 0xf6f5ef })
  // Seen from the hall, the hands go round the other way than x grows.
  for (const [a, l, w] of [[hour, 0.11, 0.02], [minute, 0.17, 0.012]]) k.box(gloss, clock[0] - sin(a) * l * 0.5, clock[1] + cos(a) * l * 0.5, clock[2] - 0.036, w, l, 0.006, { rz: a, colour: 0x151515 })
  for (let i = 0; i < 12; i++) k.box(gloss, clock[0] - sin((i * PI) / 6) * 0.185, clock[1] + cos((i * PI) / 6) * 0.185, clock[2] - 0.032, 0.01, 0.035, 0.004, { rz: (i * PI) / 6, colour: 0x222222 })

  // The office beside the escalators: grey boards, glass, a metal frame.
  const ox = 7.4, oz = z0 + 2.7, ow = 5, od = 3.2, oh = 2.6
  for (const [cx, czz, w, d] of [[ox, oz + od / 2, ow, 0.05], [ox - ow / 2, oz, 0.05, od], [ox + ow / 2, oz, 0.05, od]]) {
    k.box(gloss, cx, y + 0.45, czz, w, 0.9, d, { colour: 0xa9acae, cut: 1.2 })
    k.box(gloss, cx, y + 1.7, czz, max(0.02, w - 0.06), 1.5, max(0.02, d - 0.06), { colour: 0x39423f, cut: 1.2 })
    for (const yy of [0.9, 2.5]) k.box(metal, cx, y + yy, czz, w + 0.04, 0.06, d + 0.04, { colour: 0xc4c6c4, cut: 1.5 })
    const bars = Math.round(max(w, d) / 1)
    for (let i = 0; i <= bars; i++) k.box(metal, w > d ? cx - w / 2 + (i * w) / bars : cx, y + 1.3, w > d ? czz : czz - d / 2 + (i * d) / bars, 0.06, 2.6, 0.06, { colour: 0xc4c6c4, cut: 1.4 })
  }
  k.box(gloss, ox, y + oh, oz, ow + 0.1, 0.06, od + 0.1, { colour: 0x9b9ea0, cut: 1.2 })
  plan.wall(ox, oz, ow, od, { y, h: oh })

  // Gates across the hall, the cabin, rails with blue boards.
  const gz = z0 + 14, row = parts.gates(k, { x: 0.8, z: gz, y, yaw: 0, count: 5 }), half = row.width / 2
  const booth = parts.booth(k, { x: 0.8 - half - 0.95, z: gz + 0.1, y, yaw: 0, kind: 'slats' })
  parts.barrier(k, { from: [-W + 0.12, gz], to: [0.8 - half - 1.8, gz], y, panel: 'blue' })
  parts.barrier(k, { from: [0.8 + half + 0.1, gz], to: [W - 0.12, gz], y, panel: 'blue' })
  for (const s of [-1, 1]) {
    parts.barrier(k, { from: [s * 3.2, z + 0.1], to: [s * 3.2, z + 2.6], y, panel: 'blue' })
    parts.barrier(k, { from: [s * 1.02, z + 0.1], to: [s * 1.02, z + 1.3], y })
  }
  // Machines and posters along the granite.
  for (const [zz, kind] of [[23.1, 'orange'], [24.2, 'orange'], [25.7, 'red']]) parts.vending(k, { x: -W + 0.5, z: z0 + zz, y, yaw: PI / 2, kind })
  parts.ticketWindow(k, { x: W - 0.05, z: z0 + 23.6, y, yaw: -PI / 2, w: 1.8 })
  for (const [x, zz, i] of [[-W, 7, 2], [-W, 11.4, 4], [W, 11.4, 1]]) parts.poster(k, { x: x - Math.sign(x) * 0.03, y: y + 1.5, z: z0 + zz, yaw: x < 0 ? PI / 2 : -PI / 2, w: 2, h: 1.3, kind: i })
  parts.bin(k, { x: -W + 1.6, z: doorZ + 3.2, y })
  const made = relight(k.done(gate, { ambient: 0 }), rule)
  for (const o of made.children) o.material === m.ground ? watch(o) : o.layers.enable(3)

  // What stands outside: the slope with its trees, the sky.
  const view = new T.MeshBasicMaterial({ map: park(!!light?.winter), color: new T.Color().setScalar(mix(0.05, 1.7, day)), side: T.DoubleSide }), far = 7
  for (const [x, zz, w, ry] of [[-W - far, mid, 60, PI / 2], [W + far, mid, 60, -PI / 2], [0, z1 + far, 50, PI], [0, z0 - far, 50, 0]]) {
    const o = new T.Mesh(new T.PlaneGeometry(w, 15), view)
    o.position.set(x, y + 6.4, zz)
    o.rotation.y = ry
    o.layers.enable(3)
    o.name = 'outside'
    gate.add(o)
  }
  return { seat: booth.seat, door: { x: -W, z: doorZ } }
}
// Rows of old books, seen from across a counter.
function books(g, W, H) {
  g.fillStyle = '#2b1d12'
  g.fillRect(-9, -9, W + 18, H + 18)
  const some = (i) => { const a = sin(i * 12.9898) * 43758.5453; return a - floor(a) }
  let n = 0
  for (let r = 0; r < 4; r++) {
    const y1 = H * (0.245 + r * 0.245)
    for (let x = W * 0.02; x < W * 0.97;) {
      const w = 3 + 6 * some(n++), h = H * (0.13 + 0.07 * some(n++))
      g.fillStyle = ['#8a2f2a', '#c9b98e', '#33516b', '#d9d2c0', '#5b6b3c', '#a56a34', '#3a2f3a', '#e0c46a', '#7d8a90'][floor(some(n++) * 9)]
      g.fillRect(x, y1 - h, w, h)
      g.fillStyle = 'rgba(255,255,255,.35)'
      if (some(n++) < 0.5) g.fillRect(x + 1, y1 - h * 0.7, w - 2, 2)
      x += w + 0.6
    }
    g.fillStyle = '#6b4a2a'
    g.fillRect(0, y1, W, H * 0.025)
  }
}
// Trees on a slope before a bright sky, out of focus.
function park(snow) {
  return painted(1024, 256, (g, W, H) => {
    const some = (i) => { const a = sin(i * 78.233) * 12543.123; return a - floor(a) }, sky = g.createLinearGradient(0, 0, 0, H)
    sky.addColorStop(0, '#d0dce8')
    sky.addColorStop(0.6, '#eef3f4')
    sky.addColorStop(1, '#d8dcd0')
    g.fillStyle = sky
    g.fillRect(0, 0, W, H)
    g.filter = 'blur(2px)'
    // Houses of the avenue, far away.
    for (let i = 0; i < 9; i++) {
      g.fillStyle = ['#cbb7a4', '#c4a894', '#d5cabb'][i % 3]
      g.fillRect(i * 118 + 30 * some(i), H * (0.3 + 0.12 * some(i + 9)), 70 + 40 * some(i + 5), H)
    }
    for (let i = 0; i < 46; i++) {
      const x = W * some(i + 20), y = H * (0.42 + 0.16 * some(i + 70)), r = 22 + 26 * some(i + 120)
      g.fillStyle = snow ? '#6b6258' : '#5a4a38'
      g.fillRect(x - 2, y, 4, H)
      for (let j = 0; j < 9; j++) {
        const a = some(i * 9 + j), b = some(i * 7 + j * 3)
        g.fillStyle = snow ? ['rgba(236,240,244,.6)', 'rgba(150,146,140,.35)'][j % 2] : ['rgba(74,104,48,.75)', 'rgba(110,140,66,.7)', 'rgba(150,166,82,.6)', 'rgba(56,84,44,.75)'][(i + j) % 4]
        g.beginPath()
        g.ellipse(x + (a - 0.5) * r * 1.7, y + (b - 0.6) * r * 1.7, r * 0.5, r * 0.42, 0, 0, 7)
        g.fill()
      }
    }
    // The slope and the stone edge at the foot of the glass.
    const low = g.createLinearGradient(0, H * 0.7, 0, H)
    low.addColorStop(0, snow ? '#e6eaee' : '#7d8c50')
    low.addColorStop(1, snow ? '#c9ced4' : '#5d6a40')
    g.fillStyle = low
    g.fillRect(0, H * 0.74, W, H)
    g.fillStyle = '#8a8a86'
    g.fillRect(0, H * 0.88, W, H)
    // Seen from a dark hall the day is a white haze.
    g.fillStyle = 'rgba(246,247,250,.55)'
    g.fillRect(-9, -9, W + 18, H + 18)
    g.filter = 'none'
  })
}
