// The two long tuff houses where Tigran Mets Avenue meets the station square, 71 and 69.
// Followed: "2014 Erywań, Aleja Tigran Mec 69.jpg" (Marcin Konsek, CC BY-SA 4.0, 2014, see
// the list of the folder tm-1): rose and violet tuff in blocks of many tones, arched windows
// under the roof, small balconies hung with cloth, a row of tall round arches below, one of
// them the way into the yard, stumps of brick walls on the roof.
// Shop name at 71: open map data. Guess: the side of the square, the goods behind the arches.
import { noise } from '../kit.js'

const n71 = '543277151,-3780,32928',
  n69 = '543276840,-3700,32401'
export const takes = [[n71, 0, 5, 6, 7], [n69, 3]]
const tuff = 0x92756d,
  edge = 0x755b54,
  tones = [0x7a5f59, 0xa88f85, 0x86655c, 0x9c7f79],
  cloths = [0xc9c4b8, 0xd2cdc2, 0x8a6354, 0xab8a88, 0xc4bfb4, 0x7b6055, 0x5d6d5f, 0xb7a08d]
// Rows from the top floor down: a arched, r square, A and R the same behind a balcony,
// - nothing. Below: a arched window, s shop in an arch, d door, g the way into the yard.
export const places = [
  { name: '71, the corner of the square', wall: [n71, 7], rows: ['aaaA', 'RrrR', 'RRrR', 'rRrR'], ground: 'aass', shops: { 2: ['bakery', 'Գրանդ', '#b4577a'], 3: ['bakery', 'Քենդի', '#b4577a'] } },
  { name: '71, before the corner', wall: [n71, 6], rows: ['aaaA', 'RrrR', 'RRrR', 'RRrR'], ground: 'aasa', shops: { 2: ['flowers', 'ԾԱՂԻԿՆԵՐ', '#36543c'] } },
  { name: '71, along the avenue', wall: [n71, 5], rows: ['aaAaaAaa', 'rrRrRRRr', 'rrRrrRrR', 'rrRrRRRr'], ground: 'agaasssa', shops: { 4: ['phones', 'Թիմ', '#1f4a78'], 5: ['phones', 'Տելեկոմ', '#1f4a78'], 6: ['phones', 'Արմենիա', '#1f4a78'] } },
  { name: '69', wall: [n69, 3], rows: ['aaAaaaaAaaaa', 'RrRrRRrrRrrr', 'rrRrRRrRRrrR', 'rrrrRRrrRrrr'], ground: 'asadaasaadsa', shops: { 1: ['bakery', 'ՀԱՑ', '#8a4a2c'], 6: ['pharmacy', 'ԴԵՂԱՏՈՒՆ', '#1f5d3f'], 10: ['clothes', 'ՀԱԳՈՒՍՏ', '#33363d'] } },
  { name: '71, the side of the square, west', wall: [n71, 0], to: 36.3, rows: ['AaaaAaaaAaa', 'RrRrRrRrRrR', 'RrRrRrRrRrR', 'RrRrRrRrRrR'], ground: 'saadasaadsa', shops: { 0: ['cafe', 'ՍՐՃԱՐԱՆ', '#6b3a30'], 5: ['grocery', 'ՄՐԳԵՐ', '#2d5138'], 9: ['optics', 'ՕՊՏԻԿԱ', '#26262b'] } },
  { name: '71, the side of the square, east', wall: [n71, 0], from: 36.3, rows: ['aaAaaaAaaaA', 'rRrRrRrRrRr', 'rRrRrRrRrRr', 'rRrRrRrRrRr'], ground: 'aadasaadaas', shops: { 4: ['books', 'ԳՐԱՏՈՒՆ', '#3d3a52'], 10: ['salon', 'ՎԱՐՍԱՎԻՐԱՆՈՑ', '#3b2f3f'] } },
]

