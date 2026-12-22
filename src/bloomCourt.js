import { frame } from './sites.js'

// Axis of the small north-west façade. The shops and the 47A tower have
// separate footprints. Keep the drive along the side of 27A open.
export const bloom = frame(-6149.3, 3057.95, Math.atan2(4.3, -3.8))
const at = bloom.world
const pose = { ...at(0, 9.6), visit: true, yaw: bloom.angle, pitch: 0.042 }
const counter = at(0, 1.12)
export const bloomStop = {
  id: 1561760939,
  ...pose,
  name: 'Brew & Bloom',
  hy: 'Հին Երևանցու 47Ա',
  aliases: ['Brew and Bloom', 'Հին Երևանցու 47Ա', 'Hin Yerevantsi 47A', 'Flowers'],
  guide: 'Behind Tumanyan 27Ա · Walk between the planters. Pick a drink with a little bouquet.',
  curb: at(-6.65, 2.63),
  viaView: true,
  walk: [pose],
  entrance: { ...counter, visit: true, yaw: bloom.angle, pitch: -0.01 },
  cafe: {
    ...counter,
    name: 'Brew & Bloom',
    district: 'ՀԻՆ ԵՐԵՎԱՆՑՈՒ 47Ա',
    sign: 'Brew & Bloom',
    color: '#52332a',
    items: [
      ['Cappuccino & flowers', 1100, 32],
      ['Matcha & flowers', 1300, 38],
    ],
  },
}

const pots = [
  [-2.26, 3.75, 1.12],
  [1.95, 1.22, 0.98],
]
const stools = [
  [-2.39, 1.52],
  [-1.29, 2.37],
]
const foliage = [
  [-6.29, 9.64, 7.3, 1],
  [-6.76, 14.81, 8.6, 0],
  [-6.55, 22.23, 7.93, 1],
]
export const bloomWalls = [
  ...pots.map(([x, z, w]) => [x, z, w, 0.51, 0.86]),
  ...stools.map(([x, z]) => [x, z, 0.39, 0.39, 0.52]),
  [-1.94, 1.18, 0.87, 0.74, 0.79],
  [-2.95, 1.7, 0.17, 3.4, 2.88],
  ...foliage.map(([x, z]) => [x, z, 0.33, 0.33, 2.65]),
].map(([x, z, w, d, top]) => ({ x, z, w: w / 2, d: d / 2, top, y: -0.1 }))

export function bloomPaving(c) {
  c.save()
  c.translate(bloom.origin.x, bloom.origin.z)
  c.rotate(bloom.angle)
  c.fillStyle = '#837b71'
  c.fillRect(-3.03, -0.25, 6.49, 4.69)
  c.fillStyle = '#a8a299'
  c.fillRect(-2.9, 0, 6.19, 4.25)
  c.fillStyle = '#5c5246'
  c.fillRect(-0.91, 0.08, 1.82, 0.81)
  c.fillStyle = '#a58364'
  for (let i = 0; i < 13; i++) c.fillRect(-0.85 + i * 0.136, 0.11, 0.072, 0.75)
  for (const [x, z] of [...foliage, ...pots]) {
    c.fillStyle = 'rgba(58,44,29,.32)'
    c.beginPath()
    c.ellipse(x, z, 0.75, 0.52, 0, 0, 2 * Math.PI)
    c.fill()
  }
  c.restore()
}

export function bloomFurniture(boxes, trees, owns) {
  const iron = 0x38352e,
    milk = 0xe6ded1
  function box(x, y, z, w, h, d, col, angle = 0) {
    const p = at(x, z)
    if (owns(p.x, p.z)) boxes.push([p.x, y, p.z, w, h, d, -bloom.angle + angle, col])
  }
  for (const [u, v, h, k] of foliage) {
    const p = at(u, v)
    if (owns(p.x, p.z)) trees.push([p.x, p.z, h, k])
  }
  // Diamond vents in the short rendered wall beside the table.
  box(-2.95, 1.43, 1.7, 0.17, 2.92, 3.4, 0xb69b77)
  box(-2.95, 2.91, 1.7, 0.215, 0.08, 3.45, iron)
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    box(-2.85, 1.66 + Math.sin(a) * 0.49, 1.92 + Math.cos(a) * 0.49, 0.042, 0.108, 0.105, 0x69584a)
  }
  for (const [j, [x, z]] of stools.entries()) {
    const tint = j ? milk : 0x365648
    box(x, 0.486, z, 0.415, 0.052, 0.376, tint)
    for (const sign of [-1, 1]) {
      for (const side of [-1, 1]) box(x + 0.159 * sign, 0.235, z + 0.148 * side, 0.022, 0.467, 0.022, tint)
      box(x + 0.164 * sign, 0.19, z, 0.02, 0.02, 0.337, tint)
    }
    if (!j) {
      box(x - 0.16, 0.693, z, 0.037, 0.44, 0.38, tint)
      box(x - 0.16, 0.91, z, 0.06, 0.046, 0.43, tint)
    }
  }
  for (let i = 0; i < 6; i++) box(-1.94, 0.786, 1.18, 0.806, 0.048, 0.242, milk, (i * Math.PI) / 6)
  box(-1.94, 0.388, 1.18, 0.07, 0.78, 0.073, iron)
  box(-1.94, 0.035, 1.18, 0.39, 0.065, 0.4, iron)
  for (const [x, z, w] of pots) {
    box(x, 0.07, z, w - 0.15, 0.14, 0.35, iron)
    box(x, 0.366, z, w, 0.561, 0.514, 0x7d8489)
    box(x, 0.655, z, w - 0.07, 0.038, 0.435, 0x473b30)
    for (let i = 0; i < 11; i++) {
      const dx = x + w * (i / 11 - 0.45),
        dz = z + 0.123 * Math.sin(i * 4.3),
        h = 0.224 + 0.034 * ((i * 5) % 7)
      box(dx, 0.65 + h / 2, dz, 0.064, h, 0.064, 0x34462b)
      box(dx, 0.694 + h * 0.41, dz, 0.181, 0.085, 0.119, i % 2 ? 0x4f763d : 0x325630, i)
      if (i % 3 !== 0)
        box(dx, 0.65 + h, dz, 0.099, 0.11, 0.111, [0xffb4ab, 0xfad367, 0xd63855, 0xfbf1d2][i % 4], i)
    }
  }
}
