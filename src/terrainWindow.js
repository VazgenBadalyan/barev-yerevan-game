// Distant terrain follows the camera. Every patch uses exactly the same
// survey posts as the old continuous plane. Include the triangles on the
// other side of each boundary when computing normals and valley clearance.
import { Box3, BufferAttribute, BufferGeometry, DynamicDrawUsage, Mesh, PlaneGeometry, Sphere, Vector3 } from 'three'
import { groundColumns, groundFrame, groundRows } from './groundPages.js'
import { terrainBatch } from './terrainTiles.js'

const cells = 27
const edge = cells + 1, count = edge * edge
const width = groundFrame.w / groundColumns, depth = groundFrame.d / groundRows
const across = groundColumns * cells, down = groundRows * cells

export function patchWriter(height, east, south) {
  const work = new PlaneGeometry(1, 1, cells + 2, cells + 2)
  const stride = edge + 2
  const pos = work.attributes.position
  const drop = new Float32Array(pos.count)
  const point = new Vector3()
  // Round just as PlaneGeometry does before applying the translation.
  const xs = Float32Array.from({ length: across + 1 }, (_, i) =>
    Math.fround(i * (groundFrame.w / across) - groundFrame.w / 2) + (groundFrame.x + groundFrame.w / 2 - east))
  const ys = Float32Array.from({ length: down + 1 }, (_, j) =>
    Math.fround(groundFrame.d / 2 - j * (groundFrame.d / down)) + (south - groundFrame.z - groundFrame.d / 2))
  function between(n, m) {
    const mid = height(east + (pos.getX(n) + pos.getX(m)) / 2, south - (pos.getY(n) + pos.getY(m)) / 2)
    const over = 0.8 + (pos.getZ(n) + pos.getZ(m)) / 2 - mid
    if (over > drop[n]) drop[n] = over
    if (over > drop[m]) drop[m] = over
  }
  return (id, geometry, offset = 0) => {
    const col = (id % groundColumns) * cells, row = Math.floor(id / groundColumns) * cells
    for (let j = -1, n = 0; j <= edge; j++) {
      const y = ys[Math.max(0, Math.min(down, row + j))]
      for (let i = -1; i <= edge; i++) {
        const x = xs[Math.max(0, Math.min(across, col + i))]
        pos.setXYZ(n++, x, y, height(east + x, south - y))
      }
    }
    work.computeVertexNormals()
    drop.fill(.8)
    for (let j = 0, n = 0; j < stride; j++)
      for (let i = 0; i < stride; i++, n++) {
        const x = col + i - 1, y = row + j - 1
        if (x < 0 || x > across || y < 0 || y > down) continue
        if (i + 1 < stride && x < across) between(n, n + 1)
        if (j + 1 < stride && y < down) {
          between(n, n + stride)
          if (i && x > 0) between(n, n + stride - 1)
        }
      }
    const { position, normal } = geometry.attributes
    const bounds = (geometry.boundingBox ??= new Box3()).makeEmpty()
    for (let j = 0, k = offset; j < edge; j++) {
      let n = (j + 1) * stride + 1
      for (let i = 0; i < edge; i++, n++, k++) {
        position.setXYZ(k, pos.getX(n), pos.getY(n), pos.getZ(n) - drop[n])
        normal.copyAt(k, work.attributes.normal, n)
        bounds.expandByPoint(point.fromBufferAttribute(position, k))
      }
    }
    geometry.boundingSphere = bounds.getBoundingSphere(geometry.boundingSphere ?? new Sphere())
  }
}

// All slots in one bank share vertex storage. The triangles and draw batches
// stay allocated across a change of district. Never dispose a sibling's
// shared attributes when reassigning a slot to a different patch.
const slots = 48
function bank(parent, material) {
  const attr = () => new BufferAttribute(new Float32Array(slots * count * 3), 3).setUsage(DynamicDrawUsage)
  const position = attr(), normal = attr()
  const parts = []
  function add(mesh) {
    mesh.raycast = () => {}
    mesh.userData.distant = true
    mesh.renderOrder = 6
    parent.add(mesh)
    return mesh
  }
  for (let offset = 0; offset < slots * count; offset += count) {
    const ix = new Uint16Array(cells * cells * 6)
    for (let j = 0, k = 0; j < cells; j++) {
      for (let i = 0; i < cells; i++) {
        const a = offset + j * edge + i
        ix[k++] = a
        ix[k++] = a + edge
        ix[k++] = a + 1
        ix[k++] = a + edge
        ix[k++] = a + edge + 1
        ix[k++] = a + 1
      }
    }
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', position)
    geometry.setAttribute('normal', normal)
    geometry.setIndex(new BufferAttribute(ix, 1))
    const mesh = add(new Mesh(geometry, material))
    mesh.visible = false
    parts.push({ mesh, offset })
  }
  const batch = terrainBatch(parts[0].mesh.geometry, material)
  add(batch.mesh)
  return { parts, batch }
}

