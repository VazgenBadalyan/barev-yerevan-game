// The painted corner of Teryan Street 25 and Hin Yerevantsi Street 37: the front with the
// lady and the ermine, the glazed stair of rooms left of it over a small cafe, the end that
// stands back, and the stone house beyond the drive. After two photos of 2025 and 2026.
// Then Teryan 23 beside it, the house with Sergei Parajanov.
// The pictures are in muralPlan.js, their holes are the windows here.
import { noise } from '../kit.js'

const corner = 168367690,
  house = '168367657,-830,1961',
  neighbour = 1011874376,
  bare = 0x857a88,
  white = 0xd9d5d2,
  iron = 0x2f2a2c

export const takes = [[corner, 1, 2, 3, 4], [house, 2], [neighbour, 1]]
// Bushes and lamps of the old map stood in the picture.
// No crowns before Parajanov, as on the photo; the trees left of the picture stay.
export const clear = [
  { from: [-6043, 3212.4], to: [-6058, 3199], width: 8, keep: ['lamps'] },
  { from: [-6056.4, 3248], to: [-6046.6, 3237.2], width: 14, keep: ['lamps', 'furniture'] },
]
export const places = [
  // One flat front over the ends of two houses of the map, a hand in front of them.
  { name: 'the lady with the ermine', wall: [house, 2], part: 'lady' },
  { name: 'Teryan 25, glazed rooms', wall: [corner, 4], part: 'rooms' },
  { name: 'Teryan 25, side with Gioconda', wall: [corner, 1], part: 'side' },
  { name: 'Teryan 25, end', wall: [corner, 2], part: 'end' },
  { name: 'Teryan 25, step', wall: [corner, 3], part: 'step' },
  { name: 'Hin Yerevantsi 37, beyond the drive', wall: [house, 2], part: 'stone' },
  { name: 'Teryan 23', wall: [neighbour, 1], part: 'parajanov' },
]
export const front = { left: [-6044.44, 3212.18], right: [-6057.52, 3200.35], height: 14.3 }

export function build(at, place, kit) {
  if (place.part === 'lady') return lady(kit)
  if (place.part === 'stone') return stoneHouse(at, kit.levels)
  if (place.part === 'rooms') return rooms(at, kit.levels)
  if (place.part === 'side') return side(at, kit.levels)
  if (place.part === 'parajanov') return parajanov(at, kit.levels)
  if (place.part === 'step') return void at.stone({ tone: 0x7f2946, kind: 'plaster', from: 0, to: at.length })
  end(at, kit.levels)
}

