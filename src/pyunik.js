import { orb, paint, paintNow, std, flat, decal, label } from './engine.js'
import { Stone } from './stonework.js'
import { fieldSurface } from './trainingPitch.js'
import { goalFrames } from './stadium.js'
import { pyunik, pyunikWalls, clay, clayWalls, clayCourts, lawns, end, side } from './pyunikPlan.js'

const rail = 0x305650,
  stainless = 0x9a9e98,
  white = 0xeae9dd,
  blue = 0x1b57ab,
  ink = 0x253751
let board
export function updatePyunik(goals, tries) {
  if (!board) return
  const c = board.image.getContext('2d')
  c.fillStyle = '#902c39'
  c.fillRect(0, 0, 512, 252)
  c.font = 'bold 34px sans-serif'
  c.textAlign = 'center'
  for (let i = 0; i < 2; i++) {
    const x = 128 + 256 * i
    c.fillStyle = '#f4efe4'
    c.fillRect(x - 76, 93, 152, 136)
    c.font = 'bold 34px sans-serif'
    c.fillText(i ? 'ՓՈՐՁԵՐ' : 'ԳՈԼԵՐ', x, 56, 212)
    c.font = '900 114px sans-serif'
    c.fillStyle = '#181824'
    c.fillText(i ? tries : goals, x, 203, 131)
  }
  board.needsUpdate = true
}
function wire(f, wall) {
  const d = Math.max(wall.w, wall.d) * 2,
    top = wall.top
  const g = f.shift(wall.x, wall.z, wall.d > wall.w ? Math.PI / 2 : 0)
  const n = Math.ceil(d / 3.27)
  for (let i = 0; i <= n; i++) g.box(rail, d * (i / n - 0.5), top / 2, 0, 0.072, top, 0.072)
  g.box(rail, 0, top, 0, d, 0.068, 0.068)
  for (let j = 0; j < 9; j++) g.box(rail, 0, 0.159 + (j * (top - 0.24)) / 9, 0, d, 0.016, 0.024, 0, false)
}
function bleachers(f) {
  const steel = 0x384554
  for (let i = 0; i < 18; i++) {
    const x = (i - 8.5) * 4.956
    for (let j = 0; j < 5; j++) {
      const z = 34.092 + j * 0.74,
        y = 0.144 + 0.331 * j
      f.box(steel, x, y, z, 4.934, 0.187, 0.724, 0, false)
      for (let k = 0; k < 9; k++) {
        const u = x + (k - 4) * 0.51,
          col = Math.floor(i / 2) % 2 === 1 ? white : blue
        f.box(col, u, y + 0.339, z, 0.429, 0.092, 0.385, 0, false)
        f.box(col, u, y + 0.473, z + 0.181, 0.429, 0.332, 0.075, 0, false)
      }
    }
    for (let j of [-2.048, 2.048]) f.box(steel, x + j, 1.103, 37.113, 0.107, 2.228, 0.13)
  }
  // Raised camera platform straddling the centre of the stand.
  f.box(0x979795, 0, 3.064, 35.961, 11.836, 0.391, 4.15)
  for (let s of [-1, 1]) {
    for (let z of [34.376, 37.651]) f.box(0x777b83, 5.484 * s, 3.035, z, 0.233, 6.094, 0.232)
    f.box(blue, 5.503 * s, 5.96, 35.91, 0.146, 0.239, 4.146)
  }
  f.box(ink, 0, 6.177, 35.736, 12.399, 0.182, 5.096)
  f.box(blue, 0, 6.287, 35.694, 12.457, 0.159, 5.119)
  f.box(0x819499, 0, 3.572, 33.985, 11.594, 0.742, 0.153)
  const front = f.shift(0, 33.889, Math.PI)
  front.sign(label('ՓՅՈՒՆԻԿ    •    FC PYUNIK', '#133a79', '#ffffff', 9.8), 0, 3.59, 0.008, 10.918, 0.799)
  for (let j = -6; j <= 6; j++) {
    f.box(0x215eac, 0.756 * j, 3.738, 36.426, 0.544, 0.165, 0.617)
    f.box(0x215eac, 0.756 * j, 4.035, 36.701, 0.543, 0.618, 0.111)
  }
  for (let s of [-1, 1]) {
    for (let j = 0; j < 10; j++) {
      f.box(stainless, s * (5.98 + j * 0.292), 3.134 - j * 0.166, 36.911, 0.347, 0.147, 1.029)
    }
    f.box(stainless, s * 7.359, 3.184, 36.428, 3.417, 0.054, 0.05, -s * 0.507)
  }
}
function playingField(f) {
  fieldSurface(108.63, 66.532, end, side, true)
  goalFrames(f, end, 0)
  for (let wall of pyunikWalls) if (wall.top > 2.6 && wall.top < 5) wire(f, wall)
  bleachers(f)
  for (let s of [-1, 1]) {
    const x = s * 32.65
    f.box(stainless, x, 8.17, -34.06, 0.246, 16.34, 0.246)
    for (let j = 0; j < 4; j++) {
      f.box(steelBlue, x + 0.516 * (j - 1.5), 16.563, -34.06, 0.486, 0.812, 0.222)
      f.box(white, x + 0.516 * (j - 1.5), 16.575, -33.907, 0.401, 0.728, 0.098)
    }
    for (let d of [-1, 1]) {
      const u = end * s,
        v = side * d
      f.box(0xe4d189, u, 0.835, v, 0.037, 1.632, 0.037)
      f.box(0xffc738, u + s * 0.21, 1.514, v, 0.42, 0.258, 0.03)
    }
  }
  // Narrow hedge behind the west stand and the break by the centre gate.
  for (let i = -21; i <= 21; i++) {
    const h = 1.72 + Math.sin(i * 13.7) * 0.139
    orb(
      i % 3 ? 0x38512d : 0x4f652e,
      i * 2.043,
      h * 0.56,
      39.02,
      1.554,
      h * 0.591,
      0.676,
      0,
      0,
      0,
      null,
      false,
    )
  }
  board = paintNow(512, 252, () => {})
  updatePyunik(0, 0)
  const g = f.shift(54.15, 7.494, Math.PI / 2)
  g.box(0x442737, 0, 2.392, 0, 3.554, 1.771, 0.148)
  g.sign(flat(0xffffff, { map: board }), 0, 2.392, 0.088, 3.481, 1.716)
}
const steelBlue = 0x506678
function courtSurface() {
  const map = paint(384, 640, (c, w, h) => {
    c.fillStyle = '#ac5834'
    c.fillRect(0, 0, w, h)
    let state = 3317
    const rnd = () => (state = (state * 16807) % 2147483647) / 2147483647
    for (let j = 0; j < 16271; j++) {
      c.fillStyle = j % 2 ? '#6c281b33' : '#efb17d4f'
      c.fillRect(w * rnd(), h * rnd(), 2.28, 1.638)
    }
    c.translate(w / 2, h / 2)
    c.scale(w / 20.318, h / 38.492)
    c.strokeStyle = '#f1e9d0'
    c.lineWidth = 0.091
    c.strokeRect(-5.485, -11.885, 10.97, 23.77)
    c.strokeRect(-4.115, -11.885, 8.23, 23.77)
    c.strokeRect(-4.115, -6.4, 8.23, 12.8)
    c.fillStyle = '#f1e9d0'
    c.fillRect(-0.04, -6.4, 0.08, 12.8)
  })
  return std(0xffffff, { map })
}
function tennis(f) {
  const clayMat = courtSurface()
  for (let wall of clayWalls) if (wall.top > 2) wire(f, wall)
  for (const { x, z } of clayCourts) {
    decal(clayMat, x, 0.034, z, 20.318, 38.492, 0, -Math.PI / 2)
    for (const s of [-1, 1]) f.box(ink, x + s * 6.391, 0.55, z, 0.094, 1.094, 0.113)
    for (let i = 0; i < 12; i++) {
      const s = (i - 5.5) / 6
      f.box(white, x + s * 6.42, 0.916 + 0.146 * s * s, z, 1.085, 0.051, 0.03, 0.044 * s, false)
    }
    for (let i = -37; i <= 37; i++) f.box(rail, x + i * 0.171, 0.469, z, 0.012, 0.904, 0.018, 0, false)
    for (let i = 0; i < 10; i++) f.box(rail, x, 0.059 + i * 0.089, z, 12.84, 0.016, 0.024, 0, false)
    f.box(white, x, 0.496, z, 0.046, 0.982, 0.043)
  }
}
function lawn(f, w, d, lined) {
  for (let i = 0; i < 14; i++) {
    f.box(
      lined ? (i % 2 ? 0x3e703b : 0x45743f) : i % 2 ? 0x65884a : 0x62844a,
      w * ((i + 0.5) / 14 - 0.5),
      0.004,
      0,
      w / 14,
      0.056,
      d,
      0,
      false,
    )
  }
  if (!lined) return
  for (let s of [-1, 1]) {
    f.box(white, 0, 0.039, s * (d / 2 - 1.78), w - 3.944, 0.012, 0.108, 0, false)
    f.box(white, s * (w / 2 - 1.995), 0.04, 0, 0.115, 0.013, d - 3.63, 0, false)
    for (let k of [-1, 1]) f.box(white, s * (w / 2 - 1.995), 1, k * 2.5, 0.093, 2, 0.093)
    f.box(white, s * (w / 2 - 1.995), 2.057, 0, 0.109, 0.108, 5.092)
  }
  f.box(white, 0, 0.04, 0, 0.121, 0.013, d - 3.641, 0, false)
  for (let j = 0; j < 32; j++) {
    const a = (j * Math.PI) / 16
    f.shift(6.537 * Math.sin(a), -6.537 * Math.cos(a), a).box(
      white,
      0,
      0.04,
      0,
      1.293,
      0.012,
      0.113,
      0,
      false,
    )
  }
}
export function pyunikGrounds(build, stone) {
  const group = (site, name, draw) =>
    build(
      site,
      name,
      () => {
        const f = new Stone(stone, false, 0, (x, z) => ({ x, z })).frame(0, 0)
        draw(f)
      },
      0,
    )
  return [
    group(pyunik, 'Փյունիկ մարզադաշտ', playingField),
    group(clay, 'Թենիսի կորտեր', tennis),
    ...lawns.map(([site, w, d, lines]) => group(site, 'Մարզադաշտ', (f) => lawn(f, w, d, lines))),
  ]
}
