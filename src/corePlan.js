import records from './coreElevations.json' with { type: 'json' }
import { prospectKey } from './prospectPlan.js'

// Lime render, patched tuff, fieldstone and weathered joinery on the hillside.
const lane = [
  [0xbc8870, 23, 0x7b392e],
  [0xc5b093, 22, 0x827052],
  [0xe4d4b6, 24, 0x446967],
  [0xb5957c, 22, 0x416275],
  [0xd2987b, 23, 0x603b31],
  [0x968275, 22, 0x436156],
  [0xcabb9e, 24, 0x875c3f],
  [0xb29885, 22, 0x596e79],
]
const pink = [0xe0a799, 0xdbae95, 0xb67a68, 0xd7967b, 0xcb927b, 0xb78676, 0xba7665, 0xcb9888]
const block = [0xb5a38f, 0xc0b09f, 0xb9a28c, 0xc6af9b, 0xc5b7a5, 0xb6a393, 0xb49584, 0xbeb6aa]
export function hasCore(id, c) {
  return Object.hasOwn(records, prospectKey(id, c))
}
const hillside = {
  hallRoof: [0xb2a694, 24],
  serviceRow: [0xa18e7d, 22],
  workshop: [0xc48e6c, 27],
  solar: [0xd2bb98, 24],
}
export function fitCore(p, id, c, pts) {
  if (!p || c[0] < -16000 || c[0] > -7000 || c[1] < -2000 || c[1] > 9600) return
  return fitBlock(p, 'core', id, pts, records[prospectKey(id, c)], hillside)
}
// Both registers use the same compact shape, inherited roof overrides
// and finish palette. Keep footprint lookup outside the render loop.
export function fitBlock(p, field, id, pts, r, finish) {
  if (!r || r[9].length !== pts.length) return
  const [front, kind, roof, floors, height, ridgeEdge, slope, shape, index, sides] = r
  const [tint, texture, paint] = lane[index]
  const [wall, material] =
    finish?.[kind] ??
    (kind === 'rose' || kind === 'school'
      ? [pink[index], 27]
      : kind === 'panel' || kind === 'curve' || kind === 'tower'
        ? [block[index], 1]
        : kind === 'ochre'
          ? [0xe1be79, 21]
          : kind === 'shop'
            ? [0x81716a, 21]
            : [tint, texture])
  p[field] = {
    id,
    front,
    kind,
    roof: p.roofColor ?? roof,
    floors,
    ridgeEdge,
    slope,
    shape: p.roof === 'flat' ? 'flat' : shape,
    wall,
    material,
    paint,
    sides,
  }
  if (!p.floors && !p.measured) return height
}
