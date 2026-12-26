// Baghramyan Avenue 50, 50A and 50G: three brown tuff houses that turn their gables to the
// avenue, and the old stone wall between their lane and the pavement.
// Followed: "Marshal Baghramyan avenue Yerevan 29.jpg" (50G in the middle) and "32.jpg"
// (50 in the middle, 50A at the left edge), both 23artashes, CC BY-SA 4.0, 25 May 2019.
// Three rows of windows, the top one already under the slope of the gable, a small round
// arched window between two columns of balconies, tin roofs, two big arches on top of 50A.
// Guess: ground floors behind the trees. In the photos the lane lies as high as the top of
// the wall. The ground of the game is level there, so the wall is lower and planted on top.
import { noise } from '../kit.js'

const fifty = '82681537,-11246,-8391',
  g = '82681494,-11565,-8533',
  a = '379138327,-11333,-8577'
export const takes = [
  [fifty, 0],
  [g, 2],
  [a, 4],
]
export const clear = [{ from: [-7174, 2172.4], to: [-7114, 2174.2], width: 3.6, keep: ['lamps', 'furniture'] }]
const tuff = 0x897168,
  edge = 0x6b564e,
  tones = [0x735e57, 0x9c867c, 0x7f6a62],
  rows = [1.15, 4.0, 6.75]
export const places = [
  { name: 'Baghramyan 50', wall: [fifty, 0], gable: [5.4, 20.35, 3.5], balcony: [8.6, 17.4], arched: 13, windows: [2.6], door: 13, tin: 0x8f989c },
  { name: 'Baghramyan 50G', wall: [g, 2], gable: [0, 15, 3.4], balcony: [5, 11.4], arched: 8.2, windows: [1.8, 13.4], door: 8.2, tin: 0x6b4a40, canopy: true },
  { name: 'Baghramyan 50A', wall: [a, 4], gable: [0, 17.62, 3.9], loggias: [6.3, 9.9], windows: [2.6, 13.4, 15.9], door: 8.1, tin: 0x8f989c },
  { name: 'the stone wall, upper half', spot: [-7160, 2171.2], look: 1.2, half: 14.5, seed: 3 },
  { name: 'the stone wall, lower half', spot: [-7128.8, 2171.9], look: 1.2, half: 14, seed: 40 },
]

