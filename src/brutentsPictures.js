// Everything in the workshop that is a picture: plaster, terrazzo, pine, and one sheet with
// the small printed things, such as the sun face, the photos on the wall and the labels.
// All of it is drawn here, stroke by stroke.
import { dice, painted } from './outingKit.js'

const { PI, sin, cos, hypot } = Math
const TAU = PI * 2

// White paint on rough plaster, with the marks that shelves, hands and tables leave.
export const plaster = () => {
  const r = dice(11)
  return painted(1024, 1024, (g) => {
    g.fillStyle = '#efeeeb'
    g.fillRect(0, 0, 1024, 1024)
    // Paint rolled on in broad lanes.
    for (let i = 0; i < 160; i++) {
      const x = r() * 1024, y = r() * 1024, s = 30 + r() * 90
      for (const [dx, dy] of [[0, 0], [1024, 0], [-1024, 0], [0, 1024], [0, -1024]]) {
        if (x + dx < -s || x + dx > 1024 + s || y + dy < -s || y + dy > 1024 + s) continue
        const q = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, s)
        q.addColorStop(0, i % 2 ? 'rgba(255,255,255,.07)' : 'rgba(150,148,142,.04)')
        q.addColorStop(1, 'rgba(255,255,255,0)')
        g.fillStyle = q
        g.fillRect(x + dx - s, y + dy - s, 2 * s, 2 * s)
      }
    }
    for (let i = 0; i < 6000; i++) {
      g.fillStyle = i % 3 ? `rgba(255,255,255,${0.04 + r() * 0.08})` : `rgba(90,88,84,${0.02 + r() * 0.05})`
      g.fillRect(r() * 1024, r() * 1024, 1 + r() * 3, 1 + r() * 2)
    }
    // Pinholes, hairlines, a scratch here and there.
    for (let i = 0; i < 46; i++) {
      g.fillStyle = `rgba(80,76,70,${0.16 + r() * 0.26})`
      g.beginPath()
      g.arc(r() * 1024, r() * 1024, 0.7 + r() * 1.3, 0, TAU)
      g.fill()
    }
    for (let i = 0; i < 9; i++) {
      let x = 60 + r() * 900, y = 60 + r() * 900
      const turn = r() * TAU
      g.strokeStyle = `rgba(110,106,100,${0.1 + r() * 0.14})`
      g.lineWidth = 0.6 + r()
      g.beginPath()
      g.moveTo(x, y)
      for (let k = 0; k < 5; k++) g.lineTo((x += cos(turn) * (6 + r() * 16) + r() * 4), (y += sin(turn) * (6 + r() * 16) + r() * 4))
      g.stroke()
    }
  })
}

// The floor: pale ground concrete with small stones in it, dusty from clay.
export const terrazzo = () => {
  const r = dice(23)
  return painted(1024, 1024, (g) => {
    g.fillStyle = '#b4b3b0'
    g.fillRect(0, 0, 1024, 1024)
    const wrap = (x, y, s, draw) => {
      for (const dx of x < s ? [0, 1024] : x > 1024 - s ? [0, -1024] : [0]) for (const dy of y < s ? [0, 1024] : y > 1024 - s ? [0, -1024] : [0]) draw(x + dx, y + dy)
    }
    for (let i = 0; i < 110; i++) {
      const s = 50 + r() * 130, light = i % 2
      wrap(r() * 1024, r() * 1024, s, (x, y) => {
        const q = g.createRadialGradient(x, y, 0, x, y, s)
        q.addColorStop(0, light ? 'rgba(226,224,218,.15)' : 'rgba(112,112,112,.12)')
        q.addColorStop(1, 'rgba(180,180,180,0)')
        g.fillStyle = q
        g.fillRect(x - s, y - s, 2 * s, 2 * s)
      })
    }
    const stones = ['#d9d7d1', '#8c8b88', '#a39d94', '#e6e3dc', '#77787a', '#bdb3a6', '#9da1a3', '#c9c6c0']
    for (let i = 0; i < 4600; i++) {
      const s = 1.4 + r() ** 3 * 9, turn = r() * TAU, n = 4 + ((r() * 3) | 0), a = Array.from({ length: n }, () => 0.6 + r() * 0.5)
      g.fillStyle = stones[(r() * stones.length) | 0]
      g.globalAlpha = 0.3 + r() * 0.42
      wrap(r() * 1024, r() * 1024, 12, (x, y) => {
        g.beginPath()
        a.forEach((q, k) => g.lineTo(x + cos(turn + (k / n) * TAU) * s * q, y + sin(turn + (k / n) * TAU) * s * q * 0.8))
        g.fill()
      })
    }
    g.globalAlpha = 1
    // Worn dull by feet, and white drops of slip that nobody wiped up.
    for (let i = 0; i < 70; i++) {
      g.fillStyle = `rgba(238,236,230,${0.2 + r() * 0.3})`
      g.beginPath()
      g.ellipse(r() * 1024, r() * 1024, 1 + r() * 4, 1 + r() * 3, r() * 3, 0, TAU)
      g.fill()
    }
    for (let i = 0; i < 12; i++) {
      g.strokeStyle = `rgba(92,90,88,${0.12 + r() * 0.12})`
      g.lineWidth = 0.8 + r() * 0.8
      let x = r() * 900 + 60, y = r() * 900 + 60, turn = r() * TAU
      g.beginPath()
      g.moveTo(x, y)
      for (let k = 0; k < 9; k++) {
        turn += (r() - 0.5) * 0.9
        g.lineTo((x += cos(turn) * 16), (y += sin(turn) * 16))
      }
      g.stroke()
    }
  })
}

