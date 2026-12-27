// Where streets make room for their pavements, see tools/road-room.mjs.
export const vertexKey = (p) => Math.round(p.x * 10) + ',' + Math.round(p.z * 10)
export const roadKey = (pts) => vertexKey(pts[0]) + ',' + vertexKey(pts.at(-1)) + ',' + pts.length

export function makeRoom(pts, w, room) {
  const width = room?.widths[roadKey(pts)] ?? w
  return { width, pts: room ? pts.map((p) => {
    const shift = room.shifts[vertexKey(p)]
    return shift ? { ...p, x: p.x + shift[0], z: p.z + shift[1] } : p
  }) : pts }
}
// Stripes stay centred on the road and as wide as it is.
export function fitCrossing(item, near) {
  let edge, best = 2
  for (const e of near(item.x, item.z)) {
    const t = Math.max(0, Math.min(e.length, (item.x - e.a.x) * e.nx + (item.z - e.a.z) * e.nz))
    const d = Math.hypot(item.x - e.a.x - t * e.nx, item.z - e.a.z - t * e.nz)
    if (d < best && Math.abs(Math.cos(item.angle) * e.nx + Math.sin(item.angle) * e.nz) > 0.95) (best = d), (edge = e)
  }
  if (!edge) return
  const across = (item.z - edge.a.z) * edge.nx - (item.x - edge.a.x) * edge.nz
  item.x += edge.nz * across
  item.z -= edge.nx * across
  item.value = Math.min(item.value, edge.street.w * 10)
}
