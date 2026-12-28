// What stands in the shops of the city, drawn here by code. One picture holds 24
// rooms (rows 0 to 2: the wall at the back, 2.9 m high), what is on show right
// behind the glass (rows 3 to 5, 2 m high, see-through around the goods) and in
// its last field the paper that hangs on doors: hours, posters, a cash machine.
// Below stands the plain word for every kind of shop, white, for letters on glass.
import * as T from 'three'
import { paint } from './engine.js'
import { kinds, words } from './shopKinds.js'
import { across, cell, down, papers } from './shopCodes.js'

// The dice of the painter. The same shop looks the same on every visit.
function dice(seed) {
  let n = seed * 7919 + 13
  return (lo = 0, hi = 1) => {
    n = (n * 48271) % 2147483647
    return lo + (n / 2147483647) * (hi - lo)
  }
}
const from = (list, k) => list[Math.floor(k * list.length) % list.length]

function brush(c, r) {
  const o = {
    c,
    r,
    box(x, y, w, h, col) {
      c.fillStyle = col
      c.fillRect(x, y, w, h)
    },
    fall(x, y, w, h, ...stops) {
      const g = c.createLinearGradient(0, y, 0, y + h)
      stops.forEach((col, i) => g.addColorStop(i / (stops.length - 1), col))
      o.box(x, y, w, h, g)
    },
    // A round thing seen from the side: bottle, vase, stool, column.
    tube(x, y, w, h, col) {
      o.box(x, y, w, h, col)
      const g = c.createLinearGradient(x, 0, x + w, 0)
      g.addColorStop(0, 'rgba(0,0,0,.42)')
      g.addColorStop(0.3, 'rgba(255,255,255,.22)')
      g.addColorStop(0.55, 'rgba(255,255,255,0)')
      g.addColorStop(1, 'rgba(0,0,0,.5)')
      o.box(x, y, w, h, g)
    },
    oval(x, y, a, b, col, turn = 0) {
      c.fillStyle = col
      c.beginPath()
      c.ellipse(x, y, a, b, turn, 0, Math.PI * 2)
      c.fill()
    },
    shape(col, ...p) {
      c.fillStyle = col
      c.beginPath()
      for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1])
      c.closePath()
      c.fill()
    },
    line(col, w, ...p) {
      c.strokeStyle = col
      c.lineWidth = w
      c.beginPath()
      for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1])
      c.stroke()
    },
    glow(x, y, a, col = 'rgba(255,236,200,') {
      const g = c.createRadialGradient(x, y, 0, x, y, a)
      g.addColorStop(0, col + '.95)')
      g.addColorStop(0.25, col + '.45)')
      g.addColorStop(1, col + '0)')
      c.fillStyle = g
      c.fillRect(x - a, y - a, a * 2, a * 2)
    },
    // A wall that is lighter where the lamps hang, and a board along its foot.
    wall(col, foot = 'rgba(0,0,0,.35)') {
      o.box(0, 0, 290, 290, col)
      o.fall(0, 0, 290, 290, 'rgba(255,255,255,.2)', 'rgba(255,255,255,.04)', 'rgba(0,0,0,.34)')
      o.box(0, 280, 290, 10, foot)
    },
    // Shelves with their shadow. goods(x, y, room) is called along every board.
    shelves(x, y, w, rows, step, board, goods, deep = 'rgba(0,0,0,.4)') {
      for (let j = 0; j < rows; j++) {
        const top = y + j * step
        o.fall(x, top, w, step, deep, 'rgba(0,0,0,.05)')
        goods(x + 2, top + step - 4, w - 4, step - 7, j)
        o.box(x, top + step - 4, w, 4, board)
        o.box(x, top + step - 4, w, 1.2, 'rgba(255,255,255,.35)')
      }
    },
    // Things of the same family side by side.
    row(x, y, w, h, colours, wide, draw) {
      let u = x,
        col = colours[0],
        left = 0
      while (u < x + w - wide[0]) {
        if (left-- <= 0) {
          col = from(colours, r())
          left = Math.floor(r(2, 6))
        }
        const l = Math.min(r(wide[0], wide[1]), x + w - u)
        draw(u, y, l, h, col)
        u += l + 0.8
      }
    },
    can(u, y, l, h, col) {
      const k = h * r(0.62, 0.95)
      o.tube(u, y - k, l, k, col)
      o.box(u, y - k * 0.72, l, k * 0.34, 'rgba(255,250,235,.62)')
    },
    pack(u, y, l, h, col) {
      const k = h * r(0.55, 0.96)
      o.box(u, y - k, l, k, col)
      o.box(u + l * 0.16, y - k * 0.82, l * 0.68, k * 0.3, 'rgba(255,255,255,.72)')
      o.box(u + l - 1, y - k, 1, k, 'rgba(0,0,0,.35)')
    },
    bottle(u, y, l, h, col) {
      const k = h * r(0.86, 0.98),
        w = l * 0.86
      o.tube(u, y - k * 0.66, w, k * 0.66, col)
      o.tube(u + w * 0.32, y - k, w * 0.36, k * 0.4, col)
      o.shape(col, u, y - k * 0.64, u + w * 0.32, y - k * 0.8, u + w * 0.68, y - k * 0.8, u + w, y - k * 0.64)
      o.box(u, y - k * 0.5, w, k * 0.26, 'rgba(240,232,212,.88)')
      o.box(u + w * 0.32, y - k, w * 0.36, k * 0.12, from(['#8d2a28', '#c9a24b', '#1e1e1e'], r()))
    },
    lamp(x, drop, w = 13, col = '#26231f') {
      o.line('#26231f', 1.2, x, 0, x, drop)
      o.shape(col, x - 3, drop, x + 3, drop, x + w, drop + w * 0.9, x - w, drop + w * 0.9)
      o.glow(x, drop + w, w * 2.6)
      o.oval(x, drop + w * 0.92, w * 0.82, 2.4, '#fff3d6')
    },
    chair(x, y, col = '#4a3226', s = 1) {
      const p = (a, b, w, h) => o.box(x + a * s, y + b * s, w * s, h * s, col)
      p(-19, -47, 38, 5)
      p(-18, -43, 4, 43)
      p(14, -43, 4, 43)
      p(-19, -88, 4, 44)
      p(15, -88, 4, 44)
      p(-19, -88, 38, 7)
      p(-19, -72, 38, 4)
    },
    table(x, y, w, top, leg = '#2b2926') {
      o.box(x - 3, y - 72, 6, 70, leg)
      o.box(x - 20, y - 4, 40, 4, leg)
      o.box(x - w / 2, y - 76, w, 5, top)
      o.box(x - w / 2, y - 76, w, 1.5, 'rgba(255,255,255,.45)')
    },
    plant(x, y, h, pot = '#b9b1a4') {
      o.tube(x - 13, y - 26, 26, 26, pot)
      for (let i = 0; i < 34; i++) {
        const a = r(-1.25, 1.25),
          l = r(0.4, 1) * (h - 24)
        o.oval(x + Math.sin(a) * l * 0.42, y - 26 - Math.cos(a) * l * 0.86, r(4, 8), r(8, 17), from(['#2f5130', '#46713c', '#5c8a49', '#26422a'], r()), a)
      }
    },
    // A figure in a coat or a shirt and trousers, as shop windows show them.
    dummy(x, y, h, top, low, skirt) {
      const s = h / 180,
        p = (col, ...q) => o.shape(col, ...q.map((v, i) => (i % 2 ? y + v * s : x + v * s)))
      const skin = '#d9d2c6'
      o.oval(x, y - 166 * s, 9 * s, 12 * s, skin)
      o.box(x - 4 * s, y - 156 * s, 8 * s, 12 * s, '#bfb7aa')
      if (skirt) p(low, -17, -98, 17, -98, 27, -42, -27, -42)
      else {
        p(low, -18, -98, 0, -98, -2, -5, -14, -5)
        p(low, 0, -98, 18, -98, 14, -5, 3, -5)
        o.box(x - 0.8, y - 92 * s, 1.8, 84 * s, 'rgba(0,0,0,.4)')
      }
      if (skirt) {
        p(skin, -13, -42, -5, -42, -6, -4, -11, -4)
        p(skin, 5, -42, 13, -42, 11, -4, 6, -4)
      }
      p(top, -10, -148, 10, -148, 24, -140, 21, -88, 19, -82, -19, -82, -21, -88, -24, -140)
      p(top, -24, -140, -30, -100, -27, -78, -20, -80, -21, -110)
      p(top, 24, -140, 30, -100, 27, -78, 20, -80, 21, -110)
      p('rgba(0,0,0,.28)', 8, -146, 24, -140, 30, -100, 27, -78, 19, -82, 12, -84)
      p('rgba(255,255,255,.2)', -10, -148, -24, -140, -27, -110, -18, -108)
      p(skin, -5, -148, 5, -148, 0, -132)
      o.box(x - 20 * s, y - 5, 40 * s, 5, '#8f8a82')
    },
    shoe(x, y, l, col, heel) {
      o.shape(col, x, y - l * 0.42, x + l * 0.3, y - l * 0.4, x + l * 0.62, y - l * 0.2, x + l, y - l * 0.1, x + l, y - 1, x, y - 1)
      o.shape('rgba(255,255,255,.26)', x + l * 0.3, y - l * 0.38, x + l * 0.62, y - l * 0.19, x + l * 0.5, y - l * 0.12)
      o.box(x, y - 2, l, 2, heel ? '#1d1a18' : '#e8e4da')
      if (heel) o.box(x, y - 2, 2, 4, '#1d1a18')
    },
    bag(x, y, w, h, col) {
      c.strokeStyle = col
      c.lineWidth = 2.6
      c.beginPath()
      c.ellipse(x + w / 2, y - h, w * 0.27, h * 0.42, 0, Math.PI, 0)
      c.stroke()
      o.shape(col, x + w * 0.07, y - h, x + w * 0.93, y - h, x + w, y, x, y)
      o.shape('rgba(255,255,255,.2)', x + w * 0.07, y - h, x + w * 0.93, y - h, x + w * 0.95, y - h * 0.72, x + w * 0.05, y - h * 0.72)
      o.box(x + w * 0.42, y - h * 0.72, w * 0.16, 4, '#d2b368')
    },
    bloom(x, y, h, col) {
      o.line('#3c6435', 1.6, x, y, x + r(-3, 3), y - h)
      o.oval(x, y - h * 0.5, 3, 9, '#4b7a3d', r(-1, 1))
      const R = r(4, 7)
      for (let i = 0; i < 5; i++) o.oval(x + Math.cos(i * 1.26) * R * 0.55, y - h + Math.sin(i * 1.26) * R * 0.55, R * 0.62, R * 0.62, col)
      o.oval(x, y - h, R * 0.34, R * 0.34, 'rgba(60,20,20,.45)')
    },
    lines(x, y, w, n, step, col = 'rgba(40,40,44,.7)', thick = 1.4) {
      for (let i = 0; i < n; i++) o.box(x, y + i * step, w * r(0.45, 1), thick, col)
    },
    loaf(x, y, l, col = '#b9793a') {
      o.oval(x + l / 2, y - l * 0.2, l / 2, l * 0.24, col)
      o.oval(x + l / 2, y - l * 0.27, l * 0.38, l * 0.11, 'rgba(255,220,160,.35)')
      for (let i = 1; i < 4; i++) o.line('rgba(110,60,20,.6)', 1.2, x + l * i * 0.24, y - l * 0.36, x + l * (i * 0.24 + 0.08), y - l * 0.14)
    },
    fruit(x, y, w, h, col) {
      for (let j = 0; j < 3; j++) for (let i = 0; i < 7; i++) {
        const u = x + (i + 0.5) * (w / 7) + r(-1, 1),
          v = y - 3 - j * h * 0.26
        o.oval(u, v, w / 13, w / 13.5, col)
        o.oval(u - 1, v - 1.4, w / 34, w / 36, 'rgba(255,255,255,.45)')
      }
    },
  }
  return o
}

