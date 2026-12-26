import { label, flat, paintNow } from './engine.js'
import {
  musicSchool,
  youngTheatre,
  musicId,
  theatreId,
  musicSteps,
  musicBay,
  arcPoint,
} from './moskovyanPlan.js'
const cream = 0xe0c3a4,
  limestone = 0xdad0bb,
  ochre = 0xd09462,
  basalt = 0x614f44,
  oak = 0x493228,
  bronze = 0x493e32
const sides = [-1, 1]
function rear(f, w, h) {
  const n = Math.floor(w / 3.7)
  for (let i = 0; i < n; i++)
    for (let j = 0; j < 4; j++) {
      const x = ((i + 0.5) / n - 0.5) * w,
        y = 0.93 + (j * (h - 1)) / 4
      f.window(x, y, y + 2.03, 1.56, 0.059, i + 5 * j, false)
    }
}
function plaque(f, x, y, z, w, h, text) {
  f.box(0x91764f, x, y, z, w + 0.09, h + 0.09, 0.12)
  f.sign(label(text, '#332c28', '#ffe7b3', w / h), x, y, z + 0.076, w, h)
}
function arc(f, x, y, r, t, d, c) {
  for (let i = 0; i < 16; i++) {
    const pt = (j, u) => [x + Math.cos((j * Math.PI) / 16) * u, y + Math.sin((j * Math.PI) / 16) * u, d]
    f.quad([pt(i, r), pt(i, r + t), pt(i + 1, r + t), pt(i + 1, r)], 1, c)
  }
}
function music(f, outline, level, arch) {
  const h = 15.16
  outline(
    h,
    ochre,
    (e, w) => {
      if (e.z < -4.24) rear(e, w, h)
    },
    musicId,
    (e) => e.z > -3,
  )
  const radial = (a) => {
    const v = arcPoint(a)
    return f.shift(v.x, v.z, -a)
  }
  const pt = (a, y, d = 0) => {
    const v = arcPoint(a, d)
    return [v.x, y, v.z]
  }
  for (let i = 0; i < 24; i++) {
    const a = musicBay(i / 4),
      b = musicBay((i + 1) / 4)
    for (const [lo, hi, d, c] of [
      [-1, 1.21, 0, basalt],
      [1.21, h, 0, ochre],
      [10.96, 11.18, 0.07, cream],
      [14.62, 14.93, 0.083, cream],
      [14.94, 15.19, 0.11, basalt],
    ]) {
      f.quad([pt(a, lo, d), pt(b, lo, d), pt(b, hi, d), pt(a, hi, d)], 1, c)
    }
    f.quad([pt(a, h), pt(b, h), [0, h, -8], [0, h, -8]], 21, basalt)
  }
  for (let i = 0; i < 6; i++) {
    const g = radial(musicBay(i + 0.5))
    arc(g, 0, 8.17, 1.81, 0.16, 0.102, basalt)
    arc(g, 0, 8.17, 1.97, 0.2, 0.148, cream)
    arch(g, 0, 6.41, 8.18, 0.976, 0.125, cream, 0x96aebb)
    for (const off of [-0.51, 0.51]) g.box(cream, off, 7.23, 0.189, 0.049, 1.68, 0.09)
    for (const s of sides) arch(g, s * 1.003, 11.65, 13.46, 0.505, 0.106, 0xb7835b, 0x536772)
    if (i !== 2) {
      g.window(0, 3.08, 4.86, 1.62, 0.12, i, true)
      if (i !== 1) {
        g.panel(0, 0.44, 1.69, 0.14, 1.32, 0x282021, 21)
        for (let n = -3; n <= 3; n++) g.box(bronze, n * 0.174, 1.061, 0.185, 0.048, 1.29, 0.078)
      }
    }
    if (i === 4) {
      g.box(0x645036, -0.93, 5.136, 0.58, 0.059, 2.58, 0.06)
      for (let j = 0; j < 3; j++)
        g.box([0xba2635, 0x2455a1, 0xf29330][j], -0.24, 6.12 - j * 0.307, 0.58, 1.41, 0.31, 0.054)
    }
  }
  for (let i = 1; i < 6; i++) {
    const g = radial(musicBay(i))
    g.box(ochre, 0, 1.38, 0.127, 1.39, 2.063, 0.63)
    for (let s of sides) g.pillar(s * 0.299, 0.224, 2.26, 8.16, 0.242, 0xc68b60)
  }
  const g = radial(musicBay(2.5))
  for (const step of musicSteps)
    g.box(
      0x756a61,
      0,
      (step.top - 0.63) / 2,
      step.end / 2 - 0.46,
      step.half * 2,
      step.top + 0.63,
      step.end + 0.92,
    )
  g.panel(0, 1.13, 4.29, 0.093, 2.24, oak, 21)
  for (const s of sides) {
    g.box(cream, s * 1.213, 2.74, 0.135, 0.194, 3.26, 0.32)
    g.panel(s * 0.529, 2.14, 4.11, 0.124, 0.96, 0xaca898, 6)
    g.box(0xcfaf66, s * 0.122, 2.38, 0.18, 0.041, 0.56, 0.086)
  }
  g.box(cream, 0, 4.42, 0.191, 2.91, 0.2, 0.52)
  plaque(g, 0, 5.058, 0.15, 3.51, 0.496, 'ՍԱՅԱԹ-ՆՈՎԱ')
}

