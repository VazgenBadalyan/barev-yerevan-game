import * as T from 'three'
import { scene, paint } from './engine.js'
import { avenuePoint, avenueAngle } from './northPlan.js'
import { portals, floorY } from './tashirPlan.js'

// A single shaft straddles both render layers. The cabin, gates and floor
// indicator take their pose from the same ride frame as the camera.
export function glassLift() {
  const centre = avenuePoint(0, portals.find((q) => q.lift).v)
  const shaft = new T.Group()
  shaft.position.set(centre.x, 0, centre.z)
  shaft.rotation.y = -avenueAngle
  shaft.name = 'Տաշիր Սթրիթ · Վերելակ'
  scene.add(shaft)
  const dark = 0x272a2d,
    trim = 0xb79258,
    brass = 0xeacc8c,
    steel = 0x656c73,
    wood = 0x724435
  // Soft pools of ceiling light, bevels and fine variation across the brushed trim.
  const finish = paint(512, 512, (c) => {
    const glow = c.createLinearGradient(0, 0, 56, 512)
    for (const [t, v] of [
      [0, '#b3a99e'],
      [0.16, '#fffdee'],
      [0.51, '#dfdfdf'],
      [0.92, '#bdbabc'],
      [1, '#8a8584'],
    ])
      glow.addColorStop(t, v)
    c.fillStyle = glow
    c.fillRect(0, 0, 512, 512)
    const sheen = c.createLinearGradient(0, 0, 512, 0)
    for (const [t, v] of [
      [0, '#0006'],
      [0.06, '#0000'],
      [0.38, '#fff2'],
      [0.49, '#0001'],
      [0.89, '#fff1'],
      [1, '#0005'],
    ])
      sheen.addColorStop(t, v)
    c.fillStyle = sheen
    c.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 512; i++) {
      c.fillStyle = i % 4 ? '#ffe2c209' : '#251f200a'
      c.fillRect(i, 0, 1, 512)
    }
    c.lineWidth = 2
    c.strokeStyle = '#ffffff5f'
    c.strokeRect(1, 1, 510, 510)
  })
  const material = new T.MeshBasicMaterial({ toneMapped: false, map: finish })
  const glass = new T.MeshBasicMaterial({
    color: 0x8dd6ec,
    transparent: true,
    opacity: 0.127,
    depthWrite: false,
  })
  const cube = new T.BoxGeometry(),
    plane = new T.PlaneGeometry()
  function assembly(parent, draw) {
    const group = new T.Group()
    parent.add(group)
    const parts = []
    draw((...a) => parts.push(a))
    for (const m of [material, glass]) {
      const pack = parts.filter(([c]) => (c === glass) === (m === glass))
      if (!pack.length) continue
      const batch = new T.InstancedMesh(cube, m, pack.length)
      pack.forEach(([c, x, y, z, w, h, d], i) => {
        batch.setMatrixAt(i, new T.Matrix4().makeScale(w, h, d).setPosition(x, y, z))
        if (m !== glass) batch.setColorAt(i, new T.Color(c))
      })
      group.add(batch)
    }
    return group
  }
  function lettering(group, words, y, z, w, h, a = 0, ink = '#f8d494') {
    const map = paint(768, 128, (c) => {
      c.fillStyle = '#191d22'
      c.fillRect(0, 0, 768, 128)
      c.fillStyle = ink
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.font = '700 64px "Inter Variable", "Noto Sans Armenian", sans-serif'
      c.fillText(words, 384, 67, 695)
    })
    const plate = new T.Mesh(plane, new T.MeshBasicMaterial({ map, toneMapped: false }))
    plate.scale.set(w, h, 1)
    plate.rotation.y = a
    plate.position.set(0, y, z)
    group.add(plate)
    return plate
  }
  const signs = ['ՏԱՇԻՐ   •   −1', '↑   1    ԹՈՒՄԱՆՅԱՆ']
  const sides = [-1, 1]
  const gates = []
  for (const [i, y] of [0, floorY].entries()) {
    const level = assembly(shaft, (b) => {
      for (const k of sides) {
        b(dark, 1.735 * k, 1.61, 0, 0.086, 3.22, 0.238)
        b(glass, 1.784 * k, 1.58, 0, 0.047, 3.19, 3.132)
        for (const z of [-1.565, 0, 1.565]) {
          b(steel, k * 1.763, 1.6, z, 0.163, 3.31, 0.124)
          b(brass, k * 1.852, 1.6, z, 0.024, 3.31, 0.043)
        }
        b(dark, k * 1.315, 1.47, 1.573, 0.941, 2.94, 0.109)
        b(trim, k * 0.914, 1.38, 1.644, 0.082, 2.76, 0.104)
        b(brass, k * 1.685, 1.37, 1.64, 0.034, 2.74, 0.04)
        b(steel, k * 1.302, 1.329, 1.653, 0.223, 0.477, 0.047)
        b(dark, k * 1.302, 1.341, 1.68, 0.109, 0.152, 0.027)
        b(brass, k * 1.302, 1.34, 1.698, 0.055, 0.049, 0.021)
        for (let j = 0; j < 6; j++) b(wood, k * (1.013 + j * 0.098), 1.196, -1.508, 0.061, 2.392, 0.074)
      }
      b(glass, 0, 1.54, -1.583, 3.42, 3.13, 0.044)
      b(dark, 0, 2.932, 1.585, 3.64, 0.638, 0.178)
      b(dark, 0, 2.925, -1.585, 3.64, 0.64, 0.178)
      if (i === 0) b(dark, 0, 3.309, 0, 3.85, 0.236, 3.61)
      b(brass, 0, 3.21, 1.799, 3.81, 0.036, 0.028)
      b(steel, 0, 0.012, 1.581, 3.611, 0.019, 0.256)
    })
    level.position.y = y
    lettering(level, signs[i], 2.911, 1.681, 2.981, 0.483)
    lettering(level, signs[i], 2.911, -1.681, 2.981, 0.483, Math.PI)
    for (const k of sides) {
      const door = assembly(level, (b) => {
        b(glass, 0, 1.28, 1.478, 0.866, 2.57, 0.043)
        for (const s of sides) {
          b(steel, s * 0.405, 1.287, 1.472, 0.052, 2.574, 0.087)
          b(brass, s * 0.405, 1.287, 1.527, 0.016, 2.574, 0.026)
        }
        for (const v of [0.125, 0.962, 2.461])
          b(steel, 0, v, 1.488, 0.886, v === 0.962 ? 0.041 : 0.221, 0.091)
        for (let j = -2; j <= 2; j++) b(brass, j * 0.136, 1.103, 1.51, 0.075, 0.024, 0.031)
      })
      gates.push({ door, k, y })
    }
  }
  // A dark spandrel hides the cross-section of the street slab.
  assembly(shaft, (b) => {
    for (const k of sides) {
      b(steel, 1.689 * k, -0.786, 0, 0.246, 1.614, 3.31)
      b(dark, 0, -0.784, k * 1.59, 3.677, 1.583, 0.168)
      for (const y of [-0.059, -0.141, -1.317, -1.439]) b(trim, 0, y, k * 1.471, 3.398, 0.032, 0.075)
      b(dark, 2.014 * k, -0.507, 0, 0.634, 0.775, 3.31)
    }
  })
  const cab = assembly(shaft, (b) => {
    b(dark, 0, -0.055, 0, 3.228, 0.121, 2.868)
    b(0xb2a28b, 0, 0.012, 0, 2.866, 0.022, 2.647)
    b(steel, 0, 2.576, 0, 3.147, 0.218, 2.866)
    b(0xfff6dd, 0, 2.456, 0, 2.81, 0.027, 2.351)
    b(dark, 0, 2.27, 1.251, 3.172, 0.397, 0.11)
    b(brass, 0, 2.068, 1.251, 3.172, 0.023, 0.13)
    for (const k of sides) {
      b(wood, k * 1.463, 1.218, 0, 0.156, 2.397, 2.741)
      b(dark, k * 1.224, 1.163, 1.242, 0.794, 2.319, 0.163)
      b(trim, k * 0.829, 1.057, 1.227, 0.06, 2.113, 0.168)
      b(steel, k * 1.036, 1.437, 1.135, 0.264, 0.924, 0.025)
      b(dark, k * 1.036, 1.723, 1.111, 0.216, 0.243, 0.026)
      b(0x96efce, k * 1.036, 1.73, 1.089, 0.067, 0.12, 0.02)
      for (const y of [1.114, 1.279, 1.442]) b(brass, k * 1.036, y, 1.106, 0.073, 0.073, 0.057)
      for (let j = 0; j < 7; j++) b(trim, k * 1.377, 1.152, (j - 3) * 0.341, 0.036, 2.302, 0.041)
      b(brass, k * 1.277, 0.967, 0, 0.089, 0.078, 2.632)
    }
    b(brass, 0, 0.967, -1.276, 2.612, 0.078, 0.089)
    b(glass, 0, 1.233, -1.361, 2.812, 2.422, 0.058)
  })
  // The inner safety gate travels with the car between the landing gates.
  const leaves = sides.map((k) =>
    assembly(cab, (b) => {
      b(glass, 0, 1.04, 1.295, 0.816, 2.073, 0.023)
      b(steel, k * 0.384, 1.03, 1.26, 0.042, 2.061, 0.055)
      b(trim, k * 0.362, 1.03, 1.26, 0.012, 2.061, 0.061)
      for (const y of [0.722, 0.761]) b(brass, 0, y, 1.264, 0.806, 0.013, 0.021)
    }),
  )
  const levels = [
    lettering(cab, '0    •    ՀՅՈՒՍԻՍԱՅԻՆ', 2.261, 1.191, 1.669, 0.292, Math.PI),
    lettering(cab, '−1    •    ՏԱՇԻՐ ՍԹՐԻԹ', 2.261, 1.191, 1.669, 0.292, Math.PI),
  ]
  shaft.traverse((q) => q.layers.enable(3))
  function ride(y, opening) {
    cab.position.y = y
    leaves.forEach((leaf, i) => (leaf.position.x = sides[i] * (0.411 + 0.838 * opening)))
    for (const g of gates)
      g.door.position.x = g.k * (0.438 + (Math.abs(y - g.y) < 0.001 ? opening * 0.895 : 0))
    levels[0].visible = y > floorY / 2
    levels[1].visible = !levels[0].visible
  }
  ride(0, 0)
  return {
    ride,
    near(p) {
      shaft.visible = Math.hypot(p.x - centre.x, p.z - centre.z) < (p.y < -0.4 ? 460 : 165)
    },
  }
}
