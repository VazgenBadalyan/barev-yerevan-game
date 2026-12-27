import parcels from '../../src/kondLanesData.json' with { type: 'json' }
export function kondParcel(id, x, z) {
  if (x <= -14000 || x >= -7700 || z <= -1800 || z >= 13400) return null
  return parcels[id + ':' + x + ':' + z] || null
}
