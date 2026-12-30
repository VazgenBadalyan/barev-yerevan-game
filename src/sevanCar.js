// The green off-road car of the crew, as it stands on the ice of Lake Sevan with its boot
// open: lamps in the corners, black arches, the spare wheel behind, a long box in the same
// green on the roof. No badge and no number, because none can be read in the pictures.
//
//   crewCar({ phone }) → { group, wheels, boot(open), park(), solid, inside, dispose }
// Forward is +z, the left side +x, the origin lies on the ground in the middle. It needs
// nothing of the lake, so the same car can wait in the city and drive there.
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { buildBody, kinds } from './carShapes.js'
import { pile, place, shadowMesh, shadowOnly, surface } from './sevanShapes.js'

const { PI, abs, min, max } = Math
export const green = 0x78845a
const radius = 0.385, axles = [1.36, -1.34], track = 0.75

const form = {
  long: 4.56, wide: 1.82, high: 1.79, wheel: radius, axles, sill: 0.45, belt: 1.13, rim: 1, lips: true, gap: 0.065, tyre: 0.24,
  top: [[-2.28, 1.08], [-2.2, 1.14], [-1.5, 1.16], [-0.8, 1.14], [0, 1.13], [1, 1.12], [1.5, 1.1], [1.95, 1.05], [2.18, 0.98], [2.28, 0.9]],
  nose: [[0.42, 0.12], [0.58, 0], [0.76, 0], [0.88, 0.03], [1.02, 0.09], [1.12, 0.17]],
  tail: [[0.42, 0.1], [0.58, 0], [0.76, 0.02], [1.02, 0.03], [1.16, 0.05]],
  front: [0.42, 2.7], rear: [0.28, 2.9],
  cabin: { screen: [[1.02, 1.12], [0.42, 1.7]], back: [[-2.2, 1.15], [-2.03, 1.69]], roof: [[-0.9, 1.775], [-0.2, 1.785]], lean: 0.8, posts: [[0, 0.05, 'paint'], [0.05, 0.25, 'glass'], [0.25, 0.3, 'paint'], [0.3, 0.565, 'glass'], [0.565, 0.605, 'black'], [0.605, 0.925, 'glass'], [0.925, 1, 'paint']] },
  bumper: [0.46, 0.68, 0x26282a, 0.5],
  lamp: [0.46, 0.2, 0.8, 0.95, 0.8, 0.95], amber: [0.5, 0.14, 0.7, 0.76], rearLamp: [0.81, 0.09, 0.82, 1.0, 0.82, 1.0], grille: [0.4, 0.78, 0.95, 4, 0x24262a, 0.4], clear: true, plate: [0.56, 0.6],
  doors: [[0.92, 0.92], [-0.1, -0.1], [-0.98, -1.08, 0.84]], handles: [[0.06, 1.0], [-0.92, 1.01]], trim: [0.68, 0.05, 0x2c2e30], fog: [0.56, 0.57, 0.18], mirror: [0.16, 0.1, [0.19, 0.16]],
}

// A wheel with a coarse tyre and a grey rim of six spokes. The open side looks to +x.
function wheel(phone) {
  const b = pile(), N = phone ? 18 : 44, w = 0.125
  const profile = [[0.24, -w * 0.9], [0.3, -w], [0.355, -w * 0.96], [radius, -w * 0.78], [radius, 0], [radius, w * 0.78], [0.355, w * 0.96], [0.3, w], [0.24, w * 0.9]]
  const tyre = new T.LatheGeometry(profile.map(([r, y]) => new T.Vector2(r, y)), N), p = tyre.attributes.position
  for (let k = 0; k < p.count; k++) {
    // Blocks of the tread, moved half a step on the two sides.
    const ring = Math.floor(k / profile.length), row = k % profile.length
    if (row > 2 && row < 6 && (ring + (row > 4 ? 1 : 0)) % 2) p.setXYZ(k, p.getX(k) * 0.966, p.getY(k), p.getZ(k) * 0.966)
  }
  tyre.computeVertexNormals()
  const flat = new T.Matrix4().makeRotationZ(-PI / 2)
  b.add(tyre, 0x1b1c1d, 0.92, 0, flat)
  const rim = [[0.06, 0.035], [0.075, 0.05], [0.2, 0.055], [0.225, 0.09], [0.247, 0.105], [0.247, -0.1]]
  b.add(new T.LatheGeometry([[0, 0.045], ...rim.slice(0, 2)].map(([r, y]) => new T.Vector2(r, y)), N / 2), 0x55595c, 0.45, 0.5, flat)
  b.add(new T.LatheGeometry(rim.slice(2).map(([r, y]) => new T.Vector2(r, y)).reverse(), N), 0x8d9295, 0.42, 0.55, flat)
  b.add(new T.CircleGeometry(0.24, N / 2), 0x101112, 0.9, 0, new T.Matrix4().makeRotationY(PI / 2).setPosition(-0.02, 0, 0))
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * 2 * PI, m = new T.Matrix4().makeRotationX(a)
    b.add(phone ? new T.BoxGeometry(0.035, 0.15, 0.07) : new RoundedBoxGeometry(0.035, 0.15, 0.07, 1, 0.012), 0x8d9295, 0.42, 0.55, m.clone().multiply(place(0.04, 0.145, 0)))
  }
  return b.done()
}

