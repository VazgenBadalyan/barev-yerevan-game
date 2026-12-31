import { DynamicDrawUsage, Frustum, Matrix4, Mesh, Box3, BufferGeometry, BufferAttribute, Sphere, Vector3 } from 'three'

// Partition an indexed, height-adjusted PlaneGeometry. Tiles share the
// original normals, UVs and positions, including every vertex along seams.
// The GPU only receives one copy of each attribute. Geometry bounds are
// per tile because Three's default bounds use the entire position array.
export function terrainTiles(plane, width = 24, height = 27) {
  const { widthSegments: nx, heightSegments: ny } = plane.parameters
  const index = plane.index.array
  const tiles = []
  const point = new Vector3()
  for (let row = 0; row < ny; row += height) {
    const h = Math.min(ny - row, height)
    for (let col = 0; col < nx; col += width) {
      const w = Math.min(nx - col, width)
      const indices = new index.constructor(w * h * 6)
      for (let j = 0; j < h; j++) {
        const start = ((row + j) * nx + col) * 6
        indices.set(index.subarray(start, start + w * 6), j * w * 6)
      }
      const bounds = new Box3()
      for (let j = row; j <= row + h; j++) {
        for (let i = col; i <= col + w; i++) {
          bounds.expandByPoint(point.fromBufferAttribute(plane.attributes.position, j * (nx + 1) + i))
        }
      }
      const tile = new BufferGeometry()
      for (const [name, attribute] of Object.entries(plane.attributes)) tile.setAttribute(name, attribute)
      tile.setIndex(new BufferAttribute(indices, 1))
      tile.boundingBox = bounds
      tile.boundingSphere = bounds.getBoundingSphere(new Sphere())
      tiles.push(tile)
    }
  }
  return tiles
}

// Draw patches that use the same overview in one call. Reuse their
// attributes, with room for at most 32 index lists (486 KiB). Overflow
// draws as usual. Select the indices for each view, including reflections.
export function terrainBatch(tile, material, limit = 32) {
  const geometry = new BufferGeometry()
  for (const [name, attribute] of Object.entries(tile.attributes)) geometry.setAttribute(name, attribute)
  const index = new BufferAttribute(new tile.index.array.constructor(tile.index.count * limit), 1)
  geometry.setIndex(index.setUsage(DynamicDrawUsage))
  const mesh = new Mesh(geometry, material)
  mesh.frustumCulled = false
  mesh.raycast = () => {}
  mesh.visible = false
  const projection = new Matrix4(), frustum = new Frustum()
  const tiles = [], previous = []
  mesh.onBeforeRender = (_, scene, camera) => {
    projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).multiply(mesh.matrixWorld)
    frustum.setFromProjectionMatrix(projection)
    let n = 0, count = 0, dirty = false
    for (const tile of tiles) {
      if (!frustum.intersectsBox(tile.boundingBox)) continue
      if (previous[n] !== tile) dirty = true
      if (dirty) index.array.set(tile.index.array, count)
      previous[n++] = tile
      count += tile.index.count
    }
    previous.length = n
    geometry.setDrawRange(0, count)
    if (dirty) {
      index.clearUpdateRanges()
      index.addUpdateRange(0, count)
      index.needsUpdate = true
    }
  }
  return {
    mesh,
    reset() {
      tiles.length = 0
      mesh.visible = false
    },
    add(part) {
      if (tiles.length >= limit || part.index.count > tile.index.count) return false
      tiles.push(part)
      mesh.visible = true
      return true
    },
  }
}