function lady(kit) {
  const { MIDDLE, NEAR } = kit.levels,
    at = kit.line(front.left, front.right, front.height),
    l = at.length,
    top = front.height
  // What shows of the wall itself are the sides of the openings, in the colour around them.
  const paint = (tone, from, to, bottom, up) => at.stone({ tone, kind: 'plaster', from, to, bottom, top: up })
  paint(0xb8282b, 0, 9.3, 9.5)
  paint(0x54265c, 9.3, 14.5, 9.5)
  paint(0xc05a70, 14.5, l, 5.9)
  paint(0x8a2144, 0, 7.1, 5.9, 9.5)
  paint(0xb8282b, 7.1, 14.5, 7.4, 9.5)
  paint(0x7c1b3c, 7.1, 14.5, 2.9, 7.4)
  paint(0x6d5f6c, 0, 7.1, 2.9, 5.9)
  paint(0xb9607a, 14.5, l, 2.9, 5.9)
  paint(0x46343f, 0, 9.4, undefined, 2.9)
  paint(0x857c7b, 9.4, l, undefined, 2.9)
  // sides, eaves and the low metal roof behind them
  for (const [x, s] of [[0, 1], [l, -1]]) at.quad(s > 0 ? [[x, -0.3, -0.3], [x, -0.3, 0], [x, top, 0], [x, top, -0.3]] : [[x, -0.3, 0], [x, -0.3, -0.3], [x, top, -0.3], [x, top, 0]], s > 0 ? 0xa8262c : 0xb95a70, { kind: 'plaster' })
  at.box({ x: l / 2, y: top - 0.02, z: -0.3, w: l + 0.2, h: 0.1, d: 0.62, tone: 0x5e5a5b, kind: 'metal' })
  at.quad([[-0.1, top + 0.08, -0.3], [l + 0.1, top + 0.08, -0.3], [l + 0.1, top - 0.45, -9], [-0.1, top - 0.45, -9]], 0x77706c, { kind: 'metal' })
  for (const [x, s] of [[-0.1, 1], [l + 0.1, -1]]) {
    const side = [[x, 13.7, -9], [x, 13.7, -0.3], [x, top + 0.08, -0.3], [x, top - 0.45, -9]]
    at.quad(s > 0 ? side : [...side].reverse(), 0x8a7f7a, { kind: 'plaster' })
  }
  at.box({ x: 13.6, y: top + 0.1, z: -2, w: 0.3, h: 0.9, d: 0.3, tone: 0x9a938c })

  const bar = (x, y, w, h, tone, z = -0.17) => at.box({ x, y, z, w, h, d: 0.05, tone, faces: 'flrtb', level: MIDDLE })
  // [x, y, w, h] as in muralPlan.js. A pane above and two or three below.
  const window = ([x, y, w, h], frame, goods, seed, { cut = 0.72, posts = [-0.17, 0.17], high = [0], sill = null } = {}) => {
    at.window({ x, y, w, h, panes: 'one', frame, sill, goods, seed })
    bar(x, y + h * cut, w, 0.09, frame)
    for (const u of posts) bar(x + u * w, y, 0.09, h * cut, frame)
    for (const u of high) bar(x + u * w, y + h * cut, 0.07, h * (1 - cut), frame)
  }
  // top floor
  window([4.22, 11.6, 1.67, 1.64], white, 'home', 1)
  window([10.89, 11.58, 1.75, 1.66], white, 'home', 2)
  window([15.67, 11.58, 1.73, 1.66], white, 'home', 3)
  // third floor
  window([4.2, 7.95, 1.69, 1.67], 0xc22c30, 'home', 4, { posts: [-0.24, 0.32] })
  window([10.9, 7.81, 1.71, 1.76], 0x9a262b, 'home', 5, { posts: [-0.3, 0.3], cut: 0.78 })
  window([15.72, 7.83, 1.71, 1.71], 0x4b4240, 'home', 6, { posts: [-0.3, 0.3], high: [] })
  // second floor
  window([4.46, 4.64, 1.16, 1.73], white, 'restaurant', 7, { posts: [0], high: [] })
  window([10.98, 4.6, 1.59, 1.62], 0xc8c3c4, 'home', 8, { posts: [-0.17, 0.17], high: [-0.17, 0.17], cut: 0.68 })
  window([15.69, 4.6, 1.76, 1.66], 0xc8c3c4, 'home', 9, { posts: [-0.17, 0.17], high: [-0.17, 0.17], cut: 0.68 })
  // ground floor
  window([2.57, 1.5, 1.13, 1.64], white, 'cafe', 10, { posts: [0], cut: 0.8 })
  window([4.45, 1.47, 1.15, 1.67], white, 'cafe', 11, { posts: [0], cut: 0.8 })
  for (const q of [[11.02, 1.5, 1.59, 1.52], [15.78, 1.43, 1.59, 1.41]]) {
    window(q, 0xaaa5a2, 'home', q[0], { posts: [0], high: [], cut: 1 })
    const [x, y, w, h] = q
    for (let i = 0; i <= 11; i++) at.box({ x: x - w / 2 + (i * w) / 11, y, z: -0.05, w: 0.02, h, d: 0.02, tone: iron, faces: 'flr', level: NEAR })
    for (const v of [0.12, h / 2, h - 0.14]) at.box({ x, y: y + v, z: -0.05, w, h: 0.03, d: 0.03, tone: iron, faces: 'ftb', level: MIDDLE })
  }
  // blue windows of the stairs
  for (const [q, tone] of [[[7.58, 10.95, 1.06, 1.85], 0x55606c], [[7.65, 6.37, 1.02, 1.94], 0x3d6288], [[7.7, 3.19, 1.08, 1.85], 0x3f5a74]]) window(q, tone, 'lobby', q[1], { posts: [0], high: [0], cut: 0.7 })
  // doors to the balconies
  for (const [q, tone] of [[[2.17, 10.9, 0.81, 2.13], white], [[12.93, 10.9, 0.65, 2.43], white], [[2.27, 7.41, 0.67, 2.31], 0x8d6b57], [[12.89, 7.41, 0.67, 2.17], 0x5b5049], [[2.29, 4.0, 0.71, 2.36], 0x80604f], [[13, 4, 0.62, 1.6], white]]) {
    window(q, tone, 'home', q[1], { posts: [], high: [], cut: 0.8 })
    bar(q[0], q[1], q[2], 0.5, tone)
  }
  balcony(at, kit.levels, { x: 2.24, w: 2.14, y: 10.9, out: 0.95, slab: 0xb32a2c, tone: iron, thin: true, under: 0xa3262b })
  balcony(at, kit.levels, { x: 2.29, w: 2.12, y: 7.41, out: 0.95, slab: 0x857b74, tone: 0xd5d2cf, under: 0x6f666a })
  balcony(at, kit.levels, { x: 2.29, w: 2.12, y: 4, out: 0.95, slab: 0x2a2026, tone: iron, under: 0x4a3b42, tiles: true })
  balcony(at, kit.levels, { x: 13.43, w: 2.88, y: 10.9, out: 1.25, slab: 0x6a3a72, tone: 0xcfc6b4, under: 0x532458 })
  balcony(at, kit.levels, { x: 13.4, w: 3, y: 7.41, out: 1.25, slab: 0x7a2142, tone: 0x6d6266, under: 0x7a1c3c })
  balcony(at, kit.levels, { x: 13.45, w: 2.9, y: 4, out: 1.25, slab: 0x8d8581, tone: 0xd5d2cf, under: 0x6d6664 })
  at.box({ x: 13.45, y: 4.12, z: 1.26, w: 1.5, h: 0.92, d: 0.04, tone: 0xa7957d })
  // roofs over the two upper balconies
  for (let i = 0; i < 16; i++) at.box({ x: 1.16 + i * 0.145, y: 13.72, z: 0, w: 0.08, h: 0.07, d: 1.05, tone: 0x6f3a30, kind: 'metal', level: i % 3 ? NEAR : MIDDLE })
  for (const z of [0.05, 1]) at.box({ x: 2.24, y: 13.68, z, w: 2.3, h: 0.05, d: 0.05, tone: 0x5a4038, kind: 'metal', level: MIDDLE })
  for (const x of [1.2, 3.28]) at.box({ x, y: 11.8, z: 0.9, w: 0.035, h: 1.9, d: 0.035, tone: iron, faces: 'flrk', level: MIDDLE })
  for (const x of [12.05, 14.8]) at.box({ x, y: 10.9, z: 1.18, w: 0.06, h: 3.02, d: 0.06, tone: 0xd8d4cc, faces: 'flrk' })
  at.quad([[11.85, 13.9, 1.55], [15, 13.9, 1.55], [15, 14.15, 0], [11.85, 14.15, 0]], 0x5d5a5c, { kind: 'metal' })
  at.quad([[11.85, 14.13, 0], [15, 14.13, 0], [15, 13.88, 1.55], [11.85, 13.88, 1.55]], 0x4a4749, { kind: 'metal' })
  for (let i = 0; i < 6; i++) at.box({ x: 11.95 + i * 0.6, y: 13.85, z: 0, w: 0.05, h: 0.06, d: 1.5, tone: 0xc5c0b8, faces: 'flrb', level: NEAR })
  // coolers in the colour of the wall
  at.aircon({ x: 2.95, y: 12.98, tone: 0xb3262a })
  at.aircon({ x: 5.68, y: 9.3, tone: 0xb3262a })
  at.aircon({ x: 15.52, y: 11.04, tone: 0xbf5b70 })
  // the old lamp box, the sheet over the door, the door
  at.box({ x: 6.2, y: 1.94, w: 1.14, h: 0.24, d: 0.3, tone: 0x3a4038, kind: 'metal' })
  at.box({ x: 7.85, y: 2.24, w: 2.1, h: 0.05, d: 1.05, tone: 0x8e8b8f, kind: 'metal', faces: 'flrtb' })
  at.door({ x: 7.62, w: 1.06, h: 2.08, leaves: 2, style: 'iron', frame: 0xa9647f })
  at.plinth({ from: 8.3, top: 0.52, out: 0.05, tone: 0x6f7480 })
  // a strip of garden with a low rail
  at.bed({ x: 3.4, z: 1.05, w: 6.2, d: 0.9, plants: 'shrubs' })
}