// The body with everything that does not move, and its glass.
function shell(phone) {
  const body = pile(), panes = { p: [], n: [], i: [] }
  // Winter roads leave a grey film, thickest near the ground.
  const film = (y) => 1 - 0.34 * max(0, min(1, (0.95 - y) / 0.5))

  // The body comes from carShapes.js. What closes the boot is taken out of it.
  const g = buildBody(form, phone ? 1 : 0, { wheels: false }), { position: P, normal: N, tint } = g.attributes, idx = g.index.array
  const parts = new Map()
  for (let k = 0; k < idx.length; k += 3) {
    const t = [idx[k], idx[k + 1], idx[k + 2]], m = [0, 1, 2].map((q) => t.reduce((s, i) => s + P.array[i * 3 + q], 0) / 3), kind = tint.array[t[0] * 4 + 3]
    if (m[2] < -1.86 && abs(m[0]) < 0.72 && m[1] > 0.69 && m[1] < 1.67) continue
    if (kind === kinds.plate) continue
    if (!parts.has(kind)) parts.set(kind, [])
    parts.get(kind).push(...t)
  }
  const looks = { [kinds.paint]: [0.3, 0], [kinds.metal]: [0.3, 0.7], [kinds.head]: [0.12, 0.2], [kinds.tail]: [0.25, 0], [kinds.blink]: [0.25, 0], [kinds.reverse]: [0.25, 0] }
  const own = new T.Color(green), c = new T.Color()
  for (const [kind, list] of parts) {
    if (kind === kinds.glass || kind === kinds.pane) {
      for (const i of list) {
        panes.i.push(panes.p.length / 3)
        panes.p.push(P.getX(i), P.getY(i), P.getZ(i))
        panes.n.push(N.getX(i), N.getY(i), N.getZ(i))
      }
      continue
    }
    const geo = new T.BufferGeometry(), at = new Map(), p = [], n = [], i = [], tone = []
    for (const v of list) {
      if (!at.has(v)) {
        at.set(v, at.size)
        p.push(P.getX(v), P.getY(v), P.getZ(v))
        n.push(N.getX(v), N.getY(v), N.getZ(v))
        c.setRGB(tint.array[v * 4] / 255, tint.array[v * 4 + 1] / 255, tint.array[v * 4 + 2] / 255, T.SRGBColorSpace)
        if (kind === kinds.paint) c.multiply(own)
        const k = film(P.getY(v))
        tone.push(c.r * k + 0.05 * (1 - k), c.g * k + 0.05 * (1 - k), c.b * k + 0.05 * (1 - k))
      }
      i.push(at.get(v))
    }
    geo.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    geo.setAttribute('normal', new T.Float32BufferAttribute(n, 3))
    geo.setIndex(i)
    body.toned(geo, tone, ...(looks[kind] ?? [0.75, 0]))
  }
  g.dispose()

  // ---- the open boot: a dark frame, floor, sides, and what the crew brought.
  const dark = 0x17181a, cloth = 0x2b2c2e, z = -2.2
  body.box(1.5, 0.05, 0.12, 0, 0.7, z + 0.02, dark, { rough: 0.7 })
  body.box(1.4, 0.04, 1.35, 0, 0.7, -1.52, 0x232426, { r: 0 })
  for (const s of [-1, 1]) {
    body.box(0.05, 0.98, 0.1, s * 0.705, 1.2, z + 0.09, dark, { rough: 0.7, rz: s * 0.07 })
    body.box(0.03, 0.42, 1.3, s * 0.72, 0.92, -1.52, cloth, { r: 0 })
    body.box(0.18, 0.3, 0.72, s * 0.63, 0.86, axles[1] - 0.03, cloth, { r: 0.05 })
  }
  body.box(1.3, 0.05, 0.1, 0, 1.68, z + 0.17, dark, { rough: 0.7 })
  body.box(1.24, 0.02, 2.6, 0, 1.72, -0.9, 0x8b8a84, { r: 0 })
  // Seats: a bench behind, two in front, all grey.
  const seat = 0x3a3b3d
  body.box(1.3, 0.62, 0.16, 0, 1.0, -0.86, seat, { r: 0.05, rx: -0.12 })
  body.box(1.3, 0.16, 0.5, 0, 0.72, -0.56, seat, { r: 0.05 })
  for (const s of [-1, 1]) {
    body.box(0.28, 0.17, 0.09, s * 0.4, 1.42, -0.92, seat, { r: 0.04 })
    body.box(0.5, 0.64, 0.14, s * 0.38, 1.02, 0.02, seat, { r: 0.05, rx: -0.2 })
    body.box(0.26, 0.18, 0.09, s * 0.38, 1.45, -0.08, seat, { r: 0.04, rx: -0.2 })
    body.box(0.5, 0.15, 0.5, s * 0.38, 0.74, 0.3, seat, { r: 0.05 })
  }
  body.box(1.44, 0.26, 0.34, 0, 1.0, 0.84, 0x222325, { r: 0.07 })
  body.add(new T.TorusGeometry(0.185, 0.014, 6, 24), 0x151617, 0.6, 0, place(0.38, 1.08, 0.6, -0.42))
  body.rod([0.38, 1.08, 0.6], [0.38, 1.0, 0.76], 0.025, 0x151617)
  // A crate, a rolled sheet, a sleeping bag, ropes.
  body.box(0.5, 0.26, 0.38, -0.36, 0.86, -1.86, 0x1f3f63, { r: 0.02, shade: (x, y) => (abs(y - 0.94) < 0.02 ? 0.6 : 1) })
  body.box(0.42, 0.3, 0.42, 0.16, 0.88, -1.62, 0x3b4431, { r: 0.09, rough: 0.95 })
  body.box(0.36, 0.2, 0.3, 0.38, 0.82, -1.98, 0x15161a, { r: 0.07, rough: 0.9 })
  body.rod([-0.6, 1.09, -1.5], [0.5, 1.13, -1.42], 0.1, 0x2459a8, { rough: 0.85, sides: 12 })
  body.add(new T.TorusGeometry(0.1, 0.022, 6, 16), 0xb3301f, 0.9, 0, place(-0.36, 1.02, -1.9, PI / 2))

  // ---- the long box on the roof, on two bars.
  for (const k of [-1.25, 0.05]) body.rod([-0.66, 1.84, k], [0.66, 1.84, k], 0.016, 0x1b1c1e)
  const lid = new RoundedBoxGeometry(0.98, 0.3, 2.15, phone ? 2 : 4, 0.09), q = lid.attributes.position
  for (let k = 0; k < q.count; k++) {
    // Flat towards the front, as such boxes are.
    const t = max(0, (q.getZ(k) - 0.35) / 0.75)
    q.setXYZ(k, q.getX(k) * (1 - 0.14 * t * t), q.getY(k) - (q.getY(k) > 0 ? 0.13 * t * t : 0), q.getZ(k))
  }
  lid.computeVertexNormals()
  body.add(lid, green, 0.4, 0, place(0, 2.01, -0.6))
  body.box(1.0, 0.014, 2.12, 0, 1.975, -0.6, 0x23261b, { r: 0.006 })
  // Mud flaps and the hook behind.
  for (const s of [-1, 1]) body.box(0.22, 0.24, 0.015, s * track, 0.42, axles[1] - 0.45, 0x141516, { r: 0 })
  body.rod([0, 0.42, -2.28], [0, 0.42, -2.42], 0.02, 0x2a2b2d, { metal: 0.4 })
  body.add(new T.SphereGeometry(0.028, 10, 8), 0x7d8184, 0.4, 0.6, place(0, 0.47, -2.42))
  // The arm that carries the spare wheel.
  body.box(0.5, 0.06, 0.05, -0.42, 0.72, -2.36, 0x1a1b1d)
  body.box(0.07, 0.5, 0.05, -0.36, 0.9, -2.37, 0x1a1b1d)

  const pane = new T.BufferGeometry()
  pane.setAttribute('position', new T.Float32BufferAttribute(panes.p, 3))
  pane.setAttribute('normal', new T.Float32BufferAttribute(panes.n, 3))
  pane.setIndex(panes.i)
  return { body: body.done(), pane }
}

