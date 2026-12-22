import { flat, label, orb, cyl, shade, paint, std, solid } from './engine.js'
const cream = 0xf3e7d2,
  ash = 0xaba399,
  timber = 0x654335,
  brass = 0xc39452,
  ink = 0x211f20
const sides = [-1, 1]
function shrub(f, x, z, size = 0.54) {
  f.box(0x756255, x, 0.294, z, size, 0.6, size)
  for (let j = 0; j < 12; j++) {
    const [u, v] = f.point(x + 0.18 * Math.cos(2 * j), z + 0.171 * Math.sin(j * 2))
    orb([0x344820, 0x55672e, 0x758439][j % 3], u, 0.746 + 0.11 * Math.sin(j * 14), v, 0.34, 0.49, 0.32)
  }
}
function table(f, x, z, flowers) {
  f.box(cream, x, 0.756, z, 1.048, 0.069, 0.738)
  f.box(ink, x, 0.377, z, 0.089, 0.76, 0.084)
  f.box(ink, x, 0.045, z, 0.562, 0.046, 0.476)
  const [u, v] = f.point(x, z)
  solid(u, v, 2.18, 0.86, 0, 0.85)
  shade(u, 0, v, 2.4, 1.33, f.yaw)
  for (const s of sides) {
    const a = x + s * 0.852
    f.box(0xd6c2ab, a, 0.456, z, 0.488, 0.092, 0.523)
    for (let j = -2; j <= 2; j++) f.box(timber, a + s * 0.215, 0.736, z + 0.115 * j, 0.036, 0.58, 0.04)
    f.box(0x7e563e, a + s * 0.221, 1.017, z, 0.058, 0.063, 0.549)
    for (const k of sides) f.box(ink, a + 0.174 * k, 0.233, z, 0.046, 0.451, 0.445)
    const [X, Z] = f.point(x + s * 0.328, z - 0.05 * s)
    cyl(0xe9ded0, X, 0.805, Z, 0.138, 0.021)
    cyl(0xf7e7d8, X, 0.856, Z, 0.06, 0.095)
    cyl(0x543025, X, 0.906, Z, 0.048, 0.008)
  }
  if (flowers) {
    cyl(0x5f716d, u, 0.918, v, 0.066, 0.25)
    for (const s of sides) orb(s > 0 ? 0xc66856 : cream, u + s * 0.046, 1.056, v, 0.132, 0.109, 0.138)
  }
}
// A warm recessed room behind each of the two stretches of glazing.
function mural() {
  return std(0xffffff, {
    map: paint(768, 264, (c, w, h) => {
      c.fillStyle = '#2b201f'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#c97c47'
      c.fillRect(54, 45, 575, 126)
      c.fillStyle = '#cc4334'
      c.beginPath()
      c.arc(487, 114, 42, 0, 6.29)
      c.fill()
      ;['#9c483c', '#416867', '#1d3c43'].forEach((ink, k) => {
        c.fillStyle = ink
        c.beginPath()
        c.moveTo(54, 170)
        for (let j = 0; j <= 24; j++)
          c.lineTo(54 + j * 23.93, 83 + k * 25 - 22 * Math.sin(j * 0.62 + k) - 11 * Math.sin(j * 1.722))
        c.lineTo(628, 170)
        c.fill()
      })
      for (let i = 0; i < 52; i++) {
        const h = 7 + 13 * Math.abs(Math.cos(i * 368))
        c.fillStyle = ['#eee0be', '#b78c50', '#54735b'][i % 3]
        c.fillRect(51 + 12 * i, 193 - h, 5, h)
      }
      c.fillStyle = '#d39556'
      c.fillRect(10, 194, w - 20, 6)
      c.fillStyle = '#6f402d'
      c.fillRect(15, 201, w - 30, 60)
      for (let i = 0; i < 3; i++) {
        const x = 141 + i * 217
        c.fillStyle = '#171c22'
        c.fillRect(x, 0, 3, 76)
        c.fillRect(x - 22, 69, 46, 15)
        c.fillStyle = '#ffd6a2'
        c.fillRect(x - 17, 83, 35, 5)
      }
    }),
    emissive: 0x140c05,
  })
}
function roastery() {
  return std(0xffffff, {
    map: paint(960, 340, (c, w, h) => {
      c.fillStyle = '#3b3128'
      c.fillRect(0, 0, w, h)
      const wood = c.createLinearGradient(0, 0, 0, h)
      wood.addColorStop(0, '#46342b')
      wood.addColorStop(0.51, '#ad825a')
      wood.addColorStop(1, '#50322b')
      c.fillStyle = wood
      c.fillRect(22, 0, 916, 262)
      for (let i = 0; i < 46; i++) {
        c.fillStyle = '#463328'
        c.fillRect(i * 22 - 11, 0, 10, 61)
        c.fillStyle = '#aa7952'
        c.fillRect(i * 22 - 11, 0, 2, 61)
      }
      for (let i = 0; i < 3; i++) {
        const x = 146 + i * 238
        c.fillStyle = '#282729'
        c.fillRect(x, 98, 204, 64)
        c.fillStyle = '#d5b991'
        for (let j = 0; j < 5; j++)
          for (let l = 0; l < 3; l++)
            c.fillRect(x + 6 + l * 65, 111 + j * 9, 24 + 17 * Math.sin(j * 234 + l * 16), 2)
        c.fillStyle = '#291f19'
        c.fillRect(x + 152, 52, 3, 67)
        c.fillStyle = '#cc9759'
        c.beginPath()
        c.arc(x + 152, 121, 20, Math.PI, 2 * Math.PI)
        c.fill()
        c.fillStyle = '#ffdda5'
        c.fillRect(x + 137, 120, 29, 5)
      }
      c.fillStyle = '#232525'
      c.fillRect(41, 186, 281, 58)
      c.fillStyle = '#c4b39f'
      c.fillRect(52, 189, 219, 34)
      for (let i = 0; i < 6; i++) {
        c.fillStyle = '#f4e1c7'
        c.fillRect(60 + i * 33, 173, 21, 14)
      }
      c.fillStyle = '#bcaa8e'
      c.fillRect(531, 193, 271, 49)
      for (let j = 0; j < 9; j++) {
        c.fillStyle = j % 3 ? '#854c2b' : '#d29455'
        c.fillRect(555 + 26 * j, 211, 17, 9)
      }
      c.fillStyle = '#303233'
      c.fillRect(0, 244, w, 96)
      c.fillStyle = '#d8b287'
      c.fillRect(0, 245, w, 5)
      for (let i = 0; i < 62; i++) {
        c.fillStyle = '#684933'
        c.fillRect(i * 16, 253, 11, 87)
      }
    }),
    emissive: 0x170e07,
  })
}
function marquee(f, x, w, title) {
  f.box(ink, x, 3.379, 0.604, w, 0.358, 0.482)
  f.sign(label(title, '#302c29', '#fff4dc', 7), x, 3.354, 0.876, 3.273, 0.476)
  const start = x - w / 2
  for (let i = 0; i < 3; i++) {
    const u = start + ((i + 0.5) * w) / 3
    const g = f.shift(u, 0)
    g.quad(
      [
        [-w / 6, 3.166, 0.66],
        [-w / 6, 2.725, 2.966],
        [w / 6, 2.725, 2.966],
        [w / 6, 3.166, 0.66],
      ],
      21,
      0xf2e8d6,
    )
    g.box(cream, 0, 2.658, 2.961, w / 3, 0.153, 0.063)
    g.box(ink, 0, 2.575, 2.964, w / 3, 0.037, 0.057)
    g.box(ink, w / 6, 2.769, 1.795, 0.039, 0.039, 2.331)
    for (const d of [-1, 0, 1]) g.box(0xffda87, d * 0.81, 2.746, 1.723, 0.133, 0.048, 0.133)
  }
}
// Local zero corresponds to the mapped Afrolab counter. The shared
// Collective doors and the Minas terrace are further towards Saryan.
export function collectiveFront(f) {
  const middle = -6.89
  f.panel(-6.42, -0.53, 3.874, 0.412, 23.1, ash, 21)
  for (const [x, w, title] of [
    [-13.49, 8.72, 'MINAS   ·   COCKTAIL ROOM'],
    [-0.73, 7.821, 'AFROLAB   ROASTERY'],
  ]) {
    f.panel(x, -0.3, 3.745, 0.465, w, ink, 21)
    if (x < -5) f.sign(mural(), x, 1.604, 0.504, w - 0.185, 2.84)
    else {
      f.sign(roastery(), x, 1.68, 0.501, w - 0.16, 3.041)
      for (let i = -10; i <= 10; i++) f.box(timber, x + i * 0.356, 2.98, 0.766, 0.051, 0.08, 0.549)
    }
    for (let i = -3; i <= 3; i++) f.box(ink, x + (i * w) / 7, 1.657, 0.56, 0.057, 3.416, 0.093)
    marquee(f, x, w, title)
  }
  for (let i = 0; i < 4; i++) {
    const x = [-17.97, -9.396, -4.355, 4.901][i]
    shrub(f, x, 2.325)
  }
  for (const x of [-16.552, -11.12, -2.882, 1.947]) table(f, x, 1.966, x < 0)
  for (const s of sides) {
    const x = middle + s * 1.721
    f.box(0xbab4aa, x, 1.804, 0.636, 0.91, 4.028, 0.629)
    for (let j = -5; j <= 5; j++) f.box(0x948d81, x + j * 0.078, 1.811, 0.959, 0.014, 3.947, 0.072)
    const leaf = f.shift(middle + s * 1.264, 0.608, -s * 1.193)
    leaf.box(ink, -s * 0.544, 1.706, 0, 1.071, 3.102, 0.081)
    leaf.box(brass, -s * 0.806, 1.606, 0.078, 0.032, 0.977, 0.079)
  }
  f.panel(middle, 0.048, 3.246, 0.469, 2.839, 0x64432c, 21)
  f.box(0xb38764, middle, 1.646, 0.536, 1.874, 1.728, 0.054)
  f.box(0xd1c6b2, middle, 3.569, 0.703, 4.324, 0.63, 0.542)
  f.sign(label('C O L L E C T I V E', '#d1c6b2', '#352619', 6), middle, 3.536, 1.003, 3.14, 0.488)
  f.sign(label('G A L L I A', '#c5a681', '#503424', 5), middle, 1.613, 0.583, 1.624, 0.339)
  for (let i = 0; i < 3; i++)
    f.box(
      i === 2 ? cream : 0x706965,
      middle,
      0.041 + i * 0.061,
      1.08 - i * 0.124,
      3.912,
      0.087,
      1.39 - 0.25 * i,
    )
  // Coffee window and the small black tree on the white street counter.
  f.box(ash, 4.014, 1.761, 0.565, 2.277, 3.916, 0.266)
  f.panel(4.014, 0.882, 2.923, 0.721, 2.012, 0x95694a, 15)
  f.box(cream, 4.014, 0.55, 0.79, 2.145, 0.957, 0.31)
  f.box(ink, 4.014, 1.046, 0.885, 2.247, 0.047, 0.4)
  for (let j = 0; j < 3; j++) f.box(0xffdd91, 4.014, 2.524 + j * 0.102, 0.766, 1.746, 0.076, 0.068)
  f.sign(label('♣', '#fff9ec', '#241e19', 1), 4.014, 0.581, 0.956, 0.521, 0.521)
}
export function movEntry(f) {
  const x = -6.17
  f.box(0x142b56, x, 3.047, 0.225, 2.486, 0.38, 0.249)
  f.sign(label('M o v   /   Մ Ո Վ', '#162c55', '#fff7db', 6), x, 3.047, 0.372, 2.279, 0.349)
  const lamp = flat(0xffd491)
  for (const side of sides) {
    const s = side * 1.279
    for (let j = 0; j < 5; j++) f.box(ink, x + s - side * j * 0.084, 1.508, -0.166, 0.038, 2.976, 0.046)
    for (let j = 0; j < 6; j++) {
      const z = -1.39 - j * 2.26
      f.box(lamp, x + s, 2.426, z, 0.077, 0.157, 0.169)
      f.box(timber, x + s, 1.151, z, 0.089, 0.038, 1.266)
    }
  }
  const inner = f.shift(x + 1.219, -2.205, Math.PI / 2)
  inner.sign(label('M o v', '#652e1d', '#ffd79c', 2.54), 0, 1.872, 0.15, 0.94, 0.377)
  inner.box(timber, 0, 0.995, 0.157, 1.792, 0.081, 0.332)
  for (const side of sides) inner.box(brass, side * 0.638, 0.503, 0.154, 0.035, 0.978, 0.051)
  for (let j = 0; j < 8; j++) f.box(lamp, x, 2.94, -0.851 - j * 1.579, 0.134, 0.091, 0.135)
}
// The green surround continues onto the returns above the corner entrance.
export function angeloCorner(f) {
  const m = std(0xffffff, {
    map: paint(768, 160, (c, w, h) => {
      c.fillStyle = '#233323'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#ffefd8'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.font = 'italic 91px Georgia, serif'
      c.fillText('Café de Angelo', w / 2, h / 2, 713)
    }),
  })
  f.sign(m, 0, 3.657, 0.465, 3.87, 0.756)
  for (const s of sides) {
    const x = s * 1.758
    for (let j = 0; j < 20; j++) {
      const [u, v] = f.point(x + 0.142 * Math.sin(j * 1.76), 0.515 + 0.109 * Math.cos(j))
      orb([0x365426, 0x47632e, 0x213c1f][j % 3], u, 0.63 + j * 0.181, v, 0.676, 0.553, 0.617)
      if (j % 4 === 0) orb(0xe4cf92, u, 0.719 + j * 0.181, v + 0.196, 0.151, 0.148, 0.141)
    }
    const [X, Z] = f.point(s * 1.611, 1.57)
    cyl(ink, X, 0.112, Z, 0.295, 0.208)
    cyl(0x918476, X, 1.016, Z, 0.047, 1.952)
    cyl(brass, X, 1.857, Z, 0.179, 0.458)
    cyl(0x635b52, X, 2.127, Z, 0.329, 0.069)
  }
  f.box(timber, -1.117, 0.666, 1.306, 0.337, 1.286, 0.246)
  f.sign(label('MENU', '#473120', '#ffeed2', 2), -1.117, 1.099, 1.441, 0.329, 0.177)
}
