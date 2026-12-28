// Tumanyan Street 25, corner of Koghbatsi: the yellow house of two floors with bands,
// strips and an entrance of red-orange tuff.
//
// Measured in pictures of May 2019 (Wikimedia Commons): the places of the cameras were
// worked out from the 24.4 m of the wall to Tumanyan, all heights below are metres of the
// real house. It is 8.9 m high, and so is the wall in src/centralHeights.js. If that ever
// changes, scale() makes everything follow.
//
// Seen: the wall to Tumanyan (the left balcony only from below, its rail is a copy of
// the right one), the first bay of the wall to Koghbatsi and the wall to the yard up to
// 12.4 m, where the real house ends. Everything marked "guess" carries that on.
// Names: Just Mood is in the pictures and still on the open map data of 2026, Brands is
// on the OpenStreetMap. The other signs of 2019 are left out or only say what is there.
import { noise } from '../kit.js'

const house = 133142441
const real = 8.9 // top of the cornice

export const takes = [[house, 0, 1, 2]]
export const clear = [
  { from: [-6081.4, 3075.6], to: [-6054.6, 3047.3], width: 9.2, keep: ['lamps'] },
  { from: [-6056.6, 3052.7], to: [-6079, 3030.4], width: 4.6, keep: ['lamps'] },
]
export const places = [
  { name: 'Tumanyan, left bays', wall: [house, 1], bays: 0 },
  { name: 'Tumanyan, the entrance', wall: [house, 1], portal: true },
  { name: 'Tumanyan, right bays', wall: [house, 1], bays: 1 },
  { name: 'Koghbatsi, left half', wall: [house, 0], half: 0 },
  { name: 'Koghbatsi, right half', wall: [house, 0], half: 1 },
  { name: 'wall to the yard', wall: [house, 2], yard: true },
  { name: 'pavement of Tumanyan', wall: [house, 1], ground: 'tumanyan' },
  { name: 'pavement of Koghbatsi', wall: [house, 0], ground: 'koghbatsi' },
]

export function build(at, place, kit) {
  if (place.ground) grounds[place.ground](at, kit)
  else if (place.portal) entrance(at, kit)
  else if (place.yard) yardWall(at, kit)
  else if (place.bays !== undefined) twoBays(at, place.bays, kit)
  else koghbatsi(at, place.half, kit)
}

const tuff = 0x9f684b // red-orange tuff of the ground floor
const light = 0xa87555 // its keystones and sunny blocks
const deep = 0x744836 // grooves and shadows in it
const dust = 0x9f8878 // pale rim on top of every block
const worn = 0x9c8d82 // the bleached lowest blocks at the corner
const blockTones = [tuff, 0x986349, light, 0x966650, 0xa46d50]
const salmon = 0xb38a74 // painted plaster of the upper strips and window frames
const groove = 0x86604f
const yellow = 0xcbb074 // the wall below
const pale = 0xd0bc88 // and above
const ochre = 0xcba56b // towards the yard
const stone = 0x8c8880 // rough blocks of the foot
const moss = 0x5c564c // top of the ledge
const film = 0x73827d // dark panes below
const metal = 0x9b9f9c // window frames below
const white = 0xdcdad2
const cream = 0xcbbf9f // rain pipes
const rust = 0x86583a
const umber = 0x5f4439 // the entrance door
const grey = 0x6d6153 // its old weathered top

// Real heights of the parts that all sides share.
export const heights = { foot: 0.54, base: 0.8, sill: 1.28, head: 3.68, moulding: 4.08, frieze: 4.2, teeth: 4.5, ledge: 4.6, floor: 4.8, upSill: 5.77, upHead: 7.85, eaves: 8.47 }
const H = heights
// The five bays to Tumanyan, metres from the left corner. The right half is the same
// the other way round: strip, two windows, strip, two windows, entrance.
export const bays = { corner: [0, 0.66], strip: [4.45, 5.1], portal: [9.93, 14.47], low: [[1.7, 0.95], [3.58, 0.95], [6.6, 1.05], [8.75, 1.05]], high: [[1.7, 1], [3.58, 1], [6.62, 1.15], [8.72, 1.2]], pipes: [0.81, 9.73] }

// ---- Tools ----
const mix = (colour, k) => [16, 8, 0].reduce((n, bit) => n + (Math.min(255, Math.round(((colour >> bit) & 255) * k)) << bit), 0)
const scale = (w) => w.height / real
// A box from one real height to another. l and r are its ends. turn: the end at which it
// goes round the corner of the house. There it runs on as far as it stands out, and the
// part on the other wall does the same, so they meet in one edge.
function slab(w, l, r, lo, hi, z, d, tone, { turn, ...o } = {}) {
  const k = scale(w)
  if (turn === 'l') l -= z + d
  if (turn === 'r') r += z + d
  w.box({ x: (l + r) / 2, w: r - l, y: lo * k, h: (hi - lo) * k, z, d, tone, ...o })
}
function plate(w, l, r, lo, hi, z, tone, level, kind) {
  const k = scale(w)
  w.sheet((l + r) / 2, lo * k, z, r - l, (hi - lo) * k, tone, level, kind)
}
const words = (w, x, y, z, wide, h, text, more) => w.words([[x - wide / 2, y, z], [x + wide / 2, y, z], [x + wide / 2, y + h, z], [x - wide / 2, y + h, z]], { text, w: wide, h, ...more })

// ---- Stone ----
// A strip of blocks one over the other with deep grooves between them. ends: which of
// its sides are seen. The strips of tuff have blocks of many colours with a pale rim.
function blocks(w, l, r, lo, hi, n, { tone, back, out = 0.1, z = 0, gap = 0.09, ends = 'lr', turn }, { MIDDLE, NEAR, FAR }) {
  const p = (hi - lo) / n,
    seed = turn ? 0 : l // the same on both sides of the corner
  slab(w, l, r, lo, hi, z, out * 0.35, back, { faces: 'f' + ends, turn, level: MIDDLE })
  plate(w, l, r, lo, hi, z + out * 0.8, mix(tone, 0.93), FAR)
  for (let i = 0; i < n; i++) {
    const old = tone === tuff,
      colour = !old ? tone : turn && i < 2 ? worn : blockTones[Math.floor(noise(i * 5.1 + seed) * 5)],
      top = lo + (i + 1) * p - gap / 2
    slab(w, l, r, lo + i * p + gap / 2, top, z, out, mix(colour, 0.92 + 0.16 * noise(i * 3.7 + seed + lo)), { kind: 'plaster', faces: 'ftb' + ends, turn, level: MIDDLE })
    if (old && i < n - 1) slab(w, l, r, top, top + gap * 0.42, z, out * 0.65, dust, { faces: 'f' + ends, turn, level: NEAR })
  }
}
// The strips below stand on a round base.
function lowStrip(w, l, r, levels, { z = 0, ends = 'lr', turn } = {}) {
  const e = { l: ends.includes('l') ? 0.04 : 0, r: ends.includes('r') ? 0.04 : 0 },
    level = levels.MIDDLE
  slab(w, l - e.l, r + e.r, H.foot, 0.68, z, 0.18, mix(tuff, 0.8), { kind: 'plaster', faces: 'ft' + ends, turn, level })
  slab(w, l, r, 0.68, H.base, z, 0.14, mix(tuff, 0.88), { kind: 'plaster', faces: 'ft' + ends, turn, level })
  blocks(w, l, r, H.base, H.moulding, 9, { tone: tuff, back: deep, z, ends, turn }, levels)
}
const highStrip = (w, l, r, levels, { ends = 'lr', turn } = {}) => blocks(w, l, r, H.floor, H.eaves + 0.05, 8, { tone: salmon, back: groove, out: 0.08, gap: 0.05, ends, turn }, levels)
// The foot: two rows of split stones, no two alike. The face of each one is broken into
// four planes around a point that stands out. From far away one long stone is enough.
function foot(w, from, to, { z = 0, turn } = {}, { NEAR, FAR }) {
  const k = scale(w)
  slab(w, from, to, 0, H.foot, z, 0.14, stone, { kind: 'rough', course: 0.3, faces: 'ft', turn, level: FAR })
  for (const [low, high, wide] of [[-0.06, 0.22, 0.5], [0.23, H.foot, 0.62]])
    for (let i = 0, l = from, r; l < to; i++, l = r) {
      const n = (j) => noise(from + i * 3.1 + low * 9 + j)
      r = l + wide * (0.75 + 0.6 * n(1))
      if (to - r < 0.3) r = to
      // At the corner of the house the stone goes on and has no rim.
      const corner = l === from && turn === 'l' ? 'l' : r === to && turn === 'r' ? 'r' : '',
        rims = { 1: corner !== 'r', 2: true, 3: corner !== 'l' },
        d = z + (corner ? 0.15 : 0.1 + 0.03 * n(2)),
        [a, b] = [l + (corner === 'l' ? -d : 0.008), r + (corner === 'r' ? d : -0.008)],
        [c, e] = [a + (corner === 'l' ? 0 : 0.03), b - (corner === 'r' ? 0 : 0.03)],
        [y, t, back] = [low * k, high * k, z + 0.04],
        face = [[c, y + 0.02, d], [e, y + 0.02, d], [e, t - 0.03, d], [c, t - 0.03, d]],
        rim = [[a, y, back], [b, y, back], [b, t, back], [a, t, back]],
        peak = [c + (e - c) * (0.3 + 0.4 * n(3)), y + (t - y) * (0.35 + 0.3 * n(4)), d + 0.03 + 0.05 * n(5)],
        tone = mix(n(6) > 0.8 ? 0x8a8272 : stone, 0.88 + 0.2 * (corner ? 0.5 : n(7)))
      for (let j = 0; j < 4; j++) {
        const [p, q] = [j, (j + 1) % 4]
        w.quad([face[p], face[q], peak, peak], tone, { kind: 'rough', course: 0.95, level: NEAR })
        if (rims[j]) w.quad([rim[p], rim[q], face[q], face[p]], tone, { kind: 'plaster', level: NEAR })
      }
    }
}