// A thin slab with a rail of upright bars, as they hang on this wall.
function balcony(at, { MIDDLE, NEAR, FAR }, { x, w, y, out, slab, tone, under, thin, tiles }) {
  const h = 0.95,
    l = x - w / 2,
    r = x + w / 2
  at.box({ x, y: y - 0.16, w, h: 0.16, d: out, tone: slab, kind: 'plaster', faces: 'flrt' })
  at.quad([[l, y - 0.42, 0.02], [r, y - 0.42, 0.02], [r, y - 0.16, out], [l, y - 0.16, out]].reverse().map(([a, b, c]) => [a, b, c]), under, { kind: 'plaster' })
  for (const [u, s] of [[l, 1], [r, -1]]) {
    const side = [[u, y - 0.42, 0.02], [u, y - 0.16, out], [u, y - 0.16, 0.02], [u, y - 0.16, 0.02]]
    at.quad(s > 0 ? side : [side[1], side[0], side[2], side[2]], under, { kind: 'plaster', shade: 0.9 })
  }
  const t = thin ? 0.025 : 0.04
  for (const v of thin ? [0.12, 0.5, h - t] : [0.08, h - t]) {
    at.box({ x, y: y + v, z: out - 0.07, w, h: t, d: t, tone, kind: 'metal', faces: 'fktb', level: MIDDLE })
    for (const u of [l + 0.03, r - 0.03]) at.box({ x: u, y: y + v, w: t, h: t, d: out - 0.05, tone, kind: 'metal', faces: 'lrtb', level: MIDDLE })
  }
  for (const u of [l + 0.03, r - 0.03]) at.box({ x: u, y, z: out - 0.08, w: 0.045, h, d: 0.045, tone, kind: 'metal', faces: 'flrk', level: MIDDLE })
  const n = Math.round(w / (thin ? 0.3 : 0.125)),
    k = Math.round(out / (thin ? 0.3 : 0.14))
  for (let i = 1; i < n; i++) at.box({ x: l + (i * w) / n, y: y + 0.08, z: out - 0.06, w: 0.02, h: h - 0.1, d: 0.02, tone, faces: 'flr', level: NEAR })
  for (let i = 1; i < k; i++) for (const u of [l + 0.03, r - 0.03]) at.box({ x: u, y: y + 0.08, z: (i * out) / k, w: 0.02, h: h - 0.1, d: 0.02, tone, faces: 'flr', level: NEAR })
  if (!thin) at.sheet(x, y + 0.08, out - 0.05, w, h - 0.1, tone === iron ? 0x453c40 : 0x9c9598, FAR)
  // a row of scratched cream marks on the red slab of the top floor
  if (thin && !tiles && slab === 0xb32a2c)
    for (let i = 0; i < 30; i++) {
      const u = l + 0.1 + (i * (w - 0.2)) / 30,
        lean = (noise(i * 3.3) - 0.5) * 0.07
      at.quad([[u, y - 0.13 + noise(i) * 0.03, out + 0.012], [u + 0.02, y - 0.13, out + 0.012], [u + 0.03 + lean, y - 0.04, out + 0.012], [u + 0.01 + lean, y - 0.03, out + 0.012]], 0xe6cdb9, { level: NEAR })
    }
  if (!tiles) return
  // orange tiles, some of them set on a corner
  for (let i = 0; i < 13; i++) {
    const u = l + 0.08 + ((i + 0.5) * (w - 0.16)) / 13,
      s = 0.062,
      tint = [0xd8855a, 0xcf6f50, 0xdd9464][i % 3],
      z = out + 0.02,
      v = y - 0.08
    at.quad(i % 3 === 1 ? [[u, v - s * 1.25, z], [u + s * 1.25, v, z], [u, v + s * 1.25, z], [u - s * 1.25, v, z]] : [[u - s, v - s, z], [u + s, v - s, z], [u + s, v + s, z], [u - s, v + s, z]], tint, { level: MIDDLE })
  }
}

