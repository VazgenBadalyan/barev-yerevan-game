import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { mesh, paint, scene, std } from './engine.js'
import { blob } from './actors.js'
import { chassis } from './dynamics.js'
import { alignToRoad } from './elevation.js'
import { bodyFinish, tintedGlass } from './vehicles.js'

// A flatbed tow truck of our own, after no make in particular. +Z is the nose and +X
// its left side. Parts of one material are one draw.
export const bed = { y: 1.02, z: -1.08 }
export const front = 2.62, rear = -1.95
const yellow = 0xf0a818, dark = 0x23262a, steel = 0x8d9397

function paintedParts() {
  const lists = new Map()
  const put = (kind, g, x = 0, y = 0, z = 0, color = 0xffffff, rx = 0, ry = 0, rz = 0) => {
    const flat = g.index ? g.toNonIndexed() : g
    flat.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1)))
    const c = new T.Color(color), n = flat.attributes.position.count, a = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) c.toArray(a, i * 3)
    flat.setAttribute('color', new T.BufferAttribute(a, 3))
    flat.deleteAttribute('uv')
    if (!lists.has(kind)) lists.set(kind, [])
    lists.get(kind).push(flat)
  }
  return { put, lists }
}
const box = (w, h, d, r = 0.02) => (r ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)) : new T.BoxGeometry(w, h, d))
// A side view [z, y] made `w` wide, with softened edges.
function slab(points, w, bevel = 0.05) {
  const s = new T.Shape(points.map(([z, y]) => new T.Vector2(z, y)))
  const g = new T.ExtrudeGeometry(s, { depth: w - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 6 })
  // Shape x becomes +Z, depth becomes X.
  return g.translate(0, 0, -(w - bevel * 2) / 2).rotateY(-Math.PI / 2)
}
function stripes() {
  return paint(512, 64, (c, w, h) => {
    c.fillStyle = '#f4f2ea'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#c9281e'
    for (let x = -h; x < w; x += 64) {
      c.beginPath()
      c.moveTo(x, h), c.lineTo(x + 32, h), c.lineTo(x + 32 + h, 0), c.lineTo(x + h, 0)
      c.fill()
    }
  })
}
function lettering() {
  return paint(1024, 200, (c, w, h) => {
    c.clearRect(0, 0, w, h)
    c.fillStyle = '#1d2024'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = 'italic 800 118px "Noto Sans Armenian", "Barlow Condensed", sans-serif'
    c.fillText('ՔԱՐՇԱԿ  24/7', w / 2, h * 0.52, w - 40)
  })
}
function wheel(double) {
  const { put, lists } = paintedParts()
  const tyre = (x) => {
    const r = 0.4, w = 0.25, pts = [[0.24, -w / 2], [r - 0.05, -w / 2], [r - 0.012, -w / 2 + 0.03], [r, -w / 2 + 0.07], [r, w / 2 - 0.07], [r - 0.012, w / 2 - 0.03], [r - 0.05, w / 2], [0.24, w / 2]]
    put('rubber', new T.LatheGeometry(pts.map(([a, b]) => new T.Vector2(a, b)), 32).rotateZ(Math.PI / 2), x, 0, 0, 0x17181a)
    for (const k of [-0.06, 0, 0.06]) put('rubber', new T.TorusGeometry(r - 0.002, 0.006, 4, 32).rotateY(Math.PI / 2), x + k, 0, 0, 0x0b0b0c)
  }
  tyre(0)
  if (double) tyre(-0.29)
  // The dish of the rim, its hub, the nuts and the round holes.
  const face = double ? -0.02 : 0.05
  put('metal', new T.LatheGeometry([[0.245, 0.12], [0.235, 0.09], [0.2, face], [0.12, face + 0.02], [0.1, face + 0.06], [0.0, face + 0.07]].map(([a, b]) => new T.Vector2(a, b)), 28).rotateZ(-Math.PI / 2), 0, 0, 0, 0xc4c8ca)
  put('metal', new T.CylinderGeometry(0.245, 0.245, 0.22, 28, 1, true).rotateZ(Math.PI / 2), 0, 0, 0, 0x777c80)
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2
    put('metal', new T.CylinderGeometry(0.014, 0.014, 0.03, 6).rotateZ(Math.PI / 2), face + 0.055, 0.08 * Math.cos(a), 0.08 * Math.sin(a), 0xe2e4e5)
    put('rubber', new T.CylinderGeometry(0.026, 0.026, 0.012, 12).rotateZ(Math.PI / 2), face + 0.012, 0.162 * Math.cos(a + 0.5), 0.162 * Math.sin(a + 0.5), 0x101112)
  }
  return lists
}

