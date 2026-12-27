import records from '../../src/southElevations.json' with { type: 'json' }
import { prospectKey } from '../../src/prospectPlan.js'

const finishes = new Map([
  [0xe1d4bd, 1],
  [0xb8a18c, 27],
  [0xb18068, 23],
  [0xceb099, 0],
  [0xa68b76, 22],
])
export function hasSoutheast(id, c) {
  return Object.hasOwn(records, prospectKey(id, c))
}

export function fitSoutheast(p, id, c, pts) {
  if (!p) return
  const row = records[prospectKey(id, c)]
  if (!row || pts.length !== row[6].length) return
  const [front, kind, wall, roof, floors, height, sides] = row
  const cottage = kind === 'lane' || kind === 'yard'
  const material = cottage
    ? (finishes.get(wall) ?? 1)
    : kind === 'shed'
      ? 24
      : kind === 'gable'
        ? 22
        : kind === 'fan'
          ? 27
          : 1
  // The long ridge of a terrace follows the frontage. Narrow, deep
  // houses keep the gable end towards the road.
  const a = pts[front],
    b = pts[(front + 1) % pts.length]
  const width = Math.hypot(a.x - b.x, a.z - b.z)
  const ridgeEdge = cottage && width > 8.5 && wall !== 0xb18068 ? front : null
  const slope = cottage
    ? width < 6
      ? 0.161
      : wall === 0xe1d4bd
        ? 0.081
        : 0.114
    : floors <= 3
      ? 0.097
      : undefined
  p.southeast = { id, front, kind, wall, roof, floors, material, sides, ridgeEdge, slope }
  if (height && !p.floors && !p.measured) return height
}
