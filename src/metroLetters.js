// Letters that stand out from a wall: brass, steel, bronze. Every letter is painted once in
// a small hidden picture, its outline is walked along and becomes a thick shape with a
// bevel that catches the light. About 150 to 300 triangles for a letter, no picture in the
// game, and the metal is the one that everything else is made of.
import * as T from 'three'
import { cuts, draw, has } from './metroAlphabet.js'

const { abs, hypot, max, min } = Math

// How the letters of the stations are cut, by the names of the cuts in metroAlphabet.js
// (all our own drawings after the photos) or as a font for everything else.
export const looks = {
  ...Object.fromEntries(Object.entries(cuts).map(([name, cut]) => [name, { cut }])),
  barekamutyun: { cut: cuts.wide },
  baghramyan: { cut: cuts.thin },
  yeritasardakan: { cut: cuts.classic },
  republic: { cut: cuts.narrow },
  andranik: { cut: cuts.narrow },
  david: { cut: cuts.classic },
  gortsaranain: { cut: cuts.classic },
  shengavit: { cut: cuts.line },
  nzhdeh: { cut: cuts.narrow },
  charbakh: { cut: cuts.classic },
  plain: { font: '600 100px "Noto Sans Armenian","Inter",sans-serif' },
  bold: { font: '800 100px "Noto Sans Armenian","Inter",sans-serif' },
}
const dots = 112
const known = new Map()
let sheet
// The outline of one letter: rings of points in shares of the height of a capital letter.
function trace(char, look) {
  const key = char + '|' + JSON.stringify(look)
  if (known.has(key)) return known.get(key)
  sheet ??= Object.assign(document.createElement('canvas'), { width: 320, height: 200 }).getContext('2d', { willReadFrequently: true })
  const g = sheet, W = 320, H = 200, { cut, font = looks.plain.font, wide = 1, heavy = 0 } = look
  g.setTransform(1, 0, 0, 1, 0, 0)
  g.clearRect(0, 0, W, H)
  g.fillStyle = g.strokeStyle = '#000'
  g.lineJoin = 'round'
  g.setTransform(wide, 0, look.slant ? -Math.tan(look.slant) : 0, 1, 40, 152)
  let step
  const s = dots / 72
  if (cut && has(char)) step = draw(g, char, dots, cut)
  else {
    g.scale(s, s)
    g.font = font
    g.textBaseline = 'alphabetic'
    g.fillText(char, 0, 0)
    if (heavy) {
      g.lineWidth = heavy * 72
      g.strokeText(char, 0, 0)
    }
    step = g.measureText(char).width * s
  }
  step = (step * wide) / dots
  const a = g.getImageData(0, 0, W, H).data, ink = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : a[(y * W + x) * 4 + 3] / 255)
  // Walks along the border of the ink, a cell at a time (marching squares).
  const links = new Map(), P = (x, y) => x + ',' + y
  for (let y = -1; y < H; y++) for (let x = -1; x < W; x++) {
    const q = [ink(x, y), ink(x + 1, y), ink(x + 1, y + 1), ink(x, y + 1)], n = q.reduce((s, v, i) => s | (v > 0.5 ? 1 << i : 0), 0)
    if (!n || n === 15) continue
    const cut = (i) => {
      const j = (i + 1) % 4, t = (0.5 - q[i]) / (q[j] - q[i]), c = [[0, 0], [1, 0], [1, 1], [0, 1]]
      return [x + c[i][0] + (c[j][0] - c[i][0]) * t, y + c[i][1] + (c[j][1] - c[i][1]) * t]
    }
    const lines = { 1: [[3, 0]], 2: [[0, 1]], 3: [[3, 1]], 4: [[1, 2]], 5: [[3, 0], [1, 2]], 6: [[0, 2]], 7: [[3, 2]], 8: [[2, 3]], 9: [[2, 0]], 10: [[0, 1], [2, 3]], 11: [[2, 1]], 12: [[1, 3]], 13: [[1, 0]], 14: [[0, 3]] }[n]
    for (const [i, j] of lines) {
      const p = cut(i), r = cut(j)
      links.set(P(p[0].toFixed(3), p[1].toFixed(3)), [p, r])
    }
  }
  const rings = []
  while (links.size) {
    const [start] = links.keys(), ring = []
    let at = start
    while (links.has(at)) {
      const [p, r] = links.get(at)
      links.delete(at)
      ring.push(p)
      at = P(r[0].toFixed(3), r[1].toFixed(3))
    }
    if (ring.length > 8) rings.push(slim(ring, 0.7).map(([x, y]) => new T.Vector2((x + 0.5 - 40) / dots, (151.5 - y) / dots)))
  }
  const solid = rings.filter((r) => T.ShapeUtils.area(r) < 0 === (T.ShapeUtils.area(rings.reduce((m, q) => (abs(T.ShapeUtils.area(q)) > abs(T.ShapeUtils.area(m)) ? q : m), rings[0])) < 0))
  const shapes = solid.map((r) => new T.Shape(r))
  const inside = (p, r) => {
    let hit = false
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i].y > p.y !== r[j].y > p.y && p.x < ((r[j].x - r[i].x) * (p.y - r[i].y)) / (r[j].y - r[i].y) + r[i].x) hit = !hit
    return hit
  }
  for (const r of rings) if (!solid.includes(r)) {
    const i = solid.findIndex((q) => inside(r[0], q))
    if (i >= 0) shapes[i].holes.push(new T.Path(r))
  }
  const out = { step, shapes }
  known.set(key, out)
  return out
}
// Leaves out points that lie on a straight line (Douglas and Peucker).
function slim(ring, off) {
  let far = 0, best = 0
  ring.forEach((p, i) => { const d = hypot(p[0] - ring[0][0], p[1] - ring[0][1]); if (d > far) [far, best] = [d, i] })
  const part = (a, b) => {
    const p = ring[a], q = ring[b % ring.length], l = hypot(q[0] - p[0], q[1] - p[1]) || 1
    let worst = 0, at = 0
    for (let i = a + 1; i < b; i++) {
      const d = abs((q[0] - p[0]) * (p[1] - ring[i][1]) - (p[0] - ring[i][0]) * (q[1] - p[1])) / l
      if (d > worst) [worst, at] = [d, i]
    }
    return worst > off ? [...part(a, at), ...part(at, b)] : [p]
  }
  return [...part(0, best), ...part(best, ring.length)]
}

