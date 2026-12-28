import { frontages } from './cityRecords.js'
import { museumRear } from './aramStreet.js'
import * as T from 'three'
import { PI, tree, mat, label, cyl, flat, paint } from './engine.js'
import { abovyanHeights, plazaPoint, cityPoint } from './republicPlan.js'
import { Stone, masonry } from './stonework.js'
import { lamp } from './squareGround.js'
import { streets } from './streets.js'

const redTuff = 0x9d6656,
  redDark = 0x815144
const ivory = 0xe2ceb1,
  stone = 0xb0917c,
  basalt = 0x6d6560,
  brass = 0xb88453
function balcony(f, x, y, w, d) {
  f.box(0x534939, x, y, d / 2, w, 0.17, d)
  f.box(0x282621, x, y + 1, d, w, 0.092, 0.085)
  for (let i = 0; i <= Math.ceil(w / 0.142); i++)
    f.box(0x3b352c, x + w * (i / Math.ceil(w / 0.142) - 0.5), y + 0.51, d, 0.047, 0.94, 0.052, 0, false)
  for (const k of [-1, 1]) {
    f.box(0x292620, x + (k * w) / 2, y + 1, d / 2, 0.065, 0.085, d)
    f.box(0x423833, x + k * (w / 2 - 0.25), y - 0.26, d / 3, 0.156, 0.39, d * 0.68)
  }
}
function awning(f, x, w, y, col) {
  for (let j = 0; j < 7; j++) {
    const a = ((j + 0.5) * PI) / 14
    f.box(col, x, y + 0.67 * Math.cos(a), 0.12 + 1.11 * Math.sin(a), w, 0.165, 0.295, 0, false)
  }
  f.box(col, x, y - 0.127, 1.23, w, 0.23, 0.079, 0, false)
  f.box(0xe5c898, x, y - 0.239, 1.23, w, 0.046, 0.085, 0, false)
}
function poster(title, text, tone) {
  return flat(0xffffff, {
    map: paint(256, 512, (c, w, h) => {
      c.fillStyle = '#eee7cb'
      c.fillRect(0, 0, w, h)
      c.fillStyle = tone
      c.fillRect(6, 6, 244, 436)
      c.textAlign = 'center'
      c.fillStyle = '#efdaa5'
      c.font = '700 16px "Noto Sans Armenian"'
      c.fillText('ՖԻԼՀԱՐՄՈՆԻԱ', 128, 40)
      c.font = 'italic 700 44px Georgia'
      c.fillText(title, 128, 131, 220)
      for (let j = 1; j <= 22; j++) {
        c.strokeStyle = j % 4 ? '#ddae6c' : 'white'
        c.beginPath()
        c.ellipse(128, 266, 23 + j * 2.4, 97, j * 0.149, 0, 2 * PI)
        c.stroke()
      }
      c.font = '700 21px "Noto Sans Armenian"'
      c.fillText(text, 128, 412, 219)
      c.fillStyle = '#281e1b'
      c.fillText('ԵՐԵՎԱՆ    ·    19:00', 128, 486)
    }),
  })
}
// Seven tall window bays, the dark basalt piers, timber glazing and
// terracotta mouldings in the former school on the museum side.
function concertHall(f, w) {
  const step = w / 7
  f.panel(0, 0, 14.12, 0, w + 0.08, basalt)
  for (const [y, h, d, col] of [
    [0.51, 1.02, 0.38, 0x514d48],
    [1.47, 0.24, 0.27, basalt],
    [5.36, 0.54, 0.37, stone],
    [6.87, 0.21, 0.51, stone],
    [10.96, 0.31, 0.42, basalt],
    [12.85, 0.18, 0.36, stone],
    [13.36, 0.32, 0.69, basalt],
    [13.8, 0.31, 0.84, stone],
  ])
    f.box(col, 0, y, 0.03, w + 0.21, h, d)
  f.panel(0, 5.72, 6.51, 0.18, w, 0xc8a189, 3)
  for (let j = -3; j <= 3; j++) {
    const u = j * step
    for (const [y, H, W] of [
      [1.65, 5, 1.95],
      [7.01, 10.82, 1.96],
      [11.27, 12.5, 1.97],
    ]) {
      if (!j && y < 2) continue
      f.window(u, y, H, W, 0.09, j, false)
      for (let l = -1; l <= 1; l++)
        f.box(brass, u + l * 0.88, (y + H) / 2, 0.18, 0.076, H - y, 0.092, 0, false)
      for (const v of [y + 0.02, H, H - (H - y) * 0.26]) f.box(brass, u, v, 0.18, W, 0.079, 0.098, 0, false)
    }
    f.box(stone, u, 6.86, 0.17, 2.44, 0.25, 0.61)
  }
  for (let j = -3.5; j <= 3.5; j++) {
    const x = j * step
    f.panel(x, 1.1, 13.04, 0.18, 0.85, basalt)
    for (const y of [5.26, 6.75, 10.66, 12.66]) {
      f.box(0x9c6343, x, y, 0.25, 1.22, 0.28, 0.42)
      f.panel(x, y - 0.51, y - 0.026, 0.48, 0.89, 0xb49884, 5)
    }
  }
  for (let i = -22; i <= 22; i++) f.box(0xa76949, i * 0.58, 13.16, 0.24, 0.22, 0.33, 0.44, 0, false)
  f.box(basalt, 0, 14.47, 0, 7.64, 0.84, 0.75)
  f.box(stone, 0, 14.86, 0, 8.24, 0.18, 1.05)
  for (let i = 0; i < 20; i++) {
    const a = ((i + 0.5) * PI) / 20
    f.box(stone, 1.09 * Math.cos(a), 14.77 + Math.sin(a), 0.24, 0.206, 0.27, 0.46, a + PI / 2, false)
  }
  f.panel(0, 0.33, 4.03, 0.21, 2.78, 0x53372a, 7)
  for (const k of [-1, 1]) {
    f.pillar(k * 1.83, 0.97, 0, 5.29, 0.381, 0x4b453e)
    f.box(0xbf9c6b, k * 0.12, 1.47, 0.37, 0.071, 0.52, 0.18)
    f.sign(
      poster(k < 0 ? 'Komitas' : 'Jazz trio', k < 0 ? 'ԿՈՄԻՏԱՍ' : 'ՋԱԶ', k < 0 ? '#422b27' : '#17363a'),
      k * 5.6,
      2.51,
      0.36,
      1.56,
      3.52,
    )
  }
  for (let j = 0; j < 4; j++)
    f.box(0x67625b, 0, 0.074 * (4 - j), 0.49 + j * 0.41, 3.84, 0.148 * (4 - j), 0.72)
  balcony(f, 0, 5.34, 4.91, 1.67)
  f.sign(label('ԱՌՆՈ ԲԱԲԱՋԱՆՅԱՆ', '#27231e', '#f7dc98', 6), 0, 4.49, 1.21, 2.94, 0.49)
}
function storefront(f, w, name, awningColor, signColor) {
  f.panel(0, 0, 4, 0, w, 0x978b7d, 1)
  for (let j = -1; j <= 1; j++) {
    const x = w * 0.287 * j
    f.panel(x, j ? 0.61 : 0.04, 3.01, 0.12, w * 0.232, 0xfffaff, name === 'JAZZVE' ? 12 : 13)
    if (!j) {
      f.box(0x4c3524, x, 1.5, 0.27, 2.04, 3, 0.24)
      for (const k of [-1, 1]) {
        f.panel(k * 0.47, 0.26, 2.76, 0.403, 0.81, 0xb5986c, 6)
        f.box(0xdba26c, k * 0.14, 1.21, 0.46, 0.041, 0.46, 0.069)
      }
    }
    awning(f, x, w * 0.246, 2.94, awningColor)
  }
  f.sign(label(name, signColor, '#fff4d4', 6), 0, 3.05, 1.54, Math.min(w * 0.29, 3.76), 0.56)
  f.box(0x4f4942, 0, 4.11, -2.26, w, 0.17, 5)
}
function historicShops(f, w, sil, diamond) {
  const n = Math.max(1, Math.round(w / 3.24)),
    h = sil ? 8.8 : 11.4
  f.panel(0, 0, 4.33, 0, w + 0.04, sil ? 0x514947 : redTuff, sil ? 1 : 36)
  f.panel(0, 4.33, h, 0, w + 0.04, sil ? 0xf9d9c6 : redTuff, sil ? 0 : 36)
  for (let i = 0; i < 10; i++)
    f.box(sil ? 0x514942 : redDark, 0, 0.21 + i * 0.442, 0.047, w, 0.028, 0.032, 0, false)
  for (let j = 0; j < n; j++) {
    const u = ((j + 0.5) / n - 0.5) * w
    f.panel(u, 0.19, 3.24, 0.14, 2.49, 0xffffff, sil ? 15 + (j % 3) : 12 + (j % 3))
    f.window(u, 5, 7.51, 1.62, 0.11, j)
    f.panel(u, 7.53, 7.99, 0.22, 1.99, 0xeacdac, 4)
    if (!sil) {
      awning(f, u, 2.57, 3.12, diamond ? 0xb97839 : 0x962f26)
      for (let k = -1; k <= 1; k++) f.window(u + k * 0.86, 9.09, 10.44, 0.56, 0.05, j, false)
    }
  }
  for (const y of [4.43, 8.46, h - 0.26]) f.cornice(w, y, 0.53, sil ? 0x896450 : redDark)
  if (w > 8) balcony(f, 0, 4.56, Math.min(6.9, w - 0.61), 1.11)
  if (sil) {
    if (w > 6) f.sign(label('ՍԻԼ ՊԼԱԶԱ', '#5b4039', '#eee3c6', 7), 0, 7.41, 0.36, 6.32, 0.85)
  } else if (diamond) {
    f.sign(label('ԴԱՅՄՈՆԴ    ◈    DIAMOND', '#793a2f', '#fff6de', 12), 0, 12.49, 0.32, w, 1.38)
    f.box(0x332b26, 0, 12.34, -0.014, w, 1.86, 0.22)
    f.shift(0, -2.88).panel(0, 11.72, 14.28, 0.01, w - 4, 0x8596a1, 10)
    for (let j = 0; j < n * 2; j++)
      f.box(0x483e31, ((j + 0.5) / (n * 2) - 0.5) * (w - 4), 13.15, -2.71, 0.073, 2.38, 0.11)
    f.box(0x695441, 0, 14.36, -3, w - 3.76, 0.24, 1.29)
  } else if (w > 7) {
    f.sign(label('ԿԱՐԱՍ    •    KARAS', '#8c3122', '#ffe8c4', 7), 0, 3.69, 1.51, 5.42, 0.77)
  }
}

