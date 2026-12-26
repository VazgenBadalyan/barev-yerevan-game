import { east, south } from './streets.js'

// The pavement shader identifies asphalt by blue > red and linear red
// below 0.235. Keep even the lightest finish inside that range.
export function asphaltColor(wear) {
  const red = Math.round(57 + 74 * wear)
  const green = red + Math.round(5 - 3 * wear)
  const blue = red + Math.round(12 - 7 * wear)
  return `rgb(${red}, ${green}, ${blue})`
}

// The map boundary includes all playable districts. Approximate central
// Kentron around the map origin, with a gradual falloff over several km.
export function roadWear(street) {
  const a = street.pts[0]
  const b = street.pts.at(-1)
  const x = (a.x + b.x) / 2 - east
  const z = (a.z + b.z) / 2 - south - 320
  const distance = Math.hypot(x, z)
  const outward = Math.min(1, Math.max(0, (distance - 650) / 4800))
  // Same street name on both carriageways, plus smoothly varying local
  // conditions. Unnamed roads get their variation from location alone.
  let seed = 0
  for (const ch of street.en || street.hy || '') seed = (Math.imul(seed, 31) + ch.charCodeAt(0)) | 0
  const streetBias = Math.sin(seed) * 0.11
  const local = 0.09 * Math.sin(x / 195 + z / 240) + 0.07 * Math.cos(z / 115 - x / 135)
  return Math.max(0.04, Math.min(1, 0.27 + 0.57 * outward + streetBias + local))
}

// The same chips deepen with age. Larger worn spots break up the stripe
// at driving distance, finer gaps let the asphalt show through up close.
export function paintCoverage(wear, x, y) {
  const noise = (u, v) => {
    const n = Math.sin(u * 53.17 + v * 91.73) * 43758.5453
    return n - Math.floor(n)
  }
  const fleck = noise(x, y)
  const spot = noise(Math.floor(x / 5), Math.floor(y / 2))
  const abrasion = noise(Math.floor(x / 17), Math.floor(y / 6))
  const loss = 0.12 + fleck * 0.26 + spot * 0.27 + abrasion * 0.21
  const chip = Math.max(0, (0.38 * wear - fleck * 0.6 - spot * 0.4) * 4)
  return Math.max(0, 1 - wear * loss - chip)
}

// Reuse a small set of paint patterns across streamed pavement tiles.
const patterns = new Map()
export function wornMarking(c, wear) {
  const level = Math.round(wear * 16)
  if (!level) return
  if (patterns.has(level)) return patterns.get(level)
  const sheet = document.createElement('canvas')
  sheet.width = 256
  sheet.height = 64
  const brush = sheet.getContext('2d')
  const pixels = brush.createImageData(sheet.width, sheet.height)
  for (let y = 0; y < sheet.height; y++) {
    for (let x = 0; x < sheet.width; x++) {
      const i = (y * sheet.width + x) * 4
      pixels.data[i] = 239
      pixels.data[i + 1] = 232
      pixels.data[i + 2] = 217
      pixels.data[i + 3] = Math.round(255 * paintCoverage(level / 16, x, y))
    }
  }
  brush.putImageData(pixels, 0, 0)
  const pattern = c.createPattern(sheet, 'repeat')
  pattern.setTransform(new DOMMatrix().scale(1 / 16))
  patterns.set(level, pattern)
  return pattern
}
