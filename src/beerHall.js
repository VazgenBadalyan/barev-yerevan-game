import { cyl, orb, paint, std, shade, beginProp, PI } from './engine.js'
// Paulaner at the foot of the Cascade. The front follows its own pictures: a dark
// blue board with a row of stepped gold diamonds, half Bavaria and half Armenian
// carpet, a round sign over the terrace and long tables with benches.
const gold = '#c9a13c',
  navy = '#13294f'
// One knot of the carpet. Three kinds take turns, as on the real board.
function diamond(c, x, y, r, kind) {
  const n = 5,
    s = r / (n + 0.5)
  for (let i = -n; i <= n; i++)
    for (let j = -n; j <= n; j++) {
      const ring = Math.abs(i) + Math.abs(j)
      if (ring > n) continue
      const hole =
        kind === 0 ? ring === 2 : kind === 1 ? (i === 0 && ring < 4) || (ring === 2 && j === 0) : ring === 1 || ring === 3
      c.fillStyle = hole ? navy : gold
      c.fillRect(x + i * s - s / 2, y + j * s - s / 2, s + 0.5, s + 0.5)
    }
}
export function beerBoard(name, bg) {
  const map = paint(1536, 108, (c, w, h) => {
    c.fillStyle = bg
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 6; i++)
      for (const k of [-1, 1]) diamond(c, w / 2 + k * (292 + i * 88), h / 2, 35, i % 3)
    c.fillStyle = '#fff6e2'
    c.font = '700 70px "Inter Variable",sans-serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(name.split('').join('\u200a'), w / 2, h * 0.53, 470)
    c.fillStyle = '#3f66ad'
    c.fillRect(0, h - 6, w, 3)
  })
  return std(0xffffff, { map, emissiveMap: map, emissive: 0x867458 })
}
let round
function roundSign() {
  const map = paint(256, 256, (c, w) => {
    const r = w / 2
    const disc = (color, size) => {
      c.fillStyle = color
      c.beginPath()
      c.arc(r, r, r * size, 0, PI * 2)
      c.fill()
    }
    disc(gold, 0.99)
    disc(navy, 0.92)
    disc(gold, 0.6)
    disc('#c3202c', 0.55)
    c.fillStyle = '#fff6e2'
    c.font = '700 35px "Inter Variable",sans-serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    for (const [word, side, step] of [
      ['PAULANER', 1, 0.3],
      ['MÜNCHEN', -1, 0.31],
    ])
      Array.from(word).forEach((letter, i, all) => {
        c.save()
        c.translate(r, r)
        c.rotate(side * (i - (all.length - 1) / 2) * step)
        c.fillText(letter, 0, side * -r * 0.755)
        c.restore()
      })
    // A tall glass of wheat beer.
    c.fillStyle = '#f0b53a'
    c.beginPath()
    c.moveTo(r - 21, r - 26)
    c.quadraticCurveTo(r - 21, r + 8, r - 13, r + 48)
    c.lineTo(r + 13, r + 48)
    c.quadraticCurveTo(r + 21, r + 8, r + 21, r - 26)
    c.fill()
    c.fillStyle = '#fff6e2'
    for (const [x, y, s] of [[-13, -32, 12], [0, -38, 14], [13, -32, 12]]) {
      c.beginPath()
      c.arc(r + x, r + y, s, 0, PI * 2)
      c.fill()
    }
  })
  return std(0xffffff, { map, emissiveMap: map, emissive: 0x867458, alphaTest: 0.5 })
}
// Flat on the wall, or hanging across the pavement for both ways up the street.
export function roundel(f, y, size, hanging = false) {
  round ??= roundSign()
  for (const k of hanging ? [0, PI] : [0]) f.shift(0, 0, k).sign(round, 0, y, 0.022, size, size)
}
function post(f, m, x, y, d, r, h) {
  const [u, v] = f.point(x, d)
  cyl(m, u, y, v, r, h)
}
// A long table that runs out from the wall, with a bench along each side. Guests
// sit across from each other, so the table stays where it is when a car comes.
export function beerTable(f, x, d, guests, obstacle) {
  if (!guests) beginProp()
  const wood = 0x8a5630,
    dark = 0x4c3323,
    long = 1.92
  const [u, v] = f.point(x, d)
  shade(u, 0, v, 1.9, 2.3, f.yaw)
  for (const k of [-1, 0, 1]) f.box(k ? wood : 0x94603a, x + k * 0.245, 0.77, d, 0.238, 0.06, long)
  for (const e of [-1, 1]) {
    f.box(dark, x, 0.37, d + e * 0.7, 0.5, 0.74, 0.075)
    for (const k of [-1, 1]) f.box(dark, x + k * 0.66, 0.235, d + e * 0.7, 0.2, 0.47, 0.07)
  }
  for (const k of [-1, 1]) f.box(wood, x + k * 0.66, 0.486, d, 0.29, 0.05, long)
  for (const [a, b, dunkel] of [
    [-0.2, -0.52],
    [0.21, -0.4, true],
    [-0.21, 0.42],
    [0.19, 0.55],
  ]) {
    post(f, dunkel ? 0x5a2a12 : 0xe09a2b, x + a, 0.898, d + b, 0.041, 0.196)
    post(f, 0xfff4dc, x + a, 1.012, d + b, 0.046, 0.04)
  }
  // A board of pretzels in the middle.
  f.box(0x5d3a22, x, 0.811, d + 0.03, 0.34, 0.022, 0.44)
  for (const [a, b] of [[-0.06, -0.07], [0.07, 0.04], [-0.04, 0.15]]) {
    const [p, q] = f.point(x + a, d + b)
    orb(0xa9602a, p, 0.845, q, 0.15, 0.05, 0.12, null, 0, a * 9)
  }
  if (guests) for (const e of [-0.46, 0.46]) guests.table(f, x, d + e)
  obstacle(f, x, d, 1.6, long, 0.85, !guests && 'set')
}