// Three floors of wide old windows in thin walls, red on top, and a wooden cafe below.
function rooms(at, { MIDDLE, NEAR }) {
  const w = 4.35,
    top = at.height,
    red = 0x9c2036
  at.stone({ tone: bare, kind: 'plaster', from: 0, to: w, bottom: 3.2, top: 11.5 })
  at.stone({ tone: red, kind: 'plaster', from: 0, to: w, bottom: 11.5 })
  at.stone({ tone: 0x8a5f3c, kind: 'wood', from: 0, to: w, top: 3.2 })
  at.box({ x: w / 2 - 0.1, y: top - 0.02, w: w + 0.3, h: 0.1, d: 0.34, tone: 0x5e5a5b, kind: 'metal' })
  // the wall behind the painted front
  at.stone({ tone: bare, kind: 'plaster', from: w, to: at.length, out: -0.6 })
  const bar = (x, y, u, h, tone, z = -0.12) => at.box({ x, y, z, w: u, h, d: 0.05, tone, faces: 'flrtb', level: MIDDLE })
  const pair = [[1.13, 1.94], [3.24, 1.82]]
  for (const [f, y, h, tone, cut] of [[0, 4.35, 1.95, 0xc9c5c0, 0.74], [1, 7.65, 2.2, white, 0.58], [2, 11.35, 1.75, 0xb52a38, 0.74]])
    pair.forEach(([x, u], i) => {
      at.window({ x, y, w: u, h, depth: 0.15, panes: 'one', frame: tone, sill: null, goods: 'home', seed: f * 7 + i })
      bar(x, y + h * cut, u, 0.08, tone)
      for (const p of f === 1 ? [-0.2, 0.2] : [-0.3, 0.02, 0.18]) bar(x + p * u, y, 0.08, h * cut, tone)
      for (const p of f === 1 ? [-0.2, 0.2] : [0.02]) bar(x + p * u, y + h * cut, 0.06, h * (1 - cut), tone)
    })
  // grooved panels below the windows
  for (const [y, h] of [[3.45, 0.75], [10.35, 0.8]])
    for (const [x, u] of pair) {
      at.box({ x, y, w: u, h, d: 0.03, tone: 0x7c717f, kind: 'plaster', faces: 'flrtb', level: MIDDLE })
      for (let i = 1; i < 17; i++) at.sheet(x - u / 2 + (i * u) / 17, y + 0.05, 0.034, 0.03, h - 0.1, 0x665b69, NEAR)
    }
  for (const x of [0.06, 2.22, 4.24]) at.box({ x, y: 3.2, w: 0.14, h: 8.1, d: 0.06, tone: 0x8b7f8d, kind: 'plaster', faces: 'flr' })
  for (const y of [10.12, 6.75, 3.2]) at.box({ x: w / 2, y, w, h: 0.12, d: 0.07, tone: 0x7d7280, kind: 'plaster', faces: 'ftb', level: MIDDLE })
  // a red carpet border under the third floor
  at.box({ x: w / 2, y: 7.42, w, h: 0.13, d: 0.09, tone: 0x8c2f2a, faces: 'ftb', level: MIDDLE })
  for (let i = 0; i < 27; i++) {
    const x = 0.1 + i * 0.158
    at.quad([[x - 0.06, 7.44, 0.095], [x + 0.06, 7.44, 0.095], [x, 7.53, 0.095], [x, 7.53, 0.095]], 0xdcc4a4, { level: NEAR })
  }
  for (const x of [0.2, 0.42, 0.62, 4.02, 4.2]) at.box({ x, y: 7.55, w: 0.14, h: 0.36, d: 0.05, tone: 0x9c3a30, faces: 'flrt', level: NEAR })
  at.aircon({ x: 3.05, y: 7.0, tone: 0xa8563c })
  // the red thread hangs through here as well
  let last = null
  for (let i = 0; i <= 16; i++) {
    const t = i / 16,
      p = [t * w, 7.35 - 0.72 * Math.sin(Math.PI * Math.min(1, t * 1.06)) + 0.05 * t]
    if (last) at.quad([[last[0], last[1] - 0.03, 0.075], [p[0], p[1] - 0.03, 0.075], [p[0], p[1] + 0.03, 0.075], [last[0], last[1] + 0.03, 0.075]], 0xb8282c, { level: MIDDLE })
    last = p
  }
  at.pipe({ x: 4.3, from: 3, to: 11, tone: 0x9aa3ae })
  at.aircon({ x: 4.02, y: 4.3 })
  // the cafe
  at.box({ x: w / 2, y: 0.02, w, h: 0.95, d: 0.05, tone: 0x94673f, kind: 'wood', faces: 'flrt' })
  at.door({ x: 0.62, w: 0.9, h: 2.2, style: 'glass', goods: 'cafe', frame: 0x23262b })
  at.display({ x: 1.72, w: 1.1, y: 1, h: 1.75, goods: 'cafe', frame: 0x23262b, transom: 0.5 })
  at.display({ x: 3.35, w: 1.7, y: 1, h: 1.75, goods: 'cafe', frame: 0x23262b, transom: 0.5 })
  at.awning({ x: w / 2, y: 3.35, w: 4.5, out: 1.3, drop: 0.45, tone: 0xd9b659 })
  at.sign({ text: 'ՍՐՃԱՐԱՆ', x: 1.7, y: 2.98, z: 1.28, w: 1.3, h: 0.2, style: 'letters', fg: '#5a4322', lit: false })
}