const food = ['#c23b2e', '#e2a12f', '#3d7a45', '#2f5d9b', '#e9e1cf', '#7a3a7c', '#d96a2b', '#b9282f', '#f0d04c', '#4a9aa8']
const wool = ['#2b2d38', '#8c8478', '#b8a88c', '#6d2f33', '#3f4a3b', '#d8d2c6', '#1f1f22', '#a5653a', '#53627e']
const green = ['#22301f', '#2a2118', '#3b1a1c', '#1c2b2b', '#4d5a33']
const cloth = (o, x, y, w, h, colours) => {
  // Clothes on a rail: narrow shoulders seen from the side.
  o.box(x, y, w, 2.6, '#c2bdb2')
  o.row(x + 2, y + 4, w - 4, h, colours, [3.4, 6.5], (u, v, l, k, col) => {
    const long = k * o.r(0.62, 1)
    o.shape(col, u + l * 0.3, v, u + l * 0.7, v, u + l, v + 9, u + l * 0.96, v + long, u, v + long, u, v + 9)
    o.box(u, v + 9, 1, long - 9, 'rgba(255,255,255,.18)')
    o.box(u + l - 1.3, v + 9, 1.3, long - 9, 'rgba(0,0,0,.45)')
  })
}
const counter = (o, x, w, y, col, top = '#d9d4c9') => {
  o.box(x, y, w, 280 - y, col)
  o.fall(x, y, w, 280 - y, 'rgba(255,255,255,.12)', 'rgba(0,0,0,.4)')
  o.box(x - 3, y - 5, w + 6, 6, top)
}

