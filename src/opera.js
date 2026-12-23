import * as T from 'three'
import { avenueAngle as angle, avenuePoint as point } from './northPlan.js'
import { Stone, masonry } from './stonework.js'
import { PI, TAU, scene, mat, cyl, shade, std, label, box, mesh, V } from './engine.js'
import { bakePose } from './residents.js'

const grey = 0xa59e95,
  basalt = 0x706c69,
  cream = 0xc3bbb0
function auditorium(b, k) {
  const z = k === 1 ? -94.98 : -130.82,
    ox = k === 1 ? -0.55 : -0.94
  const base = b.frame(ox, z, k === 1 ? 0 : PI)
  const p = point(ox, z)
  function drum(m, y, height, r) {
    const geom = new T.CylinderGeometry(r, r, height, 84, 1, false, -PI / 2, PI)
    mesh(geom, std(m), p.x, y, p.z).rotation.y = -angle + (k === 1 ? 0 : PI)
  }
  // Two half drums meet the granite stage house. Segment the exterior at
  // the piers so the doors, arches and drum above have independent depths.
  drum(0x48443e, 7.82, 14.64, 33.19)
  drum(0x827d76, 14.93, 0.71, 35.1)
  drum(0xc2b9a8, 15.52, 0.29, 35.63)
  drum(0x817d76, 15.84, 0.46, 34.31)
  drum(0x84786b, 20.19, 8.9, 28.47)
  drum(cream, 16.37, 0.74, 31.66)
  drum(0xb0a799, 23.69, 0.63, 31.45)
  drum(0x766e61, 24.16, 0.34, 32.01)
  drum(0xb8ae9f, 24.45, 0.26, 31.93)
  drum(0x625c56, 24.83, 0.42, 31.02)
  for (let j = 0; j < 6; j++) drum(j % 2 ? 0x9f9890 : 0xb9b0a4, j * 0.139 + 0.07, 0.145, 37.49 - j * 0.458)
  const count = 19,
    delta = PI / count
  const radius = 34.72,
    w = 2 * radius * Math.tan(delta / 2)
  for (let i = 0; i < count; i++) {
    const theta = (i - (count - 1) * 0.5) * delta
    const f = base.shift(0, 0, -theta).shift(0, radius)
    const door = Math.abs(theta) < 0.97
    f.panel(0, 0.69, 6.41, 0, w + 0.09, 0xc8c7cb)
    if (door) {
      f.panel(0, 0.81, 5.21, 0.09, 3.29, 0xb5a38f, 3)
      for (const s of [-1, 1]) {
        f.panel(0.663 * s, 0.87, 4.32, 0.13, 1.22, 0x665443, 6 + (Math.abs(i + s) % 6))
        for (const y of [1.04, 3.55, 4.13]) f.box(0x594434, 0.663 * s, y, 0.17, 1.23, 0.081, 0.11, 0, false)
        f.box(0x564033, 0.66 * s, 2.6, 0.17, 0.069, 3.39, 0.09, 0, false)
        f.box(0x886443, s * 0.103, 2.28, 0.21, 0.052, 0.685, 0.079)
        f.box(0xb8ae9c, s * 1.51, 2.62, 0.19, 0.26, 3.73, 0.31)
      }
      f.box(0x786453, 0, 4.51, 0.19, 3.23, 0.36, 0.32)
      f.box(0xc5b294, 0, 4.88, 0.15, 3.23, 0.16, 0.38)
      if (i === 9) f.sign(label('ՕՊԵՐԱ  ԵՎ  ԲԱԼԵՏ', '#423d39', '#e4cba0', 7), 0, 4.53, 0.39, 2.91, 0.34)
    } else f.window(0, 2, 4.42, 2.17, 0.07, i)
    f.arch(0, 10.31, 1.68, 6.39, 14.23, w + 0.071, 1.16, 'glass')
    f.box(0x80786e, 0, 6.37, 0.14, 3.93, 0.15, 0.61)
    for (let n = -3; n <= 3; n++) f.box(0x978977, n * 0.452, 6.03, 0.14, 0.242, 0.51, 0.225)
    f.panel(0, 12.85, 13.43, 0.05, w + 0.13, 0xccc4b0, 5)
    for (const sign of [-1, 1]) {
      f.pillar(sign * (w * 0.5 - 0.26), 0.22, 0.81, 10.38, 0.234, grey)
      f.panel(sign * (w * 0.5 - 0.36), 9.39, 10.25, 0.54, 0.78, 0xc5ba9f, 5)
    }
    f.box(0x8e8578, 0, 13.75, 0.14, w + 0.15, 0.19, 0.31)
    f.box(cream, 0, 14.14, 0.11, w + 0.27, 0.53, 0.72)
    for (let r = -3; r <= 3; r++) f.box(0xb0a697, r * 0.81, 14.68, 0.32, 0.38, 0.41, 0.57)
  }
  const upper = 27
  for (let j = 0; j < upper; j++) {
    const a = ((j - (upper - 1) * 0.5) * PI) / upper
    const f = base.shift(0, 0, -a).shift(0, 30.09)
    f.pillar(0, 0, 16.46, 23.37, 0.427, 0xb6a994)
    f.box(cream, 0, 23.25, 0.01, 1.16, 0.346, 1.031)
    f.box(0x9e9282, 0, 16.85, 0.05, 1.04, 0.56, 1.12)
    f.window(0, 17.03, 22.98, 2.82, -1.41, j, false)
    f.panel(0, 24.34, 25.47, 0, 3.65, 0xd5cbbf)
    f.box(0x867e76, 0, 25.48, 0.01, 3.62, 0.17, 0.31)
  }
}
function stageHouse(b) {
  const base = b.frame(-0.52, -112.95)
  base.box(0x938a7b, 0, 10.42, 0, 69.5, 20.84, 48.61)
  base.box(0x91867b, 0, 24.35, 0, 57.62, 7.92, 33.37)
  base.box(0x9e9486, 0, 31.91, 0, 49.41, 8.06, 23.18)
  base.box(0x625c53, 0, 36.18, 0, 51.61, 0.67, 25.14)
  for (let j = 0; j < 4; j++) {
    const g = base.shift(0, 0, (j * PI) / 2)
    const w = j % 2 ? 23.31 : 49.51,
      f = g.shift(0, j % 2 ? 24.8 : 11.79)
    f.panel(0, 26, 35.92, 0, w, 0xcac9c4)
    f.cornice(w, 35.61, 1.55, grey)
    f.panel(0, 34.12, 34.81, 0.153, w, 0xccc6bb, 3)
    for (let i = 0; i < Math.round(w / 0.648); i++)
      f.box(0x82796d, w * 0.5 - 0.35 - i * 0.648, 35.13, 0.429, 0.26, 0.256, 0.869)
    if (j % 2 === 0) {
      for (const k of [-1, 1]) {
        const x = 12.43 * k
        f.box(0x877f73, x, 35.67, 0.14, 24.99, 0.28, 1.47, k * 0.054)
        f.box(0x6d6860, x, 35.99, 0.14, 25.18, 0.23, 1.53, k * 0.054)
      }
      f.panel(0, 34.66, 36.02, 0.088, 5.54, 0xd0c7af, 4)
    }
  }
  for (const k of [-1, 1]) {
    const front = base.shift(k * 38.92, 0)
    front.box(0x9d978e, 0, 8.47, 0, 12.73, 16.94, 50.12)
    for (const s of [-1, 1]) {
      const side = front.shift(0, s * 25.11, s < 0 ? PI : 0)
      side.panel(0, 0, 16.76, 0, 12.8, 0xc4c1b9)
      side.panel(0, 11.4, 12.34, 0.089, 12.8, 0xaca495, 3)
      side.cornice(12.84, 16.64, 1.12, grey)
      side.window(0, 1.24, 5.7, 2.87, 0.15, 3)
      const wing = front.shift(k * 6.45, 15 * s, (-k * PI) / 2)
      wing.panel(0, 0.32, 17, 0.05, 19.86, 0xc4c1b9)
      for (let i = -1; i <= 1; i++) wing.arch(i * 5.58, 9, 1.96, 1.01, 14.2, 5.41, 1.47, 'glass', 0.18)
      wing.cornice(19.82, 16.86, 0.98, grey)
    }
    const g = front.shift(k * 6.54, 0, (-k * PI) / 2)
    for (let j = -2; j <= 2; j++) g.pillar(j * 2.624, 3.21, 0.71, 14.46, 0.657, cream)
    g.box(0x9c9282, 0, 14.87, 2.19, 13.71, 0.911, 5.19)
    for (let j = 0; j < 5; j++)
      g.box(basalt, 0, 0.084 * (5 - j), 4.1 + j * 0.35, 13.17, 0.168 * (5 - j), 1.15)
  }
}
function monument(b, k) {
  const x = k < 0 ? -27.25 : 29.13,
    v = k < 0 ? -43.89 : -44.62
  const f = b.frame(x, v, k * 0.23)
  const [X, Z] = f.point(0, 0)
  for (let j = 0; j < 4; j++)
    f.box(j % 2 ? 0xb5866f : 0xc19b82, 0, j * 0.213 + 0.11, 0, 6.5 - j * 0.62, 0.219, 5.9 - j * 0.62)
  f.box(0x956e60, 0, 0.957, 0, 3.86, 0.264, 3.14)
  f.panel(0, 0.95, 3.37, 1.33, 3.39, whiteStone, 0)
  f.box(0xc79a81, 0, 2.26, 0, 3.36, 2.47, 2.63)
  f.box(0xb18876, 0, 3.51, 0, 3.84, 0.24, 3.05)
  f.sign(
    label(k < 0 ? 'Հ. ԹՈՒՄԱՆՅԱՆ' : 'Ա. ՍՊԵՆԴԻԱՐՅԱՆ', '#ac8270', '#422c21', 7),
    0,
    2.54,
    1.36,
    2.39,
    0.326,
  )
  // Pose the same full articulated figure as the pedestrians, then bake it
  // into bronze. The contrasting arm and leg poses distinguish the sitters.
  const seat = new T.Group()
  scene.add(seat)
  const sitting = (bones) => {
    bones.Spine.rotation.x = 0.12
    bones.Head.rotation.y = k * 0.32
    for (const name of ['L', 'R']) {
      const side = name === 'L' ? 1 : -1
      bones['UpperLeg_' + name].rotation.set(-1.39 + side * 0.08, 0.191 * side, side * 0.14)
      bones['LowerLeg_' + name].rotation.x = 1.39 - 0.24 * k * side
      bones['UpperArm_' + name].rotation.set(-0.32 - 0.12 * k * side, 0, side * 0.23)
      bones['LowerArm_' + name].rotation.set(-1.25 - 0.51 * k * side, 0.16 * side, -0.3 * side)
    }
  }
  bakePose(k < 0 ? 4 : 6, sitting, (geo) => {
    const cast = mesh(geo, mat.bronze, X, 5.72, Z, true, seat)
    cast.rotation.y = f.yaw
    cast.scale.setScalar(2.04)
  })
  f.box(mat.bronze, 0, 4.42, -0.45, 1.32, 1.68, 1.3)
  f.box(mat.bronze, 0, 5.05, 0.09, 1.44, 0.39, 1.53)
  f.box(mat.bronze, 0, 3.76, 0.19, 1.96, 0.22, 2.43)
  f.box(mat.bronze, 0, 4.09, 0.72, 1.59, 0.67, 1.35)
  if (k < 0) f.box(0x524037, 0.09, 5.64, 0.91, 0.81, 0.11, 0.62, 0.15)
  shade(X, 0, Z, 8.23, 7.74)
}
const whiteStone = 0xf3ece3
export function operaHouse() {
  const m = masonry()
  m.color.setHex(0xcbd7e8)
  const b = new Stone(m, false, angle, point)
  stageHouse(b)
  for (const k of [1, -1]) {
    auditorium(b, k)
    monument(b, k)
  }
  b.finish('Opera and Philharmonic Hall · Ազատության հրապարակ')
}
