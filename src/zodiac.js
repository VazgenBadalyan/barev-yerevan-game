import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { PI, TAU, box, orb, cyl, mesh, paint, std, mat } from './engine.js'
import { kerb, pool } from './aznavourPlan.js'
import { spray } from './spray.js'
import { reflectingSurface } from './squareWater.js'

// Each emblem is drawn in relief on the outward face of its own stand.
// The stems and scrolls repeat. Each silhouette has a distinct crown.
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
    const curl = (s, x, y, r, phase = 0) => {
      const knots = Array.from({ length: 14 }, (_, j) => {
        const t = phase + (TAU * j) / 11,
          d = r * (1 - j / 16)
        return [x + s * Math.cos(t) * d, y + Math.sin(t) * d, 0.106]
      })
      branch(0.036, ...knots)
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
    relief(0, 1.172, 0.139, 0.255)
    switch (i) {
      case 0: // curled horns
      case 9:
        for (const s of [-1, 1]) {
          curl(s, s * 0.211, 1.431, 0.206, 1.06)
          branch(0.056, [0, 1.251], [s * 0.139, 1.561], [s * 0.296, 1.601])
        }
        relief(0, 1.218, 0.084, 0.207, 0.089, 0.136)
        if (i === 9) curl(1, 0.316, 1.046, 0.154)
        break
      case 1:
        for (const s of [-1, 1])
          branch(0.067, [0, 1.289], [s * 0.244, 1.265], [s * 0.383, 1.399], [s * 0.446, 1.671])
        relief(0, 1.31, 0.222, 0.213)
        break
      case 2:
      case 5:
      case 10:
        for (const s of [-1, 1]) {
          const x = i === 2 ? s * 0.157 : 0
          if (i === 2 || s < 0) relief(x, 1.553, 0.108, 0.132, 0.099)
          if (i === 2) relief(x, 1.235, 0.124, 0.261)
          branch(0.051, [x, 1.412], [s * 0.268, 1.336], [s * 0.393, 1.215], [s * 0.367, 1.517])
          for (let k = 0; k < 4; k++)
            branch(
              0.017,
              [s * 0.343, 1.397 + k * 0.053],
              [s * 0.416, 1.42 + k * 0.053],
              [s * 0.46, 1.402 + k * 0.053],
            )
        }
        if (i === 10)
          for (let k = 0; k < 3; k++)
            branch(0.024, [-0.34, 1.12 - 0.055 * k], [-0.05, 1.05 - 0.055 * k], [0.34, 1.169 - 0.055 * k])
        break
      case 3:
      case 7:
        for (const s of [-1, 1]) {
          for (let j = 0; j < 4; j++)
            branch(
              0.023,
              [0, 0.924 + j * 0.091],
              [s * 0.194, 1.002 + j * 0.094],
              [s * 0.303, 0.916 + j * 0.111],
            )
          branch(0.042, [0, 1.233], [s * 0.374, 1.357], [s * 0.362, 1.525])
          for (const k of [-1, 1]) relief(s * 0.36 + k * 0.056, 1.541, 0.036, 0.106, 0.043, 0.064, k * -0.367)
        }
        if (i === 7) curl(-1, 0.08, 1.496, 0.231)
        break
      case 4:
        for (let j = 0; j < 14; j++)
          relief(
            0.235 * Math.sin((j * PI) / 7),
            1.363 + 0.227 * Math.cos((j * PI) / 7),
            0.053,
            0.102,
            0.071,
            0,
            (-j * PI) / 7,
          )
        relief(0, 1.347, 0.213, 0.221, 0.154)
        relief(0, 1.273, 0.121, 0.095, 0.125, 0.125)
        break
      case 6:
        branch(0.038, [-0.405, 1.45], [0, 1.479], [0.405, 1.45])
        for (const s of [-1, 1]) {
          for (const k of [-1, 1]) branch(0.013, [s * 0.313, 1.45], [s * 0.313 + 0.124 * k, 1.164])
          relief(s * 0.313, 1.139, 0.158, 0.064)
        }
        relief(0, 1.49, 0.071, 0.097)
        break
      case 8:
        relief(0, 1.506, 0.107, 0.131)
        branch(0.029, [-0.449, 1.437], [0, 1.437], [0.459, 1.437])
        branch(0.039, [0.239, 1.185], [0.361, 1.437], [0.233, 1.658])
        branch(0.019, [0.227, 1.185], [0.106, 1.437], [0.233, 1.658])
        curl(1, -0.244, 1.215, 0.183)
        break
      case 11:
        for (const s of [-1, 1]) {
          relief(s * 0.19, 1.298, 0.109, 0.213, 0.109, 0, -0.527 * s)
          for (const k of [-1, 1]) relief(s * 0.083 + k * 0.049, 1.09, 0.035, 0.11, 0.047, 0.087, k * 0.534)
          relief(s * 0.22, 1.376, 0.021, 0.021, 0.024, 0.113)
        }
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
      cyl(0x4c655d, 0, 1.071, 0, 0.71, 0.781)
      for (let i = 0; i < 36; i++) {
        const a = (TAU * i) / 36
        cyl(0x967354, 0.698 * Math.cos(a), 1.13, 0.698 * Math.sin(a), 0.058, 0.73)
      }
      fountains(time)
    },
    0,
  )
  return (p, t) => {
    time.value = t
    const d = Math.hypot(p.x - pool.origin.x, p.z - pool.origin.z)
    group.visible = d < 225
    water.visible = d < 97
  }
}