// The wall at the back, 290 units wide and high, the floor is at 290.
const backs = {
  coffee(o) {
    o.wall('#7d8c86')
    for (let j = 0; j < 9; j++) for (let i = 0; i < 16; i++) o.box(i * 19 - (j % 2) * 9, 70 + j * 9, 17.6, 7.6, 'rgba(255,255,255,' + o.r(0.08, 0.2) + ')')
    o.box(26, 34, 116, 62, '#201f1d')
    o.lines(34, 42, 44, 7, 7, 'rgba(238,232,215,.75)', 1.8)
    o.lines(88, 42, 44, 7, 7, 'rgba(238,232,215,.75)', 1.8)
    o.shelves(160, 58, 118, 2, 34, '#8c6239', (x, y, w, h) => o.row(x, y, w, h * 0.72, ['#efeae0', '#d9d3c6', '#b88a57', '#4b3527'], [8, 12], o.can))
    counter(o, 14, 262, 178, '#6d4a2f')
    for (let i = 0; i < 22; i++) o.box(18 + i * 12, 186, 1.6, 90, 'rgba(0,0,0,.35)')
    o.fall(44, 134, 74, 40, '#dcdcda', '#8a8b8c', '#4a4b4e')
    o.box(48, 152, 66, 12, '#26282a')
    for (const x of [58, 82, 104]) o.box(x - 4, 164, 8, 4, '#1c1c1c')
    for (let i = 0; i < 6; i++) o.box(50 + i * 11, 126, 8, 8, '#f0ece4')
    o.tube(128, 128, 15, 46, '#2f2f31')
    o.shape('#5b4632', 126, 110, 145, 110, 141, 130, 130, 130)
    o.box(164, 138, 86, 36, 'rgba(200,215,220,.5)')
    for (let i = 0; i < 7; i++) o.loaf(167 + i * 11.6, 171, 11, from(['#b9793a', '#d6a35b', '#7b4526', '#e9cfa0'], o.r()))
    for (let i = 0; i < 5; i++) o.loaf(170 + i * 15, 154, 12, from(['#c78746', '#e2c18a', '#8a3b34'], o.r()))
    for (const x of [58, 145, 232]) o.lamp(x, 26)
  },
  bakery(o) {
    o.wall('#d9c7a8')
    o.shelves(12, 46, 266, 4, 32, '#9c7142', (x, y, w, h, j) => {
      for (let u = x; u < x + w - 20; ) {
        const l = [13, 24, 30, 21][j] * o.r(0.9, 1.1)
        if (j === 0) o.box(u + 3, y - h, 5, h, '#c98f4c'), o.box(u + 4, y - h, 1.4, h, 'rgba(255,230,180,.5)')
        else o.loaf(u, y, l, from(['#b9793a', '#a7642c', '#cf9650', '#8a4f25'], o.r()))
        u += l + 1.5
      }
    })
    counter(o, 0, 290, 196, '#b08a5c', '#f0ebe0')
    o.box(20, 176, 250, 20, 'rgba(225,235,238,.55)')
    for (let i = 0; i < 15; i++) o.loaf(24 + i * 16.2, 194, 15, from(['#d6a35b', '#c78746', '#e9cfa0', '#93562b'], o.r()))
    for (const x of [70, 145, 220]) o.lamp(x, 18, 14, '#d8d2c4')
  },
  sweets(o) {
    o.wall('#ead9d2')
    o.shelves(18, 40, 254, 3, 38, '#ffffff', (x, y, w, h) =>
      o.row(x, y, w, h, ['#c23b57', '#e8b7c0', '#5b2e24', '#d9b25a', '#f4efe6', '#7a4a9a', '#c0392f'], [14, 26], (u, v, l, k, col) => {
        const t = k * o.r(0.35, 0.8)
        o.box(u, v - t, l, t, col)
        o.box(u + l / 2 - 1.5, v - t, 3, t, 'rgba(255,240,200,.75)')
        o.box(u, v - t * 0.6, l, 3, 'rgba(255,240,200,.75)')
      }))
    counter(o, 8, 274, 232, '#f1ece6', '#ffffff')
    o.box(8, 168, 274, 64, 'rgba(235,242,246,.65)')
    for (const [y, n] of [[198, 17], [229, 13]])
      for (let i = 0; i < n; i++) {
        const l = 258 / n,
          x = 16 + i * l,
          col = from(['#f2d8c4', '#7b4130', '#e59aa8', '#f6edda', '#b7322f', '#cfd69a'], o.r())
        o.box(x, y - l * 0.62, l * 0.82, l * 0.62, col)
        o.box(x, y - l * 0.68, l * 0.82, l * 0.2, '#fbf6ee')
        o.oval(x + l * 0.4, y - l * 0.74, 2.6, 2.6, '#c1262c')
      }
    o.box(8, 199, 274, 2, '#ffffff')
    for (const x of [52, 145, 238]) o.lamp(x, 16, 15, '#c9a55a')
  },
  snack(o) {
    o.wall('#b9b4a8')
    o.box(0, 0, 290, 92, '#3a3a3c')
    for (let i = 0; i < 5; i++) {
      const x = 7 + i * 56
      o.fall(x, 38, 52, 46, '#fff7e2', '#f3d9a4')
      const col = from(['#b5562a', '#c98a3c', '#8c2f22', '#d9a24a'], o.r())
      o.oval(x + 17, 60, 12, 9, col)
      o.oval(x + 17, 56, 10, 4, '#6f9b45')
      o.lines(x + 33, 46, 15, 5, 6, 'rgba(60,40,30,.75)')
      o.box(x + 33, 76, 12, 4, '#c0392b')
    }
    o.box(0, 92, 290, 96, '#8f8c86')
    for (let j = 0; j < 7; j++) o.box(0, 96 + j * 13, 290, 1, 'rgba(0,0,0,.25)')
    // Meat on the spit, two of them
    for (const x of [70, 116]) {
      o.shape('#8d4f29', x - 15, 104, x + 15, 104, x + 8, 168, x - 8, 168)
      for (let i = 0; i < 9; i++) o.box(x - 14 + i * 0.7, 106 + i * 6.6, 28 - i * 1.5, 1.6, i % 2 ? '#5e2f17' : '#c07c46')
      o.glow(x + 22, 136, 20, 'rgba(255,130,50,')
    }
    o.box(172, 112, 84, 58, '#d5d5d2')
    o.box(178, 118, 34, 46, '#4b4d50')
    o.box(218, 118, 32, 46, '#4b4d50')
    counter(o, 0, 290, 186, '#b3402c', '#e2e0da')
    o.box(26, 168, 26, 16, '#2b2d30')
    o.box(150, 166, 110, 18, 'rgba(225,235,238,.55)')
    for (let i = 0; i < 9; i++) o.oval(158 + i * 12, 180, 5, 3.6, from(['#c23b2e', '#5f9a3c', '#e9d9a8', '#8b4b7a'], o.r()))
  },
  restaurant(o) {
    o.wall('#8a6a55')
    o.box(0, 170, 290, 110, '#4f3527')
    for (let i = 0; i < 10; i++) o.box(i * 30 + 2, 176, 26, 98, 'rgba(255,255,255,.05)')
    o.box(0, 168, 290, 4, '#b08a5c')
    for (const [x, y, w, h] of [[24, 62, 60, 44], [108, 54, 38, 56], [170, 64, 92, 42]]) {
      o.box(x - 3, y - 3, w + 6, h + 6, '#2a1f18')
      o.fall(x, y, w, h, from(['#c9b48c', '#90a6a8', '#c98d5c'], o.r()), from(['#6f7d57', '#7a5a44', '#56707c'], o.r()))
      o.shape('rgba(240,240,240,.75)', x + w * 0.2, y + h * 0.62, x + w * 0.42, y + h * 0.25, x + w * 0.66, y + h * 0.62)
    }
    for (const x of [52, 150, 244]) {
      o.chair(x - 36, 280, '#3a281f')
      o.chair(x + 36, 280, '#3a281f')
      o.shape('#ece6da', x - 34, 204, x + 34, 204, x + 38, 256, x - 38, 256)
      o.shape('rgba(0,0,0,.18)', x + 6, 204, x + 34, 204, x + 38, 256, x + 12, 256)
      for (const s of [-16, 14]) o.line('rgba(255,255,255,.8)', 1.4, x + s, 204, x + s, 196, x + s - 4, 186, x + s + 4, 186, x + s, 196)
      o.oval(x, 200, 3, 5, '#ffcf87')
    }
    for (const x of [52, 150, 244]) o.lamp(x, 58, 16, '#7d2f28')
  },
  pub(o) {
    o.wall('#3b2a22')
    o.box(20, 38, 250, 116, '#1f1612')
    o.fall(24, 42, 242, 108, 'rgba(255,190,100,.55)', 'rgba(255,160,70,.3)')
    o.shelves(24, 42, 242, 3, 36, '#6b472b', (x, y, w, h) => o.row(x, y, w, h, ['#3d5a34', '#9a5a22', '#d8d4c6', '#5b2a1c', '#c98a2e', '#26313a'], [6, 9], o.bottle), 'rgba(0,0,0,.1)')
    counter(o, 0, 290, 184, '#4a2e1d', '#8a5a34')
    for (let i = 0; i < 9; i++) o.box(6 + i * 32, 192, 27, 82, 'rgba(0,0,0,.22)')
    o.tube(120, 150, 9, 30, '#d0b264')
    o.box(104, 146, 42, 8, '#d0b264')
    for (const x of [108, 124, 140]) o.box(x, 136, 4, 12, '#1a1a1a')
    for (const x of [40, 92, 190, 240]) {
      o.tube(x - 12, 206, 24, 6, '#7a2e24')
      o.box(x - 1.6, 212, 3.2, 66, '#1b1a19')
      o.box(x - 11, 250, 22, 2.4, '#1b1a19')
    }
    for (const x of [50, 145, 240]) o.lamp(x, 22, 12, '#2c4a38')
  },
  wine(o) {
    o.wall('#a88f74')
    for (let k = 0; k < 2; k++) {
      const x = 10 + k * 140
      o.box(x, 34, 130, 246, '#5a3c26')
      for (let j = 0; j < 6; j++) for (let i = 0; i < 3; i++) {
        const u = x + 5 + i * 41.5,
          v = 40 + j * 40
        o.box(u, v, 38, 36, '#24170f')
        for (let a = 0; a < 5; a++) for (let b = 0; b < 4; b++) {
          const X = u + 5 + a * 7.2,
            Y = v + 32 - b * 7.4
          if (o.r() < 0.12) continue
          o.oval(X, Y, 3.2, 3.2, from(['#33452b', '#3f1519', '#22281c', '#5b3a1b'], o.r()))
          o.oval(X, Y, 1.5, 1.5, from(['#8d2a28', '#c9a24b', '#111'], o.r()))
        }
      }
    }
    for (const x of [75, 215]) o.glow(x, 22, 60)
  },
  grocery(o) {
    o.wall('#d6d3c9')
    o.shelves(4, 44, 206, 6, 39, '#dcd9d0', (x, y, w, h, j) => o.row(x, y, w, h, food, j % 2 ? [6, 10] : [9, 15], [o.can, o.pack, o.bottle][j % 3]))
    for (const x of [4, 72, 141, 208]) o.box(x, 44, 3, 236, '#8f8c84')
    for (let j = 0; j < 6; j++) for (let i = 0; i < 16; i++) o.box(10 + i * 12.6, 79.6 + j * 39, 7, 3, o.r() < 0.25 ? '#f4d13c' : '#ffffff')
    // Drinks behind glass doors
    o.box(216, 40, 72, 240, '#cfd6d8')
    o.fall(221, 58, 62, 216, '#eaf6fa', '#b4d3df')
    o.shelves(221, 58, 62, 5, 43, '#8fa4ad', (x, y, w, h) => o.row(x, y, w, h * 0.9, ['#b9282f', '#2b7a3a', '#e88a24', '#2f5d9b', '#e8e4da', '#3a2417'], [6, 7.5], o.bottle), 'rgba(0,0,0,.05)')
    o.box(251, 58, 3, 216, '#7c8488')
    o.box(216, 40, 72, 16, '#2f6fa8')
  },
  produce(o) {
    o.wall('#c9c2ae')
    o.shelves(6, 40, 278, 2, 40, '#9c7142', (x, y, w, h) => o.row(x, y, w, h * 0.9, ['#b8692a', '#d8b04a', '#7a2a24', '#e6dcc0', '#66803c'], [9, 14], o.can))
    const crops = ['#c22e2a', '#e8932a', '#7fa03a', '#e4c33a', '#7a2f4c', '#4f7a34', '#d9572e', '#b9b13e']
    for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) {
      const x = 4 + i * 48 - j * 1,
        y = 160 + j * 38
      o.box(x, y - 6, 45, 22, '#a57b4a')
      o.box(x, y - 6, 45, 3, '#d1a56c')
      o.fruit(x + 2, y - 5, 41, 26, crops[(i * 3 + j * 5) % 8])
      o.box(x + 15, y + 1, 15, 10, '#fbf6e8')
      o.lines(x + 17, y + 4, 11, 2, 3, 'rgba(180,30,30,.8)')
    }
    for (const x of [70, 215]) o.lamp(x, 10, 15, '#3d6b45')
  },
  pharmacy(o) {
    o.wall('#eef2ef')
    o.shelves(4, 40, 282, 4, 33, '#ffffff', (x, y, w, h) =>
      o.row(x, y, w, h, ['#ffffff', '#cfe4ee', '#8fc7b4', '#f3e3c2', '#e6b9c0', '#6f9fcb', '#e9eef0', '#4a9a78'], [7, 13], (u, v, l, k, col) => {
        const t = k * o.r(0.4, 0.9)
        o.box(u, v - t, l, t, col)
        o.box(u, v - t * 0.45, l, 2.6, from(['#1f8f5f', '#2d6fb0', '#c8323a', '#e08b2a'], o.r()))
        o.box(u + l - 0.8, v - t, 0.8, t, 'rgba(0,0,0,.3)')
      }), 'rgba(40,80,70,.28)')
    for (const x of [4, 74, 144, 214, 283]) o.box(x, 40, 3, 134, '#d2dcd7')
    o.box(0, 14, 290, 22, '#1c8c5a')
    o.box(133, 8, 24, 34, '#ffffff')
    o.box(141, 12, 8, 26, '#1c8c5a')
    o.box(136, 21, 18, 8, '#1c8c5a')
    counter(o, 0, 290, 200, '#f2f5f3', '#cfe6da')
    o.box(0, 224, 290, 5, '#1c8c5a')
    for (const x of [44, 214]) {
      o.box(x, 172, 32, 24, '#26292b')
      o.box(x + 13, 194, 6, 6, '#26292b')
    }
    o.row(90, 200, 104, 18, ['#ffffff', '#8fc7b4', '#e6b9c0', '#6f9fcb'], [8, 13], o.pack)
  },
  clothes(o) {
    o.wall('#cfc8bc')
    o.box(8, 40, 274, 3, '#a59f93')
    cloth(o, 12, 58, 82, 92, ['#c9a27c', '#ece5d8', '#7a2f36', '#2c2d33', '#b7b0a2', '#96744f', '#d8c3b4'])
    cloth(o, 12, 164, 82, 88, wool)
    cloth(o, 196, 58, 84, 92, ['#2c2d33', '#6d7d8c', '#e7e0d2', '#b06a4a', '#3b4a40'])
    cloth(o, 196, 164, 84, 88, ['#ece5d8', '#9a5a63', '#c9b79a', '#30323a', '#718089'])
    o.fall(108, 46, 74, 206, '#e6eaec', '#9aa3a6')
    o.box(106, 44, 78, 3, '#6b665d')
    o.box(106, 44, 3, 210, '#6b665d')
    o.box(181, 44, 3, 210, '#6b665d')
    o.box(98, 226, 94, 54, '#b49a78')
    for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) o.box(102 + i * 18, 219 - j * 6, 16, 5.4, from(wool, o.r()))
    for (let i = 0; i < 6; i++) o.glow(28 + i * 47, 6, 26)
  },
  menswear(o) {
    o.wall('#5a4a3e')
    o.shelves(100, 44, 90, 5, 30, '#8c6a48', (x, y, w, h) => {
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) o.box(x + 1 + i * 21.5, y - 5.4 - j * 5.4, 19, 4.6, from(['#e9e6de', '#a9bccd', '#5a6c88', '#d8c7b0', '#33384a', '#c9a9a0'], o.r()))
    })
    counter(o, 96, 98, 214, '#6d4a2f', '#a4774b')
    o.row(102, 209, 86, 9, ['#7a2f36', '#2b3a5a', '#8c7a3a', '#3f4a3b'], [6, 9], (u, v, l, k, col) => o.box(u, v - 4, l, 4, col))
    cloth(o, 8, 54, 80, 100, ['#2b2d38', '#3b4152', '#6b6a68', '#222226', '#8c8478'])
    cloth(o, 8, 168, 80, 86, ['#4a4d58', '#2b2d38', '#a59a86'])
    cloth(o, 202, 54, 80, 100, ['#1f1f22', '#53627e', '#7a746a', '#2b2d38'])
    cloth(o, 202, 168, 80, 86, ['#8c8478', '#2b2d38', '#6d5a45'])
    for (let i = 0; i < 5; i++) o.glow(30 + i * 57, 8, 28)
  },
  shoes(o) {
    o.wall('#d4cdc2')
    for (let k = 0; k < 3; k++)
      o.shelves(6 + k * 95, 42, 88, 6, 34, '#f3efe6', (x, y) => {
        for (let i = 0; i < 4; i++) {
          const col = from(['#1f1d1c', '#6b4023', '#9a6a3c', '#e9e4da', '#7a2a2c', '#30405a', '#b8a58a'], o.r())
          o.shoe(x + i * 21.4, y, 18, col, o.r() < 0.4)
        }
      }, 'rgba(80,60,40,.3)')
    o.box(60, 252, 170, 14, '#7a5a42')
    o.box(66, 266, 5, 14, '#2a2624')
    o.box(219, 266, 5, 14, '#2a2624')
    for (let i = 0; i < 6; i++) o.glow(24 + i * 48, 10, 26)
  },
  bags(o) {
    o.wall('#d9cbb6')
    for (let k = 0; k < 3; k++)
      o.shelves(8 + k * 94, 46, 86, 4, 48, '#efe6d6', (x, y) => {
        for (let i = 0; i < 2; i++) o.bag(x + 4 + i * 41, y, o.r(28, 35), o.r(18, 24), from(['#5b2e22', '#1e1d20', '#a5653a', '#7a2a30', '#c9b79a', '#3c4a40'], o.r()))
      }, 'rgba(90,60,30,.28)')
    for (let i = 0; i < 4; i++) {
      const x = 20 + i * 66
      o.tube(x, 236, 34, 40, from(['#3a4a5e', '#8c2f34', '#2a2a2c', '#b8a070'], o.r()))
      o.box(x + 10, 224, 14, 12, '#77777a')
      o.box(x + 12, 226, 10, 10, '#d9cbb6')
    }
  },
  books(o) {
    o.wall('#7a6048')
    for (let k = 0; k < 3; k++)
      o.shelves(3 + k * 96, 28, 92, 7, 35, '#5d3f28', (x, y, w, h) =>
        o.row(x, y, w, h, ['#7a2a24', '#2e4a5e', '#d8cba8', '#3e5a3c', '#a5722c', '#e6e0d0', '#1f2430', '#8c4a5a', '#c05a2a'], [3, 6.5], (u, v, l, t, col) => {
          const q = t * o.r(0.72, 0.97)
          o.box(u, v - q, l, q, col)
          o.box(u, v - q * 0.84, l, 1.4, 'rgba(255,235,180,.7)')
          o.box(u + l - 0.9, v - q, 0.9, q, 'rgba(0,0,0,.42)')
        }), 'rgba(20,10,4,.55)')
    o.box(70, 232, 150, 6, '#a4774b')
    o.box(78, 238, 134, 42, '#6d4a2f')
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) o.box(76 + i * 24, 227 - j * 4.6, 20, 4, from(food, o.r()))
  },
  jewellery(o) {
    o.wall('#4a4238')
    for (let k = 0; k < 4; k++) {
      const x = 8 + k * 71
      o.box(x, 48, 62, 120, '#1f1a16')
      o.fall(x + 3, 51, 56, 114, '#f3e6c8', '#a88f66')
      for (let j = 0; j < 3; j++) {
        const y = 86 + j * 38
        o.box(x + 3, y, 56, 1.6, 'rgba(255,255,255,.8)')
        for (let i = 0; i < 3; i++) {
          const u = x + 12 + i * 19
          o.shape('#2c2430', u - 6, y, u - 5, y - 13, u - 2, y - 19, u + 2, y - 19, u + 5, y - 13, u + 6, y)
          o.line('#ffe9a8', 1.1, u - 3, y - 17, u, y - 8, u + 3, y - 17)
          o.oval(u, y - 7, 1.4, 1.8, i % 2 ? '#fff' : '#ffd76a')
        }
      }
    }
    counter(o, 0, 290, 210, '#3a2f28', '#c9b489')
    o.box(6, 184, 278, 26, 'rgba(230,236,240,.4)')
    for (let i = 0; i < 26; i++) o.oval(14 + i * 10.4, 204, 2.6, 1.8, i % 3 ? '#e9c258' : '#f4f4f4')
    for (let i = 0; i < 8; i++) o.glow(20 + i * 36, 40, 20)
  },
  electronics(o) {
    o.wall('#c8cbcd')
    for (const [x, y, w, h, a, b] of [[14, 48, 78, 46, '#2a6ab0', '#93c9d8'], [106, 44, 88, 52, '#1c2a55', '#c2577a'], [208, 50, 70, 42, '#2f7a4a', '#d9d36a']]) {
      o.box(x - 3, y - 3, w + 6, h + 6, '#17181a')
      o.fall(x, y, w, h, a, b)
      o.shape('rgba(255,255,255,.3)', x, y + h, x + w * 0.35, y + h * 0.5, x + w * 0.6, y + h * 0.8, x + w, y + h * 0.4, x + w, y + h)
    }
    o.shelves(8, 116, 274, 1, 34, '#f0f0ee', (x, y, w, h) => o.row(x, y, w, h, ['#2a2b2d', '#d9dadb', '#b3342c', '#8f9294', '#efefec'], [17, 30], (u, v, l, k, col) => {
      const t = k * o.r(0.5, 0.95)
      o.box(u, v - t, l, t, col)
      o.oval(u + l * 0.5, v - t * 0.5, Math.min(l, t) * 0.26, Math.min(l, t) * 0.26, 'rgba(0,0,0,.45)')
      o.box(u, v - t, l, 1.4, 'rgba(255,255,255,.5)')
    }))
    for (let i = 0; i < 5; i++) {
      const x = 10 + i * 55
      o.fall(x, 176, 50, 102, i % 2 ? '#e9ebec' : '#b9bdc0', i % 2 ? '#c2c6c8' : '#8a8e91')
      if (i % 3 === 0) {
        o.oval(x + 25, 232, 18, 18, '#6b7074')
        o.oval(x + 25, 232, 13, 13, '#22282c')
        o.box(x + 6, 182, 38, 8, '#8c9296')
      } else {
        o.box(x + 2, 216, 46, 1.4, '#6b7074')
        o.box(x + 6, 196, 2.4, 16, '#6b7074')
        o.box(x + 6, 222, 2.4, 22, '#6b7074')
      }
    }
  },
  phones(o) {
    o.wall('#e4e7ea')
    o.box(0, 20, 290, 16, '#d8413a')
    for (let k = 0; k < 2; k++) for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) {
      const x = 8 + k * 192 + i * 10,
        y = 50 + j * 21
      o.box(x, y, 8, 16, from(['#22252a', '#e59aa8', '#3b77b0', '#f0d04c', '#8c5fa8', '#4a9a78', '#efefef', '#c23b2e'], o.r()))
      o.box(x + 1.4, y + 1.4, 2.6, 4, 'rgba(0,0,0,.5)')
    }
    o.fall(108, 50, 74, 104, '#2b4ea0', '#e07aa0')
    o.box(134, 66, 24, 48, '#111318')
    o.fall(136, 68, 20, 44, '#8fd0ea', '#f2c6d8')
    o.lines(118, 126, 54, 3, 8, 'rgba(255,255,255,.85)', 2.4)
    counter(o, 6, 278, 214, '#f4f5f6', '#ffffff')
    o.box(6, 186, 278, 28, 'rgba(205,222,232,.65)')
    for (let i = 0; i < 19; i++) o.box(14 + i * 14, 194, 8, 16, from(['#16181c', '#dfe3e6', '#4a5a78'], o.r()))
  },
  optics(o) {
    o.wall('#e9ebe8')
    for (let k = 0; k < 3; k++) {
      const x = 6 + k * 95
      o.fall(x, 44, 88, 160, '#ffffff', '#d5dcdc')
      for (let j = 0; j < 7; j++) {
        o.box(x, 62 + j * 21, 88, 1.4, '#b7c2c4')
        for (let i = 0; i < 4; i++) {
          const u = x + 12 + i * 21.5,
            y = 55 + j * 21,
            col = from(['#1d1d1f', '#6b3f22', '#8c1f2a', '#2f4f7a', '#8f8f8c', '#c79a3c'], o.r())
          for (const s of [-1, 1]) {
            o.oval(u + s * 4.6, y, 3.9, 3.1, col)
            o.oval(u + s * 4.6, y, 2.7, 2.1, o.r() < 0.35 ? '#3a4a4c' : '#dfeaec')
          }
          o.box(u - 1.4, y - 1.4, 2.8, 1.2, col)
        }
      }
    }
    counter(o, 40, 210, 222, '#dfe4e3', '#ffffff')
    o.box(116, 196, 58, 20, 'rgba(180,200,205,.7)')
  },
  beauty(o) {
    o.wall('#e6d5cf')
    for (const x of [52, 145, 238]) {
      o.box(x - 31, 52, 62, 108, '#c9a55a')
      o.fall(x - 28, 55, 56, 102, '#dfe8ea', '#9fb0b5')
      for (let j = 0; j < 6; j++) for (const s of [-1, 1]) o.glow(x + s * 35, 60 + j * 18, 9)
      o.box(x - 34, 176, 68, 6, '#ffffff')
      o.row(x - 30, 176, 60, 16, ['#e59aa8', '#2a2a2c', '#c9a55a', '#f3efe8', '#8fc7b4'], [4, 7], o.bottle)
      o.box(x - 17, 192, 34, 40, '#2c2527')
      o.box(x - 22, 222, 44, 13, '#3a3033')
      o.tube(x - 3, 236, 6, 34, '#c2c5c8')
      o.oval(x, 274, 19, 5, '#8f9295')
    }
  },
  bank(o) {
    o.wall('#dde1e4')
    o.box(0, 40, 290, 34, '#2b4a72')
    o.lines(18, 52, 70, 2, 9, 'rgba(255,255,255,.85)', 3)
    o.box(196, 46, 74, 22, '#0f1418')
    o.lines(202, 51, 60, 3, 6, '#ff8a3c', 2.4)
    for (let i = 0; i < 4; i++) {
      const x = 6 + i * 71
      o.box(x, 172, 66, 108, '#c9b394')
      o.fall(x, 172, 66, 108, 'rgba(255,255,255,.15)', 'rgba(0,0,0,.35)')
      o.box(x - 2, 168, 70, 6, '#f2efe8')
      o.box(x, 104, 66, 64, 'rgba(190,215,225,.55)')
      o.box(x + 10, 134, 30, 22, '#23272b')
      o.oval(x + 50, 142, 7, 9, '#6b5548')
      o.box(x + 40, 152, 20, 16, from(['#30405a', '#ece9e2', '#7a2f36'], o.r()))
      o.box(x + 24, 96, 18, 9, '#2b4a72')
    }
    for (let i = 0; i < 4; i++) o.box(16 + i * 72, 8, 52, 6, '#ffffff')
  },
  flowers(o) {
    o.wall('#5f6f5c')
    const petals = ['#c8283c', '#f2efe6', '#e88aa6', '#e9b93a', '#a24a9a', '#e0632c', '#f6c9d4']
    for (let j = 0; j < 4; j++) {
      const y = 96 + j * 52
      for (let i = 0; i < 6; i++) {
        const x = 24 + i * 48 + (j % 2) * 8,
          col = petals[(i * 2 + j * 3) % 7]
        for (let n = 0; n < 15; n++) o.bloom(x + o.r(-17, 17), y, o.r(16, 42), o.r() < 0.85 ? col : '#f2efe6')
        o.tube(x - 13, y - 2, 26, 26, from(['#8f9496', '#b9b1a4', '#7a5a42', '#3f5a4a'], o.r()))
      }
      o.box(0, y + 24, 290, 4, '#7a5a3c')
    }
    for (const x of [60, 150, 240]) o.lamp(x, 8, 14, '#c9b27a')
  },
  souvenirs(o) {
    o.wall('#b59a78')
    // Carpets on the wall
    for (const [x, w, a, b] of [[8, 78, '#7a1f22', '#22304f'], [204, 78, '#26304a', '#8a2a24']]) {
      o.box(x, 40, w, 150, a)
      o.box(x + 6, 46, w - 12, 138, '#d8c08c')
      o.box(x + 9, 49, w - 18, 132, b)
      for (let j = 0; j < 4; j++) {
        const y = 67 + j * 32,
          m = x + w / 2
        o.shape('#d8c08c', m, y - 15, m + 24, y, m, y + 15, m - 24, y)
        o.shape(a, m, y - 11, m + 17, y, m, y + 11, m - 17, y)
        o.shape('#ece2c4', m, y - 5, m + 8, y, m, y + 5, m - 8, y)
      }
    }
    o.shelves(94, 40, 102, 5, 36, '#6d4a2f', (x, y, w, h, j) => {
      for (let i = 0; i < 6; i++) {
        const u = x + 8 + i * 16
        if (j % 3 === 0) {
          o.oval(u, y - 7, 6.4, 7, from(['#b3202a', '#c4402c', '#8f1a22'], o.r()))
          o.box(u - 1.6, y - 17, 3.2, 5, '#8f1a22')
        } else if (j % 3 === 1) {
          o.tube(u - 5, y - o.r(12, 20), 10, 20, from(['#2f6f8a', '#a5653a', '#e6dcc0', '#33343a'], o.r()))
        } else {
          o.shape(from(['#8a2a24', '#2f4f7a', '#3e6a4a'], o.r()), u - 7, y, u - 3, y - 15, u + 3, y - 15, u + 7, y)
          o.oval(u, y - 19, 4, 4.6, '#d9b596')
          o.oval(u, y - 22, 4.6, 3, '#c9a24b')
        }
      }
    })
    counter(o, 8, 274, 226, '#6d4a2f', '#a4774b')
    o.row(14, 221, 262, 14, ['#b3202a', '#c9a24b', '#2f6f8a', '#e6dcc0', '#7a4a2c', '#3e6a4a'], [9, 17], o.pack)
  },
  exchange(o) {
    o.wall('#d9d6cc')
    o.box(38, 46, 214, 96, '#101316')
    for (let j = 0; j < 6; j++) {
      o.box(48, 55 + j * 14, 22, 9, from(['#2b4a9a', '#b3202a', '#2f7a4a', '#d8b04a', '#e8e8e8'], o.r()))
      for (const x of [92, 150, 204]) for (let i = 0; i < 4; i++) o.box(x + i * 8.6, 55 + j * 14, 5.6, 9, j % 2 ? '#ff5a3c' : '#ffb03c')
    }
    o.box(0, 168, 290, 112, '#8f7a5e')
    o.fall(0, 168, 290, 112, 'rgba(255,255,255,.14)', 'rgba(0,0,0,.35)')
    o.box(70, 150, 150, 70, '#33383c')
    o.fall(75, 155, 140, 60, '#cfe0e4', '#8fa4a8')
    o.box(75, 208, 140, 7, '#c9ccce')
  },
}

