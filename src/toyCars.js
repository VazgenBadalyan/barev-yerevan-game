import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { clamp, mesh, paint, scene, std } from './engine.js'
import { blob, delta, dist } from './actors.js'
import { resident } from './residents.js'
import { ground } from './terrain.js'
import { el, handheld, hints, key, say, toast } from './hud.js'
import { ballSound, chime, impact, toyHorn, toyMotor, whistle } from './sound.js'
import { board, bumped, driveHome, facing, fleet, guy, hits, lines, onSquare, passers, price, roll, table, touches, toy } from './toyCarsPlan.js'

// The guy with the toy cars in front of the Opera. The rules are in toyCarsPlan.js,
// here are the cars, his table and a grown man who does not fit in.
const PI = Math.PI
const black = 0x202327, tyre = 0x2b2c2e, steel = 0xaab0b4, lamp = 0xfff3cf, seat = 0x3a3d42

// Many small painted parts in one drawing.
function kit() {
  const parts = []
  const at = new T.Matrix4(), turn = new T.Quaternion(), euler = new T.Euler()
  function add(g, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    if (g.index) g = g.toNonIndexed()
    g.applyMatrix4(at.compose(new T.Vector3(x, y, z), turn.setFromEuler(euler.set(rx, ry, rz)), new T.Vector3(1, 1, 1)))
    const n = g.attributes.position.count, colors = new Float32Array(n * 3), c = new T.Color(color)
    for (let i = 0; i < n; i++) c.toArray(colors, i * 3)
    g.setAttribute('color', new T.BufferAttribute(colors, 3))
    g.deleteAttribute('uv')
    parts.push(g)
  }
  return {
    add,
    box: (color, x, y, z, w, h, d, ...r) => add(new T.BoxGeometry(w, h, d), color, x, y, z, ...r),
    soft: (color, x, y, z, w, h, d, round = 0.03, ...r) => add(new RoundedBoxGeometry(w, h, d, 2, Math.min(round, w / 2.05, h / 2.05, d / 2.05)), color, x, y, z, ...r),
    disc: (color, x, y, z, r, h, rx = 0, ry = 0, rz = 0, sides = 14) => add(new T.CylinderGeometry(r, r, h, sides), color, x, y, z, rx, ry, rz),
    // From the side: a list of [z, y], w wide.
    slab(color, line, w, x = 0) {
      const s = new T.Shape(line.map(([z, y]) => new T.Vector2(-z, y))), bevel = 0.022
      const g = new T.ExtrudeGeometry(s, { depth: w - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * 0.7, bevelOffset: -bevel * 0.7, bevelSegments: 2 })
      add(g.translate(0, 0, bevel - w / 2).rotateY(PI / 2), color, x)
    },
    done: () => mergeGeometries(parts),
  }
}
export const axle = { x: 0.31, front: 0.42, rear: -0.4, r: 0.158 }
const helm = { y: 0.6, z: 0.075, tilt: -0.95 }
function wheel(k, q) {
  k.disc(tyre, 0, 0, 0, axle.r, 0.13, 0, 0, PI / 2, 20)
  for (let i = 0; i < 10; i++) {
    const a = (i * PI) / 5
    k.box(0x1d1e20, 0, axle.r * Math.cos(a), axle.r * Math.sin(a), 0.134, 0.017, 0.034, a)
  }
  for (const s of [-1, 1]) {
    k.disc(q.shape === 'low' ? 0xe6e8ea : steel, s * 0.063, 0, 0, 0.096, 0.012, 0, 0, PI / 2)
    k.disc(q.body, s * 0.071, 0, 0, 0.032, 0.012, 0, 0, PI / 2, 8)
    for (let i = 0; i < 5; i++) {
      const a = (i * PI * 2) / 5
      k.box(black, s * 0.07, 0.066 * Math.cos(a), 0.066 * Math.sin(a), 0.008, 0.034, 0.017, a)
    }
  }
  return k.done()
}
function body(q) {
  const k = kit(), { trim } = q
  k.box(black, 0, 0.205, 0, 0.46, 0.09, 1.12)
  for (const z of [axle.front, axle.rear]) k.disc(steel, 0, axle.r, z, 0.017, 0.52, 0, 0, PI / 2, 8)
  // A floor, and a seat meant for somebody a metre tall.
  k.box(black, 0, 0.25, -0.1, 0.5, 0.02, 0.62)
  k.soft(seat, 0, 0.3, -0.24, 0.4, 0.09, 0.28)
  k.soft(seat, 0, 0.47, -0.4, 0.4, 0.33, 0.07, 0.03, -0.12)
  k.disc(black, 0, 0.53, 0.14, 0.013, 0.2, helm.tilt + 1.57, 0, 0, 8)
  if (q.shape === 'box') {
    k.slab(q.body, [[0.6, 0.25], [0.61, 0.45], [0.57, 0.475], [0.14, 0.5], [0.12, 0.25]], 0.56)
    k.soft(q.body, 0, 0.485, 0.36, 0.3, 0.045, 0.36, 0.02)
    for (const x of [-0.07, 0.07]) for (let i = 0; i < 3; i++) k.box(black, x, 0.51, 0.3 + i * 0.04, 0.09, 0.004, 0.014)
    k.slab(q.body, [[-0.36, 0.25], [-0.34, 0.5], [-0.6, 0.5], [-0.62, 0.25]], 0.6)
    for (const s of [-1, 1]) {
      k.slab(q.body, [[0.16, 0.24], [0.16, 0.49], [0.02, 0.44], [-0.22, 0.44], [-0.38, 0.49], [-0.38, 0.24]], 0.06, s * 0.275)
      k.box(q.police ? trim : black, s * 0.306, 0.34, -0.11, 0.006, q.police ? 0.09 : 0.016, 0.46)
      k.box(black, s * 0.306, 0.4, -0.25, 0.012, 0.018, 0.07)
      // Square arches over fat wheels, and a step nobody needs at this height.
      for (const z of [axle.front, axle.rear]) {
        k.soft(black, s * 0.315, 0.35, z, 0.16, 0.04, 0.32, 0.015)
        for (const e of [-1, 1]) k.box(black, s * 0.315, 0.3, z + e * 0.172, 0.16, 0.12, 0.03, -e * 0.5)
      }
      k.soft(steel, s * 0.335, 0.2, 0.01, 0.08, 0.028, 0.42, 0.012)
      k.disc(steel, s * 0.19, 0.385, 0.62, 0.062, 0.03, PI / 2)
      k.disc(lamp, s * 0.19, 0.385, 0.632, 0.05, 0.02, PI / 2)
      k.box(0xf08a24, s * 0.262, 0.385, 0.6, 0.03, 0.06, 0.03)
      k.box(0xb3161a, s * 0.23, 0.42, -0.625, 0.07, 0.05, 0.02)
      k.soft(black, s * 0.35, 0.555, 0.15, 0.09, 0.065, 0.035, 0.015)
      k.disc(black, s * 0.265, 0.6, -0.52, 0.016, 0.24, 0, 0, 0, 8)
      k.box(black, s * 0.265, 0.6, 0.135, 0.024, 0.21, 0.024, -0.2)
      k.disc(0xc8392d, s * 0.2, 0.185, 0.71, 0.022, 0.03, PI / 2, 0, 0, 8)
    }
    k.box(black, 0, 0.385, 0.612, 0.25, 0.1, 0.014)
    for (let i = 0; i < 3; i++) k.box(steel, 0, 0.355 + i * 0.03, 0.62, 0.24, 0.012, 0.014)
    k.soft(black, 0, 0.225, 0.665, 0.68, 0.085, 0.085, 0.02)
    k.soft(black, 0, 0.225, -0.65, 0.64, 0.08, 0.07, 0.02)
    k.box(black, 0, 0.7, 0.114, 0.55, 0.022, 0.024)
    k.box(0x9fc3d3, 0, 0.6, 0.137, 0.51, 0.17, 0.006, -0.2)
    k.disc(black, 0, 0.715, -0.52, 0.016, 0.546, 0, 0, PI / 2, 8)
    if (q.police) for (const s of [-1, 1]) k.soft(s < 0 ? 0xd2202c : 0x1f5fe0, s * 0.12, 0.755, -0.52, 0.2, 0.06, 0.08, 0.02)
    else for (let i = 0; i < 4; i++) {
      k.disc(black, -0.18 + i * 0.12, 0.755, -0.52, 0.042, 0.05, PI / 2, 0, 0, 12)
      k.disc(q.serious ? lamp : 0xffc94a, -0.18 + i * 0.12, 0.755, -0.492, 0.034, 0.012, PI / 2, 0, 0, 12)
    }
    // The spare wheel is as big as the others. It is glued on.
    k.disc(tyre, 0, 0.42, -0.68, 0.14, 0.09, PI / 2, 0, 0, 18)
    k.disc(q.body, 0, 0.42, -0.727, 0.085, 0.012, PI / 2)
  } else {
    k.slab(q.body, [[0.63, 0.19], [0.66, 0.25], [0.63, 0.32], [0.46, 0.4], [0.22, 0.445], [0.13, 0.44], [0.12, 0.2]], 0.6)
    k.slab(q.body, [[-0.38, 0.2], [-0.35, 0.47], [-0.44, 0.5], [-0.58, 0.45], [-0.65, 0.37], [-0.64, 0.2]], 0.6)
    for (const s of [-1, 1]) {
      k.slab(q.body, [[0.16, 0.2], [0.16, 0.43], [0, 0.375], [-0.22, 0.375], [-0.39, 0.45], [-0.39, 0.2]], 0.06, s * 0.275)
      for (const z of [axle.front, axle.rear]) {
        const g = new T.CylinderGeometry(0.192, 0.192, 0.14, 14, 1, false, 0, PI)
        k.add(g.rotateZ(PI / 2), q.body, s * 0.285, 0.172, z)
      }
      k.add(new T.SphereGeometry(0.075, 14, 10).scale(0.85, 0.75, 1), steel, s * 0.2, 0.345, 0.55)
      k.add(new T.SphereGeometry(0.062, 14, 10).scale(0.85, 0.75, 1), lamp, s * 0.2, 0.35, 0.573)
      k.box(0xb3161a, s * 0.2, 0.38, -0.65, 0.1, 0.035, 0.02)
      k.soft(q.body, s * 0.345, 0.5, 0.13, 0.08, 0.05, 0.05, 0.02)
      k.box(trim, s * 0.306, 0.27, -0.11, 0.006, 0.022, 0.44)
      k.disc(steel, s * 0.15, 0.17, -0.66, 0.024, 0.06, PI / 2, 0, 0, 10)
      if (q.wing) {
        k.box(black, s * 0.2, 0.545, -0.56, 0.02, 0.13, 0.05)
        k.box(trim, s * 0.05, 0.4345, 0.33, 0.045, 0.012, 0.26, 0.2)
      } else k.add(new T.SphereGeometry(0.1, 12, 8).scale(0.9, 0.55, 1.2), q.body, s * 0.14, 0.485, -0.47)
    }
    if (q.wing) k.soft(q.body, 0, 0.61, -0.57, 0.6, 0.025, 0.13, 0.01)
    k.soft(black, 0, 0.255, 0.645, 0.28, 0.06, 0.03, 0.012)
    k.soft(trim, 0, 0.185, 0.6, 0.56, 0.03, 0.14, 0.012)
    k.box(0x9fc3d3, 0, 0.51, 0.13, 0.46, 0.13, 0.006, -0.55)
    k.box(steel, 0, 0.567, 0.096, 0.47, 0.012, 0.014)
  }
  return k.done()
}
function helmParts() {
  const k = kit()
  k.add(new T.TorusGeometry(0.105, 0.016, 7, 20), black)
  k.box(black, 0, 0, 0, 0.2, 0.026, 0.014)
  k.box(black, 0, -0.05, 0, 0.026, 0.1, 0.014)
  k.disc(0xd23a2e, 0, 0, 0.012, 0.03, 0.016, PI / 2)
  return k.done()
}

