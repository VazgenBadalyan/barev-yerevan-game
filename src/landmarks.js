import { signPosts } from './cityCues.js'
import { elevation } from './elevation.js'
import { operaHouse } from './opera.js'
import { box, cyl, PI, label, decal } from './engine.js'
import { streets } from './streets.js'

export function landmarks() {
  operaHouse()
  // Locally signed intersections. Offset the posts from all road centrelines.
  const cache = new Map()
  for (const [en, hy, x, z, a] of streets.cues?.posts ?? signPosts(streets)) {
    if (!cache.has(en)) cache.set(en, label(hy || en, '#163d56', '#fffaea', 6))
    const y = elevation(x, z)
    cyl(0x374048, x, y + 1.7, z, 0.055, 3.4)
    box(0x253841, x, y + 3.17, z, 2.5, 0.54, 0.09, null, 0, a)
    for (const k of [-1, 1])
      decal(
        cache.get(en),
        x + Math.sin(a) * k * 0.052,
        y + 3.17,
        z + Math.cos(a) * k * 0.052,
        2.41,
        0.47,
        a + (k === 1 ? 0 : PI),
      )
  }
}
