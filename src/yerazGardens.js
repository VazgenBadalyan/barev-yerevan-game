import { mat, box, cyl, label, decal, withSeed } from './engine.js'
import { furnish } from './yerazPlay.js'
import { uphill } from './yerazYards.js'
import { ramps, level, yerazTrees } from './yerazPlan.js'
import { deck } from './yerazGround.js'

const y = (x, z) => level(x, z) - deck
// Glazed ramp to the garage under the gardens, with its barrier.
function ramp([x, z, w, d, way]) {
  const g = y(x, z)
  for (const k of [-1, 1]) {
    box(mat.wall, x + (k * w) / 2, g + 0.45, z, 0.26, 1.7, d, 0xb7aea3)
    box(mat.glass, x + (k * w) / 2, g + 1.9, z, 0.08, 1.2, d - 0.3, 0x9fb7bd)
    for (let i = -2; i <= 2; i++) box(0x3c4042, x + (k * w) / 2, g + 1.9, z + (i * (d - 0.4)) / 4, 0.1, 1.3, 0.09)
  }
  box(mat.wall, x, g + 1.2, z - (way * d) / 2, w, 2.7, 0.26, 0xb7aea3)
  box(0x8fa0a3, x, g + 2.56, z, w + 0.3, 0.1, d + 0.3)
  box(0x262625, x, g + 0.03, z + way * 0.4, w - 0.3, 0.04, d - 0.8)
  box(0x1b1c1d, x, g + 1.25, z + way * (d / 2 - 1.4), w - 0.3, 2.4, 0.06)
  decal(label('P   ԱՎՏՈԿԱՅԱՆԱՏԵՂԻ', '#1f4f8f', '#ffffff', 7), x, g + 2.25, z + way * (d / 2 - 1.35), 3.4, 0.46, way > 0 ? 0 : Math.PI)
  box(0xe9b22c, x - w / 2 - 0.35, g + 0.55, z + way * (d / 2 + 0.5), 0.32, 1.1, 0.32)
  for (let i = 0; i < 6; i++) box(i % 2 ? 0xf7f4ec : 0xc8332e, x - w / 2 + 0.05 + i * 0.68, g + 1, z + way * (d / 2 + 0.5), 0.68, 0.1, 0.05)
}
export function westGardens() {
  withSeed(3016, () => {
    furnish((x) => !uphill(x), 'Yeraz · west')
    for (const q of ramps.slice(0, 2)) ramp(q)
    for (const [x, z] of yerazTrees) if (z === 97.3 && x < 392) box(mat.grass, x, 0.03, z, 1.3, 0.08, 1.3, 0x6f6249)
    for (const [x, z] of [[161.6, 38.2], [161.6, 32.8], [161.6, 70.2], [161.6, 75.4], [254.6, 30], [254.6, 35.8], [254.6, 69.2], [254.6, 74.6], [137.3, 33.8], [137.3, 39], [137.3, 70], [137.3, 75.4], [274.8, 27.4], [274.8, 32.8], [274.8, 72], [274.8, 77.4]]) {
      cyl(0xe2752b, x, 0.4, z, 0.075, 0.8)
      cyl(0xf3eee0, x, 0.66, z, 0.079, 0.1)
    }
  })
}
export function eastGardens() {
  withSeed(3017, () => {
    furnish(uphill, 'Yeraz · east')
    ramp(ramps[2])
  })
}