// Right behind the glass, 200 units wide and high. The ground is at 200.
const fronts = {
  coffee(o) {
    o.table(100, 200, 62, '#a4774b')
    o.chair(46, 200, '#2b2926')
    o.chair(154, 200, '#2b2926')
    for (const x of [88, 112]) {
      o.oval(x, 123, 7, 2, '#efeae0')
      o.box(x - 4, 115, 8, 7, '#efeae0')
    }
    o.plant(186, 200, 92, '#d8d2c4')
  },
  bakery(o) {
    for (const [x, w] of [[4, 62], [70, 60], [134, 62]]) {
      o.box(x, 160, w, 40, '#8c6239')
      for (let j = 0; j < 4; j++) o.box(x, 164 + j * 9, w, 1.4, 'rgba(0,0,0,.4)')
      for (let j = 0; j < 2; j++) for (let i = 0; i < 3 - j; i++) o.loaf(x + 2 + j * 9 + i * (w / 3), 162 - j * 9, w / 3, from(['#b9793a', '#a7642c', '#cf9650'], o.r()))
    }
    for (let i = 0; i < 7; i++) o.shape('#c98f4c', 80 + i * 6, 150, 78 + i * 7, 104, 82 + i * 7, 103, 85 + i * 6, 150)
  },
  sweets(o) {
    o.box(0, 176, 200, 24, '#f4efe8')
    for (const [x, h, col] of [[30, 34, '#f6edda'], [82, 52, '#e8a5b2'], [134, 38, '#7b4130'], [178, 30, '#f6edda']]) {
      o.box(x - 1.6, 176 - h, 3.2, h, '#cfc8ba')
      o.oval(x, 176 - h, 23, 3, '#ffffff')
      o.box(x - 17, 160 - h, 34, 16, col)
      o.box(x - 12, 148 - h, 24, 12, col)
      o.box(x - 17, 160 - h, 34, 3, '#ffffff')
      for (let i = 0; i < 5; i++) o.oval(x - 13 + i * 6.5, 159 - h, 2.6, 2.6, '#c1262c')
    }
  },
  snack(o) {
    o.box(0, 104, 200, 6, '#a4774b')
    for (const x of [24, 74, 126, 176]) {
      o.tube(x - 13, 136, 26, 6, '#c0392b')
      o.box(x - 1.6, 142, 3.2, 56, '#77777a')
      o.oval(x, 198, 13, 2.4, '#5a5a5c')
    }
    for (const x of [46, 150]) {
      o.tube(x, 90, 5, 14, '#b9282f')
      o.tube(x + 7, 92, 5, 12, '#e2b32f')
      o.box(x + 15, 94, 9, 10, '#e9e6de')
    }
  },
  restaurant(o) {
    o.chair(38, 200, '#5a3a28')
    o.chair(162, 200, '#5a3a28')
    o.shape('#f2ede2', 62, 126, 138, 126, 144, 186, 56, 186)
    for (const x of [76, 96, 116]) o.shape('rgba(0,0,0,.1)', x, 126, x + 9, 126, x + 12, 186, x + 2, 186)
    for (const x of [80, 120]) {
      o.line('rgba(255,255,255,.9)', 1.3, x, 126, x, 117)
      o.oval(x, 111, 4.6, 7, 'rgba(255,255,255,.45)')
      o.oval(x, 113, 4, 4.4, 'rgba(120,20,30,.7)')
    }
    o.box(98, 114, 4, 12, '#e8d9b0')
    o.oval(100, 110, 2, 4, '#ffc56a')
    o.plant(8, 200, 104, '#5a3a28')
  },
  pub(o) {
    for (const x of [44, 148]) {
      o.tube(x - 25, 140, 50, 60, '#7a4f2e')
      for (const y of [148, 166, 188]) o.box(x - 26, y, 52, 4, '#2a2624')
      o.oval(x, 140, 26, 4, '#a4774b')
      for (const s of [-10, 8]) {
        o.tube(x + s - 5, 122, 10, 16, '#d8962c')
        o.box(x + s - 5, 118, 10, 5, '#fbf3df')
      }
    }
    for (const x of [92, 104]) o.tube(x - 9, 158, 18, 42, '#3a2a20')
  },
  wine(o) {
    for (const x of [8, 76, 144]) {
      o.box(x, 172, 50, 28, '#a57b4a')
      for (let j = 0; j < 3; j++) o.box(x, 180 + j * 8, 50, 1.4, 'rgba(0,0,0,.4)')
      o.row(x + 3, 172, 46, 42, green, [9, 10], o.bottle)
    }
    o.row(60, 200, 14, 40, green, [9, 10], o.bottle)
    o.row(128, 200, 14, 40, green, [9, 10], o.bottle)
  },
  grocery(o) {
    for (const [x, n] of [[4, 5], [120, 4]])
      for (let j = 0; j < n; j++) for (let i = 0; i < n - j; i++) o.can(x + i * 13 + j * 6.5, 200 - j * 15, 12, 16, j % 2 ? '#c23b2e' : '#e2a12f')
    o.box(74, 168, 42, 32, '#a57b4a')
    o.fruit(76, 170, 38, 26, '#e8932a')
    o.row(168, 200, 30, 36, ['#2b7a3a', '#2f5d9b'], [9, 11], o.bottle)
  },
  produce(o) {
    const crops = ['#c22e2a', '#7fa03a', '#e8932a', '#7a2f4c', '#e4c33a', '#4f7a34', '#b3202a', '#d9572e']
    for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) {
      const y = 200 - j * 34
      o.box(i * 50 + 1, y - 22, 48, 22, j ? '#b8895a' : '#a57b4a')
      o.box(i * 50 + 1, y - 22, 48, 3, '#d8b07a')
      o.fruit(i * 50 + 4, y - 20, 42, 28, crops[i + j * 4])
      o.box(i * 50 + 18, y - 14, 15, 9, '#fbf6e8')
    }
  },
  pharmacy(o) {
    o.box(0, 188, 200, 12, '#f4f7f5')
    for (const [x, col, b] of [[16, '#8fc7b4', '#1c8c5a'], [84, '#cfe4ee', '#2d6fb0'], [150, '#f3d9dc', '#c8323a']]) {
      o.box(x, 104, 38, 84, col)
      o.box(x, 104, 38, 18, b)
      o.lines(x + 5, 109, 28, 2, 5, 'rgba(255,255,255,.9)', 2)
      o.oval(x + 19, 146, 12, 15, 'rgba(255,255,255,.75)')
      o.lines(x + 6, 170, 26, 3, 5, 'rgba(40,60,60,.6)')
    }
    o.row(58, 188, 24, 24, ['#ffffff', '#4a9a78'], [9, 12], o.pack)
    o.row(125, 188, 22, 24, ['#ffffff', '#6f9fcb'], [9, 12], o.pack)
  },
  clothes(o) {
    const k = [['#b98a5e', '#4a3b30', 0], ['#7a2430', '#1f1f24', 1], ['#ece5d8', '#6b7a88', 0]]
    k.forEach(([a, b, s], i) => o.dummy(36 + i * 64, 200, 178, a, b, s))
  },
  menswear(o) {
    o.dummy(44, 200, 184, '#2b3040', '#2b3040')
    o.dummy(112, 200, 184, '#6b6a66', '#33353d')
    o.box(150, 156, 42, 44, '#6d4a2f')
    for (let j = 0; j < 4; j++) o.box(154, 150 - j * 6, 34, 5.4, from(['#e9e6de', '#a9bccd', '#5a6c88'], o.r()))
    for (const [x, c] of [[44, '#7a2f36'], [112, '#22304f']]) {
      o.shape('#f2efe8', x - 6, 49, x + 6, 49, x, 78)
      o.shape(c, x - 1.6, 52, x + 1.6, 52, x + 2, 76, x - 2, 76)
    }
  },
  shoes(o) {
    for (const [x, y, w] of [[0, 178, 200], [18, 150, 72], [112, 142, 72]]) {
      o.box(x, y, w, 200 - y, '#a8957c')
      o.box(x, y, w, 2.4, '#cbbba2')
      o.fall(x, y, w, 200 - y, 'rgba(0,0,0,0)', 'rgba(0,0,0,.2)')
    }
    const col = ['#1f1d1c', '#8c5a30', '#7a2a2c', '#e9e4da', '#30405a']
    for (const [x, y, k, h] of [[24, 150, 0, 1], [56, 150, 1, 0], [118, 142, 2, 1], [150, 142, 3, 0], [4, 178, 4, 0], [92, 178, 1, 1], [168, 200, 0, 0], [34, 200, 3, 0], [70, 200, 2, 1], [128, 200, 4, 0]]) o.shoe(x, y, 27, col[k], h)
  },
  bags(o) {
    for (const [x, h, w, col] of [[8, 60, 52, '#a5653a'], [74, 88, 50, '#1e1d20'], [138, 54, 54, '#7a2a30']]) {
      o.box(x - 4, 200 - h, 60, h, '#efe9de')
      o.box(x - 4, 200 - h, 60, 2, '#ffffff')
      o.bag(x, 200 - h, w, 34, col)
    }
  },
  books(o) {
    o.box(0, 172, 200, 28, '#6d4a2f')
    o.box(0, 170, 200, 4, '#a4774b')
    for (let i = 0; i < 6; i++) {
      const x = 6 + i * 33,
        col = from(food, o.r()),
        h = o.r(34, 42)
      o.shape(col, x, 170 - h, x + 24, 170 - h, x + 26, 170, x + 2, 170)
      o.box(x + 5, 176 - h, 15, 4, 'rgba(255,255,255,.85)')
      o.oval(x + 13, 190 - h, 6, 7, 'rgba(255,255,255,.4)')
      o.lines(x + 6, 162, 14, 2, 3, 'rgba(255,255,255,.7)')
    }
  },
  jewellery(o) {
    o.box(0, 150, 200, 50, '#2c2430')
    for (const [x, h] of [[34, 48], [100, 62], [166, 48]]) {
      o.shape('#efe6d6', x - 18, 150, x - 17, 150 - h * 0.6, x - 6, 150 - h, x + 6, 150 - h, x + 17, 150 - h * 0.6, x + 18, 150)
      o.line('#e2b74a', 2, x - 9, 154 - h, x - 7, 162 - h * 0.7, x, 158 - h * 0.45, x + 7, 162 - h * 0.7, x + 9, 154 - h)
      o.oval(x, 160 - h * 0.45, 3, 4, '#c8323a')
    }
    for (const x of [66, 134]) {
      o.box(x - 9, 138, 18, 12, '#efe6d6')
      o.oval(x, 136, 5.6, 5.6, '#c9a24b')
      o.oval(x, 136, 3.8, 3.8, '#f8f8f4')
    }
  },
  electronics(o) {
    o.box(0, 186, 200, 14, '#e4e6e8')
    o.box(12, 104, 104, 62, '#131416')
    o.fall(16, 108, 96, 54, '#3a8ac0', '#f0b070')
    o.shape('rgba(30,60,50,.8)', 16, 162, 46, 130, 70, 150, 92, 126, 112, 162)
    o.box(56, 166, 16, 20, '#2a2b2d')
    o.fall(134, 98, 54, 88, '#f0f1f2', '#bfc4c7')
    o.oval(161, 146, 19, 19, '#7b8185')
    o.oval(161, 146, 13, 13, '#23292d')
    o.box(140, 104, 42, 9, '#8c9296')
  },
  phones(o) {
    o.box(0, 160, 200, 40, '#f4f5f6')
    for (let i = 0; i < 6; i++) {
      const x = 10 + i * 32
      o.box(x, 128, 16, 32, '#111318')
      o.fall(x + 1.6, 130, 12.8, 28, from(['#3a7ac0', '#8c5fa8', '#e07a50', '#2f8a6a'], o.r()), from(['#f0c0d0', '#bfe4f0', '#f8e2a0'], o.r()))
    }
    o.fall(66, 40, 68, 78, '#d8413a', '#8c1f3a')
    o.box(90, 52, 20, 40, '#111318')
    o.fall(92, 54, 16, 36, '#bfe4f0', '#f0c0d0')
    o.lines(74, 100, 52, 2, 7, 'rgba(255,255,255,.9)', 2.6)
  },
  optics(o) {
    o.box(0, 168, 200, 32, '#ffffff')
    for (let i = 0; i < 5; i++) {
      const x = 22 + i * 39,
        y = 154 - (i % 2) * 16,
        col = ['#1d1d1f', '#8c1f2a', '#6b3f22', '#2f4f7a', '#c79a3c'][i]
      o.box(x - 1.4, y, 2.8, 168 - y, '#c2c9cb')
      for (const s of [-1, 1]) {
        o.oval(x + s * 7.6, y, 6.8, 5.6, col)
        o.oval(x + s * 7.6, y, 4.8, 3.8, i % 2 ? '#34474a' : '#dfeaec')
      }
      o.box(x - 2.4, y - 2.4, 4.8, 2, col)
    }
    o.fall(54, 26, 92, 92, '#a9c4cc', '#dcc7b2')
    for (const s of [-1, 1]) {
      o.oval(100 + s * 21, 72, 19, 16, '#1d1d1f')
      o.oval(100 + s * 21, 72, 15, 12, 'rgba(80,110,120,.9)')
    }
    o.box(94, 66, 12, 4, '#1d1d1f')
  },
  beauty(o) {
    o.box(0, 170, 200, 30, '#f2e6e2')
    o.row(8, 170, 84, 40, ['#e59aa8', '#ffffff', '#c9a55a', '#2a2a2c', '#b9d6cc'], [10, 14], o.bottle)
    o.fall(118, 60, 66, 110, '#f0c9c4', '#b8687a')
    o.oval(151, 104, 20, 26, 'rgba(255,238,228,.85)')
    o.shape('rgba(70,36,30,.85)', 128, 104, 132, 78, 151, 70, 170, 78, 174, 104, 168, 92, 151, 84, 134, 92)
    o.lines(126, 150, 50, 2, 7, 'rgba(255,255,255,.9)', 2.4)
  },
  bank(o) {
    o.plant(24, 200, 116, '#d9dcdc')
    o.box(96, 78, 62, 104, '#f4f6f7')
    o.fall(99, 81, 56, 98, '#2b4a72', '#5f8ab8')
    o.lines(106, 92, 42, 2, 9, 'rgba(255,255,255,.95)', 4)
    o.oval(127, 138, 17, 17, 'rgba(255,255,255,.3)')
    o.box(110, 130, 34, 20, '#d9c26a')
    o.lines(106, 162, 42, 2, 6, 'rgba(255,255,255,.7)', 2)
    o.box(124, 182, 6, 18, '#8a8e91')
  },
  flowers(o) {
    const petals = ['#c8283c', '#f2efe6', '#e88aa6', '#e9b93a', '#a24a9a']
    for (let i = 0; i < 5; i++) {
      const x = 20 + i * 40
      for (let n = 0; n < 18; n++) o.bloom(x + o.r(-17, 17), 172, o.r(18, 54), petals[i])
      o.tube(x - 15, 168, 30, 32, from(['#8f9496', '#b9b1a4', '#3f5a4a'], o.r()))
    }
  },
  souvenirs(o) {
    o.box(0, 176, 200, 24, '#6d4a2f')
    for (let i = 0; i < 6; i++) {
      const x = 18 + i * 33
      if (i % 2) {
        o.tube(x - 10, 142, 20, 34, from(['#2f6f8a', '#a5653a', '#33343a'], o.r()))
        o.tube(x - 5, 130, 10, 14, '#c9b27a')
      } else {
        o.oval(x, 163, 12, 13, '#b3202a')
        o.oval(x - 4, 158, 3.4, 3.4, 'rgba(255,255,255,.35)')
        o.shape('#8f1a22', x - 4, 152, x + 4, 152, x + 6, 144, x, 148, x - 6, 144)
      }
    }
    o.box(66, 74, 70, 46, '#7a1f22')
    o.box(70, 78, 62, 38, '#d8c08c')
    o.shape('#22304f', 101, 80, 128, 97, 101, 114, 74, 97)
    o.shape('#ece2c4', 101, 88, 115, 97, 101, 106, 87, 97)
  },
}

