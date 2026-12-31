import { Group, Vector3, Vector4 } from 'three'

// Build the player's ground and any touching seams first. A jump across
// town used to build every tile in a 202 m radius in one frame.
export function nextBlocks(x, z, side, loaded, aheadX, aheadZ, range, prime = false, eligible) {
  const col = Math.floor(x / side),
    row = Math.floor(z / side)
  const queue = []
  for (let i = col - 3; i <= col + 3; i++) {
    for (let j = row - 3; j <= row + 3; j++) {
      if (loaded.has(i * 2000 + j)) continue
      const dx = (i + 0.5) * side - x,
        dz = (j + 0.5) * side - z
      const r2 = dx * dx + dz * dz
      if (r2 >= range * range) continue
      const gapX = Math.max(0, Math.abs(dx) - side * 0.5)
      const gapZ = Math.max(0, Math.abs(dz) - side * 0.5)
      const urgent = gapX * gapX + gapZ * gapZ <= 14 * 14
      const ahead = dx * aheadX + dz * aheadZ
      const weight = prime ? r2 : r2 - 0.46 * Math.sqrt(r2) * ahead
      const tile = { i, j, urgent, weight }
      if (!eligible || eligible(tile)) queue.push(tile)
    }
  }
  queue.sort((a, b) => b.urgent - a.urgent || a.weight - b.weight)
  // When the ground is already present, spread other builds across frames.
  // Never block a teleport on a ring of shops behind the camera.
  if (prime) return queue.filter((q) => q.weight <= 252 ** 2)
  let end = 1
  while (end < queue.length && queue[end].urgent) end++
  if (queue.length > end) queue.length = end
  return queue
}

// Keep the full build radius in every direction. A phone can give back
// the extra scenery sooner if the camera is leaving it and the whole
// square is behind the camera. The back axis is column 3 of matrixWorld.
// A 144 m square reaches less than 102 m from its centre. Leave another
// 11 m before trimming it, and 20 m of travel for a quick reversal.
export function blockMargin(phone, dx, dz, view, travelX, travelZ) {
  if (!phone || !Number.isFinite(travelX) || !Number.isFinite(travelZ)) return 74
  const behind = dx * view[8] + dz * view[10] > 113
  const leaving = dx * travelX + dz * travelZ < 0
  return behind && leaving ? 20 : 74
}

// When the next far block may be built: after about twice the time the last one
// took. A fast computer hardly notices, and nobody waits longer than this.
export const blockRest = (start, end, longest = 160) => end + Math.min(longest, 2 * (end - start))

// Both plane IDs describe the same tree. Pick detail by distance on the
// sorted, temporary render list, leaving the tile's planting records intact.
// Across the street nobody sees the difference, but every picture pays for it.
export const closePlanes = 2
const closeBy = 16
export function selectPlaneDetail(points) {
  let count = 0
  for (const point of points) {
    if (point[3] === 0 || point[3] === 1) point[3] = point[4] < closeBy && count++ < closePlanes ? 0 : 1
  }
}

// Scratch buckets can be reused every time the camera crosses 7 m. Split
// nearby trees into a few compact batches so the camera and the sunlight
// can cull them independently, including trees behind the player.
export function treeBuckets(points, kind, limit, cells) {
  for (const list of cells.values()) list.length = 0
  let n = 0
  for (const point of points) {
    if (point[3] !== kind) continue
    const id = Math.floor(point[0] / 50) * 2048 + Math.floor(point[1] / 50)
    let list = cells.get(id)
    if (!list) cells.set(id, (list = []))
    list.push(point)
    if (++n === limit) break
  }
  for (const [id, list] of cells) if (!list.length) cells.delete(id)
}

