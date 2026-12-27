import { roofKind, sheetUv } from './tinRoof.js'
// A single terrace polygon can span an entire street. Work in the same
// metre coordinate for the roofs, end walls and changes of render below.
export function terraceAxis(pts, edge, tones, sign) {
  const a = pts[edge],
    b = pts[(edge + 1) % pts.length]
  const l = Math.hypot(b.x - a.x, b.z - a.z) * (b.x < a.x ? -1 : 1)
  const dx = (b.x - a.x) / l,
    dz = (b.z - a.z) / l
  const u = pts.map((p) => p.x * dx + p.z * dz)
  const lo = Math.min(...u),
    span = (Math.max(...u) - lo) / tones.length
  const at = u.map((t) => (t - lo) / span)
  const faces = at.map((v, i) => {
    const w = at[(i + 1) % at.length]
    return [(v + w) * 0.5, (w - v) * sign]
  })
  return { tones, span, faces, at, dx, dz }
}
function lerp(a, b, u) {
  const t = (u - a.u) / (b.u - a.u)
  return { x: a.x + t * (b.x - a.x), z: a.z + t * (b.z - a.z), u }
}
function clip(poly, bound, side) {
  const out = []
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i],
      b = poly[(i + 1) % poly.length]
    if ((a.u - bound) * side >= 0) out.push(a)
    if ((a.u - bound) * (b.u - bound) < 0) out.push(lerp(a, b, bound))
  }
  return out
}
// Clip the existing triangulation to each half of each folded metal
// sheet. Both houses meet at the same eave, including on concave plots.
export function terraceRoofs(b, q, top, triangles, f) {
  const { tones, at, span, dx, dz } = q.row
  const pts = b.pts.map(({ x, z }, i) => ({ x, z, u: at[i] }))
  const height = (u) => {
    const slot = Math.min(tones.length - 1, Math.max(0, Math.floor(u)))
    const rise = Math.min(1.74, span * (0.085 + ((tones[slot] >> 8) % 7) * 0.011))
    return top + 0.052 + rise * (1 - 2 * Math.abs(u - slot - 0.5))
  }
  for (const tri of triangles) {
    const face = tri.map((i) => pts[i]),
      start = Math.max(0, Math.floor(2 * Math.min(...face.map((p) => p.u)))),
      end = Math.min(tones.length * 2, Math.ceil(2 * Math.max(...face.map((p) => p.u))))
    for (let j = start; j < end; j++) {
      const polygon = clip(clip(face, j * 0.5, 1), (j + 1) * 0.5, -1)
      for (let k = 2; k < polygon.length; k++) {
        const slice = [polygon[0], polygon[k - 1], polygon[k], polygon[k]],
          kind = roofKind(tones[j >> 1])
        f.quad(
          slice.map((p) => [p.x, height(p.u), p.z]),
          kind,
          tones[j >> 1],
          slice.map((p) => (kind > 42 ? sheetUv(p.z * dx - p.x * dz, p.u * span) : [p.x / 5, p.z / 4])),
          j % 2 ? 0.84 : 1,
        )
      }
    }
  }
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i],
      b = pts[(i + 1) % pts.length],
      dir = b.u < a.u ? -1 : 1
    let p = a
    function end(t) {
      f.quad(
        [
          [p.x, top - 0.032, p.z],
          [t.x, top - 0.032, t.z],
          [t.x, height(t.u), t.z],
          [p.x, height(p.u), p.z],
        ],
        q.material,
        q.wall,
      )
      p = t
    }
    for (let j = Math.floor(a.u * dir * 2) + 1; j < b.u * dir * 2; j++) end(lerp(a, b, j * dir * 0.5))
    end(b)
  }
}