export function towTruck() {
  const group = new T.Group(), obj = new T.Group()
  scene.add(group)
  group.add(obj)
  group.visible = false
  const { put, lists } = paintedParts()
  // Cab: a short nose, a tall screen that leans back, a rounded roof.
  const side = [[1.72, 0.62], [2.2, 0.62], [2.24, 0.86], [2.36, 0.98], [2.62, 1.03], [2.88, 0.98], [3.0, 0.86], [3.04, 0.62], [3.66, 0.62], [3.7, 0.7], [3.7, 1.24], [3.62, 1.36], [3.16, 2.2], [3.02, 2.31], [2.7, 2.36], [1.86, 2.36], [1.74, 2.28]]
  put('paint', slab(side, 2.06, 0.055), 0, 0, 0, yellow)
  // Roof spoiler and drip rail.
  put('paint', slab([[1.8, 2.36], [2.9, 2.36], [2.5, 2.5], [1.8, 2.62]], 1.7, 0.03), 0, 0, 0, yellow)
  // Screen, side windows and the small rear one, a finger proud of the metal.
  const lean = Math.atan2(3.62 - 3.16, 2.2 - 1.36)
  put('glass', box(1.78, 0.86, 0.03, 0.014), 0, 1.822, 3.478, 0xffffff, -lean)
  put('trim', box(1.9, 0.96, 0.02, 0.01), 0, 1.816, 3.468, 0x15171a, -lean)
  for (const x of [-1, 1]) {
    const win = new T.Shape([[2.02, 1.5], [3.34, 1.5], [3.03, 2.1], [2.9, 2.17], [2.02, 2.17]].map(([z, y]) => new T.Vector2(z, y)))
    const frame = new T.Shape([[1.96, 1.44], [3.44, 1.44], [3.08, 2.14], [2.93, 2.23], [1.96, 2.23]].map(([z, y]) => new T.Vector2(z, y)))
    put('trim', new T.ExtrudeGeometry(frame, { depth: 0.012, bevelEnabled: false }).rotateY(-Math.PI / 2), x > 0 ? 1.036 : -1.024, 0, 0, 0x15171a)
    put('glass', new T.ExtrudeGeometry(win, { depth: 0.012, bevelEnabled: false }).rotateY(-Math.PI / 2), x > 0 ? 1.046 : -1.034, 0, 0)
    // Door seams, handle, step, mirror on two arms.
    for (const [z, y, h, w] of [[1.94, 1.5, 1.42, 0.012], [3.16, 1.13, 0.62, 0.012]]) put('trim', box(0.012, h, w, 0), x * 1.03, y, z, 0x3a2c10)
    put('trim', box(0.03, 0.035, 0.17, 0.01), x * 1.045, 1.32, 2.12, 0x1a1b1d)
    put('trim', box(0.24, 0.05, 0.46, 0.02), x * 0.98, 0.5, 1.98, 0x2b2e31)
    for (const y of [1.62, 1.98]) put('trim', new T.CylinderGeometry(0.012, 0.012, 0.3, 6).rotateZ(Math.PI / 2), x * 1.17, y, 3.18, 0x1a1b1d)
    put('trim', box(0.09, 0.44, 0.2, 0.035), x * 1.32, 1.8, 3.18, 0x1c1e20)
    put('metal', box(0.17, 0.37, 0.01, 0), x * 1.32, 1.8, 3.075, 0xaebbc4)
    // Lamps: one big round eye in a square frame, with an amber corner.
    put('trim', box(0.42, 0.3, 0.05, 0.03), x * 0.76, 0.98, 3.755, 0x15171a)
    put('chrome', new T.CylinderGeometry(0.115, 0.095, 0.03, 24).rotateX(Math.PI / 2), x * 0.7, 0.98, 3.785, 0xffffff)
    put('head', new T.SphereGeometry(0.1, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2.6).rotateX(Math.PI / 2), x * 0.7, 0.98, 3.745)
    put('amber', box(0.09, 0.2, 0.05, 0.02), x * 0.9, 0.98, 3.77)
    // Wheel arches.
    put('trim', new T.TorusGeometry(0.5, 0.035, 6, 20, Math.PI).rotateY(Math.PI / 2), x * 1.02, 0.5, 2.62, 0x1c1e20)
  }
  // Grille and bumper.
  put('trim', box(1.0, 0.36, 0.04, 0.03), 0, 1.0, 3.758, 0x15171a)
  for (let i = 0; i < 4; i++) put('chrome', box(0.94, 0.022, 0.03, 0.008), 0, 0.88 + i * 0.08, 3.785, 0xc9cdd0)
  put('trim', box(2.12, 0.28, 0.24, 0.07), 0, 0.52, 3.72, 0x303438)
  for (const x of [-0.72, 0.72]) put('head', new T.CylinderGeometry(0.055, 0.055, 0.03, 16).rotateX(Math.PI / 2), x, 0.52, 3.84)
  put('trim', box(0.52, 0.11, 0.01, 0), 0, 0.52, 3.843, 0xf3f3ee)
  // Wipers.
  for (const x of [-0.5, 0.25]) put('trim', box(0.02, 0.6, 0.015, 0), x, 1.66, 3.585, 0x0c0d0e, -lean, 0, 0.5)
  // Ladder frame, tanks, mudguards.
  for (const x of [-0.42, 0.42]) put('trim', box(0.09, 0.2, 6.9, 0.01), x, 0.68, -0.05, dark)
  put('metal', new T.CylinderGeometry(0.25, 0.25, 0.86, 22).rotateX(Math.PI / 2), 0.78, 0.55, 0.72, 0xb4b9bc)
  for (const z of [0.44, 1.0]) put('trim', new T.TorusGeometry(0.256, 0.012, 5, 22), 0.78, 0.55, z, 0x2b2e31)
  put('paint', box(0.5, 0.42, 1.0, 0.03), -0.8, 0.56, 0.72, 0x2d3338)
  put('chrome', box(0.03, 0.05, 0.12, 0.01), -1.06, 0.6, 0.72, 0xc9cdd0)
  for (const x of [-1, 1]) {
    put('trim', slab([[-1.36, 0.6], [-1.42, 0.84], [-1.95, 0.93], [-2.48, 0.84], [-2.54, 0.6], [-2.5, 0.6], [-2.44, 0.8], [-1.95, 0.89], [-1.46, 0.8], [-1.4, 0.6]], 0.6, 0.004), x * 0.76, 0, 0, 0x1c1e20)
    put('trim', box(0.56, 0.42, 0.015, 0), x * 0.76, 0.4, -2.56, 0x111213)
  }
  // The bed: ribbed steel with raised edges, ramps folded up at the tail, a winch.
  put('metal', box(2.2, 0.09, 5.1, 0.015), 0, 0.93, -1.08, steel)
  for (let i = 0; i < 25; i++) put('metal', box(1.98, 0.018, 0.045, 0), 0, 0.98, 1.3 - i * 0.2, 0x767c80)
  for (const x of [-1, 1]) {
    put('paint', box(0.07, 0.2, 5.12, 0.02), x * 1.08, 0.97, -1.08, yellow)
    for (let i = 0; i < 5; i++) put('amber', box(0.012, 0.045, 0.1, 0), x * 1.118, 0.93, 1.1 - i * 1.05)
    put('metal', box(0.42, 0.07, 1.1, 0.01), x * 0.72, 0.8, -3.2, 0x6d7276)
    put('trim', box(0.34, 0.17, 0.06, 0.02), x * 0.83, 0.68, -3.62, 0x16181a)
    put('tail', box(0.15, 0.12, 0.05, 0.015), x * 0.9, 0.68, -3.64)
    put('amber', box(0.1, 0.12, 0.05, 0.015), x * 0.74, 0.68, -3.64)
    // Straps over the wheels of whatever it carries.
    for (const z of [0.42, -2.42]) put('strap', box(0.05, 0.62, 0.012, 0), x * 1.0, 1.27, z, 0xd8452b, 0.42 * Math.sign(z), 0, 0)
  }
  put('trim', box(2.16, 0.12, 0.1, 0.02), 0, 0.48, -3.6, 0x303438)
  // Headboard with a mesh window behind the cab, then the winch.
  put('paint', box(2.1, 0.12, 0.07, 0.02), 0, 1.98, 1.48, yellow)
  for (const x of [-1.0, -0.5, 0, 0.5, 1.0]) put('paint', box(0.07, 1.0, 0.07, 0.02), x, 1.47, 1.48, yellow)
  put('trim', box(0.62, 0.26, 0.22, 0.03), 0, 1.12, 1.34, 0x2d3338)
  put('metal', new T.CylinderGeometry(0.09, 0.09, 0.36, 16).rotateZ(Math.PI / 2), 0, 1.13, 1.24, 0x9aa0a4)
  // Light bar.
  put('trim', box(1.36, 0.06, 0.24, 0.02), 0, 2.66, 2.06, 0x1a1b1d)
  put('beacon', box(0.5, 0.13, 0.22, 0.05), -0.42, 2.75, 2.06)
  put('beacon2', box(0.5, 0.13, 0.22, 0.05), 0.42, 2.75, 2.06)

  const lamp = (color, base) => new T.MeshStandardMaterial({ color, emissive: base, roughness: 0.3 })
  const gloss = std(0xffffff, { vertexColors: true, roughness: 0.34, metalness: 0.05 })
  const materials = {
    paint: gloss,
    trim: std(0xffffff, { vertexColors: true, roughness: 0.72 }),
    strap: std(0xffffff, { vertexColors: true, roughness: 0.9 }),
    metal: std(0xffffff, { vertexColors: true, roughness: 0.5, metalness: 0.45 }),
    chrome: std(0xffffff, { vertexColors: true, roughness: 0.16, metalness: 0.85 }),
    rubber: std(0xffffff, { vertexColors: true, roughness: 0.93 }),
    glass: tintedGlass(),
    head: lamp(0xf5f4ea, 0x5a5748),
    amber: lamp(0xff8a10, 0x4a2000),
    tail: lamp(0xb01210, 0x4a0502),
    beacon: lamp(0xff9a16, 0x7a3a00),
    beacon2: lamp(0xff9a16, 0x7a3a00),
  }
  const build = (from, parent) => {
    for (const [kind, parts] of from) {
      const m = new T.Mesh(mergeGeometries(parts), materials[kind])
      m.name = 'paint ' + kind
      m.castShadow = ['paint', 'trim', 'metal', 'rubber'].includes(kind)
      m.receiveShadow = true
      parent.add(m)
      if (kind === 'paint') bodyFinish(m)
      for (const g of parts) g.dispose()
    }
  }
  build(lists, obj)
  const sign = (map, w, h, x, y, z, turn, clear) => {
    const m = mesh(new T.PlaneGeometry(w, h), std(0xffffff, { map, transparent: clear, roughness: 0.6, polygonOffset: true, polygonOffsetUnits: -2 }), x, y, z, false, obj)
    m.rotation.y = turn
    return m
  }
  sign(stripes(), 2.1, 0.11, 0, 0.48, -3.655, Math.PI)
  const words = lettering()
  sign(words, 1.16, 0.2, 1.04, 1.13, 2.52, Math.PI / 2, true)
  sign(words, 1.16, 0.2, -1.04, 1.13, 2.52, -Math.PI / 2, true)
  const wheels = []
  const one = new T.Group(), two = new T.Group()
  build(wheel(false), one)
  build(wheel(true), two)
  for (const [z, from] of [[front, one], [rear, two]])
    for (const x of [-1, 1]) {
      const pivot = new T.Group(), w = from.clone()
      pivot.position.set(x * (from === two ? 0.93 : 0.88), 0.4, z)
      if (x < 0) pivot.scale.x = -1
      pivot.add(w)
      obj.add(pivot)
      wheels.push({ pivot, w, steer: z > 0 })
    }
  const shadow = blob(group, 4.2, 9)
  let blink = 0
  // The same shape as any other vehicle, for whoever looks over all of them. `bus`
  // means: heavy, long, nobody gets in and nobody pushes it.
  return {
    group, obj, name: 'tow truck', service: 'tow', long: 7.45, wide: 2.2, roof: 2.4, half: 3.75, bus: true, reach: 2.65, girth: 1.12, mass: 6800,
    lamps: [0.7, 0.98, 3.81, 0.9, 0.68, -3.68], braking: false,
    pos: group.position, body: chassis(), axles: [], wheels: [], shadow, preset: 0, hit: null,
    detail() {}, beacon() {}, lights() {},
    update(dt, speed, turn, stopping) {
      for (const { pivot, w, steer } of wheels) {
        w.rotation.x += ((speed * dt) / 0.4)
        if (steer) pivot.rotation.y = turn * 0.45 * (pivot.scale.x < 0 ? 1 : 1)
      }
      blink += dt
      this.braking = !!stopping
      materials.tail.emissive.setHex(stopping ? 0xff1a08 : 0x5a0602)
      const a = Math.max(0, Math.sin(blink * 9)), b = Math.max(0, -Math.sin(blink * 9))
      materials.beacon.emissive.setRGB(0.3 + 2.6 * a, 0.12 + 1.05 * a, 0.02)
      materials.beacon2.emissive.setRGB(0.3 + 2.6 * b, 0.12 + 1.05 * b, 0.02)
    },
    // Both axles stay on the line it follows.
    place(F, R, fy, ry) {
      const yaw = Math.atan2(F.x - R.x, F.z - R.z), long = front - rear
      group.position.set(R.x - Math.sin(yaw) * rear, ry + ((fy - ry) * -rear) / long + 0.008, R.z - Math.cos(yaw) * rear)
      group.rotation.set(0, yaw, 0, 'YXZ')
      alignToRoad(this)
      group.rotation.x = -Math.atan((fy - ry) / long)
      return yaw
    },
  }
}

