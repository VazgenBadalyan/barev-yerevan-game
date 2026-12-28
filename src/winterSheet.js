// One painted sheet for everything the winter fair is made of: boards, needles,
// snow, wrapping paper, shelves of goods and Armenian signs. Nothing is a photo and
// no shop of the real fair is named.
import * as T from 'three'
import { paint, phone, rnd, pick } from './engine.js'
import { evening } from './squareShow.js'
import { cells } from './winterKit.js'

const { PI, sin, cos } = Math,
  TAU = PI * 2
const hy = '"Noto Sans Armenian", "Mshtakan", sans-serif'
export const signs = ['ԳԼԻՆՏՎԵՅՆ', 'ՆՎԵՐՆԵՐ', 'ՄԵՂՐ · ՉԻՐ', 'ԳԱԹԱ', 'ԳԼԽԱՐԿՆԵՐ', 'ՄՈՄԵՐ', 'ՍՈՒՐՃ · ԹԵՅ', 'ԽԱՂԱԼԻՔՆԵՐ']
export const banners = ['ՇՆՈՐՀԱՎՈՐ ՆՈՐ ՏԱՐԻ', 'ՁՄԵՌԱՅԻՆ ՏՈՆԱՎԱՃԱՌ', 'ՍԱՀԱԴԱՇՏ', 'ԲԱՐԻ ԳԱԼՈՒՍՏ', 'ՆՈՐ ՏԱՐԻ', 'ԵՐԵՎԱՆ']

