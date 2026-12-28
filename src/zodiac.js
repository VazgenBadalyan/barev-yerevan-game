import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { PI, TAU, box, orb, cyl, mesh, paint, std, mat } from './engine.js'
import { kerb, pool } from './aznavourPlan.js'
import { spray } from './spray.js'
import { reflectingSurface } from './squareWater.js'
import { figure } from './sightcentreMonuments.js'
import { pavingMesh } from './sightcentrePaving.js'
import { cinemaFloor } from './sightcentrePlan.js'

// A stem with scrolls for each of the twelve signs. The signs themselves stand on
// them, see sightcentreZodiac.js.
function castings() {
  const parts = []
  for (let i = 0; i < 12; i++) {
    const a = (TAU * i) / 12 + 0.151,
      sn = Math.sin(a),
      cs = Math.cos(a)
    const v = (x, y, z = 0.025) => new T.Vector3(cs * x + sn * (6.81 + z), y, -sn * x + cs * (6.81 + z))
    const branch = (r, ...p) => {
      const curve = new T.CatmullRomCurve3(p.map((q) => v(...q)))
      parts.push(new T.TubeGeometry(curve, p.length * 3, r, 7, false))
    }
    const relief = (x, y, w, h, d = 0.097, z = 0.011, rot = 0) => {
      const g = new T.SphereGeometry(1, 12, 9)
      g.scale(w, h, d).rotateZ(rot).rotateY(a)
      const q = v(x, y, z)
      parts.push(g.translate(q.x, q.y, q.z))
    }
    cyl(0x514c40, 6.81 * sn, 0.476, 6.81 * cs, 0.141, 0.721)
    cyl(0x696452, 6.81 * sn, 0.729, 6.81 * cs, 0.264, 0.141)
    relief(0, 0.898, 0.354, 0.19, 0.105)
    for (const s of [-1, 1]) {
      for (const h of [0.832, 1.027]) {
        branch(0.031, [0, h - 0.071], [s * 0.246, h - 0.059], [s * 0.414, h - 0.02], [s * 0.531, h + 0.095])
        relief(s * 0.535, h + 0.102, 0.087, 0.036, 0.048, 0, s * 0.679)
      }
      branch(0.019, [s * 0.312, 0.92, 0.088], [s * 0.198, 0.845, 0.114], [0, 0.821, 0.138])
    }
  }
  mesh(mergeGeometries(parts), std(0x938473, { metalness: 0.46, roughness: 0.39 }))
}
function mosaic() {
  const map = paint(1024, 1024, (c) => {
    c.fillStyle = '#214677'
    c.fillRect(0, 0, 1024, 1024)
    c.translate(512, 512)
    for (let j = 0; j < 12; j++) {
      c.rotate(PI / 6)
      c.beginPath()
      c.moveTo(0, 0)
      c.lineTo(-98, 359)
      c.lineTo(0, 463)
      c.lineTo(98, 359)
      c.closePath()
      c.fillStyle = j % 2 ? '#1e82a6' : '#196c9f'
      c.fill()
      c.lineWidth = 10
      c.strokeStyle = '#d9d6af'
      c.stroke()
      c.beginPath()
      c.moveTo(0, 121)
      c.lineTo(-43, 311)
      c.lineTo(0, 389)
      c.lineTo(43, 311)
      c.closePath()
      c.fillStyle = '#253d66'
      c.fill()
      c.stroke()
    }
    c.beginPath()
    c.arc(0, 0, 488, 0, TAU)
    c.lineWidth = 26
    c.stroke()
    c.strokeStyle = '#20263177'
    c.lineWidth = 1.45
    c.beginPath()
    for (let i = -512; i <= 512; i += 14) {
      c.moveTo(-512, i)
      c.lineTo(512, i)
      c.moveTo(i, -512)
      c.lineTo(i, 512)
    }
    c.stroke()
  })
  const g = new T.CircleGeometry(5.604, 96).rotateX(-PI / 2)
  mesh(g, std(0xe7e9e0, { map, roughness: 0.19, metalness: 0.08 }), 0, 0.696, 0, false)
}
function fountains(time) {
  spray(
    time,
    (jet) => {
      for (let i = 0; i < 64; i++) {
        const a = (TAU * i) / 64,
          c = Math.cos(a),
          s = Math.sin(a)
        const r = i % 2 ? 1.67 : 1.22
        jet(0.68 * c, 1.335, 0.68 * s, r * c, 7.69 + (i % 4) * 0.61, r * s, 136, 0.176, a * 0.72)
        jet(0.85 * c, 1.03, 0.85 * s, 2.79 * c, 4.36, 2.79 * s, 73, 0.086, a)
      }
      for (let i = 0; i < 12; i++) {
        const a = (TAU * i) / 12 + 0.151,
          c = Math.sin(a),
          s = Math.cos(a)
        for (const u of [-1, 1])
          jet(
            6.81 * c + 0.501 * s * u,
            1.131,
            6.81 * s - 0.501 * c * u,
            s * u * 1.89 - 0.18 * c,
            1.936,
            c * -u * 1.89 - 0.18 * s,
            56,
            0.047,
            a,
          )
      }
    },
    0.325,
  )
}
export function zodiacGarden(build) {
  const time = { value: 0 }
  const shape = kerb.map((p) => pool.local(p.x, p.z))
  const ring = new T.CatmullRomCurve3(
    shape.map((p) => new T.Vector3(p.x, 0, p.z)),
    true,
  )
  const points = ring.getPoints(192).slice(0, -1)
  const water = reflectingSurface(
    time,
    pool.origin,
    points.map((q) => pool.world(q.x, q.z)),
    true,
  )
  water.position.y = 0.356
  water.name = 'Կենդանակերպ'
  const group = build(
    pool,
    'Կենդանակերպի շատրվան',
    () => {
      for (const [i, p] of points.entries()) {
        const q = points[(i + 1) % points.length],
          x = (q.x + p.x) * 0.5,
          z = (q.z + p.z) * 0.5
        const w = p.distanceTo(q),
          yaw = Math.atan2(p.z - q.z, q.x - p.x)
        box(0x6b625c, x, 0.179, z, w + 0.069, 0.461, 0.36, null, 0, yaw)
        box(i % 8 > 3 ? 0xc2b4a4 : 0xb4a698, x, 0.458, z, w + 0.041, 0.154, 0.469, null, 0, yaw)
      }
      mesh(new T.CylinderGeometry(5.596, 5.241, 0.485, 96), std(0x9e794d), 0, 0.419, 0)
      mesh(new T.CylinderGeometry(5.631, 5.62, 0.059, 96), std(0xd6be94), 0, 0.656, 0)
      mosaic()
      castings()
      figure('zodiac', 0, 0, 0, { tint: 0x7d6a50, title: 'Signs of the zodiac' })
      cyl(0x4c655d, 0, 1.071, 0, 0.71, 0.781)
      for (let i = 0; i < 36; i++) {
        const a = (TAU * i) / 36
        cyl(0x967354, 0.698 * Math.cos(a), 1.13, 0.698 * Math.sin(a), 0.058, 0.73)
      }
      fountains(time)
    },
    0,
  )
  const floor = pavingMesh('Stone floor of Aznavour Square', cinemaFloor())
  return (p, t) => {
    time.value = t
    const d = Math.hypot(p.x - pool.origin.x, p.z - pool.origin.z)
    group.visible = d < 225
    floor.visible = d < 420
    water.visible = d < 97
  }
}
