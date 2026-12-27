import * as T from 'three'
import { renderer, trees, models } from './engine.js'
import { frost } from './snowfall.js'
import { cardWind } from './wind.js'
import { elevation } from './elevation.js'

// Bake the actual tree silhouettes once on the GPU. The opposite bank is
// visible for several hundred metres from the bridge and the upper terrace.
export const treeKinds = [0, 1, 2, 3, 4]
const species = new Map()
function silhouette(type) {
  if (species.has(type)) return species.get(type)
  const tree = models[trees[type]].scene.clone()
  tree.traverse((o) => {
    if (o.name.includes('autumn')) o.visible = false
  })
  const bounds = new T.Box3().setFromObject(tree),
    size = bounds.getSize(new T.Vector3())
  const height = size.y,
    width = Math.max(size.x, size.z) * 1.04,
    half = width / 2
  const scene = new T.Scene(),
    sun = new T.DirectionalLight(0xfff4c7, 1.84)
  sun.position.set(-4, 8, 4)
  scene.add(tree, sun, new T.HemisphereLight(0xf4f9ff, 0x837356, 1.85))
  const camera = new T.OrthographicCamera(-half, half, height, 0, 0.01, width * 4)
  camera.position.set((bounds.min.x + bounds.max.x) * 0.5, bounds.min.y, bounds.max.z + width)
  const target = new T.WebGLRenderTarget(384, 512, {
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
  })
  const previous = renderer.getRenderTarget(),
    alpha = renderer.getClearAlpha()
  try {
    renderer.setClearAlpha(0)
    renderer.setRenderTarget(target)
    renderer.render(scene, camera)
  } finally {
    renderer.setRenderTarget(previous)
    renderer.setClearAlpha(alpha)
  }
  const mat = new T.MeshBasicMaterial({ map: target.texture, side: T.DoubleSide, alphaTest: 0.32 })
  frost(mat)
  cardWind(mat)
  const geometry = new T.PlaneGeometry(width / height, 1).translate(0, 0.5, 0)
  const item = { mat, geometry, target }
  species.set(type, item)
  return item
}

export function riverTrees(group, points, random) {
  const t = new T.Object3D(),
    color = new T.Color()
  for (const kind of treeKinds) {
    const rows = points.filter((p) => p[3] === kind)
    if (!rows.length) continue
    const plane = kind === 0 || kind === 1
    const { mat, geometry } = silhouette(plane ? 0 : kind)
    const batch = new T.InstancedMesh(geometry, mat, rows.length * 2)
    for (const [i, p] of rows.entries()) {
      const [x, z, h] = p
      t.position.set(x, elevation(x, z) - 0.27, z)
      // Preserve the individual crown proportions and direction at the swap.
      const width = plane ? 0.84 + random(x + z * 0.37) * 0.3 : 1
      const yaw = random(x) * Math.PI * 2
      t.scale.set(h * width, h, h * width)
      p.card = { batch, i, matrices: [], width, yaw }
      color.setHex([0xd6d9c3, 0xb8c7ad, 0xfff6dd, 0xdadcdf][Math.floor(random(z) * 4)])
      for (let k = 0; k < 2; k++) {
        t.rotation.y = yaw + (k * Math.PI) / 2
        t.updateMatrix()
        batch.setMatrixAt(i * 2 + k, t.matrix)
        batch.setColorAt(i * 2 + k, color)
        p.card.matrices.push(t.matrix.clone())
      }
    }
    batch.computeBoundingSphere()
    group.add(batch)
  }
}

const hidden = new T.Matrix4().makeScale(0, 0, 0)
export function showTreeCard({ batch, i, matrices }, visible) {
  for (let k = 0; k < 2; k++) batch.setMatrixAt(i * 2 + k, visible ? matrices[k] : hidden)
  batch.instanceMatrix.needsUpdate = true
}
