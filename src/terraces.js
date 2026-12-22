import { centreShops } from './centrePlan.js'
import { westShops } from './kondPlan.js'
import { aramCounters } from './aramPlan.js'
import { frame, lavash } from './sites.js'

const featured = new Set(['sherep', 'vino', 'tapas', 'vosk', 'tavern', 'dolma', 'dargett', 'zero', 'angelo'])
export const terraces = [...centreShops, ...westShops, ...aramCounters]
  .filter((q) => featured.has(q.key))
  .map((q) => ({ site: frame(-6000 + q.x, 3000 + q.z, q.angle), w: q.width, key: q.key }))
terraces.push({ site: lavash, w: 12, key: 'lavash' })
// The common entrance is 6.89 m left of the Afrolab survey point.
terraces.push({ site: frame(-6176.2, 3262.7, 0.746, 6.89), w: 17.6, key: 'collective' })

export function terraceGlow(x, z) {
  let nearest = 24
  for (const { site } of terraces) {
    const dx = x - site.origin.x,
      dz = z - site.origin.z
    if (Math.abs(dx) < nearest && Math.abs(dz) < nearest) nearest = Math.min(nearest, Math.hypot(dx, dz))
  }
  return Math.min(1, (24 - nearest) / 15)
}
