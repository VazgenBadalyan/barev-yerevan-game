// School 52 at Baghramyan 52, on its green slope. Drawn after four photos on Commons,
// "Marshal Baghramyan avenue Yerevan 18, 20, 22 and 24.jpg", 23artashes, 25 May 2019
// (CC BY-SA 4.0). Orange tuff on a grey foot, three floors. The middle stands higher, with
// six round windows under a row of double arches, and three plain windows on either side.
// In front a slope with round bushes and the Armenian alphabet as an open book, held by a
// low stone wall along the pavement with a gap for the steps.
// Guess: the middle of the ground floor behind the trees.
const school = 82681462
export const takes = [[school, 0]]
// Benches and lamps of the ordinary street would stand in the slope.
// The second strip is the pavement before the wall, where wild grass grew through the slabs.
export const clear = [
  { from: [-7254, 2147.5], to: [-7231, 2155], width: 9, keep: ['trees'] },
  { from: [-7267.7, 2151.4], to: [-7230.7, 2163.5], width: 6.2, keep: ['trees', 'lamps'], pave: true },
]
export const places = [
  { name: 'School 52, the front', wall: [school, 0] },
  { name: 'School 52, the slope with the alphabet', wall: [school, 0], garden: true },
]

const tuff = 0xb48b74,
  edge = 0x93705c, // cornice and arches
  grey = 0x7a746e,
  iron = 0x45423e
const stone = { tone: tuff, course: 0.42 }

export function build(w, place, kit) {
  if (place.garden) garden(w, kit)
  else front(w, kit.levels)
}