// The side to Teryan Street, after photos of 2011 and 2025. Its left balconies are not in
// the newer one. The two names below are those of the map.
function side(at, levels) {
  const { MIDDLE, NEAR } = levels,
    l = at.length,
    top = at.height,
    grey = 0x958a87,
    old = 0xcfcac0
  at.stone({ tone: grey, kind: 'plaster', bottom: 3.85 })
  at.stone({ tone: 0x786e6a, kind: 'plaster', to: 7.3, top: 3.85 })
  at.stone({ tone: 0xd6cfc4, kind: 'plaster', from: 7.3, top: 3.85 })
  at.plinth({ top: 0.5, out: 0.05, tone: 0x6f6864 })
  at.box({ x: l / 2, y: top - 0.02, w: l + 0.1, h: 0.1, d: 0.34, tone: 0x4e4748, kind: 'metal' })
  const bar = (x, y, w, h, tone) => at.box({ x, y, z: -0.17, w, h, d: 0.05, tone, faces: 'flrtb', level: MIDDLE })
  // [x, y, w, h] as in muralPlan.js
  const window = ([x, y, w, h], frame, seed, { cut = 0.76, posts = [-0.17, 0.17], high = posts, goods = 'home' } = {}) => {
    at.window({ x, y, w, h, panes: 'one', frame, sill: null, goods, seed })
    bar(x, y + h * cut, w, 0.08, frame)
    for (const u of posts) bar(x + u * w, y, 0.08, h * cut, frame)
    for (const u of high) bar(x + u * w, y + h * cut, 0.06, h * (1 - cut), frame)
  }
  window([3.42, 11.43, 1.58, 1.66], white, 21, { cut: 0.2 })
  window([3.42, 8.04, 1.58, 1.66], old, 22, { cut: 0.66 })
  window([3.42, 4.95, 1.58, 1.63], old, 23, { cut: 0.66 })
  window([6.59, 10.85, 1.1, 1.81], 0x3a3230, 24, { posts: [], high: [0], cut: 0.7, goods: 'lobby' })
  window([6.59, 6.63, 1.1, 1.77], 0x37322f, 25, { posts: [0], cut: 0.7, goods: 'lobby' })
  window([6.59, 3.49, 1.1, 1.7], 0x4a4440, 26, { posts: [0], cut: 0.7, goods: 'lobby' })
  window([9.53, 11.39, 1.32, 1.72], white, 27, { posts: [0.17], high: [], cut: 0.75 })
  window([9.74, 7.96, 1.75, 1.62], 0x6d1c44, 28, { cut: 0.8 })
  window([9.72, 4.95, 1.78, 1.62], old, 29, { cut: 0.68 })
  window([14.42, 11.49, 1.83, 1.66], 0xd8cba6, 30, { cut: 0.68 })
  bar(14.42, 11.49 + 0.55, 1.83, 0.05, 0xd8cba6)
  window([14.42, 7.92, 1.83, 1.68], white, 31, { cut: 0.78 })
  window([14.42, 4.91, 1.83, 1.63], old, 32, { cut: 0.64 })
  for (const x of [1.88, 11.84])
    for (const [y, h] of [[11.26, 1.79], [7.53, 2.02], [4.24, 2.26]]) {
      window([x, y, x < 5 ? 0.73 : 0.75, h], y > 5 ? white : old, y * x, { posts: [], cut: 0.72 })
      bar(x, y, 0.73, 0.55, y > 5 ? white : old)
    }
  // stone shows beside the doors of the lower floors
  for (const x of [11.05, 12.72]) for (const [y, h] of [[4.3, 2.2]]) at.box({ x, y, w: 0.72, h, d: 0.012, tone: 0x7d7270, kind: 'ashlar', faces: 'f', level: MIDDLE })
  balcony(at, levels, { x: 12, w: 2.35, y: 11.22, out: 1.12, slab: 0x9a918c, tone: old, under: 0x7d1230 })
  balcony(at, levels, { x: 12, w: 2.3, y: 7.5, out: 1.12, slab: 0x80766f, tone: 0xd5d2cf, under: 0x5b4d45 })
  balcony(at, levels, { x: 12, w: 2.3, y: 4.2, out: 1.05, slab: 0x8a8078, tone: 0x7f776c, under: 0x5f554d })
  balcony(at, levels, { x: 1.62, w: 2.3, y: 11.22, out: 1.05, slab: 0x8d837d, tone: 0xa9a39a, under: 0x665b56 })
  balcony(at, levels, { x: 1.62, w: 2.2, y: 7.5, out: 1.05, slab: 0x857b74, tone: 0xcfc4a4, under: 0x62574f })
  balcony(at, levels, { x: 1.62, w: 2.2, y: 4.2, out: 1.05, slab: 0x8a8078, tone: 0x8c8073, under: 0x62574f })
  // red scallops on the edge of the top balcony
  for (const u of [11.55, 12, 12.45]) at.disc({ x: u, y: 11.08, z: 1.125, r: 0.1, tone: 0x96164a, level: NEAR })
  // its roof on thin posts
  for (const x of [10.92, 13.08]) at.box({ x, y: 11.2, z: 1.04, w: 0.045, h: 2.55, d: 0.045, tone: 0xb8b2a8, faces: 'flrk', level: MIDDLE })
  at.quad([[10.75, 13.62, 1.35], [13.25, 13.62, 1.35], [13.25, 13.86, 0], [10.75, 13.86, 0]], 0x55504e, { kind: 'metal' })
  at.quad([[10.75, 13.84, 0], [13.25, 13.84, 0], [13.25, 13.6, 1.35], [10.75, 13.6, 1.35]], 0x35302f, { kind: 'metal' })
  at.aircon({ x: 8.48, y: 12.19 })
  at.aircon({ x: 13.2, y: 12.42 })
  at.aircon({ x: 12.95, y: 9.12, tone: 0x8f1a4c })
  at.aircon({ x: 10.2, y: 4.18 })
  at.aircon({ x: 13.72, y: 4.14 })
  at.pipe({ x: 0.12, to: 13.7, tone: 0x77706c })
  // the ground floor
  at.display({ x: 2.4, w: 3.4, y: 0.6, h: 2.1, goods: 'bar', frame: 0x23262b, bays: 3 })
  at.door({ x: 4.85, w: 1, h: 2.3, style: 'glass', goods: 'bar', frame: 0x23262b })
  at.awning({ x: 3, y: 3.3, w: 5, out: 1.5, drop: 0.55, tone: 0x232a38 })
  at.sign({ text: 'Like', x: 3, y: 3.36, w: 1.3, h: 0.34, style: 'letters', fg: '#e8e2d6' })
  at.door({ x: 6.55, w: 1.05, h: 2.2, style: 'iron', frame: 0x4a4644 })
  at.display({ x: 9.72, w: 1.85, y: 0.8, h: 1.95, goods: 'restaurant', frame: 0x2a2524, bays: 1 })
  at.door({ x: 11.9, w: 1, h: 2.3, style: 'glass', goods: 'restaurant', frame: 0x2a2524 })
  at.display({ x: 14.45, w: 2, y: 0.8, h: 2.3, goods: 'restaurant', frame: 0x2a2524, bays: 2, transom: 0.5 })
  at.awning({ x: 11.1, y: 3.4, w: 4.6, out: 1.4, drop: 0.7, tone: 0xe0d6c2 })
  at.awning({ x: 15.2, y: 3.55, w: 3.1, out: 1.4, drop: 0.55, tone: 0xe0d6c2 })
  at.sign({ text: 'The food corner', x: 14.45, y: 3.18, z: 0.03, w: 1.9, h: 0.24, style: 'letters', fg: '#2a2524' })
}

