// What moves by itself in the workshop: the kiln with its lid, its glow and its dial, and
// the potter's wheel.
import * as T from 'three'
import { phone } from './engine.js'
import { cardAt } from './brutentsPictures.js'

const { PI, sin, cos, max, min, round, hypot, sqrt, abs } = Math
const TAU = PI * 2
const v2 = ([x, y]) => new T.Vector2(x, y)
const lathe = (points, n = phone ? 24 : 44) => new T.LatheGeometry(points.map(v2), n)

// Ordinary surfaces, lit by the lamps of the scene, because these things turn and open.
function skins(sheetMap) {
  const make = (o) => new T.MeshStandardMaterial(o)
  const brick = make({ color: 0xf0e2c4, roughness: 1, vertexColors: true, emissive: 0xff6a1a, emissiveIntensity: 0 })
  // Hot in the depth, where the shape is painted darker, cooler at the rim and the lid.
  brick.onBeforeCompile = (s) => (s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= mix(1.5, .3, smoothstep(.45, .98, vColor.g));'))
  brick.customProgramCacheKey = () => 'kiln brick'
  return {
    steel: make({ color: 0xc3c8cc, metalness: 1, roughness: 0.3 }),
    dull: make({ color: 0x8d949a, metalness: 0.7, roughness: 0.48 }),
    blue: make({ color: 0x8b9ca9, roughness: 0.42, metalness: 0.15 }),
    brick,
    dark: make({ color: 0x23262a, roughness: 0.6 }),
    pale: make({ color: 0xc9c5b4, roughness: 0.5 }),
    board: make({ color: 0xe6dfd2, roughness: 1, emissive: 0xff6a1a, emissiveIntensity: 0 }),
    wire: make({ color: 0x4a4038, roughness: 0.7, emissive: 0xff4a0c, emissiveIntensity: 0 }),
    sheet: make({ map: sheetMap, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -4 }),
  }
}
const mesh = (parent, g, m, x = 0, y = 0, z = 0, turn = {}) => {
  const o = new T.Mesh(g, m)
  o.position.set(x, y, z)
  o.rotation.set(turn.rx ?? 0, turn.ry ?? 0, turn.rz ?? 0, 'YXZ')
  o.castShadow = o.receiveShadow = true
  parent.add(o)
  return o
}
const card = (w, h, name) => {
  const g = new T.PlaneGeometry(w, h), [u, v, a, b] = cardAt(name), q = g.attributes.uv
  for (let i = 0; i < q.count; i++) q.setXY(i, u + q.getX(i) * a, v + q.getY(i) * b)
  return g
}
// A shape gets darker towards the bottom of the chamber.
function shaded(g, shade) {
  const p = g.attributes.position, c = new Float32Array(p.count * 3)
  for (let i = 0; i < p.count; i++) c.fill(shade(p.getX(i), p.getY(i), p.getZ(i)), i * 3, i * 3 + 3)
  g.setAttribute('color', new T.BufferAttribute(c, 3))
  return g
}
// Many still parts of one surface become one mesh.
function joined(group) {
  const byLook = new Map()
  for (const o of group.children) {
    if (!o.isMesh) continue
    const key = o.material.uuid + o.castShadow
    if (!byLook.has(key)) byLook.set(key, [])
    byLook.get(key).push(o)
  }
  for (const list of byLook.values()) {
    const p = [], n = [], uv = [], c = []
    for (const o of list) {
      const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry
      o.updateMatrix()
      g.applyMatrix4(o.matrix)
      const { position, normal, uv: map, color } = g.attributes
      for (let i = 0; i < position.count; i++) {
        p.push(position.getX(i), position.getY(i), position.getZ(i))
        n.push(normal.getX(i), normal.getY(i), normal.getZ(i))
        uv.push(map?.getX(i) ?? 0, map?.getY(i) ?? 0)
        if (color) c.push(color.getX(i), color.getY(i), color.getZ(i))
        else c.push(1, 1, 1)
      }
      o.removeFromParent()
      o.geometry.dispose()
      if (g !== o.geometry) g.dispose()
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(n, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3))
    const o = mesh(group, g, list[0].material)
    o.castShadow = list[0].castShadow
  }
  return group
}

// The top of the brick: round outside, where the steel holds it, with twelve sides inside.
function collar(inner, outer, y) {
  const n = 48, p = [], q = [], idx = [], side = PI / 6
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * TAU, off = ((((a - side / 2) % side) + side) % side) - side / 2, r = (inner * cos(side / 2)) / cos(off)
    for (const [d, h, up] of [[r, y, 1], [outer - 0.006, y, 1], [outer, y - 0.005, 0.3], [outer, y - 0.03, 0]]) {
      p.push(sin(a) * d, h, cos(a) * d)
      q.push(sin(a) * (1 - up), up, cos(a) * (1 - up))
    }
  }
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) {
    const a = i * 4 + k, b = a + 4
    idx.push(a, a + 1, b, b, a + 1, b + 1)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(q, 3))
  g.setIndex(idx)
  return g
}

