import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { paint, PI, label } from './engine.js'
import { resident } from './residents.js'
import { layout, seat, pitch, spacing, rise, screenZ, programs } from './cinemaPlan.js'
const pair = [-1, 1],
  gold = 0xc89a53,
  ivory = 0xeed9b5,
  oak = 0x73422d,
  black = 0x181622,
  velvet = 0x601d27
const white = 0xffebce
const mats = {
  panel: new T.MeshStandardMaterial({ roughness: 0.72 }),
  trim: new T.MeshStandardMaterial({ metalness: 0.26, roughness: 0.34 }),
  lit: new T.MeshBasicMaterial({ toneMapped: false }),
}
const cube = new T.BoxGeometry(),
  cylinder = new T.CylinderGeometry(0.5, 0.5, 1, 16),
  orb = new T.SphereGeometry(0.5, 12, 9)
const pad = new RoundedBoxGeometry(1, 1, 1, 1, 0.106),
  plane = new T.PlaneGeometry()
function room(lobby) {
  const stage = new T.Scene(),
    eye = new T.PerspectiveCamera(63, 1, 0.031, 79)
  stage.background = new T.Color(0x141219)
  const batches = new Map(),
    t = new T.Object3D()
  function piece(shape, material, c, x, y, z, w, h, d, angle = 0, tilt = 0, roll = 0) {
    const key = material.id + '/' + shape.id
    if (!batches.has(key)) batches.set(key, { shape, material, parts: [] })
    t.position.set(x, y, z)
    t.rotation.set(tilt, angle, roll, 'YXZ')
    t.scale.set(w, h, d)
    t.updateMatrix()
    batches.get(key).parts.push([t.matrix.clone(), new T.Color(c)])
  }
  function finish() {
    for (let { shape, material, parts } of batches.values()) {
      const batch = new T.InstancedMesh(shape, material, parts.length)
      for (let [j, [matrix, color]] of parts.entries()) {
        batch.setMatrixAt(j, matrix)
        batch.setColorAt(j, color)
      }
      stage.add(batch)
    }
    batches.clear()
  }
  const box = (...args) => piece(cube, mats.panel, ...args)
  const trim = (...args) => piece(cube, mats.trim, ...args)
  const glow = (...args) => piece(cube, mats.lit, ...args)
  const tube = (...args) => piece(cylinder, mats.panel, ...args)
  const bulb = (...args) => piece(orb, mats.lit, ...args)
  const soft = (...args) => piece(pad, mats.panel, ...args)
  const sign = (material, x, y, z, w, h, angle = 0) =>
    piece(plane, material, 0xffffff, x, y, z, w, h, 1, angle)
  function point(c, value, x, y, z, r) {
    const p = new T.PointLight(c, value, r, 1.7)
    p.position.set(x, y, z)
    stage.add(p)
    return p
  }
  const ambient = new T.HemisphereLight(
    lobby ? 0xfff5e8 : 0xe4e8ff,
    lobby ? 0xbaa2a1 : 0xbb9a93,
    lobby ? 1.73 : 1.21,
  )
  const sun = new T.DirectionalLight(lobby ? 0xffe5b6 : 0xffe8d9, lobby ? 1.27 : 1.51)
  sun.position.set(-4, 9, -5)
  stage.add(ambient, sun)
  return { stage, eye, box, soft, tube, glow, bulb, point, sign, trim, piece, finish, ambient, sun }
}
function material(floor) {
  let seed = 782
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const map = paint(512, 512, (c, w, h) => {
    c.fillStyle = floor ? '#e2d3c4' : '#a7a29c'
    c.fillRect(0, 0, w, h)
    if (floor) {
      for (let i = 0; i < 6; i++)
        for (let j = 0; j < 6; j++) {
          c.strokeStyle = '#6a4c39'
          c.lineWidth = 2
          c.strokeRect(i * 102.4, j * 102.4, 102.4, 102.4)
          c.save()
          c.translate(i * 102.4, j * 102.4)
          c.rotate(PI * 0.25)
          c.fillStyle = '#633b2b'
          c.fillRect(-9, -9, 18, 18)
          c.restore()
        }
      for (let j = 0; j < 69; j++) {
        const x = rnd() * w
        c.beginPath()
        for (let i = 0; i <= h; i += 7) c.lineTo(x + 23 * Math.sin(i * 0.022 + x) + rnd() * 7, i)
        c.strokeStyle = '#60351e1d'
        c.stroke()
      }
    } else {
      for (let i = 0; i <= w; i += 32)
        for (let j = 0; j <= h; j += 32) {
          c.strokeStyle = '#ffd5878a'
          c.strokeRect(i - 5, j - 5, 10, 10)
          c.fillStyle = '#483427a5'
          c.fillRect(i - 2, j - 2, 4, 4)
        }
    }
    for (let k = 0; k < 45093; k++) {
      c.fillStyle = k % 2 ? '#34191329' : '#ffffff3d'
      c.fillRect(w * rnd(), h * rnd(), 1.7, 1.4)
    }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  return new T.MeshStandardMaterial({ map, roughness: floor ? 0.24 : 0.87 })
}
const billboard = (q) => {
  const map = paint(512, 820, (c, w, h) => {
    const blue = q === programs[1]
    const sky = c.createLinearGradient(0, 0, 0, h)
    sky.addColorStop(0, blue ? '#132a45' : '#711737')
    sky.addColorStop(0.72, blue ? '#f7cd98' : '#faac6c')
    c.fillStyle = sky
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#ffe7ae'
    c.beginPath()
    c.arc(blue ? 334 : 225, 339, 147, 0, PI * 2)
    c.fill()
    c.fillStyle = blue ? '#204566' : '#86302e'
    c.fill(
      new Path2D(
        'M0 443 L75 410 L118 354 L160 339 L203 293 L231 289 L309 396 L346 376 L379 332 L422 400 L512 447 L512 820 L0 820 Z',
      ),
    )
    c.fillStyle = '#ffefd4'
    c.fill(
      new Path2D(
        'M118 354 L160 339 L203 293 L231 289 L281 357 L236 329 L230 336 L205 315 L180 352 L176 345 Z',
      ),
    )
    c.fillStyle = blue ? '#122333' : '#411c2e'
    c.fillRect(0, 541, w, 289)
    for (let i = 0; i < 30; i++) c.fillRect(i * 18, 464 + 59 * Math.sin(i * 7.452), 19, 132)
    for (let x of [146, 298]) {
      c.fillRect(x, 385, 45, 183)
      c.beginPath()
      c.moveTo(x - 8, 385)
      c.lineTo(x + 23, 331)
      c.lineTo(x + 53, 385)
      c.fill()
      c.fillRect(x + 20, 311, 5, 34)
      c.fillRect(x + 10, 321, 25, 5)
    }
    c.fillStyle = '#f7dcb1'
    c.textAlign = 'center'
    c.font = '700 36px "Noto Sans Armenian"'
    c.fillText('ՄՈՍԿՎԱ', 256, 79)
    c.font = '800 81px "Noto Sans Armenian"'
    c.fillText(q.title, 256, 655, 416)
    c.font = '600 34px "Inter Variable"'
    c.fillText(q.film.toUpperCase(), 256, 718)
    c.strokeStyle = '#ffe3ab'
    c.lineWidth = 3
    c.strokeRect(19, 19, w - 38, h - 38)
  })
  return new T.MeshBasicMaterial({ map, toneMapped: false })
}
function patron(stage, serial, x, y, z, a) {
  const [model, tile, shirt] = [
    [2, 1, 0xa37257],
    [4, 13, 0x527070],
    [6, 11, 0xf1d6b8],
    [7, 4, 0x97383f],
    [3, 8, 0x697aaf],
    [5, 5, 0xfdfbfa],
  ][serial % 6]
  const r = resident(0, () => new T.Object3D(), model, { tile, serial, shirt })
  stage.add(r.group)
  r.pos.set(x, y, z)
  r.group.rotation.y = a
  return r
}
export function cinemaLobby() {
  const r = room(true),
    { box, soft, trim, tube, bulb, glow, sign, point, piece } = r
  const marble = material(true)
  marble.map.repeat.set(6, 3)
  piece(plane, marble, 0xffffff, 0, 0, 0, 26, 14.68, 1, 0, -PI / 2)
  box(0xe5cba7, 0, 4.78, -7.29, 26.28, 9.65, 0.39)
  box(0xe6d9bb, 0, 9.63, 0, 26, 0.3, 15)
  const poster = programs.map(billboard)
  const crest = label('ԿԻՆՈԹԱՏՐՈՆ    ՄՈՍԿՎԱ', '#502326', '#ffdf9b', 9)
  const counter = label('ՏՈՄՍԱՐԿՂ    /    TICKETS', '#203537', '#ffe2ac', 6.78)
  const balcony = (x, z, length, a) => {
    const w = Math.round(length / 0.22)
    for (let i = 0; i < w; i++) {
      const d = ((i + 0.5) / w - 0.5) * length,
        u = x + Math.cos(a) * d,
        v = z - Math.sin(a) * d
      tube(ivory, u, 5.416, v, 0.085, 1.049, 0.085)
      tube(0xf5e4c8, u, 5.269, v, 0.137, 0.354, 0.137)
      tube(0xf3e5c6, u, 5.837, v, 0.143, 0.102, 0.143)
    }
    trim(oak, x, 5.976, z, length, 0.128, 0.188, a)
    for (let j = 0; j < 3; j++)
      box(j === 1 ? gold : ivory, x, 4.623 + 0.173 * j, z, length, 0.184, 0.256 - 0.038 * j, a)
  }
  for (let s of pair) {
    box(ivory, 12.98 * s, 4.8, 0, 0.32, 9.6, 14.75)
    box(0xd4b891, 0, 2.28, s * 7.281, 26, 4.54, 0.22)
    box(ivory, 0, 4.517, s * 5.32, 26, 0.51, 4.147)
    box(ivory, 10.929 * s, 4.527, 0, 4.139, 0.494, 6.61)
    balcony(0, s * 3.29, 17.91, 0)
    balcony(8.939 * s, 0, 6.76, PI / 2)
    box(oak, 0, 0.35, s * 7.102, 25.7, 0.69, 0.21)
    for (let j = -2; j <= 2; j++) {
      const x = 4.3 * j
      if (j !== 0) {
        tube(ivory, x, 2.207, s * 3.15, 0.481, 4.434, 0.481)
        for (let k = 0; k < 5; k++) {
          box(
            k === 1 ? gold : ivory,
            x,
            0.117 + 0.112 * k,
            s * 3.15,
            0.822 - 0.068 * k,
            0.12,
            0.822 - 0.068 * k,
          )
          box(
            k === 1 ? gold : ivory,
            x,
            4.204 - 0.106 * k,
            s * 3.15,
            0.957 - 0.104 * k,
            0.119,
            0.957 - 0.104 * k,
          )
        }
        for (let a of [-1, 1]) {
          trim(gold, x + 0.248 * a, 3.691, 3.15 * s - 0.178, 0.072, 0.29, 0.098)
          trim(gold, x + 0.242 * a, 3.691, 3.15 * s + 0.178, 0.072, 0.29, 0.098)
        }
      }
      const t = x
      box(gold, t, 7.558, s * 7.06, 1.484, 1.484, 0.217, 0, 0, PI / 4)
      glow(white, t, 7.558, s * 6.931, 1.254, 1.254, 0.042, 0, 0, PI / 4)
    }
    for (let j = 0; j < 6; j++) {
      const x = s * (0.944 + j * 2.128)
      box(oak, x, 2.186, 7.033, 2.052, 4.281, 0.14)
      for (let u of pair) box(0x505960, x + 0.451 * u, 2.07, 6.947, 0.811, 3.65, 0.031)
    }
    for (let n of [-1, 1]) {
      const x = s * (8.6 + n * 1.146)
      trim(0x4f2b24, x, 1.705, -6.961, 2.27, 3.415, 0.231)
      for (let j of pair) {
        box(s === 1 ? 0x1c3047 : velvet, x + j * 0.527, 1.691, -6.806, 1.024, 3.237, 0.08)
        trim(gold, x + j * 0.134, 1.381, -6.686, 0.039, 0.671, 0.071)
      }
    }
    const hall = programs[+(s > 0)]
    const color = s > 0 ? '#123464' : '#721827'
    sign(label(hall.hy + '   /   ' + hall.name, color, '#ffedcd', 6.3), s * 8.6, 3.882, -6.761, 4.517, 0.674)
    for (let m of [4.775, 11.765]) {
      trim(gold, s * m, 2.083, -6.929, 1.916, 3.135, 0.178)
      sign(poster[+(s > 0)], s * m, 2.074, -6.796, 1.794, 2.992)
    }
    for (let j = -2; j <= 2; j++) {
      trim(gold, 12.683 * s, 2.26, j * 2.66, 0.203, 3.326, 2.132)
      sign(poster[+(j % 2 === 0)], 12.53 * s, 2.258, j * 2.66, 1.99, 3.139, (-s * PI) / 2)
    }
    soft(velvet, s * 11.7, 0.44, 0, 1.182, 0.531, 4.48)
    soft(velvet, s * 12.126, 0.956, 0, 0.271, 0.861, 4.432)
    trim(gold, s * 11.692, 0.171, 0, 1.195, 0.076, 4.483)
    for (let j = 0; j < 13; j++) {
      const x = j * 1.781 - 10.691
      box(j % 2 ? 0x936242 : oak, x, 8.934, s * 7.043, 1.799, 0.691, 0.216)
    }
  }
  // Three chandeliers under the light well.
  for (let x of [-6.41, 0, 6.41]) {
    tube(gold, x, 8.09, 0, 0.086, 3.18, 0.086)
    for (let j = 0; j < 13; j++) {
      const a = (j * 2 * PI) / 13
      trim(gold, x + Math.cos(a) * 0.577, 6.603, Math.sin(a) * 0.577, 1.211, 0.039, 0.047, -a)
      tube(gold, x + Math.cos(a) * 1.103, 6.659, Math.sin(a) * 1.103, 0.099, 0.196, 0.099)
      bulb(white, x + Math.cos(a) * 1.103, 6.933, Math.sin(a) * 1.103, 0.29, 0.41, 0.29)
    }
    bulb(white, x, 6.451, 0, 0.762, 0.791, 0.762)
    point(0xffdc9e, 12.3, x, 6.04, 0, 11)
  }
  // The box office sits below the red fascia, straight ahead from the doors.
  box(0x342524, 0, 2.241, -6.948, 6.52, 4.5, 0.312)
  for (let j = -1; j <= 1; j++) {
    box(0xa3774b, 2.044 * j, 1.186, -6.699, 1.947, 2.136, 0.258)
    box(0x3e2c24, 2.044 * j, 1.339, -6.533, 1.763, 1.946, 0.144)
  }
  for (let k = 0; k < 59; k++)
    box(k % 2 ? 0x845331 : oak, (k - 29) * 0.101, 0.528, -4.586, 0.091, 1.061, 0.352)
  trim(black, 0, 1.098, -4.736, 6.133, 0.11, 0.856)
  trim(gold, 0, 0.12, -4.394, 6.028, 0.143, 0.054)
  for (let j of [-2, 0, 2]) {
    box(black, j + 0.276, 1.437, -4.778, 0.71, 0.427, 0.132)
    trim(gold, j + 0.276, 1.26, -4.778, 0.081, 0.321, 0.093)
    glow(0xffd996, j - 0.458, 1.222, -4.463, 0.354, 0.116, 0.133)
  }
  sign(crest, 0, 3.628, -4.56, 7.309, 0.864)
  sign(counter, 0, 2.727, -4.58, 4.311, 0.641)
  trim(gold, 0, 3.115, -4.579, 7.469, 0.048, 0.12)
  point(0xffdfbd, 8.16, 0, 3.368, -3.693, 8)
  const guests = [
    [0, -5.294, 0],
    [-1.97, -5.287, 0.166],
    [1.94, -5.285, -0.266],
    [-2.52, -3.452, PI],
    [5.33, -0.42, 1.38],
    [6.425, -0.54, -1.449],
    [-9.93, 2.84, 0.96],
    [9.376, -5.424, PI],
  ].map(([x, z, a], i) => patron(r.stage, i, x, 0, z, a))
  r.finish()
  return { ...r, guests }
}

function titleCard(id) {
  const q = programs[id]
  return paint(1536, 864, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, id ? '#16233a' : '#510c27')
    g.addColorStop(0.68, id ? '#de9869' : '#eb8462')
    g.addColorStop(1, '#2a1324')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#ffdda6'
    c.beginPath()
    c.arc(1021, 514, 179, 0, 2 * PI)
    c.fill()
    c.fillStyle = id ? '#263144' : '#592033'
    c.fill(
      new Path2D(
        'M0 517 L294 496 L519 437 L598 419 L704 460 L774 471 L901 412 L964 333 L1003 316 L1107 446 L1182 496 L1222 446 L1274 401 L1391 506 L1536 563 L1536 864 L0 864 Z',
      ),
    )
    c.fillStyle = '#ffe7cd'
    c.fill(
      new Path2D('M881 430 L965 331 L1003 316 L1099 435 L1019 390 L1001 394 L984 361 L938 413 L927 396 Z'),
    )
    c.fillStyle = '#171423'
    for (let i = 0; i < 115; i++)
      c.fillRect(i * 14, 558 + 29 * Math.sin(i * 0.76) + 44 * Math.cos(i * 0.235), 15, 288)
    for (let x of [234, 344, 508]) {
      c.fillRect(x, 456, 49, 173)
      c.beginPath()
      c.moveTo(x - 11, 456)
      c.lineTo(x + 24, 388)
      c.lineTo(x + 61, 456)
      c.fill()
      c.fillRect(x + 22, 367, 6, 43)
      c.fillRect(x + 10, 378, 31, 6)
    }
    c.textAlign = 'center'
    c.fillStyle = '#ffecd1'
    c.font = '600 38px "Noto Sans Armenian"'
    c.fillText('ԿԻՆՈԹԱՏՐՈՆ   ՄՈՍԿՎԱ', 768, 112)
    c.font = '800 132px "Noto Sans Armenian"'
    c.fillText(q.title, 768, 268)
    c.font = '600 48px "Inter Variable"'
    c.fillText(q.film.toUpperCase().split('').join('   '), 768, 706)
    c.strokeStyle = '#e4b783'
    c.lineWidth = 3
    c.strokeRect(32, 32, w - 64, h - 64)
  })
}
export function screeningRoom(id) {
  const r = room(false),
    { box, trim, tube, glow, soft, piece, point } = r
  const a = layout(id),
    back = a.back,
    height = 10.43,
    mid = (back - 3.96) / 2,
    depth = back + 8.63
  const floor = material(false),
    c = a.color,
    dark = id ? 0x112552 : 0x59141f
  floor.map.repeat.set(13, 0.97)
  const carpet = (y, z, w, d) => piece(plane, floor, 0x847061, 0, y, z, w, d, 1, 0, -PI / 2)
  carpet(0, -3.25, a.wall * 2, 5.68)
  box(black, 0, a.level + 5.58, back + 2.471, 2 * a.wall + 1, 11.79, 0.361)
  box(black, 0, 4.94, -6.246, 2 * a.wall, 11.28, 0.315)
  box(id ? 0x122543 : 0x907a6c, 0, height, mid, 2 * a.wall, 0.254, depth)
  const lights = id ? 0x628cff : 0xff9d8c
  const w = 14.64,
    h = (w * 9) / 16
  box(0x101019, 0, 5.169, screenZ - 0.05, w + 0.425, h + 0.342, 0.168)
  const screen = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, map: titleCard(id) })
  const screenMesh = new T.Mesh(new T.PlaneGeometry(w, h), screen)
  screenMesh.position.set(0, 5.169, screenZ + 0.106)
  r.stage.add(screenMesh)
  for (let k of pair) {
    const x = k * a.wall
    box(id ? 0xcfab89 : 0xb77a50, x, 4.82, mid, 0.29, 11.19, depth)
    for (let j = 0; j < 32; j++) {
      const z = mid + depth * ((j + 0.5) / 32 - 0.5)
      box(j % 2 ? 0x76563f : 0x926745, x - k * 0.154, 4.951, z, 0.046, 10.51, 0.018)
      if (j % 4 === 2) {
        box(black, x - k * 0.397, 5.636, z, 0.483, 0.768, 0.528, 0, 0, -k * 0.093)
        box(black, x - k * 0.233, 4.568, z, 0.153, 0.415, 0.332)
        glow(white, x - k * 0.243, 4.417, z, 0.145, 0.102, 0.28)
      }
    }
    for (let i = 0; i < 14; i++) {
      tube(
        dark,
        k * (w / 2 + 0.454 + 0.23 * i),
        4.966,
        -5.633 - 0.143 * Math.cos(i * 2.642),
        0.397,
        10.039,
        0.383,
      )
    }
    for (let j = 0; j < 18; j++) {
      const z = mid + depth * ((j + 0.5) / 18 - 0.5)
      box(0x2a2426, x * 0.56, 10.22, z, a.wall * 0.727, 0.19, 0.019)
      if (j % 2) glow(id ? 0xbcdfff : white, x * 0.59, 10.26, z, 0.571, 0.114, 1.072)
      if (id) glow(0x698cff, x * 0.87, 10.201, z, 0.077, 0.159, depth / 18)
    }
    for (let m = 0; m < 3; m++) {
      const z = back - 4.026 - m * 5.356
      box(black, x - k * 0.544, 6.026, z, 1.134, 0.435, 3.91)
      box(black, x - k * 0.881, 6.465, z, 0.45, 0.527, 3.941)
    }
    box(velvet, x - 0.199 * k, 1.417, -2.519, 0.18, 2.86, 2.023)
    glow(0x40dfa1, x - 0.303 * k, 3.146, -2.519, 0.12, 0.263, 0.76)
  }
  const seatColor = id ? 0x143f89 : 0xa50f29
  for (let tier = 0; tier < 2; tier++) {
    const n = tier ? a.balcony : a.seats
    for (let j = 0; j < (tier ? 4 : a.rows); j++) {
      const { z, y } = seat(id, tier, j, 0)
      const step = tier ? 0.27 : rise
      box(0x362c2d, 0, y - step / 2 - 0.01, z, a.wall * 2, step, pitch + 0.012)
      carpet(y, z, a.wall * 2, pitch)
      for (let k of pair) {
        box(0xbdac9a, a.side * k, y + 0.005, z - 0.455, 1.653, 0.017, 0.046)
        glow(0xffb74c, k * (a.half + 0.108), y + 0.021, z - 0.38, 0.054, 0.048, 0.102)
      }
      // Fixed, upholstered clamshell seats. Staggered piping follows the rake.
      for (let i = 0; i < n; i++) {
        const { x } = seat(id, tier, j, i)
        const fabric = (i + 3 * j) % 7 ? seatColor : c
        box(black, x, y + 0.317, z, 0.17, 0.413, 0.269)
        box(black, x, y + 0.067, z, 0.39, 0.093, 0.424)
        soft(black, x, y + 0.684, z + 0.169, 0.58, 0.863, 0.144, 0, 0.105)
        soft(fabric, x, y + 0.725, z + 0.124, 0.564, 0.816, 0.192, 0, 0.109)
        soft(fabric, x, y + 0.486, z - 0.111, 0.534, 0.137, 0.53)
        soft(fabric, x, y + 1.019, z + 0.178, 0.566, 0.204, 0.214, 0, 0.104)
        trim(dark, x, y + 0.898, z + 0.255, 0.471, 0.015, 0.027)
        for (let k of pair) {
          if (k === 1 && i < n - 1) continue
          box(black, x + k * spacing * 0.5, y + 0.373, z, 0.074, 0.559, 0.192)
          soft(black, x + k * spacing * 0.5, y + 0.674, z - 0.075, 0.091, 0.083, 0.498)
        }
      }
    }
  }
  carpet(a.level, back + 0.868, a.wall * 2, 2.821)
  const rail = back - 3.474
  box(black, 0, a.balconyY - 0.328, back - 0.702, a.wall * 2, 0.61, 5.653)
  box(black, 0, a.balconyY + 0.237, rail, 2 * a.wall, 0.92, 0.314)
  trim(0x544746, 0, a.balconyY + 0.749, rail, a.wall * 2, 0.109, 0.214)
  for (let i = -6; i <= 6; i++) {
    const x = (i * a.wall) / 6.7
    box(i % 2 ? dark : c, x, 5.675, back + 2.116, a.wall / 6.7 - 0.072, 9.127, 0.126)
    glow(lights, x - 0.725, 5.91, back + 1.994, 0.058, 8.32, 0.085)
    glow(lights, x - 0.725, a.balconyY - 0.672, back - 0.782, 0.049, 0.065, 5.423)
  }
  box(black, 0, 8.699, back + 1.892, 5.816, 0.991, 0.331)
  for (let i of [-1, 0, 1]) glow(i ? 0x8a908f : 0xdde6fd, i * 2, 8.661, back + 1.697, 1.136, 0.257, 0.049)
  const spill = point(0xffe2ca, 32, 0, 5.46, -4.493, 16)
  const lightsBack = point(lights, 15, 0, 4.18, back - 1, 9.833)
  const guests = []
  for (let [j, x] of [
    [1, 3],
    [1, 4],
    [4, 13],
    [5, 17],
    [5, 18],
    [8, 4],
    [8, 5],
    [10, 14],
    [11, 8],
    [11, 9],
    [12, 15],
    [12, 16],
  ]) {
    const p = seat(id, 0, j, x)
    const person = patron(r.stage, guests.length, p.x, p.y, p.z - 0.012, PI)
    guests.push(person)
  }
  r.finish()
  function lighting(strength) {
    r.ambient.intensity = 0.176 + strength * 1.364
    r.sun.intensity = 0.176 + strength * 1.606
    lightsBack.intensity = 4 + strength * 15
    spill.intensity = 28 + strength * 8
  }
  return { ...r, guests, screen, lighting, titleMap: screen.map }
}
export function animateGuests(room, dt, t, lobby, eye) {
  room.guests.forEach((p, i) => {
    p.group.visible = p.pos.distanceTo(eye.position) > 0.87
    if (!p.group.visible) return
    p.move(dt, 0)
    const b = p.bones
    if (lobby) {
      b.Head.rotation.y += 0.19 * Math.sin(i + t * 0.537)
      return
    }
    p.root.position.y = 0.68 / p.group.scale.y
    b.Head.rotation.x = 0.179 + 0.031 * Math.sin(i + 0.7 * t)
    for (let k of pair) {
      const side = k === -1 ? 'R' : 'L'
      b['UpperLeg_' + side].rotation.set(-1.523, -0.096 * k, 0, 'YXZ')
      b['LowerLeg_' + side].rotation.x = 1.423
      b['Foot_' + side].rotation.x = -0.021
      b['UpperArm_' + side].rotation.set(-0.279, -0.031 * k, 0.093 * k)
      b['LowerArm_' + side].rotation.set(-1.106, -0.39 * k, 0, 'YXZ')
    }
  })
}
