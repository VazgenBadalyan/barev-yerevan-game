import records from '../../src/southwestElevations.json' with { type: 'json' }
import { prospectKey } from '../../src/prospectPlan.js'
import { fitBlock } from '../../src/corePlan.js'
import { terraceAxis } from '../../src/terraceRoofs.js'

const finishes = {
  brewery: [0xb77d70, 27],
  gnomon: [0xc68c74, 27],
  digitain: [0xc89965, 21],
  foodpark: [0x473739, 21],
  isakov: [0xc2a084, 1],
  surmalu: [0xc4af9a, 22],
  bazaar: [0xac8d77, 22],
  works: [0xb69d8c, 22],
  hallSouth: [0xb37c68, 27],
}
export function hasSouthwest(id, c) {
  return Object.hasOwn(records, prospectKey(id, c))
}
export function fitSouthwest(p, id, c, pts) {
  if (!p || c[0] < -26000 || c[0] > 11500 || c[1] < 5000 || c[1] > 28200) return
  const r = records[prospectKey(id, c)]
  if (!r) return
  const h = fitBlock(p, 'southwest', id, pts, r, finishes)
  if (r[10] && p.southwest && p.southwest.shape !== 'flat')
    p.southwest.row = terraceAxis(pts, r[5], r[10], p.sign)
  return h
}
