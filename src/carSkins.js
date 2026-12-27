// What is written and painted on the cars: number plates, boards of the buses, and the
// foils of taxis and police. All of it drawn here, no picture is downloaded.
import * as T from 'three'
import { paint, phone } from './engine.js'
import { boards, plateText } from './carMix.js'

const armenian = '"Noto Sans Armenian", "Noto Sans Armenian Variable", "Inter Variable", sans-serif',
  narrow = '"Barlow Condensed", "Inter Variable", sans-serif'

// The sheet: 1024 x 1024. Twelve rows of plates, four rows of boards, the roof sign.
export function inkSheet() {
  const size = phone ? 512 : 1024
  const map = paint(size, size, (c, w) => {
    c.scale(w / 1024, w / 1024)
    c.fillStyle = '#000'
    c.fillRect(0, 0, 1024, 1024)
    for (let k = 0; k < 48; k++) {
      const x = (k % 4) * 256,
        y = (k >> 2) * 56,
        yellow = k >= 32 && k < 40,
        green = (k >= 24 && k < 32) || k >= 44
      c.fillStyle = yellow ? '#f4bf1f' : '#f1f1ec'
      c.fillRect(x, y, 256, 56)
      c.strokeStyle = '#2a2b2d'
      c.lineWidth = 2.5
      c.strokeRect(x + 3.5, y + 3.5, 249, 49)
      ;['#c4282b', '#23479b', '#dc9a38'].forEach((tone, j) => {
        c.fillStyle = tone
        c.fillRect(x + 11, y + 12 + j * 6, 27, 6)
      })
      c.fillStyle = green ? '#0f7a3c' : '#1b1c1e'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.font = `700 14px ${narrow}`
      c.fillText('AM', x + 24.5, y + 40)
      c.font = `700 49px ${narrow}`
      c.fillText('00 ' + plateText(k).slice(3), x + 147, y + 31, 194)
    }
    // The boards of the buses, white on black: the shader makes them amber.
    boards.forEach((n, k) => {
      const x = (k % 2) * 512,
        y = 672 + (k >> 1) * 52
      c.fillStyle = '#fff'
      c.font = `700 46px "Barlow Condensed", ${armenian}`
      c.textAlign = 'left'
      c.fillText(String(n), x + 20, y + 28)
      c.font = `600 34px ${armenian}`
      c.textAlign = 'center'
      c.fillText(k % 3 === 2 ? 'ԵՐԵՎԱՆ' : 'ԿԵՆՏՐՈՆ', x + 292, y + 28, 360)
    })
    // The roof sign of a taxi, and beside it the plain yellow of its sides.
    c.fillStyle = '#ffc620'
    c.fillRect(0, 888, 330, 72)
    c.fillStyle = '#15161a'
    c.font = '800 56px "Inter Variable", sans-serif'
    c.textAlign = 'center'
    c.fillText('TAXI', 112, 925, 184)
  })
  map.anisotropy = phone ? 2 : 8
  return map
}

// ------------------------------------------------------------- foils

// The firm whose taxis drive here, as in the photos of 2025. One word to change it.
const firm = ['Yandex', 'Go']