// Moulding, frieze, small teeth and ledge between the floors. cuts: where a pipe runs
// through the ledge.
function belt(w, from, to, { MIDDLE, NEAR }, { z = 0, ends = '', cuts = [], round = '' } = {}) {
  const row = (a, b, lo, hi, d, tone, o) => slab(w, a, b, lo, hi, z, d, tone, { ...o, turn: (a === from && round === 'l') || (b === to && round === 'r') ? round : '' })
  row(from, to, H.moulding, H.frieze, 0.09, tuff, { faces: 'ftb' + ends, level: MIDDLE })
  row(from, to, H.frieze, H.teeth + 0.02, 0.045, mix(tuff, 0.94), { kind: 'ashlar', course: 0.9, faces: 'f' + ends })
  let l = from
  for (const [a, b] of [...cuts.map((x) => [x - 0.09, x + 0.09]), [to, to]]) {
    row(l, a, H.teeth, H.ledge, 0.12, light, { faces: 'fb' + ends, level: MIDDLE })
    const n = Math.round((a - l) / 0.1)
    for (let i = 0; i < n; i++) plate(w, l + ((i + 0.3) * (a - l)) / n, l + ((i + 0.72) * (a - l)) / n, H.teeth, H.ledge, z + 0.136, deep, NEAR)
    row(l, a, H.ledge, H.floor - 0.07, 0.29, tuff, { faces: 'flrb' })
    row(l, a, H.floor - 0.07, H.floor, 0.36, moss, { kind: 'plaster', faces: 'flrtb' })
    l = b
  }
}
function shell(w, from, to, { ends = '', cuts = [], round = '', ledge = true, low = yellow, high = pale, eaves = 0.5, doorway: gap = [to, to] }, kit) {
  const k = scale(w)
  w.stone({ tone: low, kind: 'plaster', from, to, top: H.moulding * k })
  w.stone({ tone: high, kind: 'plaster', from, to, bottom: H.moulding * k })
  if (ledge) {
    w.plinth({ tone: mix(stone, 0.8), kind: 'rough', course: 0.3, top: H.foot * k - 0.02, out: 0.05, from, to })
    for (const [a, b] of [[from, gap[0]], [gap[1], to]]) foot(w, a, b, { turn: (a === from && round === 'l') || (b === to && round === 'r') ? round : '' }, kit.levels)
    belt(w, from, to, kit.levels, { ends, cuts, round })
  }
  w.cornice({ h: (real - H.eaves) * k, out: eaves, tone: mix(salmon, 0.92), from, to })
  // The red edge of the sheet metal roof, round the corners like the cornice
  const [a, b] = [from - (from < 0.01 ? Math.min(w.ends[0], eaves + 0.04) : 0), to + (to > w.length - 0.01 ? Math.min(w.ends[1], eaves + 0.04) : 0)]
  w.box({ x: (a + b) / 2, y: w.height, z: -0.05, w: b - a, h: 0.05, d: eaves + 0.09, tone: 0x64362c, kind: 'metal', faces: 'flrt' })
}

// ---- Windows ----
// The stone frame below: a flat border with ears, steps that rise to the keystone.
function frame(w, x, wide, { z = 0, lo = H.sill, foot = true }, { MIDDLE, NEAR }) {
  const o = wide / 2,
    k = scale(w)
  for (const s of [-1, 1]) {
    const part = (a, b, y, t, d, tone, more) => slab(w, Math.min(x + s * a, x + s * b), Math.max(x + s * a, x + s * b), y, t, z, d, tone, more)
    part(o, o + 0.26, lo, 3.38, 0.06, tuff, { kind: 'plaster', faces: 'flr', level: MIDDLE })
    part(o + 0.13, o + 0.155, lo, H.head, 0.076, mix(tuff, 0.72), { faces: 'f', level: NEAR })
    // Joints with pale mortar
    for (let y = lo + 0.62; y < 3.3; y += 0.54) part(o + 0.155, o + 0.26, y, y + 0.014, 0.076, 0xaa8470, { faces: 'f', level: NEAR })
    part(o, o + 0.31, 3.38, H.head, 0.06, tuff, { faces: 'flrb', level: MIDDLE })
    part(o, o + 0.08, lo, H.head, 0.1, mix(tuff, 1.06), { faces: 'flr', level: NEAR })
    part(o + 0.24, o + 0.31, 3.38, 3.88, 0.1, light, { faces: 'flrb', level: NEAR })
    part(o - 0.05, o + 0.31, 3.86, 3.92, 0.1, light, { faces: 'fltrb', level: NEAR })
    part(o - 0.05, o + 0.01, 3.9, 4.02, 0.1, light, { faces: 'flr', level: NEAR })
    part(0.14, o + 0.01, 3.99, 4.05, 0.1, light, { faces: 'ftb', level: NEAR })
    if (foot) part(o - 0.03, o + 0.29, lo, lo + 0.19, 0.13, mix(tuff, 0.9), { kind: 'plaster', faces: 'flrt', level: MIDDLE })
  }
  slab(w, x - o - 0.31, x + o + 0.31, H.head, H.moulding + 0.01, z, 0.06, tuff, { faces: 'flrb', level: MIDDLE })
  slab(w, x - o, x + o, H.head, H.head + 0.07, z, 0.1, mix(tuff, 1.06), { faces: 'ftb', level: NEAR })
  // The keystone is wider above.
  const [y, t] = [(H.head - 0.02) * k, (H.frieze - 0.02) * k],
    f = z + 0.17
  w.quad([[x - 0.12, y, f], [x + 0.12, y, f], [x + 0.18, t, f], [x - 0.18, t, f]], light, { kind: 'plaster', level: MIDDLE })
  for (const s of [-1, 1]) {
    const side = [[x + s * 0.12, y, z], [x + s * 0.12, y, f], [x + s * 0.18, t, f], [x + s * 0.18, t, z]]
    w.quad(s < 0 ? side : [side[1], side[0], side[3], side[2]], tuff, { level: NEAR })
  }
  w.quad([[x - 0.12, y, z], [x + 0.12, y, z], [x + 0.12, y, f], [x - 0.12, y, f]], deep, { level: NEAR })
}
// Tall windows below. blinds: closed white ones with two casements, the others have one
// dark pane and a small one above it.
function tall(w, x, wide, blinds, kit) {
  const { MIDDLE, NEAR } = kit.levels,
    k = scale(w),
    [lo, hi] = [H.sill * k, H.head * k],
    z = -0.2,
    bar = 3.1
  w.hole({ x, y: lo, w: wide, h: hi - lo, depth: 0.2, tone: tuff })
  // Dark film behind the panes: nobody sees into these rooms by day or night.
  w.sheet(x, lo, z, wide, hi - lo, film, undefined, 'metal')
  const [l, r] = [x - wide / 2, x + wide / 2]
  if (blinds) {
    plate(w, l, r, H.sill, bar, z + 0.02, 0x949e96, MIDDLE)
    for (let i = 1; i < 14; i++) plate(w, l, r, H.sill + i * 0.13, H.sill + i * 0.13 + 0.025, z + 0.035, 0x7e8a83, NEAR)
  }
  const f = z + 0.05
  for (const [a, b, c, d] of [[l, l + 0.06, H.sill, H.head], [r - 0.06, r, H.sill, H.head], [l, r, H.sill, H.sill + 0.08], [l, r, H.head - 0.07, H.head], [l, r, bar, bar + 0.1]]) plate(w, a, b, c, d, f, metal, MIDDLE)
  const up = blinds ? 0 : -wide * 0.18
  plate(w, x + up - 0.03, x + up + 0.03, bar, H.head, f, metal, NEAR)
  if (blinds) plate(w, x - 0.055, x + 0.055, H.sill, bar, f, metal, NEAR)
  frame(w, x, wide, {}, kit.levels)
}
// The ledge below them on small brackets
function sill(w, l, r, brackets, { MIDDLE, NEAR }) {
  slab(w, l, r, 1.14, H.sill, 0, 0.21, mix(tuff, 0.82), { kind: 'plaster', faces: 'flrtb', level: MIDDLE })
  slab(w, l + 0.04, r - 0.04, 0.99, 1.14, 0, 0.12, tuff, { faces: 'flrb', level: MIDDLE })
  for (const x of brackets) {
    slab(w, x - 0.07, x + 0.07, 0.84, 0.99, 0, 0.15, mix(tuff, 0.88), { faces: 'flrb', level: NEAR })
    slab(w, x - 0.06, x + 0.06, 0.72, 0.84, 0, 0.08, mix(tuff, 0.88), { faces: 'flrb', level: NEAR })
  }
}
// White plastic windows above in a flat painted border. bars: where the upright ones
// stand, as a share of the width.
function high(w, x, wide, { bars = [0], door = false, seed = 0 }, kit) {
  const { MIDDLE, NEAR } = kit.levels,
    k = scale(w),
    lo = door ? H.floor + 0.06 : H.upSill,
    [l, r] = [x - wide / 2, x + wide / 2],
    z = -0.2,
    f = z + 0.03,
    t = 7.18,
    b = 0.17
  w.hole({ x, y: lo * k, w: wide, h: (H.upHead - lo) * k, depth: 0.2, tone: salmon })
  w.glass(x, lo * k, z, wide, (H.upHead - lo) * k, { goods: 'home', depth: 3.4, seed })
  for (const [a, c, d, e] of [[l, l + 0.08, lo, H.upHead], [r - 0.08, r, lo, H.upHead], [l, r, lo, lo + 0.1], [l, r, H.upHead - 0.08, H.upHead], [l, r, t, t + 0.09]]) plate(w, a, c, d, e, f, white, MIDDLE)
  for (const q of bars) plate(w, x + q * wide - 0.045, x + q * wide + 0.045, lo, t, f, white, NEAR)
  for (const s of [-1, 1]) slab(w, s < 0 ? l - b : r, s < 0 ? l : r + b, lo, H.upHead + b, 0, 0.045, salmon, { faces: 'flrt', level: MIDDLE })
  slab(w, l, r, H.upHead, H.upHead + b, 0, 0.045, salmon, { faces: 'ftb', level: MIDDLE })
  if (!door) slab(w, l - 0.26, r + 0.26, H.upSill - 0.13, H.upSill, 0, 0.15, mix(salmon, 0.92), { faces: 'flrtb', level: MIDDLE })
}

