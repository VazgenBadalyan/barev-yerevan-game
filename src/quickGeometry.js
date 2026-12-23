import { BufferGeometry, Float32BufferAttribute, Sphere } from 'three'

// Every wall in the city asks for its light directions and its size. The
// library reads each corner through several calls; almost all corners here are
// plain lists of numbers, so read those directly. The answers are the same.
const { computeVertexNormals, computeBoundingSphere } = BufferGeometry.prototype
const plain = (q) => q && q.itemSize === 3 && q.array instanceof Float32Array && !q.isInterleavedBufferAttribute && !q.normalized

export function quickNormals(geometry) {
  const position = geometry.attributes.position
  let normal = geometry.attributes.normal
  if (!plain(position) || (normal && (!plain(normal) || normal.count !== position.count)))
    return computeVertexNormals.call(geometry)
  if (!normal) geometry.setAttribute('normal', (normal = new Float32BufferAttribute(new Float32Array(position.count * 3), 3)))
  const p = position.array,
    n = normal.array,
    list = geometry.index?.array,
    count = list ? geometry.index.count : position.count
  n.fill(0)
  for (let i = 0; i + 2 < count; i += 3) {
    const a = 3 * (list ? list[i] : i),
      b = 3 * (list ? list[i + 1] : i + 1),
      c = 3 * (list ? list[i + 2] : i + 2)
    const bx = p[b],
      by = p[b + 1],
      bz = p[b + 2]
    const ux = p[c] - bx,
      uy = p[c + 1] - by,
      uz = p[c + 2] - bz,
      vx = p[a] - bx,
      vy = p[a + 1] - by,
      vz = p[a + 2] - bz
    const x = uy * vz - uz * vy,
      y = uz * vx - ux * vz,
      z = ux * vy - uy * vx
    n[a] += x
    n[a + 1] += y
    n[a + 2] += z
    n[b] += x
    n[b + 1] += y
    n[b + 2] += z
    n[c] += x
    n[c + 1] += y
    n[c + 2] += z
  }
  for (let i = 0; i < n.length; i += 3) {
    const k = 1 / (Math.sqrt(n[i] * n[i] + n[i + 1] * n[i + 1] + n[i + 2] * n[i + 2]) || 1)
    n[i] *= k
    n[i + 1] *= k
    n[i + 2] *= k
  }
  normal.needsUpdate = true
}

export function quickSphere(geometry) {
  const position = geometry.attributes.position
  if (!plain(position) || !position.count || geometry.morphAttributes.position) return computeBoundingSphere.call(geometry)
  const p = position.array,
    end = position.count * 3
  let ax = Infinity,
    ay = Infinity,
    az = Infinity,
    bx = -Infinity,
    by = -Infinity,
    bz = -Infinity
  for (let i = 0; i < end; i += 3) {
    const x = p[i],
      y = p[i + 1],
      z = p[i + 2]
    if (x < ax) ax = x
    if (x > bx) bx = x
    if (y < ay) ay = y
    if (y > by) by = y
    if (z < az) az = z
    if (z > bz) bz = z
  }
  const cx = (ax + bx) * 0.5,
    cy = (ay + by) * 0.5,
    cz = (az + bz) * 0.5
  let far = 0
  for (let i = 0; i < end; i += 3) {
    const x = p[i] - cx,
      y = p[i + 1] - cy,
      z = p[i + 2] - cz,
      d = x * x + y * y + z * z
    // Written this way round so a broken corner is noticed here too.
    if (!(d <= far)) far = d
  }
  if (!Number.isFinite(far)) return computeBoundingSphere.call(geometry)
  geometry.boundingSphere ??= new Sphere()
  geometry.boundingSphere.center.set(cx, cy, cz)
  geometry.boundingSphere.radius = Math.sqrt(far)
}

BufferGeometry.prototype.computeVertexNormals = function () {
  quickNormals(this)
}
BufferGeometry.prototype.computeBoundingSphere = function () {
  quickSphere(this)
}
