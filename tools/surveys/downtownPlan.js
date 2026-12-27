import records from '../../src/downtownElevations.json' with { type: 'json' }
import { prospectKey } from '../../src/prospectPlan.js'
import { fitBlock } from '../../src/corePlan.js'

const finishes = {
  folk: [0xd5a298, 27],
  amar: [0xab7041, 21],
  rescue: [0xcc8d78, 27],
  pavilion: [0x936342, 23],
  riverside: [0xddae88, 22],
  museum: [0xe4cf94, 21],
  mime: [0xc7baac, 1],
  hall: [0xb77662, 27],
  poet: [0xc99178, 27],
  moskovyan: [0xe1b573, 24],
}
export function hasDowntown(id, c) {
  return Object.hasOwn(records, prospectKey(id, c))
}
export function fitDowntown(p, id, c, pts) {
  if (!p || c[0] < -31500 || c[0] > 30000 || c[1] < -16500 || c[1] > 15400) return
  return fitBlock(p, 'downtown', id, pts, records[prospectKey(id, c)], finishes)
}
