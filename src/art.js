import * as T from 'three'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import {
  scene,
  arrival,
  mat,
  box,
  orb,
  shade,
  solid,
  mesh,
  std,
  cone,
  V,
  label,
  decal,
  textures,
} from './engine.js'

function statue(model, x, y, z, height, angle, color, time) {
  const place = new T.Group()
  scene.add(place)
  arrival(model, (source) => place.add(cast(source, x, y, z, height, angle, color, time)))
}
function cast(source, x, y, z, height, angle, color, time) {
  const obj = clone(source.scene)
  const bronze = std(color, {
    metalness: 0.73,
    roughness: 0.325,
    envMapIntensity: 2.15,
    bumpMap: textures.asphalt_02,
    bumpScale: 0.012,
  })
  obj.traverse((o) => {
    if (o.isMesh) {
      o.material = bronze
      o.castShadow = o.receiveShadow = true
    }
  })
  if (source.animations.length) {
    const mixer = new T.AnimationMixer(obj)
    mixer.clipAction(source.animations[0]).play()
    mixer.update(time)
  }
  obj.rotation.y = angle
  const bounds = () => new T.Box3().setFromObject(obj, true)
  obj.scale.multiplyScalar(height / bounds().getSize(V()).y)
  const b = bounds(),
    p = b.getCenter(V())
  obj.position.set(x - p.x, y - b.min.y, z - p.z)
  return obj
}
export function cat(x, y, z) {
  const bronze = std(0x413938, { metalness: 0.64, roughness: 0.29, envMapIntensity: 2.2 })
  function part(u, v, w, a, b, c) {
    let sh = mesh(new T.SphereGeometry(1, 42, 32), bronze, x + u, y + v, z + w)
    sh.scale.set(a, b, c)
    return sh
  }
  part(0, 1.11, -0.14, 1.04, 1.21, 1.04)
  part(0, 1.36, 0.23, 0.91, 1.04, 0.81)
  part(0, 2.18, 0.49, 0.85, 0.67, 0.77)
  for (let k of [-1, 1]) {
    part(k * 0.74, 0.56, -0.16, 0.5, 0.56, 0.78)
    part(k * 0.43, 0.72, 0.67, 0.35, 0.76, 0.34).rotation.x = -0.16
    part(k * 0.48, 0.19, 0.85, 0.34, 0.19, 0.49)
    part(k * 0.2, 2, 0.967, 0.29, 0.207, 0.288)
    part(k * 0.35, 2.27, 1.173, 0.172, 0.07, 0.052).rotation.z = k * 0.15
    orb(mat.gold, x + k * 0.35, y + 2.27, z + 1.2, 0.09, 0.11, 0.07)
    cone(bronze, x + k * 0.554, y + 2.77, z + 0.52, 0.285, 0.79, 0, 0, -k * 0.29)
  }
  part(0, 2.11, 1.265, 0.124, 0.071, 0.049)
  const path = [
    [-0.6, 0.34, -0.56],
    [-1.14, 0.27, -0.86],
    [-1.45, 0.21, -0.53],
    [-1.46, 0.16, 0.24],
    [-1.23, 0.15, 0.812],
    [-0.78, 0.16, 1.14],
  ]
  part(-0.78, 0.16, 1.14, 0.132, 0.132, 0.132)
  mesh(new T.TubeGeometry(new T.CatmullRomCurve3(path.map((a) => V(...a))), 36, 0.134, 12), bronze, x, y, z)
}
export function sculptures(mapped = false) {
  for (const [x, z, name, w, d] of [
    [-13.8, 21, 'ԼՈՒՅՍ  /  FIRST LIGHT', 4.6, 2.46],
    [13.8, 21, 'ԱՐԵՎ  /  SOL', 4.5, 2.5],
    [0, 66, 'ԿԱՏՈՒ  /  CAT', 3.8, 3.1],
  ]) {
    if (mapped && (z === 21 || z === 66)) continue
    box(mat.wall, x, 0.24, z, w, 0.48, d)
    box(mat.wall, x, 0.52, z, w + 0.11, 0.09, d + 0.09)
    box(mat.bronze, x, 0.59, z, w * 0.91, 0.074, d * 0.9)
    decal(label(name, '#473629', '#ffdf95', 6.6), x, 0.29, z + d / 2 + 0.012, 1.28, 0.194)
    solid(x, z, w, d)
    shade(x, 0, z, w * 1.65, d * 1.6)
    if (z === 66) cat(x, 0.63, z)
    else if (z === 21)
      statue(
        x < 0 ? 'reindeer' : 'roe-deer',
        x,
        0.63,
        z,
        x < 0 ? 3.77 : 3.28,
        x < 0 ? 0.998 : -1.02,
        x < 0 ? 0x725747 : 0x45726c,
        0.18,
      )

  }
}
