import * as T from 'three'
import { std } from './engine.js'

const gold = 0xc68a40,
  cream = 0xffecd1,
  brass = 0x906035,
  tau = 2 * Math.PI

function texture(width, height, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d'), width, height)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return map
}

// Printed inlaid dance floor. The large medallion stays under the dancers.
function marble() {
  const map = texture(1024, 1024, (c, w) => {
    c.translate(w / 2, w / 2)
    c.fillStyle = '#e5caaa'
    c.fillRect(-512, -512, w, w)
    for (let i = -4; i < 4; i++)
      for (let j = -4; j < 4; j++) {
        c.fillStyle = (i + j) % 2 ? '#eddbc5' : '#d6c3ac'
        c.fillRect(128 * i + 1, 128 * j + 1, 126, 126)
        c.fillStyle = '#785633'
        c.save()
        c.translate(128 * i, 128 * j)
        c.rotate(Math.PI / 4)
        c.fillRect(-10, -10, 20, 20)
        c.restore()
      }
    c.strokeStyle = '#906533'
    for (const i of [6, 15, 34]) {
      c.lineWidth = i === 15 ? 11 : 3
      c.strokeRect(i - 512, i - 512, w - 2 * i, w - 2 * i)
    }
    c.fillStyle = '#3b2931'
    for (const [r, b] of [
      [362, 7],
      [351, 3],
      [336, 14],
      [305, 3],
      [248, 6],
      [85, 10],
    ]) {
      c.beginPath()
      c.arc(0, 0, r, 0, tau)
      if (r === 362) c.fill()
      c.strokeStyle = b === 3 ? '#ffefd5' : '#e1ae62'
      c.lineWidth = b
      c.stroke()
    }
    for (let i = 0; i < 32; i++) {
      c.rotate(tau / 32)
      c.fillStyle = i % 2 ? '#eed6a2' : '#cf8d41'
      c.beginPath()
      c.moveTo(0, 326)
      c.lineTo(18, 276)
      c.lineTo(0, 254)
      c.lineTo(-18, 276)
      c.fill()
      if (i % 2) continue
      c.beginPath()
      c.moveTo(0, 239)
      c.lineTo(29, 132)
      c.lineTo(0, 88)
      c.lineTo(-29, 132)
      c.closePath()
      c.stroke()
    }
    c.font = '96px Yellowtail, cursive'
    c.textAlign = 'center'
    c.fillText('A & N', 0, 25, 146)
  })
  map.anisotropy = 4
  return map
}