// spot: the middle of the kiln, y is the floor of its chamber.
const ember = new T.Color(0x5a2410)
export function kilnAt(parent, spot, dialSpot, sheetMap) {
  const m = skins(sheetMap), group = new T.Group(), rim = 0.86, R = 0.43
  group.position.set(spot.x, 0, spot.z)
  group.name = 'kiln'
  parent.add(group)

  function body(x, z, r, h, main) {
    const g = new T.Group(), ring = (y) => [[r, y - 0.012], [r + 0.005, y - 0.009], [r + 0.005, y + 0.009], [r, y + 0.012]], k = r / R
    group.add(g)
    g.position.set(x, 0, z)
    mesh(g, lathe([[r * 0.9, 0.1], [r, 0.11], ...ring(0.2), ...ring(h * 0.62), ...ring(h - 0.05), [r, h - 0.02], [r - 0.004, h - 0.012]]), m.steel)
    for (let i = 0; i < 4; i++) {
      const a = PI / 4 + (i * PI) / 2
      mesh(g, new T.CylinderGeometry(0.018, 0.018, 0.12, 8), m.dark, cos(a) * r * 0.8, 0.06, sin(a) * r * 0.8)
    }
    // The seam where the sheet of steel closes, with its clips.
    mesh(g, new T.BoxGeometry(0.05, h - 0.18, 0.008), m.steel, sin(2.3) * (r + 0.002), h * 0.55, cos(2.3) * (r + 0.002), { ry: 2.3 })
    for (const y of [0.32, h * 0.72]) mesh(g, new T.BoxGeometry(0.075, 0.022, 0.018), m.dull, sin(2.3) * (r + 0.008), y, cos(2.3) * (r + 0.008), { ry: 2.3 })
    // The housing of the hinge behind it, with slots for the air.
    mesh(g, new T.BoxGeometry(0.23, h * 0.72, 0.16), m.dull, 0, h * 0.56, r + 0.07)
    for (let i = 0; i < 6; i++) mesh(g, new T.BoxGeometry(0.004, 0.006, 0.09), m.dark, main ? 0.117 : -0.117, h * 0.42 + i * 0.022, r + 0.07)
    joined(g)
    // The lid turns about the top of the housing.
    const lid = new T.Group(), mid = -(r + 0.05), wide = r + 0.006
    lid.position.set(0, h + 0.004, r + 0.05)
    g.add(lid)
    mesh(lid, lathe([[wide, 0], [wide, 0.012], [wide - 0.002, 0.014], [wide - 0.002, 0.094], [wide, 0.096], [wide, 0.106], [wide - 0.01, 0.112], [0, 0.114]]), m.steel, 0, 0, mid)
    if (main) {
      // Fire brick below, seen when it is open.
      mesh(lid, shaded(lathe([[0, -0.014], [r * 0.68, -0.014], [r * 0.7, 0.0005], [wide - 0.006, 0.0005]]), () => 0.96), m.brick, 0, 0, mid)
      const half = (q) => r * 0.66 * sqrt(max(0, 1 - (q / 3.72) ** 2))
      for (let i = -3; i <= 3; i++) mesh(lid, new T.BoxGeometry(half(i) * 2, 0.0012, 0.0022), m.dull, 0, -0.0146, mid + i * r * 0.18)
      // Bricks lie in a bond: every second row is moved by half a brick.
      for (let i = -4; i < 4; i++) for (let q = -3; q <= 3; q++) {
        const x = (q + (i % 2 ? 0.5 : 0)) * r * 0.42
        if (abs(x) < half(i + (i < 0 ? 0.15 : 0.85)) - 0.02) mesh(lid, new T.BoxGeometry(0.0022, 0.0012, r * 0.18 - 0.002), m.dull, x, -0.0146, mid + (i + 0.5) * r * 0.18)
      }
    }
    // The arm: a strong flat bow of blue-grey steel, from the hinge over the lid to the handle.
    const bow = new T.Shape(), way = new T.CatmullRomCurve3([[0.1, -0.05], [0.02, 0.1], [-0.16, 0.215], [-0.42, 0.255], [-0.68, 0.225], [-0.88, 0.15], [-0.965, 0.1]].map(([z, y]) => new T.Vector3(z * ((r + 0.05) / 0.48), y * k, 0))).getPoints(phone ? 14 : 26)
    const edge = (s) => way.map((p, i) => {
      const a = way[max(0, i - 1)], b = way[min(way.length - 1, i + 1)], l = hypot(b.x - a.x, b.y - a.y), w = s * (0.045 - 0.012 * (i / way.length))
      return new T.Vector2(p.x - ((b.y - a.y) / l) * w, p.y + ((b.x - a.x) / l) * w)
    })
    bow.setFromPoints([...edge(1), ...edge(-1).reverse()])
    mesh(lid, new T.ExtrudeGeometry(bow, { depth: 0.045, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 1, curveSegments: 4 }), m.blue, 0.0225, 0, 0, { ry: -PI / 2 })
    for (const [z, y] of [[-0.3, 0.17], [-0.62, 0.16]]) mesh(lid, new T.CylinderGeometry(0.012, 0.012, 0.11, 8), m.steel, 0, y * k - 0.01, z * k)
    mesh(lid, card(0.16, 0.07, 'warn'), m.sheet, sin(PI - 0.5) * (wide + 0.001), 0.055, mid + cos(PI - 0.5) * (wide + 0.001), { ry: PI - 0.5 })
    const handle = new T.Object3D()
    handle.position.set(0, 0.095 * k, -0.965 * ((r + 0.05) / 0.48) - 0.02)
    mesh(lid, new T.SphereGeometry(0.02, 14, 10), m.steel, ...handle.position)
    joined(lid)
    lid.add(handle)
    return { lid, handle }
  }
  const { lid, handle } = body(0, 0, R, rim, true)
  // Two others behind it, closed.
  body(-0.42, 1.42, 0.35, 0.78, false)
  body(0.62, 1.44, 0.35, 0.72, false)

  // The chamber: white fire brick in twelve flat sides, with grooves for the wire.
  const inside = new T.Group(), wall = [[0.312, rim], [0.306, rim - 0.006]], bottom = spot.y - 0.045
  group.add(inside)
  for (let i = 0; i < 5; i++) {
    const y = rim - 0.06 - i * 0.068
    wall.push([0.304, y + 0.014], [0.322, y + 0.01], [0.322, y - 0.01], [0.304, y - 0.014])
  }
  wall.push([0.302, bottom], [0, bottom])
  const inner = lathe(wall, 12).toNonIndexed()
  inner.computeVertexNormals()
  mesh(inside, shaded(inner, (x, y, z) => {
    const r = hypot(x, z), deep = (rim - y) / (rim - bottom)
    return r > 0.303 && y > rim - 0.02 ? 1 : r > 0.31 ? 0.24 : max(0.34, 0.92 - 0.5 * deep)
  }), m.brick, 0, 0, 0, { ry: PI / 12 })
  mesh(inside, shaded(collar(0.312, R - 0.0065, rim), () => 1), m.brick)
  for (let i = 0; i < 5; i++) mesh(inside, new T.TorusGeometry(0.314, 0.0045, 4, 12), m.wire, 0, rim - 0.06 - i * 0.068, 0, { rx: PI / 2 })
  // Joints on the rim.
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU
    mesh(inside, new T.BoxGeometry(0.0025, 0.0015, 0.108), m.dull, sin(a) * 0.364, rim + 0.0003, cos(a) * 0.364, { ry: a })
  }
  // A round board on three feet: here the piece stands.
  mesh(inside, lathe([[0.25, spot.y - 0.014], [0.254, spot.y - 0.012], [0.254, spot.y - 0.002], [0.25, spot.y], [0, spot.y]]), m.board)
  mesh(inside, new T.CylinderGeometry(0.03, 0.03, 0.2, 14, 1, true), m.steel, 0.47, rim - 0.06, -0.12)
  mesh(inside, new T.CylinderGeometry(0.03, 0.03, 0.46, 14, 1, true), m.steel, 0.47, 0.4, -0.12)
  for (const o of inside.children) o.castShadow = false
  joined(inside)
  // The glow that comes out between body and lid.
  const seam = new T.Mesh(new T.CylinderGeometry(R + 0.002, R + 0.002, 0.007, 40, 1, true), new T.MeshBasicMaterial({ color: 0x000000, blending: T.AdditiveBlending, transparent: true, depthWrite: false }))
  seam.position.y = rim + 0.003
  group.add(seam)

  // ------------------------------------------------------------ the box with the dial
  const box = new T.Group()
  box.position.set(dialSpot.x, dialSpot.y, dialSpot.z)
  box.rotation.y = PI / 2
  parent.add(box)
  mesh(box, new T.BoxGeometry(0.22, 0.32, 0.1), m.pale, 0, 0, -0.03)
  mesh(box, new T.BoxGeometry(0.2, 0.3, 0.012), m.pale, 0, 0, 0.026)
  mesh(box, new T.BoxGeometry(0.13, 0.06, 0.006), m.dark, 0, 0.095, 0.033)
  // Marks round the knob: every fifty degrees, a longer one every 250.
  for (let i = 0; i <= 25; i++) {
    const a = -2.35 + (i / 25) * 4.7, long = i % 5 ? 0.007 : 0.013
    mesh(box, new T.BoxGeometry(0.0018, long, 0.001), m.dark, sin(a) * 0.066, -0.045 + cos(a) * 0.066, 0.0328, { rz: -a })
  }
  joined(box)
  const face = document.createElement('canvas')
  face.width = 256
  face.height = 112
  const pen = face.getContext('2d'), digits = new T.CanvasTexture(face)
  digits.colorSpace = T.SRGBColorSpace
  mesh(box, new T.PlaneGeometry(0.118, 0.05), new T.MeshBasicMaterial({ map: digits, toneMapped: false }), 0, 0.095, 0.0385).castShadow = false
  const knob = new T.Group()
  knob.position.set(0, -0.045, 0.033)
  box.add(knob)
  mesh(knob, lathe([[0.05, 0], [0.05, 0.006], [0.036, 0.01], [0.034, 0.034], [0.03, 0.038], [0, 0.038]], 26), m.dark, 0, 0, 0, { rx: PI / 2 })
  mesh(knob, new T.BoxGeometry(0.004, 0.028, 0.002), m.board, 0, 0.02, 0.0388)
  const lamp = mesh(box, new T.SphereGeometry(0.007, 10, 8), new T.MeshStandardMaterial({ color: 0x5a1a10, emissive: 0xff3a14, emissiveIntensity: 0 }), 0.085, 0.13, 0.033)

  let shown = null, hot = 0
  const self = {
    group, handle, knob, box, skins: m, open: 0,
    stand: { x: spot.x, z: spot.z - 0.73, yaw: PI },
    inside: { x: spot.x, y: spot.y, z: spot.z },
    // 0 shut, 1 wide open.
    lid(open) {
      self.open = min(1, max(0, open))
      lid.rotation.x = self.open * 1.2
      seam.visible = self.open < 0.02
    },
    // 0 cold, 1 as bright as 1250 degrees.
    heat(share) {
      hot = share
      // Brick that glows gives its own light, and hardly shows that of the room.
      m.brick.emissiveIntensity = share ** 1.6 * 1.5
      m.brick.color.set(0xf0e2c4).lerp(ember, 0.86 * min(1, share * 1.5))
      m.board.emissiveIntensity = share ** 1.6 * 1.1
      m.wire.emissiveIntensity = share ** 1.4 * 3.4
      seam.material.color.setRGB(1.6, 0.42, 0.07).multiplyScalar(share ** 1.5)
      lamp.material.emissiveIntensity = share > 0.01 ? 3 : 0
    },
    get hot() {
      return hot
    },
    dial(degrees) {
      const d = round(degrees)
      if (d === shown) return
      shown = d
      knob.rotation.z = 2.35 - (min(1250, max(0, d)) / 1250) * 4.7
      pen.shadowBlur = 0
      pen.fillStyle = '#170706'
      pen.fillRect(0, 0, 256, 112)
      pen.font = '700 84px "Menlo","Consolas",monospace'
      pen.textAlign = 'right'
      pen.textBaseline = 'middle'
      pen.shadowColor = '#ff3b1c'
      pen.shadowBlur = 12
      pen.fillStyle = '#ff5a34'
      pen.fillText(String(d), 208, 60)
      pen.font = '700 40px sans-serif'
      pen.fillText('°', 236, 40)
      digits.needsUpdate = true
    },
  }
  // The sun never comes into this corner: no shadows to draw.
  for (const part of [group, box]) part.traverse((o) => (o.castShadow = false))
  self.lid(0)
  self.heat(0)
  self.dial(20)
  return self
}

