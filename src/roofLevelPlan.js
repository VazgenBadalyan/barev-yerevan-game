import records from './roofFloors.json' with { type: 'json' }
// The outline compiler can split a single way above a road. Use the same
// first vertex as the inspection map, including for narrow rear annexes.
const ids = new Set(Object.keys(records).map((key) => Number(key.split(',')[0])))
export function roofLevelPlan(id, c) {
  if (!ids.has(id)) return
  const tuple = records[[id, c[0], c[1]].join(',')]
  if (!tuple) return
  const [levels, count, shape, roof, extra, rings] = tuple
  const rise = count * (roof ? 2.63 : 2.93)
  return { levels, count, shape, roof, extra, rings, rise }
}
export function fitRecordedLevels(profile, id, c) {
  if (!profile) return
  const record = roofLevelPlan(id, c)
  if (!record) return
  profile.roofLevel = record
  // Use the fractional part for height only. A half basement should not
  // repeat the full window row or shift the address pin to a new storey.
  if (!record.levels || profile.measured) return
  profile.estimate = 0
  profile.floors = Math.floor(record.levels)
  return +(record.levels * 3.24 + 0.85).toFixed(2)
}
