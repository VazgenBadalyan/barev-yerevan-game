// Median late-summer NDVI, south-positive, in the same local frame as
// kentron.py. This is vegetation strength, not a per-tree inventory.
import raster from './vegetation.json' with { type: 'json' }
import { unzlibSync } from 'three/addons/libs/fflate.module.js'

const { width, height, spacing } = raster
const compressed = Uint8Array.fromBase64
  ? Uint8Array.fromBase64(raster.samples)
  : Uint8Array.from(atob(raster.samples), (c) => c.charCodeAt(0))
const packed = unzlibSync(compressed)
export const vegetationGrid = new Uint8Array(width * height)
for (let i = 0; i < packed.length; i++) {
  vegetationGrid[i * 2] = (packed[i] & 15) * 17
  vegetationGrid[i * 2 + 1] = (packed[i] >> 4) * 17
}
export const vegetationExtent = { width, height, spacing }
const clip = (value, n) => Math.max(0, Math.min(value, n))

// Local coordinates are relative to 44.515 E, 40.185 N. Bilinear sampling
// matches the GPU, including the half-pixel shift to the sample centres.
export function vegetation(u, v) {
  const x = clip(width / 2 - 0.5 + u / spacing, width - 1),
    z = clip(height / 2 - 0.5 + v / spacing, height - 1)
  const col = Math.min(Math.floor(x), width - 2),
    row = Math.min(Math.floor(z), height - 2)
  const i = row * width + col,
    a = x - col,
    b = z - row
  const s = vegetationGrid
  return (
    ((s[i] * (1 - a) + s[i + 1] * a) * (1 - b) + (s[i + width] * (1 - a) + s[i + width + 1] * a) * b) / 340
  )
}

// A 10 m pixel may mix a crown with the street or an adjacent roof.
// Keep individually surveyed trees, including young ones on sparse streets.
// Only remove invented trees. Use a fixed draw so tile reloads match.
export function treeHeight(index, h, kind, draw) {
  if (kind === 'measured' || kind === 'garden') return h
  const growth = clip((index - 0.11) / 0.45, 1)
  if (kind === 'mapped') return h * (0.54 + 0.46 * growth)
  // Rows along the streets and private gardens are thinned out by their own plan.
  if (kind === 'designed' || kind === 'row' || kind === 'garden') return h * (0.78 + 0.22 * growth)
  const street = kind === 'street',
    park = kind === 'park'
  const probability = street
    ? clip((index - 0.105) * 2.67, 1)
    : park
      ? clip((index - 0.145) * 2.63, 1)
      : clip((index - 0.215) * 2.29, 1)
  return draw < probability ? h * (0.51 + 0.49 * growth) : 0
}
