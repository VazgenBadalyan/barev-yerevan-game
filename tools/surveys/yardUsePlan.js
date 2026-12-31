// Yard uses are matched to one polygon each. Take the entrance and wall
// exposure from the parcel plan. An address alone cannot identify a wall.
import uses from '../../src/yardUses.json' with { type: 'json' }
const known = new Set(Object.keys(uses).map((k) => +k.split(',')[0]))
export function yardUse(id, c) {
  return known.has(id) ? uses[[id, c[0], c[1]]] : undefined
}
