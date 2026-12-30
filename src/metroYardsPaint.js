// The surfaces beside the open metro line: concrete slabs, ballast, tuff, tin, windows,
// railway cars, leaves. All painted by code into one stack of pictures, so that a whole
// stretch of the city can be drawn in one go. The alpha of a wall says where glass is, the
// alpha of leaves and wire where there is something at all.
import * as T from 'three'

const { PI, floor, min, max, sin, cos, abs } = Math
// The same picture again at every visit.
export function dice(seed = 1) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const D = 512
// name: [metres across, metres up] that one picture covers.
const sheets = {}
const order = []
const sheet = (name, size, draw) => {
  sheets[name] = { size, draw, at: order.length }
  order.push(name)
}
export const layer = (name) => sheets[name].at

function brush(g, seed) {
  const roll = dice(seed), r = (a, b) => a + (b - a) * roll()
  const wrap = (x, y, reach, draw) => {
    for (const a of [-D, 0, D]) for (const b of [-D, 0, D]) if (x + a > -reach && x + a < D + reach && y + b > -reach && y + b < D + reach) draw(x + a, y + b)
  }
  const grey = (v, a = 1) => `rgba(${v | 0},${v | 0},${v | 0},${a})`
  return {
    r, roll, wrap, grey,
    fill: (c) => ((g.fillStyle = c), g.fillRect(0, 0, D, D)),
    // Soft spots, light and dark, that go on over the edges.
    blots(n, r0, r1, colours, a = 0.2) {
      for (let i = 0; i < n; i++) {
        const x = r(0, D), y = r(0, D), s = r(r0, r1), c = colours[floor(roll() * colours.length)], k = a * r(0.4, 1)
        wrap(x, y, s, (x, y) => {
          const q = g.createRadialGradient(x, y, 0, x, y, s)
          q.addColorStop(0, `rgba(${c},${k})`)
          q.addColorStop(1, `rgba(${c},0)`)
          g.fillStyle = q
          g.fillRect(x - s, y - s, s * 2, s * 2)
        })
      }
    },
    // Grain: thousands of little specks.
    grain(n, s0, s1, lo, hi, a = 0.5) {
      for (let i = 0; i < n; i++) {
        const s = r(s0, s1)
        g.fillStyle = grey(r(lo, hi), a)
        g.fillRect(r(0, D), r(0, D), s, s * r(0.6, 1.4))
      }
    },
    // Water that ran down for years.
    streaks(n, colours, a = 0.2, y0 = 0, long = [60, 300]) {
      for (let i = 0; i < n; i++) {
        const x = r(0, D), l = r(...long), w = r(2, 14), c = colours[floor(roll() * colours.length)], q = g.createLinearGradient(0, y0, 0, y0 + l)
        q.addColorStop(0, `rgba(${c},${a * r(0.4, 1)})`)
        q.addColorStop(1, `rgba(${c},0)`)
        g.fillStyle = q
        wrap(x, 0, w, (x, y) => y === 0 && g.fillRect(x - w / 2, y0, w, l))
      }
    },
    crack(x, y, n, step, a = 0.5) {
      g.strokeStyle = `rgba(30,26,22,${a})`
      g.lineWidth = r(0.8, 1.8)
      g.beginPath()
      g.moveTo(x, y)
      let t = r(0, 6.3)
      for (let i = 0; i < n; i++) g.lineTo((x += cos(t) * step), (y += sin(t) * step)), (t += r(-0.8, 0.8))
      g.stroke()
    },
    line(x0, y0, x1, y1, w, c) {
      g.strokeStyle = c
      g.lineWidth = w
      g.beginPath()
      g.moveTo(x0, y0)
      g.lineTo(x1, y1)
      g.stroke()
    },
    box: (x, y, w, h, c) => ((g.fillStyle = c), g.fillRect(x, y, w, h)),
    // Glass: dark, with a paler sky towards the top, and noted in the alpha.
    pane(glass, x, y, w, h, warm = 0) {
      const q = g.createLinearGradient(0, y, 0, y + h), k = r(-12, 12)
      q.addColorStop(0, `rgb(${78 + k + warm},${88 + k},${98 + k - warm})`)
      q.addColorStop(1, `rgb(${38 + k + warm},${42 + k},${48 + k - warm})`)
      g.fillStyle = q
      g.fillRect(x, y, w, h)
      glass.push([x, y, w, h])
    },
  }
}