// A side of a car is 1024 x 200: the front axle at 209, the rear one at 815, and from
// 0.15 m to 1.15 m above the road. Both sides are drawn, as letters have a direction.
const row = 200
function side(c, k, draw) {
  for (const left of [true, false]) {
    c.save()
    c.beginPath()
    c.rect(0, (k * 2 + (left ? 0 : 1)) * row, 1024, row)
    c.clip()
    c.translate(0, (k * 2 + (left ? 0 : 1)) * row)
    // a: 1 at the front axle, 0 at the rear one. y: metres above the road.
    const X = (a) => (left ? 815 - 606 * a : 209 + 606 * a),
      Y = (y) => (1.15 - y) * row
    const shape = (tone, ...points) => {
      c.fillStyle = tone
      c.beginPath()
      points.forEach(([a, y], i) => (i ? c.lineTo(X(a), Y(y)) : c.moveTo(X(a), Y(y))))
      c.closePath()
      c.fill()
    }
    draw(c, { X, Y, left, shape })
    c.restore()
  }
}
// A few checks in two rows, as wide as a hand.
const checks = (c, x, y, n, s, tone = '#111214', lean = 0) => {
  c.fillStyle = tone
  for (let i = 0; i < n; i++)
    for (let j = 0; j < 2; j++)
      if ((i + j) % 2 === 0) {
        c.beginPath()
        const dx = lean * (1 - j)
        c.moveTo(x + i * s + dx + lean, y + j * s)
        c.lineTo(x + (i + 1) * s + dx + lean, y + j * s)
        c.lineTo(x + (i + 1) * s + dx, y + (j + 1) * s)
        c.lineTo(x + i * s + dx, y + (j + 1) * s)
        c.fill()
      }
}
// The name of the firm: the second word white in a black slanting drop.
function name(c, x, y, size) {
  c.save()
  c.textAlign = 'left'
  c.textBaseline = 'alphabetic'
  c.fillStyle = '#121316'
  c.font = `600 ${size}px "Inter Variable", Arial, sans-serif`
  c.fillText(firm[0], x, y, size * 2.9)
  const w = size * 2.98
  c.translate(x + w + size * 0.55, y - size * 0.36)
  c.rotate(-0.32)
  c.beginPath()
  c.ellipse(0, 0, size * 0.62, size * 0.43, 0, 0, Math.PI * 2)
  c.fill()
  c.rotate(0.32)
  c.fillStyle = '#fff'
  c.textAlign = 'center'
  c.font = `italic 700 ${size * 0.62}px "Inter Variable", Arial, sans-serif`
  c.fillText(firm[1], -size * 0.02, size * 0.22)
  c.restore()
}
function badge(c, x, y, r) {
  c.fillStyle = '#e5252a'
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = '#fff'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = `600 ${r * 1.35}px "Inter Variable", Arial, sans-serif`
  c.fillText(firm[0][0], x, y + r * 0.08)
}
// "Electric" with a plug in a ring.
function electric(c, x, y, size) {
  c.strokeStyle = c.fillStyle = '#121316'
  c.lineWidth = size * 0.1
  c.beginPath()
  c.arc(x + size * 0.6, y, size * 0.56, 0, Math.PI * 2)
  c.stroke()
  c.fillRect(x + size * 0.4, y - size * 0.1, size * 0.4, size * 0.26)
  for (const q of [0.44, 0.66]) c.fillRect(x + size * q, y - size * 0.32, size * 0.1, size * 0.24)
  c.fillRect(x + size * 0.55, y + size * 0.1, size * 0.1, size * 0.26)
  c.textAlign = 'left'
  c.textBaseline = 'middle'
  c.font = `600 ${size * 0.92}px ${armenian}`
  c.fillText('էլեկտրո', x + size * 1.42, y, size * 4.2)
}
const yellow = '#ffc91a',
  black = '#111214'