export function build(w, { from = 0, to = w.length, rows, ground, shops = {} }, kit) {
  const { MIDDLE, NEAR } = kit.levels,
    H = w.height,
    foot = Math.min(w.grade(from), w.grade(to)),
    n = rows[0].length,
    step = (to - from) / n,
    at = (i) => from + (i + 0.5) * step
  w.stone({ tone: tuff, course: 0.4, from, to })
  w.plinth({ tone: 'basalt', top: foot + 0.7, out: 0.06, from, to })
  w.cornice({ h: 0.42, out: 0.6, tone: edge, from, to })
  for (let i = 0, k = Math.round((to - from) / 0.7); i < k; i++) w.box({ x: from + ((i + 0.5) * (to - from)) / k, y: H - 0.62, w: 0.26, h: 0.2, d: 0.34, tone: edge, faces: 'flb', level: NEAR })
  const taken = []
  rows.forEach((row, j) =>
    [...row].forEach((c, i) => {
      const x = at(i),
        y = H - 2.75 - j * 3.05,
        seed = i * 7 + j * 31 + Math.round(from),
        arch = c === 'a' || c === 'A',
        open = c === 'A' || c === 'R',
        frame = noise(seed) > 0.3 ? 'white' : [0x6f4632, 'walnut', 0x9b958a][seed % 3]
      if (c === '-') return
      if (open) {
        w.window({ x, y: y - 0.72, w: 1.2, h: arch ? 2.65 : 2.5, arch, frame, sill: null, seed })
        balcony(w, x, y - 0.72, 1.9, seed, kit.levels)
        taken.push([x - 1.1, x + 1.1, y - 1.2, y + 2])
      } else {
        w.window({ x, y, w: 1.15, h: arch ? 1.9 : 1.75, arch, frame, sill: edge, seed, panes: seed % 3 ? 'two' : 'cross' })
        taken.push([x - 0.75, x + 0.75, y - 0.15, y + 2])
      }
      if (noise(seed + 5) > 0.84) w.aircon({ x: x + step / 2, y: y + 0.7 })
      if (noise(seed + 8) > 0.92) w.disc({ x: x - step / 2, y: y + 1.1, z: 0.4, r: 0.36, tone: 0xd6d3cb, upright: true, sides: 10, level: MIDDLE })
    }),
  )
  // The arcade: piers of plain wall, wide round arches close to each other
  const wide = Math.min(2.5, step - 0.72),
    m = Math.round((to - from) / (to - from > 30 ? step : step)),
    top = H - 2.75 - 3 * 3.05 - 1.25
  for (let i = 0; i < m; i++) {
    const x = at(i),
      y = w.grade(x),
      c = ground[i],
      high = Math.min(3.85, top - y - 0.35)
    taken.push([x - wide / 2 - 0.2, x + wide / 2 + 0.2, -5, y + high + 0.3])
    w.ring({ x, y: y + high - wide / 2, r: wide / 2, t: 0.36, out: 0.05, tone: edge })
    if (c === 'g') {
      // The way into the yard: dark, taller than the others
      w.hole({ x, y: y - 0.3, w: wide, h: high + 0.3, arch: wide / 2, depth: 2.6, tone: 0x6d5a52 })
      w.sheet(x, y - 0.3, -2.58, wide, high + 0.3, 0x2a2523)
    } else if (c === 'a') {
      const h = high - 0.85
      w.window({ x, y: y + 0.85, w: wide, h, arch: true, panes: 'three', frame: noise(x) > 0.6 ? 'white' : 'graphite', sill: edge, grille: noise(x * 1.9) > 0.55, goods: 'office', seed: i })
    } else if (c === 'd') w.door({ x, y: 0.17, w: 1.5, h: 2.35, arch: true, style: 'iron', surround: edge })
    else {
      const [goods, text, bg] = shops[i] ?? ['papered'],
        lift = high - wide / 2 - 0.12
      w.door({ x, w: wide, h: lift, arch: true, goods, frame: 'graphite' })
      if (text) w.sign({ x, y: y + lift - 0.3, w: Math.min(wide + 0.3, text.length * 0.34 + 0.7), h: 0.5, z: 0.08, text, bg, lit: true })
    }
  }
  // Blocks of other tones
  const s = 0.66,
    c = 0.4
  for (let j = 2; j * c < H - 0.9; j++)
    for (let x = from + (j % 2) * 0.33, i = 0; x + s <= to; x += s, i++) {
      const k = (Math.imul(Math.imul(i + 53, 73856093) ^ Math.imul(j + 11 + Math.round(from + w.length), 19349663), 0x5bd1e995) >>> 16) / 65536
      if (k > 0.24 || j * c < foot + 0.7 || taken.some(([l, r, lo, hi]) => x + s > l && x < r && j * c + c > lo && j * c < hi)) continue
      w.sheet(x + s / 2, j * c, 0.012, s - 0.02, c - 0.02, tones[Math.floor(k * 16.6)], MIDDLE, 'ashlar')
    }
  // Rain pipes, and the brick stumps of the fire walls over the roof
  for (let x = from + step * 5; x < to; x += step * 5) w.pipe({ x, from: foot + 0.2, to: H - 0.5, tone: 0x8b8580 })
  for (let x = from + 5; x < to - 2; x += 11.5) w.box({ x, y: H - 0.2, z: -6.4, w: 0.5, h: 1.5 + noise(x), d: 4.6, tone: 0xa3846d, kind: 'rough', faces: 'flrkt' })
}

// A thin slab, an iron rail, cloth or boards against the sun
function balcony(w, x, y, s, seed, { MIDDLE, NEAR }) {
  const out = 0.85,
    cloth = cloths[Math.floor(noise(seed * 1.7 + 2) * cloths.length)]
  w.box({ x, y: y - 0.14, w: s, h: 0.14, d: out, tone: 0xa79d92, faces: 'flrtb' })
  w.box({ x, y: y + 0.12, z: out - 0.05, w: s, h: 0.72, d: 0.03, tone: cloth, faces: 'fk', kind: 'cloth' })
  for (const k of [-1, 1]) {
    w.box({ x: x + k * (s / 2 - 0.02), y: y + 0.12, z: 0, w: 0.03, h: 0.72, d: out - 0.04, tone: cloth, faces: 'lr', kind: 'cloth', level: MIDDLE })
    w.box({ x: x + k * (s / 2 - 0.3), y: y - 0.42, w: 0.14, h: 0.28, d: out * 0.55, tone: edge, faces: 'flrb', level: NEAR })
  }
  w.box({ x, y: y + 0.88, z: out - 0.06, w: s, h: 0.05, d: 0.05, tone: 0x3a3734, faces: 'fktb', level: MIDDLE })
  if (seed % 4 === 1) w.quad([[x - s / 2, y + 2.35, out + 0.1], [x + s / 2, y + 2.35, out + 0.1], [x + s / 2, y + 2.62, 0.02], [x - s / 2, y + 2.62, 0.02]], 0x8c8a84, { kind: 'metal', level: MIDDLE })
}
