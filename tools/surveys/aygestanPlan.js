import records from '../../src/aygestanElevations.json' with { type: 'json' }
import { prospectKey } from '../../src/prospectPlan.js'

// Wall tint, masonry texture and the joinery on garden fronts.
const lime = 0xe4d6c2
const stone = [
  [0xd6b896, 22, 0x745340],
  [0xd39174, 23, 0x813e35],
  [0xc7b195, 22, 0x4a7275],
  [0xdeceb4, 24, 0x426283],
  [0xe5d3b5, 24, 0x59534c],
  [0xbb9882, 23, 0x394842],
  [0xd4af93, 22, 0x864d38],
  [0xeddec7, 24, 0x596a55],
]
const palette = {
  residence: [0xefe6d8, 21],
  gableVilla: [0xe4ddd2, 21],
  tower: [0xb7a487, 21],
  slab: [0xb19c7e, 21],
  school: [0xd2aa8e, 1],
  band: [0xccbb9e, 21],
  rise: [0xbbaa90, 21],
  terrace: [0xeee6d7, 21],
  lanj: [0x785f4d, 22],
  gardenWing: [0xe4d3bb, 21],
  curve: [0xcda087, 22],
  ribbon: [0xd2bba0, 1],
  court: [lime, 1],
}
export function hasAygestan(id, c) {
  return Object.hasOwn(records, prospectKey(id, c))
}
export function fitAygestan(p, id, c, pts) {
  if (!p || c[0] < 9000 || c[0] > 16500 || c[1] < -6400 || c[1] > 12000) return
  const r = records[prospectKey(id, c)]
  if (!r || r[9].length !== pts.length) return
  const [front, kind, roof, floors, height, ridgeEdge, slope, shape, index, sides] = r
  const [wall, material] = palette[kind] ?? stone[index]
  p.aygestan = {
    id,
    kind,
    front,
    roof,
    floors,
    ridgeEdge,
    slope,
    shape,
    wall,
    material,
    paint: stone[index][2],
    sides,
  }
  if (!p.floors && !p.measured) return height
}
