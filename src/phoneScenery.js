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

// Drawing the sun's map is a second pass over the city, so a phone keeps one while
// the sun moves less than the map can show. Travelling on asks for a new one. The
// scan for newly streamed blocks and actors runs at a slower rate still.
const sunLasts = 600
export function phoneScenery(scene, sun, camera, now = () => performance.now(), shaded = () => 1) {
  sun.shadow.autoUpdate = false
  let last = -Infinity, x = 0, y = 0, z = 0
  let drawn = -Infinity, dx = 0, dz = 0
  return (_renderer, _world, view) => {
    if (view !== camera) return
    sun.shadow.intensity = shaded()
    const time = now()
    const p = sun.target.position
    if (sun.castShadow && sun.shadow.intensity > 0 &&
        (time - drawn >= sunLasts || (dx - p.x) ** 2 + (dz - p.z) ** 2 >= 144)) {
      drawn = time
      dx = p.x
      dz = p.z
      sun.shadow.needsUpdate = true
    }
    if (time - last < 2400 && (x - p.x) ** 2 + (z - p.z) ** 2 < 144 && Math.abs(y - p.y) < 5) return
    last = time
    x = p.x
    y = p.y
    z = p.z
    prepare(scene, false)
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
