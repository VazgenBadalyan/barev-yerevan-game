import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import {
  PI,
  TAU,
  label,
  box,
  orb,
  cyl,
  mesh,
  paint,
  std,
  shade,
  decal,
  scene,
  flush,
  flat,
} from './engine.js'
import { sculptor } from './mashtotsMonument.js'
import {
  singer,
  clock,
  chess,
  stars,
  square,
  bench,
  water,
  cafe,
  canopySpan,
  cinemaCafe,
} from './aznavourPlan.js'
import { evening } from './squareShow.js'
import { figure } from './chessCorner.js'
import { matchPosition } from './chessMenu.js'
import { spray } from './spray.js'
const bronze = 0x735039,
  bright = 0xae8758,
  shadow = 0x493729,
  iron = 0x292928
const pair = [-1, 1]
function cinemaVeranda() {
  const cream = 0xffedcd,
    wood = 0x643c2d,
    green = 0x234836
  box(wood, 0, 0.102, 0, 17.52, 0.218, 7.98)
  shade(0, 0.224, 0, 22, 10)
  for (let j = -2; j <= 2; j++) {
    const x = j * 4.25
    box(iron, x, 1.737, 3.809, 0.127, 3.28, 0.127)
    box(iron, x, 3.439, 0, 0.115, 0.12, 8.22, null, 0.127)
    for (let k = 0; k < 7; k++) {
      const y = 0.534 * k
      orb(k % 2 ? 0x47712e : green, x, 0.513 + y, 3.829, 0.494, 0.736, 0.571)
    }
  }
  for (let j = -3; j <= 3; j += 2) {
    const x = j * 2.125
    box(cream, x, 3.534, 0, 4.192, 0.137, 8.39, null, 0.124)
    box(0xf2e5c7, x, 2.831, 4.122, 4.224, 0.441, 0.082)
    box(iron, x, 2.59, 4.122, 4.245, 0.057, 0.093)
    for (let n = -1; n <= 1; n++) {
      const z = n * 2.34
      cyl(iron, x, 0.613, z, 0.068, 0.812)
      cyl(wood, x, 1.044, z, 0.674, 0.084)
      cyl(cream, x, 1.096, z, 0.167, 0.059)
      for (const k of pair) {
        box(iron, x + k * 0.92, 0.492, z, 0.497, 0.57, 0.52)
        box(wood, x + k * 0.92, 0.788, z, 0.514, 0.062, 0.53)
        box(wood, x + k * 1.161, 0.986, z, 0.062, 0.496, 0.53)
        cyl(cream, x + k * 0.295, 1.153, z, 0.063, 0.147)
      }
    }
    if (j === -1) continue
    box(0x362d28, x, 0.584, 3.645, 3.665, 0.75, 0.704)
    for (let i = -3; i <= 3; i++)
      orb(i % 2 ? 0x38522c : 0x4c632b, x + 0.487 * i, 1.092, 3.667, 0.772, 0.713, 0.698)
  }
}
function terrace() {
  const cream = 0xffeccd,
    olive = 0x243e33,
    wood = 0x81523a,
    linen = 0xfff9e7
  box(wood, 0, 0.053, 0, canopySpan, 0.124, 7.34)
  shade(0, 0.119, 0, 22, 8.05)
  const shadeCloth = std(linen, { roughness: 0.894, side: T.DoubleSide })
  for (let n = -2; n <= 2; n++) {
    const x = n * 3.65
    for (const z of [-1.64, 1.64]) {
      cyl(olive, x, 1.601, z, 0.044, 3)
      mesh(new T.CylinderGeometry(0.136, 2.43, 0.467, 4, 1, true, PI / 4, TAU), shadeCloth, x, 2.885, z)
      cyl(bright, x, 3.135, z, 0.105, 0.169)
      for (const k of pair) {
        box(cream, x, 2.559, z + 1.711 * k, 3.42, 0.218, 0.044)
        box(olive, x, 2.47, z + 1.711 * k, 3.42, 0.037, 0.065)
        box(cream, x + 1.711 * k, 2.559, z, 0.044, 0.218, 3.42)
        box(olive, x + 1.711 * k, 2.47, z, 0.065, 0.037, 3.42)
      }
      shade(x, 0.123, z, 2.744, 2.11)
      cyl(iron, x, 0.239, z, 0.327, 0.11)
      cyl(iron, x, 0.511, z, 0.094, 0.72)
      cyl(linen, x, 0.881, z, 0.654, 0.132)
      for (let j = 0; j < 4; j++) {
        const a = (PI * j) / 2 + 0.314,
          u = Math.cos(a),
          v = Math.sin(a),
          X = x + 0.988 * u,
          Z = z + 0.988 * v
        cyl(cream, x + 0.424 * u, 0.951, z + 0.424 * v, 0.164, 0.036)
        const gx = x + 0.372 * u - 0.224 * v,
          gz = z + 0.372 * v + 0.224 * u
        cyl(bright, gx, 1.013, gz, 0.016, 0.124)
        orb(j % 2 ? 0xbd975f : 0x963c31, gx, 1.106, gz, 0.086, 0.131, 0.086)
        cyl(wood, X, 0.567, Z, 0.299, 0.094)
        cyl(olive, X, 0.63, Z, 0.282, 0.061)
        for (const k of pair)
          for (const h of pair) cyl(wood, X + k * 0.163, 0.344, Z + h * 0.159, 0.029, 0.45)
        for (const k of [-1, 0, 1])
          cyl(wood, X + 0.256 * u - 0.151 * v * k, 0.831, Z + 0.256 * v + 0.151 * u * k, 0.026, 0.564)
        box(wood, X + 0.256 * u, 1.118, Z + 0.256 * v, 0.487, 0.089, 0.065, null, 0, PI / 2 - a)
      }
    }
  }
  for (let j = -6; j <= 6; j++) {
    if (j === 2 || j === 3) continue
    const x = j * 1.447
    box(olive, x, 0.427, 3.28, 1.398, 0.635, 0.663)
    box(0x446046, x, 0.752, 3.28, 1.405, 0.041, 0.68)
    for (const k of pair) orb(j % 2 ? 0x46712e : 0x546f2d, x + 0.334 * k, 0.994, 3.28, 0.81, 0.822, 0.721)
  }
  const name = label('ՆԱԻՐԻ    •    NAIRI', '#1f392f', '#ffe9b8', 7)
  decal(name, 3.65, 2.577, 3.41, 3.092, 0.482)
}
function memorial() {
  const { loft, face, limb, finish } = sculptor(bronze, shadow, bright)
  shade(0, 0.001, 0, 3.03, 3.434)
  const rim = std(0x554b41, { metalness: 0.53, roughness: 0.471 })
  mesh(new T.CylinderGeometry(1.062, 1.139, 0.097, 48), rim, 0, 0.053, 0)
  // A ring of stems supports the bronze figure. The offsets vary so the
  // overlapping leaves show daylight between them at pavement level.
  for (let j = 0; j < 33; j++) {
    const a = (j * TAU) / 33,
      x = Math.cos(a),
      z = Math.sin(a),
      r = 0.84 + 0.207 * Math.cos(j * 15.573)
    const h = 0.624 + 0.251 * Math.sin(j * 4.87),
      q = [x * r, h, z * r]
    limb(shadow, [x * 0.692, 0.054, z * 0.72], q, 0.04)
    limb(bronze, q, [0.12 * x, 1.076, 0.117 * z], 0.061)
    for (let k = -1; k <= 1; k++) {
      const A = a + k * 0.364
      orb(
        k === 0 ? bright : bronze,
        x * r + 0.096 * Math.cos(A),
        h + 0.091 * k,
        z * r + 0.096 * Math.sin(A),
        0.143,
        0.116,
        0.381,
        null,
        -0.431 * k,
        PI / 2 - A,
        k * 0.146,
      )
    }
  }
  for (const s of pair) {
    const x = 0.163 * s
    const u = x + s * 0.038
    loft(
      [
        [u, 0.894, 0.024, 0.152, 0.149],
        [u, 1.158, 0.02, 0.161, 0.178],
        [x, 1.635, 0.026 + 0.044 * s, 0.157, 0.144],
        [x, 2.022, 0, 0.173, 0.178],
        [x * 0.91, 2.246, 0.016, 0.162, 0.153],
      ],
      0.043,
    )
    orb(shadow, u, 0.976, 0.122, 0.294, 0.211, 0.483)
  }
  loft(
    [
      [0, 2.083, 0, 0.317, 0.239],
      [0.016, 2.312, -0.043, 0.302, 0.211],
      [0.018, 2.595, -0.051, 0.354, 0.225],
      [0.01, 2.836, -0.094, 0.447, 0.228],
      [0, 2.913, -0.076, 0.312, 0.201],
      [0, 3.034, -0.019, 0.136, 0.124],
    ],
    0.033,
  )
  for (const s of pair) {
    limb(0x9a3525, [s * 0.279, 2.872, 0.085], [s * 0.117, 2.281, 0.196], 0.051, 0.038)
    limb(shadow, [s * 0.096, 2.233, 0.189], [s * 0.049, 2.858, 0.164], 0.027)
  }
  // Bent elbows, the pale handkerchief and the line of the jacket.
  limb(bronze, [-0.357, 2.814, -0.071], [-0.576, 2.446, 0.145], 0.278)
  limb(bronze, [-0.576, 2.446, 0.145], [-0.224, 2.698, 0.372], 0.211)
  limb(bright, [-0.271, 2.641, 0.322], [-0.162, 2.793, 0.379], 0.12)
  limb(bronze, [0.351, 2.804, -0.078], [0.648, 2.562, -0.123], 0.239)
  limb(bronze, [0.648, 2.562, -0.123], [0.321, 2.266, 0.097], 0.187)
  limb(bright, [0.321, 2.266, 0.097], [0.209, 2.126, 0.142], 0.117)
  for (let i = -2; i <= 2; i++) {
    const w = i * 0.041
    limb(
      i % 2 ? 0xf0e7de : 0xfffaf3,
      [-0.196 + w, 2.769, 0.412],
      [-0.147 + w * 1.93, 2.342 + w, 0.42 + 0.046 * Math.cos(i * 3.4)],
      0.138,
      0.093,
    )
  }
  face(0.021, 3.208, -0.015, 0.437, -0.442, false, 0.082)
  finish('Լա Բոհեմ')
}
function fountain(time) {
  const granite = 0x716864
  cyl(granite, 0, 0.081, 0, 0.446, 0.16)
  cyl(0x534641, 0, 0.526, 0, 0.237, 0.803)
  for (const h of [0.202, 0.747, 0.867]) cyl(granite, 0, h, 0, 0.277, 0.092)
  cyl(0xa2917f, 0, 0.982, 0, 0.373, 0.19)
  cyl(0x4c797a, 0, 1.081, 0, 0.297, 0.016)
  cyl(bright, 0, 1.116, 0, 0.035, 0.118)
  spray(time, (jet) => jet(0, 1.161, 0, 0, 1.924, 0.061, 84, 0.079, 0), 0.861)
}
function clockFace() {
  return paint(384, 384, (c) => {
    c.fillStyle = '#37352f'
    c.fillRect(0, 0, 384, 384)
    c.translate(192, 192)
    c.beginPath()
    c.arc(0, 0, 175, 0, TAU)
    c.fillStyle = '#fff0c5'
    c.fill()
    c.strokeStyle = '#bc8e48'
    c.lineWidth = 7
    c.stroke()
    for (let i = 0; i < 60; i++) {
      c.fillStyle = '#362d26'
      c.fillRect(-2.5, -166, 5, i % 5 ? 8 : 21)
      c.rotate(PI / 30)
    }
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = 'bold 33px serif'
    for (let j = 1; j <= 12; j++) c.fillText(j, 121 * Math.sin((PI * j) / 6), -121 * Math.cos((PI * j) / 6))
  })
}
function clockTower(hands) {
  const face = std(0xffe8c5, { map: clockFace(), emissive: 0x332713 })
  cyl(iron, 0, 0.258, 0, 0.311, 0.51)
  cyl(iron, 0, 2, 0, 0.107, 3.64)
  for (const [h, r] of [
    [0.512, 0.246],
    [0.623, 0.188],
    [3.206, 0.173],
    [3.447, 0.331],
  ])
    cyl(bright, 0, h, 0, r, 0.118)
  box(iron, 0, 4.011, 0, 1.034, 1.104, 1.034)
  for (let k = 0; k < 4; k++) {
    const a = (k * PI) / 2
    decal(face, 0.521 * Math.sin(a), 4.011, 0.521 * Math.cos(a), 1.029, 1.029, a)
    const base = new T.Group()
    base.position.set(0.546 * Math.sin(a), 4.011, 0.546 * Math.cos(a))
    base.rotation.y = a
    scene.add(base)
    const arms = []
    for (const size of [0.251, 0.365]) {
      const rod = new T.BoxGeometry(0.031, size, 0.022).translate(0, size * 0.42, 0)
      arms.push(mesh(rod, flat(0x272320), 0, 0, 0.009 * arms.length, false, base))
    }
    hands.push(arms)
  }
  for (const h of [3.438, 4.58]) box(bright, 0, h, 0, 1.177, 0.071, 1.177)
  cyl(iron, 0, 4.682, 0, 0.516, 0.151)
  orb(bright, 0, 4.873, 0, 0.192)
}
function seat() {
  for (let i = -2; i <= 2; i++) {
    box(0x8a5a37, 0, 0.471, i * 0.11, 2.621, 0.082, 0.094)
    box(0x88512e, 0, 0.841 + 0.12 * i, -0.289, 2.621, 0.093, 0.052)
  }
  for (const s of pair) {
    box(iron, 0.976 * s, 0.545, -0.297, 0.061, 1.145, 0.072)
    box(iron, 0.976 * s, 0.23, 0.226, 0.074, 0.463, 0.073)
    box(iron, 0.976 * s, 0.394, 0, 0.084, 0.082, 0.626)
  }
}
function walkOfFame() {
  // Thirty Armenian inscriptions share one UV atlas and one draw call.
  const cols = 6,
    cell = 336,
    rows = Math.ceil(stars.length / cols)
  const map = paint(cell * cols, cell * rows, (c) => {
    for (let i = 0; i < stars.length; i++) {
      c.save()
      c.translate(((i % cols) + 0.5) * cell, (Math.floor(i / cols) + 0.5) * cell)
      c.fillStyle = '#393634'
      c.fillRect(-168, -168, 336, 336)
      c.strokeStyle = '#be9860'
      c.lineWidth = 4
      c.strokeRect(-157, -157, 314, 314)
      c.strokeStyle = '#e6c381'
      c.lineWidth = 9
      c.strokeRect(-103, -103, 206, 206)
      c.rotate(PI / 4)
      c.strokeRect(-103, -103, 206, 206)
      c.rotate(-PI / 4)
      const [first, ...last] = stars[i].hy.split(' (')[0].split(' ')
      c.textAlign = 'center'
      c.fillStyle = '#ffe7b7'
      c.font = 'bold 22px "Noto Sans Armenian"'
      c.fillText(first.toUpperCase(), 0, -7, 181)
      c.fillText(last.join(' ').toUpperCase(), 0, 21, 181)
      c.font = '600 12px sans-serif'
      c.fillText(stars[i].name.split(' (')[0], 0, 52, 133)
      c.restore()
    }
  })
  map.anisotropy = 4
  const faces = stars.map((q, i) => {
    const g = new T.PlaneGeometry(1.236, 1.236).rotateX(-PI / 2).rotateY(-0.759)
    const uv = g.attributes.uv
    for (let j = 0; j < uv.count; j++)
      uv.setXY(
        j,
        ((i % cols) + 0.007 + 0.986 * uv.getX(j)) / cols,
        1 - (Math.floor(i / cols) + 0.993 - 0.986 * uv.getY(j)) / rows,
      )
    return g.translate(q.u, 0.033, q.v)
  })
  mesh(mergeGeometries(faces), std(0xfff6e1, { map, roughness: 0.594 }), 0, 0, 0, false)
}

