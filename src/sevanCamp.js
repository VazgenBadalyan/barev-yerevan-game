// The camp on the shore: the green car on the ice with its boot open, the blue sheet with the
// skates to borrow, folding chairs, a table with tea, the warm tent, two flags, and the snow
// that everybody has trodden down between them.
import * as T from 'three'
import { crewCar } from './sevanCar.js'
import { flags, tent, tentMark, forgetBrand } from './sevanBrand.js'
import { pile, place, shadowMesh, shadowOnly, surface } from './sevanShapes.js'
import { bootGeometry, bootMaterial } from './skateBoots.js'
import { painted } from './outingKit.js'
import { chance, noise } from './chance.js'
import { plainBoot } from './sevanPeople.js'
import { spots } from './sevanPlan.js'

const { PI, sin, cos, abs, hypot, max, min, atan2 } = Math
const facing = (yaw) => PI - yaw

export function sevanCamp({ scene, ground, phone, layer }) {
  const height = ground.ground, skin = surface(), things = pile(), small = pile(), solids = [], made = []
  const mirrored = (o) => (o.traverse((q) => q.layers.enable(layer)), o)
  // Everything that stands in a frame of its own: x, z, yaw as in the plan.
  const frame = (at, build, lift = 0, to = things) => {
    const own = pile()
    const back = build(own)
    const g = own.done(), m = place(at.x, height(at.x, at.z) + lift, at.z, 0, facing(at.yaw))
    g.applyMatrix4(m)
    to.take(g)
    return [m, back]
  }
  const block = (at, w, d, top) => solids.push({ x: at.x, z: at.z, c: cos(facing(at.yaw)), s: sin(facing(at.yaw)), w, d, y: height(at.x, at.z), top })

  // ---- the car
  const car = crewCar({ phone })
  car.group.position.set(spots.car.x, height(spots.car.x, spots.car.z), spots.car.z)
  car.group.rotation.y = facing(spots.car.yaw)
  car.boot(1)
  car.park()
  scene.add(mirrored(car.group))
  // The mirror is content with the plainer car.
  car.upsideDown(layer)
  block(spots.car, ...car.solid, 2.2)

  // ---- the tent
  const [tentAt, inside] = frame(spots.tent, (b) => tent(b, { phone }), 0.015)
  const mark = tentMark()
  mark.applyMatrix4(tentAt)
  scene.add(mark)
  const smoke = thinSmoke(new T.Vector3(...inside.pipe).applyMatrix4(tentAt), phone)
  scene.add(smoke.mesh)
  {
    // Four walls, and a gap for the door.
    const [w, l] = inside.half, { x, half } = inside.door, r = facing(spots.tent.yaw)
    const part = (cx, cz, hw, hd) => solids.push({ x: spots.tent.x + cx * cos(r) + cz * sin(r), z: spots.tent.z - cx * sin(r) + cz * cos(r), c: cos(r), s: sin(r), w: hw, d: hd, y: height(spots.tent.x, spots.tent.z), top: 2.2 })
    part(0, -l, w, 0.08)
    part(w, 0, 0.08, l)
    part(-w, 0, 0.08, l)
    part((-w + x - half) / 2, l, (x - half + w) / 2, 0.08)
    part((w + x + half) / 2, l, (w - x - half) / 2, 0.08)
    part(1.55, -0.1, 0.18, 1.05)
    part(0.1, -1.6, 1.05, 0.18)
    part(-1.45, -1.35, 0.25, 0.3)
  }

  // ---- the table
  frame(spots.table, (b) => tableTop(b))
  // What stands on it is only drawn for whoever is near, and throws no shadow.
  frame(spots.table, (b) => teaTable(b, phone), 0, small)
  block(spots.table, 0.78, 0.36, 0.8)

  // ---- chairs: the one for the player, one beside it, one at the table
  const chairs = [
    { ...spots.chair, who: 'player' },
    { x: spots.chair.x - 1.35, z: spots.chair.z + 0.25, yaw: spots.chair.yaw - 0.22, seat: spots.chair.seat, who: 'guest' },
    { x: spots.table.x + 1.9, z: spots.table.z - 0.35, yaw: 2.9, seat: 0.43, who: 'bag' },
  ]
  for (const c of chairs) {
    frame(c, (b) => foldingChair(b, phone, c.who === 'bag'))
    block(c, 0.3, 0.28, 0.9)
  }

  // ---- the blue sheet and the skates on it
  const sheet = blueSheet(spots.skates, height)
  scene.add(sheet)
  const pairs = skatesOnSheet(spots.skates, height, phone)
  scene.add(pairs.group)

  // ---- flags. Their poles go to the other things.
  const wind = atan2(ground.wind.x, -ground.wind.z), flying = flags(spots.flags, height, { phone })
  for (const f of spots.flags) {
    const y = height(f.x, f.z)
    const pole = new T.TubeGeometry(flying.line, phone ? 14 : 28, 0.013, 6), o = new T.Mesh(pole, skinOf(skin, 0xb9bdbf))
    o.position.set(f.x, y, f.z)
    o.castShadow = true
    flying.group.add(o)
    f.pole = o
    solids.push({ x: f.x, z: f.z, r: 0.3, y, top: 0.4 })
  }
  things.take(flying.poles.done())
  scene.add(mirrored(flying.group))

  // ---- small things: a spade in the snow, a sledge, bags, a box of cones
  const free = (x, z, yaw, build) => frame({ x, z, yaw }, build)
  free(-94.4, -14.2, 1.2, (b) => {
    b.rod([0, 0.1, 0], [0.06, 1.05, -0.1], 0.016, 0xa8793f, { rough: 0.7 })
    b.box(0.3, 0.34, 0.03, 0, 0.12, 0, 0x2f3a44, { rx: 0.12, metal: 0.3, rough: 0.5 })
    b.rod([0.0, 1.05, -0.1], [0.12, 1.06, -0.1], 0.016, 0x1b1c1d)
  })
  free(-86.8, -13.4, 0.5, (b) => {
    // Bags and shoes that wait for their people.
    b.box(0.34, 0.46, 0.22, 0, 0.23, 0, 0x7a2f3c, { r: 0.09, rough: 0.95 })
    b.box(0.24, 0.2, 0.08, 0, 0.18, 0.13, 0x5e2430, { r: 0.04, rough: 0.95 })
    b.box(0.5, 0.26, 0.24, 0.52, 0.13, 0.1, 0x20262c, { r: 0.09, rough: 0.9, ry: 0.4 })
    for (const [x, z, r, c] of [[-0.5, 0.2, 0.3, 0x6b4a2c], [-0.38, 0.24, 0.2, 0x6b4a2c], [1.05, 0.3, -0.4, 0x2a2c30], [1.18, 0.26, -0.5, 0x2a2c30]]) {
      b.box(0.1, 0.09, 0.27, x, 0.05, z, c, { r: 0.035, ry: r, rough: 0.8 })
      b.box(0.095, 0.17, 0.12, x - sin(r) * 0.07, 0.11, z - cos(r) * 0.07, c, { r: 0.03, ry: r, rough: 0.8 })
    }
  })
  solids.push({ x: -86.6, z: -13.3, r: 0.45, y: height(-86.6, -13.3), top: 0.5 })
  const all = new T.Mesh(things.done(), skin)
  all.name = 'camp'
  all.castShadow = all.receiveShadow = true
  scene.add(all)
  all.layers.enable(layer)

  const tea = new T.Mesh(small.done(), skin)
  tea.name = 'tea'
  tea.receiveShadow = true
  scene.add(tea)

  const trodden = footprints(ground, phone)
  scene.add(trodden)
  made.push(smoke, flying)
  return {
    car, chairs, solids, skates: pairs,
    // A pair is taken from the sheet: it is gone from there.
    take: () => pairs.take(),
    solid(x, z, y, r, visit) {
      for (const q of solids) {
        if (y > q.y + q.top || y < q.y - 1.5) continue
        const dx = x - q.x, dz = z - q.z
        if (q.r) {
          const d = hypot(dx, dz), gap = q.r + r
          if (d < gap) visit(dx / (d || 1), dz / (d || 1), gap - d)
          continue
        }
        if (abs(dx) > 4 || abs(dz) > 4) continue
        const u = dx * q.c - dz * q.s, v = dx * q.s + dz * q.c, eu = q.w + r - abs(u), ev = q.d + r - abs(v)
        if (eu <= 0 || ev <= 0) continue
        // Out over the nearer side.
        const [nu, nv, e] = eu < ev ? [u < 0 ? -1 : 1, 0, eu] : [0, v < 0 ? -1 : 1, ev]
        visit(nu * q.c + nv * q.s, -nu * q.s + nv * q.c, e)
      }
    },
    update(t, eye) {
      flying.update(t, wind)
      smoke.update(t)
      pairs.update(eye)
      car.seen(hypot(eye.x - spots.car.x, eye.z - spots.car.z))
      tea.visible = hypot(eye.x - spots.table.x, eye.z - spots.table.z) < (phone ? 16 : 30)
    },
    dispose() {
      for (const o of made) o.dispose?.()
      car.dispose()
      forgetBrand()
    },
  }
}
const skinOf = (() => {
  const known = new Map()
  return (_, colour) => known.get(colour) ?? known.set(colour, new T.MeshStandardMaterial({ color: colour, roughness: 0.4, metalness: 0.5 })).get(colour)
})()