export function build(w, place, kit) {
  if (place.spot) return terrace(w, place, kit.levels)
  const { MIDDLE, NEAR } = kit.levels,
    { gable, balcony = [], arched, windows, loggias = [], door, tin, canopy } = place,
    H = w.height,
    L = w.length
  w.stone({ tone: tuff, course: 0.4 })
  w.plinth({ tone: 'basalt', top: Math.min(w.grade(0), w.grade(L)) + 0.7, out: 0.07 })
  const frame = (n) => (noise(n) > 0.25 ? 'white' : 'walnut')
  for (const x of windows)
    for (const [i, y] of rows.entries()) w.window({ x, y, w: 1.25, h: 1.75, frame: frame(x + i), sill: edge, grille: !i, seed: x * 3 + i })
  for (const [k, x] of balcony.entries())
    for (const [i, y] of rows.entries()) {
      if (!i) {
        w.window({ x, y, w: 1.5, h: 1.75, frame: 'white', sill: edge, grille: true, seed: x })
        continue
      }
      w.window({ x, y: y - 0.72, w: 1.45, h: 2.35, frame: frame(x * 2 + i), sill: null, seed: x * 5 + i })
      w.balcony({ x, y: y - 0.86, w: 2.7, out: 1, tone: edge, rail: 'iron' })
      if (canopy && i === 2 || k && i === 1) w.box({ x, y: y + 1.75, z: 0, w: 3, h: 0.07, d: 1.25, tone: 0x55433c, kind: 'metal', faces: 'flrtb', level: MIDDLE })
    }
  if (arched) {
    w.window({ x: arched, y: rows[1], w: 0.95, h: 1.8, arch: true, frame: 'white', sill: edge, seed: 4 })
    w.ring({ x: arched, y: rows[1] + 1.325, r: 0.6, t: 0.18, out: 0.09, tone: edge })
    w.window({ x: arched, y: rows[2] + 0.1, w: 0.95, h: 1.5, frame: 'walnut', sill: edge, seed: 9 })
  }
  for (const x of loggias) {
    // A deep arch with a balcony behind a light railing
    w.window({ x, y: rows[2] - 0.62, w: 2.1, h: 2.85, depth: 0.55, arch: true, panes: 'cross', frame: 'white', sill: null, seed: x })
    w.ring({ x, y: rows[2] - 0.62 + 1.8, r: 1.22, t: 0.3, out: 0.12, tone: edge })
    w.balcony({ x, y: rows[2] - 0.8, w: 2.4, out: 0.35, tone: edge, rail: 'iron' })
    w.window({ x, y: rows[1], w: 1.4, h: 1.75, frame: frame(x), sill: edge, seed: x + 7 })
    if (Math.abs(x - door) > 1.6) w.window({ x, y: rows[0], w: 1.4, h: 1.75, frame: 'white', sill: edge, grille: true, seed: x + 8 })
  }
  // The way in, under a little stone gable of its own
  w.door({ x: door, w: 1.25, h: 2.15, style: 'wood', surround: edge })
  const top = w.grade(door) + 2.75
  w.quad([[door - 1.35, top, 0.2], [door + 1.35, top, 0.2], [door, top + 0.62, 0.2], [door, top + 0.62, 0.2]], edge, { kind: 'plaster' })
  w.box({ x: door, y: top - 0.16, w: 2.8, h: 0.16, d: 0.34, tone: edge, faces: 'flrtb' })
  if (canopy) w.band({ y: rows[2] - 0.95, h: 0.3, out: 0.14, tone: edge })
  for (const x of windows) if (noise(x * 4.3) > 0.4) w.aircon({ x: x + 1.15, y: rows[1] + 1.1 })
  w.pipe({ x: L - 0.14, from: 0.2, to: H - 0.2, tone: 0x8d8580 })
  blocks(w, MIDDLE)
  roof(w, gable, tin, NEAR)
  // Beside the gable the wall ends in its own cornice
  if (gable[0] > 1) w.cornice({ h: 0.45, out: 0.5, tone: edge, from: 0, to: gable[0] - 0.2 })
}
// Tuff of many tones, laid block by block
function blocks(w, level) {
  const s = 0.7,
    c = 0.4
  for (let j = 2; j * c < w.height - 0.5; j++)
    for (let x = 0.3 + (j % 2) * 0.35, i = 0; x + s < w.length - 0.3; x += s, i++) {
      const k = (Math.imul(Math.imul(i + 31, 73856093) ^ Math.imul(j + 11 + Math.round(w.length), 19349663), 0x5bd1e995) >>> 16) / 65536
      if (k > 0.22 || w.holes.some((q) => x + s > q.l - 0.05 && x < q.r + 0.05 && j * c + c > q.lo - 0.1 && j * c < q.hi + 0.05)) continue
      w.sheet(x + s / 2, j * c, 0.012, s - 0.02, c - 0.02, tones[Math.floor(k * 13.6)], level, 'ashlar')
    }
}
// The gable: a triangle of tuff, a slanting cornice with teeth, two slopes of tin behind it
function roof(w, [l, r, rise], tin, NEAR) {
  const H = w.height - 0.02,
    m = (l + r) / 2,
    half = (r - l) / 2,
    y = (x) => H + rise * (1 - Math.abs(x - m) / half)
  w.quad([[l, H, 0], [r, H, 0], [m, H + rise, 0], [m, H + rise, 0]], tuff, { kind: 'ashlar' })
  for (const k of [-1, 1]) {
    const foot = m + k * (half + 0.45),
      low = H - (rise * 0.45) / half,
      p = (x, v, dy, z) => [x, v + dy, z]
    const face = [p(foot, low, -0.34, 0.34), p(m, H + rise, -0.34, 0.34), p(m, H + rise, 0.16, 0.34), p(foot, low, 0.16, 0.34)]
    w.quad(k < 0 ? face : [face[1], face[0], face[3], face[2]], edge, { kind: 'plaster' })
    const under = [p(foot, low, -0.34, 0), p(m, H + rise, -0.34, 0), p(m, H + rise, -0.34, 0.34), p(foot, low, -0.34, 0.34)]
    w.quad(k < 0 ? under : [under[1], under[0], under[3], under[2]], edge, { kind: 'plaster' })
    const slope = [p(foot, low, 0.18, 0.42), p(m, H + rise, 0.18, 0.42), p(m, H + rise, 0.18, -8), p(foot, low, 0.18, -8)]
    w.quad(k < 0 ? slope : [slope[1], slope[0], slope[3], slope[2]], tin, { kind: 'metal' })
    for (let i = 1, n = Math.round(half / 0.5); i < n; i++) {
      const x = m + (k * i * half) / n
      w.box({ x, y: y(x) - 0.5, z: 0, w: 0.2, h: 0.2, d: 0.22, tone: edge, faces: 'flrb', level: NEAR })
    }
  }
}
// The wall steps down with the street: basalt blocks, a flat cap, grass and bushes on top
function terrace(w, { half, seed }, { MIDDLE }) {
  const n = Math.round(half / 2.4),
    s = (half * 2) / n
  // Young trees before the wall, as in the photos
  for (const x of [-half * 0.62, half * 0.45]) w.tree({ x, z: 2.1, h: 4.6 + noise(seed + x) })
  for (let i = 0; i < n; i++) {
    const x = -half + (i + 0.5) * s,
      high = Math.max(w.grade(x - s / 2), w.grade(x + s / 2), w.grade(x, -1)),
      low = Math.min(w.grade(x - s / 2), w.grade(x + s / 2), w.grade(x, -1)) - 0.3,
      top = high + 1.45,
      dark = noise(seed + i) > 0.5 ? 0x6a615c : 0x75655e
    w.box({ x, y: low, z: -0.95, w: s, h: top - low, d: 0.95, tone: dark, kind: 'ashlar', course: 0.36, faces: 'flrk' })
    w.box({ x, y: top, z: -0.4, w: s, h: 0.12, d: 0.48, tone: 0x857a73, kind: 'plaster', faces: 'flrkt' })
    w.leaves([[x - s / 2, top + 0.04, -0.4], [x + s / 2, top + 0.04, -0.4], [x + s / 2, top + 0.1, -0.95], [x - s / 2, top + 0.1, -0.95]], 0x6d7a3c, 'dense', 0, [[0, 0], [s, 0], [s, 0.6], [0, 0.6]])
    w.box({ x: x - s / 2 + 0.2, y: low, z: 0, w: 0.4, h: top - low, d: 0.08, tone: 0x5f5651, kind: 'ashlar', faces: 'flr', level: MIDDLE })
    w.solid({ x, z: -0.45, w: s, d: 1, h: 1.5, name: 'stone wall' })
    for (let k = 0; k < 3; k++) {
      const q = noise(seed + i * 5 + k)
      if (q < 0.3) continue
      const u = x + (k - 1) * (s / 3) + q * 0.4,
        r = 0.35 + q * 0.35,
        g = [0x5b7a38, 0x6b8440, 0x7f8a4a][Math.floor(q * 2.99)]
      for (const [dx, dz] of [[1, 0.3], [0.3, -1]]) w.leaves([[u - dx * r, top, -0.6 - dz * r * 0.6], [u + dx * r, top, -0.6 + dz * r * 0.6], [u + dx * r, top + r * 1.15, -0.55 + dz * r * 0.6], [u - dx * r, top + r * 1.15, -0.55 - dz * r * 0.6]], g, 'twigs')
    }
  }
}
