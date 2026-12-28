// The pictures on the things in the yards: one stack of square sheets, drawn here
// when the first yard comes up, nothing is downloaded. Each sheet has a second
// drawing, the mask. White there means: takes the colour of the thing (or for
// leaves and nets: is there at all). Black means: keeps the colour of the picture.
import * as T from 'three'
import { phone, renderer } from './engine.js'
import { sentOnce } from './smallNumbers.js'
import { bodies, span, tall, broad } from './yardCars.js'

export const sheet = {
  plain: 0,
  ribs: 1,
  door: 2,
  rubble: 3,
  blocks: 4,
  planks: 5,
  leaves: 6,
  net: 7,
  soil: 8,
  cloth: 9,
  logs: 10,
  plaster: 11,
  cars: 12,
}
const side = 512

function noise(seed) {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}
// ink(colour, keeps): the colour in the picture, black or white in the mask.
const grey = (v) => `rgb(${v},${v},${v})`
const drawings = [
  function plain(c, ink, r) {
    c.fillStyle = ink('#f6f6f6')
    c.fillRect(0, 0, side, side)
    for (let k = 0; k < 900; k++) {
      c.fillStyle = ink(grey(226 + Math.floor(r() * 29)))
      c.fillRect(r() * side, r() * side, 2 + r() * 9, 1 + r() * 3)
    }
  },
  // Corrugated iron, two metres square, brown where it meets the ground.
  function ribs(c, ink, r) {
    const w = side / 12
    for (let k = 0; k < 12; k++) {
      const g = c.createLinearGradient(k * w, 0, (k + 1) * w, 0)
      for (const [t, v] of [[0, 176], [0.16, 236], [0.42, 252], [0.58, 224], [0.7, 150], [0.84, 138], [1, 176]]) g.addColorStop(t, ink(grey(v)))
      c.fillStyle = g
      c.fillRect(k * w, 0, w + 0.5, side)
    }
    for (let k = 0; k < 70; k++) {
      const x = r() * side,
        l = 14 + r() * r() * 110
      c.globalAlpha = 0.16 + r() * 0.3
      c.fillStyle = ink(r() < 0.5 ? '#6e4326' : '#84583a', true)
      c.fillRect(x, side - l, 2 + r() * 6, l)
      if (k < 16) c.fillRect(x, r() * 26, 1.6, 20 + r() * 90)
    }
    c.globalAlpha = 1
    for (const y of [22, 250, 486])
      for (let k = 0; k < 12; k++) {
        c.fillStyle = ink('#5e5a55', true)
        c.fillRect(k * w + w * 0.42, y, 3, 3)
      }
  },
  // The two leaves of a garage or yard gate, the whole sheet is one door.
  function door(c, ink, r) {
    c.fillStyle = ink('#ececec')
    c.fillRect(0, 0, side, side)
    for (let k = 0; k < 500; k++) {
      c.fillStyle = ink(grey(208 + Math.floor(r() * 46)))
      c.fillRect(r() * side, r() * side, 1 + r() * 4, 6 + r() * 46)
    }
    for (const x of [8, 262]) {
      c.strokeStyle = ink('#c2c2c2')
      c.lineWidth = 12
      c.strokeRect(x + 6, 14, 230, 484)
      c.strokeStyle = ink('#8d8d8d')
      c.lineWidth = 2
      c.strokeRect(x + 13, 21, 216, 470)
      c.beginPath()
      c.moveTo(x + 14, 250)
      c.lineTo(x + 228, 250)
      c.stroke()
      c.fillStyle = ink('#c9c9c9')
      c.fillRect(x + 12, 240, 218, 9)
      for (let k = 0; k < 4; k++) {
        c.fillStyle = ink('#2c2a28', true)
        c.fillRect(x + 90 + k * 16, 62, 9, 26)
      }
    }
    c.fillStyle = ink('#24211f', true)
    c.fillRect(252, 8, 6, 500)
    c.fillStyle = ink('#474340', true)
    c.fillRect(232, 262, 48, 34)
    c.fillStyle = ink('#a89b7c', true)
    c.fillRect(250, 284, 14, 20)
    for (const x of [6, 494]) for (const y of [70, 400]) {
      c.fillStyle = ink('#6b655e', true)
      c.fillRect(x, y, 12, 46)
    }
    for (let k = 0; k < 120; k++) {
      c.globalAlpha = 0.14 + r() * 0.3
      c.fillStyle = ink(r() < 0.6 ? '#7a4826' : '#5b3a26', true)
      const l = 8 + r() * r() * 90
      c.fillRect(r() * side, side - l, 3 + r() * 14, l)
    }
    c.globalAlpha = 1
  },
  // Field stones in pale mortar, two metres square. The walls of the old lanes.
  function rubble(c, ink, r) {
    c.fillStyle = ink('#9d9486')
    c.fillRect(0, 0, side, side)
    speckle(c, ink, r, 1500, ['#7b7265', '#b9b0a0'], 0.4)
    const tones = [[125, 106, 88], [140, 121, 102], [106, 98, 90], [146, 128, 106], [116, 90, 79], [154, 138, 118], [96, 87, 80], [131, 113, 95], [148, 122, 101]]
    let y = 0
    while (y < side - 8) {
      let h = 36 + r() * 32
      if (side - y - h < 30) h = side - y
      let x = -r() * 40
      const first = x
      while (x < side + first) {
        let w = 40 + r() * 72
        if (side + first - x - w < 34) w = side + first - x
        const tone = tones[Math.floor(r() * tones.length)],
          soft = 6 + r() * 8,
          l = 1.5 + r() * 4,
          t = 1.5 + r() * 4,
          e = w - 1.5 - r() * 4,
          f = h - 1.5 - r() * 4,
          lean = (r() - 0.5) * 6,
          sag = (r() - 0.5) * 5
        const rgb = (v) => `rgb(${tone.map((q) => Math.max(0, Math.min(255, Math.round(q * v)))).join()})`
        const stone = (dx, by) => {
          c.beginPath()
          c.moveTo(dx + l + soft, by + t)
          c.quadraticCurveTo(dx + (l + e) / 2, by + t + sag, dx + e - soft, by + t)
          c.quadraticCurveTo(dx + e, by + t, dx + e, by + t + soft)
          c.quadraticCurveTo(dx + e + lean * 0.4, by + (t + f) / 2, dx + e, by + f - soft)
          c.quadraticCurveTo(dx + e, by + f, dx + e - soft, by + f)
          c.quadraticCurveTo(dx + (l + e) / 2, by + f + sag * 0.6, dx + l + soft, by + f)
          c.quadraticCurveTo(dx + l, by + f, dx + l, by + f - soft)
          c.quadraticCurveTo(dx + l + lean * 0.4, by + (t + f) / 2, dx + l, by + t + soft)
          c.quadraticCurveTo(dx + l, by + t, dx + l + soft, by + t)
          c.closePath()
        }
        const dents = Array.from({ length: 16 }, () => [r(), r(), 3 + r() * 13, 2 + r() * 7, r() * 3, r()])
        for (const dx of [x, x + side]) {
          stone(dx, y + 2)
          c.fillStyle = ink('#5d544a')
          c.fill()
          stone(dx, y)
          // The upper edge catches the light, the lower one lies in the shade.
          const g = c.createLinearGradient(0, y + t, 0, y + f)
          g.addColorStop(0, ink(rgb(1.24)))
          g.addColorStop(0.22, ink(rgb(1.03)))
          g.addColorStop(0.75, ink(rgb(0.95)))
          g.addColorStop(1, ink(rgb(0.68)))
          c.fillStyle = g
          c.fill()
          c.save()
          c.clip()
          for (const [u, v, a, b, q, k] of dents) {
            c.globalAlpha = 0.2
            c.fillStyle = ink(rgb(k < 0.5 ? 0.72 : 1.25))
            c.beginPath()
            c.ellipse(dx + u * w, y + v * h, a, b, q, 0, 7)
            c.fill()
          }
          c.globalAlpha = 1
          c.restore()
        }
        x += w
      }
      y += h
    }
    speckle(c, ink, r, 3200, ['#51483f', '#b9ab98', '#6d6257'], 0.3)
  },
  // Grey hollow blocks of 40 by 20 cm, two metres square.
  function blocks(c, ink, r) {
    c.fillStyle = ink('#827e78')
    c.fillRect(0, 0, side, side)
    const w = side / 5,
      h = side / 10
    for (let j = 0; j < 10; j++)
      for (let k = -1; k < 5; k++) {
        const x = k * w + (j % 2) * w * 0.5
        const v = 158 + Math.floor(r() * 36)
        c.fillStyle = ink(`rgb(${v},${v - 4},${v - 10})`)
        for (const dx of [0, side]) c.fillRect(x + 2.5 + dx, j * h + 2.5, w - 4, h - 4)
        if (r() < 0.5) {
          c.fillStyle = ink('#9d988f')
          c.fillRect(x + w * 0.3, (j + 1) * h - 4, w * 0.5, 7)
        }
      }
    speckle(c, ink, r, 5200, ['#5c5852', '#cfcac1', '#8b867e'], 0.4)
  },
  function planks(c, ink, r) {
    const w = side / 8
    for (let k = 0; k < 8; k++) {
      const v = 186 + Math.floor(r() * 60)
      c.fillStyle = ink(grey(v))
      c.fillRect(k * w, 0, w, side)
      for (let q = 0; q < 34; q++) {
        c.globalAlpha = 0.3
        c.fillStyle = ink(grey(110 + Math.floor(r() * 90)))
        c.fillRect(k * w + 3 + r() * (w - 6), r() * side, 1.3, 30 + r() * 190)
      }
      c.globalAlpha = 1
      c.fillStyle = ink('#3a342e')
      c.fillRect(k * w, 0, 3, side)
    }
  },
  // Vine leaves, one metre square. The mask cuts them out. Deep in the shade first,
  // the young ones in the sun on top.
  function leaves(c, ink, r) {
    c.fillStyle = ink('#46602b', true)
    c.fillRect(0, 0, side, side)
    const greens = [[52, 76, 34], [66, 92, 42], [84, 112, 52], [104, 130, 66]]
    const all = 330
    for (let k = 0; k < all; k++) {
      const x = r() * side,
        y = r() * side,
        s = 13 + r() * 15,
        a = r() * 6.3,
        tone = greens[Math.min(3, Math.floor((k / all) * 3.4 + r() * 1.1))],
        glow = 0.86 + r() * 0.3
      const rgb = (v) => `rgb(${tone.map((q) => Math.min(255, Math.round(q * v * glow))).join()})`
      for (const dx of [-side, 0, side])
        for (const dy of [-side, 0, side]) {
          if (x + dx < -40 || x + dx > side + 40 || y + dy < -40 || y + dy > side + 40) continue
          c.save()
          c.translate(x + dx, y + dy)
          c.rotate(a)
          c.beginPath()
          for (let q = 0; q <= 10; q++) {
            const t = (q / 10) * 2 * Math.PI,
              d = s * (q % 2 ? 0.7 : 1) * (0.84 + 0.16 * Math.cos(t))
            c.lineTo(Math.cos(t) * d, Math.sin(t) * d)
          }
          c.closePath()
          const g = c.createLinearGradient(0, -s, 0, s)
          g.addColorStop(0, ink(rgb(1.22)))
          g.addColorStop(0.5, ink(rgb(1.02)))
          g.addColorStop(0.52, ink(rgb(0.9)))
          g.addColorStop(1, ink(rgb(0.7)))
          c.fillStyle = g
          c.fill()
          c.strokeStyle = ink(rgb(1.3))
          c.lineWidth = 0.8
          c.beginPath()
          for (const q of [-0.9, 0, 0.9]) {
            c.moveTo(-s * 0.55, 0)
            c.lineTo(-s * 0.55 + Math.cos(q) * s * 1.15, Math.sin(q) * s * 0.62)
          }
          c.stroke()
          c.restore()
        }
    }
  },
  // Wire netting, one metre square.
  function net(c, ink) {
    c.fillStyle = ink('#9da19f', true)
    c.fillRect(0, 0, side, side)
    c.strokeStyle = ink('#a9adab')
    c.lineWidth = 5
    const w = side / 12
    for (let k = -12; k <= 24; k++) {
      c.beginPath()
      c.moveTo(k * w, 0)
      c.lineTo(k * w + side, side)
      c.moveTo(k * w, 0)
      c.lineTo(k * w - side, side)
      c.stroke()
    }
  },
  function soil(c, ink, r) {
    c.fillStyle = ink('#d8d4cc')
    c.fillRect(0, 0, side, side)
    speckle(c, ink, r, 9000, ['#8c857a', '#ffffff', '#b2aba0', '#6f685f'], 0.5)
  },
  function cloth(c, ink, r) {
    for (let x = 0; x < side; x += 4) {
      const v = 226 + Math.round(22 * Math.sin(x / 37) + 9 * Math.sin(x / 11))
      c.fillStyle = ink(grey(Math.min(255, v)))
      c.fillRect(x, 0, 4, side)
    }
    c.globalAlpha = 0.25
    for (const y of [12, 488]) {
      c.fillStyle = ink('#777777')
      c.fillRect(0, y, side, 4)
    }
    c.globalAlpha = 1
  },
  // Firewood seen from its cut ends, one metre square.
  function logs(c, ink, r) {
    c.fillStyle = ink('#2c211a')
    c.fillRect(0, 0, side, side)
    for (let j = 0; j < 9; j++)
      for (let k = 0; k < 9; k++) {
        const x = (k + (j % 2) * 0.5) * 57 + r() * 9,
          y = j * 57 + 27 + r() * 9,
          s = 21 + r() * 9
        c.fillStyle = ink('#5b4634')
        c.beginPath()
        c.arc(x, y, s, 0, 7)
        c.fill()
        c.fillStyle = ink(['#c69f70', '#b58a5b', '#d3b083', '#a87f56'][Math.floor(r() * 4)])
        c.beginPath()
        c.arc(x, y, s - 4, 0, 7)
        c.fill()
        c.strokeStyle = ink('#8c6844')
        c.lineWidth = 1.5
        c.beginPath()
        c.arc(x, y, s * 0.45, 0, 7)
        c.stroke()
      }
  },
  // Old plaster and poured concrete, two metres square, darker at the foot.
  function plaster(c, ink, r) {
    const g = c.createLinearGradient(0, 0, 0, side)
    g.addColorStop(0, ink('#d9d5cc'))
    g.addColorStop(0.7, ink('#cbc6bc'))
    g.addColorStop(1, ink('#98928a'))
    c.fillStyle = g
    c.fillRect(0, 0, side, side)
    // Stains with a soft edge: each one is laid down in thin coats.
    for (let k = 0; k < 34; k++) {
      const x = r() * side,
        y = r() * side,
        a = 24 + r() * 70,
        b = 14 + r() * 40,
        t = r() * 3
      c.fillStyle = ink(r() < 0.5 ? '#77716a' : '#fffaf0')
      c.globalAlpha = 0.02
      for (let q = 1; q < 7; q++) {
        c.beginPath()
        c.ellipse(x, y, (a * q) / 6, (b * q) / 6, t, 0, 7)
        c.fill()
      }
    }
    for (let k = 0; k < 34; k++) {
      c.globalAlpha = 0.04 + r() * 0.08
      c.fillStyle = ink('#5f584f')
      c.fillRect(r() * side, 0, 1 + r() * 4, 30 + r() * 200)
    }
    c.globalAlpha = 1
    speckle(c, ink, r, 2600, ['#7d766b', '#f4efe6'], 0.3)
  },
]
function speckle(c, ink, r, n, tones, alpha) {
  c.globalAlpha = alpha
  for (let k = 0; k < n; k++) {
    c.fillStyle = ink(tones[k % tones.length])
    c.fillRect(r() * side, r() * side, 1 + r() * 2.4, 1 + r() * 2)
  }
  c.globalAlpha = 1
}