function furniture(paintwork) {
  const k = kit(), group = new T.Group(), put = (q, y, dx, dz) => [q.x - guy.x + dx, y, q.z - guy.z + dz]
  // The table: a tin for the money, his thermos, a charger and the next battery.
  for (const s of [-1, 1]) for (const e of [-1, 1]) k.box(steel, ...put(table, 0.35, s * 0.36, e * 0.2), 0.025, 0.7, 0.025)
  k.soft(0x3b78a8, ...put(table, 0.715, 0, 0), 0.84, 0.035, 0.52, 0.012)
  k.soft(0x9c2f2a, ...put(table, 0.775, -0.22, 0.03), 0.24, 0.085, 0.17, 0.01)
  k.disc(0xd9b64a, ...put(table, 0.828, -0.22, 0.03), 0.03, 0.02, 0, 0, 0, 10)
  k.disc(0x2f6b4f, ...put(table, 0.86, 0.1, -0.08), 0.045, 0.25)
  k.disc(steel, ...put(table, 1.01, 0.1, -0.08), 0.036, 0.06)
  k.disc(0xf3efe4, ...put(table, 0.765, 0.23, 0.07), 0.03, 0.065, 0, 0, 0, 10)
  k.soft(0x30343a, ...put(table, 0.1, -0.12, 0), 0.26, 0.2, 0.18, 0.015)
  k.soft(0xe0731f, ...put(table, 0.09, 0.2, 0.02), 0.18, 0.18, 0.14, 0.015)
  for (const [i, c] of [0xc22b25, 0x17181a].entries()) k.disc(c, ...put(table, 0.21, 0.16 + i * 0.08, 0.02), 0.014, 0.03, 0, 0, 0, 8)
  // The umbrella everybody has. Red and white, seen from across the square.
  const pole = [0.62, -0.62]
  k.disc(steel, table.x - guy.x + pole[0], 1.2, table.z - guy.z + pole[1], 0.022, 2.4, 0, 0, 0, 10)
  k.disc(0x5b6066, table.x - guy.x + pole[0], 0.06, table.z - guy.z + pole[1], 0.24, 0.12, 0, 0, 0, 18)
  const cover = []
  for (let i = 0; i < 8; i++) {
    const g = new T.ConeGeometry(1.32, 0.46, 1, 1, true, (i * PI) / 4, PI / 4).toNonIndexed()
    const under = g.clone(), p = under.attributes.position, m = under.attributes.normal
    for (let j = 0; j < p.count; j += 3) {
      const a = new T.Vector3().fromBufferAttribute(p, j), b = new T.Vector3().fromBufferAttribute(p, j + 1)
      p.setXYZ(j, b.x, b.y, b.z)
      p.setXYZ(j + 1, a.x, a.y, a.z)
    }
    for (let j = 0; j < m.count; j++) m.setXYZ(j, -m.getX(j), -m.getY(j), -m.getZ(j))
    cover.push([g, i], [under, i])
  }
  for (const [g, i] of cover) k.add(g, i % 2 ? 0xf5efe2 : 0xd2322b, table.x - guy.x + pole[0], 2.38, table.z - guy.z + pole[1])
  // The board, folded like a small roof.
  const face = PI - facing
  const lean = 0.16
  const sign = paint(512, 640, (c, w, h) => {
    c.fillStyle = '#fbd23c'
    c.fillRect(0, 0, w, h)
    c.strokeStyle = '#c9201d'
    c.lineWidth = 16
    c.strokeRect(18, 18, w - 36, h - 36)
    c.textAlign = 'center'
    c.fillStyle = '#c9201d'
    c.font = '800 70px "Noto Sans Armenian", sans-serif'
    c.fillText('ՄԵՔԵՆԱՆԵՐ', w / 2, 132, w - 80)
    c.fillStyle = '#1b1d21'
    c.font = '700 40px "Inter Variable", "Noto Sans Armenian", sans-serif'
    c.fillText('TOY CARS', w / 2, 192)
    // A small car, drawn by hand.
    c.fillStyle = '#1d4fa8'
    c.fillRect(116, 292, 280, 76)
    c.fillRect(196, 236, 112, 60)
    c.fillStyle = '#fbd23c'
    c.fillRect(212, 250, 80, 40)
    for (const x of [176, 336]) {
      c.fillStyle = '#1b1d21'
      c.beginPath()
      c.arc(x, 372, 38, 0, PI * 2)
      c.fill()
      c.fillStyle = '#fbf6e4'
      c.beginPath()
      c.arc(x, 372, 15, 0, PI * 2)
      c.fill()
    }
    c.fillStyle = '#1b1d21'
    c.font = '700 48px "Noto Sans Armenian", sans-serif'
    c.fillText('1 պտույտ', w / 2, 486)
    c.fillStyle = '#c9201d'
    c.font = '800 96px "Inter Variable", "Noto Sans Armenian", sans-serif'
    c.fillText('֏ 500', w / 2, 584)
  })
  const flap = new T.PlaneGeometry(0.66, 0.84), printed = std(0xffffff, { map: sign, roughness: 0.75 })
  const stand = new T.Group()
  stand.position.set(board.x - guy.x, 0.44, board.z - guy.z)
  stand.rotation.y = face
  for (const s of [1, -1]) {
    const side = new T.Group()
    side.rotation.y = s > 0 ? 0 : PI
    const tilt = new T.Group()
    tilt.position.z = 0.075
    tilt.rotation.x = -lean
    mesh(new T.BoxGeometry(0.71, 0.89, 0.018), paintwork.wood, 0, 0, 0, true, tilt)
    mesh(flap, printed, 0, 0, 0.0105, false, tilt)
    side.add(tilt)
    stand.add(side)
  }
  mesh(k.done(), paintwork.plastic, 0, 0, 0, true, group)
  group.add(stand)
  group.position.set(guy.x, 0, guy.z)
  return group
}

