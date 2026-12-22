// Yard uses are matched to one polygon each. Take the entrance and wall
// exposure from the parcel plan. An address alone cannot identify a wall.
import uses from './yardUses.json' with { type: 'json' }
import { elevation } from './elevation.js'
import { frame } from './sites.js'

const known = new Set(Object.keys(uses).map((k) => +k.split(',')[0]))
export function yardUse(id, c) {
  return known.has(id) ? uses[[id, c[0], c[1]]] : undefined
}
const len = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const avg = (pts, k) => pts.reduce((s, a) => s + a[k], 0) / pts.length
const directions = [-1, 1]
export function planYardUse(b, record) {
  if (!record) return
  const { pts, profile: p, id } = b
  const [use, capacity] = record
  const section =
    p.southwest ||
    p.downtown ||
    p.core ||
    p.plaza ||
    p.southeast ||
    p.aygestan ||
    p.noragyugh ||
    p.campus ||
    p.prospect ||
    p.cascade
  const faces = pts.map((a, i) => {
    const w = len(a, pts[(i + 1) % pts.length]),
      open = section?.sides?.[i]?.replaceAll('-', '').length
    const clearance = Number(p.court?.[0]?.[i] ?? 1)
    return { i, w, open: open !== 0 && clearance > 0, clearance }
  })
  const front = section?.front ?? p.court?.[1] ?? p.front
  const size = use === 'garage' ? 2.76 : use === 'wash' ? 3.964 : 5.1
  const score = ({ i, w, open, clearance }) =>
    (open ? 100 : 0) +
    (capacity && w >= capacity * 2.26 ? 24 : 0) +
    (i === front ? 19 : 0) +
    (i === p.court?.[1] ? 6 : 0) +
    4 * clearance +
    Math.min(w, 52) -
    (capacity ? Math.abs(w - capacity * size) * 2.26 : 0)
  const bays = faces.filter((f) => f.w > 1.916).sort((a, b) => score(b) - score(a))
  const entry = bays.find((e) => e.open)?.i ?? front
  const part = { use, capacity, faces, front: entry }
  if (!['picnic', 'gazebo', 'bus'].includes(use)) return part
  const x = avg(pts, 'x'),
    z = avg(pts, 'z')
  const grade = Math.max(...pts.map((q) => elevation(q.x, q.z)))
  const bus = use === 'bus',
    gazebo = use === 'gazebo'
  const top = grade + b.h,
    eave = Math.min(top - 0.16, grade + (bus ? 2.891 : gazebo ? 2.684 : 2.529))
  const outline = pts.map((q) => ({ x: x + (q.x - x) * 0.938, z: z + (q.z - z) * 0.938 }))
  const edge = bus ? p.front : faces.reduce((a, f) => (f.w > a.w ? f : a)).i
  const near = outline[edge],
    far = outline[(edge + 1) % outline.length]
  const angle = Math.atan2(far.z - near.z, far.x - near.x)
  const site = frame(x, z, angle)
  const points = outline.map((a) => site.local(a.x, a.z))
  const left = Math.min(...points.map((a) => a.x)),
    right = Math.max(...points.map((a) => a.x))
  const back = Math.min(...points.map((a) => a.z)),
    face = Math.max(...points.map((a) => a.z))
  const width = right - left,
    depth = face - back
  const items = []
  const add = (kind, u, v, w, d, y, h, turn = 0) => {
    const pos = site.world(u, v)
    const base = elevation(pos.x, pos.z)
    const obj = { kind, x: u, z: v, w: w / 2, d: d / 2, y: y ?? base, top: h ?? eave, angle: turn }
    items.push(obj)
    return obj
  }
  for (const [i, a] of points.entries()) {
    const d = points[(i + 1) % points.length]
    // The bus bay opens on the kerb. Side supports sit at the back.
    if (!bus || (i !== edge && i !== (edge + 1) % points.length)) add('post', a.x, a.z, 0.164, 0.164)
    if (!bus && len(a, d) > 8.7) add('post', (a.x + d.x) / 2, (a.z + d.z) / 2, 0.147, 0.147)
  }
  function seat(u, v, span, turn = 0) {
    const pos = site.world(u, v),
      base = elevation(pos.x, pos.z)
    add('bench', u, v, span, 0.461, base, base + 0.848, turn)
  }
  if (bus) {
    add('shelterBack', 0, back + 0.025, width, 0.127)
    for (const s of directions) add('post', s * (width * 0.5 - 0.054), back + 0.837, 0.133, 0.151)
    seat(-1.705, back + 0.366, 2.503)
    add('bin', right - 0.593, back + 0.419, 0.359, 0.412, null, grade + 0.698)
  } else if (points.length > 4) {
    for (const i of [2, 4, 6]) {
      const a = points[i],
        d = points[(i + 1) % points.length]
      seat((a.x + d.x) * 0.414, (a.z + d.z) * 0.414, len(a, d) - 0.372, Math.atan2(a.z - d.z, a.x - d.x))
    }
  } else {
    // Keep a continuous central aisle even under the four-metre shelters.
    if (!gazebo && depth >= 3.6) {
      const span = Math.min(width * 0.5 - 0.872, 2.43)
      const onRight = [1533118132, 1568643049].includes(id)
      const u = onRight ? right - 0.244 - span / 2 : left + 0.244 + span / 2
      seat(u, -0.758, span)
      seat(u, 0.758, span, Math.PI)
      const pos = site.world(u, 0),
        base = elevation(pos.x, pos.z)
      add('table', u, 0, span - 0.064, 0.663, base, base + 0.766)
    } else {
      const span = Math.min(width * 0.51, 2.48)
      seat(0, back + 0.447, span)
      if (gazebo) seat(1.24, face - 0.485, span, Math.PI)
    }
  }
  return { ...part, pavilion: { x, z, top, eave, grade, site, items, points, outline, bus, gazebo, id } }
}