// ------------------------------------------------------------------ the cars
// A sheet per body: the side on top, the roof under it, nose and tail at the foot.
// yardCars.js folds the body out of the same measures.
const X = (z) => ((z + span / 2) / span) * side,
  Y = (y) => 182 - (y / tall) * 182
function car(b) {
  return (c, ink) => {
    c.fillStyle = ink('#ffffff')
    c.fillRect(0, 0, side, side)
    const poly = (pts, tone, keeps = true) => {
      c.beginPath()
      for (const [z, y] of pts) c.lineTo(X(z), Y(y))
      c.closePath()
      c.fillStyle = tone.addColorStop ? tone : ink(tone, keeps)
      c.fill()
    }
    const rect = (z0, y0, z1, y1, tone, keeps = true) => poly([[z0, y0], [z1, y0], [z1, y1], [z0, y1]], tone, keeps)
    const seam = (pts, tone = '#7d7d7d', w = 1.4, keeps = false) => {
      c.strokeStyle = ink(tone, keeps)
      c.lineWidth = w
      c.beginPath()
      for (const [z, y] of pts) c.lineTo(X(z), Y(y))
      c.stroke()
    }
    // Light falls off below the crease of the door.
    const shade = c.createLinearGradient(0, Y(b.belt), 0, Y(0.2))
    shade.addColorStop(0, ink('#ffffff'))
    shade.addColorStop(0.35, ink('#f2f2f2'))
    shade.addColorStop(0.42, ink('#dcdcdc'))
    shade.addColorStop(1, ink('#b9b9b9'))
    c.fillStyle = shade
    c.fillRect(0, Y(b.belt), side, Y(0) - Y(b.belt))
    if (b.trim) rect(-b.long / 2, b.trim - 0.045, b.long / 2, b.trim + 0.045, '#26282a')
    rect(-b.long / 2, 0, b.long / 2, b.sill, '#202224')
    if (b.bumper === 'dark') {
      rect(-b.long / 2, 0, -b.long / 2 + 0.24, 0.6, '#2b2d2f')
      rect(b.long / 2 - 0.24, 0, b.long / 2, 0.56, '#2b2d2f')
    }
    for (const z of b.axles) {
      c.fillStyle = ink('#0b0b0c', true)
      c.beginPath()
      c.arc(X(z), Y(b.wheel), ((b.wheel * 1.2) / span) * side, 0, 7)
      c.fill()
      c.fillRect(X(z - b.wheel * 1.12), Y(b.wheel), X(z + b.wheel * 1.12) - X(z - b.wheel * 1.12), 40)
    }
    for (const w of b.windows) {
      const mid = w.reduce((s, p) => [s[0] + p[0] / w.length, s[1] + p[1] / w.length], [0, 0])
      poly(w.map(([z, y]) => [z + Math.sign(z - mid[0]) * 0.035, y + Math.sign(y - mid[1]) * 0.03]), b.chrome ? '#8f9294' : '#17181a')
      const g = c.createLinearGradient(0, Y(b.high), 0, Y(b.belt))
      g.addColorStop(0, ink('#3c4850', true))
      g.addColorStop(0.45, ink('#20282d', true))
      g.addColorStop(1, ink('#151b1f', true))
      poly(w, g)
      const lo = Math.min(...w.map((p) => p[0])),
        hi = Math.max(...w.map((p) => p[0]))
      c.save()
      c.beginPath()
      for (const [z, y] of w) c.lineTo(X(z), Y(y))
      c.clip()
      c.globalAlpha = 0.22
      poly([[lo + (hi - lo) * 0.25, b.belt], [lo + (hi - lo) * 0.45, b.belt], [lo + (hi - lo) * 0.75, b.high], [lo + (hi - lo) * 0.55, b.high]], '#c9d8df')
      c.globalAlpha = 1
      c.restore()
    }
    for (const line of b.seams) seam(line)
    for (const [z, y] of b.handles) {
      rect(z - 0.09, y - 0.015, z + 0.09, y + 0.02, '#1d1e20')
      if (b.chrome) rect(z - 0.085, y, z + 0.085, y + 0.018, '#c8cacb')
    }
    const nose = b.long / 2,
      tail = -b.long / 2
    rect(nose - b.lamp[0] - 0.02, b.lamp[1] - 0.015, nose, b.lamp[2] + 0.015, '#1c1e20')
    rect(nose - b.lamp[0], b.lamp[1], nose, b.lamp[2], b.old ? '#d98a35' : '#c3cccf')
    if (!b.old) rect(nose - b.lamp[0] * 0.8, b.lamp[1] + 0.03, nose, b.lamp[2] - 0.05, '#eef2f2')
    rect(tail, b.tail[1], tail + b.tail[0], b.tail[2], '#5c0f11')
    rect(tail, b.tail[1] + 0.025, tail + b.tail[0] - 0.02, b.tail[2] - 0.025, '#a01a19')

    // The roof, bonnet and boot from above.
    c.save()
    c.translate(0, 182)
    const V = (x) => ((x + broad / 2) / broad) * 182
    c.fillStyle = ink('#ffffff')
    c.fillRect(0, 0, side, 182)
    c.strokeStyle = ink('#909090')
    c.lineWidth = 1.4
    c.strokeRect(X(b.bonnet[0]), V(-b.wide * 0.41), X(b.bonnet[1]) - X(b.bonnet[0]), V(b.wide * 0.41) - V(-b.wide * 0.41))
    if (b.rails)
      for (const x of [-0.56, 0.56]) {
        c.fillStyle = ink('#3a3c3e', true)
        c.fillRect(X(b.rails[0]), V(x) - 3, X(b.rails[1]) - X(b.rails[0]), 6)
      }
    if (b.hatch) {
      c.fillStyle = ink('#20272c', true)
      c.fillRect(X(b.hatch[0]), V(-0.36), X(b.hatch[1]) - X(b.hatch[0]), V(0.36) - V(-0.36))
    }
    c.restore()

    // Nose and tail. The glass of the windscreen and the rear window sits here too.
    for (const back of [false, true]) {
      const px = (x) => (((back ? -x : x) + broad / 2) / broad) * 256 + (back ? 256 : 0),
        py = (y) => 364 + 148 * (1 - y / tall)
      const box = (x0, y0, x1, y1, tone, keeps = true) => {
        c.fillStyle = tone.addColorStop ? tone : ink(tone, keeps)
        const a = px(x0),
          d = px(x1)
        c.fillRect(Math.min(a, d), py(y1), Math.abs(d - a), py(y0) - py(y1))
      }
      const both = (x0, y0, x1, y1, tone, keeps) => {
        box(x0, y0, x1, y1, tone, keeps)
        box(-x1, y0, -x0, y1, tone, keeps)
      }
      c.fillStyle = ink('#f4f4f4')
      c.fillRect(back ? 256 : 0, 364, 256, 148)
      const pane = back ? b.rear : b.screen,
        w = b.wide / 2
      const glass = c.createLinearGradient(0, py(pane[1]), 0, py(pane[0]))
      glass.addColorStop(0, ink('#3a464e', true))
      glass.addColorStop(0.5, ink('#1f272c', true))
      glass.addColorStop(1, ink('#141a1e', true))
      const trapeze = (e, tone) => {
        c.beginPath()
        for (const [x, y] of [[-pane[2] - e, pane[0] - e * 0.6], [pane[2] + e, pane[0] - e * 0.6], [pane[3] + e, pane[1] + e * 0.6], [-pane[3] - e, pane[1] + e * 0.6]]) c.lineTo(px(x), py(y))
        c.closePath()
        c.fillStyle = tone
        c.fill()
      }
      trapeze(0.04, ink('#161719', true))
      trapeze(0, glass)
      const dark = b.bumper === 'dark'
      if (!back) {
        // Wipers, grille, lamps, bumper with its air intake, a plate without a number.
        c.strokeStyle = ink('#0c0d0e', true)
        c.lineWidth = 2
        for (const x of [-0.5, 0.05]) {
          c.beginPath()
          c.moveTo(px(x), py(pane[0] + 0.02))
          c.lineTo(px(x + 0.42), py(pane[0] + 0.07))
          c.stroke()
        }
        const [gx, g0, g1, bars] = b.grille
        box(-gx, g0, gx, g1, b.chrome || b.old ? '#a9abac' : '#2a2c2e')
        box(-gx + 0.03, g0 + 0.025, gx - 0.03, g1 - 0.025, '#121314')
        for (let k = 1; k < bars; k++)
          if (b.old) box(-gx + (2 * gx * k) / bars - 0.008, g0 + 0.02, -gx + (2 * gx * k) / bars + 0.008, g1 - 0.02, '#9b9d9e')
          else box(-gx + 0.03, g0 + ((g1 - g0) * k) / bars - 0.007, gx - 0.03, g0 + ((g1 - g0) * k) / bars + 0.007, '#8b8e90')
        const [l0, l1] = [b.lamp[1], b.lamp[2]],
          inner = b.lampIn
        both(inner, l0, w, l1, '#1f2224')
        if (b.round) {
          for (const s of [-1, 1]) {
            c.fillStyle = ink('#e6ebec', true)
            c.beginPath()
            c.ellipse(px(s * (inner + w - 0.12) * 0.5), py((l0 + l1) / 2), 13.5, 8, 0, 0, 7)
            c.fill()
          }
        } else {
          both(inner + 0.02, l0 + 0.02, w - 0.03, l1 - 0.02, '#cfd8da')
          both(inner + 0.05, l0 + 0.035, inner + 0.17, l1 - 0.03, '#f7fafa')
          both(w - 0.13, l0 + 0.03, w - 0.04, l1 - 0.03, b.old ? '#dc8b32' : '#e9eff0')
        }
        box(-w, 0, w, b.bump[1], dark ? '#2c2e30' : '#efefef', dark)
        if (!dark) {
          // The dark lip runs on into the sills of the sides.
          box(-w, 0, w, b.sill + 0.07, '#232527')
          box(-w * 0.62, b.bump[0] - 0.04, w * 0.62, b.bump[0] + 0.12, '#17181a')
          both(w * 0.7, b.bump[0], w * 0.86, b.bump[0] + 0.09, '#d5dada')
        } else box(-w, b.bump[1] - 0.05, w, b.bump[1], '#b0b3b4')
        box(-0.27, b.plate[0], 0.27, b.plate[0] + 0.115, '#202224')
        box(-0.255, b.plate[0] + 0.012, 0.255, b.plate[0] + 0.103, '#eceae2')
        for (const x of [-0.17, -0.1, 0, 0.07, 0.16]) box(x - 0.02, b.plate[0] + 0.035, x + 0.02, b.plate[0] + 0.08, '#66686a')
      } else {
        const [, t0, t1, tIn] = b.tail
        both(tIn, t0, w, t1, '#5c0f11')
        both(tIn + 0.02, t0 + 0.02, w - 0.02, (t0 + t1) / 2, '#c22a22')
        both(tIn + 0.03, (t0 + t1) / 2 + 0.01, tIn + 0.03 + (w - tIn) * 0.45, t1 - 0.02, b.old ? '#d8913b' : '#e0d9d4')
        c.strokeStyle = ink('#8a8a8a')
        c.lineWidth = 1.3
        c.strokeRect(px(w * 0.93), py(pane[0] - 0.02), px(-w * 0.93) - px(w * 0.93), py(b.bump[1]) - py(pane[0] - 0.02))
        box(-w, 0, w, b.bump[1], dark ? '#2c2e30' : '#ececec', dark)
        if (dark) box(-w, b.bump[1] - 0.05, w, b.bump[1], '#b0b3b4')
        else box(-w, 0, w, 0.33, '#232527')
        box(-0.27, b.plate[1], 0.27, b.plate[1] + 0.115, '#202224')
        box(-0.255, b.plate[1] + 0.012, 0.255, b.plate[1] + 0.103, '#eceae2')
        for (const x of [-0.17, -0.1, 0, 0.07, 0.16]) box(x - 0.02, b.plate[1] + 0.035, x + 0.02, b.plate[1] + 0.08, '#66686a')
      }
    }
  }
}

