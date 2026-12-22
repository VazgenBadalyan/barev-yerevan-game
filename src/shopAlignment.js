// The street extract stores shop centres to 10 cm. At an oblique wall
// that can bury almost 7 cm of joinery. Correct just the inward rounding,
// keeping the surveyed along-wall position, width and gameplay door intact.
export function shopAlignment(blocks, signs) {
  const byWay = new Map(signs.map((s) => [s[0], []]))
  for (const b of blocks) byWay.get(b.id)?.push(b)
  return (id, x, z, nx, nz, width) => {
    let error = Infinity
    for (const { pts, profile } of byWay.get(id) || []) {
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i],
          d = pts[(i + 1) % pts.length]
        const u = d.x - a.x,
          v = d.z - a.z,
          l = Math.hypot(u, v)
        if (l < 0.5 || ((-v * nx + u * nz) * profile.sign) / l < 0.99995) continue
        const s = ((x - a.x) * u + (z - a.z) * v) / l
        if (s < 0 || s > l) continue
        const gap = (((z - a.z) * u - (x - a.x) * v) * profile.sign) / l
        if (Math.abs(gap) > 0.071 || Math.abs(gap) >= Math.abs(error)) continue
        // Do not realign a shop intended for a crossing or a separate wall.
        if ((Math.abs(u * nx + v * nz) / l) * width > 0.014) continue
        error = gap
      }
    }
    return error < 0 ? 0.006 - error : 0
  }
}
