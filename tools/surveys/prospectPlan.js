import records from '../../src/prospectPlans.json' with { type: 'json' }

import { prospectKey } from '../../src/prospectPlan.js'
export function hasProspect(id, c) {
  return Object.hasOwn(records, prospectKey(id, c))
}
export function fitProspect(p, id, c, pts) {
  if (!p || (p.en !== 'Tigran Mets Avenue' && p.en !== 'Movses Khorenatsi Street')) return
  const row = records[prospectKey(id, c)]
  if (!row || pts.length !== row[5].length) return
  const [floors, wall, roof, kind, front, sides, height, passage] = row
  const material = kind === 'heritage' ? 27 : kind === 'yard' || kind === 'lane' ? 23 : 1
  const depth = kind === 'heritage' ? 16.68 : 14.5
  p.prospect = { floors, wall, material, roof, kind, front, sides, passage, id, depth }
  if (passage) {
    const a = pts[front],
      b = pts[(front + 1) % pts.length]
    const dx = p.sign * (b.x - a.x),
      dz = p.sign * (b.z - a.z),
      w = Math.hypot(dx, dz)
    const offset = Math.sign(passage) * 0.5 * (1 + Math.abs(passage) / w)
    p.prospect.arch = {
      x: (a.x + b.x) / 2 + offset * dx,
      z: (a.z + b.z) / 2 + offset * dz,
      angle: Math.atan2(dz, dx),
    }
  }
  if (!p.measured && height > 0) return height
}