// Where the paint has come off: grey plaster with torn edges, on nothing. Lies over the wall.
export const scars = () => {
  const r = dice(83)
  return painted(2048, 256, (g) => {
    g.clearRect(0, 0, 2048, 256)
    const torn = (x, y, w, h, turn) => {
      const n = 64
      g.beginPath()
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU, q = 0.8 + 0.12 * sin(a * 2 + turn) + 0.09 * sin(a * 3 + turn * 2.3) + 0.05 * sin(a * 7 + turn * 5) + 0.03 * sin(a * 13 + turn)
        g.lineTo(x + cos(a) * w * q, y + sin(a) * h * q)
      }
      g.closePath()
    }
    for (let i = 0; i < 13; i++) {
      // Each place is two or three patches that have grown together.
      const x = 90 + ((i + r() * 0.8) / 13) * 1870, y = 70 + r() * 110, size = 0.45 + r() * r() * 0.9, parts = Array.from({ length: 2 + (i % 2) }, (_, k) => [x + (k - 0.6) * 58 * size * (0.7 + r()), y + (r() - 0.5) * 34 * size, (42 + r() * 48) * size, (18 + r() * 24) * size, r() * TAU])
      // Old paint comes loose round it: a pale rim, then the plaster.
      for (const [a, b, w, h, turn] of parts) torn(a, b, w + 5, h + 5, turn), (g.fillStyle = 'rgba(248,246,241,.9)'), g.fill()
      for (const [a, b, w, h, turn] of parts) {
        torn(a, b, w, h, turn)
        g.fillStyle = 'rgb(203,198,190)'
        g.fill()
        g.save()
        g.clip()
        for (let k = 0; k < 40; k++) {
          const s = 5 + r() * 20, u = a + (r() - 0.5) * 2 * w, v = b + (r() - 0.5) * 2 * h, q = g.createRadialGradient(u, v, 0, u, v, s)
          q.addColorStop(0, k % 2 ? 'rgba(158,150,140,.2)' : 'rgba(226,222,214,.28)')
          q.addColorStop(1, k % 2 ? 'rgba(158,150,140,0)' : 'rgba(226,222,214,0)')
          g.fillStyle = q
          g.fillRect(u - s, v - s, 2 * s, 2 * s)
        }
        g.restore()
      }
    }
    // Splashes of slip, and here and there water has run down from the sill.
    for (let i = 0; i < 70; i++) {
      g.fillStyle = `rgba(160,152,142,${0.1 + r() * 0.22})`
      g.beginPath()
      g.ellipse(r() * 2048, 20 + r() * 220, 0.8 + r() * 2.6, 0.8 + r() * 2, 0, 0, TAU)
      g.fill()
    }
    for (let i = 0; i < 7; i++) {
      const x = r() * 2048, long = 50 + r() * 120, q = g.createLinearGradient(0, 0, 0, long)
      q.addColorStop(0, 'rgba(150,142,130,.15)')
      q.addColorStop(1, 'rgba(150,142,130,0)')
      g.fillStyle = q
      g.fillRect(x, 0, 3 + r() * 7, long)
    }
  }, { repeat: false })
}