// The end that stands back, its picture is a part of the same work.
function end(at, { MIDDLE }) {
  const l = at.length,
    top = at.height
  at.stone({ tone: 0x7f2946, kind: 'plaster', bottom: 3.6 })
  at.stone({ tone: 0xcfc3ae, kind: 'plaster', top: 3.6 })
  at.box({ x: l / 2, y: top - 0.02, w: l + 0.1, h: 0.1, d: 0.34, tone: 0x5e5a5b, kind: 'metal' })
  for (const [y, h, tone, cut] of [[11.4, 1.62, 0xbcb7ba, 0.72], [7.88, 1.7, white, 0.78], [4.8, 1.6, 0x8f9094, 0.68]]) {
    at.window({ x: 2.09, y, w: 1.69, h, panes: 'one', frame: tone, sill: null, goods: 'home', seed: y })
    for (const p of [-0.17, 0.17]) at.box({ x: 2.09 + p * 1.69, y, z: -0.17, w: 0.08, h, d: 0.05, tone, faces: 'flr', level: MIDDLE })
    at.box({ x: 2.09, y: y + h * cut, z: -0.17, w: 1.69, h: 0.07, d: 0.05, tone, faces: 'ftb', level: MIDDLE })
  }
  at.aircon({ x: 3.42, y: 5.2 })
  at.aircon({ x: 3.42, y: 4.25 })
  at.display({ x: 1.35, w: 1.9, y: 0.5, h: 2.1, goods: 'bakery', frame: 0x3c332b, bays: 2 })
  at.door({ x: 3.1, w: 1, h: 2.3, style: 'glass', goods: 'cafe', frame: 0x3c332b })
  at.awning({ x: 2.1, y: 3.55, w: 4.1, out: 1.5, drop: 0.5, tone: 0xcfc6b4 })
}

// Brown grey tuff with iron balconies, plain work of the fifties.
function stoneHouse(at, { MIDDLE }) {
  const from = 13.35,
    l = at.length
  at.stone({ tone: bare, kind: 'plaster', from: 0, to: from, out: -0.6 })
  at.stone({ tone: 0x7b6d63, kind: 'ashlar', course: 0.45, from, bottom: 3.6 })
  at.stone({ tone: 0x6d625b, kind: 'ashlar', course: 0.45, from, top: 3.6 })
  at.plinth({ from: 16.6, top: 0.7 })
  at.band({ y: 3.55, h: 0.2, from })
  at.cornice({ from, tone: 0x857a72, h: 0.35, out: 0.4 })
  const rows = [4.75, 8.05, 11.35]
  const columns = [15.05, 18.2, 21.3, 24.4, 27.5, 30.6, 33.7]
  columns.forEach((x, i) => {
    const open = i === 0 || i === 3 || i === 6
    for (const [f, y] of rows.entries()) {
      const luck = noise(i * 5.3 + f * 2.7),
        frame = luck > 0.5 ? white : luck > 0.25 ? 0x6b5344 : 0xb9b4ae
      if (open) {
        at.window({ x, y: y - 0.75, w: 1.05, h: 2.45, panes: 'two', frame, sill: null, surround: 0x8d8178, seed: i * 3 + f })
        at.balcony({ x, y: y - 0.78, w: 2.5, out: 1, tone: 0x8a8078, rail: luck > 0.6 ? 0xb9b2aa : iron })
      } else at.window({ x, y, w: 1.35, h: 1.7, panes: 'three', frame, surround: 0x8d8178, seed: i * 3 + f })
      if (!open && luck > 0.62) at.aircon({ x: x + 1.15, y: y - 0.2 })
    }
    if (!i) return
    if (i === 3) at.door({ x, w: 1.3, h: 2.4, style: 'wood', surround: 0x8d8178 })
    else at.window({ x, y: 1.25, w: 1.35, h: 1.6, panes: 'two', frame: 0xb9b4ae, grille: true, surround: 0x8d8178, seed: i })
  })
  for (const x of [13.5, 22.9, 32.2]) at.pipe({ x, to: 13.4, tone: 0x74767a })
  void MIDDLE
}

