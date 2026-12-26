import { Float32BufferAttribute, Triangle, Vector3 } from 'three'
import { size } from './streets.js'
import { asphaltColor, roadWear } from './roadCondition.js'

const rises = [0.037, -0.045, 0.048]
const seam = 0.08
const crossingSearch = 14
const bevel = 0.105

// Plan each mapped road once, on demand. Tile upgrades reuse its sites.
export function streetConditions(streets, preview) {
  const cache = new WeakMap()
  const percent = Number(preview)
  const override = preview?.trim() && percent >= 0 && percent <= 100
  return (street) => {
    if (cache.has(street)) return cache.get(street)
    const wear = override && street.en === 'King Pap Street' ? percent / 100 : roadWear(street)
    const repairs = []
    for (let i = 1; i < street.pts.length; i++) {
      const a = street.pts[i - 1]
      const b = street.pts[i]
      const link = a.links.find(({ edge }) => edge.street === street && edge.a === a && edge.b === b)
      if (link) repairs.push(...asphaltRepairs(streets, link.edge, wear))
    }
    const result = { wear, color: asphaltColor(wear), repairs }
    cache.set(street, result)
    return result
  }
}

export function nearCrossing(streets, x, z, radius) {
  for (let i = Math.floor((x - crossingSearch) / size); i <= Math.floor((x + crossingSearch) / size); i++)
    for (let j = Math.floor((z - crossingSearch) / size); j <= Math.floor((z + crossingSearch) / size); j++)
      for (const q of streets.fixtures(i, j))
        if (q.kind === 'crossing' && Math.hypot(q.x - x, q.z - z) < Math.hypot(1.62, q.value * 0.05) + radius + 1)
          return true
  return false
}

// Use the mapped centreline and width. Keep a gap at each end of the
// segment so repairs stay off junctions and do not crowd neighbouring runs.
export function asphaltRepairs(streets, edge, wear) {
  const { a, nx, nz, length, street } = edge
  const repairs = []
  const width = street.en === 'Simeon Yerevantsi Street' ? street.w - 1.25 : street.w
  if (wear <= 0 || width < 3.2 || street.en === 'Republic Square') return repairs
  const point = (u, v) => ({ x: a.x + nx * u - nz * v, z: a.z + nz * u + nx * v })
  const seed = a.x * 53.17 + a.z * 91.73
  const variation = (n) => {
    const value = Math.sin(seed + n * 21.79) * 43758.5453
    return value - Math.floor(value)
  }
  let phase = Math.floor(variation(0) * 3)
  for (let slot = 13.5; slot <= length - 13.5; slot += 10.5 + variation(slot)) {
    // Each site has a fixed installation threshold. Existing repairs age in
    // place as new ones appear, independent of loading order or exclusions.
    const installed = 0.14 + phase * 0.28 + 0.2 * variation(slot + 6)
    phase = (phase + 1) % 3
    if (wear < installed) continue
    const along = slot + variation(slot + 1) * 2 - 1
    const halfLength = 1.25 + variation(slot + 2)
    const halfWidth = Math.min(width * 0.16, 0.45 + variation(slot + 3) * 0.45)
    const lateralRoom = width / 2 - halfWidth - 0.7
    const offset = lateralRoom * (2 * variation(slot + 4) - 1)
    const center = point(along, offset)
    const radius = Math.hypot(halfLength, halfWidth) + seam
    if (nearCrossing(streets, center.x, center.z, radius)) continue
    // Vary the clipped corners while keeping a convex outline for the bevel.
    const cut = 0.12 + 0.4 * variation(slot + 7)
    const points = [
      [-1, -1 + cut], [-1 + cut * 0.6, -1], [0.91, -0.94],
      [1, 0.91 - cut], [0.88 - cut * 0.5, 1], [-0.94, 0.86],
    ].map(([u, v]) => point(along + u * halfLength, offset + v * halfWidth))
    if ([center, ...points].some((p) => streets.nearest(p.x, p.z)?.edge !== edge)) continue
    const rise = rises[Math.floor(variation(slot + 5) * rises.length)]
    const age = (wear - installed) * 0.83
    repairs.push({ color: asphaltColor(age), rise, points })
  }
  return repairs
}

function sides(points) {
  return points.map((a, i) => {
    const b = points[(i + 1) % points.length]
    const length = Math.hypot(b.x - a.x, b.y - a.y)
    return { a, nx: (a.y - b.y) / length, ny: (b.x - a.x) / length }
  })
}

const inset = (p, { a, nx, ny }) => (p.x - a.x) * nx + (p.y - a.y) * ny

// The clipped vertices keep the height of the original terrain triangle.
export function clip(points, side, sign = 1) {
  const result = []
  let previous = points.at(-1)
  let before = previous ? sign * inset(previous, side) : 0
  for (const p of points) {
    const after = sign * inset(p, side)
    if (before * after < 0) result.push(previous.clone().lerp(p, before / (before - after)))
    if (after >= 0) result.push(p)
    previous = p
    before = after
  }
  return result
}