// ---- Iron ----
// Round rain pipe with collars. rusty: the lower part has lost its paint.
function pipe(w, x, { lo = 0.3, rusty = false, bend = [] }, { MIDDLE, NEAR }) {
  const k = scale(w),
    z = 0.13,
    top = H.eaves + 0.05,
    mid = 5
  const part = (a, b, tone) => w.post({ x, z, y: a * k, h: (b - a) * k, r: 0.055, tone, level: MIDDLE })
  part(mid, top, cream)
  part(lo, mid, rusty ? rust : cream)
  for (let y = lo + 0.25; y < top; y += 0.95) w.post({ x, z, y: y * k, h: 0.05, r: 0.068, tone: rusty && y < mid ? mix(rust, 0.7) : mix(cream, 0.82), level: NEAR })
  if (rusty) w.post({ x, z, y: (lo + 0.5) * k, h: 0.7 * k, r: 0.06, tone: mix(cream, 0.94), level: NEAR })
  // Where it goes on from its lower end: points as [x, real height, z].
  const path = [[x, lo, z], ...bend]
  for (let i = 1; i < path.length; i++) w.limb(...[path[i - 1], path[i]].map(([a, b, c]) => [a, b * k, c]), 0.055, 0.055, { tone: cream, kind: 'paint', level: MIDDLE })
}
// The balcony over two windows: a thick painted slab without brackets, brown iron rail
// with pairs of rings and three small balls between them.
function balcony(w, l, r, { MIDDLE, NEAR }) {
  const k = scale(w),
    out = 1.12,
    y = H.floor * k,
    low = H.teeth * k,
    h = 0.92,
    iron = 0x553931
  slab(w, l, r, H.teeth, H.floor, 0, out, mix(salmon, 0.95), { kind: 'plaster', faces: 'flrt' })
  w.quad([[l, low, 0], [r, low, 0], [r, low, out], [l, low, out]], tuff, { kind: 'plaster', shade: 0.8 })
  // Below, the plaster has come off in one large piece and a few small ones.
  for (const [a, z, long, deep, tone] of [[1.15, 0.84, 0.95, 0.26, 0x84705f], [0.72, 0.4, 0.4, 0.13, 0xa3826a], [2.05, 0.52, 0.36, 0.07, 0xab8b72], [2.75, 0.66, 0.42, 0.1, 0xa3826a]]) {
    const n = 14,
      edge = (i) => {
        const far = 0.45 + 0.75 * noise((i % n) * 1.7 + a * 9)
        return [l + a + Math.cos((i * 2 * Math.PI) / n) * long * far, low - 0.016, z + Math.sin((i * 2 * Math.PI) / n) * deep * far]
      }
    for (let i = 0; i < n; i += 2) w.quad([[l + a, low - 0.016, z], edge(i), edge(i + 1), edge(i + 2)], tone, { kind: 'plaster', level: NEAR })
  }
  // Moss hangs over the edge.
  const drip = (i) => [l + (i * (r - l)) / 24, y - 0.05 - 0.07 * noise(i * 2.3) - 0.05 * noise(Math.floor(i / 5)), out + 0.016]
  for (let i = 0; i < 24; i++) w.quad([drip(i), drip(i + 1), [drip(i + 1)[0], y, out + 0.016], [drip(i)[0], y, out + 0.016]], moss, { kind: 'plaster', level: NEAR })
  const sides = [[(l + r) / 2, out - 0.05, r - l, 0], [l + 0.04, out / 2, out - 0.06, -90], [r - 0.04, out / 2, out - 0.06, 90]]
  for (const [x, z, long, turn] of sides) {
    const s = w.spot(x, z, turn)
    s.Y = w.Y + y
    for (const [v, t] of [[h - 0.05, 0.05], [h - 0.2, 0.03], [0.06, 0.035]]) s.box({ y: v, z: -t / 2, w: long, h: t, d: t, tone: iron, faces: 'fktb', level: v > 0.8 ? undefined : MIDDLE })
    const n = Math.round(long / 0.13)
    for (let i = 0; i <= n; i++) {
      const u = (i / n - 0.5) * (long - 0.03),
        ring = i % 6 < 3 && i < n
      s.box({ x: u, z: -0.008, w: 0.014, h: h - 0.19, d: 0.014, tone: iron, faces: 'flrk', level: NEAR })
      if (i % 6 === 0 && i + 2 <= n) for (const j of [0.62, 1.78]) hoop(s, u + (j * long) / n, h - 0.112, 0.062, iron, NEAR)
      if (!ring) s.disc({ x: u, y: h - 0.135, z: 0.005, r: 0.024, sides: 6, tone: iron, upright: true, level: NEAR })
    }
  }
}
function hoop(s, x, y, r, tone, level) {
  const p = (i, q) => [x + Math.cos((i * Math.PI) / 4) * q, y + Math.sin((i * Math.PI) / 4) * q, 0]
  for (let i = 0; i < 8; i++) s.quad([p(i, r - 0.009), p(i, r + 0.009), p(i + 1, r + 0.009), p(i + 1, r - 0.009)], tone, { level })
}
// Grey spotlights on the ledge that light the wall at night
function spotlight(w, x, z, { MIDDLE, NEAR }) {
  const y = H.floor * scale(w)
  w.box({ x: x + 0.1, y: y + 0.03, z: z - 0.12, w: 0.34, h: 0.1, d: 0.2, tone: 0x868a88, faces: 'flrt', level: MIDDLE })
  w.post({ x: x - 0.12, y, z: z - 0.05, r: 0.05, top: 0.085, h: 0.2, tone: 0x9da19e, level: NEAR })
}
// The folded iron arms of awnings that are gone, in the upper part of a window
function irons(w, x, wide, { NEAR }) {
  const k = scale(w),
    bar = (a, b) => w.limb([x + a[0], a[1] * k, a[2]], [x + b[0], b[1] * k, b[2]], 0.017, 0.017, { sides: 4, tone: 0x6f665f, kind: 'paint', level: NEAR })
  for (const s of [-1, 0.1]) {
    const [l, r] = [(s * wide) / 2, (s * wide) / 2 + wide * 0.62]
    bar([l, 3.4, -0.05], [r, 3.2, 0.36])
    bar([r, 3.2, 0.36], [r - 0.36, 3.26, 0.05])
    bar([l + 0.06, 3.62, -0.05], [r - 0.25, 3.26, 0.22])
  }
}

