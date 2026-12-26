import { BufferGeometry, Float32BufferAttribute, Vector3 } from 'three'
import { asphaltRepairs, clip, nearCrossing } from './asphaltRepairs.js'
import { distance, size } from './streets.js'
import { raisedRoad } from './gorgePlan.js'
import { yardLane } from './yerazPlan.js'
import { centre } from './republicPlan.js'

const radius = 0.48
const random = (seed) => {
  const value = Math.sin(seed * 31.741) * 43758.5453
  return value - Math.floor(value)
}

function overlapsRoad(streets, edge, x, z) {
  for (const other of streets.near(x, z)) {
    if (other === edge) continue
    const dx = x - other.a.x, dz = z - other.a.z
    const along = Math.max(0, Math.min(other.length, dx * other.nx + dz * other.nz))
    if (Math.hypot(dx - along * other.nx, dz - along * other.nz) < other.street.w / 2 + radius) return true
  }
  return false
}

function clearOfRepair({ points }, x, z) {
  return points.every((p) => p.x < x - radius) || points.every((p) => p.x > x + radius) ||
    points.every((p) => p.z < z - radius) || points.every((p) => p.z > z + radius)
}

// Carry the utility line across bends and short segments in a mapped road.
// Reserve every potential repair site so resurfacing never moves a lid.
function candidates(streets, street) {
  const { pts, marking, w, en } = street
  if (en === 'Republic Square' || en === 'Simeon Yerevantsi Street' || raisedRoad(street) ||
      (w < 5 && yardLane(pts)) || marking.span < 2.1) return []
  const seed = pts[0].x * 0.37 + pts[0].z
  const offset = marking.min + marking.span * (street.one ? marking.count - 0.5 : 0.5)
  const sites = []
  const total = pts.slice(1).reduce((sum, b, i) => sum + distance(pts[i], b), 0)
  const arrowInset = Math.min(15, total * 0.48)
  let next = 18 + random(seed) * 22
  let from = 0
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i]
    const length = distance(a, b)
    const to = from + length
    let repairs
    while (next < to) {
      const target = next - from
      next += 43 + 32 * random(seed + next)
      const edge = a.links.find((q) => q.edge.street === street && q.to === b)?.edge
      if (!edge) continue
      repairs ??= asphaltRepairs(streets, edge, 1)
      for (const shift of [0, 3.5, -3.5, 7, -7]) {
        const u = target + shift
        if (u < (a.links.length > 2 ? 12 : 1) || length - u < (b.links.length > 2 ? 12 : 1)) continue
        if (marking.forward && Math.abs(total - from - u - arrowInset) < 3) continue
        if (marking.backward && Math.abs(from + u - arrowInset) < 3) continue
        const x = a.x + edge.nx * u - edge.nz * offset
        const z = a.z + edge.nz * u + edge.nx * offset
        const site = { x, z, priority: random(x + 3 * z), street }
        if (distance(site, centre) < 125 || nearCrossing(streets, x, z, radius)) continue
        if (overlapsRoad(streets, edge, x, z) || streets.nearest(x, z)?.edge !== edge) continue
        if (!repairs.every((repair) => clearOfRepair(repair, x, z))) continue
        sites.push(site)
        break
      }
    }
    from = to
  }
  return sites
}

// Road features include an 18 m margin. Resolve close pairs against that
// same neighbourhood before assigning a single tile to each complete lid.
export function manholeSites(streets) {
  const cache = new WeakMap()
  return (i, j) => {
    const nearby = []
    for (const street of streets.features(i, j)) {
      if (street.type !== 'road') continue
      if (!cache.has(street)) cache.set(street, candidates(streets, street))
      nearby.push(...cache.get(street))
    }
    return nearby.filter((site) => {
      const x = site.x - i * size, z = site.z - j * size
      if (Math.min(x, z, size - x, size - z) < radius) return false
      return !nearby.some((q) => q.priority > site.priority && distance(q, site) < 10)
    })
  }
}

