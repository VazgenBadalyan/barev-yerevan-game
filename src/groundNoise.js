import * as T from 'three'

// One small picture of chance for all streets, made once at the start. It
// repeats without a seam. Red is fine sand, green soft clouds, blue the round
// stones of asphalt and gravel, alpha a second set of clouds.
export const side = 256
const random = (n) => {
  n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d)
  n = Math.imul(n ^ (n >>> 12), 0x297a2d39)
  return ((n ^ (n >>> 15)) >>> 0) / 4294967296
}
function clouds(first, octaves, seed) {
  const out = new Float32Array(side * side)
  let weight = 1,
    sum = 0
  for (let o = 0, cells = first; o < octaves; o++, cells *= 2) {
    const grid = Float32Array.from({ length: cells * cells }, (_, i) => random(seed * 7919 + o * 104729 + i))
    const step = cells / side
    for (let y = 0; y < side; y++) {
      const v = y * step,
        j = Math.floor(v),
        q = v - j,
        b = q * q * (3 - 2 * q)
      const row = j * cells,
        next = ((j + 1) % cells) * cells
      for (let x = 0; x < side; x++) {
        const u = x * step,
          i = Math.floor(u),
          p = u - i,
          a = p * p * (3 - 2 * p),
          k = (i + 1) % cells
        out[y * side + x] +=
          weight * ((grid[row + i] * (1 - a) + grid[row + k] * a) * (1 - b) + (grid[next + i] * (1 - a) + grid[next + k] * a) * b)
      }
    }
    sum += weight
    weight *= 0.55
  }
  // Stretch the middle of the curve, so that a shader can count on 0 to 1.
  for (let i = 0; i < out.length; i++) out[i] = Math.min(1, Math.max(0, (out[i] / sum - 0.5) * 1.9 + 0.5))
  return out
}
// Distance to the middle of the nearest stone. One stone in each cell.
function stones(cells, seed) {
  const out = new Float32Array(side * side),
    size = side / cells
  const mid = Float32Array.from({ length: cells * cells * 2 }, (_, i) => random(seed + i))
  for (let y = 0; y < side; y++)
    for (let x = 0; x < side; x++) {
      const i = Math.floor(x / size),
        j = Math.floor(y / size)
      let best = 9
      for (let b = -1; b <= 1; b++)
        for (let a = -1; a <= 1; a++) {
          const k = (((j + b + cells) % cells) * cells + ((i + a + cells) % cells)) * 2
          const u = i + a + mid[k] - x / size,
            v = j + b + mid[k + 1] - y / size
          best = Math.min(best, u * u + v * v)
        }
      out[y * side + x] = Math.max(0, 1 - Math.sqrt(best) * 1.05)
    }
  return out
}
export function noisePixels() {
  const soft = clouds(4, 5, 1),
    calm = clouds(3, 6, 2),
    round = stones(40, 3)
  const pixels = new Uint8Array(side * side * 4)
  for (let i = 0; i < side * side; i++) {
    pixels[i * 4] = 255 * random(i * 3 + 11)
    pixels[i * 4 + 1] = 255 * soft[i]
    pixels[i * 4 + 2] = 255 * round[i]
    pixels[i * 4 + 3] = 255 * calm[i]
  }
  return pixels
}
let texture
export function groundNoise() {
  return (texture ??= tiled(noisePixels(), side, T.RGBAFormat, 4))
}

// Cracks in old asphalt, a square of 14 m that repeats. Red and green are the
// way to the nearest long crack (128 is 0): this passes through zero in the
// crack, so its line stays smooth between two pixels. Blue is the length of that
// way, alpha the distance to the net of small cracks that heavy buses break into
// the road. 0 is in the crack, 255 is 20 cm away and more.
export const crackSide = 512
export function crackPixels() {
  const n = crackSide,
    far = new Float32Array(n * n).fill(1),
    way = new Float32Array(n * n * 2)
  const reach = 7.3
  let seed = 90
  const luck = () => random(seed++)
  // One stroke of a crack: every pixel near it learns its distance.
  function stroke(x0, y0, x1, y1) {
    const dx = x1 - x0,
      dy = y1 - y0,
      l = dx * dx + dy * dy || 1
    for (let y = Math.floor(Math.min(y0, y1) - reach); y <= Math.max(y0, y1) + reach; y++)
      for (let x = Math.floor(Math.min(x0, x1) - reach); x <= Math.max(x0, x1) + reach; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l))
        const k = (((y % n) + n) % n) * n + (((x % n) + n) % n)
        const u = (x - x0 - t * dx) / reach,
          v = (y - y0 - t * dy) / reach,
          d = Math.hypot(u, v)
        if (d >= far[k]) continue
        far[k] = d
        way[k * 2] = u
        way[k * 2 + 1] = v
      }
  }
  function crack(x, y, way, length, forks) {
    let turn = way
    for (let at = 0; at < length; ) {
      const step = 4 + 9 * luck()
      turn += (luck() - 0.5) * 0.5 + (way - turn) * 0.25
      const a = turn + (luck() - 0.5) * 1.1,
        u = x + Math.cos(a) * step,
        v = y + Math.sin(a) * step
      stroke(x, y, u, v)
      x = u
      y = v
      at += step
      if (forks && luck() < 0.05) crack(x, y, turn + (luck() < 0.5 ? -1 : 1) * (0.6 + 0.7 * luck()), length * (0.15 + 0.3 * luck()), 0)
    }
  }
  for (let i = 0; i < 9; i++) crack(luck() * n, luck() * n, (i % 2 ? 0 : Math.PI / 2) + (luck() - 0.5) * 0.7, 190 + 330 * luck(), 1)
  // The net: borders between cells of about 25 cm, the same in all four quarters.
  const half = n / 2,
    cells = 28,
    size = half / cells,
    mid = Float32Array.from({ length: cells * cells * 2 }, (_, i) => random(5000 + i))
  const pixels = new Uint8Array(n * n * 4)
  for (let y = 0; y < half; y++)
    for (let x = 0; x < half; x++) {
      const i = Math.floor(x / size),
        j = Math.floor(y / size)
      let one = 9,
        two = 9
      for (let b = -1; b <= 1; b++)
        for (let a = -1; a <= 1; a++) {
          const k = (((j + b + cells) % cells) * cells + ((i + a + cells) % cells)) * 2
          const d = Math.hypot(i + a + mid[k] - x / size, j + b + mid[k + 1] - y / size)
          if (d < one) {
            two = one
            one = d
          } else if (d < two) two = d
        }
      const net = 255 * Math.min(1, ((two - one) * 0.5 * size) / reach)
      for (const k of [y * n + x, y * n + x + half, (y + half) * n + x, (y + half) * n + x + half]) pixels[k * 4 + 3] = net
    }
  for (let k = 0; k < n * n; k++) {
    pixels[k * 4] = 128 + 127 * way[k * 2]
    pixels[k * 4 + 1] = 128 + 127 * way[k * 2 + 1]
    pixels[k * 4 + 2] = 255 * far[k]
  }
  return pixels
}
let cracked
export const groundCracks = () => (cracked ??= tiled(crackPixels(), crackSide, T.RGBAFormat, 4))

function tiled(pixels, n, format, anisotropy) {
  const t = new T.DataTexture(pixels, n, n, format)
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.magFilter = T.LinearFilter
  t.minFilter = T.LinearMipmapLinearFilter
  t.generateMipmaps = true
  t.anisotropy = anisotropy
  t.needsUpdate = true
  return t
}