// ---- The wall to Tumanyan ----
function twoBays(w, side, kit) {
  const { levels } = kit,
    m = (x) => (side ? w.length - x : x),
    span = (a, b) => [Math.min(m(a), m(b)), Math.max(m(a), m(b))],
    k = scale(w)
  const [from, to] = span(0, bays.portal[0])
  shell(w, from, to, { ends: side ? 'r' : '', round: side ? '' : 'l', cuts: bays.pipes.map(m).sort((a, b) => a - b) }, kit)
  for (const [i, strip] of [bays.corner, bays.strip].entries()) {
    const o = i || side ? {} : { ends: 'r', turn: 'l' }
    lowStrip(w, ...span(...strip), levels, o)
    highStrip(w, ...span(...strip), levels, o)
  }
  for (const [i, [x, wide]] of bays.low.entries()) tall(w, m(x), wide, i > 1, kit)
  for (const [i, [x, wide]] of bays.high.entries()) high(w, m(x), wide, { door: i === 1, bars: [[-0.2], [side ? 0.2 : -0.2], [0], [-0.12, 0.12]][i], seed: i * 3 + side }, kit)
  sill(w, ...span(0.9, 4.38), [1.28, 2.16, 3.1, 4.05].map(m), levels)
  for (const [x, wide] of bays.low.slice(2)) {
    sill(w, m(x) - wide / 2 - 0.33, m(x) + wide / 2 + 0.33, [m(x) - 0.42, m(x) + 0.42], levels)
    if (!side) irons(w, x, wide, levels)
  }
  balcony(w, ...span(0.9, 4.5), levels)
  if (!side) {
    pipe(w, m(bays.pipes[0]), { lo: 0.5, rusty: true }, levels)
    // This one ends in the air.
    pipe(w, m(bays.pipes[1]), { lo: 1.8, rusty: true }, levels)
    // Round plate with street and number. The white board across it named a bank, here it
    // carries the number.
    const y = 2.55 * k,
      name = (up, text, h) => words(w, 0.36, y + up, 0.172, 0.5, h, text, { fg: '#efe6e0', level: levels.MIDDLE })
    w.disc({ x: 0.36, y, z: 0.15, r: 0.33, sides: 16, tone: 0x742339, upright: true, level: levels.MIDDLE })
    w.disc({ x: 0.36, y, z: 0.13, r: 0.345, sides: 16, tone: 0x4c1a28, upright: true, level: levels.MIDDLE })
    w.box({ x: 0.36, y: y - 0.095, z: 0.12, w: 0.55, h: 0.19, d: 0.055, tone: white, faces: 'flrtb', level: levels.MIDDLE })
    words(w, 0.36, y - 0.09, 0.192, 0.5, 0.18, '25', { fg: '#742339', level: levels.MIDDLE })
    name(0.11, 'ԹՈՒՄԱՆՅԱՆ', 0.1)
    name(-0.21, 'TUMANYAN', 0.1)
    // Pot on a window sill
    w.post({ x: 8.95, y: H.upSill * k, z: 0.03, r: 0.09, top: 0.13, h: 0.24, sides: 8, tone: 0x9a5a40, level: levels.NEAR })
    return
  }
  pipe(w, m(bays.pipes[0]), { lo: 0.8, bend: [[23.75, 0.7, 0.24], [24.42, 0.66, 0.24], [24.5, 0.5, 0.24], [24.5, 0.1, 0.24], [24.56, 0.02, 0.36]] }, levels)
  pipe(w, m(bays.pipes[1]), {}, levels)
  // The large air conditioner on the wall and the cast number of the house
  const y = 0.55 * k
  w.box({ x: 23.05, y, z: 0.08, w: 0.98, h: 0.68, d: 0.36, tone: 0xcfcdc2, faces: 'flrtb', level: levels.MIDDLE })
  w.sheet(22.95, y + 0.07, 0.455, 0.66, 0.54, 0x8f928c, levels.NEAR)
  for (let i = 0; i < 7; i++) w.sheet(22.95, y + 0.1 + i * 0.075, 0.47, 0.62, 0.02, 0x5f635f, levels.NEAR)
  const n = 2.17 * k
  w.box({ x: 24.07, y: n, z: 0.1, w: 0.34, h: 0.26, d: 0.02, tone: 0xa3a6a4, kind: 'metal', level: levels.MIDDLE })
  w.sheet(24.07, n + 0.02, 0.136, 0.3, 0.22, 0x55585a, levels.NEAR)
  for (const s of [-1, 1]) w.disc({ x: 24.07 + s * 0.19, y: n + 0.13, z: 0.125, r: 0.05, tone: 0x8d908e, upright: true, level: levels.NEAR })
  words(w, 24.07, n + 0.015, 0.152, 0.28, 0.23, '25', { fg: '#dfe1df', level: levels.MIDDLE })
  // A camera under a small dark roof, the round label of the pub between the windows and
  // the rest of torn paper on the panes
  w.box({ x: 24.04, y: 3.42 * k, z: 0.1, w: 0.13, h: 0.1, d: 0.2, tone: 0xb9b8b1, level: levels.MIDDLE })
  w.box({ x: 24.04, y: 3.42 * k + 0.1, z: 0.1, w: 0.24, h: 0.08, d: 0.27, tone: 0x3a3f44, faces: 'flrtb', level: levels.MIDDLE })
  w.disc({ x: 21.76, y: 1.98 * k, z: 0.016, r: 0.13, sides: 14, tone: white, upright: true, level: levels.NEAR })
  words(w, 21.76, 1.92 * k, 0.032, 0.22, 0.07, 'JUST MOOD', { fg: '#4a4844', level: levels.NEAR })
  for (const [x, y, wide, h] of [[22.62, 1.72, 0.26, 0.09], [22.9, 1.5, 0.04, 0.09], [20.66, 1.74, 0.13, 0.1], [20.95, 1.45, 0.15, 0.07]]) w.quad([[x, y * k, -0.13], [x + wide, y * k + 0.03, -0.13], [x + wide * 0.8, y * k + h, -0.13], [x + 0.02, y * k + h * 0.8, -0.13]], 0xc2c4bf, { level: levels.NEAR })
  spotlight(w, 24.05, 0.3, levels)
}