export function decor(group) {
  const solid = std(0xffffff, { roughness: 0.54 }),
    light = new T.MeshBasicMaterial({ toneMapped: false })
  const cube = new T.BoxGeometry(),
    disk = new T.CylinderGeometry(0.5, 0.5, 1, 20),
    sphere = new T.SphereGeometry(0.5, 7, 5),
    gem = new T.OctahedronGeometry(0.5)
  const outer = new T.Group()
  group.add(outer)
  let parent = group
  const batches = new Map(),
    obj = new T.Object3D(),
    points = []
  let seed = 71
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  function part(geo, color, x, y, z, w, h, d, ry = 0, rz = 0, rx = 0, material = solid) {
    const key = geo.id + '-' + material.id + '-' + parent.id
    if (!batches.has(key)) batches.set(key, { geo, material, parent, rows: [] })
    obj.scale.set(w, h, d)
    obj.position.set(x, y, z)
    obj.rotation.set(rx, ry, rz)
    obj.updateMatrix()
    batches.get(key).rows.push([obj.matrix.clone(), new T.Color(color)])
  }
  const box = (...args) => part(cube, ...args),
    orb = (...args) => part(sphere, ...args),
    column = (...args) => part(disk, ...args)
  function lamp(x, y, z, r = 0.036) {
    part(gem, 0xffedbd, x, y, z, r, r * 1.44, r, 0, 0, 0, light)
    points.push(x, y, z)
  }
  function bouquet(x, y, z, r) {
    for (let k = 0; k < (parent === group ? 15 : 9); k++) {
      const a = k * 2.4,
        h = rand(),
        size = r * (0.53 + rand() * 0.29)
      const u = x + Math.cos(a) * r * (1 - h * 0.63),
        v = z + Math.sin(a) * r * (1 - h * 0.63)
      part(gem, k % 2 ? 0x21493a : 0x46654b, u, y + h * r, v, size, size * 2, size * 0.72, a, 1.26)
      orb(
        [0xfff4e1, 0xffdbbd, 0xe9a5a1, 0xfff3df, 0xc67071][k % 5],
        u,
        y + r * (h + 0.24),
        v,
        size,
        size * 0.89,
        size,
        a,
      )
    }
  }
  // Tall pleated blue stage, gilt side bays and a loose asymmetric arrangement.
  box(0x17172b, 0, 3, -4.25, 20, 6.2, 0.5)
  box(0x211d31, 0, 6.12, 4, 20, 0.2, 19)
  for (let j = -67; j <= 67; j++) {
    const x = j * 0.147
    column(j % 3 === 1 ? 0x302038 : 0x37283c, x, 2.99, -3.79 + 0.046 * Math.sin(j), 0.191, 6.01, 0.193)
    if (j % 2) continue
    const end = 1.39 + 1.67 * rand()
    box(0x966753, x, 3.1 + end / 2, -3.62, 0.007, 6.2 - end, 0.008)
    for (let y = end; y < 5.9; y += 0.21 + rand() * 0.3) lamp(x, y, -3.615, 0.018 + 0.015 * rand())
  }
  for (const s of [-1, 1]) {
    box(0x251e34, s * 9.67, 3, 5, 0.22, 6.14, 19)
    for (let i = 0; i < 9; i++) {
      const z = i * 1.92 - 2.93
      box(0x433048, s * 9.51, 2.6, z, 0.3, 5.16, 1.79)
      for (const dir of [-1, 1]) box(gold, s * 9.34, 2.55, z + dir * 0.788, 0.078, 4.75, 0.035)
      for (let j = -3; j <= 3; j++) lamp(s * 9.28, 2.3 + j * 0.21, z, 0.087)
    }
    for (let k = 0; k < 4; k++) {
      const x = s * (2.94 + k * 1.66),
        height = 3.3 + (k % 2) * 0.83
      for (const dir of [-1, 1]) column(brass, x + dir * 0.71, height / 2, -3.31, 0.043, height, 0.043)
      for (let j = 0; j < 29; j++) {
        const a = (j * Math.PI) / 28
        orb(gold, x + 0.71 * Math.cos(a), height + 0.71 * Math.sin(a), -3.31, 0.091, 0.091, 0.087)
      }
      for (let j = -2; j <= 2; j++) {
        const h = 1.25 + rand() * 1.7
        column(brass, x + j * 0.23, h * 0.5, -3.29, 0.026, h, 0.025)
        lamp(x + j * 0.23, h, -3.29, 0.115)
      }
    }
    for (let j = 0; j < 4; j++) {
      const x = s * (2.29 + j * 0.302)
      column(gold, x, 0.55, -1.81, 0.044, 1.1, 0.044)
      bouquet(x, 1.07 + (j % 2) * 0.165, -1.81, 0.225)
    }
  }
  for (let j = 0; j < 98; j++) {
    const a = (j * Math.PI) / 97,
      u = 2.2 * Math.cos(a),
      v = 0.42 + 2.67 * Math.sin(a)
    orb(0x2e4638, u, v, -2.55, 0.351, 0.34, 0.29)
    if (j % 3 === 0) bouquet(u, v - 0.087, -2.42, 0.126 + 0.095 * (0.5 + 0.5 * Math.sin(a * 7)))
    if (j % 2 === 1) lamp(1.94 * Math.cos(a), 0.48 + 2.38 * Math.sin(a), -2.38, 0.034)
  }
  const name = texture(1024, 320, (c, w, h) => {
    c.textAlign = 'center'
    c.fillStyle = '#fff0bf'
    c.shadowColor = '#ff961e'
    c.shadowBlur = 18
    c.font = '190px Yellowtail, cursive'
    c.fillText('Ani & Narek', w / 2, 197, w - 48)
    c.font = '600 30px "Noto Sans Armenian", sans-serif'
    c.fillText('Ա Ն Ի    ✦    Ն Ա Ր Ե Կ', w / 2, 282)
  })
  const sign = new T.Mesh(
    new T.PlaneGeometry(2.53, 0.785),
    new T.MeshBasicMaterial({ map: name, transparent: true, depthWrite: false }),
  )
  sign.position.set(0, 2.27, -2.35)
  group.add(sign)

  // The floor covers the small dining set behind the camera in the other venues.
  parent = outer
  box(0x5a3532, 0, -0.075, 4, 20, 0.15, 19)
  const floor = new T.Mesh(
    new T.PlaneGeometry(9.1, 9.1),
    std(0xffffff, { map: marble(), roughness: 0.37, metalness: 0.13 }),
  )
  floor.position.set(0, 0.008, 5.48)
  floor.rotation.x = -Math.PI / 2
  group.add(floor)
  for (let i = -5; i <= 5; i++)
    for (let j = -2; j <= 6; j++) {
      const x = i * 1.92,
        z = j * 1.92
      if (Math.abs(x) > 4.55 || z < 0.6 || z > 10.45)
        box((i + j) % 2 ? 0x614239 : 0x49323a, x, -0.034, z, 1.905, 0.07, 1.905)
    }
  for (const s of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const x = s * [4.85, 5.85, 5.14][i],
        z = [0.01, 4.04, 8.17][i]
      column(0xb99878, x, 0.379, z, 2.47, 0.748, 2.47)
      column(cream, x, 0.769, z, 2.51, 0.068, 2.51)
      for (let j = 0; j < 32; j++) {
        const a = (tau * j) / 32
        column(
          j % 2 ? 0xcfba94 : 0xf1dcbc,
          x + 1.18 * Math.sin(a),
          0.454,
          z + 1.18 * Math.cos(a),
          0.206,
          0.695,
          0.21,
        )
      }
      for (let j = 0; j < 8; j++) {
        const a = (tau * j) / 8,
          dx = Math.sin(a),
          dz = Math.cos(a)
        const u = x + 1.01 * dx,
          v = z + 1.01 * dz
        column(gold, u, 0.811, v, 0.351, 0.021, 0.351)
        column(cream, u, 0.828, v, 0.309, 0.021, 0.309)
        for (let k = 0; k < 5; k++)
          orb(
            [0x7f202c, 0xce8b35, 0x4d642e][(j + k) % 3],
            u + 0.073 * Math.cos(k * 2.4),
            0.862,
            v + 0.068 * Math.sin(k * 2.4),
            0.078,
            0.062,
            0.077,
          )
        const px = x + 1.54 * dx,
          pz = z + 1.54 * dz
        box(0x753043, px, 0.453, pz, 0.464, 0.095, 0.469, a)
        box(0x793043, px + 0.217 * dx, 0.82, pz + 0.217 * dz, 0.47, 0.723, 0.075, a)
        for (const t of [-1, 1])
          column(
            gold,
            px + 0.21 * dx + t * 0.24 * dz,
            0.614,
            pz + 0.21 * dz - t * 0.24 * dx,
            0.032,
            1.209,
            0.032,
          )
        if (j % 2) bouquet(x + 0.525 * dx, 0.83, z + 0.525 * dz, 0.134)
        else {
          column(gold, x + 0.63 * dx, 1.03, z + 0.63 * dz, 0.033, 0.462, 0.033)
          lamp(x + 0.63 * dx, 1.286, z + 0.63 * dz, 0.052)
        }
      }
      column(gold, x, 1.26, z, 0.069, 0.91, 0.069)
      for (let j = 0; j < 7; j++)
        bouquet(x + 0.31 * Math.cos(j * 2.4), 1.58 + 0.094 * (j % 3), z + 0.31 * Math.sin(j * 2.4), 0.244)
    }
  for (let i = -9; i <= 9; i++) {
    const x = i * 0.95
    for (let j = 0; j < 10; j++) {
      const z = j * 1.34 - 2.31,
        y = 3.52 + 0.36 * Math.cos(0.73 * j) + 0.29 * Math.sin(i)
      box(brass, x, (6 + y) * 0.5, z, 0.009, 6 - y, 0.009)
      part(gem, cream, x, y + 0.17, z, 0.096, 0.417, 0.086)
      lamp(x, y, z, 0.087)
      if ((j % 3 === 0 || Math.abs(i) > 3) && i % 2) bouquet(x, 4.05, z, 0.305)
    }
  }
  parent = group
  for (let i = -17; i <= 17; i++) {
    const x = i * 0.107
    if (i % 3 === 1 || i % 3 === -1) bouquet(x, 0.17, 0.86, 0.133)
    for (let j = 0; j < 3; j++) lamp(x, 0.19 + j * 0.245 + 0.032 * Math.sin(i * 2), 0.805, 0.024)
  }
  for (const { geo, material, parent, rows } of batches.values()) {
    const mesh = new T.InstancedMesh(geo, material, rows.length)
    rows.forEach(([matrix, color], i) => {
      mesh.setMatrixAt(i, matrix)
      mesh.setColorAt(i, color)
    })
    parent.add(mesh)
  }
  const halo = texture(64, 64, (c) => {
    const grad = c.createRadialGradient(32, 32, 0, 32, 32, 32)
    grad.addColorStop(0, '#ffeeddaa')
    grad.addColorStop(0.19, '#ffc58e55')
    grad.addColorStop(1, '#ffa13900')
    c.fillStyle = grad
    c.fillRect(0, 0, 64, 64)
  })
  const bulbs = new T.BufferGeometry()
  bulbs.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  const glow = new T.PointsMaterial({
    size: 0.31,
    map: halo,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  group.add(new T.Points(bulbs, glow))
  const rim = new T.DirectionalLight(0xffbc6b, 1.18)
  rim.position.set(1, 2, -3)
  group.add(rim)
  return (beat, wide) => {
    outer.visible = wide
    glow.opacity = 0.82 + 0.32 * beat
    rim.intensity = 1.02 + 0.56 * beat
  }
}