// Bend an arm or a leg so that it ends at goal. Everything in the frame of root.
const from = new T.Vector3(), way = new T.Vector3(), pole = new T.Vector3(), knee = new T.Vector3(), rest = new T.Vector3()
const basisA = new T.Matrix4(), basisB = new T.Matrix4(), frameQ = new T.Quaternion(), jointQ = new T.Quaternion(), inverse = new T.Matrix4(), full = new T.Matrix4()
const X = new T.Vector3(), Z = new T.Vector3(), scaleV = new T.Vector3()
function basis(m, along, front) {
  Z.copy(front).addScaledVector(along, -front.dot(along)).normalize()
  X.crossVectors(along, Z)
  return m.makeBasis(X, along, Z)
}
function frameOf(root, bone) {
  root.updateMatrixWorld(true)
  full.copy(root.matrixWorld).invert().multiply(bone.matrixWorld).decompose(from, frameQ, scaleV)
}
function aim(root, bone, child, direction, front) {
  frameOf(root, bone.parent)
  basis(basisA, rest.copy(child.position).normalize(), knee.set(0, 0, 1))
  basis(basisB, direction, front)
  jointQ.setFromRotationMatrix(basisB.multiply(inverse.copy(basisA).transpose()))
  bone.quaternion.copy(frameQ.invert().multiply(jointQ))
}
const middle = new T.Vector3(), first = new T.Vector3(), second = new T.Vector3(), front = new T.Vector3()
function reach(root, a, b, c, goal, bend, backwards) {
  frameOf(root, a)
  first.copy(from)
  const l1 = b.position.length(), l2 = c.position.length()
  way.subVectors(goal, first)
  const d = clamp(way.length(), 0.05, l1 + l2 - 0.002)
  way.normalize()
  const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d)
  pole.copy(bend).addScaledVector(way, -bend.dot(way)).normalize()
  middle.copy(first).addScaledVector(way, along).addScaledVector(pole, Math.sqrt(Math.max(0, l1 * l1 - along * along)))
  second.copy(first).addScaledVector(way, d)
  front.copy(pole).multiplyScalar(backwards ? -1 : 1)
  const upper = middle.clone().sub(first).normalize(), lower = second.clone().sub(middle).normalize()
  aim(root, a, b, upper, front)
  aim(root, b, c, lower, front)
}

