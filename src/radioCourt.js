// Radio House is a civic model, so its batches use a local coordinate
// system. Reproject the same four corners as the drivable street network.
import { passageWall } from './passageFront.js'
import { row, band, casement, ledge, opening } from './amiryanStone.js'
import { ac } from './amiryanWest.js'
export const radioStone = 0xd4b780
export function radioCut(plan, site, y0) {
  const pts = plan.pts.map((p) => site.local(p.x, p.z))
  const q = { ...plan, pts }
  for (const key of ['top', 'peak', 'spring', 'grade']) q[key] -= y0
  const walls = [
    [pts[0], pts[3]],
    [pts[2], pts[1]],
  ]
  const omit = (e) => walls.some(([a, b]) => Math.hypot(e.x - (a.x + b.x) / 2, e.z - (a.z + b.z) / 2) < 0.05)
  const draw = (b) =>
    walls.forEach(([a, d], i) =>
      passageWall(
        b,
        b.edge([a.x, a.z], [d.x, d.z]),
        { plan: q, owner: i === 0 },
        radioStone,
        1,
        q.top,
        q.grade,
      ),
    )
  return { omit, draw }
}
export function radioWing(f, w, h) {
  const trim = 0xb99261
  const n = Math.max(1, Math.round(w / 3.758)),
    step = w / n
  ledge(f, 0, h - 0.141, 0.449, w, 0.323, 0.437, trim, 1)
  f.panel(0, -0.392, 1.049, 0.082, w, 0x736258, 22)
  ledge(f, 0, 1.102, 0.22, w, 0.141, 0.164, 0x8d795d, 22)
  row(n, w, (x, i) => {
    const r = step * 0.481
    opening(f, x, 1.184, 3.718, r, 1.129, 0.171, 0.147, trim, 0.122, 0xd3b581)
    f.panel(x, 1.188, 3.728, 0.077, r * 2, radioStone, 1)
    opening(f, x, 1.341, 2.921, 0.699, 0.583, 0.238, 0.15, trim, 0.127, 0x413c32)
    casement(f, x, 1.369, 1.271, 1.468, 0.157, i, 0xd9d4bd, 0x736e60)
    for (const t of [-1, 1]) {
      const u = x + t * step * 0.25
      const rad = step * 0.221
      opening(f, u, 5.286, 7.082, rad, 0.445, 0.195, 0.107, trim, 0.142, 0xd0b37c)
      casement(f, u, 5.402, 0.625, 1.466, 0.113, i, 0xe7ddcb)
    }
    if (i % 3 === 0) ac(f, x, 6.061)
  })
  ledge(f, 0, 7.673, 0.244, w, 0.121, 0.153, trim)
  row(n + 1, w, (x, i) => {
    for (let j = 0; j < 2; j++) {
      const y = 8.581 + j * 3.636
      opening(f, x, y, y + 1.491, 0.668, 0.576, 0.237, 0.131, 0xc89f6a, 0.149, 0x63635a)
      casement(f, x, y + 0.054, 1.216, 1.441, 0.141, j + i, 0xf8f2e6)
      if (!j && i % 3 === 1) ac(f, x + 0.341, y + 0.196)
      band(f, x, y + 1.677, 0.165, 0.052, 0.609, 0xf7eddf)
    }
  })
}