sheet('plain', [2, 2], (g, b) => {
  b.fill('#e9e9e9')
  b.blots(40, 30, 110, ['190,186,180', '255,255,255'], 0.25)
  b.grain(5000, 1, 2.5, 170, 255, 0.35)
  b.streaks(12, ['120,112,100'], 0.12)
})
// The fence of the metro: slabs with upright ribs, 2.5 m each.
const slab = (broken) => (g, b) => {
  b.fill('#c6c3bb')
  b.blots(50, 30, 120, ['146,138,120', '226,221,208', '122,118,106'], 0.3)
  for (let i = 0; i < 8; i++) {
    const x = 14 + i * 62.5
    b.box(x, 26, 34, D - 60, 'rgba(255,250,236,.32)')
    b.box(x + 34, 26, 5, D - 60, 'rgba(60,50,36,.5)')
    b.box(x - 4, 26, 4, D - 60, 'rgba(255,252,240,.5)')
  }
  b.box(0, 0, D, 24, 'rgba(228,222,208,.85)')
  b.box(0, 24, D, 5, 'rgba(50,42,30,.55)')
  b.box(0, D - 32, D, 32, 'rgba(150,143,126,.7)')
  b.box(0, 0, 9, D, '#4a4234')
  b.box(9, 0, 4, D, 'rgba(255,250,230,.5)')
  b.streaks(30, ['60,55,46', '90,85,74'], 0.45, 0, [90, 420])
  b.streaks(9, ['120,72,38'], 0.4, 20, [60, 240])
  b.blots(26, 14, 60, ['92,96,72'], 0.2)
  b.grain(6000, 1, 2.6, 90, 240, 0.25)
  if (!broken) return
  b.crack(b.r(30, 480), b.r(40, 400), 9, 8, 0.4)
  // Lime wash that somebody put over something written.
  for (let i = 0; i < 26; i++) b.box(b.r(60, 300), b.r(170, 290), b.r(40, 130), b.r(9, 20), 'rgba(214,212,204,.16)')
  // Some slabs are broken at a corner.
  g.fillStyle = '#6a6250'
  g.beginPath()
  g.moveTo(430, 0), g.lineTo(512, 0), g.lineTo(512, 46), g.lineTo(486, 38), g.lineTo(470, 14), g.fill()
}
sheet('slab', [2.5, 2], slab(false))
sheet('slabOld', [2.5, 2], slab(true))
sheet('cast', [4, 4], (g, b) => {
  b.fill('#c5c0b4')
  b.blots(70, 40, 150, ['140,130,112', '226,220,204', '108,102,90'], 0.28)
  // Traces of the boards.
  for (let y = 0; y < D; y += 64) {
    b.box(0, y, D, 2, 'rgba(70,62,50,.4)')
    b.box(0, y + 2, D, 2, 'rgba(255,250,236,.25)')
  }
  for (let i = 0; i < 26; i++) b.box(b.r(0, D), 32 + 64 * floor(b.r(0, 8)), 5, 5, 'rgba(50,44,36,.6)')
  b.box(0, 0, 4, D, 'rgba(50,44,36,.75)')
  b.box(4, 0, 3, D, 'rgba(255,250,236,.4)')
  b.streaks(34, ['56,50,42', '236,232,222', '110,70,40'], 0.34, 0, [120, 480])
  b.grain(7000, 1, 2.6, 90, 240, 0.22)
  for (let i = 0; i < 2; i++) b.crack(b.r(30, 480), b.r(40, 400), 12, 9, 0.28)
})
sheet('ballast', [1.6, 1.6], (g, b) => {
  b.fill('#57524b')
  for (let i = 0; i < 1900; i++) {
    const x = b.r(0, D), y = b.r(0, D), s = b.r(5, 13), v = b.r(108, 196), t = b.r(0, 3)
    b.wrap(x, y, s, (x, y) => {
      g.save()
      g.translate(x, y)
      g.rotate(t)
      g.fillStyle = `rgb(${v * 0.42},${v * 0.39},${v * 0.35})`
      g.fillRect(-s / 2 + 1.5, -s / 2 + 2.5, s, s * 0.8)
      g.fillStyle = `rgb(${v},${v * 0.965},${v * 0.915})`
      g.beginPath()
      g.moveTo(-s / 2, -s * 0.2), g.lineTo(-s * 0.1, -s / 2), g.lineTo(s / 2, -s * 0.25), g.lineTo(s * 0.4, s * 0.3), g.lineTo(-s * 0.25, s * 0.4)
      g.fill()
      g.restore()
    })
  }
  b.blots(30, 30, 100, ['70,52,36', '40,36,32', '150,140,120'], 0.22)
})
// Ground nobody looks after: earth, dry grass, gravel.
sheet('earth', [7, 7], (g, b) => {
  b.fill('#a29b8b')
  b.blots(90, 30, 130, ['120,113,98', '184,176,156', '98,95,82', '146,140,112', '112,114,86'], 0.35)
  for (let i = 0; i < 5200; i++) {
    const x = b.r(0, D), y = b.r(0, D), l = b.r(3, 11), t = b.r(0, 6.3), v = b.r(0.55, 1.25), c = b.roll() < 0.4 ? [116, 119, 86] : [176, 165, 134]
    b.line(x, y, x + cos(t) * l, y + sin(t) * l, b.r(0.7, 1.6), `rgba(${c.map((k) => (k * v) | 0)},.6)`)
  }
  b.grain(2600, 1, 3.4, 90, 215, 0.45)
  // Stones and tufts, so that it does not look like a lawn from the window.
  for (let i = 0; i < 260; i++) { const v = b.r(90, 200), s = b.r(3, 8); b.box(b.r(0, D), b.r(0, D), s, s * 0.7, `rgba(${v | 0},${(v * 0.96) | 0},${(v * 0.88) | 0},.8)`) }
  for (let i = 0; i < 70; i++) { const x = b.r(0, D), y = b.r(0, D), c = b.roll() < 0.5 ? '88,94,62' : '196,184,146'; for (let k = 0; k < 14; k++) { const t = b.r(0, 6.3), l = b.r(4, 13); b.line(x, y, x + cos(t) * l, y + sin(t) * l, 1.3, `rgba(${c},.7)`) } }
})
sheet('asphalt', [6, 6], (g, b) => {
  b.fill('#8b8a88')
  b.blots(60, 30, 150, ['110,108,106', '150,148,144', '96,92,86'], 0.3)
  b.grain(16000, 1, 2.2, 70, 190, 0.3)
  for (let i = 0; i < 4; i++) b.box(b.r(0, 400), b.r(0, 400), b.r(40, 130), b.r(30, 90), 'rgba(74,72,70,.2)')
  for (let i = 0; i < 9; i++) b.crack(b.r(0, D), b.r(0, D), 22, 12, 0.5)
})
// Dressed tuff, every block of another shade. The colour comes from the house.
sheet('tuff', [4, 4], (g, b) => {
  b.fill('#8d8781')
  let row = 0
  for (let y = 0; y < D; y += 51.2, row++) for (let x = -(row % 2) * 48; x < D; x += 96) {
    const v = b.r(196, 250), w = x + 96 > D + 40 ? D - x : 94
    g.fillStyle = `rgb(${v},${v * b.r(0.955, 1)},${v * b.r(0.93, 0.99)})`
    g.fillRect(x, y, w, 49.4)
    if (x < 0) g.fillRect(x + D, y, w, 49.4)
  }
  b.grain(9000, 1, 3, 120, 250, 0.2)
  b.blots(40, 30, 130, ['120,110,100', '255,250,244'], 0.16)
  b.streaks(16, ['70,62,56'], 0.24, 0, [80, 400])
})
sheet('brick', [2, 2], (g, b) => {
  b.fill('#9c968c')
  for (let y = 0, r = 0; y < D; y += 32, r++) for (let x = -(r % 2) * 32; x < D; x += 64) {
    const v = b.r(178, 246)
    g.fillStyle = `rgb(${v},${v * 0.98},${v * 0.95})`
    g.fillRect(x, y, 60, 28)
    if (x < 0) g.fillRect(x + D, y, 60, 28)
  }
  b.grain(5000, 1, 2.4, 110, 240, 0.2)
  b.streaks(20, ['70,60,50'], 0.26, 0, [80, 420])
  b.blots(24, 40, 120, ['110,100,90'], 0.2)
})
// Tin in waves, upright.
sheet('tin', [2.4, 2.4], (g, b) => {
  b.fill('#dcdcdc')
  for (let x = 0; x < D; x += 32) {
    const q = g.createLinearGradient(x, 0, x + 32, 0)
    q.addColorStop(0, '#f4f4f4'), q.addColorStop(0.45, '#c2c2c2'), q.addColorStop(0.62, '#8c8c8c'), q.addColorStop(1, '#f4f4f4')
    g.fillStyle = q
    g.fillRect(x, 0, 32, D)
  }
  b.streaks(46, ['132,74,38', '96,58,34', '60,56,52'], 0.42, 0, [60, 500])
  b.blots(22, 20, 90, ['124,72,40', '240,240,240'], 0.26)
  b.box(0, 0, D, 5, 'rgba(50,46,42,.5)')
})
// Grey waves of old roof slate, and moss.
sheet('slate', [3, 3], (g, b) => {
  b.fill('#b4b2ac')
  for (let x = 0; x < D; x += 25.6) {
    const q = g.createLinearGradient(x, 0, x + 25.6, 0)
    q.addColorStop(0, 'rgba(255,255,250,.35)'), q.addColorStop(0.5, 'rgba(60,56,50,.38)'), q.addColorStop(1, 'rgba(255,255,250,.35)')
    g.fillStyle = q
    g.fillRect(x, 0, 25.6, D)
  }
  for (let y = 0; y < D; y += 170.7) b.box(0, y, D, 5, 'rgba(50,46,40,.55)')
  b.blots(70, 16, 90, ['86,84,60', '110,104,92', '216,212,200', '120,84,50'], 0.32)
  b.grain(3000, 1, 3, 80, 220, 0.25)
})
sheet('felt', [6, 6], (g, b) => {
  b.fill('#8e8c88')
  b.blots(80, 30, 140, ['70,68,66', '150,148,142', '112,104,92'], 0.32)
  for (let x = 0; x < D; x += 85.3) b.box(x, 0, 4, D, 'rgba(46,44,42,.5)')
  b.grain(5000, 1, 2.6, 70, 190, 0.25)
  for (let i = 0; i < 5; i++) b.box(b.r(0, 420), b.r(0, 420), b.r(30, 90), b.r(30, 90), 'rgba(60,58,56,.45)')
})
// One bay of a factory: a wide window of many small panes, some of them mended.
sheet('works', [6, 4.2], (g, b) => {
  sheets.tuff.draw(g, b)
  const glass = [], x0 = 46, y0 = 120, w = 420, h = 236
  b.box(x0 - 12, y0 - 14, w + 24, h + 28, '#8c867e')
  b.box(x0 - 16, y0 + h + 10, w + 32, 14, '#d8d2c6')
  b.box(x0, y0, w, h, '#3a3632')
  for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) {
    b.pane(glass, x0 + 5 + (i * (w - 5)) / 9, y0 + 5 + (j * (h - 5)) / 4, w / 9 - 6, h / 4 - 6, b.r(0, 10))
  }
  b.streaks(12, ['60,54,48'], 0.4, y0 + h + 20, [50, 130])
  return glass
})
// Flats of the seventies and eighties: a window, and a loggia. Two beside two, because no
// loggia is like the next: one is glazed, one is open, on one the washing dries.
sheet('flats', [12.8, 6], (g, b) => {
  b.fill('#d6d0c6')
  b.blots(40, 40, 140, ['150,140,128', '244,240,232'], 0.22)
  b.grain(5000, 1, 2.4, 130, 245, 0.2)
  const glass = []
  for (const [n, X, Y] of [[0, 0, 0], [1, 256, 0], [2, 0, 256], [3, 256, 256]]) {
    const box = (x, y, w, h, c) => b.box(X + x, Y + y, w, h, c), pane = (x, y, w, h, k) => b.pane(glass, X + x, Y + y, w, h, k)
    box(0, 0, 256, 5, '#8a8378'), box(0, 0, 3, 256, '#8f887c'), box(125, 0, 3, 256, '#8f887c')
    box(31, 64, 64, 107, '#efeae0'), pane(35, 69, 17, 98, 6), pane(55, 69, 36, 98, 6), box(28, 171, 70, 6, '#b9b2a4')
    if (n !== 2) box(102, 125, 18, 23, '#ecebe6'), box(104, 127, 14, 15, '#a9aaa8')
    const front = ['#b7a68e', '#c6beb0', '#8f9c98', '#a88f7c'][n]
    box(136, 20, 113, 230, '#4a443c')
    box(136, 159, 113, 91, front)
    if (n !== 1) for (let i = 0; i < 9; i++) box(138 + i * 12.5, 161, 1.5, 86, 'rgba(70,58,44,.55)')
    if (n === 1) { box(144, 24, 97, 135, '#2e2b28'), pane(150, 40, 34, 112, 10), box(136, 150, 113, 3, '#d6d2c8'); for (const [x, c] of [[146, '#a85a4e'], [166, '#e4e0d6'], [190, '#5c7088'], [214, '#d9d4c6']]) box(x, 122, 14, 40, c) }
    else { box(136, 20, 113, 139, ['#dcd8ce', 0, '#cfd4d6', '#e2dccd'][n]); for (let i = 0; i < 4; i++) pane(140 + i * 27, 26, 23, 128, i % 2 ? 14 : n * 3) }
  }
  b.streaks(18, ['80,70,58'], 0.28, 0, [140, 460])
  return glass
})
// Tuff houses: one window in its frame, a sill, a box that cools.
sheet('homes', [3.4, 3.1], (g, b) => {
  sheets.tuff.draw(g, b)
  const glass = []
  b.box(146, 104, 220, 292, '#b8aea2'), b.box(132, 392, 248, 20, '#e6ded0'), b.box(132, 412, 248, 6, 'rgba(40,34,28,.55)')
  b.box(160, 118, 192, 274, '#f0ece2')
  b.pane(glass, 170, 128, 78, 254, 8), b.pane(glass, 262, 128, 80, 90, 0), b.pane(glass, 262, 228, 80, 154, 8)
  b.box(396, 300, 84, 58, '#e9e8e2'), b.box(404, 308, 48, 42, '#8f908e'), b.streaks(4, ['60,50,40'], 0.3, 360, [60, 140])
  b.box(0, 494, D, 18, '#b0a698')
  return glass
})
// A shed: small windows high up, doors that were painted long ago.
sheet('shed', [5, 3.6], (g, b) => {
  sheets.brick.draw(g, b)
  const glass = []
  b.box(300, 90, 160, 96, '#4a4640')
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) b.pane(glass, 306 + i * 38, 96 + j * 44, 33, 39)
  b.box(60, 150, 150, 362, '#6a5a48'), b.box(68, 158, 64, 354, '#7d8b84'), b.box(138, 158, 64, 354, '#76847e')
  for (let y = 170; y < 500; y += 46) b.box(68, y, 134, 2, 'rgba(30,26,20,.5)')
  b.streaks(20, ['96,58,34'], 0.35, 150, [80, 340])
  return glass
})
// Shops of glass and pale panels.
sheet('glass', [5, 4], (g, b) => {
  b.fill('#dcdee0')
  const glass = []
  for (let i = 0; i < 4; i++) b.pane(glass, 5 + i * 128, 96, 118, 330, 0)
  b.box(0, 0, D, 90, '#d2d5d8'), b.box(0, 88, D, 5, '#7d8286'), b.box(0, 430, D, 82, '#a7abae')
  for (let i = 0; i < 4; i++) b.box(i * 128, 0, 3, 92, '#8d9296')
  b.blots(20, 40, 120, ['150,150,150'], 0.12)
  return glass
})
// Long-distance cars of today: grey above, red below, a white line between.
const coach = (top, low, stripe) => (g, b) => {
  b.fill(top)
  b.box(0, 250, D, 200, low), b.box(0, 244, D, 9, stripe), b.box(0, 450, D, 62, '#3b3a3a')
  for (let y = 262; y < 446; y += 15) b.box(0, y, D, 2, 'rgba(0,0,0,.18)'), b.box(0, y + 2, D, 2, 'rgba(255,255,255,.12)')
  const glass = []
  for (let i = 0; i < 11; i++) {
    const x = 47 + i * 38.4
    b.box(x - 2, 116, 28, 100, '#4b4c50')
    b.pane(glass, x, 120, 24, 92, i % 3 === 1 ? 26 : 0)
    if (i % 3 !== 2) b.box(x, 120, 7, 92, 'rgba(226,220,204,.75)'), b.box(x + 17, 120, 7, 92, 'rgba(226,220,204,.75)')
  }
  for (const x of [6, 478]) b.box(x, 96, 28, 344, 'rgba(0,0,0,.28)'), b.box(x + 2, 98, 24, 340, top), b.pane(glass, x + 6, 122, 16, 70)
  b.box(0, 0, D, 40, 'rgba(255,255,255,.12)')
  b.streaks(46, ['50,44,38', '96,80,62'], 0.32, 20, [120, 460])
  b.blots(20, 20, 90, ['80,70,58'], 0.14)
  return glass
}
sheet('coach', [24.5, 2.9], coach('#8f979e', '#a63230', '#e8e8e6'))
sheet('oldCoach', [24.5, 2.9], coach('#3e6488', '#345678', '#d8c67a'))
// Goods cars: ribs, a sliding door, chalk marks. Coloured by the car.
sheet('goods', [13.8, 2.8], (g, b) => {
  b.fill('#dedad6')
  for (let i = 0; i <= 14; i++) {
    const x = i * 36.57
    b.box(x - 4, 0, 9, D, 'rgba(255,255,255,.5)'), b.box(x + 5, 0, 5, D, 'rgba(0,0,0,.45)')
  }
  b.box(196, 26, 120, 470, '#d2ceca'), b.box(196, 26, 4, 470, 'rgba(0,0,0,.6)'), b.box(314, 26, 5, 470, 'rgba(0,0,0,.6)'), b.box(196, 24, 120, 4, 'rgba(0,0,0,.5)')
  for (let y = 80; y < 490; y += 82) b.box(200, y, 113, 3, 'rgba(0,0,0,.35)')
  b.box(0, 0, D, 14, 'rgba(0,0,0,.25)'), b.box(0, 488, D, 24, 'rgba(0,0,0,.4)')
  for (const [x, y, w] of [[60, 120, 70], [60, 160, 48], [360, 120, 62], [410, 330, 40]]) for (let k = 0; k < w; k += 9) b.box(x + k, y, 5, 16, 'rgba(255,255,255,.75)')
  b.streaks(60, ['100,56,30', '50,40,34'], 0.36, 0, [90, 500])
  b.blots(26, 20, 90, ['120,70,40', '60,50,44'], 0.2)
})
sheet('wood', [1.2, 1.2], (g, b) => {
  b.fill('#8a7c6c')
  for (let i = 0; i < 420; i++) b.box(b.r(-60, D), b.r(0, D), b.r(60, 420), b.r(1, 4), `rgba(${b.roll() < 0.5 ? '40,32,26' : '180,166,146'},.28)`)
  for (let i = 0; i < 12; i++) b.box(b.r(0, D), b.r(0, D), b.r(60, 240), 2.5, 'rgba(20,14,10,.6)')
})
// From here on the alpha is the shape itself.
const twig = (g, b, x, y, t, l, w, colour, tip, least = 7) => {
  if (l < least) return tip?.(x, y, t)
  const x1 = x + cos(t) * l, y1 = y + sin(t) * l
  b.line(x, y, x1, y1, w, colour)
  const n = b.roll() < 0.3 ? 3 : 2
  for (let i = 0; i < n; i++) twig(g, b, x1, y1, t + b.r(-0.62, 0.62), l * b.r(0.66, 0.86), max(1.1, w * 0.7), colour, tip, least)
}
const leaf = (g, b, colours, s0, s1) => (x, y) => {
  for (let i = 0; i < 5; i++) {
    const v = b.r(0.62, 1.2), c = colours[floor(b.roll() * colours.length)]
    g.fillStyle = `rgb(${c.map((k) => min(255, k * v) | 0)})`
    g.beginPath()
    g.ellipse(x + b.r(-15, 15), y + b.r(-15, 15), b.r(s0, s1), b.r(s0, s1) * 0.62, b.r(0, 3), 0, 2 * PI)
    g.fill()
  }
}
// A handful of boughs: round, with a ragged edge that never touches the border.
sheet('leaves', [1, 1], (g, b) => {
  const tip = leaf(g, b, [[92, 108, 56], [74, 92, 46], [118, 128, 70]], 6, 12)
  for (let i = 0; i < 9; i++) twig(g, b, 256, 270, (i / 9) * 6.28 + b.r(-0.3, 0.3), 46, 4, '#4a4030', tip, 14)
  for (let i = 0; i < 9; i++) {
    const t = (i / 9) * 6.28 + b.r(-0.3, 0.3), d = b.r(70, 150), x = 256 + cos(t) * d, y = 256 + sin(t) * d, s = b.r(44, 78)
    for (let k = 0; k < 26; k++) { const q = b.r(0, 6.28), e = b.r(0, 1) ** 0.6 * s; tip(x + cos(q) * e, y + sin(q) * e) }
  }
  for (let i = 0; i < 60; i++) { const t = b.r(0, 6.28), d = b.r(0, 1) ** 0.6 * 130; tip(256 + cos(t) * d, 256 + sin(t) * d) }
  return 'shape'
})
sheet('twigs', [1, 1], (g, b) => {
  for (let i = 0; i < 6; i++) twig(g, b, 256, 480, -PI / 2 + (i - 2.5) * 0.26 + b.r(-0.1, 0.1), 88, 4, ['#6b645e', '#59534e', '#7a736b'][i % 3], (x, y) => b.roll() < 0.05 && b.box(x - 3, y - 3, 6, 6, '#80705c'), 9)
  return 'shape'
})
sheet('grass', [1, 1], (g, b) => {
  for (let i = 0; i < 150; i++) {
    const x = b.r(70, 442), h = b.r(110, 440) * (1 - abs(x - 256) / 420), lean = b.r(-90, 90), v = b.r(0.6, 1.2)
    g.strokeStyle = `rgb(${[152, 146, 124].map((k) => min(255, k * v) | 0)})`
    g.lineWidth = b.r(2, 5)
    g.beginPath()
    g.moveTo(x, D)
    g.quadraticCurveTo(x + lean * 0.2, D - h * 0.6, x + lean, D - h)
    g.stroke()
    if (i % 7 === 0) b.box(x + lean - 4, D - h - 8, 9, 18, '#8a7244')
  }
  return 'shape'
})
// A whole tree for the distance, bare and with leaves.
const far = (leafy) => (g, b) => {
  const tip = leaf(g, b, [[88, 104, 54], [70, 88, 44], [112, 122, 66]], 8, 15)
  twig(g, b, 256, 512, -PI / 2, 116, 15, '#4c4238', leafy ? tip : null, leafy ? 26 : 9)
  twig(g, b, 256, 470, -PI / 2 - 0.35, 104, 9, '#4c4238', leafy ? tip : null, leafy ? 26 : 9)
  twig(g, b, 256, 450, -PI / 2 + 0.4, 100, 9, '#574a3e', leafy ? tip : null, leafy ? 26 : 9)
  if (leafy) for (let i = 0; i < 13; i++) {
    // The crown is made of clumps, with sky between them.
    const t = i * 2.4, d = i < 4 ? 0.3 : 0.78, x = 256 + cos(t) * d * 158, y = 212 + sin(t) * d * 150, s = b.r(48, 78)
    for (let k = 0; k < 24; k++) { const q = b.r(0, 6.28), e = b.r(0, 1) ** 0.6 * s; tip(x + cos(q) * e, y + sin(q) * e) }
  }
  return 'shape'
}
sheet('tree', [1, 1], far(true))
sheet('bareTree', [1, 1], far(false))
sheet('mesh', [1, 1], (g, b) => {
  for (let i = -D; i <= D; i += 64) b.line(i, 0, i + D, D, 5, '#8f918e'), b.line(i + D, 0, i, D, 5, '#8f918e')
  return 'shape'
})
// Lattice of a steel mast: posts at both edges and a zigzag between them.
sheet('lattice', [1, 1], (g, b) => {
  const c = '#7a6a60'
  b.box(0, 0, 58, D, c), b.box(D - 58, 0, 58, D, c), b.box(0, 0, D, 40, c)
  b.line(20, 20, D - 20, 256, 44, c), b.line(D - 20, 256, 20, D - 10, 44, c)
  for (let i = 0; i < 40; i++) b.box(b.r(0, D), b.r(0, D), 9, 9, 'rgba(0,0,0,.0)')
  return 'shape'
})

