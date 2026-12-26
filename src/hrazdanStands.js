import * as T from 'three'
import { slices } from './westHill.js'
import { turf } from './stadium.js'
import { paint, paintNow, flat, mesh, mat, PI, box, std, scene } from './engine.js'
// Colours of the photographs of 2019 to 2025: raw concrete, sun bleached blue
// green seats above, yellow, orange and red ones below, rust red stair lines.
const steel = 0x6c747a,
  basalt = 0x5a5854,
  stone = 0x99958d,
  red = 0xb3372b,
  orange = 0xd56a2a,
  pale = 0xa3b5aa,
  rust = 0xa24a36,
  yellow = 0xe6b13a
let board
export function scoreHrazdan(goals, attempts) {
  if (!board) return
  const c = board.image.getContext('2d')
  c.fillStyle = '#161d24'
  c.fillRect(0, 0, 640, 154)
  c.font = '700 40px "Noto Sans Armenian",sans-serif'
  c.textAlign = 'center'
  c.fillStyle = '#e9d6b5'
  c.fillText('ՀՐԱԶԴԱՆ', 320, 53)
  c.font = '700 84px sans-serif'
  c.fillStyle = '#ffb744'
  c.fillText(goals + '   /   ' + attempts, 320, 137)
  board.needsUpdate = true
}
function pole(a, b, width, colour) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    dz = b[2] - a[2],
    l = Math.hypot(dx, dy, dz)
  box(
    colour,
    (a[0] + b[0]) / 2,
    (a[1] + b[1]) / 2,
    (a[2] + b[2]) / 2,
    width,
    width,
    l,
    null,
    -Math.asin(dy / l),
    Math.atan2(dx, dz),
    0,
    false,
  )
}
function lights(f, x, z) {
  const a = Math.atan2(x, z),
    sn = Math.sin(a),
    cs = Math.cos(a)
  const pos = (i, t) => {
    const w = (1 - t) * 3.72 + 1.5,
      v = (i % 3 ? 1 : -1) * w,
      u = (i < 2 ? 1 : -1) * w
    return [x + u * cs + (v - 4 * t) * sn, t * 43, z - u * sn + (v - 4 * t) * cs]
  }
  for (let i = 0; i < 4; i++) {
    pole(pos(i, 0), pos(i, 1), 0.318, steel)
    for (let k = 0; k < 9; k++) {
      const p = pos(i, k / 9),
        next = (i + 1) % 4
      pole(p, pos(next, k / 9), 0.173, steel)
      pole(p, pos(next, (k + 1) / 9), 0.137, steel)
    }
  }
  const mast = f.shift(x - 4 * sn, z - 4 * cs, PI - a)
  for (const s of [-1, 1]) for (const t of [0, 1, 2]) mast.box(steel, s * 1.7, 44.9 + t * 5, 0.68 + t * 1.36, 0.16, 5.1, 0.22, 0, false)
  mast.box(steel, 0, 62.4, 4.4, 0.09, 5.4, 0.09, 0, false)
  for (let j = 0; j < 13; j++) {
    const y = 43 + j * 1.235,
      d = 0.339 * j
    // A rail with a row of small lamps. The sky shows between the rows.
    mast.box(steel, 0, y - 0.3, d, 6.9, 0.16, 0.5)
    for (let i = -3; i <= 3; i++) mast.box(i % 2 ? 0x3f464c : mat.bulb, 0.95 * i, y, d + 0.1, 0.62, 0.46, 0.3, 0, false)
  }
}
function terraces(f) {
  const seat = new T.Object3D(),
    seats = [],
    rows = [],
    shade = new T.Color()
  for (let [i, q] of slices.entries()) {
    const { point, upper, gate, angle } = q
    const start = gate ? 12 : 0
    const curve = point(53)[0] !== point(70)[0]
    function pt(k, r, y) {
      const [x, z] = point(r)
      const w = curve ? r * Math.tan(PI / 56) : 4.305
      return [x + k * w * Math.cos(angle), y, z + k * w * Math.sin(angle)]
    }
    for (let j = start; j < 35; j++) {
      const r = 48 + j * 0.764,
        y = 0.45 + j * 0.397
      const tint = j < 14 ? yellow : j < 24 ? orange : red
      function strip(r, y, r1, y1, c) {
        f.quad([pt(-1, r, y), pt(1, r, y), pt(1, r1, y1), pt(-1, r1, y1)], 21, c, null, 0.91)
      }
      strip(r, y - 0.409, r, y, tint)
      strip(r, y, r + 0.767, y, basalt)
      if (i % 3 === 1)
        f.quad(
          [
            pt(-1, r, y + 0.039),
            pt(-0.68, r, y + 0.039),
            pt(-0.68, r + 0.77, y + 0.039),
            pt(-1, r + 0.77, y + 0.039),
          ],
          21,
          stone,
        )
      const n = curve ? Math.floor(r * 0.201) : 16,
        first = i % 3 === 1 ? 3 : 0
      const put = (list, u, wide, light) => {
        const [x, h, z] = pt(u, r + 0.481, y + 0.157)
        seat.position.set(x, h, z)
        seat.rotation.y = -angle
        seat.scale.set(wide, 0.336, 0.252)
        seat.updateMatrix()
        list.push([seat.matrix.clone(), shade.set(tint).multiplyScalar(light).clone()])
      }
      for (let k = first; k < n; k++) put(seats, ((k + 0.5) * 2) / n - 1, 0.441, 0.779 + 0.047 * ((i + j + k) % 7))
      put(rows, first / n, (curve ? (r + 0.481) * Math.tan(PI / 56) : 4.305) * 2 * (1 - first / n), 0.86)
    }
    if (gate) continue
    const [ax, az] = point(75)
    const stand = f.shift(ax, az, angle)
    // Outside: a dark wall behind leaning ribs that carry the walk under the rim.
    stand.box(basalt, 0, 7.086, 0, 8.658, 14.479, 1.39)
    for (const u of [-2.17, 2.17]) {
      const rib = [[0.6, 0], [1.9, 0], [2.5, 5.5], [5.3, 13.6], [0.6, 13.6]]
      for (const [k, w] of [[1, u + 0.24], [-1, u - 0.24]]) {
        const at = (n) => [w, rib[n][1], rib[n][0]]
        const [p, q] = [[at(0), at(1), at(2), at(4)], [at(2), at(3), at(4), at(4)]]
        for (const points of [p, q]) stand.quad(k < 0 ? points : points.reverse(), 37, stone, null, 0.85)
      }
      for (let n = 2; n < 4; n++) {
        const [a, c] = [rib[n - 1], rib[n]]
        stand.quad([[u - 0.24, a[1], a[0]], [u + 0.24, a[1], a[0]], [u + 0.24, c[1], c[0]], [u - 0.24, c[1], c[0]]], 37, stone, null, 1)
      }
    }
    stand.box(0x77746d, 0, 13.85, 2.9, 8.78, 0.42, 5.2)
    stand.box(0xa29e95, 0, 14.32, 5.42, 8.86, 1.25, 0.42)
    stand.box(stone, 0, 14.6, 0.076, 8.782, 0.5, 1.5)
  }
  // One draw call for all seats. Across the gorge a seat is less than a pixel,
  // there one strip stands for a row. The underside lies on the step: no faces.
  const cube = new T.BoxGeometry(),
    stands = new T.LOD()
  cube.setIndex([...cube.index.array].filter((_, k) => k < 18 || k >= 24))
  cube.clearGroups()
  const paintwork = std(0xffffff)
  for (const [list, from] of [[seats, 0], [rows, 330]]) {
    const pack = new T.InstancedMesh(cube, paintwork, list.length)
    for (const [i, [place, colour]] of list.entries()) {
      pack.setMatrixAt(i, place)
      pack.setColorAt(i, colour)
    }
    pack.frustumCulled = false
    stands.addLevel(pack, from)
  }
  stands.name = 'Seats of Hrazdan'
  scene.add(stands)
  // The open west stand carries a second tier and the white HRAZDAN legend.
  // It follows the bend for a third of the way round on either side, as in
  // "Hrazdan Arena 20251010.jpg" (David Castor, CC0, 2025).
  for (const [i, { point, angle }] of slices.entries()) {
    const n = i < 39 ? i - 11 : i - 50
    if (n < 0 || n > 8 || (i > 19 && i < 50)) continue
    upperBay(f.shift(...point(75), angle), n < 7 ? 21 : 21 - (n - 6) * 6, n === 8 ? (i < 39 ? 1 : -1) : 0)
  }
  const letters = 'HRAZDAN'
  for (let i = -5; i <= 5; i++) {
    const x = i * 8.6
    const h = 21
    const end = 75 + 0.67 * h
    for (let j = 0; j < h; j++) {
      const y = 14.99 + 0.598 * j,
        z = 75 + 0.67 * j
      f.box(pale, x, y, z, 8.6, 0.65, 0.764)
      f.box(0x8da59d, x, y + 0.183, z + 0.269, 8.598, 0.418, 0.277, 0, false)
      f.box(rust, x + 3.852, y + 0.251, z, 0.61, 0.307, 0.78, 0, false)
    }
    f.box(0x65625d, x, i === 0 ? 9.97 : 7.6, end, 8.6, i === 0 ? 10.54 : 15.3, 0.63)
    // The retaining wall opens into a ribbed concrete gallery over the gate.
    const bay = f.shift(x, 0)
    for (const y of [6.07, 10.11, 14.17]) {
      bay.box(0x9b978f, 0, y, end + 0.696, 8.61, 0.511, 1.523)
      for (let n = -2; n <= 2; n++) {
        bay.panel(n * 1.544, y + 0.29, y + 3.711, end + 0.359, 1.5, 0x59666c, 51)
        bay.box(steel, n * 1.544 + 0.765, y + 2.01, end + 0.389, 0.065, 3.535, 0.189)
      }
      bay.box(steel, 0, y + 1.889, end + 0.484, 8.092, 0.089, 0.096)
    }
    if (i !== 0) {
      for (let n = -1; n <= 1; n++) {
        const u = 2.553 * n
        bay.panel(u, 0.22, 4.63, end + 0.394, 2.512, 0x6c6963, 37)
        bay.box(0x3e3b3a, u, 2.002, end + 0.467, 1.986, 4.145, 0.214)
        for (let r = -4; r <= 4; r++) bay.box(steel, u + 0.198 * r, 1.853, end + 0.622, 0.042, 3.72, 0.049)
        bay.box(0x8f8b84, u, 3.982, end + 0.591, 2.181, 0.271, 0.257)
      }
      bay.box(0x7b7871, 0, 5.131, end + 1.29, 8.46, 0.327, 2.071)
    }
    // The back of the upper stand is bare concrete between the columns.
    bay.panel(0, 15.1, 14.8 + 0.6 * h, end + 0.4, 8.61, 0x807d76, 37)
    for (let k = 0; k < 3; k++) bay.box(steel, 0, 5.695 + k * 0.753, end + 1.446, 8.421, 0.065, 0.053)
    f.box(0x88847c, x + 4.175, 7.63 + 0.296 * h, end + 0.39, 0.62, 15.26 + 0.598 * h, 1.1)
    f.box(0x8c3f31, x, 14.92 + 0.601 * h, end, 8.62, 0.641, 1.032)
    if (Math.abs(i) <= 3) {
      const map = paintNow(144, 190, (c) => {
        c.fillStyle = '#e4e2c4'
        c.font = '900 161px sans-serif'
        c.textAlign = 'center'
        c.fillText(letters[3 - i], 72, 151)
      })
      const letter = mesh(
        new T.PlaneGeometry(7.46, 9.8),
        flat(0xffffff, { map, alphaTest: 0.32, side: T.DoubleSide }),
        x,
        21.56,
        81.5,
      )
      letter.rotation.set(-0.838, PI, 0, 'YXZ')
    }
  }
  // Leave a passage beneath the tiers, across both the concourse and track.
  for (let s of [-1, 1]) {
    f.box(basalt, s * 4.225, 2.307, 70, 0.333, 4.64, 41)
    for (let j = 0; j < 7; j++) f.box(mat.bulb, s * 3.95, 3.11, 53 + j * 5.669, 0.126, 0.171, 2.58)
  }
  f.box(0x5f5d59, 0, 4.72, 70, 8.733, 0.337, 40)
  for (let k = 0; k < 8; k++) {
    const z = 51.6 + k * 5
    f.box(0x7f7c76, 0, 4.435, z, 8.17, 0.211, 0.344)
    for (let s of [-1, 1]) {
      f.box(0x7f7c76, s * 3.949, 2.209, z, 0.246, 4.44, 0.342)
      f.box(0x902b2a, s * 4.027, 1.33, z, 0.133, 0.563, 5.005)
      f.box(0xffbf3c, s * 4.027, 1.811, z, 0.135, 0.327, 5.005)
    }
  }
  f.box(0x8f8b84, 0, 5.68, 90.46, 11.46, 2.236, 0.59)
  f.sign(labelBoard(), 0, 5.68, 90.81, 10.617, 1.942)
}
// One slice of the upper tier in the bend: rows of pale seats, a rust red stair line,
// a red and white rim, bare concrete at the back on leaning ribs. The feet of the ribs
// stand inside the wall that is there already, so nothing changes for people on foot.
function upperBay(e, h, open) {
  const wide = (z) => (75 + z) * Math.tan(PI / 56) + 0.02
  for (let j = 0; j < h; j++) {
    const y = 15.3 + 0.598 * j,
      z = 0.67 * j,
      w = wide(z)
    const flat = (a, b, lift, c) => {
      e.quad([[a, y - 0.598, z - lift], [b, y - 0.598, z - lift], [b, y, z - lift], [a, y, z - lift]], 21, c, null, 0.85)
      e.quad([[a, y + lift, z], [b, y + lift, z], [b, y + lift, z + 0.67], [a, y + lift, z + 0.67]], 21, c, null, 0.95)
    }
    flat(-w, w, 0, j % 2 ? pale : 0x98ada2)
    flat(w - 0.62, w, 0.05, rust)
  }
  const end = 0.67 * h,
    top = 15.3 + 0.598 * h,
    w = wide(end) * 2
  for (const k of [-0.25, 0.25]) e.box(k < 0 ? 0x8c3f31 : 0xc9c3b6, k * w, top + 0.15, end, w / 2, 0.75, 0.9)
  // The back and the underside
  e.quad([[w / 2, 13.6, 4.9], [-w / 2, 13.6, 4.9], [-w / 2, top - 0.6, end + 0.3], [w / 2, top - 0.6, end + 0.3]], 37, 0x807d76, null, 0.7)
  e.quad([[w / 2, top - 0.6, end + 0.3], [-w / 2, top - 0.6, end + 0.3], [-w / 2, top, end + 0.45], [w / 2, top, end + 0.45]], 37, stone, null, 0.9)
  for (const u of [-2.17, 2.17]) {
    const rib = [[4.4, 9], [6.2, 13], [end + 0.9, top - 0.2], [end - 0.6, top - 0.9]]
    for (const [k, x] of [[1, u + 0.26], [-1, u - 0.26]]) {
      const side = rib.map(([z, y]) => [x, y, z])
      e.quad(k < 0 ? side : side.reverse(), 37, stone, null, 0.85)
    }
    e.quad([[u + 0.26, 13, 6.2], [u - 0.26, 13, 6.2], [u - 0.26, top - 0.2, end + 0.9], [u + 0.26, top - 0.2, end + 0.9]], 37, stone, null, 1)
  }
  // The slanting wall where the tier stops
  if (open) {
    const x = open * wide(0),
      side = [[x, 13.6, 0], [x, 13.6, 4.9], [x, top + 0.2, end + 0.4], [x, 15.2, -0.2]]
    e.quad(side, 37, stone, null, 0.9)
    e.quad([...side].reverse(), 37, stone, null, 0.9)
  }
}
function labelBoard() {
  return flat(0xffffff, {
    map: paint(800, 150, (c) => {
      c.fillStyle = '#963a2a'
      c.fillRect(0, 0, 800, 150)
      c.fillStyle = '#f8f1cf'
      c.font = 'bold 71px "Noto Sans Armenian", sans-serif'
      c.textAlign = 'center'
      c.fillText('ՀՐԱԶԴԱՆ', 400, 98)
    }),
  })
}
export function hrazdan(f) {
  turf(f.shift(0, 80))
  terraces(f)
  board = paintNow(640, 154, () => {})
  scoreHrazdan(0, 0)
  const display = flat(0xffffff, { map: board })
  for (let s of [-1, 1]) {
    const end = f.shift(s * 117, 0, (s * PI) / 2)
    end.box(steel, 0, 18.457, 0, 24.28, 6.069, 1.283)
    end.sign(display, 0, 18.49, 0.664, 23.263, 5.572)
    for (let d of [-1, 1]) lights(f, s * 77, d * 87)
  }
}