// Paper on doors and glass. Lines instead of letters: nobody can read them anyway.
function prints(c, r) {
  const o = brush(c, r)
  const at = (name, draw) => {
    const [x, y, w, h] = papers[name]
    c.save()
    c.translate(x * 80, y * 80)
    c.beginPath()
    c.rect(0, 0, w * 80, h * 80)
    c.clip()
    draw(w * 80, h * 80)
    c.restore()
  }
  o.box(0, 0, 320, 320, '#ffffff')
  at('hours', () => {
    o.box(0, 0, 80, 80, '#f4f4f0')
    o.box(12, 9, 56, 7, '#33363a')
    for (let j = 0; j < 6; j++) {
      o.box(12, 24 + j * 8, 22, 3, '#5a5e62')
      o.box(46, 24 + j * 8, 22, 3, '#5a5e62')
    }
  })
  at('cards', () => {
    o.box(0, 0, 80, 80, '#e9ecee')
    ;['#1f3f8a', '#c8323a', '#2f7a4a', '#e8932a', '#5a2f7a', '#2f8ab0'].forEach((col, i) => {
      o.box(6 + (i % 2) * 36, 6 + Math.floor(i / 2) * 24, 32, 20, col)
      o.box(10 + (i % 2) * 36, 13 + Math.floor(i / 2) * 24, 22, 4, 'rgba(255,255,255,.85)')
    })
  })
  at('poster0', () => {
    o.fall(0, 0, 80, 80, '#d8413a', '#a3222a')
    o.oval(40, 32, 19, 19, '#f4d13c')
    o.lines(12, 58, 56, 3, 6, '#ffffff', 3)
  })
  at('poster1', () => {
    o.fall(0, 0, 80, 80, '#8fc4d8', '#e6dcc0')
    o.shape('#6b7f95', 0, 52, 22, 22, 38, 42, 54, 14, 80, 50)
    o.shape('#ffffff', 47, 27, 54, 14, 62, 26, 56, 24)
    o.box(0, 58, 80, 22, '#f8f6ee')
    o.lines(8, 63, 60, 3, 5, '#44484c', 2)
  })
  at('poster2', () => {
    o.box(0, 0, 80, 80, '#f4d13c')
    o.lines(10, 12, 60, 2, 10, '#1d1d1f', 6)
    o.oval(40, 50, 14, 14, '#c0262c')
    o.lines(14, 70, 52, 2, 4, '#1d1d1f', 2)
  })
  at('poster3', () => {
    o.fall(0, 0, 80, 80, '#1c2a44', '#48305a')
    o.oval(40, 34, 20, 20, 'rgba(255,255,255,.16)')
    o.oval(40, 34, 12, 12, '#e8a04a')
    o.lines(16, 60, 48, 3, 6, '#e9e6de', 2.4)
  })
  at('poster4', () => {
    o.box(0, 0, 80, 80, '#f4f1ea')
    o.fall(8, 8, 64, 42, '#6f9b6a', '#d8cba0')
    o.lines(8, 57, 62, 4, 5, '#5a5e62', 2)
  })
  at('menu', () => {
    o.box(0, 0, 80, 80, '#4a3020')
    o.box(5, 5, 70, 70, '#1f2422')
    o.box(22, 10, 36, 4, '#e9e2cc')
    for (let j = 0; j < 8; j++) {
      o.box(11, 21 + j * 6.4, r(24, 38), 2, '#cfc9b6')
      o.box(60, 21 + j * 6.4, 9, 2, '#e2c26a')
    }
  })
  at('notes', () => {
    o.box(0, 0, 80, 80, '#f8f8f4')
    o.lines(8, 8, 64, 13, 5.4, '#6b6f73', 1.8)
  })
  at('prices', () => {
    o.box(0, 0, 80, 80, '#ffffff')
    o.box(0, 0, 80, 14, '#1c8c5a')
    for (let j = 0; j < 8; j++) {
      o.box(8, 21 + j * 7, r(24, 38), 2.4, '#44484c')
      o.box(58, 20 + j * 7, 14, 4, '#c0262c')
    }
  })
  at('rates', () => {
    o.box(0, 0, 80, 80, '#101316')
    for (let j = 0; j < 6; j++) {
      o.box(6, 8 + j * 12, 14, 7, ['#2b4a9a', '#b3202a', '#2f7a4a', '#d8b04a', '#e8e8e8', '#7a2f8a'][j])
      for (const x of [28, 54]) for (let i = 0; i < 4; i++) o.box(x + i * 5.4, 8 + j * 12, 3.6, 7, '#ff8a3c')
    }
  })
  at('fruit', () => {
    o.fall(0, 0, 80, 80, '#f2efe2', '#cfe0b0')
    for (const [x, y, a, col] of [[28, 40, 15, '#c22e2a'], [52, 46, 15, '#e8932a'], [40, 26, 12, '#7fa03a']]) {
      o.oval(x, y, a, a, col)
      o.oval(x - a * 0.3, y - a * 0.35, a * 0.25, a * 0.25, 'rgba(255,255,255,.6)')
    }
    o.lines(14, 68, 52, 2, 5, '#33363a', 2.4)
  })
  at('fridge', () => {
    o.box(0, 0, 160, 80, '#cfd6d8')
    o.fall(4, 4, 152, 72, '#eaf6fa', '#b4d3df')
    for (let j = 0; j < 2; j++) o.row(6, 38 + j * 36, 148, 30, ['#b9282f', '#2b7a3a', '#e88a24', '#2f5d9b', '#e8e4da', '#3a2417'], [8, 10], o.bottle)
    o.box(78, 0, 4, 80, '#8a9296')
  })
  at('atm', (w, h) => {
    o.fall(0, 0, w, h, '#4a4f55', '#2c3034')
    o.box(0, 0, w, 26, '#2f6f4f')
    o.box(16, 9, 48, 7, '#ffffff')
    o.box(10, 34, 60, 44, '#17191b')
    o.fall(13, 37, 54, 38, '#6fb8d8', '#2a6a9a')
    o.box(18, 42, 34, 4, '#ffffff')
    for (let i = 0; i < 4; i++) o.box(17 + (i % 2) * 25, 52 + Math.floor(i / 2) * 10, 20, 6, '#1f4f7a')
    o.box(12, 86, 30, 24, '#8a9095')
    for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) o.box(15 + i * 9, 88.5 + j * 5.4, 6.6, 3.8, '#e2e5e7')
    o.box(50, 88, 20, 5, '#101214')
    o.box(50, 92, 20, 1.6, '#54d08a')
    o.box(50, 102, 18, 3, '#101214')
    o.box(16, 122, 48, 8, '#101214')
    o.box(10, 118, 60, 2, '#9aa0a5')
  })
}

