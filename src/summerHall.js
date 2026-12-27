// Open-air cinema, Tumanyan Street. The hall and its undercroft share the
// same section as the walkable floor in summerPlan. Reopened for the game.
import * as T from 'three'
import { scene, std, flat, paint, textures, label } from './engine.js'
import { Stone } from './stonework.js'
import {
  hall,
  deck,
  landing,
  tread,
  stepCount,
  start,
  first,
  split,
  seatStart,
  middle,
  rows,
  pitch,
  rise,
  fold,
  front,
  wings,
  posts,
} from './summerPlan.js'

const sand = 0xd7c8b5,
  concrete = 0xb2a695,
  iron = 0x3d3632,
  cream = 0xf0e3cb

// One shell bent from the front lip into a cupped backrest. All rows
// use the same vertex buffer, including the smaller bank over the stair.
function shells(seats) {
  const vertices = [],
    triangles = [],
    across = 8
  const sections = [
    [-0.225, 0.397, 0.193],
    [-0.214, 0.428, 0.22],
    [-0.16, 0.434, 0.232],
    [0.05, 0.412, 0.232],
    [0.117, 0.428, 0.232],
    [0.146, 0.47, 0.228],
    [0.154, 0.565, 0.228],
    [0.19, 0.727, 0.231],
    [0.222, 0.798, 0.212],
    [0.229, 0.82, 0.174],
    [0.25, 0.814, 0.174],
    [0.233, 0.753, 0.226],
    [0.187, 0.559, 0.228],
    [0.179, 0.466, 0.228],
    [0.144, 0.405, 0.228],
    [0.042, 0.381, 0.228],
    [-0.179, 0.4, 0.228],
    [-0.225, 0.397, 0.193],
  ]
  for (let i = 0; i < sections.length; i++) {
    const [z, y, w] = sections[i]
    for (let j = 0; j <= across; j++) {
      const u = (j * 2) / across - 1,
        v = u * u
      vertices.push(
        w * u,
        y + (y < 0.5 ? 0.017 : -0.043) * v,
        z - (y > 0.5 ? 0.03 : 0) * v + 0.031 * v * (z < -0.16),
      )
      if (!i || !j) continue
      const a = vertices.length / 3 - 1,
        b = a - across - 1
      triangles.push(b - 1, b, a, b - 1, a, a - 1)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geo.setIndex(triangles)
  geo.computeVertexNormals()
  const batch = new T.InstancedMesh(geo, std(0xffffff, { side: T.DoubleSide, roughness: 0.43 }), seats.length)
  const m = new T.Matrix4(),
    shade = new T.Color()
  const colors = [0xc7332a, 0xb1261c, 0xce4032, 0xa92720, 0xc12722, 0xbd3726, 0xcd3329]
  const ids = [],
    uvs = []
  seats.forEach(({ x, y, z, angle, num }, i) => {
    m.makeRotationY(angle).setPosition(x, y, z)
    batch.setMatrixAt(i, m)
    batch.setColorAt(i, shade.set(colors[(i * 37 + num * 3 + Math.floor(i / 7)) % colors.length]))
    for (const [u, v] of [
      [0, 0],
      [0, 1],
      [1, 1],
      [0, 0],
      [1, 1],
      [1, 0],
    ]) {
      const p = new T.Vector3(0.072 * (u - 0.5), 0.52 + 0.069 * v, 0.136 + 0.012 * v).applyMatrix4(m)
      ids.push(p.x, p.y, p.z)
      uvs.push((((num - 1) % 8) + u) / 8, 1 - (Math.floor((num - 1) / 8) + 1 - v) / 8)
    }
  })
  batch.receiveShadow = true
  batch.name = 'Summer Hall · pressed red seats'
  scene.add(batch)
  const tags = new T.BufferGeometry()
  tags.setAttribute('position', new T.Float32BufferAttribute(ids, 3))
  tags.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2))
  const numbers = paint(256, 256, (c, w, h) => {
    c.fillStyle = '#f2eada'
    c.fillRect(0, 0, w, h)
    c.textBaseline = 'middle'
    c.textAlign = 'center'
    c.font = 'bold 22px sans-serif'
    c.fillStyle = '#292423'
    for (let n = 0; n < 64; n++) c.fillText(n + 1, 16 + (n % 8) * 32, 17 + Math.floor(n / 8) * 32)
  })
  const labels = new T.Mesh(tags, std(0xffffff, { map: numbers }))
  scene.add(labels)
  return { batch, labels }
}