// Abovyan 1/1: red tuff, two tall floors, in the middle a portal with columns, a stone balcony
// and an attic with vases. Followed "Old building in Abovyan Street, Yerevan" (2022, Commons).
function vase(f, x, y) {
  const [X, Z] = f.point(x, 0.1)
  f.box(redTuff, x, y + 0.42, 0.1, 0.92, 0.84, 0.8)
  f.box(redDark, x, y + 0.9, 0.1, 1.1, 0.14, 0.96)
  cyl(redDark, X, y + 1.16, Z, 0.15, 0.4)
  cyl(redTuff, X, y + 1.52, Z, 0.34, 0.42)
  cyl(redDark, X, y + 1.8, Z, 0.2, 0.2)
}
function redHouse(f, w, h) {
  const n = 12,
    step = w / n,
    at = (j) => w * ((j + 0.5) / n - 0.5),
    mid = 5
  f.panel(0, 0, 4.3, 0, w + 0.04, redTuff, 36)
  f.panel(0, 4.3, h, 0, w + 0.04, redTuff, 36)
  for (let i = 0; i < 9; i++) f.box(redDark, 0, 0.45 + i * 0.44, 0.035, w, 0.045, 0.05, 0, false)
  f.box(0x54443f, 0, 0.3, 0.05, w, 0.6, 0.3)
  for (let j = 0; j < n; j++) {
    const x = at(j)
    if (j !== mid) {
      f.panel(x, 0.3, 3.24, 0.07, step - 0.9, 0xffffff, 12 + ((j * 5) % 9))
      for (const s of [-1, 1]) f.box(redTuff, x + s * (step / 2 - 0.36), 1.9, 0.1, 0.26, 3.4, 0.24)
      if (j % 4 !== 3) {
        f.quad([[x - step / 2 + 0.3, 2.72, 1.25], [x + step / 2 - 0.3, 2.72, 1.25], [x + step / 2 - 0.3, 3.62, 0.12], [x - step / 2 + 0.3, 3.62, 0.12]], 21, 0xa33a35)
        f.panel(x, 2.44, 2.73, 1.25, step - 0.6, 0x932f2c, 21)
      }
      f.panel(x, 5.2, 8.3, 0.06, 1.62, 0x9a6a38, 49)
      for (const s of [-1, 1]) f.box(redTuff, x + s * 0.95, 6.75, 0.1, 0.26, 3.3, 0.22)
      f.box(redDark, x, 5.06, 0.14, 2.3, 0.2, 0.36)
      f.box(redDark, x, 8.5, 0.12, 2.24, 0.24, 0.3)
      f.box(redTuff, x, 8.58, 0.2, 0.34, 0.6, 0.3)
    }
  }
  for (const [y, t, d] of [[4.42, 0.34, 0.5], [9.35, 0.18, 0.3], [10.72, 0.22, 0.5], [11.02, 0.36, 0.86], [h - 0.06, 0.18, 1.1]])
    f.box(redDark, 0, y, d * 0.3, w + 0.1, t, d)
  const m = f.shift(at(mid), 0)
  for (const s of [-1, 1]) {
    m.panel(s * 2.1, 0.3, 10.5, 0.24, 0.9, redTuff, 36)
    for (let i = 0; i < 11; i++) m.box(i % 2 ? redTuff : redDark, s * 2.1, 0.75 + i * 0.93, 0.2, i % 2 ? 0.86 : 1.02, 0.84, 0.3)
    for (const k of [0, 0.44]) m.pillar(s * (1.02 + k * 0.9), 0.52, 5.3, 9.1, 0.15, redTuff)
    vase(m, s * 2.7, h + 2)
  }
  m.panel(0, 0.1, 2.9, 0.07, 2.7, 0x2f2826, 21)
  for (let i = 0; i < 8; i++) {
    const [a, b] = [i, i + 1].map((k) => (k * PI) / 8)
    m.quad([[1.35 * Math.cos(a), 2.9 + 0.95 * Math.sin(a), 0.07], [1.35 * Math.cos(b), 2.9 + 0.95 * Math.sin(b), 0.07], [0, 2.9, 0.07], [0, 2.9, 0.07]], 21, 0x3c332f)
  }
  m.panel(0, 5.2, 8.5, 0.06, 1.7, 0x9a6a38, 49)
  m.box(redTuff, 0, 4.72, 0.75, 4.7, 0.4, 1.5)
  m.panel(0, 4.92, 5.72, 1.46, 4.7, redTuff, 45)
  m.box(redDark, 0, 5.8, 1.4, 4.9, 0.16, 0.28)
  m.box(redTuff, 0, h + 1, -0.1, 5.6, 2, 0.7)
  m.panel(0, h + 0.85, h + 1.6, 0.27, 4.4, redTuff, 45)
  m.box(redDark, 0, h + 1.95, 0, 6, 0.2, 1)
  for (const j of [2, 8, 10]) vase(f, at(j) + step / 2, h)
  balcony(f, at(8) + step / 2, 4.62, 6.4, 1.05)
  f.sign(label('ԿԱՐԱՍ    •    KARAS', '#8c3122', '#ffe8c4', 7), at(1), 3.86, 0.3, 5, 0.6)
}