export function skinSheet() {
  const k = phone ? 0.5 : 1
  const map = paint(1024 * k, 2048 * k, (c) => {
    c.scale(k, k)
    c.clearRect(0, 0, 1024, 2048)
    // 0: the yellow, black and white one with the roof box.
    side(c, 0, (c, { X, Y, left, shape }) => {
      // The front wing, cut off by a slant at the door.
      shape(yellow, [1.5, 0.1], [1.5, 1.2], [0.9, 1.2], [0.8, 0.72], [0.93, 0.1])
      shape(black, [0.885, 1.2], [0.865, 1.2], [0.765, 0.72], [0.895, 0.1], [0.915, 0.1], [0.785, 0.72])
      // Yellow and black towards the tail.
      shape(yellow, [0.07, 1.2], [0.2, 0.62], [0.35, 0.1], [-0.7, 0.1], [-0.7, 1.2])
      shape(black, [0.07, 1.2], [0.2, 0.62], [0.35, 0.1], [0.24, 0.1], [0.12, 0.62], [0.0, 1.2])
      shape(black, [-0.1, 1.2], [-0.02, 0.86], [-0.2, 0.86], [-0.28, 1.2])
      shape(black, [-0.22, 0.8], [-0.36, 0.34], [-0.7, 0.34], [-0.7, 0.8])
      // Two rows of checks along the doors.
      const s = 10.5,
        from = X(left ? 0.775 : 0.165),
        n = Math.round((606 * 0.61) / s)
      for (let i = 0; i < n; i++)
        for (let j = 0; j < 2; j++) {
          c.fillStyle = (i + j) % 2 ? '#f6f6f3' : black
          c.fillRect(from + i * s, Y(0.8) + j * s, s + 0.4, s + 0.4)
        }
      name(c, left ? X(0.75) : X(0.4) - 28, Y(0.5), 40)
    })
    const small = (c, X, Y, left) => {
      checks(c, X(0.845) - 15, Y(0.83), 4, 7.5, black, 2)
      checks(c, X(-0.02) - 15, Y(0.93), 4, 7.5, black, 2)
      name(c, left ? X(0.775) : X(0.5) - 26, Y(0.765), 37)
      electric(c, left ? X(0.765) : X(0.5) - 18, Y(0.605), 23)
    }
    // 1: white with a black hill and a wave from sky blue to violet, as in 2025.
    side(c, 1, (c, { X, Y, left }) => {
      const wave = c.createLinearGradient(X(0.2), Y(1.1), X(0.16), Y(0.35))
      wave.addColorStop(0, '#7ad3f2')
      wave.addColorStop(0.42, '#7f9bef')
      wave.addColorStop(0.75, '#8b5fe6')
      wave.addColorStop(1, '#6f3fd0')
      c.fillStyle = wave
      c.beginPath()
      c.moveTo(X(0.3), Y(1.15))
      c.bezierCurveTo(X(0.2), Y(1.17), X(0.08), Y(1.1), X(0.04), Y(0.95))
      c.bezierCurveTo(X(0.01), Y(0.8), X(0.1), Y(0.72), X(0.14), Y(0.56))
      c.lineTo(X(0.2), Y(0.36))
      c.lineTo(X(0.36), Y(0.76))
      c.closePath()
      c.fill()
      c.fillStyle = black
      c.beginPath()
      c.moveTo(X(0.52), Y(0.2))
      c.lineTo(X(0.335), Y(0.72))
      c.quadraticCurveTo(X(0.315), Y(0.77), X(0.295), Y(0.72))
      c.lineTo(X(0.17), Y(0.2))
      c.fill()
      badge(c, X(0.315), Y(0.86), 18)
      small(c, X, Y, left)
    })
    // 2: the plainer one, only the black hill, and a number of the fleet.
    side(c, 2, (c, { X, Y, left }) => {
      c.fillStyle = black
      c.beginPath()
      c.moveTo(X(0.51), Y(0.18))
      c.lineTo(X(0.28), Y(0.74))
      c.quadraticCurveTo(X(0.255), Y(0.79), X(0.23), Y(0.74))
      c.lineTo(X(0.05), Y(0.18))
      c.fill()
      badge(c, X(0.235), Y(0.89), 18)
      c.fillStyle = black
      c.textAlign = 'center'
      c.font = '600 24px "Inter Variable", Arial, sans-serif'
      c.fillText('086', X(0.41), Y(0.9))
      small(c, X, Y, left)
    })
    // 3: the patrol. White, two blues and a thin red line.
    side(c, 3, (c, { X, Y, left, shape }) => {
      shape('#1546a8', [1.5, 0.66], [0.9, 0.62], [0.12, 0.62], [-0.02, 0.9], [-0.7, 0.96], [-0.7, 0.62], [-0.2, 0.44], [0.9, 0.44], [1.5, 0.5])
      shape('#2f7fdc', [0.02, 0.98], [-0.7, 1.06], [-0.7, 0.99], [-0.0, 0.93])
      shape('#d0212b', [1.5, 0.48], [0.9, 0.42], [-0.2, 0.42], [-0.7, 0.6], [-0.7, 0.575], [-0.2, 0.395], [0.9, 0.395], [1.5, 0.455])
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillStyle = '#1546a8'
      c.font = '800 47px "Inter Variable", Arial, sans-serif'
      c.fillText('POLICE', X(0.6), Y(0.765), 200)
      c.fillStyle = '#fff'
      c.font = `700 23px ${armenian}`
      c.fillText('ՊԱՐԵԿԱՅԻՆ ԾԱՌԱՅՈՒԹՅՈՒՆ', X(0.5), Y(0.53), 400)
    })
    // Seen from above: the bonnet and the boot of the patrol.
    c.fillStyle = '#1546a8'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = '800 118px "Inter Variable", Arial, sans-serif'
    c.fillText('POLICE', 256, 1704, 470)
    c.font = `800 92px ${armenian}`
    c.fillText('ՊԱՐԵԿ', 768, 1704, 440)
  })
  map.anisotropy = phone ? 2 : 8
  map.premultiplyAlpha = true
  return map
}