export function crewCar({ phone = false } = {}) {
  const group = new T.Group(), skin = surface(), glass = new T.MeshStandardMaterial({ color: 0x10161a, roughness: 0.06, metalness: 0, transparent: true, opacity: 0.62, side: T.DoubleSide })
  group.name = 'crew car'
  // From some steps away, and in the mirror then, a plainer one does.
  const close = shell(false), plain = shell(true)
  const solidBody = new T.Mesh(close.body, skin)
  const windows = new T.Mesh(close.pane, glass)
  windows.renderOrder = 2
  group.add(solidBody, windows)

  // ---- wheels
  const finer = phone ? null : wheel(false), coarser = wheel(true), round = finer ?? coarser, wheels = []
  for (const k of axles)
    for (const s of [1, -1]) {
      // turn steers, its child rolls: wheels[n].rotation.x runs forward with minus distance / r.
      const turn = new T.Group(), roll = new T.Group(), m = new T.Mesh(round, skin)
      turn.position.set(s * track, radius, k)
      if (s < 0) m.rotation.y = PI
      roll.add(m)
      turn.add(roll)
      group.add(turn)
      roll.userData.steer = k > 0 ? turn : null
      wheels.push(roll)
    }
  const spare = new T.Mesh(round, skin)
  spare.position.set(-0.36, 1.06, -2.47)
  spare.rotation.y = PI / 2
  spare.scale.setScalar(0.98)
  group.add(spare)

  // ---- the back door. It hangs on the edge of the roof and lifts up.
  const door = new T.Group(), leaf = pile()
  door.position.set(0, 1.7, -2.03)
  const line = [[0, 0], [0.02, -0.06], [0.155, -0.5], [0.2, -0.56], [0.225, -0.78], [0.215, -1.0]]
  const across = [-1, -0.94, -0.6, 0, 0.6, 0.94, 1]
  const sheet = (rows, deep, inner) => {
    const p = [], i = []
    for (const [z, y] of rows) for (const x of across) p.push(x * (0.64 + 0.075 * min(1, -y / 0.55)), y, -z + 0.035 * x * x + (inner ? deep : 0))
    const w = across.length
    for (let r = 0; r + 1 < rows.length; r++) for (let k = 0; k + 1 < w; k++) {
      const a = r * w + k
      inner ? i.push(a, a + 1, a + w, a + 1, a + w + 1, a + w) : i.push(a, a + w, a + 1, a + 1, a + w, a + w + 1)
    }
    const s = new T.BufferGeometry()
    s.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    s.setIndex(i)
    s.computeVertexNormals()
    return s
  }
  leaf.add(sheet(line.slice(0, 2), 0.05), green, 0.3)
  leaf.add(sheet(line.slice(2), 0.05), green, 0.3)
  leaf.add(sheet(line.slice(3), 0.05, true), 0x1d1e20, 0.8)
  for (const s of [-1, 1]) {
    leaf.rod([s * 0.63, -0.02, 0.01], [s * 0.7, -0.52, -0.13], 0.03, green, { rough: 0.35 })
    leaf.rod([s * 0.625, -0.02, 0.05], [s * 0.695, -0.52, -0.09], 0.022, 0x1b1c1e)
  }
  leaf.box(1.36, 0.05, 0.05, 0, -0.53, -0.155, green, { rough: 0.35 })
  leaf.box(1.36, 0.04, 0.06, 0, -1.0, -0.18, 0x1d1e20)
  leaf.box(0.5, 0.05, 0.02, 0, -0.66, -0.245, 0x1a1b1d)
  leaf.box(0.1, 0.02, 0.012, 0, -0.1, -0.02, 0xa02020, { rough: 0.3 })
  const leafMesh = new T.Mesh(leaf.done(), skin), rearPane = new T.Mesh(sheet([line[1], line[2]], 0), glass)
  rearPane.renderOrder = 2
  door.add(leafMesh, rearPane)
  group.add(door)
  // Two gas struts that hold it.
  const struts = pile()
  for (const s of [-1, 1]) struts.rod([s * 0.66, 1.62, -2.1], [s * 0.64, 1.86, -2.52], 0.011, 0x2a2b2d)
  const held = new T.Mesh(struts.done(), skin)
  group.add(held)

  for (const o of [solidBody, leafMesh, spare, ...wheels.map((r) => r.children[0])]) o.receiveShadow = true
  // The shadow comes from a few plain boxes that nobody sees.
  const hull = pile(), plainly = { r: 0 }, lid_ = pile()
  hull.box(1.78, 0.62, 4.5, 0, 0.8, 0, 0, plainly).box(1.5, 0.62, 2.7, 0, 1.44, -0.82, 0, plainly).box(0.96, 0.28, 2.1, 0, 2.0, -0.6, 0, plainly)
  for (const k of axles) for (const s of [1, -1]) hull.rod([s * 0.62, radius, k], [s * 0.87, radius, k], radius, 0, { sides: 14 })
  hull.rod([-0.36, 1.06, -2.37], [-0.36, 1.06, -2.6], radius, 0, { sides: 14 })
  lid_.box(1.36, 1.0, 0.08, 0, -0.5, -0.12, 0, plainly)
  const unseen = shadowOnly()
  for (const [q_, to] of [[hull, group], [lid_, door]]) {
    to.add(shadowMesh(new T.Mesh(q_.done(), unseen)))
  }
  const boot = (open) => {
    door.rotation.x = open * 1.9
    held.visible = open > 0.95
  }
  boot(0)
  const tyres = [spare, ...wheels.map((r) => r.children[0])]
  return {
    group, wheels, boot,
    // A car that stays where it is needs no moving parts: wheels, door and struts join the
    // body, and it is drawn in two calls. Before upsideDown() and seen().
    park() {
      group.updateMatrixWorld(true)
      const home = group.matrixWorld.clone().invert()
      const joined = (first, parts) => {
        const all = [first, ...parts.map(([o, g]) => g.clone().applyMatrix4(home.clone().multiply(o.matrixWorld)))], one = mergeGeometries(all)
        for (const g of all) g.dispose()
        return one
      }
      for (const [car, tyre] of [[close, round], [plain, coarser]]) {
        car.body = joined(car.body, [...tyres.map((o) => [o, tyre]), [leafMesh, leafMesh.geometry], [held, held.geometry]])
        car.pane = joined(car.pane, [[rearPane, rearPane.geometry]])
      }
      solidBody.geometry = close.body
      windows.geometry = close.pane
      for (const o of [...tyres, leafMesh, held, rearPane]) {
        o.removeFromParent()
        if (!tyres.includes(o)) o.geometry.dispose()
      }
      tyres.length = 0
    },
    // Another body, the plain one, for a mirror that draws this layer.
    upsideDown(layer) {
      for (const [o, g] of [[solidBody, plain.body], ...tyres.map((o) => [o, coarser])]) {
        const twin = new T.Mesh(g, skin)
        o.layers.disable(layer)
        twin.layers.set(layer)
        o.add(twin)
      }
    },
    // How far away the one is who looks at it.
    seen(d) {
      const far = d > (phone ? 28 : 45)
      if ((solidBody.geometry === plain.body) === far) return
      solidBody.geometry = (far ? plain : close).body
      windows.geometry = (far ? plain : close).pane
      for (const o of tyres) o.geometry = far ? coarser : round
    }, solid: [0.95, 2.45],
    // Where the hips of those who sit in front are, for whoever wants to show them.
    inside: { driver: [0.38, 0.86, 0.2], guest: [-0.38, 0.86, 0.2], wheel: [0.38, 1.08, 0.6] },
    dispose() {
      group.traverse((o) => o.geometry?.dispose())
      for (const g of [close.body, close.pane, plain.body, plain.pane, finer, coarser]) g?.dispose()
      skin.dispose()
      glass.dispose()
      unseen.dispose()
    },
  }
}
