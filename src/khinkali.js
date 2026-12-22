import * as T from 'three'
import { brothSpill } from './broth.js'
import { renderer, paint, V, std, clamp, damp } from './engine.js'
const tau = Math.PI * 2
const ease = (x) => x * x * (3 - 2 * x)
const curve = new T.SplineCurve(
  [
    [0, 0.012],
    [0.48, 0.015],
    [0.79, 0.056],
    [0.92, 0.16],
    [0.94, 0.31],
    [0.86, 0.52],
    [0.69, 0.69],
    [0.48, 0.84],
    [0.321, 0.99],
    [0.238, 1.12],
    [0.224, 1.28],
    [0.232, 1.39],
    [0.207, 1.415],
    [0.14, 1.4],
    [0, 1.35],
  ].map(([x, y]) => new T.Vector2(x, y)),
)
// A gathered sheet of dough. The seam spirals and the pleats grow deeper
// where the neck narrows. Cut the same opening in the skin and its lining.
export function dough(bite, n = 288, m = 150) {
  const pts = [],
    rgb = [],
    ix = []
  for (let j = 0; j <= m; j++) {
    const { x: r, y } = curve.getPoint(j / m)
    for (let i = 0; i <= n; i++) {
      const a = (tau * i) / n
      const phi =
        17 * a - 2.9 * y + 0.86 * Math.sin(5 * a + y) + 1.3 * Math.cos(3 * a - y) + 0.12 * Math.sin(13 * a)
      const seam = Math.pow(0.5 + 0.5 * Math.cos(phi), 2.4)
      const fold = Math.sin(Math.PI * clamp((y - 0.06) / 1.42, 0, 1)) ** 1.25
      const rad =
        r * (1 + 0.026 * Math.cos(5 * a - y * 2) + 0.034 * Math.sin(3 * a + y * 4)) +
        Math.min(1, r * 5) * (0.01 + 0.142 * fold) * (0.24 - seam)
      const x = Math.sin(a) * rad + 0.05 * y * y,
        z = rad * Math.cos(a)
      const h = y + 0.039 * Math.sin(3 * a + 0.56) * r * y + 0.016 * Math.sin(6 * a) * y
      const width = 0.49,
        height = 0.265
      const dist = Math.hypot(x / width, (h - 0.563) / height)
      const edge = 1 + 0.035 * Math.cos(28 * x) + 0.042 * Math.sin(h * 33)
      const cut = z > 0.31 && dist < edge
      const adjust = bite && z > 0.31 && Math.abs(dist - edge) < 0.16 ? ((edge - dist) * 0.86) / dist : 0
      const shadow = (0.74 + Math.min(0.26, h * 0.63)) * (1 - 0.33 * seam * fold)
      pts.push(x * (1 + adjust), h + (h - 0.563) * adjust, z)
      rgb.push(shadow, shadow * (0.99 - 0.097 * seam), shadow * (0.94 - 0.19 * seam))
      if (!i || !j || (bite && cut)) continue
      const b = j * (n + 1) + i
      ix.push(b - n - 2, b - n - 1, b, b - n - 2, b, b - 1)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  geo.setIndex(ix)
  geo.computeVertexNormals()
  return geo
}
function cloud() {
  const map = paint(128, 128, (c, w, h) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, '#fff')
    g.addColorStop(0.39, '#ffffff85')
    g.addColorStop(1, '#ffffff00')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
  })
  return map
}
export function dinnerTable(url) {
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-6, 6, 4, -4, 0.05, 60)
  const table = new T.TextureLoader().load(url)
  table.colorSpace = T.SRGBColorSpace
  scene.background = table
  camera.position.set(0, 13, 11)
  camera.lookAt(0, 0, 0)
  const key = new T.DirectionalLight(0xffefd2, 3.05)
  key.position.set(-4, 5, -2)
  const fill = new T.DirectionalLight(0xfff9df, 1.35)
  fill.position.set(3, 2, 4)
  scene.add(key, fill, new T.HemisphereLight(0xffebdb, 0xd5874c, 1.22))
  const white = std(0xf2d3ab, { roughness: 0.265, vertexColors: true, side: T.DoubleSide })
  const soft = cloud(),
    whole = dough(false),
    open = dough(true)
  const liquid = std(0xbf8128, {
    roughness: 0.128,
    metalness: 0.18,
    transparent: true,
    opacity: 0.7,
    depthWrite: false,
  })
  const ball = new T.SphereGeometry(1, 20, 15)
  const add = (parent, geo, mat, x = 0, y = 0, z = 0) => {
    const o = new T.Mesh(geo, mat)
    parent.add(o)
    o.position.set(x, y, z)
    return o
  }
  const drop = (parent, m, x, y, z, a, b = a, c = a) => {
    const o = add(parent, ball, m, x, y, z)
    o.scale.set(a, b, c)
    return o
  }
  const smear = (color, w, h, alpha) => {
    const o = add(
      scene,
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ color, map: soft, transparent: true, opacity: alpha, depthWrite: false }),
    )
    o.rotation.x = -Math.PI / 2
    return o
  }
  const shadow = () => smear(0x461a04, 3.1, 2.8, 0.93)
  const meat = new T.Group()
  const stock = drop(meat, liquid, 0, 0.48, 0.02, 0.765, 0.18, 0.765)
  // Coarsely chopped meat, onions and herbs in a glossy, uneven mound.
  const mince = [
    0x785441, 0x5e4031, 0x8e6547, 0xac815f, 0x644834, 0x624935, 0x785443, 0x855d41, 0x71802d, 0x506023,
    0xd9aa69, 0xa67a57,
  ].map((c) => new T.Color(c))
  const filling = new T.SphereGeometry(1, 104, 64)
  const verts = filling.attributes.position,
    tints = []
  for (let i = 0; i < verts.count; i++) {
    const x = verts.getX(i),
      y = verts.getY(i),
      z = verts.getZ(i)
    const f =
      Math.sin(x * 52 + 3 * Math.sin(16 * y)) * Math.cos(y * 44 + z * 13) + 0.6 * Math.sin(62 * z + 21 * y)
    const w = 1 + 0.052 * f
    verts.setXYZ(i, x * w * 0.685, y * w * 0.25, z * w * 0.69)
    const m = 1 + 0.23 * f + 0.15 * Math.sin(z * 38)
    tints.push(m, m, m)
  }
  filling.computeVertexNormals()
  filling.setAttribute('color', new T.Float32BufferAttribute(tints, 3))
  add(meat, filling, std(0x805039, { vertexColors: true, roughness: 0.51 }), 0, 0.392, 0.03)
  const pepper = std(0x332116)
  const chunk = new T.IcosahedronGeometry(1, 0)
  const morsels = new T.InstancedMesh(chunk, std(0xffffff, { roughness: 0.54 }), 650)
  meat.add(morsels)
  const bit = new T.Object3D()
  for (let i = 0; i < 650; i++) {
    const a = i * 2.39996,
      r = 0.693 * Math.sqrt(i / 650)
    bit.position.set(
      Math.sin(a) * r,
      0.38 + 0.243 * Math.sqrt(1 - (r / 0.693) ** 2) + 0.04 * Math.sin(a * 19),
      Math.cos(a) * r + 0.022,
    )
    bit.scale
      .set(0.033, 0.032, 0.062)
      .multiplyScalar((i % mince.length >= 8 ? 0.61 : 1.06) + 0.32 * Math.cos(a * 4))
    bit.rotation.set(a, 2 * a, 3 * a)
    bit.updateMatrix()
    morsels.setMatrixAt(i, bit.matrix)
    morsels.setColorAt(i, mince[i % mince.length])
  }
  const pieces = [
    [0, 1.27],
    [-1.22, -0.64],
    [1.18, -0.68],
  ].map(([x, z], i) => {
    const group = new T.Group()
    scene.add(group)
    const skin = add(group, whole, white)
    const pos = whole.attributes.position
    for (let j = 0; j < 44; j++) {
      const k = 288 * (23 + ((j * 37 + i * 7) % 69)) + ((j * 83 + i * 31) % 288)
      const u = pos.getX(k),
        v = pos.getY(k),
        w = pos.getZ(k)
      if (w > 0.24 && Math.abs(u) < 0.65) continue
      const dot = add(group, chunk, pepper, u, v, w)
      dot.scale.set(0.009, 0.011, 0.014).multiplyScalar(1 + 0.5 * Math.sin(k))
      dot.rotation.y = k
    }
    group.position.set(x, 0, z)
    group.rotation.y = i * 2
    return { group, skin, x, z, shadow: shadow(), contact: smear(0x421500, 2.51, 2.33, 0.99) }
  })
  const spill = brothSpill(scene)
  // Keep a single bead on the bitten rim while waiting for the sip.
  const bead = drop(scene, liquid, 0, 0, 0, 0.056)
  const lip = V()
  const rim = open.attributes.position
  let nearest = Infinity
  for (let i = 0; i < rim.count; i++) {
    if (rim.getZ(i) < 0.66) continue
    const d = Math.hypot(rim.getX(i), rim.getY(i) - 0.297)
    if (d < nearest) {
      lip.fromBufferAttribute(rim, i)
      nearest = d
    }
  }
  const steam = Array.from({ length: 28 }, () => {
    const o = new T.Sprite(
      new T.SpriteMaterial({ map: soft, color: 0xfff6e5, transparent: true, depthWrite: false }),
    )
    scene.add(o)
    return o
  })
  const target = V(),
    center = V()
  let lift = 0,
    tilt = 0,
    last = -1
  return {
    draw(dt, t, index, phase, sip, elapsed, result) {
      const spilling = phase === 'finish' && result !== 'clean'
      const flinch = spilling ? Math.sin(Math.min(1, elapsed / 0.56) * Math.PI) : 0
      const a = innerWidth / innerHeight,
        span = Math.min(13.8, a * 7.76)
      camera.left = -span / 2
      camera.right = span / 2
      camera.top = span / (a * 2)
      camera.bottom = -camera.top
      camera.updateProjectionMatrix()
      table.repeat.set(span / 13.8, span / a / 7.76)
      table.offset.set(0.5 - table.repeat.x / 2, 0.5 - table.repeat.y / 2)
      if (index !== last) {
        last = index
        lift = tilt = 0
        pieces[index].group.add(meat)
      }
      lift = damp(lift, phase === 'plate' ? 0 : 1, 6, dt)
      tilt = damp(tilt, phase === 'plate' ? 0 : phase === 'lift' ? 0.4 : 0.91 - sip * 0.42, 8, dt)
      const bitten = phase !== 'plate' && phase !== 'lift'
      meat.visible = bitten
      const finish = phase === 'finish' ? ease(clamp((elapsed - (spilling ? 0.66 : 0.24)) * 1.65, 0, 1)) : 0
      const size = Math.min(1, span / 8.4)
      for (const [i, item] of pieces.entries()) {
        const { group, skin, shadow, contact, x, z } = item
        const h = index === i ? lift : 0
        const k = i === index ? 1 - finish : 1
        group.visible = shadow.visible = contact.visible = i >= index && k > 0
        if (!group.visible) continue
        skin.geometry = i === index && bitten ? open : whole
        group.position.set(
          x * (1 - h) + h * 0.055 * Math.sin(t * 3),
          h * (1.64 + 0.21 * flinch),
          z * (1 - h) + h * ((2.22 - 0.47 * flinch) * size + finish * 3.34),
        )
        const growth = (1 + 1.12 * h) * size
        group.scale.setScalar((i === index ? growth : 1) * k)
        group.scale.y *= 1 + h * 0.026 * Math.sin(5 * t)
        group.rotation.set(
          i === index ? -tilt : 0,
          i === index ? 0.1 * Math.sin(t * 2) * h : 2 * i,
          h * (0.083 * Math.sin(t * 1.75) + 0.12 * flinch * (result === 'early' ? 1 : -1)),
        )
        shadow.position.set(group.position.x + 0.175 + h * 0.81, 0.003, z + 0.18)
        shadow.material.opacity = 0.99 - 0.69 * h
        contact.position.set(x, 0.011, z)
        contact.material.opacity = 1 - h
      }
      const current = pieces[index].group
      const remaining = spilling ? (result === 'early' ? 0.95 : 0.45) * (1 - ease(clamp(elapsed * 1.8, 0, 1))) : 1 - sip
      stock.scale.y = 0.152 * remaining + 0.052
      stock.position.y = 0.237 + 0.25 * remaining + 0.021 * Math.sin(t * 7)
      stock.rotation.x = 0.055 * Math.sin(t * 3.4)
      stock.rotation.z = 0.062 * Math.sin(t * 6.7)
      current.updateMatrixWorld(true)
      target.copy(lip).applyMatrix4(current.matrixWorld)
      bead.visible = phase === 'sip'
      bead.position.copy(target)
      bead.scale.set(0.054, 0.081 + Math.sin(t * 8) * 0.027, 0.054).multiplyScalar(size * remaining)
      const landed = spill.draw(target, index, elapsed, spilling ? result : null, size)
      for (const [i, o] of steam.entries()) {
        const f = (t * 0.58 + i * 0.168) % 1
        const j = index + (i % (3 - index))
        center.copy(pieces[j].group.position)
        const s = j === index ? lift : 0
        o.position
          .copy(center)
          .add(
            V(0.49 * Math.sin(i) + 0.24 * Math.cos(t * 2 + f * 4 + i), 0.6 + s + f * 2.18, -0.15 - f * 0.47),
          )
        o.material.opacity = (1 - finish) * Math.sin(f * Math.PI) * 0.162
        o.scale.set(0.25 + f * 0.54, 1 + f * 0.64, 1)
      }
      renderer.render(scene, camera)
      return landed
    },
    dispose() {
      const resources = new Set([whole, open, soft, table, morsels, spill.drops])
      scene.traverse((o) => {
        if (o.geometry && !o.isSprite) resources.add(o.geometry)
        if (o.material) resources.add(o.material)
      })
      for (const r of resources) r.dispose()
    },
  }
}