export function toyCars({ player, crowd, cars, blocked, money, cash, reply }) {
  let made = null, mine = null, given = 0, near = Infinity, chatter = 0, said = 0, warned = -20, clock = 0, jolt = 0, sag = 0
  let lineAt = { start: 0, back: 0, chat: 0, away: 0, passers: 0, bumped: 0 }
  let mood = '', moodFor = 0, lifted = 0, flat = false, seatZ = 0
  const next = (list, name) => list[lineAt[name]++ % list.length]
  const talk = (text, t = 4.5) => {
    say('Valod', text, t)
    moodFor = t
  }
  const states = fleet.map(({ slot }) => ({ ...toy(slot), home: true }))
  function make() {
    const paintwork = {
      plastic: std(0xffffff, { vertexColors: true, roughness: 0.42, metalness: 0.03 }),
      wood: std(0x8a6a45, { roughness: 0.85 }),
    }
    const helmShape = helmParts()
    made = { props: furniture(paintwork), views: [], man: null }
    scene.add(made.props)
    for (const [i, q] of fleet.entries()) {
      const group = new T.Group(), lean = new T.Group(), shape = body(q), round = wheel(kit(), q)
      group.add(lean)
      const wheels = [[1, axle.front], [-1, axle.front], [1, axle.rear], [-1, axle.rear]]
      // Parked it is one drawing. The parts only come out when it moves.
      const still = [shape.clone(), helmShape.clone().rotateX(helm.tilt).translate(0, helm.y, helm.z),
        ...wheels.map(([s, z]) => round.clone().translate(s * axle.x, axle.r, z))]
      const whole = mesh(mergeGeometries(still), paintwork.plastic, 0, 0, 0, true, group)
      mesh(shape, paintwork.plastic, 0, 0, 0, true, lean)
      const helmMesh = mesh(helmShape, paintwork.plastic, 0, helm.y, helm.z, true, lean)
      helmMesh.rotation.order = 'XZY'
      helmMesh.rotation.x = helm.tilt
      const rolling = wheels.map(([s, z]) => {
        const o = mesh(round, paintwork.plastic, s * axle.x, axle.r, z, true, group)
        o.rotation.order = 'YXZ'
        return o
      })
      blob(group, 1.05, 1.6)
      scene.add(group)
      made.views.push({ group, lean, whole, helm: helmMesh, rolling, spin: 0 })
      place(i, 0)
    }
    const man = resident(4, blob, 4, { tile: 13, serial: 7, shirt: 0x8d9a7c }, true)
    man.pos.set(guy.x, ground(guy.x, guy.z), guy.z)
    man.group.rotation.y = PI - guy.yaw
    made.man = man
  }
  function place(i, dt) {
    const s = states[i], v = made.views[i], moving = s === mine || !s.home
    v.group.position.set(s.x, ground(s.x, s.z), s.z)
    v.group.rotation.y = PI - s.yaw
    v.whole.visible = !moving
    v.lean.visible = moving
    for (const o of v.rolling) o.visible = moving
    if (!moving) return
    v.spin += (s.speed / axle.r) * dt
    for (const [k, o] of v.rolling.entries()) o.rotation.set(v.spin, k < 2 ? -s.steer : 0, 0)
    v.helm.rotation.z = s.steer * 2.2
    const heavy = s === mine ? sag : 0
    v.lean.position.y = -0.03 * heavy
    v.lean.rotation.set(-0.035 * heavy + 0.05 * jolt * Math.sin(clock * 38), 0, s.steer * s.speed * 0.028)
  }
  // Walls, statues and other cars, but not the one that asks.
  function solid(self) {
    return (x, z, r) => {
      if (!onSquare(x, z) || blocked(x, z, r, ground(x, z))) return true
      for (const s of states) if (s !== self && hits(s, x, z, r * 0.8)) return true
      for (const v of cars) if (Math.abs(v.pos.x - x) < 4 && Math.abs(v.pos.z - z) < 4) {
        const a = v.group.rotation.y, dx = x - v.pos.x, dz = z - v.pos.z
        if (Math.abs(dx * Math.cos(a) - dz * Math.sin(a)) < 0.95 + r && Math.abs(dx * Math.sin(a) + dz * Math.cos(a)) < 2.35 + r) return true
      }
      return false
    }
  }
  // For people on foot. The guy, his table and the board, then the cars.
  function hit(x, z, r) {
    if (Math.abs(x - guy.x) > 90 || Math.abs(z - guy.z) > 90) return false
    if (Math.hypot(x - guy.x, z - guy.z) < 0.26 + r || Math.hypot(x - board.x, z - board.z) < 0.36 + r) return true
    if (Math.abs(x - table.x) < 0.44 + r && Math.abs(z - table.z) < 0.3 + r) return true
    return states.some((s) => s !== mine && hits(s, x, z, r))
  }
  // Rolling cars run into walkers, and those have something to say.
  function person(x, z) {
    return crowd.find((a) => !a.inactive && !a.hit && a.body.group.visible && Math.hypot(a.body.pos.x - x, a.body.pos.z - z) < 0.62)
  }
  function closest(p) {
    let best = null, least = 1.55
    for (const s of states) {
      const d = dist(s, p)
      if (d < least && s.home) [best, least] = [s, d]
    }
    return best
  }
  const nameOf = (s) => fleet[states.indexOf(s)].name
  const beside = (p) => dist(guy, p) < 2.1
  function start(s) {
    if (cash() < price) return talk(lines.poor)
    money(-price)
    chime()
    if (!made) make()
    mine = s
    Object.assign(s, { battery: 1, speed: 0, steer: 0, home: false, way: null })
    given = clock
    chatter = clock + 5
    sag = jolt = 0
    flat = false
    seatZ = player.bones[0].parent.position.z
    talk(next(lines.start, 'start'), 5)
    const html = (handheld.matches ? '' : key('WASD', 'Drive')) + key('Shift', 'Turbo') + key('Space', 'Horn') + key('E', 'Get off')
    el('hints').innerHTML = html
    document.getElementById('hud').classList.add('toyRide')
    for (const [code, text] of [['ShiftLeft', 'Turbo'], ['Space', 'Horn']]) {
      const b = document.querySelector(`#touch button[data-code=${code}]`)
      if (b) b.textContent = text
    }
  }
  // Off to the side with more room. quiet: the player is already somewhere else.
  function stop(quietly = false) {
    if (!mine) return
    const s = mine
    const p = player.pos
    if (!quietly) {
      const free = solid(null)
      let spot = null
      for (const [side, along] of [[-0.95, -0.1], [0.95, -0.1], [0, -1.3], [0, 1.3], [-1.3, -0.9], [1.3, -0.9]]) {
        const x = s.x + Math.cos(s.yaw) * side + Math.sin(s.yaw) * along, z = s.z + Math.sin(s.yaw) * side - Math.cos(s.yaw) * along
        if (free(x, z, 0.32)) continue
        spot = { x, z }
        break
      }
      if (!spot) return toast('Move away from the wall first')
      p.set(spot.x, ground(spot.x, spot.z), spot.z)
      talk(flat ? lines.flat : next(lines.back, 'back'))
    }
    mine = null
    Object.assign(s, { speed: 0, steer: 0, way: null, wait: quietly ? 0 : 2.5 })
    player.bones[0].parent.position.z = seatZ
    toyMotor(0, false)
    el('speed').innerHTML = ''
    document.getElementById('hud').classList.remove('toyRide')
    hints(false, false, false)
  }
  function ride(dt, u, v, turbo) {
    const s = mine, before = { x: s.x, z: s.z, yaw: s.yaw }
    sag += (1 - sag) * Math.min(1, dt * 6)
    // On a phone the stick has no turbo, so all the way up is all the way.
    const force = roll(s, { go: v, turn: u, turbo }, dt, solid(s))
    if (force > 0.9) {
      impact()
      ballSound(force)
      jolt = Math.min(1, force / 3)
      if (!onSquare(s.x + Math.sin(s.yaw) * 1.4, s.z - Math.cos(s.yaw) * 1.4) && clock - warned > 6) {
        warned = clock
        whistle()
        talk(next(lines.away, 'away'))
      }
    }
    const way = Math.sign(s.speed), nose = { x: s.x + Math.sin(s.yaw) * 0.6 * way, z: s.z - Math.cos(s.yaw) * 0.6 * way }
    const who = way && person(nose.x, nose.z)
    if (who) {
      const ahead = (who.body.pos.x - s.x) * Math.sin(s.yaw) - (who.body.pos.z - s.z) * Math.cos(s.yaw)
      if (ahead * way > 0) {
        Object.assign(s, before)
        if (Math.abs(s.speed) > 0.7 && clock - said > 1.6) {
          said = clock
          ballSound(1.2)
          reply(who, next(bumped, 'bumped'))
        }
        s.speed = 0
      }
    }
    if (s.battery <= 0 && !flat) {
      flat = true
      whistle()
      talk(lines.flat, 5)
    }
    if (clock > chatter) {
      const seen = crowd.filter((a) => !a.inactive && !a.hit && a.body.group.visible && dist(a.body.pos, s) < 8)
      if (seen.length) {
        const a = seen.reduce((m, q) => (dist(q.body.pos, s) < dist(m.body.pos, s) ? q : m))
        reply(a, next(passers, 'passers'))
        a.hello = 2.2
      }
      chatter = clock + (seen.length ? 6.5 : 1)
    }
    toyMotor(s.speed, true)
    el('speed').innerHTML = Math.round(Math.abs(s.speed) * 3.6) + ' <b>KM/H</b><div class="boost"><div style="width:' + Math.round(s.battery * 100) + '%"></div></div>'
  }
  function tick(dt, p) {
    clock += dt
    near = dist(guy, p)
    jolt = Math.max(0, jolt - dt * 2.5)
    if (!made && near < 90) make()
    if (!made) return
    const show = near < 130
    made.props.visible = made.man.group.visible = show
    let driving = false
    for (const [i, s] of states.entries()) {
      made.views[i].group.visible = show
      if (s !== mine && !s.home) {
        if (s.wait > 0) s.wait -= dt
        else if (!show) Object.assign(s, toy(fleet[i].slot), { home: true, way: null })
        else {
          driving = true
          // Not over anybody's feet.
          const x = s.x + Math.sin(s.yaw) * 0.9, z = s.z - Math.cos(s.yaw) * 0.9
          if (Math.hypot(p.x - x, p.z - z) > 0.8 && !person(x, z)) s.home = driveHome(s, fleet[i].slot, dt, solid(s))
          else s.speed = 0
        }
      }
      if (show) place(i, dt)
    }
    if (!show) return
    const { man } = made
    moodFor -= dt
    man.group.userData.talking = moodFor > 0
    man.move(dt, 0, 0, false, 0, near < 30)
    // He keeps an eye on the player, more or less, and holds the remote up when he uses it.
    const watch = near < 26 ? PI / 2 - Math.atan2(p.z - guy.z, p.x - guy.x) : PI - guy.yaw
    man.group.rotation.y += delta(man.group.rotation.y, watch) * (1 - Math.exp(-dt * 2.2))
    lifted += ((driving ? 1 : 0) - lifted) * Math.min(1, dt * 5)
    if (lifted > 0.01) {
      man.bones.UpperArm_R.rotation.x -= 0.45 * lifted
      man.bones.LowerArm_R.rotation.x -= 1.15 * lifted
    }
    if (near < 9) man.portrait?.(near < 4)
  }
  // The player sits where a child should. Both knees stay outside.
  function stand() {
    const p = player.pos
    p.set(mine.x, ground(mine.x, mine.z), mine.z)
    player.group.rotation.y = PI - mine.yaw
  }
  const goal = new T.Vector3(), bend = new T.Vector3(), foot = new T.Quaternion()
  function pose() {
    const { bones } = player, root = bones[0].parent, s = mine, size = 1 / root.scale.y
    const sway = s.steer * s.speed * 0.05, bob = 0.012 * jolt * Math.sin(clock * 38) - 0.03 * sag
    root.rotation.set(0, 0, 0)
    root.position.set(root.position.x, 0.475 + bob, -0.25)
    bones[0].position.x = 0
    bones[0].rotation.set(-0.12, 0, 0)
    bones[1].rotation.set(0.22, 0, sway)
    bones[2].rotation.set(0.12, 0, sway * 0.6)
    bones[3].rotation.set(-0.16, -s.steer * 0.7, -sway)
    const local = (x, y, z) => goal.set(x * size, (y - root.position.y + bob) * size, (z - root.position.z) * size)
    for (const [j, k] of [[0, 1], [1, -1]]) {
      const l = 10 + j * 3, a = 4 + j * 3
      reach(root, bones[l], bones[l + 1], bones[l + 2], local(k * 0.45, 0.235, 0.17), bend.set(k * 0.75, 1, 0.25), false)
      // Shoes level, toes out.
      frameOf(root, bones[l + 1])
      bones[l + 2].quaternion.copy(frameQ.invert().multiply(foot.setFromEuler(new T.Euler(-0.12, k * 0.35, 0))))
      const turn = s.steer * 2.2, y = Math.sin(turn) * k * 0.105, x = Math.cos(turn) * k * 0.105
      reach(root, bones[a], bones[a + 1], bones[a + 2], local(x + k * 0.012, helm.y + 0.04 + y * 0.6, helm.z - 0.075 + y * 0.6), bend.set(k, -0.35, -0.35), true)
      bones[a + 2].rotation.set(0, 0, 0)
    }
    for (const name of ['Left hand', 'Right hand']) {
      const shape = root.getObjectByName(name)?.morphTargetInfluences
      if (shape) [shape[0], shape[1]] = [0, 1]
    }
    player.fitSleeves()
    // When the shadows skip a picture, three.js takes the skeleton for up to date
    // and draws him where he was a moment ago, behind his own car. So send it now.
    player.group.updateMatrixWorld(true)
    player.group.traverse((o) => o.isSkinnedMesh && o.skeleton.update())
  }
  // Low and close, so that he looks as big as he is.
  const eye = new T.Vector3()
  let boom = 1
  function view(camera, dt, yaw, pitch, zoom, wall) {
    const p = player.pos, far = 3.5 * zoom, tilt = clamp(pitch - 0.13, -1, 0.12)
    const flatway = far * Math.cos(tilt), dx = -Math.sin(yaw) * flatway, dz = Math.cos(yaw) * flatway
    let f = 1
    for (let j = 0.2; j <= 1.001; j += 0.1) if (wall(p.x + dx * j, p.z + dz * j, 0.15, p.y + 1)) {
      f = Math.max(0.25, j - 0.12)
      break
    }
    boom = Math.min(f, boom + (f - boom) * Math.min(1, dt * 5))
    eye.set(p.x + dx * boom, p.y + 0.86 - Math.sin(tilt) * far * boom, p.z + dz * boom)
    eye.y = Math.max(p.y + 0.28, eye.y)
    camera.position.copy(eye)
    camera.rotation.set(tilt + 0.03, -yaw, 0, 'YXZ')
    camera.fov = 54 + Math.abs(mine.speed) * 1.3
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  return {
    get active() { return !!mine },
    get state() { return { mine: mine && nameOf(mine), states, near } },
    ready: (p) => !!made && !mine && near < 14 && (!!closest(p) || beside(p)),
    prompt(p) {
      const s = closest(p)
      return s ? 'Ride the ' + nameOf(s) + ' · ֏' + price : 'Talk to Valod'
    },
    use(p) {
      if (mine) return stop()
      const s = closest(p)
      return s ? start(s) : talk(next(lines.chat, 'chat'))
    },
    horn: () => mine && toyHorn(fleet[states.indexOf(mine)].horn),
    // The camera comes round behind him, unless the player is looking about.
    follow: (yaw, dt) => yaw + delta(yaw, mine.yaw) * (1 - Math.exp(-dt * 3.2)),
    close: () => stop(true),
    hit, ride, tick, stand, pose, view,
  }
}
