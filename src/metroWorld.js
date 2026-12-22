import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { resident } from './residents.js'
import { stations } from './metroPlan.js'

const pi = Math.PI,
  sides = [-1, 1],
  orange = 0xef5215,
  coal = 0x21232b,
  white = 0xf4f1e7,
  silver = 0x9eabb6,
  rubber = 0x282733,
  bronze = 0xbb8750
const smooth = (u) => Math.min(1, Math.max(0, u)) ** 2 * (3 - 2 * Math.min(1, Math.max(0, u)))

// The city stays parked during the ride. Build these small batches only on the first visit.
export function metroWorld() {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(68, 1, 0.034, 126)
  scene.background = new T.Color(0x080d17)
  scene.fog = new T.FogExp2(0x2d2a32, 0.028)
  function group(parent = scene) {
    const g = new T.Group()
    parent.add(g)
    return g
  }
  const train = group(),
    hall = group(),
    tunnel = group()
  const batches = new Map(),
    dummy = new T.Object3D()
  const lit = new T.MeshStandardMaterial({ roughness: 0.66 }),
    enamel = new T.MeshStandardMaterial({ roughness: 0.26 }),
    bulb = new T.MeshBasicMaterial({ toneMapped: false }),
    glass = new T.MeshBasicMaterial({ transparent: true, opacity: 0.115, depthWrite: false })
  const brick = new T.BoxGeometry(),
    round = new RoundedBoxGeometry(1, 1, 1, 2, 0.116),
    pole = new T.CylinderGeometry(0.5, 0.5, 1, 12),
    globe = new T.SphereGeometry(0.5, 14, 10)
  function shape(parent, geom, mat, c, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    if (!batches.has(parent)) batches.set(parent, new Map())
    const map = batches.get(parent),
      id = geom.uuid + mat.uuid
    if (!map.has(id)) map.set(id, { geom, mat, items: [] })
    dummy.position.set(x, y, z)
    dummy.rotation.set(rx, ry, rz)
    dummy.scale.set(w, h, d)
    dummy.updateMatrix()
    map.get(id).items.push([dummy.matrix.clone(), new T.Color(c)])
  }
  function box(parent, c, x, y, z, w, h, d, mat = lit, rz = 0, rx = 0) {
    shape(parent, brick, mat, c, x, y, z, w, h, d, rx, 0, rz)
  }
  function tube(parent, c, x, y, z, h, r, rz = 0, rx = 0) {
    shape(parent, pole, enamel, c, x, y, z, r, h, r, rx, 0, rz)
  }
  const sun = new T.DirectionalLight(0xfff1d2, 1.48)
  sun.position.set(4, 7, 4)
  scene.add(new T.HemisphereLight(0xfff8ed, 0xc4c3d4, 1.68), sun)
  for (const x of [-3, 3]) {
    const light = new T.PointLight(0xfff5dc, 5.6, 5.2, 1.5)
    light.position.set(x, 2.29, 0)
    train.add(light)
  }
  const paper = new T.PlaneGeometry()
  function art(fn, w = 1024, h = 192) {
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const c = canvas.getContext('2d')
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    fn(c, w, h)
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    return new T.MeshBasicMaterial({ map, toneMapped: false })
  }
  function sign(parent, m, x, y, z, w, h, flip = false) {
    const b = new T.Mesh(paper, m)
    b.scale.set(w, h, 1)
    b.position.set(x, y, z)
    if (flip) b.rotation.y = pi
    parent.add(b)
  }
  const names = stations.map((q) =>
    art((c) => {
      c.fillStyle = '#192633'
      c.fillRect(0, 0, 1024, 192)
      c.fillStyle = '#ff8b38'
      c.fillRect(0, 177, 1024, 15)
      c.fillStyle = '#fff7e6'
      c.font = '700 62px "Noto Sans Armenian"'
      c.fillText(q.hy.toUpperCase(), 512, 61, 966)
      c.font = '650 39px "Inter Variable", sans-serif'
      c.fillText(q.name.toUpperCase().split('').join(' '), 512, 135, 920)
    }),
  )
  const route = art((c) => {
    c.fillStyle = '#f4f0e6'
    c.fillRect(0, 0, 1024, 192)
    c.fillStyle = '#eb531f'
    c.fillRect(0, 84, 1024, 14)
    for (let i = 0; i < 3; i++) {
      const x = 178 + 334 * i
      c.beginPath()
      c.arc(x, 91, 20, 0, pi * 2)
      c.fillStyle = '#182d41'
      c.fill()
      c.beginPath()
      c.arc(x, 91, 10, 0, pi * 2)
      c.fillStyle = 'white'
      c.fill()
      c.fillStyle = '#162133'
      c.font = 'bold 28px "Noto Sans Armenian"'
      c.fillText(stations[i].hy, x, 37, 309)
      c.font = 'bold 25px sans-serif'
      c.fillText(stations[i].name, x, 148, 306)
    }
  })
  const brand = art((c, w, h) => {
    c.fillStyle = '#ed5518'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#fffaf1'
    c.font = 'bold 136px "Noto Sans Armenian"'
    c.fillText('Մ', w / 2, h * 0.51)
  }, 192)
  const exit = art((c) => {
    c.fillStyle = '#084e46'
    c.fillRect(0, 0, 1024, 192)
    c.fillStyle = '#fefce8'
    c.font = 'bold 108px "Noto Sans Armenian", sans-serif'
    c.fillText('ԵԼՔ   /   EXIT    →', 512, 91)
  })
  // Island platform. Separate finishes, spans and pendant fixtures for each station.
  const platforms = stations.map((_, n) => {
    const a = group(hall),
      stone = [0xc9b8ac, 0xffe2a6, 0xeee8de][n],
      base = [0x443539, 0x8b5b44, 0x66352d][n]
    box(a, 0x716863, 0, -0.175, 6.2, 66, 0.31, 9.2)
    for (let i = -33; i < 33; i++) {
      for (let j = 0; j < 9; j++) {
        const tint =
          j === 1 || j === 7 || (j === 4 && n === 2)
            ? base
            : [0xb2a8a0, 0xaaa19b, 0xbfb2a7, 0xaea29c][(i * i + j * 13 + 3 * i * j + 5000) % 4]
        box(a, tint, i + 0.5, -0.028, 2.15 + j, 0.993, 0.054, 0.993, enamel)
      }
      for (let j = 0; j < 3; j++) box(a, 0xf4cf7f, i + 0.5, 0.004, 1.87 + 0.055 * j, 0.988, 0.009, 0.042)
      box(a, 0xeee9da, i + 0.5, -0.057, 1.645, 0.994, 0.123, 0.093)
      for (const z of [-2.22, 13.88]) {
        box(a, i % 3 === 0 ? 0xa49887 : 0xb0a491, i + 0.5, 2.2, z, 0.99, 6, 0.15)
        box(a, base, i + 0.5, 1.64, z, 0.998, 0.48, 0.18)
      }
    }
    for (const x of [-28, -21, -14, -7, 0, 7, 14, 21, 28]) {
      for (const z of [5.56, 10.26]) {
        const span = n === 0 ? 1.05 : n === 1 ? 1.94 : 0.86
        box(a, stone, x + 3.5, 1.95, z, span, 3.9, 0.73)
        box(a, base, x + 3.5, 0.25, z, span + 0.03, 0.52, 0.765, enamel)
        box(a, bronze, x + 3.5, 0.523, z, span + 0.03, 0.028, 0.775)
        if (n === 0) box(a, 0x625246, x + 3.5, 3.31, z, 1.29, 0.34, 1.06)
        else
          for (let j = 0; j < 16; j++) {
            const t = ((j + 0.5) * pi) / 16
            box(
              a,
              stone,
              x + 3.5 * Math.cos(t),
              2.24 + 1.62 * Math.sin(t),
              z,
              0.82 * Math.hypot(Math.sin(t), 0.54 * Math.cos(t)),
              0.79,
              0.754,
              lit,
              Math.atan2(-1.62 * Math.cos(t), 3.5 * Math.sin(t)),
            )
          }
      }
      sign(a, names[n], x, 2.83, 5.159, 3.43, 0.646, true)
      sign(a, names[n], x, 1.88, -2.105, 3.53, 0.663)
      for (const s of sides) tube(a, coal, x + s * 1.5, 3.51, 5.2, 0.93, 0.033)
      if (n === 2) {
        tube(a, bronze, x, 3.72, 7.65, 2.4, 0.066)
        for (let j = 0; j < 8; j++) {
          const t = (j * pi) / 4
          tube(a, bronze, x + 0.32 * Math.cos(t), 2.61, 7.65 + 0.32 * Math.sin(t), 0.85, 0.047)
          shape(
            a,
            globe,
            bulb,
            0xffefbd,
            x + 0.32 * Math.cos(t),
            2.21,
            7.65 + 0.32 * Math.sin(t),
            0.25,
            0.38,
            0.25,
          )
        }
      } else box(a, 0xfff6cf, x, 3.83, 7.5, 4.86, 0.14, 0.57, bulb)
      if (x % 14 === 0) sign(a, exit, x, 1.91, 9.74, 2.08, 0.39, true)
      for (const z of [2.23, 4.2, 9.27]) box(a, 0xfff8dd, x, 3.839, z, 6.79, 0.082, 0.14, bulb)
      box(a, base, x + 3.5, 0.28, 4.77, 1.62, 0.55, 0.536)
      box(a, 0xb07d4f, x + 3.5, 0.57, 4.77, 1.77, 0.08, 0.58)
    }
    for (let j = 0; j < 24; j++) {
      const t = ((j + 0.5) * pi) / 24
      box(
        a,
        stone,
        0,
        3.01 + 1.66 * Math.sin(t),
        5.94 + 8.41 * Math.cos(t),
        67,
        0.18,
        1.17,
        lit,
        0,
        Math.atan2(1.66 * Math.cos(t), 8.41 * Math.sin(t)),
      )
    }
    return a
  })
  // Ribbed tunnel, trackside communication cables and work lights.
  for (const k of sides) {
    box(tunnel, 0x252931, 0, 1.15, k * 2.48, 76, 5, 0.17)
    for (let j = 0; j < 5; j++) box(tunnel, 0x45414a, 0, 0.52 + j * 0.152, k * 2.35, 76, 0.052, 0.09)
    for (let j = -18; j <= 18; j++) {
      box(tunnel, 0x45434a, j * 2, 1.22, k * 2.35, 0.112, 5, 0.17)
      if (j % 4 === 0)
        box(tunnel, j % 3 ? 0xffc77a : 0xd6f5ff, j * 2, 1.69, k * 2.25, 1.03, 0.143, 0.079, bulb)
    }
  }
  // Four door pairs per car. Keep the windows transparent right through the carriage.
  const leaves = []
  for (let j = -5; j <= 5; j++) {
    const x = 4.52 * j
    box(train, coal, x, -0.265, 0, 4.52, 0.437, 2.84)
    box(train, 0x756c67, x, -0.017, 0, 4.528, 0.104, 2.82)
    for (const k of sides) box(train, 0xb3aaa1, x, 0.04, k * 0.57, 4.514, 0.006, 0.052)
    box(train, white, x, 2.413, 0, 4.53, 0.18, 2.89)
    for (const k of sides) {
      const z = k * 1.405
      box(train, orange, x, 2.228, z, 4.524, 0.388, 0.13, enamel)
      box(train, white, x, 2.188, k * 1.333, 4.524, 0.302, 0.057)
      box(train, coal, x, 2.455, z, 4.524, 0.094, 0.13)
      box(train, 0xfff6db, x, 2.306, k * 0.54, 4.23, 0.063, 0.183, bulb)
      tube(train, orange, x, 2.037, k * 0.669, 4.532, 0.042, pi / 2)
      if (Math.abs(j) < 2) sign(train, route, x, 2.193, k * 1.297, 1.443, 0.255, k > 0)
      const moving = k === 1 && j === 0
      for (const side of sides) {
        const leaf = moving ? group(train) : train,
          dx = x + side * 0.347
        if (moving) leaves.push({ leaf, side })
        box(leaf, orange, dx, 0.501, z, 0.69, 0.939, 0.09, enamel)
        box(leaf, white, dx, 0.501, k * 1.35, 0.69, 0.939, 0.023)
        box(leaf, white, dx, 0.658, k * 1.456, 0.69, 0.285, 0.02)
        box(leaf, orange, dx, 1.92, z, 0.69, 0.245, 0.09, enamel)
        for (const s of sides) {
          box(leaf, orange, dx + 0.304 * s, 1.395, z, 0.08, 0.862, 0.092, enamel)
          box(leaf, rubber, dx + 0.262 * s, 1.394, z, 0.041, 0.906, 0.1)
          box(leaf, rubber, dx, 1.396 + s * 0.435, z, 0.53, 0.045, 0.1)
        }
        box(leaf, coal, dx, 1.39, z, 0.495, 0.83, 0.002, glass)
        box(leaf, coal, dx - side * 0.332, 1.037, z, 0.036, 2, 0.099)
        box(train, coal, x + 0.733 * side, 1.03, k * 1.362, 0.07, 2.04, 0.14)
      }
      box(train, silver, x, 0.039, z, 1.5, 0.021, 0.276)
      if (j === 5) continue
      const u = x + 2.26
      box(train, orange, u, 0.497, z, 3.06, 0.95, 0.148, enamel)
      box(train, white, u, 0.66, k * 1.485, 3.06, 0.293, 0.036)
      box(train, white, u, 0.55, k * 1.311, 3.06, 1.05, 0.046)
      box(train, white, u, 1.925, z, 3.06, 0.236, 0.15)
      for (const s of sides) {
        box(train, white, u + 1.293 * s, 1.4, z, 0.48, 0.966, 0.152)
        box(train, coal, u + 1.06 * s, 1.412, z, 0.054, 0.927, 0.182)
        box(train, coal, u, 1.412 + s * 0.437, z, 2.14, 0.055, 0.19)
        tube(train, orange, u + s * 1.403, 1.246, k * 0.724, 2.12, 0.045)
        for (const y of [0.62, 1.01]) tube(train, silver, u + 1.403 * s, y, k * 1.027, 0.635, 0.04, 0, pi / 2)
      }
      box(train, coal, u, 1.43, z, 0.04, 0.9, 0.16)
      box(train, 0x3c657f, u, 1.425, z, 2.09, 0.83, 0.006, glass)
      box(train, white, u, 0.36, k * 1.072, 2.8, 0.229, 0.61)
      for (let r = -2; r <= 2; r++) {
        shape(
          train,
          round,
          enamel,
          r % 2 ? 0xf26a22 : orange,
          u + r * 0.534,
          0.497,
          k * 1.045,
          0.52,
          0.111,
          0.51,
        )
        shape(train, round, enamel, orange, u + r * 0.534, 0.771, k * 1.262, 0.52, 0.56, 0.136, -0.084 * k)
      }
      if (k === 1 && Math.abs(j) <= 2) sign(train, brand, u + 1.285, 1.46, 1.49, 0.332, 0.332)
    }
  }
  for (const s of sides) {
    box(train, white, s * 24.16, 1.14, 0, 0.219, 2.46, 2.75)
    box(train, coal, s * 24.03, 1.36, 0, 0.076, 1.08, 1.36)
  }
  // Soft contact under the benches, commuters and stone piers.
  const shade = art(
    (c, w, h) => {
      const fade = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2)
      fade.addColorStop(0, '#1a0f09aa')
      fade.addColorStop(1, '#25120700')
      c.fillStyle = fade
      c.fillRect(0, 0, w, h)
    },
    128,
    128,
  )
  shade.transparent = true
  shade.depthWrite = false
  const shadow = (parent, x, z, w, h, y) => {
    const mesh = new T.Mesh(paper, shade)
    mesh.position.set(x, y, z)
    mesh.rotation.x = -pi / 2
    mesh.scale.set(w, h, 1)
    parent.add(mesh)
  }
  for (let j = -5; j < 5; j++) for (const k of sides) shadow(train, j * 4.52 + 2.26, k * 1.05, 4, 1.8, 0.047)
  for (let j = -4; j <= 4; j++) shadow(hall, j * 7 + 3.5, 5.36, 4.6, 3.84, 0.013)
  for (const end of [-1, 1]) {
    box(train, orange, end * 24.32, 1.2, 0, 0.21, 2.39, 2.76)
    box(train, coal, end * 24.44, 1.48, 0, 0.048, 1.52, 2.68)
    box(train, white, end * 24.44, 0.61, 0, 0.058, 0.187, 2.68)
    for (const k of sides) {
      box(train, 0x42627a, end * 24.47, 1.57, k * 0.724, 0.05, 1.03, 1.18)
      box(train, 0xfff9d5, end * 24.5, 0.544, k * 1.05, 0.093, 0.181, 0.296, bulb)
    }
  }
  // The end vestibules interrupt the sight line through adjoining cars.
  for (const side of sides) {
    const x = side * 9.998
    for (const k of sides) {
      box(train, white, x, 1.194, k * 0.937, 0.096, 2.342, 0.934)
      box(train, silver, x - side * 0.065, 1.162, k * 0.459, 0.067, 2.259, 0.045)
    }
    box(train, 0xd2cbbf, x, 1.146, 0, 0.081, 2.236, 0.902)
    box(train, coal, x - side * 0.051, 1.423, 0, 0.054, 1.083, 0.687)
    box(train, 0x354450, x - side * 0.085, 1.423, 0, 0.017, 0.989, 0.601)
    box(train, orange, x - side * 0.072, 2.279, 0, 0.093, 0.156, 0.949)
    box(train, 0x86827d, x - side * 0.086, 0.397, 0, 0.018, 0.32, 0.552)
    for (let j = -2; j <= 2; j++)
      box(train, coal, x - side * 0.102, 0.397 + j * 0.054, 0, 0.018, 0.022, 0.499)
    for (let j = 0; j < 8; j++) box(train, 0xcac4b7, side * (j + 0.5) * 1.15, 2.319, 0, 0.017, 0.017, 2.584)
  }
  for (const [x, z] of [
    [2.79, 1.04],
    [-2.86, -1.04],
  ]) {
    shape(train, round, lit, 0x634127, x, 0.772, z, 0.382, 0.468, 0.271)
    shape(train, round, enamel, 0x905735, x, 0.681, z - Math.sign(z) * 0.138, 0.313, 0.191, 0.073)
    for (const k of sides) tube(train, coal, x + k * 0.092, 1.021, z, 0.113, 0.021)
    tube(train, coal, x, 1.076, z, 0.205, 0.021, pi / 2)
  }
  const passengers = []
  function rider(parent, x, z, yaw, index, seated) {
    const model = [2, 5, 6, 3, 4, 7, 2, 3, 5][index]
    const guest = resident(model, () => new T.Object3D(), model, {
      serial: index,
      parent,
      shirt: [0x498182, 0xab3e2d, 0x414c64, 0xe2c092, 0x435f88, 0xb5cdce, 0x968567, 0x7e4760, 0x295748][
        index
      ],
    })
    shadow(parent, x, z, 1.19, 0.931, parent === train ? 0.052 : 0.012)
    guest.pos.set(x, parent === train ? 0.041 : 0.003, z)
    guest.group.rotation.y = yaw
    if (seated) {
      guest.root.position.y = 0.625
      for (const side of ['R', 'L']) {
        const k = side === 'R' ? -1 : 1,
          b = guest.bones
        b['UpperLeg_' + side].rotation.set(-1.51, 0, k * 0.104)
        b['LowerLeg_' + side].rotation.x = 1.58
        b['UpperArm_' + side].rotation.set(-0.224, 0, k * 0.024)
        b['LowerArm_' + side].rotation.set(-0.908, -0.46 * k, -k * 0.32)
      }
    }
    passengers.push({ guest, seated })
  }
  rider(train, 2.794, -1.027, 0, 0, true)
  rider(train, 1.725, 1.027, pi, 1, true)
  rider(train, -2.26, -1.027, 0, 2, true)
  rider(train, 6.78, 0.943, pi, 3, true)
  rider(train, 5.44, -0.51, 0.49, 4, false)
  rider(hall, 2.68, 3.32, pi + 0.3, 5, false)
  rider(hall, -5.36, 3.15, pi - 0.4, 6, false)
  rider(hall, 8.36, 4.36, -2, 7, false)
  rider(hall, -1.91, 7.1, 0.66, 8, false)
  for (const [parent, map] of batches)
    for (const { geom, mat, items } of map.values()) {
      const m = new T.InstancedMesh(geom, mat, items.length)
      items.forEach(([mx, c], i) => {
        m.setMatrixAt(i, mx)
        m.setColorAt(i, c)
      })
      parent.add(m)
    }
  batches.clear()
  let clock = 0
  function draw(s, dt, renderer, pan, pitch) {
    clock += dt
    for (const [i, { guest: g, seated }] of passengers.entries()) {
      if (!seated) g.move(dt, 0)
      else {
        g.expression.x = Math.max(0, Math.cos(clock * 1.7 + i)) ** 180
        g.bones.Spine.rotation.x = 0.109 + 0.022 * Math.cos(clock + i)
        g.bones.Head.rotation.set(
          0.071 + 0.07 * Math.sin(clock * 0.82 + i),
          0.21 * Math.cos(clock * 0.96 + i),
          0,
        )
      }
    }
    const u = s.progress,
      phase = s.phase,
      inside = s.onTrain,
      rolling = phase === 'travel'
    const door =
      phase === 'arrive' || rolling
        ? 0
        : phase === 'open'
          ? smooth(u)
          : phase === 'close'
            ? 1 - smooth((u - 0.34) / 0.6)
            : 1
    for (const { leaf, side } of leaves) leaf.position.set(side * door * 0.754, 0, -door * 0.218)
    train.position.x = phase === 'arrive' ? -27 * (1 - u) ** 2 : 0
    const d = rolling ? smooth(u) : 0,
      dir = s.to >= s.from ? 1 : -1
    hall.position.x = (d < 0.5 ? -d : 1 - d) * 142 * dir
    hall.visible = Math.abs(hall.position.x) < 57
    for (const [i, a] of platforms.entries()) a.visible = i === (d < 0.5 ? s.from : s.next)
    tunnel.position.x = (0.5 - d) * 142 * dir
    tunnel.visible = rolling
    const enter = phase === 'board' ? u : inside ? 1 : 0,
      leave = phase === 'alight' ? u : 0
    const turn = smooth((enter - 0.59) / 0.41)
    const sway = rolling ? Math.sin(u * pi) : 0
    const turnBack = rolling
      ? smooth((u - 0.63) / 0.33)
      : phase === 'close'
        ? s.through
          ? 1 - smooth(u)
          : 0
        : phase === 'board'
          ? 0
          : 1
    const yaw = -0.486 * (1 - smooth(enter * 3.2)) - turn * (1.52 + 1.62 * turnBack)
    const bob = Math.sin(enter * 19) * Math.sin(enter * pi) + Math.sin(leave * 21) * Math.sin(leave * pi)
    camera.position.set(
      -2.32 * (1 - smooth(enter * 1.53)) + 0.035 * sway * Math.sin(clock * 3.1),
      1.535 + 0.044 * bob + 0.014 * sway * Math.cos(clock * 8),
      4.79 - 4.89 * smooth(enter) + 4.21 * smooth(leave),
    )
    camera.rotation.set(
      -0.074 + pitch + 0.005 * sway * Math.sin(clock * 5.13),
      yaw + pan,
      0.009 * sway * Math.sin(clock * 4.28),
      'YXZ',
    )
    camera.aspect = renderer.domElement.width / renderer.domElement.height
    camera.updateProjectionMatrix()
    renderer.render(scene, camera)
  }
  return draw
}