// Cut the visible pavement along each repair outline, then build its bevel
// and inset face on the original grade. Adjacent tiles use the same rings.
export function shapeAsphaltRepairs(geometry, repairs, x, z, span, border) {
  const bounds = (points) => ({
    left: Math.min(...points.map((p) => p.x)), right: Math.max(...points.map((p) => p.x)),
    bottom: Math.min(...points.map((p) => p.y)), top: Math.max(...points.map((p) => p.y)),
  })
  const overlaps = (a, b) => a.left < b.right && b.left < a.right && a.bottom < b.top && b.bottom < a.top
  const half = span / 2
  const tile = { left: -half, right: half, bottom: -half, top: half }
  const patches = repairs.map(({ points, rise }) => {
    const outer = points.map((p) => new Vector3(p.x - x - half, z + half - p.z, 0)).reverse()
    return { outer, rise, box: bounds(outer) }
  }).filter((patch) => overlaps(tile, patch.box))
  if (!patches.length) return

  for (const patch of patches) {
    const { outer } = patch
    patch.sides = sides(outer)
    const inner = outer.map((p, i) => {
      const a = patch.sides.at(i - 1)
      const b = patch.sides[i]
      const width = bevel / (1 + a.nx * b.nx + a.ny * b.ny)
      return new Vector3(p.x + width * (a.nx + b.nx), p.y + width * (a.ny + b.ny), 0)
    })
    patch.inner = sides(inner)
    patch.slopes = outer.map((p, i) => {
      const j = (i + 1) % outer.length
      return sides([p, outer[j], inner[j], inner[i]])
    })
  }

  const { position, normal, uv } = geometry.attributes
  const xyz = Array.from(position.array)
  const normals = Array.from(normal.array)
  const uvs = Array.from(uv.array)
  const indices = []
  // Index just the affected terrain cells. Each PlaneGeometry cell has
  // two consecutive triangles; the rest can reuse their original indices.
  const cuts = geometry.parameters.widthSegments
  const cell = (value) => Math.max(0, Math.min(cuts - 1, Math.floor((value + half) * cuts / span)))
  const affected = new Map()
  for (const patch of patches) {
    const { left, right, top, bottom } = patch.box
    for (let row = cell(-top); row <= cell(-bottom); row++) {
      for (let col = cell(left); col <= cell(right); col++) {
        const key = row * cuts + col
        if (!affected.has(key)) affected.set(key, [])
        affected.get(key).push(patch)
      }
    }
  }
  const weights = new Vector3()
  const n = new Vector3()
  const source = geometry.index.array
  for (let i = 0; i < source.length; i += 3) {
    const nearby = affected.get(Math.floor(i / 6))
    if (!nearby) {
      indices.push(source[i], source[i + 1], source[i + 2])
      continue
    }
    const ids = [source[i], source[i + 1], source[i + 2]]
    const points = ids.map((id) => new Vector3().fromBufferAttribute(position, id))
    const triangle = new Triangle(...points)
    const basis = ids.map((id) => new Vector3().fromBufferAttribute(normal, id))
    function emit(poly, rise = 0, side) {
      if (poly.length < 3) return
      const first = xyz.length / 3
      for (const p of poly) {
        const height = side ? rise * Math.min(1, Math.max(0, inset(p, side) / bevel)) : rise
        xyz.push(p.x, p.y, p.z + height)
        uvs.push(0.5 + p.x / (span + 2 * border), 0.5 + p.y / (span + 2 * border))
        triangle.getBarycoord(p, weights)
        n.copy(basis[0]).multiplyScalar(weights.x).addScaledVector(basis[1], weights.y).addScaledVector(basis[2], weights.z)
        if (side) {
          n.x -= n.z * side.nx * rise / bevel
          n.y -= n.z * side.ny * rise / bevel
        }
        normals.push(...n.normalize())
      }
      for (let j = 1; j + 1 < poly.length; j++) indices.push(first, first + j, first + j + 1)
    }

    let pieces = [points]
    for (const patch of nearby) {
      const outside = []
      for (const piece of pieces) {
        const inside = patch.sides.reduce((poly, side) => clip(poly, side), piece)
        if (inside.length < 3) {
          outside.push(piece)
          continue
        }
        let remaining = piece
        for (const side of patch.sides) {
          const part = clip(remaining, side, -1)
          if (part.length >= 3) outside.push(part)
          remaining = clip(remaining, side)
        }
        emit(patch.inner.reduce((poly, side) => clip(poly, side), inside), patch.rise)
        for (const [j, sides] of patch.slopes.entries())
          emit(sides.reduce((poly, side) => clip(poly, side), inside), patch.rise, patch.sides[j])
      }
      pieces = outside
    }
    for (const piece of pieces) emit(piece)
  }
  geometry.setAttribute('position', new Float32BufferAttribute(xyz, 3))
  geometry.setAttribute('normal', new Float32BufferAttribute(normals, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
}

// Paint in world metres so overlapping tile margins get the same outline.
export function paintAsphaltRepairs(c, repairs, x, z, span) {
  for (const { color, points } of repairs) {
    if (
      points.every((p) => p.x < x - seam) ||
      points.every((p) => p.x > x + span + seam) ||
      points.every((p) => p.z < z - seam) ||
      points.every((p) => p.z > z + span + seam)
    ) continue

    c.save()
    c.beginPath()
    for (const p of points) c.lineTo(p.x, p.z)
    c.closePath()
    c.fillStyle = color
    c.fill()
    c.strokeStyle = '#34363c'
    c.lineWidth = seam * 2
    c.lineJoin = 'round'
    c.stroke()
    c.restore()
  }
}
