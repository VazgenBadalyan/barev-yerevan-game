import * as T from 'three'
import { scene, std } from './engine.js'
import { ground } from './terrain.js'
import { taps, tapWall } from './invitations.js'
import { carWall } from './carWalls.js'

// All visible drinking fountains share two draw calls. Rebuild instance
// transforms only when crossing a street or travelling to another district.
export function streetSprings() {
  const stone = new T.InstancedMesh(
    new T.CylinderGeometry(1, 1, 1, 24),
    std(0xffffff, { roughness: 0.74 }),
    512,
  )
  const water = new T.InstancedMesh(
    new T.CylinderGeometry(1, 1, 1, 10),
    std(0xa2d5db, { emissive: 0x28596a, roughness: 0.14, transparent: true, opacity: 0.79 }),
    512,
  )
  const obj = new T.Object3D(),
    color = new T.Color()
  for (const m of [stone, water]) {
    m.frustumCulled = false
    m.count = 0
    scene.add(m)
  }
  let lastX = Infinity,
    lastZ = Infinity
  const near = []
  function part(x, y, z, r, h, tint, d = r, angle = 0) {
    const batch = tint ? stone : water
    obj.position.set(x, y, z)
    obj.rotation.x = angle
    obj.scale.set(r, h, d)
    obj.updateMatrix()
    if (tint) batch.setColorAt(batch.count, color.setHex(tint))
    batch.setMatrixAt(batch.count++, obj.matrix)
  }
  function refresh(p) {
    if ((p.x - lastX) ** 2 + (p.z - lastZ) ** 2 < 100) return
    lastX = p.x
    lastZ = p.z
    near.length = stone.count = water.count = 0
    for (const q of taps) {
      if ((q.existing && !q.seven) || (p.x - q.x) ** 2 + (p.z - q.z) ** 2 > 115 ** 2) continue
      near.push(q)
      if (q.existing) continue
      const { x: u, z: v } = q,
        y = ground(u, v)
      const stoneColor = [0x735e58, 0xa97b6d, 0x827877, 0x724c43][q.id % 4]
      part(u, y + 0.02, v, 0.394, 0.19, 0x625451)
      part(u, y + 0.416, v, 0.194, 0.716, stoneColor)
      part(u, y + 0.142, v, 0.26, 0.12, stoneColor)
      part(u, y + 0.741, v, 0.256, 0.158, stoneColor)
      part(u, y + 0.856, v, 0.324, 0.119, stoneColor)
      part(u, y + 0.918, v, 0.27, 0.013, 0x5a4141)
      part(u, y + 0.944, v, 0.084, 0.078, 0x997044)
      part(u, y + 0.99, v, 0.045, 0.036, 0xc7b17b)
      part(u, y + 0.924, v, 0.245, 0.012, 0)
      for (let i = 0; i < 10; i++) {
        const a = i / 10,
          b = (i + 1) / 10
        const arc = (t) => 1.01 + 0.53 * t - 0.613 * t * t
        const dz = 0.145 * (b * b - a * a),
          dy = arc(b) - arc(a)
        part(
          u,
          y + (arc(a) + arc(b)) * 0.5,
          v + 0.0725 * (a * a + b * b),
          0.0086,
          Math.hypot(dy, dz) + 0.002,
          0,
          0.0086,
          Math.atan2(dz, dy),
        )
      }
    }
    // They stop a car as well, and stay: nobody breaks a pulpulak.
    carWall.bring('springs', near.filter((q) => !q.existing).map((q) => tapWall(q, ground(q.x, q.z))))
    stone.visible = !!stone.count
    water.visible = !!water.count
    if (stone.count) {
      stone.instanceColor.needsUpdate =
        stone.instanceMatrix.needsUpdate =
        water.instanceMatrix.needsUpdate =
          true
    }
  }
  function hit(x, z, extra, height) {
    for (const q of near)
      if (
        (q.x - x) ** 2 + (q.z - z) ** 2 < ((q.seven ? 1.53 : 0.268) + extra) ** 2 &&
        Math.abs(height - ground(q.x, q.z)) < 1.05
      )
        return true
    return false
  }
  return { refresh, hit }
}
