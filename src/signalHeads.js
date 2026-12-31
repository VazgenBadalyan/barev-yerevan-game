import * as T from 'three'
import { elevation } from './elevation.js'
import { lamp } from './junctions.js'
import { streets, east, south } from './streets.js'
import { offCorner } from './streetFurniture.js'

// Where the mast of one approach stands, in metres to the right of the axis, and
// how far it moves back so that it does not stand in front of a round kerb stone.
export function mastOf(a, net = streets) {
  const curb = a.edge.street.w / 2 + 0.74
  const point = (side) => [a.x - a.dz * side, a.z + a.dx * side]
  // At King Pap 8 the western mast would be in front of the shared
  // arch. Put the signal on the opposite pavement of this approach.
  const arch = Math.hypot(a.x - east + 493.285, a.z - south - 550.721) < 0.36
  for (const side of arch ? [-curb, curb] : [curb, -curb]) {
    const [u, v] = point(side),
      { x, z } = offCorner({ x: u, z: v }, 0.74, net)
    if (net.solid(x, z) || net.contact(x, z, 0.24)) continue
    const road = net.near(x, z).some((e) => {
      const u = x - e.a.x,
        v = z - e.a.z,
        t = Math.max(0, Math.min(e.length, e.nx * u + e.nz * v))
      return Math.hypot(u - t * e.nx, v - t * e.nz) < e.street.w * 0.5 + 0.15
    })
    if (!road) return { side, x, z, shift: [x - u, z - v] }
  }
  return null
}

const lens = new T.CircleGeometry(0.139, 14),
  glass = new T.MeshBasicMaterial({ toneMapped: false })
const colors = [0x39ffac, 0xffbe24, 0xff3121].map((v) => new T.Color(v)),
  dark = new T.Color(0x211f21)

// Put the mast on the pavement. On the boulevards a second head hangs
// over the traffic so it can be seen past a queue or the plane trees.
// Returns the masts, each as one thing that a car can knock over (breaking.js).
export function signalHeads(group, lamps, owns) {
  const heads = [],
    masts = []
  for (const a of streets.signals.arms) {
    if (!owns(a.x, a.z)) continue
    const { dx, dz } = a,
      width = a.edge.street.w / 2,
      yaw = Math.atan2(-dx, -dz)
    const mast = mastOf(a)
    if (!mast) continue
    const { side, shift } = mast
    // The arm reaches as far over the road as before, only from further back.
    const point = (s, upstream = 0) => [a.x - dz * s - dx * upstream + shift[0], a.z + dx * s - dz * upstream + shift[1]]
    const tall = width >= 5,
      h = tall ? 6.26 : 4.17,
      base = elevation(...point(side))
    Object.assign(mast, { kind: tall ? 'tallMast' : 'mast', y: base, parts: [] })
    masts.push(mast)
    function box(s, y, u, w, t, d, col = 0x383c3c) {
      const [x, z] = point(s, u)
      lamps.push([x, base + y - elevation(x, z), z, w, t, d, yaw, col, 0, mast])
    }
    box(side, h / 2, 0, 0.124, h, 0.124)
    box(side, 0.3, 0, 0.22, 0.6, 0.22)
    function head(s, y) {
      box(s, y, 0.15, 0.482, 1.28, 0.275, 0x161a1b)
      for (let i = -1; i <= 1; i++) box(s, y + i * 0.38 + 0.16, 0.373, 0.343, 0.044, 0.239, 0x222928)
      const [x, z] = point(s, 0.296)
      heads.push({ a: { offset: a.offset }, x, z, y: base + y, yaw, mast })
    }
    head(side, 3.49)
    if (tall) {
      const s = side * 0.25
      box((s + side) * 0.5, h - 0.08, 0, Math.abs(s - side) + 0.34, 0.123, 0.116)
      head(s, h - 0.61)
    }
  }
  if (!heads.length) return masts
  const batch = new T.InstancedMesh(lens, glass, heads.length * 3),
    q = new T.Object3D()
  heads.forEach(({ x, z, y, yaw, mast }, k) => {
    mast.parts.push({ batch, from: 3 * k, count: 3 })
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
      // One that a car has knocked over is dark. The drivers keep to its times.
      const phase = h.mast.down ? -1 : lamp(h.a, time)
      if (phase === h.phase) return
      h.phase = phase
      for (let j = 0; j < 3; j++) batch.setColorAt(k * 3 + j, j === phase ? colors[j] : dark)
      change = true
    })
    if (change) batch.instanceColor.needsUpdate = true
  }
  group.userData.signals()
  return masts
}