function letterbox(f) {
  f.box(iron, 0, 5.84, 0, 16.64, 11.68, 2.29)
  f.panel(0, 0, deck + 0.87, 1.15, 16.66, concrete, 27.23)
  f.box(0x242120, 0, 8.03, 1.19, 15.86, 7.06, 0.17)
  // The same Yerevan panorama as the skyline. This static title card
  // uses no video decoder or second render of the city.
  const map = paint(1024, 448, (c, w, h) => {
    const im = textures.panorama
    const rawHeight = (im.width * h) / w
    c.drawImage(im, 0, (im.height - rawHeight) * 0.54, im.width, rawHeight, 0, 0, w, h)
    const g = c.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#352d2033')
    g.addColorStop(0.48, '#cb76400a')
    g.addColorStop(1, '#151c26e0')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#fff4df'
    c.textAlign = 'center'
    c.font = 'bold 55px "Noto Sans Armenian", sans-serif'
    c.fillText('Ե Ր Ե Վ Ա Ն', 512, 357)
    c.font = '21px Georgia, serif'
    c.fillText('1  9  6  6', 512, 404)
    for (const x of [353, 569]) c.fillRect(x, 396, 102, 1)
  })
  f.sign(flat(0xffffff, { map, toneMapped: false }), 0, 8.03, 1.289, 15.38, 6.66)
  f.box(0x796954, 0, 11.68, 0.24, 16.94, 0.18, 3.14)
  for (const s of wings) {
    f.box(sand, s * 8.11, 5.86, 0.2, 0.51, 11.72, 2.82)
    f.panel(s * 8.11, 0.17, 11.69, 1.62, 0.53, cream, 27.31)
    for (let i = 0; i < 5; i++) f.box(iron, s * (6.75 + 0.2 * i), 4.18, 1.39, 0.067, 0.67, 0.27)
  }
  for (let i = -8; i <= 8; i++) {
    f.box(iron, i, 11.93, 1.29, 0.042, 0.48, 0.038, 0, false)
    if (i < 8) f.box(iron, i + 0.5, 11.93, 1.29, 1.11, 0.032, 0.031, i % 2 ? 0.416 : -0.416, false)
  }
  f.box(iron, 0, 12.16, 1.29, 16.07, 0.051, 0.045, 0, false)
  f.panel(0, 4.419, 4.457, 1.31, 14.54, 0xffcf7c, 31)
  // The back looks at the yard: bare concrete between its pillars, and a door for the staff.
  const rear = f.shift(0, 0, Math.PI)
  rear.panel(0, 0, 11.62, 1.17, 16.62, concrete, 27.23)
  for (let i = -3; i <= 3; i++) rear.box(sand, i * 2.62, 5.81, 1.19, 0.38, 11.6, 0.32)
  for (const y of [3.86, 7.72]) rear.box(sand, 0, y, 1.18, 16.5, 0.27, 0.2)
  rear.box(0x6b5a4e, -6.55, 1.08, 1.17, 1.06, 2.16, 0.12)
}

