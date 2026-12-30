import * as T from 'three'
import { chance } from './chance.js'

const { floor, max, min } = Math

// One small picture of chance for every surface: two heights and the slope of the first.
export function grainTexture() {
  const n = 256, data = new Uint8Array(n * n * 4), h = new Float32Array(n * n), g = new Float32Array(n * n)
  const wrap = (x, z, cells, k) => {
    const i = floor(x), j = floor(z), u = x - i, v = z - j
    const a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), right = (i + 1) % cells, below = (j + 1) % cells
    return (chance(i % cells, j % cells, k) * (1 - a) + chance(right, j % cells, k) * a) * (1 - b) +
      (chance(i % cells, below, k) * (1 - a) + chance(right, below, k) * a) * b
  }
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      let a = 0, b = 0, w = 0.5
      for (const cells of [8, 16, 32, 64, 128]) {
        a += wrap((i / n) * cells, (j / n) * cells, cells, cells) * w
        b += wrap((i / n) * cells, (j / n) * cells, cells, cells + 1) * w
        w *= 0.58
      }
      h[j * n + i] = a / 1.1
      g[j * n + i] = b / 1.1
    }
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const k = (j * n + i) * 4, at = (x, z) => h[((z + n) % n) * n + ((x + n) % n)]
      data[k] = min(255, h[j * n + i] * 255)
      data[k + 1] = min(255, g[j * n + i] * 255)
      data[k + 2] = 128 + max(-127, min(127, (at(i + 1, j) - at(i - 1, j)) * 520))
      data[k + 3] = 128 + max(-127, min(127, (at(i, j + 1) - at(i, j - 1)) * 520))
    }
  const map = new T.DataTexture(data, n, n)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.anisotropy = 8
  map.needsUpdate = true
  return map
}