// Pavement café before the long wing of Government House No. 2. The wing itself
// is drawn with the ministry, see sightcentreMinistry.js.
function restaurant(f, w) {
  const step = w / 9
  for (let j = -4; j <= 4; j++) {
    if (j === 0) continue
    const x = j * step
    const [X, Z] = f.point(x, 1.32)
    cyl(0x635142, X, 0.964, Z, 0.09, 0.83)
    cyl(0x524a3b, X, 1.4, Z, 0.523, 0.067)
    cyl(mat.bulb, X, 1.52, Z, 0.068, 0.19)
    for (const k of [-1, 1]) {
      f.box(0x524338, x + k * 0.81, 1.07, 1.32, 0.53, 0.11, 0.54)
      f.box(0x644b37, x + k * 1.07, 1.29, 1.32, 0.07, 0.51, 0.54)
      for (const t of [-1, 1])
        f.box(0x282929, x + k * 0.81, 0.82, 1.32 + t * 0.22, 0.43, 0.43, 0.056, 0, false)
    }
  }
  f.box(0x767370, 0, 0.3, 1.04, w, 0.6, 2.22)
  for (let j = 0; j < 3; j++) f.box(0x837f78, 0, 0.075 * (3 - j), 2.32 + j * 0.39, w, 0.15 * (3 - j), 0.436)
}

