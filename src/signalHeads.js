import * as T from 'three'
import { elevation } from './elevation.js'
import { lamp } from './junctions.js'
import { streets, east, south } from './streets.js'
import { crossingsOf } from './walkPlan.js'

const lens = new T.CircleGeometry(0.139, 14),
  glass = new T.MeshBasicMaterial({ toneMapped: false })
const colors = [0x39ffac, 0xffbe24, 0xff3121].map((v) => new T.Color(v)),
  dark = new T.Color(0x211f21)

// Put the mast on the pavement. On the boulevards a second head hangs
// over the traffic so it can be seen past a queue or the plane trees.
export function signalHeads(group, lamps, owns) {
  const heads = []
  // The mast stands where the cars stop, before the stripes.
  crossingsOf(streets)
  for (const a of streets.signals.arms) {
    if (!owns(a.x, a.z)) continue
    const { dx, dz } = a,
      width = a.edge.street.w / 2,
      yaw = Math.atan2(-dx, -dz)
    const point = (side, upstream = 0) => [
      a.x - dz * side - dx * (upstream + (a.hold ?? 0)),
      a.z + dx * side - dz * (upstream + (a.hold ?? 0)),
    ]
    const curb = width + 0.74
    // At King Pap 8 the western mast would be in front of the shared
    // arch. Put the signal on the opposite pavement of this approach.
    const arch = Math.hypot(a.x - east + 493.285, a.z - south - 550.721) < 0.36
    const side = (arch ? [-curb, curb] : [curb, -curb]).find((s) => {
      const [x, z] = point(s)
      if (streets.solid(x, z) || streets.contact(x, z, 0.24)) return false
      return !streets.near(x, z).some((e) => {
        const u = x - e.a.x,
          v = z - e.a.z,
          t = Math.max(0, Math.min(e.length, e.nx * u + e.nz * v))
        return Math.hypot(u - t * e.nx, v - t * e.nz) < e.street.w * 0.5 + 0.15
      })
    })
    if (!side) continue
    const tall = width >= 5,
      h = tall ? 6.26 : 4.17,
      base = elevation(...point(side))
    function box(s, y, u, w, t, d, col = 0x383c3c) {
      const [x, z] = point(s, u)
      lamps.push([x, base + y - elevation(x, z), z, w, t, d, yaw, col])
    }
    box(side, h / 2, 0, 0.124, h, 0.124)
    box(side, 0.3, 0, 0.22, 0.6, 0.22)
    function head(s, y) {
      box(s, y, 0.15, 0.482, 1.28, 0.275, 0x161a1b)
      for (let i = -1; i <= 1; i++) box(s, y + i * 0.38 + 0.16, 0.373, 0.343, 0.044, 0.239, 0x222928)
      const [x, z] = point(s, 0.296)
      heads.push({ a, x, z, y: base + y, yaw })
    }
    head(side, 3.49)
    if (tall) {
      const s = side * 0.25
      box((s + side) * 0.5, h - 0.08, 0, Math.abs(s - side) + 0.34, 0.123, 0.116)
      head(s, h - 0.61)
    }
  }
  if (!heads.length) return
  const batch = new T.InstancedMesh(lens, glass, heads.length * 3),
    q = new T.Object3D()
  heads.forEach(({ x, z, y, yaw }, k) => {
    for (let j = 0; j < 3; j++) {
      q.position.set(x, y + (j - 1) * 0.38, z)
      q.rotation.y = yaw
      q.updateMatrix()
      batch.setMatrixAt(3 * k + j, q.matrix)
    }
  })
  group.add(batch)
  let last = -1
  group.userData.signals = () => {
    const time = streets.signals.time
    if (Math.floor(10 * time) === last) return
    last = Math.floor(10 * time)
    let change = false
    heads.forEach((h, k) => {
      const phase = lamp(h.a, time)
      if (phase === h.phase) return
      h.phase = phase
      for (let j = 0; j < 3; j++) batch.setColorAt(k * 3 + j, j === phase ? colors[j] : dark)
      change = true
    })
    if (change) batch.instanceColor.needsUpdate = true
  }
  group.userData.signals()
}