function flake(c, x, y, r, w = r * 0.13) {
  c.lineWidth = w
  c.lineCap = 'round'
  c.beginPath()
  for (let i = 0; i < 6; i++) {
    const a = (TAU * i) / 6 + PI / 6
    c.moveTo(x, y)
    c.lineTo(x + r * cos(a), y + r * sin(a))
    for (const k of [-1, 1]) {
      const p = [x + r * 0.58 * cos(a), y + r * 0.58 * sin(a)]
      c.moveTo(...p)
      c.lineTo(p[0] + r * 0.33 * cos(a + k * 0.8), p[1] + r * 0.33 * sin(a + k * 0.8))
    }
  }
  c.stroke()
}
function words(c, text, w, h, size, room = 0.9) {
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = `800 ${size}px ${hy}`
  c.fillText(text, w / 2, h * 0.54, w * room)
}
const grain = (c, w, h, n, tones) => {
  for (let i = 0; i < n; i++) {
    c.fillStyle = pick(tones)
    c.fillRect(rnd(-w * 0.2, w), rnd(0, h), rnd(w * 0.03, w * 0.4), rnd(0.4, h * 0.008))
  }
}
// A branch of fir seen from above, nothing between the needles.
function twig(c, w, h, frosted) {
  c.clearRect(0, 0, w, h)
  c.lineCap = 'round'
  const needles = (x0, y0, x1, y1, long, n) => {
    const a = Math.atan2(y1 - y0, x1 - x0)
    c.strokeStyle = '#5a4a38'
    c.lineWidth = h * 0.018
    c.beginPath()
    c.moveTo(x0, y0)
    c.lineTo(x1, y1)
    c.stroke()
    for (let i = 0; i < n; i++) {
      const t = i / n,
        side = i % 2 ? 1 : -1,
        l = long * (1 - 0.55 * t) * rnd(0.75, 1.1),
        b = a + side * rnd(0.6, 1.05),
        x = x0 + (x1 - x0) * t,
        y = y0 + (y1 - y0) * t
      const white = frosted && rnd() < 0.62,
        v = Math.round(rnd(120, 235))
      c.strokeStyle = white ? pick(['#ffffff', '#e8f0f8', '#d6e2ee']) : `rgb(${v * 0.86},${v},${v * 0.8})`
      c.lineWidth = h * (white ? rnd(0.012, 0.024) : rnd(0.007, 0.014))
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x + l * cos(b), y + l * sin(b))
      c.stroke()
    }
  }
  const m = h / 2
  for (let i = 0; i < 8; i++) {
    const t = 0.04 + i * 0.105,
      reach = h * 0.46 * (1 - 0.62 * t)
    for (const k of [-1, 1]) needles(w * t, m, w * t + reach * 1.05, m + k * reach * rnd(0.72, 0.9), h * 0.17, 54)
  }
  needles(0, m, w * 0.95, m, h * 0.19, 170)
}
const drawings = {
  plank(c, w, h) {
    const n = 8
    for (let i = 0; i < n; i++) {
      const v = Math.round(rnd(196, 246))
      c.fillStyle = `rgb(${v},${v - 5},${v - 12})`
      c.fillRect(0, (h * i) / n, w, h / n)
    }
    grain(c, w, h, 900, ['#3b1d0a14', '#3b1d0a22', '#ffffff1c', '#0000000e'])
    for (let i = 0; i < 9; i++) {
      const x = rnd(0, w),
        y = (h * (Math.floor(rnd(0, n)) + 0.5)) / n
      for (let k = 4; k > 0; k--) {
        c.fillStyle = '#3b1d0a26'
        c.beginPath()
        c.ellipse(x, y, k * w * 0.008, k * h * 0.004, 0, 0, TAU)
        c.fill()
      }
    }
    for (let i = 0; i < n; i++) {
      c.fillStyle = '#1a0c04cc'
      c.fillRect(0, (h * i) / n, w, h * 0.007)
      c.fillStyle = '#ffffff40'
      c.fillRect(0, (h * i) / n + h * 0.007, w, h * 0.005)
    }
  },
  needle(c, w, h) {
    c.fillStyle = '#4e5a4a'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 5200; i++) {
      const v = Math.round(rnd(70, 255)),
        x = rnd(0, w),
        y = rnd(0, h),
        a = -PI / 2 + rnd(-1.05, 1.05),
        l = h * rnd(0.03, 0.075)
      c.strokeStyle = `rgba(${v * 0.92},${v},${v * 0.86},.8)`
      c.lineWidth = rnd(0.5, h * 0.006)
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x + l * cos(a), y + l * sin(a))
      c.stroke()
    }
  },
  snow(c, w, h) {
    c.fillStyle = '#eef3f9'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 60; i++) {
      const x = rnd(0, w),
        y = rnd(0, h),
        r = rnd(w * 0.05, w * 0.2),
        g = c.createRadialGradient(x, y, 0, x, y, r)
      g.addColorStop(0, pick(['#ffffff66', '#cfdcec44', '#ffffff55']))
      g.addColorStop(1, '#ffffff00')
      c.fillStyle = g
      c.fillRect(x - r, y - r, r * 2, r * 2)
    }
    for (let i = 0; i < 700; i++) {
      c.fillStyle = pick(['#ffffffcc', '#b9cbe055'])
      c.fillRect(rnd(0, w), rnd(0, h), rnd(0.5, 1.6), rnd(0.5, 1.6))
    }
  },
  plain(c, w, h) {
    c.fillStyle = '#fff'
    c.fillRect(0, 0, w, h)
  },
  dots(c, w, h) {
    c.fillStyle = '#cfcfcf'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#fff'
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        c.beginPath()
        c.arc((w * (i + (j % 2 ? 0.75 : 0.25))) / 4, (h * (j + 0.5)) / 4, w * 0.045, 0, TAU)
        c.fill()
      }
  },
  stripes(c, w, h) {
    c.fillStyle = '#fff'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#c4b8b0'
    for (let i = 0; i < 6; i++) c.fillRect((w * i) / 6, 0, w / 13, h)
  },
  flakes(c, w, h) {
    c.fillStyle = '#c9ccd0'
    c.fillRect(0, 0, w, h)
    c.strokeStyle = '#fff'
    for (const [x, y, r] of [[0.27, 0.27, 0.16], [0.76, 0.74, 0.18], [0.76, 0.22, 0.09], [0.24, 0.76, 0.1]]) flake(c, w * x, h * y, w * r)
  },
  knit(c, w, h) {
    c.fillStyle = '#b9b2ae'
    c.fillRect(0, 0, w, h)
    const n = 10
    c.lineWidth = w / n / 3.1
    c.lineCap = 'round'
    for (let i = 0; i < n; i++)
      for (let j = 0; j <= n; j++) {
        c.strokeStyle = j % 5 === 2 ? '#ffffff' : '#e4dcd6'
        c.beginPath()
        c.moveTo((w * (i + 0.12)) / n, (h * (j - 0.45)) / n)
        c.lineTo((w * (i + 0.5)) / n, (h * j) / n)
        c.lineTo((w * (i + 0.88)) / n, (h * (j - 0.45)) / n)
        c.stroke()
      }
  },
  tin(c, w, h) {
    for (let i = 0; i < 12; i++) {
      const g = c.createLinearGradient((w * i) / 12, 0, (w * (i + 1)) / 12, 0)
      g.addColorStop(0, '#b5b5b5')
      g.addColorStop(0.25, '#ffffff')
      g.addColorStop(0.7, '#e6e6e6')
      g.addColorStop(1, '#a4a4a4')
      c.fillStyle = g
      c.fillRect((w * i) / 12, 0, w / 12 + 1, h)
    }
    for (let i = 0; i < 60; i++) {
      c.fillStyle = pick(['#00000010', '#ffffff22'])
      c.fillRect(rnd(0, w), rnd(0, h), rnd(1, 4), rnd(2, h * 0.3))
    }
  },
  spray: (c, w, h) => twig(c, w, h, false),
  frosted: (c, w, h) => twig(c, w, h, true),
}
// Three shelves in warm light. `thing` draws one article standing at x, y.
function shelves(c, w, h, rows, thing) {
  const g = c.createLinearGradient(0, 0, 0, h)
  g.addColorStop(0, '#a5692f')
  g.addColorStop(1, '#5d3414')
  c.fillStyle = g
  c.fillRect(0, 0, w, h)
  grain(c, w, h, 220, ['#2a120420', '#ffd59a18'])
  for (let j = 0; j < rows; j++) {
    const y = (h * (j + 1)) / rows - h * 0.045
    c.fillStyle = '#00000050'
    c.fillRect(0, y - h * 0.2, w, h * 0.2)
    thing(y, h / rows, j)
    c.fillStyle = '#d99a55'
    c.fillRect(0, y, w, h * 0.028)
    c.fillStyle = '#3a1c08'
    c.fillRect(0, y + h * 0.028, w, h * 0.017)
  }
  const light = c.createRadialGradient(w / 2, -h * 0.1, 0, w / 2, h * 0.2, w * 0.62)
  light.addColorStop(0, '#ffe6b38a')
  light.addColorStop(1, '#2a100000')
  c.fillStyle = light
  c.fillRect(0, 0, w, h)
}
const bottle = (c, x, y, s, hue) => {
  c.fillStyle = hue
  c.beginPath()
  c.roundRect(x - s * 0.14, y - s * 0.62, s * 0.28, s * 0.62, s * 0.05)
  c.fill()
  c.fillRect(x - s * 0.05, y - s * 0.86, s * 0.1, s * 0.3)
  c.fillStyle = '#f3e6cb'
  c.fillRect(x - s * 0.12, y - s * 0.42, s * 0.24, s * 0.2)
  c.fillStyle = '#ffffff55'
  c.fillRect(x - s * 0.1, y - s * 0.6, s * 0.03, s * 0.56)
}
const jar = (c, x, y, s, hue) => {
  c.fillStyle = hue
  c.beginPath()
  c.roundRect(x - s * 0.2, y - s * 0.48, s * 0.4, s * 0.48, s * 0.07)
  c.fill()
  c.fillStyle = '#f1dfb8'
  c.fillRect(x - s * 0.21, y - s * 0.56, s * 0.42, s * 0.12)
  c.fillStyle = '#ffffff66'
  c.fillRect(x - s * 0.15, y - s * 0.42, s * 0.04, s * 0.34)
}
const glassBall = (c, x, y, r, hue) => {
  const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r)
  g.addColorStop(0, '#fff')
  g.addColorStop(0.22, hue)
  g.addColorStop(1, '#1a0508')
  c.fillStyle = g
  c.beginPath()
  c.arc(x, y, r, 0, TAU)
  c.fill()
  c.fillStyle = '#e8c06a'
  c.fillRect(x - r * 0.16, y - r * 1.2, r * 0.32, r * 0.26)
}
const goods = [
  // Hot wine: pots, cups, oranges.
  (c, w, h) =>
    shelves(c, w, h, 3, (y, s, j) => {
      for (let x = s * 0.4; x < w; x += s * (j === 1 ? 0.62 : 0.44)) {
        if (j === 1) {
          c.fillStyle = '#b4562c'
          c.beginPath()
          c.roundRect(x - s * 0.24, y - s * 0.46, s * 0.48, s * 0.46, s * 0.09)
          c.fill()
          c.fillStyle = '#f0b070'
          c.fillRect(x - s * 0.27, y - s * 0.5, s * 0.54, s * 0.07)
        } else if (j) {
          c.fillStyle = pick(['#c8232c', '#f4efe2', '#1f5f46'])
          c.fillRect(x - s * 0.13, y - s * 0.34, s * 0.26, s * 0.34)
          c.strokeStyle = c.fillStyle
          c.lineWidth = s * 0.05
          c.strokeRect(x + s * 0.13, y - s * 0.27, s * 0.09, s * 0.16)
        } else bottle(c, x, y, s, pick(['#4b0f1c', '#6b1626', '#234226']))
      }
    }),
  // Glass balls and toys.
  (c, w, h) =>
    shelves(c, w, h, 3, (y, s, j) => {
      for (let x = s * 0.3; x < w; x += s * 0.5) glassBall(c, x, y - s * 0.24, s * rnd(0.17, 0.25), pick(['#d41f2c', '#e3a93a', '#1f7f8c', '#c7ccd6', '#1f7a3f']))
      if (j === 0)
        for (let x = s * 0.5; x < w; x += s * 1.4) {
          c.fillStyle = '#ffd66a'
          c.beginPath()
          for (let i = 0; i < 10; i++) c.lineTo(x + s * (i % 2 ? 0.1 : 0.24) * sin((TAU * i) / 10), y - s * 0.72 - s * (i % 2 ? 0.1 : 0.24) * cos((TAU * i) / 10))
          c.fill()
        }
    }),
  // Honey, preserves, dried fruit on strings.
  (c, w, h) =>
    shelves(c, w, h, 3, (y, s, j) => {
      if (j)
        for (let x = s * 0.32; x < w; x += s * 0.5) jar(c, x, y, s * 1.15, pick(['#e29a1c', '#c8701a', '#8e2a1c', '#f0b63a', '#5b2a14']))
      else
        for (let x = s * 0.2; x < w; x += s * 0.21) {
          c.strokeStyle = pick(['#5e2612', '#8a3b16', '#c26a22', '#3c1a10'])
          c.lineWidth = s * 0.12
          c.lineCap = 'round'
          c.beginPath()
          c.moveTo(x, y - s * 0.92)
          c.lineTo(x + rnd(-1, 1), y - s * rnd(0.08, 0.2))
          c.stroke()
        }
    }),
  // Gata, buns and trays of sweets.
  (c, w, h) =>
    shelves(c, w, h, 3, (y, s, j) => {
      for (let x = s * 0.45; x < w; x += s * (j === 1 ? 0.5 : 0.8)) {
        const r = s * (j === 1 ? 0.22 : 0.36)
        c.fillStyle = '#8f4f1b'
        c.beginPath()
        c.ellipse(x, y - r * 0.55, r, r * 0.6, 0, 0, TAU)
        c.fill()
        c.fillStyle = pick(['#dc9a45', '#e7ab58', '#cf8736'])
        c.beginPath()
        c.ellipse(x, y - r * 0.68, r * 0.92, r * 0.5, 0, 0, TAU)
        c.fill()
        c.strokeStyle = '#8f4f1b'
        c.lineWidth = s * 0.025
        c.beginPath()
        for (let k = -2; k < 3; k++) c.moveTo(x + r * 0.3 * k - r * 0.15, y - r), c.lineTo(x + r * 0.3 * k + r * 0.15, y - r * 0.35)
        c.stroke()
      }
    }),
  // Knitted hats, scarves and socks.
  (c, w, h) =>
    shelves(c, w, h, 2, (y, s, j) => {
      for (let x = s * 0.26; x < w; x += s * 0.42) {
        const hue = pick(['#b3202a', '#e8dcc4', '#1f5f46', '#2c4a7c', '#a86a2c', '#e3e6ea'])
        c.fillStyle = hue
        if (j) {
          c.beginPath()
          c.ellipse(x, y - s * 0.1, s * 0.19, s * 0.36, 0, PI, TAU)
          c.fill()
          c.fillStyle = '#ffffffb8'
          c.fillRect(x - s * 0.2, y - s * 0.13, s * 0.4, s * 0.1)
          c.beginPath()
          c.arc(x, y - s * 0.47, s * 0.07, 0, TAU)
          c.fill()
        } else {
          c.fillRect(x - s * 0.13, y - s * 0.94, s * 0.26, s * 0.84)
          c.fillStyle = '#ffffff70'
          for (const k of [0.3, 0.38, 0.74, 0.82]) c.fillRect(x - s * 0.13, y - s * k, s * 0.26, s * 0.04)
        }
      }
    }),
  // Candles, clay pomegranates, carved boxes.
  (c, w, h) =>
    shelves(c, w, h, 3, (y, s, j) => {
      for (let x = s * 0.3; x < w; x += s * 0.42) {
        if (j === 1) {
          glassBall(c, x, y - s * 0.21, s * 0.2, pick(['#b3202a', '#8f1a22', '#c4512c']))
          c.fillStyle = '#7a1c18'
          c.beginPath()
          for (const k of [-0.1, -0.04, 0.02, 0.08]) c.lineTo(x + s * k, y - s * 0.4), c.lineTo(x + s * (k + 0.03), y - s * 0.52)
          c.fill()
          continue
        }
        const tall = s * rnd(0.26, 0.62)
        c.fillStyle = pick(['#f5ecd6', '#c8232c', '#e3b45c', '#5b7f6a'])
        c.fillRect(x - s * 0.09, y - tall, s * 0.18, tall)
        c.fillStyle = '#fff2b0'
        c.beginPath()
        c.ellipse(x, y - tall - s * 0.08, s * 0.035, s * 0.085, 0, 0, TAU)
        c.fill()
      }
    }),
]
goods.forEach((draw, i) => (drawings['goods' + i] = draw))
signs.forEach((text, i) => {
  drawings['sign' + i] = (c, w, h) => {
    // The board is six times as wide as it is high.
    c.scale(w / (h * 6.2), 1)
    w = h * 6.2
    const [ground, ink] = [['#3a1e10', '#ffdf9d'], ['#7d1720', '#fff1d8'], ['#1d4434', '#ffe2a0']][i % 3]
    c.fillStyle = ground
    c.fillRect(0, 0, w, h)
    grain(c, w, h, 120, ['#00000022', '#ffffff10'])
    c.strokeStyle = ink
    c.lineWidth = h * 0.035
    c.strokeRect(h * 0.09, h * 0.12, w - h * 0.18, h * 0.76)
    c.fillStyle = ink
    words(c, text, w, h, h * 0.52, 0.72)
    for (const x of [0.36, w / h - 0.36]) flake(c, x * h, h / 2, h * 0.18)
  }
})
banners.forEach((text, i) => {
  drawings['wide' + i] = (c, w, h) => {
    const [ground, ink] = [['#0f2a52', '#ffe3a1'], ['#7d1720', '#ffeccb'], ['#1450a0', '#ffffff'], ['#1d4434', '#ffe2a0'], ['#7d1720', '#ffe3a1'], ['#0f2a52', '#ffffff']][i]
    c.fillStyle = ground
    c.fillRect(0, 0, w, h)
    c.strokeStyle = c.fillStyle = ink
    c.lineWidth = h * 0.03
    c.strokeRect(h * 0.08, h * 0.1, w - h * 0.16, h * 0.8)
    words(c, text, w, h, h * 0.54, 0.76)
    for (const x of [0.5, w / h - 0.5]) flake(c, x * h, h / 2, h * 0.24)
  }
})
// The cloth round the ice: white, yellow, red and blue lengths, as in the photos.
for (let i = 0; i < 8; i++)
  drawings['board' + i] = (c, w, h) => {
    const [ground, ink, text] = [
      ['#f7f9fb', '#1450a0', 'ՍԱՀԱԴԱՇՏ'],
      ['#f3c22c', '#8c1a20', ''],
      ['#c3222c', '#ffffff', 'ՆՈՐ ՏԱՐԻ'],
      ['#f7f9fb', '#5b9bd6', ''],
      ['#1c5cb0', '#ffffff', 'ԵՐԵՎԱՆ'],
      ['#f7f9fb', '#c3222c', 'ՍԱՀԱԴԱՇՏ'],
      ['#f3c22c', '#1450a0', 'ՆՈՐ ՏԱՐԻ'],
      ['#c3222c', '#ffe3a1', ''],
    ][i]
    c.fillStyle = ground
    c.fillRect(0, 0, w, h)
    c.fillStyle = c.strokeStyle = ink
    c.fillRect(0, h * 0.86, w, h * 0.07)
    if (text) {
      words(c, text, w, h * 0.9, h * 0.42, 0.66)
      for (const x of [0.4, w / h - 0.4]) flake(c, x * h, h * 0.44, h * 0.2)
    } else for (let k = 0; k < 6; k++) flake(c, h * (0.4 + k * 0.64), h * (k % 2 ? 0.3 : 0.55), h * (k % 3 ? 0.17 : 0.25))
  }