function tableTop(b) {
  b.box(1.5, 0.028, 0.64, 0, 0.73, 0, 0xd8d6cf, { r: 0.012, rough: 0.55 })
  b.box(1.46, 0.03, 0.6, 0, 0.705, 0, 0x5b5f62, { r: 0, rough: 0.5, metal: 0.4 })
  for (const s of [-1, 1]) {
    for (const k of [-1, 1]) b.rod([s * 0.62, 0.7, k * 0.26], [s * 0.66, 0, k * 0.27], 0.013, 0x7d8285, { metal: 0.6, rough: 0.4, sides: 6 })
    b.rod([s * 0.65, 0.2, -0.27], [s * 0.65, 0.2, 0.27], 0.01, 0x7d8285, { metal: 0.6, rough: 0.4, sides: 6 })
  }
  // A box with the rest below.
  b.box(0.5, 0.3, 0.36, 0.28, 0.15, 0.02, 0x2c4a3a, { r: 0.015, rough: 0.7 })
  b.box(0.52, 0.03, 0.38, 0.28, 0.31, 0.02, 0x223a2e, { r: 0.012, rough: 0.7 })
}
function teaTable(b, phone) {
  const n = phone ? 10 : 18, y = 0.744, tin = 0x9aa1a5
  // Two steel flasks, one with its cup beside it.
  for (const [x, z, h] of [[-0.55, -0.12, 0.3], [-0.41, -0.17, 0.26]]) {
    b.rod([x, y, z], [x, y + h * 0.82, z], 0.046, tin, { metal: 0.85, rough: 0.28, sides: n })
    b.add(new T.CylinderGeometry(0.03, 0.046, 0.03, n), tin, 0.28, 0.85, place(x, y + h * 0.82 + 0.015, z))
    b.rod([x, y + h * 0.82 + 0.03, z], [x, y + h + 0.03, z], 0.032, 0x1c2a30, { sides: n })
  }
  const cup = (x, z, full, up = y) => {
    b.add(new T.CylinderGeometry(0.037, 0.027, 0.088, n, 1, true), 0xe9e4d8, 0.9, 0, place(x, up + 0.044, z))
    b.add(new T.TorusGeometry(0.037, 0.0025, 5, n), 0xf4f0e6, 0.9, 0, place(x, up + 0.088, z, PI / 2))
    b.add(new T.CircleGeometry(full ? 0.0345 : 0.027, n), full ? 0x7a3512 : 0xd9d3c5, full ? 0.15 : 0.9, 0, place(x, up + (full ? 0.074 : 0.004), z, -PI / 2))
    b.add(new T.CylinderGeometry(0.0345, 0.0345, 0.04, n, 1, true), 0xb8672f, 0.9, 0, place(x, up + 0.042, z))
  }
  for (const [x, z] of [[-0.27, 0.1], [-0.16, 0.17], [-0.14, 0.03]]) cup(x, z, true)
  for (let k = 0; k < 5; k++) cup(-0.28, -0.16, false, y + k * 0.011)
  // Oranges in a bowl, one cut into slices on a board.
  b.add(new T.CylinderGeometry(0.13, 0.08, 0.06, n + 6, 1, true), 0x3f5f6b, 0.5, 0, place(0.12, y + 0.03, -0.12))
  b.add(new T.CylinderGeometry(0.12, 0.08, 0.05, n + 6), 0x2f4a55, 0.5, 0, place(0.12, y + 0.027, -0.12))
  for (const [x, h, z] of [[0.07, 0.075, -0.15], [0.17, 0.075, -0.16], [0.13, 0.075, -0.06], [0.05, 0.08, -0.08], [0.12, 0.135, -0.12]]) b.add(new T.SphereGeometry(0.038, n, phone ? 6 : 12), 0xe07714, 0.55, 0, place(x, y + h, z))
  b.box(0.3, 0.014, 0.2, 0.18, y + 0.007, 0.15, 0xb28a5a, { r: 0.005, rough: 0.8 })
  for (let k = 0; k < 7; k++) {
    const x = 0.07 + (k % 4) * 0.066, z = 0.11 + (k > 3 ? 0.07 : 0)
    b.add(new T.CylinderGeometry(0.034, 0.034, 0.007, n), 0xe07714, 0.6, 0, place(x, y + 0.019 + (k % 2) * 0.003, z, 0.1 * (k % 2)))
    b.add(new T.CylinderGeometry(0.029, 0.029, 0.0015, n), 0xf6a93a, 0.35, 0, place(x, y + 0.0235 + (k % 2) * 0.003, z, 0.1 * (k % 2)))
  }
  // Biscuits, a jar of sugar, napkins.
  b.add(new T.CylinderGeometry(0.12, 0.09, 0.016, n + 6), 0xe8e6df, 0.4, 0, place(0.5, y + 0.008, 0.08))
  for (let k = 0; k < 11; k++) {
    const a = k * 2.4, r = 0.03 + 0.0065 * k
    b.add(new T.CylinderGeometry(0.03, 0.03, 0.011, 9), k % 3 ? 0xc48a45 : 0x8a5526, 0.95, 0, place(0.5 + cos(a) * r * 0.9, y + 0.022 + (k % 4) * 0.009, 0.08 + sin(a) * r * 0.9, 0.16 * sin(k), 0, 0.16 * cos(k)))
  }
  b.rod([0.44, y, -0.2], [0.44, y + 0.12, -0.2], 0.04, 0xeeeae0, { rough: 0.3, sides: n })
  b.rod([0.44, y + 0.12, -0.2], [0.44, y + 0.14, -0.2], 0.042, 0x8a2f24, { rough: 0.5, sides: n })
  b.box(0.13, 0.05, 0.13, 0.62, y + 0.025, -0.16, 0xf2f0ea, { r: 0.006, rough: 1 })
}

