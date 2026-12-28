import * as T from 'three'
import { groundNet } from './groundMesh.js'
import { kerbArrays, kerbRuns } from './kerbs.js'
import { lay } from './kerbFeel.js'
import { paintArrays, paintPlan } from './roadPaint.js'
import { kerbMaterial, paintMaterial } from './groundMaterial.js'

// Hangs kerbs, road paint and tree pits under the ground of a near tile. Two
// draw calls. From further away the picture of the ground alone is enough.
const kerbRange = 190,
  paintRange = 270
function part(data, material, range, lift) {
  const g = new T.BufferGeometry()
  for (const [name, list, n] of data) g.setAttribute(name, new T.Float32BufferAttribute(list, n))
  const m = new T.Mesh(g, material)
  m.receiveShadow = true
  const lod = new T.LOD()
  // The distance is measured to the ground here, not to sea level.
  lod.position.z = lift
  m.position.z = -lift
  lod.addLevel(m, 0)
  lod.addLevel(new T.Object3D(), range)
  return { g, m, lod }
}
// "more" are lines and stones of the car parks, see sightsouthLots.js.
export function dressRoads(ground, { x, z, size, cuts, network, others, joint, zebras, arms, more }, trees) {
  const net = groundNet(ground.geometry, size, cuts)
  const lift = (net.low + net.high) / 2
  const plan = { streets: network, joint, zebras, arms, box: { x, z, size } }
  const runs = (crossed) => kerbRuns(network, joint, others, crossed, plan.box)
  const { shapes, runs: stonesHere } = paintPlan({ ...plan, trees, runs })
  if (more) {
    shapes.push(...more.shapes)
    stonesHere.push(...more.stones)
  }
  const lifted = lay(x, z, size, stonesHere)
  const parts = []
  const stones = kerbArrays(stonesHere, net, x, z)
  if (stones.index.length) {
    const material = kerbMaterial(ground.material)
    const p = part([['position', stones.position, 3], ['normal', stones.normal, 3], ['stone', stones.mark, 3]], material, kerbRange, lift)
    p.g.setIndex(stones.index)
    p.own = material
    parts.push(p)
  }
  const flat = paintArrays(shapes, net, x, z)
  if (flat.position.length) {
    const p = part([['position', flat.position, 3], ['normal', flat.normal, 3], ['mark', flat.mark, 4]], paintMaterial(ground.material.userData.street.metro), paintRange, lift)
    // Below glass, smoke and everything else that one can see through.
    p.m.renderOrder = -1
    parts.push(p)
  }
  for (const { lod, m } of parts) {
    ground.add(lod)
    for (const q of [lod, m]) {
      q.updateMatrix()
      q.matrixAutoUpdate = false
    }
  }
  ground.geometry.addEventListener('dispose', () => {
    lifted()
    for (const { g, own } of parts) {
      g.dispose()
      own?.dispose()
    }
  })
}