function entrance(f) {
  f.box(concrete, 0, deck - 0.265, (landing + front) / 2, 15.28, 0.53, landing - front)
  for (const s of wings) {
    f.box(sand, 4.74 * s, deck - 0.265, (first + landing) / 2, 5.8, 0.53, first - landing)
    f.box(sand, 7.64 * s, deck + 0.29, (first + front) / 2, 0.19, 1.53, first - front)
    f.box(iron, 7.64 * s, deck + 1.075, (first + front) / 2, 0.205, 0.045, first - front)
    const g = f.shift(s * split, 0, Math.PI / 2)
    const end = deck + rise * 7
    // Parapets stay high enough above the stair as the seating rises.
    g.quad(
      [
        [landing, 0, 0],
        [start, 0, 0],
        [start, end + 0.86, 0],
        [landing, deck + 0.86, 0],
      ],
      27.33,
      cream,
    )
    g.quad(
      [
        [landing, 0, s * 0.095],
        [start, 0, s * 0.095],
        [start, end + 0.86, s * 0.095],
        [landing, deck + 0.86, s * 0.095],
      ],
      27.33,
      sand,
    )
    g.box(
      concrete,
      (landing + start) / 2,
      (deck + end) / 2 + 0.89,
      0,
      Math.hypot(start - landing, end - deck),
      0.085,
      0.28,
      Math.atan2(end - deck, start - landing),
    )
    g.box(sand, start, (end + 0.86) / 2, 0, 0.18, end + 0.86, 0.21)
    g.box(sand, landing, deck + 0.13, 0, 0.18, 1.47, 0.21)
  }
  for (let i = 0; i < stepCount; i++) {
    const y = (deck * (stepCount - i)) / stepCount,
      z = landing + tread * (i + 0.5)
    f.box(i % 3 === 1 ? 0xbaac9a : 0xc8bba7, 0, y / 2, z, split * 2, y, tread + 0.001)
    f.box(cream, 0, y - 0.02, z + tread / 2, split * 2, 0.04, 0.043, 0, false)
    f.panel(0, y - 0.154, y - 0.045, z + tread / 2 + 0.003, split * 2, concrete, 21, 0.72)
    for (const s of wings)
      if (i % 3 === 1) f.panel(1.59 * s, y - 0.118, y - 0.064, z + tread / 2 + 0.012, 0.18, 0xffbf73, 31)
  }
  const pillars = new T.InstancedMesh(new T.CylinderGeometry(0.185, 0.396, 1, 14), std(sand), posts.length)
  const m = new T.Matrix4()
  posts.forEach(([x, z, y], i) => {
    pillars.setMatrixAt(i, m.makeScale(1, y - 0.32, 1).setPosition(x, (y - 0.32) / 2, z))
    f.box(iron, x, y - 0.56, z, 0.64, 0.33, 0.7)
  })
  pillars.castShadow = pillars.receiveShadow = true
  scene.add(pillars)
  const sign = f.shift(-2.24, 0)
  sign.box(iron, 0, 4.16, 18.86, 4.92, 0.81, 0.39)
  sign.sign(label('ԱՄԱՌԱՅԻՆ ԴԱՀԼԻՃ', '#392924', '#ffe3a5', 6.3), 0, 4.17, 19.066, 4.89, 0.766)
  sign.panel(0, 3.756, 3.81, 19.082, 4.9, 0xffcc82, 31)
  for (const x of [-1.52, 1.52]) sign.box(iron, x, 5.67, 18.86, 0.076, 2.28, 0.076)
}