// ---- The entrance ----
const doorway = { x: 12.2, wide: 1.66, door: 2.27, glass: 2.68, shelf: 2.82 }
function entrance(w, kit) {
  const { levels } = kit,
    { MIDDLE, NEAR } = levels,
    k = scale(w),
    [l, r] = bays.portal,
    out = 0.2,
    { x, wide } = doorway
  shell(w, l, r, { ledge: false }, kit)
  // It stands before the wall by a hand and a half.
  w.stone({ tone: tuff, kind: 'ashlar', course: 0.46, from: l, to: r, top: (H.moulding + 0.05) * k, out })
  w.hole({ x, y: 0.02, w: wide, h: H.head * k - 0.02, depth: 0.1, tone: deep })
  belt(w, l, r, levels, { z: out, ends: 'lr' })
  for (const [a, b] of [[l, l + 0.72], [r - 0.72, r]]) {
    lowStrip(w, a, b, levels, { z: out })
    highStrip(w, a, b, levels)
    // The strips go on through the ledge with a small sunk panel.
    slab(w, a, b, H.frieze, H.teeth, out, 0.1, light, { kind: 'plaster', faces: 'flr', level: MIDDLE })
    plate(w, a + 0.16, b - 0.16, H.frieze + 0.04, H.teeth - 0.03, out + 0.115, deep, NEAR)
    slab(w, a - 0.03, b + 0.03, H.ledge, H.floor - 0.07, out, 0.4, tuff, { faces: 'flrb', level: MIDDLE })
    slab(w, a - 0.06, b + 0.06, H.floor - 0.07, H.floor + 0.02, out, 0.46, moss, { kind: 'plaster', faces: 'flrtb', level: MIDDLE })
    spotlight(w, a + (a > 12 ? 0.3 : 0.5), 0.5, levels)
  }
  for (const [a, b] of [[l, x - wide / 2 - 0.02], [x + wide / 2 + 0.02, r]]) {
    slab(w, a, b, 0, H.foot - 0.02, out, 0.05, mix(stone, 0.8), { kind: 'rough', course: 0.3, faces: 'flrt' })
    foot(w, a, b, { z: out }, levels)
  }
  frame(w, x, wide, { z: out, lo: H.foot, foot: false }, levels)
  doors(w, kit)
  high(w, x, 1.65, { bars: [-0.13, 0.08], seed: 4 }, kit)
  w.aircon({ x: 13.15, y: 4.83 * k })
  // A black cable hangs along the moulding and down beside the door.
  const cable = [[l - 0.02, 4.22], [10.9, 4.17], [12.1, 4.2], [13.1, 4.14], [13.22, 3.5], [13.7, 3.02], [14.3, 3.2], [15.05, 3.32], [15.2, 3.05], [14.55, 2.86]]
  // Cutting every corner twice makes them round.
  const round = (path) => [path[0], ...path.slice(1).flatMap((q, i) => [0.25, 0.75].map((t) => q.map((v, j) => path[i][j] + (v - path[i][j]) * t))), path.at(-1)]
  const path = round(round(cable)),
    z = 0.34
  for (const [i, [a, b]] of path.slice(1).entries()) w.limb([path[i][0], path[i][1] * k, z], [a, b * k, z], 0.013, 0.013, { sides: 3, tone: 'iron', kind: 'paint', level: NEAR })
  lantern(w, x, levels)
}
// Brown boards with small panes, a row of panes above, and on top the old window: three
// narrow wooden arches over little posts.
function doors(w, kit) {
  const { MIDDLE, NEAR } = kit.levels,
    k = scale(w),
    { x, wide } = doorway,
    [l, r] = [x - wide / 2, x + wide / 2],
    z = -0.1
  kit.doors.push({ ...w.at(x, 1.1), name: 'entrance' })
  const wood = (a, b, lo, hi, d, tone, level = MIDDLE) => slab(w, l + a * wide, l + b * wide, lo, hi, z, d, tone, { kind: 'wood', faces: 'flrtb', level })
  const pane = (a, b, lo, hi, tone, d = 0.02) => plate(w, l + a * wide, l + b * wide, lo, hi, z + d, tone, MIDDLE, 'metal')
  w.box({ x, y: -0.05, z: z - 0.01, w: wide - 0.01, h: 0.085, d: 0.42, tone: mix(stone, 0.75), kind: 'plaster', faces: 'ft' })
  plate(w, l, r, 0.02, doorway.glass, z, umber, undefined, 'wood')
  for (const a of [0, 0.965]) wood(a, a + 0.035, 0.02, doorway.glass, 0.08, umber)
  // The left leaf is narrow and closed, the right one has six panes.
  wood(0.05, 0.33, 0.1, doorway.door - 0.08, 0.03, mix(umber, 1.12), NEAR)
  wood(0.34, 0.365, 0.02, doorway.door, 0.05, mix(umber, 0.6), NEAR)
  wood(0.39, 0.95, 0.1, 1.22, 0.03, mix(umber, 1.12), NEAR)
  for (let i = 0; i < 6; i++) {
    const a = 0.4 + (i % 3) * 0.185,
      lo = 1.36 + Math.floor(i / 3) * 0.42
    pane(a, a + 0.16, lo, lo + 0.36, 0x39423f)
  }
  wood(0, 1, doorway.door, doorway.door + 0.09, 0.07, umber)
  for (let i = 0; i < 5; i++) pane(0.045 + i * 0.185, 0.045 + i * 0.185 + 0.155, doorway.door + 0.11, doorway.glass - 0.02, 0x66736d)
  w.box({ x: x - 0.08, y: 1.02, z: z + 0.05, w: 0.03, h: 0.2, d: 0.05, tone: 0x2a1917, faces: 'flrt', level: NEAR })
  // The wooden ledge with teeth
  wood(-0.01, 1.01, doorway.glass, doorway.shelf, 0.2, grey)
  for (let i = 0; i < 16; i++) plate(w, l + ((i + 0.3) * wide) / 16, l + ((i + 0.7) * wide) / 16, doorway.glass + 0.01, doorway.glass + 0.06, z + 0.216, mix(grey, 0.5), NEAR)
  const [lo, spring, top] = [doorway.shelf, 3.05, H.head]
  plate(w, l, r, lo, top, z, 0x4b5653, undefined, 'metal')
  wood(0, 1, spring - 0.05, spring, 0.07, grey)
  for (let i = 0; i < 4; i++) wood([0, 0.32, 0.65, 0.95][i], [0.05, 0.35, 0.68, 1][i], lo, top, 0.09, grey)
  for (let i = 0; i < 9; i++) wood(0.08 + i * 0.098, 0.1 + i * 0.098, lo, spring, 0.05, grey, NEAR)
  // Corners of the arches: a small shoulder first, then the round of the arch.
  const curve = [[0, 0.56], [0.07, 0.6], [0.1, 0.68], [0.12, 0.76], [0.24, 0.86], [0.5, 0.92]]
  for (const [a, b] of [[0.05, 0.32], [0.35, 0.65], [0.68, 0.95]])
    for (const s of [0, 1])
      for (let j = 1; j < curve.length; j++) {
        const at = ([u, v]) => [l + (s ? b - u * (b - a) : a + u * (b - a)) * wide, (spring + v * (top - spring)) * k]
        const [p, q] = s ? [at(curve[j]), at(curve[j - 1])] : [at(curve[j - 1]), at(curve[j])]
        w.quad([[...p, z + 0.05], [...q, z + 0.05], [q[0], top * k, z + 0.05], [p[0], top * k, z + 0.05]], grey, { kind: 'wood', level: MIDDLE })
      }
  wood(0, 1, top - 0.05, top, 0.09, grey)
}
// It hangs from an iron hook in the keystone.
function lantern(w, x, { MIDDLE, NEAR }) {
  const y = 3.42 * scale(w),
    z = 0.68,
    iron = { tone: 'iron', kind: 'paint', sides: 4, level: MIDDLE }
  w.limb([x, y + 0.42, 0.34], [x, y + 0.55, 0.5], 0.014, 0.014, iron)
  w.limb([x, y + 0.55, 0.5], [x, y + 0.44, z], 0.014, 0.014, iron)
  w.post({ x, z, y: y + 0.32, r: 0.19, top: 0.05, h: 0.1, sides: 6, tone: 'iron', level: MIDDLE })
  w.post({ x, z, y, r: 0.09, top: 0.165, h: 0.32, sides: 6, tone: 0xe6d8b4, kind: 'glow', level: MIDDLE })
  w.post({ x, z, y: y - 0.05, r: 0.05, top: 0.1, h: 0.05, sides: 6, tone: 'iron', level: MIDDLE })
  for (let i = 0; i < 6; i++) {
    const [c, d] = [Math.sin((i * Math.PI) / 3), Math.cos((i * Math.PI) / 3)]
    w.limb([x + c * 0.095, y, z + d * 0.095], [x + c * 0.17, y + 0.32, z + d * 0.17], 0.011, 0.011, { ...iron, sides: 3, level: NEAR })
  }
}

// ---- The wall to Koghbatsi ----
// Seen: the bay at the corner, from the strip at 24.1. One wide window on each floor in
// the middle of a bay. The other four bays repeat it (guess).
export const koghBays = { strips: [[0, 0.72], [6.02, 6.76], [12.04, 12.78], [18.06, 18.8], [24.08, 24.82]], windows: [9.4, 15.42, 21.44, 27.81], shop: 3.39 }
function koghbatsi(w, half, kit) {
  const { levels } = kit,
    middle = 15.42 + 1.8,
    k = scale(w),
    [from, to] = half ? [middle, w.length] : [0, middle]
  shell(w, from, to, { round: half ? 'r' : '', doorway: half ? undefined : [3.94, 5.16] }, kit)
  const mine = (x) => x > from && x < to
  for (const [a, b] of koghBays.strips.filter(([a]) => mine(a + 0.01))) {
    lowStrip(w, a, b, levels)
    highStrip(w, a, b, levels)
  }
  for (const [i, x] of koghBays.windows.entries())
    if (mine(x)) {
      tall(w, x, 1.3, true, kit)
      sill(w, x - 1, x + 1, [x - 0.55, x + 0.55], levels)
      high(w, x, 1.35, { seed: i + 30 }, kit)
    }
  if (half) {
    lowStrip(w, 30.68, w.length, levels, { ends: 'l', turn: 'r' })
    highStrip(w, 30.68, w.length, levels, { ends: 'l', turn: 'r' })
    // Above the ledge it turns to the left, over the strip.
    pipe(w, 25.2, { lo: 5.05, bend: [[25, 4.9, 0.45], [23.95, 4.5, 0.45], [23.8, 4.3, 0.14], [23.8, 0.2, 0.14]] }, levels)
    roundSign(w, 31.02, 2.32 * k, kit)
    return
  }
  // Brands has this end on the OpenStreetMap. Door, window and board are a guess.
  high(w, koghBays.shop, 1.35, { seed: 41 }, kit)
  w.display({ x: 2.35, w: 1.9, y: 0.58, h: 1.97, goods: 'menswear', frame: 'graphite' })
  w.door({ x: 4.55, w: 1.2, h: 2.2, style: 'glass', goods: 'menswear', fanlight: 0.33 })
  for (const [a, b, lo] of [[1.15, 1.4, 0.4], [3.3, 3.95, 0.4], [5.15, 5.4, 0.4]]) slab(w, a, b, lo, 3.05, 0, 0.06, tuff, { kind: 'ashlar', course: 0.52, faces: 'flr', level: levels.MIDDLE })
  w.sign({ x: 3.28, y: 3.05 * k, w: 4.25, h: 0.62, text: 'Brands', style: 'board', bg: 0x2b2726, fg: '#e8e2d4', lit: true })
}
// Just Mood: a round dark board beside the corner that faces the crossing
function roundSign(w, x, y, { levels }) {
  const z = 0.62,
    r = 0.31,
    c = y + r
  w.box({ x: x - 0.32, y: c - 0.25, z: 0.08, w: 0.03, h: 0.75, d: 0.03, tone: 'iron', level: levels.MIDDLE })
  w.box({ x: x - 0.32, y: c + 0.42, z: 0.08, w: 0.03, h: 0.03, d: z - 0.08, tone: 'iron', level: levels.MIDDLE })
  w.box({ x: x - 0.16, y: c + 0.42, z: z - 0.03, w: 0.34, h: 0.03, d: 0.03, tone: 'iron', level: levels.MIDDLE })
  w.box({ x, y: c + 0.3, z: z - 0.025, w: 0.02, h: 0.13, d: 0.02, tone: 'iron', level: levels.NEAR })
  for (const turn of [0, 180]) {
    const s = w.spot(x, z, turn)
    s.Y = w.Y + c
    s.disc({ z: 0.02, r, sides: 16, tone: 0x1d1c1e, upright: true })
    words(s, 0, -0.09, 0.036, 0.52, 0.16, 'ՋԱՍԹ ՄՈՒԴ', { fg: '#e9e6df', level: levels.MIDDLE })
  }
}