let picture
export function shopPicture() {
  if (picture) return picture
  picture = paint(across * cell, down * cell, (c) => {
    const field = (n, units, draw) => {
      c.save()
      c.translate((n % across) * cell, Math.floor(n / across) * cell)
      c.beginPath()
      c.rect(0, 0, cell, cell)
      c.clip()
      c.scale(cell / units, cell / units)
      draw()
      c.restore()
    }
    c.clearRect(0, 0, across * cell, down * cell)
    kinds.forEach((kind, n) => {
      field(n, 290, () => backs[kind](brush(c, dice(n + 3))))
      if (fronts[kind]) field(n + 24, 200, () => fronts[kind](brush(c, dice(n + 41))))
    })
    field(47, 320, () => prints(c, dice(97)))
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillStyle = '#fff'
    const high = cell / 6
    kinds.forEach((kind, n) => {
      const [word] = words[kind]
      c.font = '700 40px "Noto Sans Armenian","Inter Variable",sans-serif'
      const tight = Math.min(1, (cell - 14) / c.measureText(word).width)
      c.save()
      c.translate(((n % across) + 0.5) * cell, 6 * cell + (Math.floor(n / across) + 0.5) * high)
      c.scale(tight, 1)
      c.fillText(word, 0, 2)
      c.restore()
    })
  })
  // Goods without a dark seam where they end: mix colours before the edge is cut.
  picture.premultiplyAlpha = true
  picture.wrapS = picture.wrapT = T.ClampToEdgeWrapping
  picture.name = 'shops of the city'
  return picture
}