// Pine boards: long grain along x, a knot now and then. Coloured by the shapes that use it.
export const pine = () => {
  const r = dice(37)
  return painted(1024, 512, (g) => {
    g.fillStyle = '#e9dcc6'
    g.fillRect(0, 0, 1024, 512)
    const boards = 4, h = 512 / boards
    for (let b = 0; b < boards; b++) {
      g.save()
      g.beginPath()
      g.rect(0, b * h, 1024, h)
      g.clip()
      g.fillStyle = `rgba(${150 + r() * 60},${110 + r() * 40},70,${0.05 + r() * 0.12})`
      g.fillRect(0, b * h, 1024, h)
      const knots = Array.from({ length: b % 2 ? 1 : (r() * 2) | 0 }, () => [60 + r() * 900, (b + 0.25 + r() * 0.5) * h, 4 + r() * 9])
      // Grain bends round the knots.
      for (let i = 0; i < 40; i++) {
        const y0 = (b + i / 40) * h, wave = r() * 9, tall = 1 + r() * 2.5
        g.strokeStyle = `rgba(${126 + r() * 40},${82 + r() * 28},${44 + r() * 20},${0.05 + r() * 0.12})`
        g.lineWidth = 0.8 + r() * 2.2
        g.beginPath()
        for (let x = 0; x <= 1024; x += 16) {
          let y = y0 + sin((x / 1024) * TAU + wave) * tall + sin((x / 1024) * TAU * 3 + wave * 2) * tall * 0.4
          for (const [kx, ky, s] of knots) {
            const d = hypot((x - kx) / 3.2, y - ky)
            y += ((y > ky ? 1 : -1) * s * 1.5) / (1 + (d / s) ** 2)
          }
          x ? g.lineTo(x, y) : g.moveTo(x, y)
        }
        g.stroke()
      }
      for (const [x, y, s] of knots) {
        for (let k = 4; k > 0; k--) {
          g.fillStyle = `rgba(${112 - k * 6},${64 - k * 2},34,${0.1 + (4 - k) * 0.1})`
          g.beginPath()
          g.ellipse(x, y, ((s * k) / 4) * 1.35, (s * k) / 4, 0.1, 0, TAU)
          g.fill()
        }
      }
      g.restore()
      g.fillStyle = 'rgba(86,58,34,.3)'
      g.fillRect(0, b * h, 1024, 1.4)
    }
    for (let i = 0; i < 1600; i++) {
      g.fillStyle = `rgba(110,76,44,${0.03 + r() * 0.07})`
      g.fillRect(r() * 1024, r() * 512, 6 + r() * 26, 0.7)
    }
  })
}