// ---- The wall to the yard ----
// Plain plaster with the things that hang on it, then the wooden loggia. A face is
// painted on it in the pictures, which is not repeated here.
export const loggia = { l: 6.8, r: 12.2, out: 1.8, bottom: 4.08, floor: 4.3, sill: 5.33, transom: 6.88, top: 7.5, wall: 8.15 }
function yardWall(w, kit) {
  const { levels } = kit,
    { MIDDLE, NEAR } = levels,
    k = scale(w)
  shell(w, 0, w.length, { ledge: false, low: ochre, high: ochre, eaves: 0.22 }, kit)
  slab(w, 0, w.length, -0.3, 0.55, 0, 0.04, mix(ochre, 0.78), { kind: 'plaster', faces: 'ft' })
  // The painted edge of the front with the cut end of its ledge
  slab(w, 0, 0.24, 0, H.eaves, 0, 0.05, salmon, { faces: 'fr' })
  w.window({ x: 5.25, y: 6.1 * k, w: 0.5, h: k, panes: 'one', sill: null, seed: 3 })
  w.window({ x: 10.05, y: k, w: 1.25, h: 1.75 * k, panes: 'cross', frame: metal, sill: null, seed: 5 })
  // Guess: the real house ends at the brown pipe, the one of the map goes on.
  w.post({ x: 12.4, z: 0.12, y: 0.1, r: 0.06, h: H.eaves * k - 0.1, tone: mix(rust, 0.7), level: MIDDLE })
  for (const [y, h] of [[1, 1.75], [H.upSill, 1.9]]) w.window({ x: 14.4, y: y * k, w: 1.05, h: h * k, panes: 'cross', frame: 0xb9b5a8, sill: mix(ochre, 0.8), seed: y })
  for (const [x, y] of [[2.85, 6.95], [6.22, 5.6], [9.65, 0.32]]) w.aircon({ x, y: y * k })
  // The game room in the yard still has its board there, only without the name. Old notes
  // are glued below it.
  w.sign({ x: 0.87, y: 1.95 * k, w: 0.95, h: 0.95 * k, text: 'ԽԱՂԱՍՐԱՀ\nGame Zone', style: 'lightbox', bg: 0xd9d8d3, fg: '#a8322c', lit: false })
  for (const [x, y, wide, h, tone] of [[0.52, 1.6, 0.3, 0.24, 0xc6b9b2], [0.5, 1.3, 0.26, 0.17, 0xc3c2ba], [0.6, 0.78, 0.33, 0.46, 0x4a4c4e], [1.02, 0.9, 0.3, 0.6, 0xbcb8a9]]) plate(w, x - wide / 2, x + wide / 2, y, y + h, 0.016, tone, NEAR)
  // A beige cupboard for pipes, the duct below it and the bright steel chimney with its bend
  const tin = 0xb3a98a,
    steel = { r: 0.15, sides: 10, tone: 'aluminium', kind: 'metal' }
  slab(w, 1.97, 2.75, 0.62, 2.95, 0, 0.5, tin, { kind: 'metal', faces: 'flrtb' })
  slab(w, 1.97, 2.75, 1.84, 1.87, 0.5, 0.016, mix(tin, 0.6), { faces: 'f', level: NEAR })
  slab(w, 2.25, 5.2, 0.2, 0.52, 0.12, 0.4, 'steel', { kind: 'metal', faces: 'flrtb', level: MIDDLE })
  w.post({ ...steel, x: 5.14, y: 0.1, z: 0.34, r: 0.18, h: 1.35 * k })
  w.limb([5.14, 1.45 * k, 0.34], [5.62, 2 * k, 0.34], 0.15, 0.15, steel)
  w.post({ ...steel, x: 5.62, y: 2 * k, z: 0.34, h: w.height + 0.95 - 2 * k })
  for (const y of [2.1, 3.3, 4.5, 5.7, 6.9, 8.1, 9.6]) w.post({ ...steel, x: 5.62, y: y * k, z: 0.34, r: 0.165, h: 0.04, tone: 'steel', level: NEAR })
  // Two brick chimneys look over the edge of the roof.
  for (const x of [5.1, 7.1]) w.box({ x, y: w.height - 0.4, z: -1.3, w: 0.7, h: 1.75, d: 0.55, tone: 0x7b5a48, kind: 'ashlar', course: 0.12, faces: 'flrt', level: MIDDLE })
  woodenLoggia(w, kit)
}
// Boards with white paint that comes off, eight narrow windows in front, two wide ones on
// each side, and a roof of old sheet metal that slopes away from the house
function woodenLoggia(w, kit) {
  const { MIDDLE, NEAR } = kit.levels,
    k = scale(w),
    { l, r, out, ...levels } = loggia,
    { bottom, floor, sill, transom, top, wall } = Object.fromEntries(Object.entries(levels).map(([name, y]) => [name, y * k])),
    old = 0xa3a096,
    high = top - sill
  w.box({ x: (l + r) / 2, y: bottom, w: r - l + 0.16, h: floor - bottom, d: out + 0.08, tone: ochre, kind: 'plaster', faces: 'flrtb' })
  // Each side as [spot, half its length, number of windows]
  for (const [s, half, n] of [[w.spot((l + r) / 2, out), (r - l) / 2, 8], [w.spot(l, out / 2, 90), out / 2, 2], [w.spot(r, out / 2, -90), out / 2, 2]]) {
    s.Y = w.Y
    s.sheet(0, floor, 0, half * 2, sill - floor, old, undefined, 'wood')
    s.glass(0, sill, 0, half * 2, high, { goods: 'home', depth: 3, seed: n })
    for (let u = 0.2; u < half * 2; u += 0.2) s.sheet(u - half, floor, 0.016, 0.018, sill - floor, 0x5d574e, NEAR)
    const bar = (x, y, wide, h, level = MIDDLE, d = 0.05) => s.box({ x, y, z: 0, w: wide, h, d, tone: mix(old, 1.12), faces: 'flrtb', level })
    // Thick posts at the ends and in the middle of the front. On the sides three small
    // windows stand above the two wide ones.
    for (let i = 0; i <= n; i++) {
      const thin = i % 4 && i < n
      bar((i / n - 0.5) * (half * 2 - 0.1), sill, thin ? 0.07 : 0.12, thin && n === 2 ? transom - sill : high, MIDDLE, thin ? 0.05 : 0.07)
    }
    if (n === 2) for (const u of [-0.17, 0.17]) bar(u * half * 2, transom, 0.05, top - transom, NEAR)
    for (const [y, h] of [[sill - 0.05, 0.1], [transom, 0.08], [top - 0.08, 0.08]]) bar(0, y, half * 2, h, MIDDLE, 0.06)
    if (n === 8) for (const t of [0.3, 0.75]) bar(0, sill + (transom - sill) * t, half * 2, 0.035, NEAR, 0.035)
  }
  // The boards between the side windows and the roof, and the roof
  const [e, f, low] = [0.28, out + 0.42, top - 0.06],
    at = (z) => wall + ((low - wall) * z) / f
  w.quad([[l, top, 0], [l, top, out], [l, at(out), out], [l, wall, 0]], old, { kind: 'wood' })
  w.quad([[r, top, out], [r, top, 0], [r, wall, 0], [r, at(out), out]], old, { kind: 'wood' })
  w.quad([[l, top, out], [r, top, out], [r, at(out), out], [l, at(out), out]], old, { kind: 'wood', level: MIDDLE })
  w.quad([[l - e, low, f], [r + e, low, f], [r + e, wall, 0], [l - e, wall, 0]], 0x58504a, { kind: 'metal' })
  w.quad([[l - e, wall - 0.05, 0], [r + e, wall - 0.05, 0], [r + e, low - 0.05, f], [l - e, low - 0.05, f]], 0x5f574d, { kind: 'wood', shade: 0.7 })
  w.quad([[l - e, low - 0.05, f], [r + e, low - 0.05, f], [r + e, low, f], [l - e, low, f]], 0x3e3833, { level: MIDDLE })
  for (const [x, a, b] of [[l - e, 0, f], [r + e, f, 0]]) w.quad([[x, at(a) - 0.05, a], [x, at(b) - 0.05, b], [x, at(b), b], [x, at(a), a]], 0x3e3833, { level: MIDDLE })
  for (let i = 0; i < 5; i++) w.box({ x: l + 0.06 + (i * (r - l - 0.12)) / 4, y: low - 0.12, z: out, w: 0.09, h: 0.1, d: 0.36, tone: old, kind: 'wood', faces: 'flrb', level: NEAR })
}

