// Fronts and windows live in the masonry mesh. Only small 3D trim is
// distance-limited. Grouping nearby fittings keeps each switch local to a
// short run of houses rather than an entire city block.
const span = 60
export function trimCells(rows) {
  const cells = new Map()
  for (const row of rows) {
    const [x, , z, w, h, d] = row
    const i = Math.floor(x / span),
      j = Math.floor(z / span),
      key = i * 4096 + j
    let cell = cells.get(key)
    if (!cell) {
      cell = { x: (i + 0.5) * span, z: (j + 0.5) * span, tiers: [[], [], []] }
      cells.set(key, cell)
    }
    const long = Math.max(w, h, d)
    const breadth = Math.max(Math.min(w, h), Math.min(w, d), Math.min(h, d))
    // Keep balconies, projecting roof edges and other silhouette features.
    const tier = long > 4 || breadth > 0.51 ? 0 : breadth > 0.14 || long > 2.6 ? 1 : 2
    cell.tiers[tier].push(row)
  }
  return cells.values()
}
export function detailCount(cell, p, smooth = false) {
  const dx = Math.max(0, Math.abs(cell.x - p.x) - span / 2)
  const dz = Math.max(0, Math.abs(cell.z - p.z) - span / 2)
  const d2 = (dx * dx + dz * dz) * (smooth ? 1.8 : 1)
  return d2 < 76 ** 2 ? cell.all : d2 < 141 ** 2 ? cell.middle : d2 < 278 ** 2 ? cell.large : 0
}