// Teryan 23: four floors of grey plaster, grooved on top, after photos of 2011 and 2025.
// Only the right half is in a photo, the left half repeats it.
function parajanov(at, levels) {
  const { MIDDLE, NEAR } = levels,
    grey = 0x958a87,
    old = 0x6f7672,
    l = at.length,
    top = at.height
  at.stone({ tone: grey, kind: 'plaster', bottom: 3.5 })
  at.stone({ tone: 0x7f7571, kind: 'plaster', top: 3.5 })
  at.plinth({ top: 0.45, out: 0.05, tone: 0x6a6360 })
  // eaves of dark boards under a sheet roof
  at.box({ x: l / 2, y: top - 0.34, w: l, h: 0.24, d: 0.1, tone: 0x857a76, kind: 'plaster', faces: 'fb' })
  at.box({ x: l / 2, y: top - 0.1, w: l + 0.1, h: 0.14, d: 0.45, tone: 0x4a4140, kind: 'metal' })

  const bar = (x, y, w, h, tone) => at.box({ x, y, z: -0.17, w, h, d: 0.05, tone, faces: 'flrtb', level: MIDDLE })
  const openings = []
  // [x, y, w, h] as in muralPlan.js
  const window = ([x, y, w, h], frame, { cut = 0.72, posts = [-0.17, 0.17], high = posts, goods = 'home', solid = 0 } = {}) => {
    openings.push([x, y, w, h])
    at.window({ x, y, w, h, panes: 'one', frame, sill: null, goods, seed: x * 3 + y })
    bar(x, y + h * cut, w, 0.08, frame)
    for (const u of posts) bar(x + u * w, y, 0.08, h * cut, frame)
    for (const u of high) bar(x + u * w, y + h * cut, 0.06, h * (1 - cut), frame)
    if (solid) bar(x, y, w, solid, frame)
  }
  const door = (q, frame) => window(q, frame, { posts: q[2] > 1.2 ? [0.1] : [0], high: [], cut: 0.76, solid: 0.55 })
  // top floor
  door([18.35, 10.4, 1.7, 2.2], white)
  door([23.5, 10.4, 1.45, 2.25], white)
  window([26.76, 10.95, 1.94, 1.55], white, { high: [] })
  window([30.78, 11.1, 1.05, 1.5], 0x4e4a48, { goods: 'lobby', posts: [0], high: [0] })
  window([34.13, 10.95, 1.65, 1.6], white)
  door([36.49, 10.4, 0.9, 2.2], old)
  // third floor
  window([18.05, 7.6, 1.7, 1.9], 0xc9c4b8, { cut: 0.66, posts: [0.12], high: [0.12] })
  door([23.15, 7, 1.7, 2.6], 0xb9bcb6)
  window([26.76, 7.72, 1.94, 1.8], white, { posts: [-0.3, 0.17], high: [-0.3, 0.17], cut: 1 })
  window([30.78, 8.8, 1.05, 1.9], old, { goods: 'lobby', posts: [0], high: [0], cut: 0.5 })
  window([34.13, 7.8, 1.65, 1.75], old, { posts: [-0.26, 0, 0.26], high: [-0.26, 0, 0.26], cut: 0.68 })
  door([36.49, 7, 0.9, 2.32], 0x5f6460)
  // second floor
  window([18.05, 4.25, 1.7, 1.85], white)
  window([23.15, 4.25, 1.7, 1.85], 0xb9b4a8)
  window([26.65, 4, 1.9, 1.8], white, { cut: 0.7 })
  window([30.58, 5.55, 1.25, 2.1], 0x4c4642, { goods: 'lobby', posts: [0], high: [0], cut: 0.68 })
  window([30.15, 3.8, 0.7, 0.62], 0x4c4642, { goods: 'lobby', posts: [], high: [], cut: 1 })
  window([34, 4.2, 1.8, 1.95], white, { posts: [-0.28, 0.24], high: [0.02], cut: 0.74 })
  door([36.4, 3.7, 1, 2.6], white)
  // the half that no photo shows, floor by floor
  for (const [f, y] of [4.25, 7.65, 10.95].entries()) {
    const tone = [0xc9c4b8, white, 0xb9b4a8]
    door([1.7, y - 0.62, 0.95, 2.4 - (f === 2 ? 0.1 : 0)], tone[f])
    window([4.2, y, 1.65, 1.68], tone[(f + 1) % 3])
    window([12.3, y, 1.94, 1.68], tone[(f + 2) % 3], { high: f ? [] : [-0.17, 0.17] })
    balcony(at, levels, { x: 2.1, w: 2.5, y: y - 0.62, out: 1.05, slab: 0x8a8078, tone: f === 1 ? 0x5a5a56 : 0xa9a398, under: 0x5f5650 })
  }
  for (const y of [5.55, 8.8]) window([8.63, y, 1.05, 1.9], 0x4c4642, { goods: 'lobby', posts: [0], high: [0], cut: 0.6 })

  // berries painted on the posts of the middle window
  for (const x of [26.18, 27.09]) for (let i = 0; i < 4; i++) at.box({ x: x + (i % 2) * 0.05 - 0.025, y: 9.02 + i * 0.12, z: -0.115, w: 0.05, h: 0.07, d: 0.006, tone: 0x8e1838, faces: 'f', level: NEAR })

  // balconies, on the photo from left to right
  balcony(at, levels, { x: 17.1, w: 4.9, y: 10.4, out: 1.05, slab: 0x6d6764, tone: 0x8f8f8c, under: 0x5f5650 })
  balcony(at, levels, { x: 22.2, w: 4.3, y: 10.4, out: 1.1, slab: 0x5f5a58, tone: 0x9a9a96, under: 0x5f5650 })
  at.box({ x: 21.4, y: 10.5, z: 1.09, w: 2.6, h: 0.8, d: 0.03, tone: 0xb4b5ae })
  balcony(at, levels, { x: 21.45, w: 5.3, y: 7, out: 1.1, slab: 0x5b5654, tone: iron, under: 0x5f5650 })
  balcony(at, levels, { x: 35.85, w: 2.5, y: 7.05, out: 1.15, slab: 0x857d77, tone: 0xb5ae9e, under: 0x5f5650 })
  balcony(at, levels, { x: 35.85, w: 2.4, y: 10.4, out: 1.1, slab: 0x857d77, tone: 0xb79a92, under: 0x5f5650 })
  at.box({ x: 35.75, y: 3.58, w: 2.5, h: 0.16, d: 1.1, tone: 0x857d77 })
  for (const [x, z, w, d] of [[35.75, 1.06, 2.5, 0.04], [34.52, 0, 0.04, 1.08], [36.98, 0, 0.04, 1.08]]) at.box({ x, y: 3.7, z, w, h: 0.95, d, tone: 0xd5d6ce, faces: 'fklrt' })
  for (let i = 0; i < 24; i++) at.sheet(34.58 + i * 0.102, 3.72, 1.112, 0.028, 0.9, 0xb9bbb2, NEAR)
  // a roof of iron over the top one
  for (const x of [34.72, 36.98]) at.box({ x, y: 10.4, z: 1.02, w: 0.04, h: 2.3, d: 0.04, tone: 0x7f5a50, faces: 'flrk', level: MIDDLE })
  at.quad([[34.55, 12.62, 1.3], [37.15, 12.62, 1.3], [37.15, 12.82, 0], [34.55, 12.82, 0]], 0x4d4644, { kind: 'metal' })
  at.quad([[34.55, 12.8, 0], [37.15, 12.8, 0], [37.15, 12.6, 1.3], [34.55, 12.6, 1.3]], 0x35302f, { kind: 'metal' })
  // a vine without leaves of green hangs over the long balcony
  for (let i = 0; i < 54; i++) {
    const x = 18.9 + noise(i * 3.1) * 5,
      y = 7.1 + noise(i * 5.7) * 0.95,
      s = 0.05 + noise(i * 1.7) * 0.06,
      z = 1.13 + noise(i * 2.3) * 0.06
    at.quad([[x - s, y, z], [x, y - s * 0.7, z + 0.02], [x + s, y, z], [x, y + s * 0.8, z + 0.02]], [0x7a1f33, 0x5f1d2c, 0x8f3a34, 0x6a5a34][i % 4], { level: i % 3 ? NEAR : MIDDLE })
  }

  // grooves in the plaster of the top floor
  for (let y = 11.2; y < top - 0.4; y += 0.36) {
    let x = 0.05
    for (const [u, v, w, h] of [...openings].sort((a, b) => a[0] - b[0])) {
      if (v + h < y - 0.05 || v > y + 0.05) continue
      if (u - w / 2 - x > 0.1) at.sheet((x + u - w / 2) / 2, y, 0.021, u - w / 2 - x, 0.025, 0x6b625f, MIDDLE)
      x = u + w / 2
    }
    at.sheet((x + l - 0.05) / 2, y, 0.021, l - 0.05 - x, 0.025, 0x6b625f, MIDDLE)
  }
  at.pipe({ x: 20.35, from: 10.9, to: 13, tone: 0x5b312d })
  at.pipe({ x: 20.35, from: 0.2, to: 3.6, tone: 0x5b312d })
  at.pipe({ x: 0.2, from: 0.2, to: 13, tone: 0x5b312d })
  at.pipe({ x: 37.86, from: 0.2, to: 13, tone: 0x5b312d })
  // the cooler with its loop of pipes under Parajanov's shawl
  at.aircon({ x: 31.1, y: 3.72 })
  at.aircon({ x: 13.75, y: 7.1 })
  at.aircon({ x: 5.6, y: 10.6 })
  for (const [r, z] of [[0.52, 0.05], [0.46, 0.08], [0.4, 0.05]])
    for (let i = 0; i < 9; i++) {
      const p = (k) => [32.35 + Math.cos(0.1 + (k * 3.3) / 9) * r, 4.05 + Math.sin(0.1 + (k * 3.3) / 9) * r * 0.75, z],
        [a, b] = [p(i), p(i + 1)]
      at.quad([[a[0], a[1] - 0.018, z], [a[0], a[1] + 0.018, z], [b[0], b[1] + 0.018, z], [b[0], b[1] - 0.018, z]], 0x1f1d1e, { level: NEAR })
    }

  // the ground floor. The two names are those of the map
  at.band({ y: 3.42, h: 0.12, out: 0.06, tone: 0x8a807b })
  at.display({ x: 2, w: 2.6, y: 0.55, h: 2.1, goods: 'flowers', frame: 0x3a3532, bays: 2 })
  at.door({ x: 3.95, w: 0.95, h: 2.3, style: 'glass', goods: 'flowers', frame: 0x3a3532 })
  at.window({ x: 6.2, y: 1.05, w: 1.5, h: 1.6, panes: 'three', frame: white, sill: null, goods: 'office', seed: 6 })
  at.door({ x: 8.63, w: 1.2, h: 2.4, leaves: 2, style: 'wood', frame: 0x5a4638 })
  at.window({ x: 11, y: 1.05, w: 1.5, h: 1.6, panes: 'three', frame: white, sill: null, goods: 'office', seed: 11 })
  at.display({ x: 13.6, w: 2, y: 0.6, h: 2.05, goods: 'books', frame: 0x4a3a2c, bays: 2 })
  at.display({ x: 17.35, w: 3.4, y: 0.5, h: 2.25, goods: 'restaurant', frame: 0x20242c, bays: 3 })
  at.door({ x: 20.95, w: 1, h: 2.35, style: 'glass', goods: 'restaurant', frame: 0x20242c })
  at.awning({ x: 18.62, y: 3.3, w: 5.8, out: 1.5, drop: 0.6, tone: 0x25345c })
  at.sign({ text: 'Dos Amigos', x: 18.3, y: 2.98, z: 0.04, w: 1.9, h: 0.26, style: 'letters', fg: '#f0e6cf' })
  at.display({ x: 24.6, w: 2.6, y: 0.5, h: 2.2, goods: 'bakery', frame: 0x4a2f22, bays: 2 })
  at.door({ x: 26.55, w: 1, h: 2.35, style: 'glass', goods: 'bakery', frame: 0x4a2f22 })
  at.display({ x: 28.2, w: 1.9, y: 0.5, h: 2.2, goods: 'bakery', frame: 0x4a2f22, bays: 1 })
  at.sign({ text: 'Տուն Լահմաջո', x: 25.99, y: 2.9, z: 0.04, w: 2.6, h: 0.3, style: 'letters', fg: '#f3d9a6' })
  at.window({ x: 31, y: 1.05, w: 1.3, h: 1.6, panes: 'two', frame: white, sill: null, goods: 'office', seed: 31 })
  // a small shop in yellow wood, as in 2011
  for (const [x, w] of [[33.05, 0.34], [36.95, 0.34]]) at.box({ x, y: 0.1, w, h: 2.65, d: 0.1, tone: 0xb98a4a, kind: 'wood', faces: 'flrt' })
  at.display({ x: 34.4, w: 2, y: 0.5, h: 2.15, goods: 'souvenirs', frame: 0x9a6a34, bays: 2 })
  at.door({ x: 36.1, w: 1, h: 2.3, style: 'wood', frame: 0xa8763c })
}
