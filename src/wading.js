import * as T from 'three'
import { waterFX } from './waterKit.js'
import { waterSurface, wading } from './basin.js'
import { splashSound } from './sound.js'

export function waterSteps(scene) {
  let active = false,
    delay = 0,
    fade = 0,
    side = 1,
    index = 0,
    fx,
    rings
  const bead = new T.Vector3(),
    marker = new T.Object3D()
  const trails = Array.from({ length: 24 }, () => ({ age: 2 }))
  function ripple(x, z, scale) {
    const level = waterSurface(x, z)
    if (level === null) return
    bead.set(x, level + 0.026, z)
    fx.burst(bead.clone(), scale)
    Object.assign(trails[index], { x, z, level, age: 0, scale })
    index = (index + 1) % trails.length
  }
  return (dt, p, speed, riding, yaw) => {
    const wet = wading(p)
    if (wet) {
      if (!fx) {
        fx = waterFX(scene)
        const mat = new T.MeshBasicMaterial({
          color: 0xb6eef6,
          transparent: true,
          opacity: 0.42,
          depthWrite: false,
        })
        rings = new T.InstancedMesh(new T.RingGeometry(0.93, 1, 40).rotateX(-Math.PI / 2), mat, trails.length)
        rings.frustumCulled = false
        scene.add(rings)
      }
      fade = 1.2
      delay -= dt
      if (!active || (speed > 0.34 && delay <= 0)) {
        if (!active) splashSound('splash', riding ? 0.65 : 0.42)
        const c = Math.cos(yaw),
          s = Math.sin(yaw)
        if (riding) {
          for (const k of [-0.86, 0.86])
            ripple(p.x + c * k + s * 0.8, p.z + s * k - c * 0.8, Math.min(1.42, 0.42 + 0.04 * speed))
        } else {
          side *= -1
          ripple(p.x + c * 0.14 * side, p.z + s * 0.14 * side, active ? 0.36 : 1.13)
        }
        delay = riding ? 0.086 : Math.max(0.16, 0.81 / Math.max(speed, 0.5))
      }
    }
    active = wet
    if (fade <= 0) return
    fade -= dt
    fx.tick(dt)
    rings.count = 0
    for (const r of trails) {
      if ((r.age += dt) >= 0.87) continue
      const radius = 0.11 + r.age * (0.86 + r.scale)
      marker.position.set(r.x, r.level + 0.012, r.z)
      marker.scale.set(radius, 1, radius)
      marker.updateMatrix()
      rings.setMatrixAt(rings.count++, marker.matrix)
    }
    rings.instanceMatrix.needsUpdate = true
    rings.visible = rings.count > 0
  }
}