// Four wheels on one sheet: the steel rims of a Lada and a Niva, two of light metal.
function wheels(c, ink, r) {
  c.fillStyle = ink('#101113', true)
  c.fillRect(0, 0, side, side)
  const q = side / 4
  for (let n = 0; n < 4; n++) {
    const x = q + (n % 2) * 2 * q,
      y = q + Math.floor(n / 2) * 2 * q
    const round = (d, tone) => {
      c.fillStyle = tone.addColorStop ? tone : ink(tone, true)
      c.beginPath()
      c.arc(x, y, d * q * 0.96, 0, 7)
      c.fill()
    }
    // Rubber with a paler line of dust, then the bed of the rim.
    round(1, '#1b1c1e')
    round(0.93, '#262729')
    round(0.82, '#1a1b1d')
    const steel = n < 2
    const metal = c.createLinearGradient(x, y - q * 0.7, x, y + q * 0.7)
    for (const [t, v] of steel ? [[0, '#c4c6c5'], [0.5, '#8f9290'], [1, '#5f6160']] : [[0, '#d9dcdd'], [0.5, '#a7abad'], [1, '#737779']]) metal.addColorStop(t, ink(v, true))
    round(0.68, steel ? '#5c5e5e' : '#c0c4c5')
    round(0.635, steel ? metal : '#141516')
    if (steel) {
      // Holes near the edge, a cap of bright tin.
      const holes = n ? 5 : 12
      for (let k = 0; k < holes; k++) {
        const a = (k / holes) * 2 * Math.PI
        c.fillStyle = ink('#191a1b', true)
        c.beginPath()
        c.ellipse(x + Math.cos(a) * q * 0.49, y + Math.sin(a) * q * 0.49, q * (n ? 0.085 : 0.045), q * (n ? 0.15 : 0.07), a, 0, 7)
        c.fill()
      }
      round(0.36, '#6c6f6e')
      round(0.33, metal)
      round(0.17, '#d5d7d6')
      round(0.15, '#a9acab')
    } else {
      const spokes = n === 2 ? 5 : 10
      round(0.5, '#1e2021')
      round(0.3, '#2b2d2e')
      for (let k = 0; k < spokes; k++) {
        const a = (k / spokes) * 2 * Math.PI - Math.PI / 2,
          near = n === 2 ? 0.34 : 0.16,
          wide = n === 2 ? 0.17 : 0.075
        c.fillStyle = metal
        c.beginPath()
        for (const [d, e] of [[0.12, -near], [0.65, -wide], [0.65, wide], [0.12, near]]) c.lineTo(x + Math.cos(a + e * (d < 0.2 ? 2 : 1)) * d * q * 0.96, y + Math.sin(a + e * (d < 0.2 ? 2 : 1)) * d * q * 0.96)
        c.fill()
      }
      round(0.17, metal)
      round(0.1, '#5a5d5f')
    }
  }
}