function finishBlock(b, block) {
  const { h, id } = block
  const pts = block.pts.map(plazaPoint)
  const outline = pts.map((v) => new T.Vector2(...v))
  const reverse = T.ShapeUtils.area(outline) > 0
  const cap = b.frame(0, 0)
  for (const indices of T.ShapeUtils.triangulateShape(outline, [])) {
    const tile = indices.map((v) => [pts[v][0], h - 0.05, pts[v][1]])
    cap.quad([...tile, tile[2]], 1, 0x655853)
  }
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i],
      end = pts[(i + 1) % pts.length]
    const f = reverse ? b.edge(end, a) : b.edge(a, end)
    const w = f.width
    const street = Math.abs(Math.sin(f.dir)) > 0.9
    if (id === 1556397988 && i === 5) museumRear(f, h, true)
    else if (id === 1556397988 && street && f.x < -48 && w > 20) concertHall(f, w)
    else if (id === 1299235228 && f.x < -50 && w > 15) storefront(f, w, 'JAZZVE', 0x674234, '#593829')
    else if (id === 1299235229 && f.x < -48 && w > 8) storefront(f, w, 'pinkberry', 0x929940, '#577243')
    else if (id === 1523400940 && f.x > -81 && w > 43) restaurant(f, w)
    else if (id === 532580281 && street && f.x > -72 && w > 40) {
      redHouse(f, w, h)
    } else if (id === 532580281 && f.z > -148 && w > 25) historicShops(f, w, false, true)
    else if (id === 226353686 && (f.x > -74 || f.z < -209)) historicShops(f, w, true, false)
    else {
      const tint = id === 1556397988 ? basalt : 0xf3dfcc
      f.panel(0, 0, h, 0, w + 0.043, tint)
      if (w < 4) continue
      const cols = Math.floor(w / 3.52),
        rows = Math.round(h / 4.46)
      for (let j = 0; j < cols; j++)
        for (let k = 0; k < rows; k++) {
          const x = w * ((j + 0.5) / cols - 0.5),
            y = (h * k) / rows
          f.window(x, y + 1, y + h / rows - 0.83, 1.63, 0.079, j + k)
        }
      f.cornice(w, h - 0.49, 0.58, id === 1556397988 ? stone : ivory)
    }
  }
}

export function abovyan() {
  const material = masonry()
  for (const block of frontages(streets, abovyanHeights)) {
    const b = new Stone(material, block.id === 226353686)
    finishBlock(b, block)
    b.finish('Abovyan Street · ' + block.id)
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const z = -151 - i * 13.7,
        x = -59.55 + (z + 142.14) * 0.0362 + side * 5.03
      if (i % 2 === 0) lamp(x, i === 2 ? z + 4.5 : z)
      const p = cityPoint(x, z - (i === 2 ? 10 : 4.5))
      const plane = tree(p.x, 0, p.z, 8.5 + Math.cos(i) * 1.28, i % 2, i * 1.21)
      // Leave headroom over the walk to Aram without widening the trees into the shops.
      if (i === 2 || i === 3) plane.scale.y *= 1.46
    }
  }
}