function front(w, levels) {
  const top = w.height,
    [l, r] = [9.2, w.length - 9.2],
    middle = w.length / 2,
    high = top + 1.15
  const wings = [1.9, 4.75, 7.6]
  const sides = [...wings, ...wings.map((x) => w.length - x)]
  const bays = [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((i) => middle + i * 3.05)
  w.stone(stone)
  w.stone({ tone: grey, course: 0.5, kind: 'rough', top: w.grade(w.length) + 1.25, out: 0.06 })
  // The higher middle, a hand's breadth before the wings
  w.stone({ ...stone, from: l, to: r, bottom: w.grade(w.length) + 1.25, top: high, out: 0.14 })
  const glass = { w: 1.62, panes: 'cross', frame: 'white', sill: edge }
  for (const [i, x] of sides.entries()) {
    w.window({ ...glass, x, y: top - 4, h: 2.4, seed: i })
    w.window({ ...glass, x, y: top - 8.4, h: 2.4, seed: i + 9 })
    w.window({ ...glass, x, y: top - 12.7, h: 2.3, grille: true, seed: i + 18 })
  }
  const spring = top - 2.65
  for (const [i, x] of bays.entries()) {
    w.window({ ...glass, x, y: top - 4.65, w: 1.8, h: 2.9, arch: true, seed: i + 30, sill: null })
    w.window({ ...glass, x, y: top - 8.4, h: 2.4, seed: i + 40 })
    if (i !== 2) w.window({ ...glass, x, y: top - 12.7, h: 2.3, grille: true, seed: i + 50 })
    // Two round mouldings, one inside the other
    w.ring({ x, y: spring, r: 1.02, t: 0.14, out: 0.2, tone: edge })
    w.ring({ x, y: spring, r: 1.3, t: 0.2, out: 0.24, tone: edge })
  }
  for (let i = 0; i <= 6; i++) {
    const x = middle + (i - 3) * 3.05
    w.box({ x, y: spring - 0.32, z: 0.14, w: i % 6 ? 0.62 : 0.4, h: 0.3, d: 0.12, tone: edge, faces: 'flrtb', level: levels.MIDDLE })
  }
  w.box({ x: middle, y: top - 5.05, z: 0.14, w: r - l, h: 0.16, d: 0.09, tone: edge, faces: 'ftb' })
  // The entrance under a flat lintel, with the board of the school beside it
  const x = bays[2]
  w.door({ x, w: 2.3, h: 2.5, fanlight: 0.55, style: 'wood', frame: 'walnut' })
  for (const s of [-1, 1]) w.box({ x: x + s * 1.5, y: w.grade(x) - 0.2, w: 0.42, h: 3.5, d: 0.42, tone: grey, kind: 'plaster', faces: 'flrt' })
  w.box({ x, y: w.grade(x) + 3.3, w: 3.7, h: 0.32, d: 0.6, tone: grey, kind: 'plaster', faces: 'flrtb' })
  w.sign({ x: bays[3] - 1.45, y: w.grade(x) + 1.7, z: 0.15, w: 0.6, h: 0.75, text: 'ԴՊՐՈՑ\n52', bg: '#e9e6dc', fg: '#3a2c28' })
  // Cornices with small brackets: two low ones and the high one of the middle
  const eaves = (from, to, y, z) => {
    w.box({ x: (from + to) / 2, y: y - 0.26, w: to - from, h: 0.26, d: 0.62 + z, tone: edge, faces: 'flrtb' })
    w.box({ x: (from + to) / 2, y: y - 0.62, w: to - from, h: 0.16, d: 0.16 + z, tone: edge, faces: 'flrb', level: levels.MIDDLE })
    const n = Math.round((to - from) / 0.52)
    for (let i = 0; i < n; i++) w.box({ x: from + ((i + 0.5) * (to - from)) / n, y: y - 0.44, w: 0.2, h: 0.18, d: 0.42 + z, tone: edge, faces: 'flrb', level: levels.NEAR })
  }
  eaves(-0.35, l, top, 0)
  eaves(r, w.length + 0.35, top, 0)
  eaves(l - 0.35, r + 0.35, high, 0.14)
  // The sides and the back of the raised part
  for (const [u, s] of [[l, -1], [r, 1]]) w.quad(s < 0 ? [[u, top - 0.3, -6], [u, top - 0.3, 0.14], [u, high, 0.14], [u, high, -6]] : [[u, top - 0.3, 0.14], [u, top - 0.3, -6], [u, high, -6], [u, high, 0.14]], tuff, { kind: 'ashlar' })
  w.quad([[l, high - 0.02, 0.14], [r, high - 0.02, 0.14], [r, high - 0.02, -6], [l, high - 0.02, -6]], 0x8f8c88, { kind: 'metal' })
  w.quad([[r, top - 0.3, -6], [l, top - 0.3, -6], [l, high, -6], [r, high, -6]], tuff, { kind: 'ashlar' })
  w.pipe({ x: 0.5, from: -3, to: top - 0.7, tone: 0x8b8d8e })
  w.pipe({ x: w.length - 0.5, from: -3.6, to: top - 0.7, tone: 0x8b8d8e })
}

// ---- The slope ----
const near = 3.4, // where the lawn begins, before the house
  far = 11.6, // the stone wall at the pavement
  gap = [25.3, 28.7] // the steps
const letters = [
  ['Ա Բ Գ Դ', 'Ե Զ Է Ը', 'Թ Ժ Ի Լ', 'Խ Ծ Կ Հ', 'Ձ Ղ Ճ Մ'],
  ['Յ Ն Շ Ո', 'Չ Պ Ջ Ռ', 'Ս Վ Տ Ր', 'Ց Ւ Փ Ք', 'ԵՎ Օ Ֆ'],
]
function garden(w, { levels }) {
  // The lawn falls to the wall, which holds the last half metre of it.
  const lift = (x, z) => w.grade(x, z) + 0.3 + 0.24 * ((z - near) / (far - near))
  for (const [l, r] of [[-1.5, gap[0]], [gap[1], w.length + 1.2]]) {
    const n = Math.max(1, Math.round((r - l) / 6.5))
    for (let i = 0; i < n; i++) {
      const [a, b] = [l + ((r - l) * i) / n, l + ((r - l) * (i + 1)) / n]
      // Lawn, rising a little towards the wall that holds it
      for (const [z, v] of [[near, near + 4.1], [near + 4.1, far]])
        w.leaves([[a, lift(a, v), v], [b, lift(b, v), v], [b, lift(b, z), z], [a, lift(a, z), z]], 0x59613f, 'dense', levels.ALWAYS, [[a, v], [b, v], [b, z], [a, z]])
      w.quad([[b, w.grade(b, near) - 0.1, near], [a, w.grade(a, near) - 0.1, near], [a, lift(a, near), near], [b, lift(b, near), near]], 'basalt', {})
      // The wall follows the pavement in steps, a post at every step
      const x = (a + b) / 2,
        low = w.grade(x, far + 0.4),
        y = Math.max(lift(a, far), lift(b, far)) + 0.06
      w.box({ x, y: low - 0.5, z: far, w: b - a, h: y - low + 0.5, d: 0.35, tone: grey, kind: 'ashlar', faces: 'fklrt' })
      // A row of low iron arches stands on it
      const m = Math.round((b - a - 0.5) / 0.42)
      for (let k = 0; k < m; k++) {
        const u = a + 0.25 + ((k + 0.5) * (b - a - 0.5)) / m
        // Bent out of flat iron: outer and inner edge of the four corners
        const bend = [[-0.18, 0, -0.14, 0], [-0.13, 0.26, -0.1, 0.22], [0.13, 0.26, 0.1, 0.22], [0.18, 0, 0.14, 0]]
        for (let c = 0; c < 3; c++) {
          const [p, q] = [bend[c], bend[c + 1]]
          const bar = [[p[0], p[1]], [p[2], p[3]], [q[2], q[3]], [q[0], q[1]]]
          w.quad(bar.map(([v, h]) => [u + v, y + h, far + 0.2]), iron, { level: levels.MIDDLE })
          w.quad(bar.map(([v, h]) => [u + v, y + h, far + 0.18]).reverse(), iron, { level: levels.NEAR })
        }
      }
      for (const u of i ? [b] : [a, b]) {
        w.box({ x: u, y: low - 0.5, z: far - 0.06, w: 0.46, h: y - low + 0.8, d: 0.46, tone: grey, kind: 'plaster', faces: 'fklrt' })
        w.box({ x: u, y: y + 0.3, z: far - 0.11, w: 0.58, h: 0.1, d: 0.56, tone: 0x77716c, faces: 'fklrtb', level: levels.MIDDLE })
      }
      w.solid({ x, z: (near + far + 0.4) / 2, w: b - a, d: far + 0.4 - near, h: 1.1, name: 'slope' })
    }
  }
  // Steps of dark stone, lying on the slope as it is
  for (let i = 0, n = 14; i < n; i++) {
    const z = near + ((far - near) * i) / n,
      x = (gap[0] + gap[1]) / 2
    w.box({ x, y: w.grade(x, z + 0.6) - 0.1, z, w: gap[1] - gap[0] - 0.5, h: 0.14, d: (far - near) / n - 0.05, tone: 0x5b5653, kind: 'plaster', faces: 'fklrt', level: i % 2 ? levels.MIDDLE : levels.ALWAYS })
  }
  // The book: two green pages with golden letters, leaning back on the slope
  for (const [k, page] of letters.entries()) {
    const s = 1.62,
      x = 12.4 + (k - 0.5) * (s + 0.04),
      [z0, z1] = [9.9, 9.1]
    const y0 = lift(12.4, z0) + 0.1,
      y1 = y0 + 1.75
    const at = (u, t, out = 0) => [x + (u - 0.5) * s, y0 + (y1 - y0) * t + out * 0.4, z0 + (z1 - z0) * t + out]
    w.quad([at(0, 0), at(1, 0), at(1, 1), at(0, 1)], 0x3d5c3d, { kind: 'plaster' })
    w.quad([at(1, 1), at(0, 1), at(0, 1, -0.16), at(1, 1, -0.16)].reverse(), 0x466546, { level: levels.MIDDLE })
    w.quad([[x + s / 2, y0 - 0.6, z1 - 0.1], [x - s / 2, y0 - 0.6, z1 - 0.1], at(0, 1), at(1, 1)], 0x2a402b, {})
    const side = k ? [at(1, 0), [x + s / 2, y0 - 0.6, z1 - 0.1], at(1, 1)] : [[x - s / 2, y0 - 0.6, z1 - 0.1], at(0, 0), at(0, 1)]
    w.quad([...side, side[2]], 0x2a402b, {})
    for (const [i, text] of page.entries()) {
      const [lo, hi] = [0.93 - (i + 1) * 0.18, 0.99 - i * 0.18]
      w.words([at(0.02, lo, 0.02), at(0.98, lo, 0.02), at(0.98, hi, 0.02), at(0.02, hi, 0.02)], { text, fg: '#d9b545', w: s * 0.96, h: 0.46 })
    }
  }
  for (const [x, z, r] of [[9.6, 8.7, 0.62], [15.4, 8.6, 0.7], [19.4, 8.9, 0.62], [22.4, 7.4, 0.55], [31.4, 8.4, 0.6], [35.2, 7.6, 0.55]]) {
    const b = w.spot(x, z)
    b.Y = w.Y + lift(x, z) - 0.05
    b.bush({ r, h: r * 2, tone: 0x6f7a3a, solid: false })
  }
}