export function terrainWindow(parent, stream, height, east, south) {
  const write = patchWriter(height, east, south)
  const resident = new Map(), free = [], banks = []
  const owner = new WeakMap()
  const batch = {
    reset() { for (const group of banks) group.batch.reset() },
    add(tile) { return owner.get(tile).add(tile) },
  }
  function redraw(slot, id) {
    const { geometry } = slot.mesh
    write(id, geometry, slot.offset)
    for (const attr of [geometry.attributes.position, geometry.attributes.normal]) {
      // A bank may be offscreen for a long time before the first upload.
      if (attr.updateRanges.length >= slots) {
        attr.clearUpdateRanges()
        attr.addUpdateRange(0, attr.array.length)
      } else attr.addUpdateRange(slot.offset * 3, count * 3)
      attr.needsUpdate = true
    }
  }
  let lastX = Infinity, lastZ = Infinity, lastReach = 0
  let previous, previousSide
  function refresh(squares, side) {
    // A reused patch can straddle a new survey, even if the camera hasn't
    // moved. Include the interpolation margin and one post for normals.
    const before = new Set(previous), after = new Set(squares)
    const dirty = new Set()
    function mark(keys, keep, span) {
      if (!span) return
      for (const key of keys) {
        if (span === side && side === previousSide && keep.has(key)) continue
        const [i, j] = key.split('_').map(Number)
        const u = i * span - groundFrame.x, v = j * span - groundFrame.z
        const margin = 96
        for (let y = Math.max(0, Math.floor((v - margin) / depth)); y < groundRows && y * depth <= v + span + margin; y++)
          for (let x = Math.max(0, Math.floor((u - margin) / width)); x < groundColumns && x * width <= u + span + margin; x++)
            dirty.add(y * groundColumns + x)
      }
    }
    mark(before, after, previousSide)
    mark(after, before, side)
    for (const id of dirty) if (resident.has(id)) redraw(resident.get(id), id)
  }
  return (p, active, camera, squares, side) => {
    if (active && (previous !== squares || previousSide !== side)) {
      if (resident.size) refresh(squares, side)
      previous = squares
      previousSide = side
    }
    // Include the corners of the far clip plane. They extend beyond far,
    // especially in landscape mode and while zooming out.
    const { elements: m } = camera.projectionMatrix
    const far = active ? camera.far * Math.hypot(1, 1 / m[0], 1 / m[5]) : 0
    if (active && (Math.hypot(p.x - lastX, p.z - lastZ) > 96 || far > lastReach || far + 500 < lastReach)) {
      lastX = p.x
      lastZ = p.z
      lastReach = Math.ceil((far + 20) / 100) * 100
      const radius = lastReach + 120
      const u = p.x - groundFrame.x, v = p.z - groundFrame.z
      const wanted = new Set()
      const right = Math.min(groundColumns - 1, Math.floor((u + radius) / width))
      const bottom = Math.min(groundRows - 1, Math.floor((v + radius) / depth))
      for (let j = Math.max(0, Math.floor((v - radius) / depth)); j <= bottom; j++) {
        const dz = Math.max(0, Math.abs(v - (j + .5) * depth) - depth / 2)
        for (let i = Math.max(0, Math.floor((u - radius) / width)); i <= right; i++) {
          const dx = Math.max(0, Math.abs(u - (i + .5) * width) - width / 2)
          if (dx * dx + dz * dz <= radius * radius) wanted.add(j * groundColumns + i)
        }
      }
      for (const [id, slot] of resident) if (!wanted.has(id)) {
        slot.detach()
        resident.delete(id)
        slot.mesh.visible = false
        free.push(slot)
      }
      for (const id of wanted) if (!resident.has(id)) {
        if (!free.length) {
          const group = bank(parent, stream.coarse)
          for (const { mesh } of group.parts) owner.set(mesh.geometry, group.batch)
          banks.push(group)
          free.push(...group.parts)
        }
        const slot = free.pop()
        redraw(slot, id)
        slot.detach = stream.attach(slot.mesh, id)
        resident.set(id, slot)
      }
    }
    stream.update(p, active)
    if (active) stream.collect(batch)
  }
}