// What falls off the back.
export function clutter() {
  const cone = () => {
    const g = new T.Group(), red = std(0xf0501c, { roughness: 0.7 }), pale = std(0xf4f2ea, { roughness: 0.5 })
    mesh(new T.ConeGeometry(0.17, 0.62, 20, 1), red, 0, 0.06, 0, true, g)
    mesh(new T.CylinderGeometry(0.075, 0.112, 0.13, 20, 1, true), pale, 0, 0.09, 0, false, g)
    mesh(box(0.44, 0.045, 0.44, 0.02), red, 0, -0.25, 0, true, g)
    return g
  }
  const tyre = () => {
    const g = new T.Group()
    mesh(new T.TorusGeometry(0.27, 0.105, 12, 26).rotateY(Math.PI / 2), std(0x1a1b1d, { roughness: 0.95 }), 0, 0, 0, true, g)
    return g
  }
  const pool = []
  for (let i = 0; i < 12; i++) {
    const kind = i % 3 === 2 ? 'tyre' : 'cone', view = kind === 'tyre' ? tyre() : cone()
    view.visible = false
    scene.add(view)
    pool.push({ kind, view, r: kind === 'tyre' ? 0.37 : 0.27, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, spin: 0, still: true, turn: 0 })
  }
  return pool
}
