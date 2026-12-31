import elevations from '../../src/noragyughElevations.json' with { type: 'json' }
import { prospectKey } from '../../src/prospectPlan.js'

const finishes = [
  [0xb09477, 22, 0x546660],
  [0xb77054, 23, 0x724b44],
  [0xcba27e, 23, 0x397578],
  [0x9e8577, 22, 0x546e83],
  [0xc5bea9, 24, 0x58463c],
  [0xa48371, 22, 0x3e565c],
  [0xd1ba9b, 24, 0x75483a],
  [0xb49379, 22, 0x4d606c],
]
export function hasNoragyugh(id, c) {
  return Object.hasOwn(elevations, prospectKey(id, c))
}
export function fitNoragyugh(p, id, c, pts) {
  if (!p || c[0] < -22500 || c[0] > -13000 || c[1] < 12500 || c[1] > 23000) return
  const record = elevations[prospectKey(id, c)]
  if (!record || record[9].length !== pts.length) return
  const [front, kind, roof, floors, height, ridgeEdge, slope, shape, index, sides] = record
  const [wall, material, paint] = finishes[index]
  p.noragyugh = { id, kind, front, roof, floors, ridgeEdge, slope, shape, wall, material, paint, sides }
  // Keep the source front and door together. Routing uses the fitted gate.
  if (!p.measured && !p.floors) return height
}