let stack
export function yardSheets() {
  if (stack) return stack
  const px = phone ? 256 : side,
    all = [...drawings, ...bodies.map(car), wheels]
  const data = new Uint8Array(px * px * 4 * all.length)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = px
  const c = canvas.getContext('2d', { willReadFrequently: true })
  for (const [n, draw] of all.entries()) {
    const layer = data.subarray(n * px * px * 4, (n + 1) * px * px * 4)
    for (const mask of [false, true]) {
      c.setTransform(px / side, 0, 0, px / side, 0, 0)
      c.globalAlpha = 1
      // A fresh row of numbers for each pass, so both drawings match.
      draw(c, mask ? (_, keeps) => (keeps ? '#000000' : '#ffffff') : (tone) => tone, noise(n * 977 + 5))
      const seen = c.getImageData(0, 0, px, px).data
      if (mask) for (let k = 3; k < layer.length; k += 4) layer[k] = seen[k - 3]
      else layer.set(seen)
    }
  }
  stack = new T.DataArrayTexture(data, px, px, all.length)
  stack.colorSpace = T.SRGBColorSpace
  stack.wrapS = stack.wrapT = T.RepeatWrapping
  stack.minFilter = T.LinearMipmapLinearFilter
  stack.magFilter = T.LinearFilter
  stack.generateMipmaps = true
  stack.anisotropy = Math.min(phone ? 2 : 8, renderer.capabilities.getMaxAnisotropy())
  if (phone) sentOnce(stack)
  stack.needsUpdate = true
  return stack
}