// Flush is also used inside moving vehicles and indoor sets. Only collect
// direct, world-space batches left at the root once all sets are assembled.
export function streetFixtures(scene, candidates) {
  const regions = new Map()
  for (const m of candidates) {
    if (m.parent !== scene) continue
    if (!m.boundingSphere) m.computeBoundingSphere()
    const b = m.boundingSphere.clone()
    m.updateMatrix()
    b.applyMatrix4(m.matrix)
    if (!Number.isFinite(b.radius) || b.radius > 170) continue
    const limit = m.userData.range ?? Infinity
    const key = [Math.floor(b.center.x / 128), Math.floor(b.center.z / 128), limit].join('/')
    let cell = regions.get(key)
    if (!cell) {
      const group = new Group()
      scene.add(group)
      cell = { group, bounds: b.clone(), limit }
      regions.set(key, cell)
    }
    cell.bounds.union(b)
    cell.group.add(m)
  }
  const eye = new Vector3(Infinity, Infinity, Infinity)
  let previous = 0
  return (camera, density) => {
    // At normal street level only the nearest few blocks are visible.
    // Leave room for corner rays, shadow casters and a moving camera.
    const tangent = 1 / camera.projectionMatrix.elements[5]
    const far = camera.far * Math.sqrt(1 + tangent * tangent * (1 + camera.aspect ** 2))
    const reach = Math.max(470, Math.min(far, 2.55 / density)) + 50
    if (Math.abs(previous - reach) < 14 && eye.distanceToSquared(camera.position) < 18 ** 2) return
    previous = reach
    eye.copy(camera.position)
    for (const { bounds, group, limit } of regions.values()) {
      group.visible = bounds.center.distanceToSquared(eye) < (Math.min(reach, limit) + bounds.radius) ** 2
    }
  }
}

// The cars of that first driving view, up close and as part of the traffic, so
// their programs can be made side by side with those of the city.
export function driveParts(car, taxi) {
  car.detail(0)
  const parts = [car.group.clone()]
  parts[0].visible = true
  if (taxi) {
    taxi.detail(0)
    parts.push(taxi.obj.clone())
    taxi.detail(Infinity)
    parts.push(taxi.obj.clone())
    taxi.detail(0)
  }
  return parts
}

export function driveView(camera, { x, z, yaw }) {
  const view = camera.clone()
  view.position.set(x - 6.56 * Math.sin(yaw), 2.98, z + 6.56 * Math.cos(yaw))
  view.rotation.set(-0.176, -yaw, 0, 'YXZ')
  view.fov = 67
  view.updateProjectionMatrix()
  view.updateMatrixWorld()
  view.userData.drivePreview = true
  return view
}

// At Republic Square the first driving view looks almost directly behind
// the starting camera. Exercise the same on-screen materials and geometry
// while the title screen covers the canvas. Never move a live vehicle,
// change a mission, play audio or run a second physics tick.
export function primeDrive(renderer, scene, camera, car, road, taxi) {
  const { x, z, yaw } = road
  const view = driveView(camera, road)
  const [preview, ...cabs] = driveParts(car, taxi)
  preview.rotation.set(0, Math.PI - yaw, 0, 'YXZ')
  preview.position.set(x, 0.008, z)
  // The two taxi materials apply the door wrap in different coordinate
  // systems. Prepare both before a traffic lane comes around the corner.
  if (cabs.length) preview.add(...cabs)
  scene.add(preview)
  const auto = renderer.shadowMap.autoUpdate,
    scissor = renderer.getScissorTest()
  const box = renderer.getScissor(new Vector4())
  try {
    // Compile for the real canvas colour space without shading a second
    // screen of pixels. The first regular frame has prepared the shadow.
    renderer.shadowMap.autoUpdate = false
    renderer.setScissor(0, 0, 1, 1)
    renderer.setScissorTest(true)
    renderer.render(scene, view)
  } finally {
    renderer.setScissor(box)
    renderer.setScissorTest(scissor)
    renderer.shadowMap.autoUpdate = auto
    scene.remove(preview)
  }
}

// Only the road marking mask gets a smaller canvas at distance. Paving,
// stone, asphalt, shop and building textures always retain their detail.
export function distantPavement(i, j, side, p) {
  const x = (i + 0.5) * side - p.x
  const z = (j + 0.5) * side - p.z
  return x * x + z * z > 236 * 236
}

// Upgrade the nearest approach first, well before crossing the tile edge.
// Each tile is promoted once. Skip the extra work on a frame building a
// new block unless the player just jumped directly onto the coarse tile.
export function pavementUpgrade(tiles, side, p, busy) {
  let result = null
  let best = busy ? 144 ** 2 : 221 ** 2
  for (const tile of tiles.values()) {
    if (!tile.remote) continue
    const x = (tile.i + 0.5) * side - p.x
    const z = (tile.j + 0.5) * side - p.z
    const d = x * x + z * z
    if (d < best) {
      best = d
      result = tile
    }
  }
  return result
}