export function winterSheet() {
  const side = phone ? 1024 : 2048,
    u = side / 16
  const map = paint(side, side, (c) => {
    c.fillStyle = '#fff'
    c.fillRect(0, 0, side, side)
    for (const [name, [x, y, w, h]] of Object.entries(cells)) {
      c.save()
      c.beginPath()
      c.rect(x * u, y * u, w * u, h * u)
      c.clip()
      c.translate(x * u, y * u)
      drawings[name](c, w * u, h * u)
      c.restore()
    }
  })
  map.anisotropy = phone ? 2 : 8
  return map
}

// The light of the bulbs is drawn by fairyLights. Here only shelves, signs and
// painted bars shine a little, more after dark.
export function winterMaterial() {
  const map = winterSheet(),
    side = phone ? 1024 : 2048
  const patch = (s) => {
    s.uniforms.dusk = evening
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 spot;attribute float lit;varying vec4 vSpot;varying float vLit;varying vec2 vSheet;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\nvSpot=spot;vLit=lit*.01;vSheet=uv;')
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float dusk;varying vec4 vSpot;varying float vLit;varying vec2 vSheet;')
      .replace(
        '#include <map_fragment>',
        `vec4 cell=floor(vSpot+.5);
        vec2 grow=cell.zw/16.;
        vec2 inCell=mix(vec2(.012),vec2(.988),fract(vSheet*.99999));
        vec2 sheetAt=vec2(cell.x/16.,1.-(cell.y+cell.w)/16.)+inCell*grow;
        vec4 sampledDiffuseColor=textureGrad(map,sheetAt,dFdx(vSheet)*grow,dFdy(vSheet)*grow);
        // Far away the needles must not thin out.
        vec2 step2=max(abs(dFdx(vSheet)),abs(dFdy(vSheet)))*grow*${side}.;
        sampledDiffuseColor.a=clamp(sampledDiffuseColor.a*(1.+.35*max(0.,log2(max(step2.x,step2.y)))),0.,1.);
        diffuseColor*=sampledDiffuseColor;`,
      )
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*vLit*mix(.28,1.45,dusk);')
  }
  const m = new T.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.78, metalness: 0, alphaTest: 0.42, side: T.DoubleSide }),
    depth = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map, alphaTest: 0.42, side: T.DoubleSide })
  m.onBeforeCompile = depth.onBeforeCompile = patch
  m.customProgramCacheKey = depth.customProgramCacheKey = () => 'winter-fair'
  return { solid: m, depth }
}

// Soft light on the snow under lamps and windows. Only visible after dark.
export function glowMaterial() {
  return new T.ShaderMaterial({
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -4,
    uniforms: { dusk: evening },
    vertexShader: `
      attribute vec2 at;attribute vec3 tone;varying vec2 vAt;varying vec3 vTone;varying float vFar;
      void main(){
        vAt=at;vTone=tone;
        vec4 eye=modelViewMatrix*vec4(position,1.);
        vFar=1.-smoothstep(120.,230.,-eye.z);
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader: `
      uniform float dusk;varying vec2 vAt;varying vec3 vTone;varying float vFar;
      void main(){
        float d=max(0.,1.-dot(vAt,vAt));
        gl_FragColor=vec4(vTone*d*d*.34*dusk*vFar,1.);
        #include <colorspace_fragment>
      }`,
  })
}
