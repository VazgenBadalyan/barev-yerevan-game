// The painting round the stairs of Yeritasardakan: yellow trees by a lake, their mirror
// image in the water, a blue sky with white clouds. A picture of our own in the manner of
// a quick oil sketch, not a copy of the one that hangs there.
//
// Three strips lie over each other in one picture: the left wall, the front with the arch,
// the right wall. The line of the water runs at one height round all three.
import * as T from 'three'
import { dice } from './outingKit.js'
import { haze, soft } from './metroPylonKit.js'

const { PI, sin, cos, floor, min, max } = Math

// One leafy dab: a few dozen strokes of neighbouring colours, light from the upper left.
function dab(tones, seed, long = 1) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), roll = dice(seed)
  c.width = c.height = 96
  for (let i = 0; i < 74; i++) {
    const a = roll() * 2 * PI, r = 42 * Math.sqrt(roll()), x = 48 + r * cos(a), y = 48 + r * sin(a) * 0.86, light = (48 - y) / 60 + (48 - x) / 130 + (roll() - 0.5) * 0.8
    g.save()
    g.translate(x, y)
    g.rotate(-0.7 + roll() * 1.1)
    g.globalAlpha = 0.72 + 0.28 * roll()
    g.fillStyle = tones[max(0, min(tones.length - 1, floor((0.5 - light * 0.5) * tones.length)))]
    g.beginPath()
    g.ellipse(0, 0, 2 + 3.4 * roll(), (3.4 + 4.6 * roll()) * long, 0, 0, 2 * PI)
    g.fill()
    g.restore()
  }
  return c
}
const kinds = {
  gold: ['#ffe27a', '#f4c13d', '#dd9a1f', '#b8741a', '#7d4d17'],
  amber: ['#f7b649', '#e08c26', '#c46b1c', '#944c18', '#5e3416'],
  olive: ['#dfcf5c', '#b4a637', '#87842c', '#5e6626', '#39431f'],
  rust: ['#ec9a4a', '#cf6a2c', '#a94a22', '#7c341d', '#4c2517'],
  pine: ['#5f7f4a', '#41633c', '#2c4a30', '#1e3626', '#14261c'],
  grass: ['#e6cf5e', '#c3ab3c', '#97892f', '#6b6a29', '#454a22'],
}