// ---- The pavement ----
const grounds = {
  tumanyan(w, kit) {
    const { levels } = kit
    for (const q of elms) elm(w, q, levels)
    // Below the left balcony: a bench against the wall, then two rusty cages.
    w.bench({ x: 3.5, z: 0.72 })
    cages(w, 5.75, levels)
    stairs(w, 14.72, levels)
    barrier(w, 24.2, 0.92, levels)
  },
  koghbatsi(w, kit) {
    // Guess: the elms go on along this side. The first one stands left of the picture.
    for (const q of sideElms) elm(w, q, kit.levels)
    cellar(w, kit.levels)
  },
}
// Sheet metal over air conditioners, bent and rusty
function cages(w, from, { MIDDLE, NEAR }) {
  for (const [l, r, h, d] of [[from, from + 1.55, 0.74, 0.9], [from + 1.62, from + 2.85, 0.86, 0.75]]) {
    const x = (l + r) / 2
    w.solid({ x, z: d / 2 + 0.1, w: r - l, d, h, name: 'cage' })
    w.box({ x, z: 0.12, w: r - l - 0.08, h: h - 0.08, d: d - 0.1, tone: 0x232323, faces: 'flr' })
    for (let i = 1; i < 6; i++) w.sheet(l + (i / 6) * (r - l), 0.05, d + 0.036, 0.025, h - 0.15, 0x6f6d68, NEAR)
    for (const y of [0.12, 0.34, 0.56]) w.sheet(x, y, d + 0.036, r - l - 0.1, 0.02, 0x6f6d68, NEAR)
    const f = d + 0.12
    w.quad([[l, h - 0.08, f], [r, h - 0.02, f], [r, h + 0.07, 0.1], [l, h + 0.05, 0.1]], 0x6b4130, { kind: 'plaster' })
    w.quad([[l, h - 0.12, f], [r, h - 0.06, f], [r, h - 0.02, f], [l, h - 0.08, f]], 0x4b2f25, { level: MIDDLE })
  }
}
// Steps down along the wall. Nobody can dig in the game, so they lie flat and only get
// darker towards the lower end.
function steps(w, low, high, front, level) {
  for (let i = 0; i < 6; i++) {
    const [a, b] = [i, i + 1].map((j) => low + ((high - low) * j) / 6).sort((p, q) => p - q)
    w.quad([[a, 0.018, front], [b, 0.018, front], [b, 0.018, 0.14], [a, 0.018, 0.14]], mix(0x63605b, 0.25 + i * 0.13), { level: i ? level : undefined })
  }
}
// The way down to the cellar: a round roof with artificial grass, a stone edge, steps.
function stairs(w, l, { MIDDLE, NEAR }) {
  const [r, end] = [l + 3.5, l + 5.6],
    d = 1.62
  w.solid({ x: (l + end) / 2, z: d / 2 + 0.03, w: end - l, d, h: 0.95, name: 'cellar stairs' })
  const arc = [[0.12, 0.8], [0.5, 0.87], [0.88, 0.81], [1.2, 0.66], [1.48, 0.44]]
  for (let i = 1; i < arc.length; i++) {
    const [[a, b], [c, e]] = [arc[i - 1], arc[i]]
    w.quad([[l, e, c], [r, e, c], [r, b, a], [l, b, a]], 0x41602c, { kind: 'cloth' })
    w.leaves([[l, e + 0.02, c], [r, e + 0.02, c], [r, b + 0.02, a], [l, b + 0.02, a]], 0x55793a, 'dense', MIDDLE, [[0, i * 0.4], [r - l, i * 0.4], [r - l, i * 0.4 + 0.4], [0, i * 0.4 + 0.4]])
    // Both ends are open: the edge of the sheet, and the dark a step further in.
    w.quad([[l, b - 0.05, a], [l, e - 0.05, c], [l, e + 0.01, c], [l, b + 0.01, a]], 0x34502a, { kind: 'cloth', level: MIDDLE })
    w.quad([[r, e - 0.05, c], [r, b - 0.05, a], [r, b + 0.01, a], [r, e + 0.01, c]], 0x34502a, { kind: 'cloth', level: MIDDLE })
    w.quad([[l + 0.28, 0, a], [l + 0.28, 0, c], [l + 0.28, e, c], [l + 0.28, b, a]], 0x1d1f1e)
    w.quad([[r - 0.28, 0, c], [r - 0.28, 0, a], [r - 0.28, b, a], [r - 0.28, e, c]], 0x1d1f1e)
    w.quad([[l, b - 0.05, a], [r, b - 0.05, a], [r, e - 0.05, c], [l, e - 0.05, c]], 0x2b3026, { level: MIDDLE })
  }
  w.quad([[l, 0.37, 1.485], [r, 0.37, 1.485], [r, 0.44, 1.48], [l, 0.44, 1.48]], 0x34502a, { kind: 'cloth', level: MIDDLE })
  w.box({ x: l + 0.1, z: 0.13, w: 0.2, h: 0.32, d: 1.31, tone: 0x6c6a66, kind: 'plaster', faces: 'lrt', level: MIDDLE })
  w.sheet((l + r) / 2, 0, 1.46, r - l - 0.56, 0.4, 0x1d1f1e)
  w.box({ x: (l + end) / 2, z: 1.44, w: end - l, h: 0.32, d: 0.2, tone: 0x6c6a66, kind: 'plaster', faces: 'flrkt' })
  steps(w, r, end - 0.05, 1.44, MIDDLE)
  // Two scrolls of iron hold a white board: open day and night.
  const x = l + 0.35
  w.box({ x, y: 2.52, z: 0.1, w: 0.04, h: 0.04, d: 1.3, tone: 'iron', level: MIDDLE })
  w.box({ x, y: 2.17, z: 0.24, w: 0.07, h: 0.34, d: 1.1, tone: white, faces: 'flrtb', level: MIDDLE })
  for (const s of [-1, 1]) {
    const p = (z, y) => [x + s * 0.052, y, z],
      [a, b] = s > 0 ? [1.32, 0.26] : [0.26, 1.32]
    w.words([p(a, 2.19), p(b, 2.19), p(b, 2.49), p(a, 2.49)], { text: '24 ԺԱՄ', fg: '#b3302f', w: 1.06, h: 0.3, level: MIDDLE })
  }
}
// The yellow box of the barrier of the yard. In the pictures the arm is down, here it is
// up, because cars use the lane.
function barrier(w, x, z, { MIDDLE }) {
  const s = w.spot(x, z),
    paint = 0xc1a640
  s.solid({ w: 0.5, d: 0.5, h: 1.1, name: 'barrier' })
  s.box({ z: -0.21, w: 0.42, h: 0.86, d: 0.42, tone: paint, kind: 'metal', faces: 'flrk' })
  s.post({ y: 0.86, r: 0.3, top: 0.1, h: 0.16, sides: 4, tone: paint, kind: 'metal' })
  for (const k of [-1, 1]) s.sheet(k * 0.1, 0.12, 0.226, 0.07, 0.66, 0x2f6a5a, MIDDLE)
  s.sheet(0, 0.7, 0.242, 0.42, 0.09, 0x2f6a5a, MIDDLE)
  for (let i = 0; i < 6; i++) s.limb([0.27 + i * 0.03, 0.7 + i * 0.5, 0], [0.3 + i * 0.03, 1.2 + i * 0.5, 0], 0.035, 0.035, { tone: i % 2 ? 0x9a2f2c : 0xd4d1c8, kind: 'paint', level: MIDDLE })
}
// The cellar at the corner: a low stone wall, a dark red side and a painted board with a
// round top. Only colours are left of the picture on it.
function cellar(w, { MIDDLE, NEAR }) {
  const front = 2.25,
    [l, m, r] = [26.3, 28.85, 31.15]
  w.solid({ x: (l + r) / 2, z: front / 2 + 0.03, w: r - l, d: front, h: 1.4, name: 'cellar' })
  w.box({ x: (l + r) / 2, z: front - 0.2, w: r - l, h: 0.34, d: 0.24, tone: 0x77736c, kind: 'rough', course: 0.3, faces: 'flrkt' })
  w.box({ x: (l + m) / 2, y: 0.34, z: front - 0.14, w: m - l, h: 0.66, d: 0.08, tone: 0x5c2226, faces: 'fklt' })
  words(w, 27.75, 0.44, front - 0.044, 1.9, 0.48, 'Just Mood', { fg: '#d9d2c6', font: 'script', level: MIDDLE })
  // Guess: the steps behind it and the iron gate at their upper end. No picture shows it.
  steps(w, r - 0.1, l + 0.1, front - 0.32, MIDDLE)
  for (const y of [0.14, 0.92]) w.box({ x: l + 0.05, y, z: 0.16, w: 0.04, h: 0.04, d: front - 0.46, tone: 'iron', faces: 'lrtb', level: MIDDLE })
  for (let z = 0.17; z < front - 0.3; z += 0.145) w.box({ x: l + 0.05, z, w: 0.022, h: 1, d: 0.022, tone: 'iron', faces: 'flrk', level: NEAR })
  // Its end towards Tumanyan: dark boards and a blackboard in a wooden frame
  w.box({ x: r - 0.03, z: 0.15, w: 0.07, h: 1.4, d: front - 0.2, tone: 0x3d4043, kind: 'wood', faces: 'flrt' })
  for (const [a, b, lo, hi] of [[0.75, 0.82, 0.3, 1.32], [2.05, 2.12, 0.3, 1.32], [0.82, 2.05, 1.25, 1.32], [0.82, 2.05, 0.3, 0.37]]) w.quad([[r + 0.022, lo, b], [r + 0.022, lo, a], [r + 0.022, hi, a], [r + 0.022, hi, b]], 0x7c5f42, { level: NEAR })
  // The board
  const n = 10,
    z = front - 0.03,
    top = (t) => 1.02 + 0.82 * Math.sin(Math.PI * Math.min(1, 0.08 + t * 0.72)) ** 0.8
  for (let i = 0; i < n; i++) {
    const [a, b] = [i / n, (i + 1) / n],
      [u, v] = [m + a * (r - m), m + b * (r - m)]
    w.quad([[u, 0.34, z], [v, 0.34, z], [v, top(b), z], [u, top(a), z]], 0xa99c87, { kind: 'plaster' })
    w.quad([[v, 0.34, z - 0.06], [u, 0.34, z - 0.06], [u, top(a), z - 0.06], [v, top(b), z - 0.06]], 0x26272a)
    w.quad([[u, top(a) - 0.05, z + 0.02], [v, top(b) - 0.05, z + 0.02], [v, top(b) + 0.03, z + 0.02], [u, top(a) + 0.03, z + 0.02]], 0x1e1f22, { level: MIDDLE })
  }
  const stroke = (points, tone, level = MIDDLE, d = 0.018) => w.quad(points.map(([x, y]) => [m + x, y, z + d]), tone, { kind: 'plaster', level })
  stroke([[0.35, 0.42], [1.25, 0.42], [1.75, 1.2], [0.9, 1.15]], 0x2c2b2d)
  stroke([[0.9, 1.15], [1.75, 1.2], [1.55, 1.5], [0.7, 1.45]], 0x383739)
  stroke([[1.4, 0.5], [2.05, 0.7], [1.95, 1.05], [1.7, 1.1]], 0x403f40)
  stroke([[0.3, 1.02], [0.62, 1], [0.8, 1.3], [0.5, 1.32]], 0x7f4038, NEAR)
  stroke([[1.9, 1.12], [2.1, 1.1], [2.08, 1.4], [1.85, 1.38]], 0x7f4038, NEAR)
  stroke([[1.1, 0.75], [1.65, 1.02], [1.6, 1.12], [1, 0.85]], 0xc3b7a2, NEAR, 0.034)
}