// The sun face, after the sign of the house: a calm face, long flames all round.
export function sunFace(g, x, y, r, ink = '#1b1a1c') {
  g.save()
  g.translate(x, y)
  g.scale(r / 100, r / 100)
  g.strokeStyle = g.fillStyle = ink
  g.lineCap = g.lineJoin = 'round'
  const line = (w, ...way) => {
    g.lineWidth = w
    g.beginPath()
    g.moveTo(way[0], way[1])
    for (let i = 2; i < way.length; i += 4) g.quadraticCurveTo(way[i], way[i + 1], way[i + 2], way[i + 3])
    g.stroke()
  }
  // Flames, by turns long and short, all blown the same way a little.
  const n = 16
  for (let i = 0; i < n; i++) {
    const long = i % 2 ? 74 : 98, bend = i % 4 < 2 ? 9 : -9
    g.save()
    g.rotate((i / n) * TAU - PI / 2)
    g.lineWidth = 1.7
    g.beginPath()
    g.moveTo(46, -8)
    g.bezierCurveTo(60, -14 + bend, 70, -4 - bend, long, bend * 0.8)
    g.bezierCurveTo(72, 6 - bend, 62, 2 + bend, 46, 8)
    g.stroke()
    line(1, 52, 0, 60, bend * 0.5, long - 16, bend * 0.3)
    if (i % 2) line(1, 50, 7, 58, 9 + bend * 0.4, 66, 7)
    g.restore()
  }
  // The face. Its lines are open here and there, as a pen leaves them.
  line(1.8, -24, -38, -44, -20, -41, 6, -38, 30, -18, 41)
  line(1.8, -14, 43, 0, 50, 15, 43, 37, 30, 41, 6, 43, -18, 27, -36)
  line(1.2, -20, -41, 0, -48, 20, -41)
  for (const s of [-1, 1]) {
    line(3.4, s * 6, -13, s * 18, -23, s * 34, -14)
    line(2.2, s * 7, -3, s * 18, -13, s * 31, -2)
    line(1.2, s * 7, -3, s * 18, 5, s * 31, -2)
    g.beginPath()
    g.arc(s * 18.5, -4, 4.6, 0, TAU)
    g.fill()
    for (let k = 0; k < 4; k++) line(0.9, s * (12 + k * 5), k === 3 ? -5 : -7, s * (13 + k * 5.6), -10, s * (13 + k * 6.4), -11 + k * 0.6)
    line(1, s * 24, 13, s * 29, 17, s * 26, 23)
  }
  line(1.5, -4, -12, -6, 4, -6, 11, -8, 17, -1, 18)
  line(1.2, 1, 18, 7, 18, 6, 13)
  line(1.9, -11, 28, -4, 24, 0, 27, 5, 24, 11, 28)
  line(1.3, -10, 28.5, 0, 38, 10, 28.5)
  g.restore()
}
export function sunSign(g, x, y, r, ink) {
  sunFace(g, x, y, r, ink)
  g.fillStyle = ink
  g.textAlign = 'center'
  g.textBaseline = 'alphabetic'
  g.font = `500 ${r * 0.4}px "Cormorant Garamond","EB Garamond",Garamond,"Times New Roman",serif`
  g.letterSpacing = r * 0.055 + 'px'
  g.fillText('BRUTENTS', x, y + r * 1.42)
  g.font = `400 ${r * 0.33}px "Cormorant Garamond","EB Garamond",Garamond,"Times New Roman",serif`
  g.letterSpacing = r * 0.07 + 'px'
  g.fillText('ceramics', x, y + r * 1.76)
  g.letterSpacing = '0px'
}