// spot: the middle of the wheel head, y is its top.
export function wheelAt(parent, spot) {
  const steel = new T.MeshStandardMaterial({ color: 0xaeb4b6, metalness: 0.75, roughness: 0.38 }), head = new T.Group(), plate = new T.Group()
  head.position.set(spot.x, spot.y, spot.z)
  head.name = 'wheel head'
  parent.add(head)
  head.add(plate)
  // Fine rings turned into the metal, so that one sees it run.
  const rings = [[0.02, -0.03], [0.02, -0.014], [0.138, -0.014], [0.14, -0.012], [0.14, -0.002], [0.138, 0]]
  for (let i = 0; i < 6; i++) rings.push([0.13 - i * 0.02, 0], [0.1285 - i * 0.02, -0.0008], [0.127 - i * 0.02, 0])
  rings.push([0, 0])
  mesh(plate, lathe(rings), steel)
  // Traces of clay that are not quite round, and two holes for pins.
  const film = new T.MeshStandardMaterial({ color: 0x9c9994, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -4 }), smear = new T.Shape(), hole = new T.Path()
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * TAU, r = 0.098 + 0.009 * sin(a * 3 + 1) + 0.006 * sin(a * 7)
    i ? smear.lineTo(cos(a) * r, sin(a) * r) : smear.moveTo(cos(a) * r, sin(a) * r)
  }
  for (let i = 0; i <= 30; i++) {
    const a = -(i / 30) * TAU, r = 0.064 + 0.006 * sin(a * 2 + 2)
    i ? hole.lineTo(cos(a) * r, sin(a) * r) : hole.moveTo(cos(a) * r, sin(a) * r)
  }
  smear.holes.push(hole)
  mesh(plate, new T.ShapeGeometry(smear), film, 0, 0.0004, 0, { rx: -PI / 2 }).castShadow = false
  const pins = new T.MeshStandardMaterial({ color: 0x1b1c1e, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -8 })
  for (const s of [-1, 1]) mesh(plate, new T.CircleGeometry(0.005, 10), pins, s * 0.108, 0.0005, 0, { rx: -PI / 2 }).castShadow = false
  joined(plate)
  let speed = 0
  return {
    head, steel,
    turn: (turns) => (speed = turns),
    get speed() {
      return speed
    },
    update(dt) {
      if (speed) head.rotation.y = (head.rotation.y - speed * TAU * dt) % TAU
    },
  }
}