// w × h pixels show wide × high metres; water: the height of the lake over the floor.
function strip(w, h, { wide, high, water, seed, trees, clouds, pines = 0, gap = null }) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), roll = dice(seed), k = h / high, line = h - water * k
  c.width = w
  c.height = h
  const brushes = Object.fromEntries(Object.entries(kinds).map(([name, tones], i) => [name, [dab(tones, seed + i * 5, name === 'grass' ? 1.6 : 1), dab(tones, seed + i * 5 + 1), dab(tones, seed + i * 5 + 2)]]))
  const put = (kind, x, y, r) => g.drawImage(brushes[kind][floor(roll() * 3)], x - r, y - r * 0.86, 2 * r, 1.72 * r)

  const sky = g.createLinearGradient(0, 0, 0, line)
  sky.addColorStop(0, '#2f78b4')
  sky.addColorStop(0.42, '#5fa5cf')
  sky.addColorStop(0.8, '#a9d2de')
  sky.addColorStop(1, '#dbe6d6')
  g.fillStyle = sky
  g.fillRect(0, 0, w, h)
  // Heaps of cloud: white above, a little blue-grey below.
  g.globalAlpha = 0.95
  g.drawImage(clouds[1], 0, line * 0.05, w * 1.25, line * 0.98)
  g.drawImage(clouds[0], -w * 0.1, -line * 0.06, w * 1.25, line * 0.98)
  g.globalAlpha = 1

  // The far shore, hazy.
  for (let x = -20; x < w + 40; x += 16) put(roll() < 0.6 ? 'olive' : 'gold', x, line - (0.32 + 0.3 * roll() + 0.12 * sin(x * 0.01)) * k, (0.34 + 0.2 * roll()) * k)
  g.fillStyle = 'rgba(190,206,190,.34)'
  g.fillRect(0, line - 1.3 * k, w, 1.3 * k)

  // A tree: a bent trunk, branches, clumps from the dark inside to the bright outside.
  function tree(x, foot, tall, kind, broad = 0.34) {
    const lean = (roll() - 0.5) * 0.24 * tall, top = foot - tall * k
    g.strokeStyle = roll() < 0.5 ? '#4c3a26' : '#d9cfb4'
    g.lineCap = 'round'
    for (let i = 0; i < 6; i++) {
      const a = 0.3 + i * 0.11, s = i % 2 ? 1 : -1, bx = x + lean * k * a, by = foot - tall * k * a
      g.lineWidth = i ? 0.035 * k : 0.09 * k * (tall / 3)
      g.beginPath()
      g.moveTo(i ? bx : x, i ? by : foot)
      g.quadraticCurveTo(i ? bx + s * 0.12 * tall * k : x, i ? by - 0.05 * tall * k : foot - tall * k * 0.5, i ? bx + s * broad * tall * k * 0.6 : x + lean * k, i ? by - 0.16 * tall * k : top + 0.1 * tall * k)
      g.stroke()
    }
    const clumps = 22 + tall * 9
    for (let i = 0; i < clumps; i++) {
      const t = i / clumps, a = roll() * 2 * PI, u = 0.24 + 0.76 * roll(), shape = sin(PI * min(1, max(0.06, (u - 0.18) / 0.86))) ** 0.7
      const px = x + lean * k * u + cos(a) * broad * tall * k * shape * (0.45 + 0.55 * t), py = foot - tall * k * u
      put(t < 0.3 ? (kind === 'pine' ? 'pine' : 'olive') : roll() < 0.82 ? kind : kind === 'gold' ? 'amber' : 'gold', px, py, (0.26 + 0.16 * roll()) * k * (tall / 3.2) ** 0.5)
    }
  }
  function pine(x, foot, tall) {
    g.fillStyle = '#2a2018'
    g.fillRect(x - 0.05 * k, foot - tall * k * 0.4, 0.1 * k, tall * k * 0.4)
    for (let i = 0; i < 46; i++) {
      const u = i / 46, half = (1 - u) * 0.24 * tall * k * (0.75 + 0.35 * (i % 5) / 4)
      put('pine', x + (roll() * 2 - 1) * half, foot - tall * k * (0.1 + 0.9 * u), (0.16 + 0.2 * (1 - u)) * k)
    }
  }
  const bank = (x) => line - (0.16 + 0.2 * soft(0.2, 0.9, 0.5 + 0.5 * sin((x / w) * 7 + seed))) * k
  // The bank under them, bright in the sun.
  const meadow = () => {
    for (let x = -10; x < w + 20; x += 13) for (let i = 0; i < 3; i++) put('grass', x + 9 * roll(), bank(x) + (0.02 + i * 0.09) * k, (0.14 + 0.1 * roll()) * k)
  }
  const all = Array.from({ length: trees }, (_, i) => ({ x: ((i + 0.2 + 0.6 * roll()) / trees) * w, tall: 1.9 + 1.9 * roll() * (0.6 + 0.4 * sin(i * 1.7 + seed)) + (i % 3 === 0 ? 0.7 : 0), kind: ['gold', 'amber', 'gold', 'olive', 'rust', 'gold', 'olive'][floor(roll() * 7)] })).sort((a, b) => a.tall - b.tall)
  for (const q of all) {
    if (gap && q.x > gap[0] * w && q.x < gap[1] * w) continue
    tree(q.x, bank(q.x) + 0.08 * k, q.tall, q.kind)
  }
  for (let i = 0; i < pines; i++) pine(w * (0.06 + 0.1 * i + 0.03 * roll()), line - 0.1 * k, 3 + 0.9 * roll())
  meadow()

  // The lake: the same shore upside down, darker and greener, torn by ripples.
  const deep = h - line, rows = Math.ceil(deep / 4)
  g.save()
  for (let i = 0; i < rows; i++) {
    const y = line + i * 4, from = line - i * 4.6 - 5, off = sin(i * 0.9 + seed) * (1 + i * 0.05) + (roll() - 0.5) * (2 + i * 0.07)
    if (from < 0) break
    g.drawImage(c, 0, from, w, 5, off, y, w, 4.6)
  }
  g.restore()
  const shade = g.createLinearGradient(0, line, 0, h)
  shade.addColorStop(0, 'rgba(52,48,18,.30)')
  shade.addColorStop(0.5, 'rgba(38,48,36,.44)')
  shade.addColorStop(1, 'rgba(20,34,38,.66)')
  g.fillStyle = shade
  g.fillRect(0, line, w, deep)
  g.fillStyle = '#4b3a1a'
  g.globalAlpha = 0.6
  for (let x = 0; x < w; x += 9) g.fillRect(x, line - 2 + 2 * sin(x * 0.05), 10, 4)
  for (let i = 0; i < 150; i++) {
    const y = line + deep * roll() ** 1.4, l = (0.1 + 0.5 * roll()) * k * (0.5 + (y - line) / deep)
    g.globalAlpha = 0.12 + 0.22 * roll()
    g.fillStyle = roll() < 0.6 ? '#cfe2e6' : '#f1c765'
    g.fillRect(roll() * w, y, l, 1.5 + roll() * 1.6)
  }
  g.globalAlpha = 1
  // Reeds and leaves close to you.
  for (let i = 0; i < 26; i++) {
    const x = roll() * w, y = h - 0.1 * k * roll()
    for (let j = 0; j < 4; j++) put('grass', x + (roll() - 0.5) * 0.7 * k, y - 0.2 * k * roll(), (0.2 + 0.16 * roll()) * k)
  }
  return c
}

export const autumnRows = 3
// → the picture. step: called between the strips, so that the game never waits long.
export async function autumn({ phone, side, front, water, step }) {
  const size = phone ? 1024 : 2048, row = floor(size / autumnRows), c = document.createElement('canvas'), g = c.getContext('2d')
  c.width = c.height = size
  const clouds = [
    haze(256, 256, [255, 255, 252], (v) => 1.05 * soft(0.5, 0.66, v), { seed: 71, cells: [5, 4], octaves: 5, fall: 0.55 }),
    haze(256, 256, [148, 172, 194], (v) => 0.6 * soft(0.46, 0.66, v), { seed: 71, cells: [5, 4], octaves: 5, fall: 0.55 }),
  ]
  const list = [{ ...side, seed: 4, trees: 17 }, { ...front, seed: 9, trees: 14, gap: [0.36, 0.64] }, { ...side, seed: 23, trees: 15, pines: 2 }]
  for (const [i, q] of list.entries()) {
    await step()
    g.drawImage(strip(size, row, { water, clouds, ...q }), 0, i * row)
  }
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = phone ? 4 : 8
  // u from 0 to 1 along the wall, v from 0 (floor) to 1 (its highest point).
  const at = (i, u, v) => [min(0.9995, max(0.0005, u)), 1 - ((i + 1 - min(0.996, max(0.004, v))) * row) / size]
  return { map, at }
}