function auditorium(b, f) {
  const seats = []
  const bridgeRows = 8
  function bank(x1, z1, x2, z2, y, n, offset = 0) {
    const dx = x2 - x1,
      dz = z2 - z1
    const g = b.edge([x1, z1], [x2, z2])
    g.box(iron, 0, y + 0.32, 0, g.width, 0.103, 0.105, 0, false)
    for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n
      if (j % 3 === 0 || j === n - 1)
        g.box(iron, (t - 0.5) * g.width, y + 0.167, 0, 0.084, 0.334, 0.093, 0, false)
      seats.push({ x: x1 + t * dx, z: z1 + t * dz, y, angle: -Math.atan(dz / dx), num: offset + j + 1 })
    }
  }
  function slab(x, z, u, v, y) {
    const top = [
      [x, y, z],
      [x, y, z + pitch],
      [u, y, v + pitch],
      [u, y, v],
    ]
    const bottom = top.map(([x, h, z]) => [x, h - 0.44, z])
    f.quad(top, 21, 0xbdb1a2, null, 0.89)
    f.quad(bottom, 21, 0x52423b)
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      f.quad([top[i], top[j], bottom[j], bottom[i]], 21, concrete, null, 0.64)
    }
    const g = b.edge([x, z], [u, v])
    g.box(0x6c5546, 0, y - 0.56, 0, g.width, 0.283, 0.121, 0, false)
  }
  function parapet(x, z, u, v, y) {
    const g = b.edge([x, z], [u, v])
    g.box(sand, 0, y - 0.125, 0, g.width + 0.04, 2.34, 0.178)
    g.box(0x756759, 0, y + 1.056, 0, g.width + 0.075, 0.045, 0.213, 0, false)
  }
  for (const { s, i, z, y, x, back, count } of rows) {
    const a = split * s,
      c = seatStart * s
    slab(a, z, c, z, y)
    slab(c, z, x, back, y)
    const limit = c + s * count * 0.505
    bank(c, z + 0.43, limit, z + 0.43 - fold(limit), y, count, s < 0 ? 0 : 24)
    f.box(cream, (a + c) / 2, y - 0.025, z, seatStart - split, 0.05, 0.05, 0, false)
    f.panel(a + s * 0.29, y - 0.157, y - 0.09, z - 0.01, 0.16, 0xffbe64, 31)
    const next = rows.find((r) => r.i === i + 1 && r.s === s)
    parapet(x, back, next?.x ?? x, next?.back ?? back + pitch, y)
    if (!next) {
      parapet(x, back + pitch, c, z + pitch, y)
      parapet(c, z + pitch, a, z + pitch, y)
    }
    if (z >= middle + bridgeRows * pitch - 0.1) parapet(a, z, a, z + pitch, y)
    if (!i) {
      parapet(s * 7.64, first, x, back, y)
      f.quad(
        [
          [s * 7.64, deck, first],
          [x, deck, back],
          [c, deck, z],
          [s * 7.64, deck, first],
        ],
        21,
        concrete,
      )
    }
  }
  for (let i = 0; i < bridgeRows; i++) {
    const y = deck + (7 + i) * rise,
      z = middle + pitch * i
    slab(-split, z, split, z, y)
    bank(-1.52, z + 0.45, 1.52, z + 0.45, y, 6, 18)
    if (!i) {
      f.box(sand, 0, y - 0.22, z, 2 * split, 0.98, 0.17)
      f.box(iron, 0, y + 0.29, z, 2 * split, 0.048, 0.19, 0, false)
    }
    if (i === bridgeRows - 1) parapet(-split, z + pitch, split, z + pitch, y)
  }
  return shells(seats)
}

function projection(f) {
  const g = f.shift(4.1, 23.26, 0.48)
  g.box(concrete, 0, 7.53, 0, 5.42, 7.65, 6.38)
  g.box(0x766556, 0, 11.42, 0, 5.69, 0.18, 6.69)
  g.box(sand, 1.86, 2, 0, 0.62, 4, 5.93)
  for (const s of wings) {
    g.box(cream, s * 2.41, 7.44, 0, 0.43, 8.03, 7.19)
    const end = g.shift(0, 0, s === 1 ? 0 : Math.PI)
    end.panel(0, 4.02, 11.26, 3.204, 4.61, sand, 27.3)
    end.box(iron, 0, 9.43, 3.36, 4.38, 1.68, 0.61)
    end.panel(0, 8.81, 10.05, 3.684, 4.15, 0x322824, 28)
    for (let i = -3; i <= 3; i++) end.box(0x887460, i * 0.63, 9.43, 3.698, 0.065, 1.52, 0.065)
    end.panel(0, 9.28, 9.6, 3.741, 0.33, 0xffdf8d, 31)
  }
}

export function buildSummerHall(build, stone) {
  let detail
  const group = build(
    hall,
    'Կինո Մոսկվա · Ամառային դահլիճ',
    () => {
      const b = new Stone(stone, false, 0, (x, z) => ({ x, z })),
        f = b.frame(0, 0)
      entrance(f)
      letterbox(f)
      projection(f)
      detail = auditorium(b, f)
      b.finish('Summer Hall · concrete tiers')
    },
    0,
  )
  return (p) => {
    const d = (p.x - hall.origin.x) ** 2 + (p.z - hall.origin.z) ** 2
    group.visible = d < 190 ** 2
    if (!group.visible) return
    detail.batch.visible = d < 80 ** 2
    detail.labels.visible = d < 45 ** 2
  }
}
