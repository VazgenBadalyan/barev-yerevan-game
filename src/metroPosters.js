// Quiet posters of the metro, drawn by code: places of Yerevan, the theatre, a museum, the
// fruit market, a kind word about the handrail. No real companies. And the sign of the
// metro itself, the blue U that is also an Մ.
const { PI } = Math
const face = '"Noto Sans Armenian","Inter",sans-serif'

// The sign of today: a lying oval that ends as a flag, in it a slanting Մ.
// x, y: its middle, w: its whole width. It is 0.685 times as high.
export function metroLogo(g, x, y, w, colour = '#2c0f79') {
  g.save()
  g.translate(x - w / 2, y - w * 0.3425)
  g.scale(w / 1280, w / 1280)
  g.fillStyle = colour
  g.beginPath()
  // The oval from the tip over the top, down the left side to the small flag.
  g.moveTo(1280, 288)
  g.bezierCurveTo(1128, 98, 918, 0, 670, 0)
  g.bezierCurveTo(318, 0, 0, 250, 0, 513)
  g.bezierCurveTo(0, 718, 180, 876, 452, 876)
  g.bezierCurveTo(690, 876, 932, 722, 1010, 531)
  g.lineTo(1163, 531)
  g.lineTo(1184, 488)
  g.lineTo(1000, 488)
  g.bezierCurveTo(930, 692, 690, 847, 452, 847)
  g.bezierCurveTo(350, 847, 252, 823, 195, 785)
  // Its inner side back to the tip.
  g.bezierCurveTo(108, 718, 52, 620, 52, 520)
  g.bezierCurveTo(52, 270, 362, 33, 670, 33)
  g.bezierCurveTo(888, 33, 1108, 128, 1218, 273)
  // The letter: arm, stem, foot, and the lower side of the arm.
  g.lineTo(914, 273)
  g.bezierCurveTo(770, 588, 682, 743, 443, 743)
  g.lineTo(623, 273)
  g.lineTo(401, 273)
  g.lineTo(195, 785)
  g.lineTo(430, 784)
  g.bezierCurveTo(690, 780, 762, 718, 914, 405)
  g.lineTo(1222, 405)
  g.closePath()
  g.fill()
  g.restore()
}

