import records from '../../src/plazaElevations.json' with { type: 'json' }
import { prospectKey } from '../../src/prospectPlan.js'

export function hasPlaza(id, c) {
  return Object.hasOwn(records, prospectKey(id, c))
}

export function fitPlaza(p, id, c, pts) {
  if (!p) return
  const row = records[prospectKey(id, c)]
  if (!row || pts.length !== row[6].length) return
  const [front, kind, wall, roof, floors, height, sides] = row
  const material =
    kind === 'garage' || kind === 'shed'
      ? 24
      : kind === 'factory'
        ? 22
        : kind === 'converse' || kind === 'academy'
          ? 0
          : kind === 'stack'
            ? 27
            : 1
  p.plaza = { id, front, kind, wall, roof, floors, material, sides, slope: floors > 4 ? 0.064 : 0.112 }
  // The long red-roofed wing facing the park shares a nine-level tag with
  // the adjoining block. Only four tiers are visible on this separate ring.
  if (height && !p.measured && (!p.floors || kind === 'converse')) return height
}