// One sheet for the small printed things. Each name is a rectangle in it.
const S = 1024
const cards = {
  plate: [0, 0, 300, 300], toon: [300, 0, 260, 260], bag: [564, 0, 150, 180], box: [718, 0, 190, 200], book: [912, 0, 110, 154],
  card: [912, 158, 110, 62], warn: [564, 184, 80, 110], label: [648, 184, 64, 46], label2: [648, 232, 64, 46], label3: [718, 204, 64, 46],
  sketch: [786, 204, 90, 120], sketch2: [880, 224, 100, 130],
}
const photos = 24
for (let i = 0; i < photos; i++) cards['photo' + i] = [(i % 12) * 84 + 4, 360 + ((i / 12) | 0) * 104, 78, 96]
// Where a card lies in the sheet: [u, v, wide, high] with v from below.
export const cardAt = (name) => {
  const [x, y, w, h] = cards[name]
  return [(x + 1) / S, 1 - (y + h - 1) / S, (w - 2) / S, (h - 2) / S]
}
export const sheet = () => {
  const r = dice(71)
  return painted(S, S, (g) => {
    const at = (name, draw) => {
      const [x, y, w, h] = cards[name]
      g.save()
      g.beginPath()
      g.rect(x, y, w, h)
      g.clip()
      g.translate(x, y)
      draw(w, h)
      g.restore()
    }
    const ground = (c, w, h) => {
      g.fillStyle = c
      g.fillRect(0, 0, w, h)
    }
    g.fillStyle = '#f2efe9'
    g.fillRect(0, 0, S, S)
    at('plate', (w, h) => {
      ground('#f1efeb', w, h)
      sunSign(g, w / 2, h * 0.4, w * 0.29, '#201f22')
    })
    // The "Home" plate: olive twigs in a ring, small stars, blue and red drops.
    at('toon', (w, h) => {
      ground('#f4f1ea', w, h)
      for (let i = 0; i < 230; i++) {
        g.fillStyle = ['#31457f', '#31457f', '#c8502c', '#5b7241'][(r() * 4) | 0]
        g.globalAlpha = 0.5 + r() * 0.4
        g.beginPath()
        g.ellipse(r() * w, r() * h, 0.5 + r() * 1.4, 0.5 + r() * 1.4, 0, 0, TAU)
        g.fill()
      }
      g.globalAlpha = 1
      g.strokeStyle = '#4d6a3b'
      g.lineWidth = 1.6
      g.beginPath()
      g.arc(w / 2, h / 2, 58, 0.5, TAU - 0.3)
      g.stroke()
      for (let i = 0; i < 40; i++) {
        const a = 0.5 + (i / 40) * 5.4, q = i % 2 ? 66 : 50
        g.fillStyle = i % 5 === 3 ? '#31457f' : '#4f7140'
        g.beginPath()
        g.ellipse(w / 2 + cos(a) * q, h / 2 + sin(a) * q, 7, 2.6, a + (i % 2 ? 0.8 : -0.8), 0, TAU)
        g.fill()
      }
      for (const [x, y, c] of [[40, 70, '#d4632c'], [212, 88, '#d4632c'], [128, 26, '#31457f'], [60, 200, '#31457f'], [196, 206, '#d4632c'], [130, 130, '#c69a3c']]) {
        g.strokeStyle = c
        g.lineWidth = 1.7
        for (let k = 0; k < 4; k++) {
          const a = (k / 4) * PI
          g.beginPath()
          g.moveTo(x - cos(a) * 9, y - sin(a) * 9)
          g.lineTo(x + cos(a) * 9, y + sin(a) * 9)
          g.stroke()
        }
      }
    })
    at('bag', (w, h) => {
      ground('#ea8140', w, h)
      for (let i = 0; i < 900; i++) {
        g.fillStyle = `rgba(${i % 2 ? '255,190,130' : '110,44,10'},.035)`
        g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2)
      }
      sunSign(g, w / 2, h * 0.48, 19, '#a34d1c')
    })
    at('box', (w, h) => {
      ground('#e67d3e', w, h)
      sunSign(g, w / 2, h * 0.42, 46, '#f0dfc6')
    })
    at('book', (w, h) => {
      const q = g.createLinearGradient(0, 0, w * 0.6, h)
      q.addColorStop(0, '#6fb0dc')
      q.addColorStop(0.45, '#e9a08c')
      q.addColorStop(0.62, '#d98a78')
      q.addColorStop(0.64, '#26388a')
      q.addColorStop(1, '#1d2a68')
      g.fillStyle = q
      g.fillRect(0, 0, w, h)
      sunFace(g, w * 0.42, 34, 15, '#22264a')
      g.fillStyle = '#efece6'
      for (const [x, y, s] of [[40, 86, 15], [70, 80, 19]]) {
        g.beginPath()
        g.arc(x, y, s, 0, TAU)
        g.fill()
      }
    })
    at('card', (w, h) => {
      const q = g.createLinearGradient(0, 0, 0, h)
      q.addColorStop(0, '#8fb6cf')
      q.addColorStop(0.4, '#d8d9c8')
      q.addColorStop(0.42, '#6f8a45')
      q.addColorStop(1, '#a9973e')
      g.fillStyle = q
      g.fillRect(0, 0, w, h)
      g.fillStyle = '#5d6d7c'
      g.beginPath()
      for (const p of [[0, 26], [24, 12], [40, 20], [66, 6], [92, 18], [110, 14], [110, 30], [0, 30]]) g.lineTo(...p)
      g.fill()
    })
    at('warn', (w, h) => {
      ground('#e4e3dc', w, h)
      g.fillStyle = '#e2b51c'
      g.fillRect(5, 5, w - 10, 34)
      g.fillStyle = '#22221f'
      g.beginPath()
      g.moveTo(w / 2, 9)
      g.lineTo(w / 2 + 16, 35)
      g.lineTo(w / 2 - 16, 35)
      g.fill()
      g.fillStyle = '#e2b51c'
      g.fillRect(w / 2 - 1.5, 18, 3, 9)
      g.fillRect(w / 2 - 1.5, 29, 3, 3)
      g.fillStyle = '#55544f'
      for (let i = 0; i < 9; i++) g.fillRect(8, 46 + i * 6.6, (w - 16) * (0.5 + r() * 0.5), 2)
    })
    for (const [name, c] of [['label', '#7d6191'], ['label2', '#2d4f9a'], ['label3', '#c2402c']])
      at(name, (w, h) => {
        ground('#f6f4ef', w, h)
        g.fillStyle = c
        g.fillRect(0, 0, w, 9)
        g.fillRect(8, h - 10, 12, 6)
        g.fillStyle = '#3c3b3a'
        g.font = '700 11px Inter,sans-serif'
        g.fillText('S-0620-' + (10 + ((r() * 40) | 0)), 6, 24)
        g.fillRect(6, 29, 44, 1.6)
        g.fillRect(6, 33, 30, 1.6)
      })
    // Pencil drawings of vases, pinned to the wall.
    for (const name of ['sketch', 'sketch2'])
      at(name, (w, h) => {
        ground('#f7f4ec', w, h)
        g.strokeStyle = 'rgba(52,50,56,.75)'
        g.lineWidth = 1.2
        for (let k = 0; k < 2; k++) {
          g.beginPath()
          if (name === 'sketch') g.ellipse(w / 2 + k, h * 0.6 - k, 26, 24, 0.1 * k, 0, TAU)
          else {
            g.moveTo(w * 0.42, 24)
            g.bezierCurveTo(w * 0.44, 50, 8 + k, 60, 20, 92)
            g.bezierCurveTo(26, 112, 74, 112, 80, 92)
            g.bezierCurveTo(92 - k, 60, w * 0.56, 50, w * 0.58, 24)
          }
          g.stroke()
        }
        for (let i = 0; i < 16; i++) {
          const y = h * 0.42 + i * 2.8
          g.beginPath()
          g.moveTo(w / 2 - 16 + r() * 8, y)
          g.lineTo(w / 2 + r() * 16, y + 1)
          g.stroke()
        }
        if (name === 'sketch') {
          g.beginPath()
          g.moveTo(w / 2, h * 0.4)
          g.quadraticCurveTo(w / 2 - 8, h * 0.2, w / 2 + 6, 12)
          g.stroke()
        }
      })
    // Small prints in a cloud on the wall: pots, hills, a street, hands at the wheel.
    for (let i = 0; i < photos; i++)
      at('photo' + i, (w, h) => {
        ground('#f4f2ec', w, h)
        const a = 6, b = 6, c = w - 12, d = h - 24, warm = r(), q = g.createLinearGradient(0, b, 0, b + d)
        const [top, foot] = [['#9fb4c4', '#776a58'], ['#c8b59e', '#4e4038'], ['#d8d4cc', '#8c8579'], ['#5d6a72', '#2e2c2c'], ['#b8c4b0', '#4c5a40'], ['#d9a37c', '#6a3a28']][i % 6]
        q.addColorStop(0, top)
        q.addColorStop(1, foot)
        g.fillStyle = q
        g.beginPath()
        g.rect(a, b, c, d)
        g.fill()
        g.clip()
        const kind = i % 5
        if (kind === 0) for (let k = 0; k < 3; k++) {
          g.fillStyle = `rgba(${70 + k * 24},${76 + k * 14},${80 - k * 10},.8)`
          g.beginPath()
          g.moveTo(0, h)
          for (let x = 0; x <= w; x += 13) g.lineTo(x, b + 26 + k * 12 + sin(x * 0.11 + k * 2 + warm * 6) * 7)
          g.lineTo(w, h)
          g.fill()
        }
        if (kind === 1 || kind === 3) for (let k = 0; k < 3; k++) {
          g.fillStyle = ['#efeae0', '#d8cfc0', '#3a4a86'][(k + i) % 3]
          g.beginPath()
          g.arc(18 + k * 20, b + d - 14 - (k % 2) * 4, 9 + r() * 4, 0, TAU)
          g.fill()
          g.fillRect(14 + k * 20, b + d - 28 - (k % 2) * 4, 8, 8)
        }
        if (kind === 2) {
          // Somebody at a table, from far away: no face, only a shape.
          g.fillStyle = 'rgba(40,34,34,.85)'
          g.beginPath()
          g.arc(w * 0.5, b + 26, 7, 0, TAU)
          g.fill()
          g.beginPath()
          g.ellipse(w * 0.5, b + 52, 14, 20, 0, 0, TAU)
          g.fill()
          g.fillStyle = 'rgba(214,190,160,.9)'
          g.fillRect(a, b + d - 16, c, 16)
        }
        if (kind === 4) for (let k = 0; k < 6; k++) {
          g.fillStyle = `rgba(${200 - k * 14},${150 - k * 10},${130 - k * 12},.8)`
          g.fillRect(a + k * 11, b + 20 + (k % 3) * 8, 10, d)
        }
      })
  }, { repeat: false })
}
