import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { nivaWheel } from './niva.js'

// One seated pose per player. Share Aram's geometry, textures and materials,
// but keep his driving bones independent from walking, waving and aiming.
export function nivaSeat(standing) {
  const seated = clone(standing)
  seated.name = 'Aram at the wheel'
  const [x, y, z] = nivaWheel
  seated.position.set(x, y - 0.32, z - 0.495)
  seated.scale.setScalar(0.855)
  // Only the skeleton and his clothes belong in the car. No water gun.
  for (const child of seated.children.slice()) {
    if (!child.isBone && !child.isSkinnedMesh) seated.remove(child)
  }
  // The jacket and sleeves use the same rig as the face and legs.
  const { skeleton } = seated.children.find((o) => o.isSkinnedMesh)
  for (const child of seated.children) if (child.isSkinnedMesh) child.skeleton = skeleton
  for (const bone of skeleton.bones) bone.quaternion.identity()
  const joint = (name) => skeleton.getBoneByName(name)
  joint('hips').position.x = 0
  // Lean towards the wheel while keeping his gaze level.
  joint('spine').rotation.x = 0.2
  joint('chest').rotation.x = 0.05
  joint('head').rotation.x = -0.25
  for (const s of [1, -1]) {
    joint('thigh' + s).rotation.x = -1.81
    joint('knee' + s).rotation.x = 0.59
    joint('ankle' + s).rotation.x = 1.12
    // Palms on the tilted rim, halfway bend for the sleeve at the elbow.
    joint('arm' + s).rotation.set(-1.28, -s * 0.118, 0, 'YXZ')
    joint('elbow' + s).rotation.x = -0.64
    joint('bend' + s).rotation.x = -0.32
    joint('wrist' + s).rotation.x = 0.12
    const hand = seated.getObjectByName(s > 0 ? 'Left hand' : 'Right hand')
    hand.morphTargetInfluences[0] = 0
    hand.morphTargetInfluences[1] = 1
  }
  return seated
}