const sky = (g, W, H, a, b) => {
  const s = g.createLinearGradient(0, 0, 0, H)
  s.addColorStop(0, a)
  s.addColorStop(1, b)
  g.fillStyle = s
  g.fillRect(-9, -9, W + 18, H + 18)
}
const shape = (g, colour, pts) => {
  g.fillStyle = colour
  g.beginPath()
  for (const [x, y] of pts) g.lineTo(x, y)
  g.closePath()
  g.fill()
}
const title = (g, W, H, big, small, colour = '#fff', y = 0.1) => {
  g.textAlign = 'center'
  g.fillStyle = colour
  const s = Math.min(W * 0.105, H * 0.1)
  g.font = `700 ${s}px ${face}`
  g.fillText(big, W / 2, H * y, W * 0.9)
  g.font = `500 ${s * 0.5}px ${face}`
  g.fillText(small, W / 2, H * y + s * 0.95, W * 0.9)
}
// Every poster paints any size: W wide, H high.
export const posters = {
  ararat(g, W, H) {
    sky(g, W, H, '#f2c9a0', '#f7e8d2')
    shape(g, '#8d9fb8', [[0, H * 0.72], [W * 0.2, H * 0.6], [W * 0.42, H * 0.36], [W * 0.5, H * 0.34], [W * 0.62, H * 0.46], [W * 0.72, H * 0.58], [W * 0.8, H * 0.52], [W * 0.85, H * 0.5], [W * 0.92, H * 0.58], [W, H * 0.64], [W, H], [0, H]])
    shape(g, '#fbf7f0', [[W * 0.36, H * 0.43], [W * 0.42, H * 0.36], [W * 0.5, H * 0.34], [W * 0.59, H * 0.43], [W * 0.54, H * 0.42], [W * 0.5, H * 0.47], [W * 0.45, H * 0.42], [W * 0.41, H * 0.46]])
    shape(g, '#55663f', [[0, H * 0.78], [W * 0.5, H * 0.74], [W, H * 0.79], [W, H * 1.1], [0, H * 1.1]])
    title(g, W, H, 'ԲԱՐԵՎ, ԵՐԵՎԱՆ', 'Hello, Yerevan', '#6d3b2a', 0.12)
  },
  cascade(g, W, H) {
    sky(g, W, H, '#87b4d4', '#dcebf0')
    for (let i = 0; i < 6; i++) shape(g, i % 2 ? '#e8dcc2' : '#d6c6a6', [[W * (0.1 + i * 0.055), H * (0.94 - i * 0.1)], [W * (0.9 - i * 0.055), H * (0.94 - i * 0.1)], [W * (0.86 - i * 0.055), H * (0.84 - i * 0.1)], [W * (0.14 + i * 0.055), H * (0.84 - i * 0.1)]])
    title(g, W, H, 'ԿԱՍԿԱԴ', 'Cascade', '#234a66', 0.12)
  },
  opera(g, W, H) {
    sky(g, W, H, '#20304f', '#5a6b8e')
    g.fillStyle = '#c9bca4'
    g.beginPath()
    g.ellipse(W / 2, H * 0.72, W * 0.4, H * 0.2, 0, PI, 0)
    g.fill()
    g.fillRect(W * 0.1, H * 0.72, W * 0.8, H * 0.12)
    for (let i = 0; i < 9; i++) {
      g.fillStyle = '#ffd98c'
      g.beginPath()
      g.roundRect(W * (0.15 + i * 0.08), H * 0.62, W * 0.045, H * 0.17, W * 0.02)
      g.fill()
    }
    title(g, W, H, 'ՕՊԵՐԱ ԵՎ ԲԱԼԵՏ', 'Opera and ballet', '#f7ecd4', 0.13)
  },
  theatre(g, W, H) {
    sky(g, W, H, '#5d1220', '#8c1f2c')
    for (let i = 0; i < 9; i++) shape(g, i % 2 ? '#9d2733' : '#741824', [[(W * i) / 9, 0], [(W * (i + 1)) / 9, 0], [(W * (i + 1)) / 9, H * 0.82], [(W * i) / 9, H * 0.82]])
    for (const [x, s] of [[0.36, 1], [0.64, -1]]) {
      g.fillStyle = s > 0 ? '#f3e6c8' : '#d9b56a'
      g.beginPath()
      g.ellipse(W * x, H * 0.52, W * 0.15, H * 0.14, 0, 0, 7)
      g.fill()
      g.strokeStyle = '#3a0d14'
      g.lineWidth = W * 0.018
      for (const e of [-1, 1]) {
        g.beginPath()
        g.arc(W * (x + e * 0.055), H * 0.49, W * 0.026, PI, 0)
        g.stroke()
      }
      g.beginPath()
      s > 0 ? g.arc(W * x, H * 0.55, W * 0.06, 0.2, PI - 0.2) : g.arc(W * x, H * 0.62, W * 0.06, PI + 0.2, -0.2)
      g.stroke()
    }
    title(g, W, H, 'ԹԱՏՐՈՆ', 'An evening at the theatre', '#f7e7c0', 0.14)
  },
  market(g, W, H) {
    sky(g, W, H, '#f4e3b4', '#e9c77e')
    const fruit = [['#e07a2f', 0.3, 0.62], ['#d8512c', 0.46, 0.68], ['#c63a3a', 0.62, 0.62], ['#e9a23b', 0.38, 0.76], ['#8a2f5c', 0.56, 0.78], ['#e07a2f', 0.7, 0.74]]
    for (const [c, x, y] of fruit) {
      g.fillStyle = c
      g.beginPath()
      g.arc(W * x, H * y, W * 0.105, 0, 7)
      g.fill()
      g.fillStyle = 'rgba(255,255,255,.22)'
      g.beginPath()
      g.arc(W * (x - 0.035), H * y - W * 0.035, W * 0.03, 0, 7)
      g.fill()
      g.fillStyle = '#4f6b35'
      g.beginPath()
      g.ellipse(W * x + W * 0.04, H * y - W * 0.11, W * 0.045, W * 0.018, -0.5, 0, 7)
      g.fill()
    }
    shape(g, '#8c5a33', [[W * 0.12, H * 0.84], [W * 0.88, H * 0.84], [W * 0.82, H], [W * 0.18, H]])
    title(g, W, H, 'ՄՐԳԻ ՇՈՒԿԱ', 'The fruit market', '#7a3a1c', 0.14)
  },
  museum(g, W, H) {
    sky(g, W, H, '#e9e3d6', '#d8cdb8')
    // A clay jar of the museum.
    g.fillStyle = '#a4552f'
    g.beginPath()
    g.moveTo(W * 0.42, H * 0.3)
    g.bezierCurveTo(W * 0.42, H * 0.4, W * 0.24, H * 0.46, W * 0.26, H * 0.62)
    g.bezierCurveTo(W * 0.28, H * 0.78, W * 0.42, H * 0.84, W * 0.42, H * 0.88)
    g.lineTo(W * 0.58, H * 0.88)
    g.bezierCurveTo(W * 0.58, H * 0.84, W * 0.72, H * 0.78, W * 0.74, H * 0.62)
    g.bezierCurveTo(W * 0.76, H * 0.46, W * 0.58, H * 0.4, W * 0.58, H * 0.3)
    g.fill()
    g.strokeStyle = '#4b2414'
    g.lineWidth = W * 0.012
    for (const y of [0.52, 0.66]) {
      g.beginPath()
      for (let i = 0; i <= 20; i++) g.lineTo(W * (0.27 + i * 0.023), H * y + (i % 2 ? 1 : -1) * H * 0.014)
      g.stroke()
    }
    title(g, W, H, 'ԹԱՆԳԱՐԱՆ', 'Three thousand years in one house', '#4b3a2a', 0.13)
  },
  rail(g, W, H) {
    sky(g, W, H, '#1f3f94', '#2d56b8')
    g.strokeStyle = '#f3c33c'
    g.lineWidth = H * 0.045
    g.beginPath()
    g.moveTo(W * 0.05, H * 0.9)
    g.lineTo(W * 0.95, H * 0.42)
    g.stroke()
    g.fillStyle = '#f5d9bd'
    g.save()
    g.translate(W * 0.5, H * 0.63)
    g.rotate(-Math.atan2(H * 0.48, W * 0.9))
    for (let i = 0; i < 4; i++) {
      g.beginPath()
      g.roundRect(W * (-0.12 + i * 0.058), -H * 0.05, W * 0.05, H * 0.11, W * 0.025)
      g.fill()
    }
    g.fillStyle = '#e8e8ea'
    g.fillRect(-W * 0.14, -H * 0.2, W * 0.27, H * 0.13)
    g.restore()
    title(g, W, H, 'ԲՌՆՎԵՔ ԲԱԶՐԻՔԻՑ', 'Please hold the handrail', '#fff', 0.14)
  },
  sevan(g, W, H) {
    sky(g, W, H, '#bfe0ea', '#eef5f0')
    shape(g, '#7f8fa0', [[0, H * 0.52], [W * 0.25, H * 0.42], [W * 0.5, H * 0.5], [W * 0.78, H * 0.4], [W, H * 0.5], [W, H * 0.6], [0, H * 0.6]])
    shape(g, '#2f7f9c', [[0, H * 0.57], [W, H * 0.57], [W, H * 1.1], [0, H * 1.1]])
    g.fillStyle = 'rgba(255,255,255,.35)'
    for (let i = 0; i < 24; i++) g.fillRect(((i * 53) % 100) * W * 0.01, H * (0.6 + ((i * 31) % 38) * 0.01), W * 0.08, H * 0.004)
    shape(g, '#6c5a48', [[W * 0.3, H * 0.62], [W * 0.42, H * 0.52], [W * 0.62, H * 0.5], [W * 0.75, H * 0.62]])
    shape(g, '#c9a27a', [[W * 0.46, H * 0.52], [W * 0.46, H * 0.45], [W * 0.5, H * 0.38], [W * 0.54, H * 0.45], [W * 0.54, H * 0.52]])
    title(g, W, H, 'ՍԵՎԱՆ', 'One hour from here', '#1f5670', 0.13)
  },
}
export const posterKinds = Object.keys(posters)
