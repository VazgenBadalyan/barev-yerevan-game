import * as T from 'three'
import { scene, box, cyl, mesh, orb, PI, TAU, paint, std, shade } from './engine.js'
import { hayat, yardLevel } from './hayatPlan.js'

// Close-up of a copper srjep and gata on the café ledge.
// Leave the player where they ordered. Walking cancels this shot.
const foam = [],
  steam = []
function pot(x, y, z) {
  const copper = std(0xc97944, { metalness: 0.58, roughness: 0.32 })
  const profile = [
    [0, 0],
    [0.076, 0],
    [0.082, 0.012],
    [0.088, 0.049],
    [0.084, 0.074],
    [0.067, 0.105],
    [0.057, 0.142],
    [0.064, 0.159],
    [0.067, 0.165],
    [0.062, 0.166],
    [0.059, 0.16],
    [0.052, 0.142],
    [0.052, 0.084],
    [0, 0.084],
  ]
  const body = new T.LatheGeometry(
    profile.map(([r, h]) => new T.Vector2(r, h)),
    36,
  )
  mesh(body, copper, x, y, z)
  for (const h of [0.011, 0.022, 0.058, 0.069, 0.163]) {
    const r = h > 0.1 ? 0.066 : h > 0.03 ? 0.087 : 0.083
    mesh(new T.TorusGeometry(r, 0.002, 5, 32), copper, x, y + h, z).rotation.x = PI / 2
  }
  for (let i = 0; i < 26; i++) {
    const a = (TAU * i) / 26
    box(
      0x793415,
      x + 0.088 * Math.cos(a),
      y + 0.042,
      z + 0.088 * Math.sin(a),
      0.002,
      0.012,
      0.012,
      null,
      PI / 4,
      -a,
    )
  }
  cyl(0xc3884b, x - 0.126, y + 0.122, z, 0.009, 0.142, 0, 0, 1.248)
  cyl(0x553223, x - 0.267, y + 0.171, z, 0.02, 0.191, 0, 0, 1.248)
  cyl(0xe5b060, x - 0.192, y + 0.145, z, 0.022, 0.01, 0, 0, 1.248)
  cyl(0x3c1b10, x, y + 0.146, z, 0.055, 0.006)
  const bubbles = new T.InstancedMesh(new T.SphereGeometry(1, 7, 5), std(0xb36636), 83)
  const mat = new T.Matrix4()
  for (let j = 0; j < 83; j++) {
    const a = 2.399 * j,
      r = j < 55 ? 0.047 + Math.sin(j) * 0.003 : Math.sqrt(j - 54) * 0.008
    const size = 0.00195 + 0.0031 * Math.abs(Math.sin(1.144 * j))
    mat.makeScale(size, size * 0.87, size)
    mat.setPosition(r * Math.cos(a), 0.002 * Math.cos(a * 4), r * Math.sin(a))
    bubbles.setMatrixAt(j, mat)
    bubbles.setColorAt(j, new T.Color([0xeab56c, 0xffe2a9, 0x95522d][j % 3]))
  }
  bubbles.position.set(x, y + 0.149, z)
  scene.add(bubbles)
  foam.push([bubbles, y + 0.149])
}

function gata(x, y, z) {
  cyl(0xffefd8, x, y + 0.007, z, 0.158, 0.013)
  cyl(0x38625f, x, y + 0.015, z, 0.153, 0.007)
  cyl(0xfce9cf, x, y + 0.02, z, 0.146, 0.007)
  for (let j = 0; j < 3; j++) {
    const v = z - 0.061 + j * 0.063,
      u = x + 0.013 * Math.sin(j * 3.77)
    box(0xde9142, u, y + 0.05, v, 0.148, 0.047, 0.061)
    box(0xf6d187, u, y + 0.048, v + 0.031, 0.144, 0.035, 0.003)
    box(0xd29b4d, u, y + 0.047, v + 0.033, 0.144, 0.011, 0.002)
    orb(0xcf7627, u, y + 0.073, v, 0.152, 0.018, 0.064)
    for (let k = 0; k < 6; k++)
      box(0x884522, u - 0.054 + k * 0.021, y + 0.081, v, 0.003, 0.003, 0.035, null, 0, 0.51)
  }
  shade(x, y, z, 0.422, 0.34)
}

export function coffeeTray() {
  const x = 0.77,
    y = 1.087,
    z = -13.879
  foam.length = steam.length = 0
  const sand = paint(256, 128, (c) => {
    c.fillStyle = '#d49b55'
    c.fillRect(0, 0, 256, 128)
    for (let j = 0; j < 10398; j++) {
      c.fillStyle = j % 3 ? '#ffe19788' : '#7c391d66'
      c.fillRect(Math.random() * 256, Math.random() * 128, 1.4, 1.4)
    }
  })
  box(0x543629, x, y + 0.038, z, 0.639, 0.096, 0.413)
  box(std(0xffffff, { map: sand }), x, y + 0.094, z, 0.607, 0.036, 0.387)
  for (const side of [-1, 1]) {
    box(0xd19642, x + side * 0.313, y + 0.096, z, 0.019, 0.048, 0.419)
    box(0xd19642, x, y + 0.096, z + side * 0.203, 0.641, 0.048, 0.019)
  }
  const steamMap = paint(128, 256, (c) => {
    const grad = c.createRadialGradient(64, 158, 0, 64, 158, 64)
    grad.addColorStop(0, '#fff5ea99')
    grad.addColorStop(1, '#ffefde00')
    c.scale(1, 1.5)
    c.translate(0, -65)
    c.fillStyle = grad
    c.fillRect(0, 65, 128, 176)
  })
  const vapour = new T.MeshBasicMaterial({ map: steamMap, transparent: true, depthWrite: false })
  const cloud = new T.PlaneGeometry(1, 1)
  for (const [u, v] of [
    [x + 0.153, z - 0.061],
    [x - 0.087, z + 0.063],
  ]) {
    pot(u, y + 0.096, v)
    for (let i = 0; i < 4; i++) steam.push([mesh(cloud, vapour, u, y + 0.25, v, false), u, i * 0.25])
  }
  gata(1.374, y, -13.811)
}

export function brew(t) {
  for (const [b, y] of foam) b.position.y = y + 0.0014 * Math.sin(t * 6.1)
  for (const [v, x, phase] of steam) {
    const a = (phase + t * 0.64) % 1
    v.position.x = x + Math.sin(7 * a + t) * 0.026
    v.position.y = 1.324 + a * 0.191
    const w = 0.096 * Math.sin(a * PI)
    v.scale.set(w * 0.68, w * 1.74, 1)
  }
}

export function serving(camera, age, dish) {
  const f = 0.5 - 0.5 * Math.cos((age * PI) / 3.85),
    sweet = dish === 1
  const focus = sweet ? 1.395 : 0.919
  const eye = hayat.world(focus + (sweet ? 0.37 : 0.52) - 0.37 * f, -13.232 - 0.063 * f)
  const target = hayat.world(focus + 0.107 * f, -13.833)
  camera.position.set(eye.x, yardLevel + 1.613 + 0.138 * f, eye.z)
  camera.lookAt(target.x, yardLevel + (sweet ? 1.169 : 1.25), target.z)
  camera.fov = 42 - 4 * f
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
}