// The elms: a dark bent trunk with knots, long branches, light leaves that hang down to
// the wall. Everything is measured from the foot, limbs as [radius below, radius above,
// points on the way], leaves as [x, y, z, radius].
const elmLeaves = [0x45582c, 0x61783a, 0x82994e]
const bent = {
  limbs: [
    [0.21, 0.13, [[0, -0.1, 0], [0.05, 0.7, 0], [-0.12, 1.5, 0.04], [0.13, 2.3, 0.05], [-0.02, 3.1, 0], [0.04, 3.9, 0], [0.3, 4.6, 0]]],
    [0.11, 0.03, [[0.3, 4.55, 0], [1, 6, 0.3], [1.5, 7.8, 0.3], [1.7, 9.6, 0.1]]],
    [0.1, 0.03, [[0.05, 3.9, 0], [-0.8, 5.6, -0.2], [-1.3, 7.4, 0], [-1.2, 9.3, 0.2]]],
    [0.06, 0.02, [[0.9, 5.8, 0.3], [2.1, 6.7, -0.4], [3.2, 6.9, -0.9]]],
    [0.06, 0.02, [[-0.6, 5.2, -0.15], [-1.9, 6.2, 0.2], [-3, 6.6, -0.2]]],
    [0.05, 0.02, [[0.2, 5, 0], [0.2, 6.2, -1], [0.1, 6.8, -1.9]]],
    [0.05, 0.02, [[0.2, 5, 0], [0.1, 6.5, 0.9], [0.2, 7.6, 1.7]]],
    // Knots where branches were cut off
    [0.15, 0.08, [[-0.09, 1.45, 0.04], [-0.3, 1.66, 0.08]]],
    [0.14, 0.07, [[0.1, 2.3, 0.05], [0.32, 2.52, 0.1]]],
  ],
  // The last ones hang down on thin twigs.
  leaves: [[1.6, 9.7, 0, 1.2], [-1.2, 9.4, 0.2, 1.15], [0.2, 9.9, -0.2, 1.1], [2.1, 8, 0.4, 1.05], [-2, 7.9, 0, 1.1], [0.1, 8.3, 0.7, 1], [3.1, 7.2, -0.7, 0.95], [-3, 6.9, -0.1, 0.95], [0.1, 7.4, -1.6, 0.9], [0.3, 7.8, 1.8, 0.95], [3.8, 6, -0.9, 0.6], [-3.7, 5.7, -0.2, 0.6], [0.4, 6.2, -2, 0.55], [2.3, 6.2, 0.4, 0.6], [-1.2, 6.5, 0.9, 0.55], [1.1, 6.7, -0.9, 0.55], [3.4, 5, -0.8, 0.42], [-3.3, 4.8, 0, 0.42], [-2.3, 5.6, 0.5, 0.5], [2.7, 5.2, 0.1, 0.4]],
}
const elms = [
  { ...bent, x: -3.9, z: 3.55, limed: true },
  { ...bent, x: 5, z: 3.35, turn: -1 },
  { ...bent, x: 17.4, z: 3.5 },
]
const sideElms = [
  { ...bent, x: 21.8, z: 6.4, turn: -1 },
  { ...bent, x: 11.6, z: 6.2 },
  { ...bent, x: 2.6, z: 6.5, turn: -1 },
]
function elm(w, { x, z, limbs, leaves, turn = 1, limed }, levels) {
  const s = w.spot(x, z),
    flip = ([u, y, v]) => [u * turn, y, v]
  s.solid({ w: 0.4, d: 0.4, h: 2.5, name: 'tree' })
  s.quad([[-0.55, 0.016, 0.5], [0.55, 0.016, 0.5], [0.55, 0.016, -0.5], [-0.55, 0.016, -0.5]], 0x4a3d31, { kind: 'plaster', level: levels.MIDDLE })
  for (const [i, [r, top, path]] of limbs.entries()) branch(s, path.map(flip), r, top, i ? 5 : 7, i ? (i < 3 ? levels.MIDDLE : levels.CAST) : levels.ALWAYS)
  // Trunks at the crossing are painted with lime.
  if (limed) s.post({ y: 0, r: 0.225, top: 0.2, h: 1, sides: 7, x: -0.03 * turn, tone: 0xb9b4a6, kind: 'plaster', level: levels.MIDDLE })
  for (const [u, y, v, r] of leaves) tuft(s, [u * turn, y, v, r], x + z, levels)
}
// A bent limb without gaps: two pieces that meet share their ring.
function branch(s, path, r, top, sides, level) {
  const rings = path.map((p, i) => {
    const [a, b] = [path[i - 1] ?? p, path[i + 1] ?? p],
      d = b.map((v, j) => v - a[j]),
      l = Math.hypot(...d),
      m = Math.hypot(d[0], d[1]),
      u = [d[1] / m, -d[0] / m, 0],
      v = [(-d[0] * d[2]) / l / m, (-d[1] * d[2]) / l / m, m / l],
      thick = r + ((top - r) * i) / (path.length - 1)
    return Array.from({ length: sides + 1 }, (_, k) => {
      const q = (k * 2 * Math.PI) / sides
      return p.map((c, j) => c + (u[j] * Math.sin(q) + v[j] * Math.cos(q)) * thick)
    })
  })
  for (let i = 1; i < rings.length; i++)
    for (let k = 0; k < sides; k++) {
      const [e, f, y, t] = [k * 0.12, k * 0.12 + 0.12, path[i - 1][1], path[i][1]]
      s.quad([rings[i - 1][k], rings[i - 1][k + 1], rings[i][k + 1], rings[i][k]], 0x4d4741, { kind: 'bark', level, uv: [[e, y], [f, y], [f, t], [e, t]] })
    }
}
// Loose leaves around a point, darker below: small pictures close by, large ones far away.
function tuft(s, [x, y, z, r], seed, { NEAR, CAST, FAR }) {
  for (const [n, size, level] of [[11, 0.52, NEAR], [7, 0.62, CAST], [5, 0.75, FAR]])
    for (let i = 0; i < n; i++) {
      const k = (j) => noise(seed + x * 7 + y * 3 + level * 19 + i * 5.3 + j),
        v = 1 - (2 * i + 1) / n,
        flat = Math.sqrt(1 - v * v),
        m = r * (0.55 + 0.45 * k(1)),
        [a, turn, tilt, wide] = [i * 2.4 + k(2), k(3) * 6.3, (k(4) - 0.5) * 2.2, size * r * (0.8 + 0.4 * k(5))]
      const c = [x + Math.cos(a) * flat * m, y + v * m * 0.8, z + Math.sin(a) * flat * m]
      const p = (g, h) => [c[0] + (Math.cos(turn) * g - Math.sin(turn) * Math.sin(tilt) * h) * wide, c[1] + Math.cos(tilt) * h * wide, c[2] + (Math.sin(turn) * g + Math.cos(turn) * Math.sin(tilt) * h) * wide]
      s.leaves([p(-1, -1), p(1, -1), p(1, 1), p(-1, 1)], elmLeaves[v > 0.3 ? 2 : v > -0.4 ? 1 : 0], level === FAR ? 10 + (i % 2) : 'shoots', level, undefined, [x, y - r, z])
    }
}
