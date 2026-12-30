// Hands a finished hall to the graphics card piece by piece: pictures first, then the
// programs. Otherwise all of it falls into the first picture that shows the hall, while the
// train rolls in.
import { prepare } from './prepare.js'

// The layer of what a polished floor shows, see polished() in metroPylonKit.js.
const seen = 3

// scene: where the hall will stand, null while the page still waits for the first one, for
// then the page gets the programs itself, with its bar. pause lets the game draw in between.
// mirror: what a polished floor draws the hall into, for that picture every surface needs a
// second program. gone: nobody goes there any more.
export async function handOver({ renderer, camera, scene, group, pause, mirror, gone }) {
  const maps = new Set()
  group.traverse((o) => {
    for (const m of [o.material ?? []].flat()) for (const k of ['map', 'alphaMap', 'bumpMap', 'normalMap']) if (m[k]) maps.add(m[k])
  })
  let since = performance.now()
  for (const map of maps) {
    if (gone()) return
    renderer.initTexture(map)
    if (performance.now() - since < 18) continue
    await pause()
    since = performance.now()
  }
  if (!scene || renderer.getContext().isContextLost()) return
  // One kind of surface after another: asking for all of them at once takes too long.
  const kinds = new Set()
  since = performance.now()
  for (const o of things(group)) {
    if (gone()) return
    const inFloor = mirror && o.layers.isEnabled(seen), kind = [o.material].flat().map((m) => m.uuid).join() + (o.isInstancedMesh ? ' many' + !!o.instanceColor : o.isSkinnedMesh ? ' bones' : '') + o.receiveShadow + (o.geometry.attributes.color?.itemSize ?? '') + inFloor
    if (kinds.has(kind)) continue
    kinds.add(kind)
    if (inFloor) {
      const before = renderer.getRenderTarget()
      renderer.setRenderTarget(mirror)
      const asked = prepare(renderer, alone(o), camera, scene)
      renderer.setRenderTarget(before)
      await asked
    }
    await prepare(renderer, alone(o), camera, scene)
    if (performance.now() - since < 18) continue
    await pause()
    since = performance.now()
  }
}
function things(group) {
  const found = []
  group.traverse((o) => o.material && found.push(o))
  return found
}
// The renderer goes through everything below a thing. Here it meets only the thing itself.
const alone = (o) => Object.create(o, { traverse: { value: (use) => use(o) }, traverseVisible: { value: (use) => use(o) } })
