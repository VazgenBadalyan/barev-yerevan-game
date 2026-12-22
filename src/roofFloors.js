import { sheetRoof } from './noragyugh.js'
import { band, ledge, row } from './amiryanStone.js'

// These extensions are part of the tile's stone batch. All coordinates in
// the compact rings are centimetres from the first vertex of the original lot.
export function roofFloorGeometry(building, style, top, batch) {
  const { id, pts, profile: p } = building
  const record = p.roofLevel
  if (!record?.rings.length) return false
  const { count, shape, roof, extra, rise } = record
  const mansard = ['mansard', 'gambrel'].includes(shape)
  const pitched = shape !== 'flat' && (shape || roof)
  const short = count < 1
  const floorHeight = (rise - (pitched ? 0.42 : 0)) / Math.ceil(count)
  const topWall = top + Math.ceil(count) * floorHeight
  const paint = p.roofColor ?? style.prospect?.roof ?? style.plan?.roof ?? (mansard ? 0x645456 : 0x817375)
  const material = mansard ? 25 : extra ? 1 : 21
  const wall = mansard ? paint : extra ? style.tint : 0xb6a595
  const f = batch.frame(0, 0)
  for (const [c, faces] of record.rings) {
    const ring = []
    for (let j = 0; j < c.length; j += 2)
      ring.push({ x: pts[0].x + c[j] * 0.01, z: pts[0].z + c[j + 1] * 0.01 })
    let ridgeEdge = 0,
      longest = 0
    for (let j = 0; j < ring.length; j++) {
      const a = ring[j],
        d = ring[(j + 1) % ring.length]
      const side = batch.edge([a.x, a.z], [d.x, d.z])
      const w = side.width
      if (w > longest) {
        longest = w
        ridgeEdge = j
      }
      if (w < 0.01) continue
      side.panel(0, top - 0.053, topWall, 0.001, w, wall, material, 0.88)
      if (w < 1) continue
      band(side, 0, topWall - 0.11, 0.04, w, 0.21, paint)
      if (w < 2.79) continue
      const n = Math.max(1, Math.round(w / (extra ? 3.08 : 3.63)))
      const width = Math.min(extra ? 1.73 : 1.27, (w / n) * 0.7)
      for (let l = 0; l < Math.ceil(count); l++) {
        const lo = top + l * floorHeight + floorHeight * 0.218
        row(n, w, (x, i) => {
          const kind = 6 + ((i + id + l) % 6)
          const above = lo + floorHeight * 0.594
          if (mansard) {
            ledge(side, x, (lo + above) / 2, 0.27, width + 0.29, above - lo + 0.24, 0.26, 0xc0ab99)
            ledge(side, x, above + 0.147, 0.379, width + 0.42, 0.088, 0.361, paint)
          }
          const z = mansard ? 0.283 : 0.035
          side.panel(x, lo, above, z, width, 0x463e3d, 21)
          side.panel(x, lo + 0.057, above - 0.055, z + 0.014, width - 0.13, 0x93aabd, kind, 0.85)
          if (!short) band(side, x, lo + 0.026, z + 0.048, width + 0.146, 0.084, 0xdcc8ae)
        })
      }
    }
    if (pitched) {
      sheetRoof(
        { pts: ring },
        {
          wall,
          roof: paint,
          ridgeEdge,
          shape: shape === 'skillion' ? 'lean' : shape === 'hipped' && ring.length === 4 ? 'hip' : 'gable',
          slope: mansard ? 0.069 : 0.084,
          material,
        },
        topWall,
        faces,
        f,
      )
    } else {
      for (const face of faces) {
        const v = face.map((i) => [ring[i].x, topWall, ring[i].z])
        f.quad(
          [...v, v[2]],
          25,
          paint,
          v.concat([v[2]]).map(([x, , z]) => [x / 5, z / 5]),
        )
      }
    }
  }
  return true
}