// letters(kit, k, options): see the head of metroParts.js. h: height of a capital letter.
export function letters(kit, k, { text, x = 0, y = 2, z = 0, yaw = 0, h = 0.4, deep = 0.05, off = 0.012, look = kit.stop?.id ?? 'classic', colour = 0xb08a4a, material, gap = 0.12, space = 0.5, align = 'center', w } = {}) {
  const style = typeof look === 'string' ? looks[look] ?? looks.plain : look, list = [...text].map((c) => (c === ' ' ? null : trace(c, style)))
  let whole = 0
  const starts = list.map((q, i) => {
    const at = whole
    // Ո and Ւ are one sound and stand close together.
    whole += q ? q.step + (text[i] === 'Ո' && text[i + 1] === 'Ւ' ? gap * 0.2 : gap) : space + gap
    return at
  })
  whole -= gap
  // Wider or closer letters, when the word has to fill a certain length of the wall.
  const more = w ? (w / h - whole) / max(1, list.length - 1) : 0, long = whole + more * (list.length - 1)
  k.into(x, y, z, Math.PI - yaw)
  const begin = align === 'left' ? 0 : align === 'right' ? -long : -long / 2, bevel = min(0.2 * deep, 0.011 * h)
  list.forEach((q, i) => {
    if (!q) return
    const g = new T.ExtrudeGeometry(q.shapes, { depth: max(0.001, (deep - bevel) / h), bevelEnabled: true, bevelThickness: bevel / h, bevelSize: bevel / h, bevelOffset: -bevel / h, bevelSegments: 1, curveSegments: 1 })
    k.add(material ?? kit.materials.metal, g, (begin + starts[i] + more * i) * h, 0, off, { s: h, colour })
  })
  k.out()
  return { w: long * h }
}
