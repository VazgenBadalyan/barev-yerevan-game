import * as T from 'three'
import { slices } from './westHill.js'
import { turf } from './stadium.js'
import { paint, paintNow, flat, mesh, mat, PI, box, std, scene } from './engine.js'
const steel = 0x50565b,
  basalt = 0x52433c,
  stone = 0xbea08b,
  red = 0xb62e25,
  blue = 0x3d8cbd,
  yellow = 0xf8b42c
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
  for (let j = 0; j < 13; j++) {
    const y = 43 + j * 1.235,
      d = 0.339 * j
    mast.box(steel, 0, y, d, 6.591, 1.237, 0.414)
    for (let i = -2; i <= 2; i++) mast.box(mat.bulb, 1.24 * i, y, d + 0.26, 0.916, 0.882, 0.276, 0, false)
  }
}
function terraces(f) {
  const seat = new T.Object3D(),
    seats = [],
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
      const tint = j < 15 ? yellow : red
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
      const n = curve ? Math.floor(r * 0.201) : 16
      for (let k = i % 3 === 1 ? 3 : 0; k < n; k++) {
        const [x, h, z] = pt(((k + 0.5) * 2) / n - 1, r + 0.481, y + 0.157)
        seat.position.set(x, h, z)
        seat.rotation.y = -angle
        seat.scale.set(0.441, 0.336, 0.252)
        seat.updateMatrix()
        seats.push([
          seat.matrix.clone(),
          shade
            .set(tint)
            .multiplyScalar(0.779 + 0.047 * ((i + j + k) % 7))
            .clone(),
        ])
      }
    }
    if (gate) continue
    const [ax, az] = point(75)
    const stand = f.shift(ax, az, angle)
    stand.box(basalt, 0, 7.086, 0, 8.658, 14.479, 1.39)
    stand.box(stone, 0, 14.513, 0.076, 8.782, 0.69, 1.716)
    stand.box(stone, 0, 8.07, 4.181, 0.696, 16.25, 0.864)
    stand.box(0x736556, 0, 14.092, 2.05, 8.739, 0.406, 6.472)
    if (!curve && !upper) stand.box(0xad6e55, 0, 4.567, 5.174, 8.624, 1.107, 1.381)
  }
  // A single instanced mesh holds the individual seats.
  const pack = new T.InstancedMesh(new T.BoxGeometry(), std(0xffffff), seats.length)
  for (let i = 0; i < seats.length; i++) {
    pack.setMatrixAt(i, seats[i][0])
    pack.setColorAt(i, seats[i][1])
  }
  pack.frustumCulled = false
  scene.add(pack)
  // The open west stand carries a second tier and the white HRAZDAN legend.
  const letters = 'HRAZDAN'
  for (let i = -8; i <= 8; i++) {
    const x = i * 8.38
    const h = 21 - Math.max(0, Math.abs(i) - 5) * 4
    const end = 75 + 0.67 * h
    for (let j = 0; j < h; j++) {
      const y = 14.99 + 0.598 * j,
        z = 75 + 0.67 * j
      f.box(blue, x, y, z, 8.379, 0.65, 0.764)
      f.box(0x274c65, x, y + 0.183, z + 0.269, 8.376, 0.418, 0.277, 0, false)
      f.box(0xddd3c3, x + 3.852, y + 0.251, z, 0.61, 0.307, 0.78, 0, false)
    }
    f.box(0x67554d, x, i === 0 ? 9.97 : 7.6, end, 8.38, i === 0 ? 10.54 : 15.3, 0.63)
    // The retaining wall opens into a ribbed concrete gallery over the gate.
    const bay = f.shift(x, 0)
    for (const y of [6.07, 10.11, 14.17]) {
      bay.box(0xc1aa92, 0, y, end + 0.696, 8.395, 0.511, 1.523)
      for (let n = -2; n <= 2; n++) {
        bay.panel(n * 1.544, y + 0.29, y + 3.711, end + 0.359, 1.5, 0x5f767f, 6 + ((n + 2) % 3))
        bay.box(steel, n * 1.544 + 0.765, y + 2.01, end + 0.389, 0.065, 3.535, 0.189)
      }
      bay.box(steel, 0, y + 1.889, end + 0.484, 8.092, 0.089, 0.096)
    }
    if (i !== 0) {
      for (let n = -1; n <= 1; n++) {
        const u = 2.553 * n
        bay.panel(u, 0.22, 4.63, end + 0.394, 2.512, 0x77645d, 1)
        bay.box(0x3e3b3a, u, 2.002, end + 0.467, 1.986, 4.145, 0.214)
        for (let r = -4; r <= 4; r++) bay.box(steel, u + 0.198 * r, 1.853, end + 0.622, 0.042, 3.72, 0.049)
        bay.box(0xb29a83, u, 3.982, end + 0.591, 2.181, 0.271, 0.257)
      }
      bay.box(0x837066, 0, 5.131, end + 1.29, 8.46, 0.327, 2.071)
    }
    for (let k = 0; k < 3; k++) bay.box(steel, 0, 5.695 + k * 0.753, end + 1.446, 8.421, 0.065, 0.053)
    f.box(0x974e46, x + 4.175, 7.63 + 0.296 * h, end + 0.39, 0.842, 15.26 + 0.598 * h, 0.897)
    f.box(stone, x, 14.92 + 0.601 * h, end, 8.573, 0.641, 1.032)
    if (Math.abs(i) <= 3) {
      const map = paintNow(144, 190, (c) => {
        c.fillStyle = '#fff5d5'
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
  f.box(0x635b56, 0, 4.72, 70, 8.733, 0.337, 40)
  for (let k = 0; k < 8; k++) {
    const z = 51.6 + k * 5
    f.box(0x898078, 0, 4.435, z, 8.17, 0.211, 0.344)
    for (let s of [-1, 1]) {
      f.box(0x887769, s * 3.949, 2.209, z, 0.246, 4.44, 0.342)
      f.box(0x902b2a, s * 4.027, 1.33, z, 0.133, 0.563, 5.005)
      f.box(0xffbf3c, s * 4.027, 1.811, z, 0.135, 0.327, 5.005)
    }
  }
  f.box(0xa59583, 0, 5.68, 90.46, 11.46, 2.236, 0.59)
  f.sign(labelBoard(), 0, 5.68, 90.81, 10.617, 1.942)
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
