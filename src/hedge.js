import * as T from 'three'
import { paint, std, TAU } from './engine.js'

const materials = new Map()
export function hedgeMaterial(rounded = false) {
  if (materials.has(rounded)) return materials.get(rounded)
  const map = paint(256, 192, (c, w, h) => {
    let seed = 519
    const rnd = () => {
      seed = (seed * 16807) % 2147483647
      return seed / 2147483647
    }
    const leaves = ['#42632f', '#60853c', '#74964c', '#547538', '#9ab952', '#637c30']
    for (let i = 0; i < 185; i++) {
      const x = 10 + rnd() * (w - 20),
        y = 39 + rnd() * 41 + 12 * Math.sin(x * 0.14) + (rounded ? 53 * ((x - w / 2) / (w / 2)) ** 2 : 0),
        v = (rnd() - 0.5) * 47
      c.beginPath()
      c.moveTo(rounded ? w / 2 + (x - w / 2) * 0.2 : x, h)
      c.lineTo(x + v, y)
      c.strokeStyle = '#464823'
      c.lineWidth = 1.6
      c.stroke()
      for (let j = rounded ? 3 : 0; j < 12; j++) {
        const a = j / 12
        c.fillStyle = leaves[Math.floor(rnd() * (j < 5 ? 3 : leaves.length))]
        c.beginPath()
        c.ellipse(
          x + v * a + 7 * Math.sin(j * 7.3) + (rounded ? (w / 2 - x) * (1 - a) * 0.7 : 0),
          h - (h - y) * a - rnd() * 23,
          4.84,
          9.71,
          (rnd() - 0.5) * 2.74,
          0,
          TAU,
        )
        c.fill()
      }
    }
  })
  const result = std(0xffffff, { map, alphaTest: 0.49, roughness: 0.95, side: T.DoubleSide })
  materials.set(rounded, result)
  return result
}