function poster(i) {
  const map = paintNow(256, 384, (c, w, h) => {
    c.fillStyle = ['#491727', '#23325b', '#095450'][i]
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#f4cb79'
    c.beginPath()
    c.arc(124, 153, 82, 0, 2 * Math.PI)
    c.fill()
    c.fillStyle = '#211625'
    for (let j = 0; j < 5; j++) {
      c.beginPath()
      c.moveTo(0, 251 + j * 7)
      c.lineTo(52 * j, 147 + 32 * Math.sin(i * 7 + j * 2))
      c.lineTo(256, 255 + j * 7)
      c.fill()
    }
    c.fillStyle = '#fff2c9'
    c.textAlign = 'center'
    c.font = 'bold 16px "Noto Sans Armenian", sans-serif'
    c.fillText('Թ Ա Տ Ր Ո Ն', 128, 32)
    c.font = 'bold 31px "Noto Sans Armenian", sans-serif'
    c.fillText(['ԱՐԵՎ', 'ԼՈՒՍԻՆ', 'ԳԱՐՈՒՆ'][i], 128, 326)
    c.strokeStyle = '#e3b061'
    c.lineWidth = 3
    c.strokeRect(8, 8, 240, 368)
  })
  return flat(0xffffff, { map })
}
// North return at the mouth of the lane opposite Moskovyan 11. The
// low arched grilles turn the corner below the tall paired windows.
function theatreReturn(e, w, h) {
  e.panel(0, -0.34, 0.579, 0.048, w, basalt, 22)
  e.box(cream, 0, 0.598, 0.092, w, 0.153, 0.18)
  e.box(cream, 0, 4.558, 0.132, w, 0.242, 0.278)
  e.cornice(w, h - 0.19, 0.529, cream)
  for (let j = -1; j <= 1; j++) {
    const x = j * 4.77
    e.panel(x, 0.713, 3.349, 0.114, 2.556, 0x574e44, 21)
    arc(e, x, 3.35, 1.276, 0.181, 0.245, limestone)
    for (let k = 0; k < 16; k++) {
      const point = (i) => [
        x + 1.276 * Math.cos((i * Math.PI) / 16),
        3.35 + 1.276 * Math.sin((i * Math.PI) / 16),
        0.128,
      ]
      e.quad([[x, 3.343, 0.128], point(k), point(k + 1), [x, 3.343, 0.128]], 21, 0x514744)
    }
    for (let i = -5; i <= 5; i++) {
      const y = 3.35 + Math.sqrt(1.276 ** 2 - (i * 0.224) ** 2)
      e.box(bronze, x + i * 0.224, (y + 0.717) * 0.5, 0.187, 0.036, y - 0.717, 0.049)
    }
    e.box(bronze, x, 3.241, 0.207, 2.548, 0.056, 0.051)
    e.window(x, 5.372, 12.363, 2.249, 0.098, j + 3, false)
    e.box(cream, x, 12.517, 0.146, 2.528, 0.264, 0.294)
    e.box(basalt, x, 12.349, 0.182, 2.501, 0.087, 0.225)
    e.box(cream, x, 5.282, 0.166, 2.568, 0.168, 0.379)
    for (const s of sides) e.box(cream, x + s * 1.439, 8.893, 0.169, 0.324, 7.381, 0.321)
  }
}
function theatre(f, outline) {
  const h = 15.78
  outline(h, limestone, (e, w) => {
    if (Math.abs(w - 17.313) < 0.02) return theatreReturn(e, w, h)
    if (e.z < -3 || Math.abs(e.dir) > 0.1) rear(e, w, h)
  })
  const wing = f.shift(40.22, -2.164, -0.00182)
  wing.cornice(36.98, 15.63, 0.66, cream)
  for (let j = -4; j <= 4; j++) {
    const x = j * 3.87
    wing.panel(x, 6.47, 14.95, 0.09, 2.52, 0xb3a68f, 1)
    wing.box(cream, x, 13.41, 0.166, 2.54, 0.334, 0.46)
    wing.box(basalt, x, 13.2, 0.142, 2.48, 0.072, 0.338)
    wing.window(x, 0.69, 3.81, 2.12, 0.11, j, false)
    for (let k = -4; k <= 4; k++) wing.box(bronze, x + k * 0.213, 2.242, 0.24, 0.045, 3.12, 0.06)
  }
  wing.box(cream, 0, 5.53, 0.161, 36.96, 1.62, 0.46)
  wing.sign(label('ՊԱՏԱՆԻ ՀԱՆԴԻՍԱՏԵՍԻ ԹԱՏՐՈՆ', '#bdab90', '#48382d', 18), 0, 5.53, 0.41, 25.6, 1.32)
  for (let j = 0; j < 3; j++) {
    const x = (j - 1) * 3.87 - 4.21
    wing.box(bronze, x, 2.39, 0.355, 2.43, 3.56, 0.154)
    wing.sign(poster(j), x, 2.39, 0.448, 2.26, 3.39)
  }
  for (const s of sides) {
    const x = 6.26 * s
    f.box(limestone, x, 7.91, 0.392, 3.17, 16.77, 0.87)
    f.panel(x, 0.03, 16.29, 0.84, 3.2, limestone, 1)
    f.window(x, 4.274, 12.66, 0.858, 0.871, 1, false)
    for (let i = 1; i <= 4; i++) f.box(cream, x, 4.27 + 1.69 * i, 0.954, 0.868, 0.067, 0.116)
    for (let j = -1; j <= 1; j++) f.panel(x + j * 0.677, 13.73, 15.81, 0.888, 0.247, basalt, 21)
    for (let j = 0; j < 3; j++) {
      const u = s * (10.38 + 4.33 * j)
      f.window(u, 0.68, 3.72, 2.19, 0.073, j)
      for (let k = 0; k < 2; k++) f.window(u, 5.18 + k * 4.13, 8.32 + k * 4.13, 2.09, 0.081, k + j)
      f.box(cream, u + 1.83 * s, 8.81, 0.14, 0.55, 9.63, 0.42)
    }
  }
  f.cornice(43.42, 15.62, 0.638, limestone)
  for (let i = -1; i <= 1; i++) {
    const x = i * 3.09
    f.panel(x, -0.26, 3.94, 0.102, 1.997, 0x3c342f, 21)
    for (let j = 0; j < 2; j++) f.window(x, 5.31 + j * 3.98, 8.43 + j * 3.98, 2.09, 0.12, i + 3 * j)
    for (let s of sides) {
      f.panel(x + s * 0.433, 0.12, 2.432, 0.145, 0.762, 0xacc2c4, 8)
      f.box(0xe4e0d7, x + s * 0.88, 1.937, 0.178, 0.102, 3.86, 0.146)
    }
    f.box(cream, x, 1.232, 0.181, 0.094, 2.46, 0.174)
    f.box(cream, x, 2.49, 0.171, 1.88, 0.097, 0.186)
    f.panel(x, 2.58, 3.708, 0.142, 1.73, 0xc8cfc9, 9)
  }
  f.box(basalt, 0, 4.366, 1.07, 10.19, 0.32, 2.57)
  f.box(limestone, 0, 4.568, 1.144, 10.19, 0.181, 2.51)
  for (let i = -19; i <= 19; i++) f.box(cream, i * 0.25, 5.112, 2.25, 0.109, 0.932, 0.167)
  f.box(cream, 0, 5.596, 2.248, 10.04, 0.17, 0.231)
  f.box(cream, 0, 14.21, 0.197, 9.21, 1.66, 0.323)
  for (let i = -6; i <= 6; i++) {
    const x = i * 0.639
    for (const s of sides)
      f.box(0xb59d81, x, 14.23 + s * 0.26, 0.38, 0.492, 0.101, 0.143, s * (i % 2 ? 0.51 : -0.51))
  }
  for (const s of sides) plaque(f, s * 1.56, 2.44, 0.183, 0.684, 0.676, 'Թ')
}
export const moskovyanModels = [
  [musicId, musicSchool, music],
  [theatreId, youngTheatre, theatre],
]