// Dark green cloth on steel tubes, with a black bag behind. Who sits looks to +z.
function foldingChair(b, phone, loaded) {
  const tube = 0x2a2d2f, cloth = 0x23402f, o = { metal: 0.5, rough: 0.45, sides: phone ? 5 : 8 }, w = 0.27
  for (const s of [-1, 1]) {
    b.rod([s * w, 0, 0.24], [s * w, 0.62, -0.2], 0.012, tube, o)
    b.rod([s * w, 0, -0.26], [s * w, 0.62, 0.22], 0.012, tube, o)
    b.rod([s * w, 0.42, -0.2], [s * (w - 0.005), 0.92, -0.33], 0.012, tube, o)
    b.box(0.055, 0.025, 0.46, s * w, 0.635, 0.0, 0x1b1c1e, { r: 0.01 })
    b.rod([-w, 0.03, s * 0.25], [w, 0.03, s * 0.25], 0.01, tube, o)
  }
  const net = (pts, colour) => {
    // Cloth between two tubes, hanging through a little.
    const nu = 8, nv = 6, p = [], idx = []
    for (const side of [0, 1]) for (let v = 0; v <= nv; v++) for (let u = 0; u <= nu; u++) {
      const s = (u / nu) * 2 - 1, [y, z, sag] = pts(v / nv), e = 1 - s * s
      p.push(s * (w - 0.01), y - e * sag[0] - side * 0.006, z - e * sag[1] - side * 0.006)
    }
    const W = nu + 1, half = W * (nv + 1)
    for (let v = 0; v < nv; v++) for (let u = 0; u < nu; u++) {
      const a = v * W + u
      idx.push(a, a + W, a + 1, a + 1, a + W, a + W + 1, half + a, half + a + 1, half + a + W, half + a + 1, half + a + W + 1, half + a + W)
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    g.setIndex(idx)
    g.computeVertexNormals()
    b.add(g, colour, 0.9)
  }
  net((t) => [0.45 - 0.03 * t, 0.24 - 0.46 * t, [0.035, 0]], cloth)
  net((t) => [0.45 + 0.47 * t, -0.21 - 0.125 * t, [0, 0.04]], cloth)
  b.box(0.36, 0.3, 0.06, 0, 0.68, -0.36, 0x141516, { r: 0.03, rough: 0.95, rx: -0.25 })
  b.box(0.3, 0.02, 0.065, 0, 0.76, -0.385, 0x2b2d30, { r: 0.008, rx: -0.25 })
  if (loaded) {
    b.box(0.42, 0.09, 0.36, 0, 0.5, 0.0, 0x9a4f2c, { r: 0.04, rough: 1 })
    b.box(0.4, 0.07, 0.34, 0, 0.57, 0.01, 0x31424f, { r: 0.03, rough: 1 })
  }
}

const sheetSize = [3.1, 2.1]
const wrinkle = (u, v) => 0.012 * noise(u * 3.1 + 5, v * 3.7, 71) + 0.007 * noise(u * 8, v * 2.2 + 3, 72)
function onSheet(at, u, v) {
  const r = facing(at.yaw)
  return [at.x + u * cos(r) + v * sin(r), at.z - u * sin(r) + v * cos(r)]
}
function blueSheet(at, height) {
  const [w, d] = sheetSize, nu = 46, nv = 32, p = [], uv = [], idx = []
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const edge = 1 + 0.02 * noise(i * 0.4, j * 0.4, 73), u = (i / nu - 0.5) * w * edge, v = (j / nv - 0.5) * d * edge, [x, z] = onSheet(at, u, v)
    // Corners roll up a little in the wind.
    const curl = max(0, abs(i / nu - 0.5) + abs(j / nv - 0.5) - 0.86) * 0.5
    p.push(x, height(x, z) + 0.035 + wrinkle(u, v) + curl, z)
    uv.push(i / nu, j / nv)
    if (i && j) { const a = j * (nu + 1) + i; idx.push(a - nu - 2, a - 1, a - nu - 1, a - nu - 1, a - 1, a) }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  const map = painted(512, 384, (c, W, H) => {
    c.fillStyle = '#1f5fbd'
    c.fillRect(0, 0, W, H)
    // Woven strips, the hem, and folds from the parcel it came in.
    for (let x = 0; x < W; x += 3) { c.fillStyle = `rgba(255,255,255,${x % 6 ? 0.035 : 0.07})`; c.fillRect(x, 0, 1, H) }
    for (let y = 0; y < H; y += 3) { c.fillStyle = `rgba(0,10,40,${y % 6 ? 0.05 : 0.09})`; c.fillRect(0, y, W, 1) }
    for (const x of [0.25, 0.5, 0.75]) { c.fillStyle = 'rgba(210,228,255,.2)'; c.fillRect(W * x, 0, 2, H); c.fillStyle = 'rgba(0,10,50,.22)'; c.fillRect(W * x + 2, 0, 2, H) }
    for (const y of [0.33, 0.66]) { c.fillStyle = 'rgba(210,228,255,.2)'; c.fillRect(0, H * y, W, 2); c.fillStyle = 'rgba(0,10,50,.22)'; c.fillRect(0, H * y + 2, W, 2) }
    c.strokeStyle = 'rgba(8,30,80,.6)'
    c.lineWidth = 3
    c.strokeRect(9, 9, W - 18, H - 18)
    for (let k = 0; k < 24; k++) {
      const s = k / 6, x = s < 1 ? s * W : s < 2 ? W - 6 : s < 3 ? (3 - s) * W : 6, y = s < 1 ? 6 : s < 2 ? (s - 1) * H : s < 3 ? H - 6 : (4 - s) * H
      c.fillStyle = '#c9ced2'
      c.beginPath()
      c.arc(max(6, min(W - 6, x)), max(6, min(H - 6, y)), 4, 0, 7)
      c.fill()
    }
    // Snow from the boots.
    for (let k = 0; k < 150; k++) {
      c.fillStyle = `rgba(240,246,252,${0.25 + chance(k, 1, 74) * 0.6})`
      c.beginPath()
      c.ellipse(chance(k, 2, 74) * W, chance(k, 3, 74) * H, 1 + chance(k, 4, 74) ** 3 * 9, 1 + chance(k, 5, 74) ** 3 * 5, chance(k, 6, 74) * 3, 0, 7)
      c.fill()
    }
  }, { repeat: false })
  const m = new T.Mesh(g, new T.MeshStandardMaterial({ map, roughness: 0.42, side: T.DoubleSide }))
  m.receiveShadow = true
  m.name = 'blue sheet'
  return m
}
// Pairs in three rows, black with red tongues, a few hockey and grey figure skates.
function skatesOnSheet(at, height, phone) {
  const group = new T.Group(), kinds = ['rental', 'hockey', 'figure'], list = [], rows = 3, across = phone ? 5 : 7
  for (let j = 0; j < rows; j++) for (let i = 0; i < across; i++) {
    const k = j * across + i
    if (k === 9 || k === 15) continue
    const kind = k % 7 === 3 ? 'hockey' : k % 9 === 5 ? 'figure' : 'rental'
    const u = (i / (across - 1) - 0.5) * (sheetSize[0] - 0.6) + (chance(k, 1, 75) - 0.5) * 0.08, v = (j / (rows - 1) - 0.5) * (sheetSize[1] - 0.75) + (chance(k, 2, 75) - 0.5) * 0.08
    const turn = (chance(k, 3, 75) - 0.5) * 0.5, lying = chance(k, 4, 75) < 0.4
    list.push({ kind, u, v, turn, lying, k })
  }
  const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(0, 0, 0, 'YXZ'), at3 = new T.Vector3(), one = new T.Vector3(1, 1, 1), none = new T.Vector3(0, 0, 0)
  const meshes = {}
  for (const kind of kinds) for (const side of [1, -1]) {
    const own = list.filter((p) => p.kind === kind), mesh = new T.InstancedMesh(bootGeometry(kind, { side }), bootMaterial(), own.length)
    own.forEach((p, i) => {
      const [x, z] = onSheet(at, p.u + side * 0.066 * cos(p.turn), p.v - side * 0.066 * sin(p.turn))
      // Some have fallen over, as skates do.
      const tip = p.lying ? side * 1.42 : 0
      e.set(0, facing(at.yaw) + p.turn + side * 0.06, tip)
      at3.set(x, height(x, z) + 0.045 + wrinkle(p.u, p.v) + (p.lying ? 0.05 : 0), z)
      mesh.setMatrixAt(i, m.compose(at3, q.setFromEuler(e), one))
    })
    mesh.receiveShadow = true
    meshes[kind + side] = mesh
    group.add(mesh)
  }
  // Their shadow comes from plain ones.
  const dark = shadowMesh(new T.InstancedMesh(plainBoot('hockey').clone(), shadowOnly(), list.length * 2)), order = ['rental', 'hockey', 'figure']
  let n = 0
  for (const kind of order) for (const side of [1, -1]) for (let i = 0; i < meshes[kind + side].count; i++) {
    meshes[kind + side].getMatrixAt(i, m)
    dark.setMatrixAt(n++, m)
  }
  group.add(dark)
  group.name = 'skates to borrow'
  let gone = 0
  const close = Object.fromEntries(Object.entries(meshes).map(([k, o]) => [k, o.geometry]))
  return {
    group, count: list.length,
    // Plain shapes from afar.
    update(eye) {
      const far = hypot(eye.x - at.x, eye.z - at.z) > (phone ? 10 : 20)
      for (const [k, o] of Object.entries(meshes)) o.geometry = far ? plainBoot(k.replace(/-?1$/, '')) : close[k]
    },
    // The nearest pair of black ones leaves the sheet.
    take() {
      const i = gone++
      for (const side of [1, -1]) {
        const mesh = meshes['rental' + side]
        if (i >= mesh.count) return
        mesh.setMatrixAt(i, m.compose(none, q.identity(), none))
        mesh.instanceMatrix.needsUpdate = true
        dark.setMatrixAt(side > 0 ? i : i + mesh.count, m)
      }
      dark.instanceMatrix.needsUpdate = true
    },
  }
}

// A little smoke from the stove: soft puffs that rise and lean with the wind.
function thinSmoke(at, phone) {
  const count = phone ? 9 : 18, time = { value: 0 }, g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1)
  g.index = q.index
  g.setAttribute('position', q.attributes.position)
  g.setAttribute('uv', q.attributes.uv)
  g.setAttribute('order', new T.InstancedBufferAttribute(new Float32Array(Array.from({ length: count }, (_, k) => k / count)), 1))
  g.instanceCount = count
  const m = new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { time },
    vertexShader: `attribute float order;uniform float time;varying vec2 at;varying float age;
      void main(){ age=fract(order+time*.085); at=uv*2.-1.;
        vec3 p=vec3(1.9*pow(age,1.5)+.12*sin(time*.9+order*20.)*age, 2.6*age, -1.1*pow(age,1.4)+.1*cos(time*.7+order*13.)*age);
        vec4 v=modelViewMatrix*vec4(p,1.); float s=.16+.95*age; v.xy+=position.xy*s;
        gl_Position=projectionMatrix*v; }`,
    fragmentShader: `varying vec2 at;varying float age;
      void main(){ float r=dot(at,at); float a=exp(-r*3.2)*.2*smoothstep(0.,.08,age)*pow(1.-age,1.6)*step(r,1.);
        gl_FragColor=vec4(vec3(.78,.81,.86),a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  const mesh = new T.Mesh(g, m)
  mesh.position.copy(at)
  mesh.frustumCulled = false
  mesh.renderOrder = 4
  return { mesh, update: (t) => (time.value = t), dispose() {} }
}

// Where people went back and forth the snow is pressed down and grey, with single steps
// along its edges. A picture on a skin a finger above the snow.
function footprints(ground, phone) {
  const { height } = ground, tracks = [
    [[-106, -8], [-101, -10.5], [-96, -12.6], [-91.5, -12.2], [-86, -11], [-82, -10], [-78.5, -10.6]],
    [[-97, -14.6], [-94, -13], [-90, -11.8]],
    [[-79.5, -11], [-77.4, -8], [-76, -4.6]],
    [[-91, -12], [-93, -8], [-96.5, -4], [-99, -1.5]],
    [[-85, -10], [-84, -7], [-82, -4]],
  ]
  const x0 = -110, z0 = -20.5, w = 37, d = 21, W = phone ? 512 : 1536, H = Math.round((W * d) / w)
  const map = painted(W, H, (c) => {
    const k = W / w, at = ([x, z]) => [(x - x0) * k, (z - z0) * k]
    const stepAt = (x, y, turn, a) => {
      c.save()
      c.translate(x, y)
      c.rotate(turn)
      c.fillStyle = `rgba(104,120,146,${a})`
      c.beginPath()
      c.ellipse(0, -0.055 * k, 0.05 * k, 0.09 * k, 0, 0, 7)
      c.ellipse(0, 0.085 * k, 0.042 * k, 0.052 * k, 0, 0, 7)
      c.fill()
      c.restore()
    }
    let n = 0
    for (const line of tracks) {
      for (let r = 0; r < 260; r++) {
        // Everybody goes a little beside the others.
        const t = chance(r, n, 81) * (line.length - 1), i = Math.floor(t), a = line[i], b = line[i + 1], f = t - i
        const turn = atan2(b[1] - a[1], b[0] - a[0]), off = (chance(r, n, 82) + chance(r, n, 83) - 1) * 1.5, back = chance(r, n, 84) < 0.45 ? PI : 0
        const [x, y] = at([a[0] + (b[0] - a[0]) * f - sin(turn) * off, a[1] + (b[1] - a[1]) * f + cos(turn) * off])
        stepAt(x, y, turn + PI / 2 + back + (chance(r, n, 85) - 0.5) * 0.7, 0.16 + chance(r, n, 86) * 0.24)
      }
      n++
    }
    for (const [x, z, r, m] of [[-91, -11.9, 2.4, 190], [-84.4, -9.9, 2, 150], [-79.2, -11.2, 1.7, 110], [-95.6, -13.7, 1.3, 70]])
      for (let i = 0; i < m; i++) {
        const a = chance(i, x, 87) * PI * 2, q = r * chance(i, z, 88) ** 0.6, [px, py] = at([x + cos(a) * q, z + sin(a) * q])
        stepAt(px, py, chance(i, x, 89) * 6.3, 0.14 + chance(i, z, 90) * 0.22)
      }
  }, { repeat: false })
  const n = phone ? 40 : 74, m = Math.round((n * d) / w), p = [], uv = [], idx = []
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) {
    const x = x0 + (i / n) * w, z = z0 + (j / m) * d
    p.push(x, height(x, z) + 0.012, z)
    uv.push(i / n, 1 - j / m)
    if (i && j) { const a = j * (n + 1) + i; idx.push(a - n - 2, a - 1, a - n - 1, a - n - 1, a - 1, a) }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  const o = new T.Mesh(g, new T.MeshLambertMaterial({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }))
  o.receiveShadow = true
  o.renderOrder = 1
  o.name = 'steps in the snow'
  return o
}
