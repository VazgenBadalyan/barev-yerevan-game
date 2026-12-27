// Each row is keyed to one building way in the pinned extract. The schedule
// is compiled against its ordered ring by tools/cascade_plots.py.
import plots from '../../src/cascadePlots.json' with { type: 'json' }
const finish = {
  r: [0xce9e86, 0],
  t: [0xe1c2aa, 1],
  s: [0xd4b49a, 22],
  m: [0x968780, 22],
  c: [0xf1d8ac, 1],
  g: [0xbeb9b4, 1],
  p: [0xe3d3c9, 21],
  w: [0xf4e8dc, 1],
}
const metal = { r: 0xb8573b, z: 0x989792, g: 0x547369, b: 0x815b50, h: 0x49535b, f: null }
export const cascadePlots = new Map(
  Object.entries(plots).map(([id, [floors, stone, sheet, feature, sides]]) => {
    const [wall, material] = finish[stone]
    return [Number(id), { floors, wall, material, roof: metal[sheet], feature, sides }]
  }),
)

// Preserve the surveyed floor count and height flags for the guide. The
// art direction for an untagged house is not a measurement.
export function fitCascade(profile, id, pts) {
  const q = cascadePlots.get(id)
  if (!q || !profile || pts.length !== q.sides.length) return
  profile.cascade = q
  if (!profile.measured && !profile.floors && q.feature === 'emin') return 21.65
  if (!profile.measured && !profile.floors)
    return q.floors * (q.feature === 'atelier' ? 3.95 : q.floors < 3 ? 3.03 : 3.21) + 0.63
}
