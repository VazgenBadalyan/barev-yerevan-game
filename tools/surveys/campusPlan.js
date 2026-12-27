import records from '../../src/campusProfiles.json' with { type: 'json' }
import { prospectKey } from '../../src/prospectPlan.js'

export function hasCampus(id, c) {
  return Object.hasOwn(records, prospectKey(id, c))
}
const treatments = {
  shops: 'store',
  yard: 'lane',
  crown: 'rose',
  classic: 'rose',
  cap: 'band',
  corner: 'bay',
  university: 'public',
  slab: 'tower',
  setback: 'rose',
}
export function fitCampus(p, id, c, pts, h) {
  if (!p || !(p.en?.startsWith('Koryun Street') || p.en === 'Mkhitar Heratsi Street')) return
  const row = records[prospectKey(id, c)]
  if (!row || pts.length !== row[4].length) return
  const [front, feature, wall, roof, sides] = row
  const material = feature === 'yard' || feature === 'shed' ? 23 : 1
  const floors = p.floors || Math.max(1, Math.round(h / 3.35))
  p.campus = {
    id,
    feature,
    kind: treatments[feature] ?? feature,
    front,
    sides,
    wall,
    roof,
    material,
    floors,
    // Koryun 1st Lane splits a single address into two rings.
    bridge: feature === 'gateway' && c[0] === 8513,
  }
}