// Clip each textured square to the original pavement triangles. Their
// vertices remain at the front of the buffer after the repair bevels.
export function coverGeometry(ground, sites, condition) {
  const { position, geometry } = ground
  const cuts = geometry.parameters.widthSegments
  const step = size / cuts
  const grid = geometry.attributes.position
  const vertices = [], uvs = [], colors = [], indices = []
  const cell = (v) => Math.max(0, Math.min(cuts - 1, Math.floor((v + size / 2) / step)))
  for (const site of sites) {
    const x = site.x - position.x, y = position.z - site.z
    const planes = [
      { a: { x: x - radius, y }, nx: 1, ny: 0 },
      { a: { x: x + radius, y }, nx: -1, ny: 0 },
      { a: { x, y: y - radius }, nx: 0, ny: 1 },
      { a: { x, y: y + radius }, nx: 0, ny: -1 },
    ]
    const wear = condition(site.street).wear
    const rust = wear * (0.15 + 0.65 * site.priority)
    const angle = Math.floor(site.priority * 4) * Math.PI / 2
    const cos = Math.cos(angle), sin = Math.sin(angle)
    for (let row = cell(-y - radius); row <= cell(-y + radius); row++) {
      for (let col = cell(x - radius); col <= cell(x + radius); col++) {
        const a = row * (cuts + 1) + col, b = a + cuts + 1
        for (const ids of [[a, b, a + 1], [b, b + 1, a + 1]]) {
          let poly = ids.map((id) => new Vector3().fromBufferAttribute(grid, id))
          for (const plane of planes) poly = clip(poly, plane)
          if (poly.length < 3) continue
          const start = vertices.length / 3
          for (const p of poly) {
            vertices.push(position.x + p.x, position.y + p.z + 0.003, position.z - p.y)
            const u = (p.x - x) / (2 * radius), v = (p.y - y) / (2 * radius)
            uvs.push(0.5 + u * cos - v * sin, 0.5 + u * sin + v * cos)
            colors.push(1 + rust * 0.18, 1 - rust * 0.21, 1 - rust * 0.45)
          }
          for (let k = 1; k + 1 < poly.length; k++) indices.push(start, start + k, start + k + 1)
        }
      }
    }
  }
  const result = new BufferGeometry()
  result.setAttribute('position', new Float32BufferAttribute(vertices, 3))
  result.setAttribute('uv', new Float32BufferAttribute(uvs, 2))
  result.setAttribute('color', new Float32BufferAttribute(colors, 3))
  result.setIndex(indices)
  result.computeVertexNormals()
  return result
}

export function paintCover(c) {
  c.translate(128, 128)
  function disc(r, color) {
    c.fillStyle = color
    c.beginPath()
    c.arc(0, 0, r, 0, 2 * Math.PI)
    c.fill()
  }
  // Rough bitumen seal, cast frame, dark joint and a worn metal lip.
  c.fillStyle = '#393733'
  c.beginPath()
  for (let i = 0; i < 160; i++) {
    const a = i * Math.PI / 80, r = 109 + 7 * random(i)
    c.lineTo(r * Math.cos(a), r * Math.sin(a))
  }
  c.fill()
  disc(105, '#222324')
  disc(102, '#696661')
  disc(98, '#484744')
  disc(93, '#17191a')
  disc(88, '#85817a')
  disc(85, '#474745')
  disc(79, '#242525')
  disc(76, '#565551')
  for (let i = -6; i <= 6; i++) {
    for (let j = -6; j <= 6; j++) {
      if (Math.hypot(i, j) > 5.7) continue
      c.save()
      c.translate(i * 12, j * 12)
      c.rotate((i + j) % 2 ? -0.785 : 0.785)
      c.fillStyle = '#30312f'
      c.fillRect(-5, -2, 11, 6)
      c.fillStyle = '#83817b'
      c.fillRect(-5, -3, 10, 4)
      c.fillStyle = '#64635f'
      c.fillRect(-5, -2, 10, 4)
      c.restore()
    }
  }
  disc(26, '#343433')
  disc(22, '#75726b')
  disc(19, '#474643')
  disc(10, '#62615e')
  for (const sign of [-1, 1]) {
    c.fillStyle = '#85827a'
    c.fillRect(sign * 63 - 6, -13, 12, 26)
    c.fillStyle = '#141515'
    c.fillRect(sign * 63 - 5, -13, 10, 23)
  }
  for (let i = 0; i < 4200; i++) {
    const a = random(i + 5) * Math.PI * 2, r = Math.sqrt(random(i + 4412)) * 107
    c.fillStyle = i % 2 ? '#06070738' : '#cfaf8836'
    c.fillRect(r * Math.cos(a), r * Math.sin(a), 1.5, 1.5)
  }
}
