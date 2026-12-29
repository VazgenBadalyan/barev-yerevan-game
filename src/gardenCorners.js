import * as T from 'three'
import { gardenPlanting, yardPlanting } from './tamanyanHomes.js'
import { gameOfThree } from './yardShot.js'
import { hill } from './sites.js'
import { mesh, box, cyl, solid, orb, PI, paint, decal, std, label, shade, mat, beginProp, endProp } from './engine.js'

const sides = [-1, 1]
function gallery(b) {
  // Isahakyan corner, immediately beyond the last café. Leave the
  // residential balconies above the arched doorway in the street mesh.
  const f = b.frame(29.71, 82.15, PI / 2)
  const granite = 0x635c58,
    iron = 0x252932
  const stone = b.kind
  b.kind = 1
  f.arch(0, 2.46, 1.4, 0, 4, 6.98, 0.29, 'glass', 0.445)
  b.kind = stone
  for (let i = 0; i < 4; i++)
    f.box(granite, 0, 0.065 + i * 0.127, 1.07 - i * 0.11, 4.43 - i * 0.257, 0.13, 1.45 - i * 0.224)
  f.panel(0, 0.5, 2.46, 0.176, 2.8, 0x425466, 10)
  for (const s of sides) {
    f.box(iron, s * 0.381, 1.53, 0.236, 0.755, 2.01, 0.072)
    f.panel(s * 0.381, 0.61, 2.368, 0.282, 0.671, 0x8b969e, 7)
    f.box(0xc1bdb1, s * 0.062, 1.435, 0.338, 0.03, 0.552, 0.074)
    f.box(iron, s * 2.33, 2.21, 0.49, 1.027, 0.675, 0.082)
    for (let i = -2; i <= 2; i++)
      f.box(0xcca878, s * 2.33, 2.21 + i * 0.11, 0.54, 0.788 - 0.089 * Math.abs(i), 0.022, 0.029)
    f.panel(s * 1.089, 0.51, 2.46, 0.216, 0.622, 0x273335, 21)
    for (let i = -2; i <= 2; i++) {
      f.box(0x8b9385, s * 1.089 + i * 0.092, 1.77, 0.25, 0.013, 1.325, 0.012)
      f.box(0x8b9385, s * 1.089, 1.77 + i * 0.213, 0.25, 0.59, 0.013, 0.012)
    }
  }
  f.box(iron, 0, 2.448, 0.238, 2.81, 0.082, 0.094)
  const poster = paint(384, 296, (c, w, h) => {
    c.fillStyle = '#eeeade'
    c.fillRect(0, 0, w, h)
    for (let i = -1; i <= 1; i++) {
      c.fillStyle = i ? '#25211f' : '#b28a41'
      c.beginPath()
      c.arc(192 + i * 66, 79, 30, PI, 2 * PI)
      c.lineTo(222 + i * 66, 115)
      c.lineTo(162 + i * 66, 115)
      c.fill()
    }
    c.fillStyle = '#201e1e'
    c.textAlign = 'center'
    c.font = 'bold 29px "Noto Sans Armenian Variable"'
    c.fillText('ՌՈՒՍ ԱՐՎԵՍՏԻ', 192, 163)
    c.fillText('ԹԱՆԳԱՐԱՆ', 192, 202)
    c.font = 'bold 19px "Inter Variable"'
    c.fillText('MUSEUM OF RUSSIAN ART', 192, 254)
  })
  f.sign(std(0xffffff, { map: poster }), 0, 2.975, 0.255, 1.31, 1.01)
  f.box(0x463e35, -2.27, 0.954, 1.28, 0.82, 1.844, 0.109)
  f.sign(label('RAM', '#212b2c', '#edca84', 2.6), -2.27, 1.661, 1.35, 0.76, 0.295)
  f.panel(-2.27, 0.24, 1.47, 1.349, 0.73, 0xcf845e, 15)
  solid(28.43, 79.88, 0.47, 0.81)
}
function lanternRoof(b, x, h, z, tone) {
  const f = b.frame(x, z, 0)
  f.box(0xe6c3a6, 0, h + 0.09, 0, 16.24, 0.26, 16.33)
  for (let i = 0; i < 9; i++) {
    f.box(tone, 0, h + 0.29 + i * 0.122, 0, 16.4 - i * 0.84, 0.144, 16.28 - i * 0.724)
  }
  for (const k of sides) {
    f.box(0xe7d8bf, 0, h + 1.636, k * 4.61, 8.94, 1.16, 0.18)
    for (let i = -4; i < 5; i++) f.box(0x2f373c, i * 0.96, h + 1.65, k * 4.73, 0.774, 0.768, 0.095)
    f.box(0xe1c7a5, 4.41 * k, h + 1.73, 0, 0.166, 1.07, 9.27)
  }
  f.box(0x524137, 0, h + 2.251, 0, 9.56, 0.187, 9.8)
  f.box(0xac7956, 0, h + 2.895, 0, 7.81, 1.2, 6.39)
  f.box(tone, 0, h + 3.492, 0, 8.16, 0.17, 6.82)
  for (let i = 0; i < 4; i++) {
    const u = i * 1.35 - 2.57
    f.box(0x4a4340, u, h + 3.86, 0, 0.047, 1.82 + i * 0.364, 0.048)
    f.box(0x555154, u, h + 4.47 + i * 0.191, 0, 0.75, 0.042, 0.057)
  }
}
export function cornerBall() {
  const ball = mesh(new T.SphereGeometry(0.123, 16, 12), std(0xca6325))
  const seam = new T.TorusGeometry(0.123, 0.003, 4, 24),
    dark = std(0x34241a)
  for (const a of [0, PI / 2]) mesh(seam, dark, 0, 0, 0, false, ball).rotation.y = a
  mesh(seam, dark, 0, 0, 0, false, ball).rotation.x = PI / 2
  ball.visible = false
  return (t) => {
    const shot = gameOfThree.ball(t)
    ball.visible = !!shot
    if (!shot) return
    const at = gameOfThree.court.world(shot[0], shot[2])
    const p = hill.local(at.x, at.z)
    ball.visible = Math.abs(p.x - 86) < 16
    if (ball.visible) {
      ball.position.set(p.x, shot[1], p.z)
      ball.rotation.z = -10 * t
    }
  }
}
function court() {
  // The asphalt within the trees, east of No. 2. Keep both service lanes open.
  const map = paint(1024, 576, (c, w, h) => {
    c.scale(w / 24, h / 13.5)
    c.fillStyle = '#728480'
    c.fillRect(0, 0, 24, 13.5)
    c.lineWidth = 0.079
    c.strokeStyle = '#efe2ba'
    c.strokeRect(0.6, 0.6, 22.8, 12.3)
    c.strokeRect(12, 0.6, 0.006, 12.3)
    const arc = (x, r, start = 0, end = PI * 2) => {
      c.beginPath()
      c.arc(x, 6.75, r, start, end)
      c.stroke()
    }
    arc(12, 1.565)
    for (let i = 0; i < 2; i++) {
      c.save()
      if (i) {
        c.translate(24, 0)
        c.scale(-1, 1)
      }
      c.fillStyle = '#b37057'
      c.fillRect(0.6, 4.62, 4.64, 4.26)
      c.strokeRect(0.6, 4.62, 4.64, 4.26)
      arc(5.24, 1.54)
      c.fillStyle = '#ffedcf'
      c.beginPath()
      c.arc(5.24, 6.75, 0.173, 0, PI * 2)
      c.fill()
      arc(1.19, 5.91, -1.67, 1.67)
      arc(1.65, 1.15, -PI / 2, PI / 2)
      c.restore()
    }
  })
  decal(std(0xffffff, { map, roughness: 1 }), 86, 0.039, 116.52, 24, 13.5, 0, -PI / 2)
  for (const s of sides) {
    const rim = 86 + s * 10.093,
      post = 86 + s * 12.15
    cyl(0x254745, post, 1.611, 116.52, 0.104, 3.22)
    solid(post, 116.52, 0.37, 0.36, 0, 3.22)
    box(0x2b4a49, 86 + s * 11.32, 3.211, 116.52, 1.911, 0.133, 0.131)
    box(0xe2dfcf, rim + s * 0.402, 3.526, 116.52, 0.086, 1.22, 1.889)
    for (let i of sides) {
      box(0x962c26, rim + s * 0.346, 3.318, 116.52 + 0.321 * i, 0.034, 0.498, 0.035)
      box(0x962c26, rim + s * 0.346, 3.318 + 0.25 * i, 116.52, 0.034, 0.035, 0.696)
    }
    for (let i = 0; i < 16; i++) {
      const a = (i * PI) / 8,
        x = rim + 0.235 * Math.cos(a),
        z = 116.52 + 0.235 * Math.sin(a)
      box(0xb8391c, x, 3.038, z, 0.039, 0.035, 0.104, null, 0, -a)
      if (i % 2 === 0) box(0xeee9da, x, 2.865, z, 0.013, 0.333, 0.013)
    }
    for (let i = -4; i <= 4; i++) {
      const x = 86 + 3 * i
      cyl(0x23423a, x, 1.38, 116.52 + s * 7.096, 0.037, 2.76)
    }
    solid(86, 116.52 + s * 7.096, 24, 0.075, 0, 2.78)
    for (let i = 0; i < 10; i++) box(0x56615b, 86, 0.21 + i * 0.275, 116.52 + s * 7.096, 24, 0.017, 0.018)
  }
}
function bench(x, z) {
  beginProp()
  for (let i = -2; i <= 2; i++) box(0x875431, x, 0.489, z + i * 0.119, 2.42, 0.096, 0.106)
  for (let i of sides) {
    box(0x2e3b33, x + i * 0.93, 0.282, z, 0.111, 0.517, 0.53)
    box(0x2e3b33, x + i * 0.935, 0.817, z + 0.256, 0.094, 0.683, 0.086)
    box(0x99613b, x, 0.927 + 0.109 * i, z + 0.236, 2.426, 0.178, 0.098)
  }
  shade(x, 0, z, 3.37, 1.265)
  endProp(x, z, 2.4, 0.588, 0, 1.11, 'bench')
}
export function laundry(x, z) {
  for (const k of sides) {
    cyl(0x403a38, x + 3.8 * k, 1.58, z, 0.048, 3.16)
    solid(x + 3.8 * k, z, 0.136, 0.131, 0, 3.16)
  }
  for (let i = -4; i <= 4; i++) {
    const y = 2.798 + 0.01685 * i * i
    box(0x332c25, x + i * 0.844, y, z, 0.86, 0.019, 0.019, null, 0, 0, i * 0.04)
    if (i === 1 || i === -4) continue
    const h = (i + 4) % 3 === 0 ? 1.26 : 0.775
    box(
      [0xc58b6d, 0x384254, 0xdfcfae, 0xc5cfcc][(i + 4) % 4],
      x + i * 0.844,
      y - h / 2,
      z,
      0.752,
      h,
      0.043,
      null,
      0.103,
      0,
      i * 0.04,
    )
    for (const k of sides) box(0xfcdea7, x + i * 0.844 + k * 0.283, y, z, 0.039, 0.122, 0.109)
  }
}
export function gardenCorners(b) {
  gallery(b)
  lanternRoof(b, -36.66, 26.8, 175.414, 0x857268)
  lanternRoof(b, 36.57, 30, 175.79, 0x826961)
  court()
  for (const [x, z] of gardenPlanting) {
    solid(x, z, 0.57, 0.57, 0, 4)
    shade(x, 0, z, 4, 4)
  }
  for (const [x, z] of yardPlanting) {
    for (let i = -3; i <= 3; i++)
      orb(
        i % 2 ? 0x546738 : 0x486536,
        x + 1.37 * Math.cos(i * 0.951),
        0.46,
        z + 1.219 * Math.sin(i * 0.951),
        1.334,
        1.034,
        1.417,
      )
  }
  bench(59, 142)
  bench(81, 126)
  bench(-58, 142)
  laundry(-60, 155)
  laundry(59, 159)
  for (let i = 0; i < 6; i++) {
    box(mat.brick, 51 + i * 1.03, 0.011, 149.3, 1, 0.042, 1.48)
    box(mat.brick, -53 - i * 1.03, 0.011, 145.5, 1, 0.042, 1.48)
  }
}
