// The main camera keeps the whole street. Mirrors need its skyline, lights
// and large surfaces, without another pass over the crowd or other mirrors.
export const reflectedScenery = 4

function prepare(object, moving) {
  if (!object.visible) return
  moving ||= object.userData.contactShadow || object.isSkinnedMesh
  if (moving) {
    // These actors carry their own contact shadow. Leaving them in the
    // cached sun map would leave a silhouette behind after they move.
    object.castShadow = false
  } else if (object.isLight || (object.isMesh && !object.isReflector)) {
    const bounds = object.geometry?.boundingSphere
    if (!bounds || object.isInstancedMesh || bounds.radius * object.matrixWorld.getMaxScaleOnAxis() > 3)
      object.layers.enable(reflectedScenery)
  }
  for (const child of object.children) prepare(child, moving)
}

// Refresh when crossing the inner portion of the sun camera, changing the
// lighting or travelling. A slow refresh also picks up newly streamed blocks.
export function phoneScenery(scene, sun, camera, now = () => performance.now(), shaded = () => true) {
  sun.shadow.autoUpdate = false
  let last = -Infinity, x = 0, y = 0, z = 0, radius = 0, dx = 0, dz = 0
  return (renderer, world, view) => {
    if (view !== camera) return
    const time = now()
    const p = sun.target.position
    const size = sun.shadow.camera.right
    const sx = sun.position.x - p.x, sz = sun.position.z - p.z
    if (time - last < 2400 && size === radius &&
        (x - p.x) ** 2 + (z - p.z) ** 2 < (size * 0.26) ** 2 &&
        Math.abs(y - p.y) < 5 && Math.abs(sx - dx) + Math.abs(sz - dz) < 3) return
    last = time
    x = p.x
    y = p.y
    z = p.z
    dx = sx
    dz = sz
    radius = size
    prepare(scene, false)
    sun.shadow.needsUpdate = shaded()
  }
}

export function phoneMirror() {
  let last = -Infinity, x = 0, y = 0, z = 0, aspect = 0, fov = 0
  let forwardX = 0, forwardY = 0, forwardZ = 0
  return (camera, t) => {
    const e = camera.matrixWorld.elements
    const travel = (e[12] - x) ** 2 + (e[13] - y) ** 2 + (e[14] - z) ** 2
    const turn = (e[8] - forwardX) ** 2 + (e[9] - forwardY) ** 2 + (e[10] - forwardZ) ** 2
    // Ripples and fountain lights animate every frame in the water shader.
    // Large camera turns or travel must replace the image immediately.
    const interval = travel < 0.0025 && turn < 0.0001 ? 0.5 : 0.12
    const sameLens = aspect === camera.aspect && Math.abs(fov - camera.fov) < 5
    if (t >= last && t - last < interval && sameLens && travel < 16 && turn < 0.04) return false
    last = t
    x = e[12]
    y = e[13]
    z = e[14]
    forwardX = e[8]
    forwardY = e[9]
    forwardZ = e[10]
    fov = camera.fov
    aspect = camera.aspect
    return true
  }
}