// Bake each chess silhouette once, then instance the actual position.
function board() {
  const pieces = {}
  for (const type of 'prnbqk') {
    flush()
    const start = scene.children.length
    figure(type, 0, 0, 0, 0.728, 0xffffff, 1)
    flush()
    const geometry = [],
      m = new T.Matrix4()
    for (const batch of scene.children.slice(start)) {
      for (let n = 0; n < batch.count; n++) {
        batch.getMatrixAt(n, m)
        geometry.push(batch.geometry.clone().applyMatrix4(m))
      }
      scene.remove(batch)
      batch.dispose()
    }
    const g = mergeGeometries(geometry)
    const shape = new T.InstancedMesh(g, std(0xffffff, { roughness: 0.43 }), 32)
    shape.castShadow = shape.receiveShadow = true
    shape.frustumCulled = false
    shape.count = 0
    scene.add(shape)
    pieces[type] = shape
  }
  box(0x584942, 0, 0.089, 0, 5.414, 0.2, 5.414)
  for (let j = 0; j < 8; j++)
    for (let i = 0; i < 8; i++)
      box((i + j) % 2 ? 0x393336 : 0xe8d5b4, (i - 3.5) * 0.642, 0.213, (j - 3.5) * 0.642, 0.639, 0.067, 0.639)
  let last = ''
  const colour = new T.Color()
  return () => {
    const fen = matchPosition()
    if (fen === last) return
    last = fen
    for (const q of Object.values(pieces)) q.count = 0
    let i = 0
    for (const token of fen) {
      if (token === '/') continue
      if (+token) {
        i += Number(token)
        continue
      }
      const piece = pieces[token.toLowerCase()],
        white = token !== token.toLowerCase()
      const m = new T.Matrix4().makeRotationY(white ? PI : 0)
      const index = piece.count++
      piece.setMatrixAt(
        index,
        m.setPosition(((i % 8) - 3.5) * 0.642, 0.254, (Math.floor(i / 8) - 3.5) * 0.642),
      )
      piece.setColorAt(index, colour.set(white ? 0xfff4da : 0x201f23))
      i++
    }
    for (const q of Object.values(pieces)) {
      q.instanceMatrix.needsUpdate = true
      if (q.instanceColor) q.instanceColor.needsUpdate = true
    }
  }
}
export function squareArt(build) {
  const hands = [],
    time = { value: 0 }
  let update
  const groups = [
    build(cinemaCafe, 'Կինոսրճարան', cinemaVeranda),
    build(cafe, 'Նաիրի', terrace),
    build(clock, 'Ժամացույց', () => clockTower(hands)),
    build(singer, 'Լա Բոհեմ', memorial),
    build(square, 'Կինոաստղեր', walkOfFame, 0),
    build(chess, 'Շախմատ', () => {
      update = board()
    }),
    build(bench, 'Խաչատրյան', seat),
    build(water, 'Ցայտաղբյուր', () => fountain(time)),
  ]
  return (p, t) => {
    const visible = Math.hypot(p.x - singer.origin.x, p.z - singer.origin.z) < 161
    for (const g of groups) g.visible = visible
    if (!visible) return
    time.value = t
    update?.()
    const minute = 42 + (Math.floor(t / 35) % 18)
    const hour = (evening.value > 0.5 ? 9 : 6) + minute / 60
    for (const [h, m] of hands) {
      h.rotation.z = (-hour * PI) / 6
      m.rotation.z = (-minute * PI) / 30
    }
  }
}