export const layers = order.length, names = order
// Paints the stack. One picture at each call of next(), until it says that it is done.
export function paintedStack(phone) {
  const size = phone ? 256 : 512, data = new Uint8Array(size * size * 4 * layers)
  const map = new T.DataArrayTexture(data, size, size, layers)
  map.format = T.RGBAFormat
  map.type = T.UnsignedByteType
  map.colorSpace = T.SRGBColorSpace
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.anisotropy = phone ? 2 : 8
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d', { willReadFrequently: true })
  g.scale(size / D, size / D)
  let n = 0
  function next() {
    if (n >= layers) return false
    const { draw } = sheets[order[n]]
    g.clearRect(0, 0, D, D)
    const kind = draw(g, brush(g, 11 + n * 7)), { data: dots } = g.getImageData(0, 0, size, size), base = n * size * size * 4
    // The first row of a picture for the graphics chip is the lowest one.
    for (let y = 0; y < size; y++) data.set(dots.subarray((size - 1 - y) * size * 4, (size - y) * size * 4), base + y * size * 4)
    if (kind === 'shape') {
      // What is empty takes the colour of its neighbourhood, or edges would turn dark.
      let r = 0, h = 0, l = 0, m = 0
      for (let i = base; i < base + size * size * 4; i += 4) if (data[i + 3] > 128) (r += data[i]), (h += data[i + 1]), (l += data[i + 2]), m++
      for (let i = base; i < base + size * size * 4; i += 4) if (data[i + 3] < 128) (data[i] = r / m), (data[i + 1] = h / m), (data[i + 2] = l / m)
    } else {
      for (let i = base + 3; i < base + size * size * 4; i += 4) data[i] = 0
      const k = size / D
      if (Array.isArray(kind)) for (const [x, y, w, d] of kind)
        for (let j = floor(y * k); j < (y + d) * k; j++) for (let i = floor(x * k); i < (x + w) * k; i++) data[base + ((size - 1 - j) * size + i) * 4 + 3] = 255
    }
    // Each picture goes to the graphics chip by itself: all of them at once would be felt.
    map.addLayerUpdate(n++)
    map.needsUpdate = true
    return n < layers
  }
  return { map, next, get done() { return n >= layers } }
}
export const metres = Object.values(sheets).map((q) => q.size)
