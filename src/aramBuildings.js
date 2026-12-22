import { PI, paint, std, label, cyl, orb, cone, mat } from './engine.js'
import { clinicStreet } from './bankWalls.js'
const sides = [-1, 1],
  iron = 0x28282a,
  slate = 0x514a49,
  tuff = 0x6d5d56,
  rust = 0x9f644c,
  cream = 0xf0dfc5,
  gilt = 0xe8bd7a
const centre = (i, n, w) => ((i + 0.5 - n / 2) * w) / n
const front = (e) => Math.cos(e.dir) > 0.996 && Math.abs(e.z) < 0.15
function plaque(e, x, num, street = 'ԱՐԱՄԻ') {
  e.box(cream, x, 2.794, 0.32, 0.949, 0.448, 0.15)
  e.sign(label(street + '   ' + num, '#163859', '#fffbdf', 2.35), x, 2.794, 0.402, 0.897, 0.401)
}
function textSign(e, title, x, y, z, w, h, bg = '#352923', fg = '#f2ce92') {
  e.box(iron, x, y, z - 0.06, w + 0.087, h + 0.089, 0.117)
  e.sign(label(title, bg, fg, w / h), x, y, z + 0.018, w, h)
}
function lantern(e, x, y, d) {
  e.box(iron, x, y + 0.339, d * 0.5, 0.072, 0.073, d)
  e.box(iron, x, y + 0.24, d, 0.053, 0.24, 0.061)
  const [X, Z] = e.point(x, d)
  cyl(mat.bulb, X, y, Z, 0.116, 0.327)
  for (const k of sides) cyl(iron, X, y + k * 0.201, Z, 0.147, 0.088)
}
function groundGlass(e, x, w, y, h, kind = 13, d = 0.078) {
  const n = Math.max(1, Math.round(w / 1.48))
  e.panel(x, y, y + h, d, w, 0xf5e0cb, kind, 0.79)
  for (let i = 0; i <= n; i++) e.box(iron, x + w * (i / n - 0.5), y + h * 0.5, d + 0.058, 0.095, h, 0.119)
  for (const t of [0.024, 0.799, 0.988]) e.box(iron, x, y + h * t, d + 0.069, w, 0.092, 0.103)
}
// Curved fanlights with individual voussoirs and fine radial muntins.
function sash(e, t, x, lo, spring, r, trim = rust, frame = cream, d = 0.156) {
  t.arch(e, x, lo, spring, r, d, trim, 0x27323a)
  const mid = (spring + lo) / 2
  e.panel(x, lo, spring, d + 0.017, r * 1.906, 0xb4c1c2, 8, 0.65)
  for (let j = -2; j <= 2; j++) {
    const a = (j * PI) / 6
    e.box(
      frame,
      x + r * 0.478 * Math.sin(a),
      spring + r * 0.478 * Math.cos(a),
      d + 0.098,
      0.048,
      r * 0.956,
      0.045,
      -a,
      false,
    )
    if (j === 0 || Math.abs(j) === 2)
      e.box(frame, x + j * r * 0.481, mid, d + 0.104, 0.073, spring - lo, 0.064, 0, false)
  }
  for (const y of [lo, spring, spring - 0.473]) e.box(frame, x, y, d + 0.101, r * 2, 0.067, 0.063)
  for (let j = 0; j < 13; j++) {
    const a = ((j - 6) * PI) / 13,
      m = r + 0.093
    e.box(
      j === 6 ? 0xcc9f74 : trim,
      x + m * Math.sin(a),
      spring + m * Math.cos(a),
      d + 0.097,
      0.233 * m,
      j === 6 ? 0.344 : 0.218,
      0.157,
      -a,
    )
  }
  e.box(trim, x, lo - 0.103, d + 0.042, r * 2 + 0.562, 0.167, 0.409)
}
function ironwork(e, t, x, y, w, d) {
  e.box(tuff, x, y, d / 2, w + 0.17, 0.228, d + 0.236)
  e.box(0xb18f72, x, y + 0.11, d, w + 0.12, 0.083, 0.187)
  t.rail(e, x, y + 0.118, d, w)
  const n = Math.max(1, Math.floor(w / 0.512))
  for (let j = 0; j < n; j++) {
    const a = x + centre(j, n, w)
    e.box(iron, a, y + 0.622, d + 0.02, 0.056, 0.479, 0.054, 0.64, false)
    e.box(iron, a, y + 0.622, d + 0.02, 0.056, 0.479, 0.054, -0.64, false)
  }
  for (const s of sides) {
    const u = x + s * (w * 0.5 - 0.054)
    t.rail(e.shift(u, d / 2, PI * 0.5), 0, y + 0.118, 0, d)
    e.box(tuff, x + s * w * 0.349, y - 0.264, d * 0.436, 0.183, 0.213, d, -0.362 * s)
  }
}
function piers(e, x, y, h, w, stone) {
  const n = Math.ceil(h / 0.395)
  for (let i = 0; i < n; i++)
    e.box(i % 3 ? stone : 0x826c60, x, y + (h * (i + 0.5)) / n, 0.077, w, h / n - 0.025, 0.392)
  for (const u of [y + 0.129, y + h - 0.13]) e.box(stone, x, u, 0.11, w + 0.186, 0.196, 0.494)
}
// Wrap the exterior quadrant in narrow window bays. The roof and rail follow the same radius.
function turret(e, t, x, z, base, top, r, left, tiers) {
  const [X, Z] = e.point(x, z)
  cyl(tuff, X, (base + top) / 2, Z, r, top - base)
  const bh = (top - base) / tiers
  for (let j = 0; j <= tiers; j++) {
    const y = base + j * bh
    for (const [dy, a, h, c] of [
      [-0.121, 0.115, 0.176, slate],
      [0.045, 0.187, 0.152, tuff],
      [0.174, 0.271, 0.116, 0xa18069],
    ])
      cyl(c, X, y + dy, Z, r + a, h)
    if (j === tiers) break
    for (let i = -1; i <= 6; i++) {
      const a = ((left ? -1 : 1) * PI * (i + 0.5)) / 11
      const f = e.shift(x + Math.sin(a) * (r - 0.043), z + Math.cos(a) * (r - 0.043), -a)
      f.window(0, y + 0.501, y + bh - 0.458, r * 0.421, 0.082, i + 11 * j + 3, false)
      if (j < tiers - 1) t.rail(f, 0, y + 0.261, 0.396, r * 0.685)
    }
  }
  for (let k = 0; k < 14; k++) {
    const size = (left ? 1 - k * 0.067 : Math.sqrt(1 - (k / 14) ** 2)) * (r + 0.31)
    cyl(k % 3 ? slate : 0x403b39, X, top + 0.28 + k * 0.134, Z, size, 0.165)
  }
  if (!left) {
    // Staggered sheet-metal shingles around the dome.
    for (let row = 0; row < 8; row++) {
      const a = (PI * (row + 0.3)) / 16
      const n = Math.ceil(31 * Math.cos(a))
      for (let i = 0; i < n; i++) {
        const theta = (2 * PI * (i + (row % 2) * 0.5)) / n
        const u = (r + 0.341) * Math.cos(a)
        orb(
          (i + row) % 3 ? 0x696257 : 0x81786b,
          X + u * Math.sin(theta),
          top + 0.3 + 1.846 * Math.sin(a),
          Z + u * Math.cos(theta),
          0.556,
          0.433,
          0.127,
          undefined,
          0,
          theta,
          0,
          false,
        )
      }
    }
  }
  cone(iron, X, top + 2.314, Z, 0.238, 0.598)
  orb(gilt, X, top + 2.539, Z, 0.129)
}
// Street-facing stonework at Nos. 7 and 9. Stagger the mortar joints in
// the masonry batch so the individually coloured blocks cost no extra draws.
function courses(e, w, bottom, top, rows, across, palette) {
  const dy = (top - bottom) / rows,
    dx = w / across
  for (let i = 0; i < rows; i++) {
    const y = bottom + i * dy
    for (let j = 0; j <= across; j++) {
      const a = Math.max(0, j - (i % 2) * 0.5),
        b = Math.min(across, j + 1 - (i % 2) * 0.5)
      if (a >= b) continue
      const index = (i * 7 + j * j + 3 * j + Math.floor(i * j * 0.73)) % palette.length
      e.panel(
        (a + b - across) * dx * 0.5,
        y + 0.011,
        y + dy - 0.011,
        0.044,
        (b - a) * dx - 0.017,
        palette[index],
        1,
        0.82,
      )
    }
  }
}

function manukyan(q, f, outline, t) {
  const stone = 0x9c7964,
    cap = 0x735748,
    base = 0x584238
  // A dark shell behind the empty upper openings, broken timber and a sealed arch.
  const w = 16.49
  f.shift(0, -9.5).panel(0, -0.2, 6.2, 0, w, 0x261f1b, 21)
  for (const side of sides) {
    const wall = f.shift(side * w * 0.5, -6.75, side * -PI * 0.5)
    wall.panel(0, -0.24, 10.33, 0, 13.5, 0x897262, 22)
    f.box(cap, side * (w * 0.5 - 0.18), 5.26, -0.116, 0.41, 10.58, 0.52)
  }
  f.shift(0, -13.3, PI).panel(0, -0.16, 9.8, 0, w, 0x79604e, 22)
  f.panel(0, -0.24, 5.42, 0, w, base, 21)
  courses(f, w, 0, 1.48, 4, 15, [0x604739, 0x584840, 0x6a5348, 0x524037])
  courses(f, w, 1.48, 5.42, 10, 14, [0x9a735d, 0xb99078, 0x9e7963, 0xaf8b6f, 0x926b5a])
  for (const y of [1.45, 5.23, 5.54, 9.6, 10.27]) {
    f.box(cap, 0, y, 0.055, w, 0.189, 0.394)
    f.box(stone, 0, y + 0.121, 0.104, w, 0.091, 0.463)
  }
  for (const x of [-4.41, 0, 4.41]) {
    f.box(cap, x, 3.32, 0.058, 0.476, 3.71, 0.269)
    for (let j = 0; j < 9; j++) f.box(stone, x, 1.76 + j * 0.393, 0.147, 0.69, 0.336, 0.279)
    f.box(stone, x, 5.12, 0.196, 0.91, 0.23, 0.354)
  }
  const gaps = [-6.23, -2.69, 0, 2.69, 6.23]
  let left = -w / 2
  for (const [i, x] of gaps.entries()) {
    const end = i === 0 || i === 4,
      r = end ? 1.05 : 0.76
    const a = x - r,
      b = x + r
    const section = f.shift((left + a) * 0.5, 0)
    section.panel(0, 5.43, 10.39, -0.021, a - left, cap, 1)
    courses(section, a - left, 5.44, 10.32, 12, 2, [0x9f7c66, 0xad8770, 0xa47b60, 0xb28d77])
    left = b
    f.panel(x, 5.45, 6.39, 0, 2 * r, stone)
    f.panel(x, 9.02, 10.39, 0, 2 * r, stone)
    f.box(cap, x, 6.38, 0.028, 2 * r + 0.34, 0.19, 0.47)
    f.box(stone, x, 9.13, 0.091, 2 * r + 0.45, 0.264, 0.37)
    for (const s of sides) {
      f.box(stone, x + s * (r + 0.083), 7.72, -0.194, 0.192, 2.689, 0.552)
      f.box(0x4f3f34, x + s * r, 7.72, -0.28, 0.067, 2.692, 0.113)
    }
    if (i < 4) f.box(0x4a3930, x - 0.3, 8.82, -0.49, 0.082, 1.638, 0.083, 0.69 + i * 0.11)
    if (end) {
      t.arch(f, x, 0.06, 3.496, 1.184, 0.108, cap, 0x261c18)
      for (let k = 0; k < 10; k++)
        f.panel(x + (k - 4.5) * 0.226, 0.03, 2.54, 0.211, 0.217, k % 3 ? 0x53433c : 0x4a3935, 21)
      for (const y of [0.46, 2.29]) f.box(iron, x, y, 0.23, 2.31, 0.093, 0.076)
      for (let k = 0; k < 8; k++) {
        const u = x + (((7 * k) % 9) - 4) * 0.205
        const y = 0.44 + ((3 * k) % 7) * 0.216
        f.panel(u, y, y + 0.537, 0.235 + k * 0.002, 0.38, [0x7e3934, 0x595e70, 0xc39776, 0x564552][k % 4], 21)
      }
    } else {
      f.panel(x, 0.42, 1.09, 0.071, 1.48, 0x241c1a, 21)
      f.box(cap, x, 4.82, 0.114, 1.84, 0.24, 0.291)
      f.panel(x, 1.86, 4.65, 0.099, 1.52, 0x2a211c, 21)
      for (const s of sides) f.box(stone, x + s * 0.82, 3.24, 0.122, 0.171, 2.96, 0.184)
      if (i !== 2) {
        f.panel(x, 1.97, 4.54, 0.138, 1.413, 0xbda986, 21)
        f.panel(x, 2.65, 3.72, 0.157, 1.03, 0x93785a, 4)
        for (let j = 0; j < 4; j++) f.panel(x, 2.24 + j * 0.071, 2.262 + j * 0.071, 0.164, 0.797, cap, 21)
      }
    }
  }
  f.panel((left + w * 0.5) / 2, 5.43, 10.39, 0, w * 0.5 - left, stone)
  for (let k = -2; k <= 2; k++) f.box(0x302627, k * 1.412, 5.54, 0.596, 0.104, 0.121, 1.261, -0.031)
  textSign(f, 'ԱՐԱՄ ՄԱՆՈՒԿՅԱՆ', 7.756, 2.936, 0.32, 0.856, 0.537, '#37302c', '#c9ae8a')
  plaque(f, 4.48, '9')
}

function lowHouse(e, w, t) {
  courses(e, w, 0.38, 5.22, 12, 10, [0x683732, 0x563c3b, 0x774231, 0x462f32, 0x944f35, 0x473a3c])
  for (const y of [0.43, 4.74, 5.088]) e.box(0x7a4433, 0, y, 0.106, w, 0.118, 0.218)
  e.box(0x45403e, 0, 5.38, -0.06, w + 0.07, 0.11, 0.643)
  const n = 5
  for (let i = 0; i < n; i++) {
    const x = centre(i, n, w),
      door = i === 0 || i === n - 1
    const lo = door ? 0.08 : 1.17,
      r = door ? 0.674 : 0.51
    t.arch(e, x, lo, 3.36, r, 0.117, 0xad7350, 0x353331)
    if (door) t.portal(e, x, 0.079, 3.358, r, 0.226, i ? 0x843c28 : 0x503b32, false)
    else {
      e.panel(x, lo, 3.39, 0.211, 2 * r, 0x453f3a, 7)
      for (const side of [-1, 0, 1]) e.box(cream, x + side * r, 2.278, 0.254, 0.067, 2.25, 0.064)
      for (const y of [lo, 1.84, 2.78, 3.36]) e.box(cream, x, y, 0.255, 2 * r + 0.064, 0.064, 0.062)
      for (let j = -2; j <= 2; j++)
        e.box(
          cream,
          x + Math.sin(j * 0.534) * 0.242,
          3.36 + Math.cos(j * 0.534) * 0.242,
          0.24,
          0.041,
          0.502,
          0.051,
          -j * 0.534,
        )
      e.box(0x99694e, x, 1.03, 0.182, 1.38, 0.14, 0.4)
    }
  }
  plaque(e, w * 0.302, '7')
}

// The measured ridge is about 20 m. A dark hipped roof and three
// ventilators follow the 2021 overhead view, in the Aram frontage frame.
function bankRoof(f, h) {
  const a = [-22.79, h + 0.08, 0.06],
    b = [22.79, h + 0.08, 0.06]
  const c = [22.29, h + 0.08, -25.31],
    d = [-23.22, h + 0.08, -18.55]
  const l = [-14.1, 20, -11.42],
    r = [13.61, 20, -11.42]
  for (const face of [
    [a, b, r, l],
    [d, a, l, l],
    [c, [-2.5, h + 0.08, -24.61], [-2.45, 19.96, -11.42], r],
    [
      [-2.5, h + 0.08, -24.61],
      [-2.45, h + 0.08, -18.55],
      [-2.45, 19.96, -11.42],
      [-2.45, 19.96, -11.42],
    ],
    [[-2.45, h + 0.08, -18.55], d, l, [-2.45, 19.96, -11.42]],
    [b, c, r, r],
  ])
    f.quad(face, 25, 0x795348, null, 0.88)
  f.box(0x593d33, -0.26, 20.034, -11.42, 27.87, 0.11, 0.204)
  for (const x of [-11.37, -0.61, 10.58]) {
    f.box(0x4d3c33, x, 19.46, -8.71, 1.306, 0.561, 1.24)
    for (let i = 0; i < 3; i++) f.box(0x93715a, x, 19.501 + i * 0.14, -8.068, 1.44, 0.051, 0.051)
    f.box(0x674a3c, x, 19.874, -8.71, 1.619, 0.136, 1.53)
  }
}
function period(q, f, outline, t) {
  const mansion = q.key === 'mansion',
    bank = q.key === 'bank',
    small = q.key === 'sogh'
  const tint = small ? 0x564d49 : bank ? 0x685d54 : 0x6c5b51
  outline(
    q.height,
    tint,
    (e, w, h) => {
      e.panel(0, -1, 0.753, 0.035, w, slate, 1)
      e.cornice(w, h - 0.318, 0.576, tint)
      const main = front(e)
      if (main && small) return lowHouse(e, w, t)
      const turn = mansion && Math.sin(e.dir) < -0.98 && e.x > 11
      const n = main ? (small ? 4 : mansion ? 7 : 13) : Math.max(1, Math.round(w / 3.34))
      if (w < 2.76) return
      if (bank && Math.sin(e.dir) < -0.995 && e.x > 18) return clinicStreet(e, w, h, true)
      // The wall above the little flower kiosk has no rows of shop windows.
      if (bank && Math.sin(e.dir) > 0.995 && e.x < -20) {
        e.panel(0, 0.63, h - 0.391, 0.079, w, 0x84735e, 1)
        for (const s of sides) e.box(0x746355, s * (w / 2 - 0.312), h * 0.496, 0.175, 0.379, h - 0.18, 0.301)
        return
      }
      if (!main && !turn) {
        const steps = small ? 1 : 3
        for (let i = 0; i < n; i++)
          for (let k = 0; k < steps; k++)
            e.window(
              centre(i, n, w),
              (h * k) / steps + 0.928,
              (h * (k + 1)) / steps - 1,
              Math.min((w / n) * 0.58, 1.62),
              0.088,
              i + k,
            )
        return
      }
      const width = w / n
      for (let i = 0; i <= n; i++) {
        const x = w * (i / n - 0.5)
        piers(e, x, 0.041, h - 0.68, i === 0 || i === n ? 0.657 : small ? 0.372 : 0.592, tint)
      }
      for (let i = 0; i < n; i++) {
        const x = centre(i, n, w)
        const entry = i === (mansion ? 0 : Math.floor(n / 2)) && main
        const r = width * 0.263,
          first = bank ? 4.989 : 3.819,
          second = bank ? 11.21 : 8.331
        if (entry && bank) {
          e.panel(x, 0, 4.13, 0.271, 2.53, 0x3a3029, 21)
          for (const s of sides) {
            e.box(0x806a56, x + s * 1.428, 2.11, 0.298, 0.35, 4.22, 0.46)
            e.box(0x53443a, x + s * 1.428, 4.22, 0.468, 0.47, 0.47, 0.82)
            e.panel(x + s * 0.566, 0.082, 3.461, 0.296, 1.064, 0xc1b49c, 21)
            e.panel(x + s * 0.566, 0.91, 3.301, 0.305, 0.782, 0xa9a29b, 7)
            e.box(gilt, x + s * 0.15, 1.194, 0.353, 0.04, 0.41, 0.056)
          }
          e.box(0x615344, x, 4.056, 0.249, 3.426, 0.297, 0.637)
          e.panel(x, 3.49, 3.91, 0.319, 2.211, 0x868488, 7)
          e.box(0x87745e, x + 2.054, 2.436, 0.282, 0.863, 0.851, 0.186)
          e.sign(label('54', '#70685c', '#e4d8bd', 1.24), x + 2.054, 2.436, 0.389, 0.674, 0.539)
        } else if (entry) {
          t.arch(e, x, 0.043, first - 1.423, 1.011, 0.147, 0xa88668)
          t.portal(e, x, 0.039, first - 1.42, 0.986, 0.224, 0x643822, false)
          for (const s of sides) lantern(e, x + s * 1.449, 2.444, 0.632)
        } else {
          e.window(x, 0.687, first - 0.752, 2 * r, 0.145, i)
          for (const k of sides)
            e.box(cream, x + k * r * 0.83, first * 0.498, 0.213, 0.059, first - 1.41, 0.059)
        }
        sash(e, t, x, first + 0.562, second - 1.652, r, bank ? 0x95765b : 0x836455)
        for (const k of sides)
          e.box(tint, x + k * (r + 0.297), (first + second) / 2, 0.179, 0.158, second - first - 0.34, 0.248)
        e.window(x, second + 0.612, h - 1.146, r * 1.94, 0.153, i + 9)
        e.box(0x9b7e69, x, h - 1.019, 0.177, 2 * r + 0.524, 0.167, 0.337)
        if (bank)
          for (const s of sides)
            e.box(0x947962, x + r * 0.671 * s, h - 0.736, 0.22, r * 1.638, 0.161, 0.31, -s * 0.238)
        if (i === 0) {
          for (const y of [first, second]) {
            e.box(tint, 0, y, 0.159, w + 0.15, 0.344, 0.461)
            e.panel(0, y - 0.21, y - 0.048, 0.407, w, 0xc7a683, 4)
          }
        }
      }
      if (bank) {
        ironwork(e, t, 0, 4.981, width * 3.56, 1.291)
        for (let i = 0; i < n; i++) {
          const x = centre(i, n, w)
          if (i !== Math.floor(n / 2)) {
            for (let j = -4; j <= 4; j++) e.panel(x + j * 0.207, 0.78, 4.13, 0.302, 0.027, iron, 21)
            for (const y of [0.815, 3.28, 3.82, 4.082]) e.panel(x, y, y + 0.038, 0.314, 1.782, iron, 21)
          }
          if (i === 2 || i === 9) e.box(0x995c43, x + 1.51, h * 0.5, 0.388, 0.108, h, 0.125)
        }
        // The 1930s works raised the two ends and removed the central gable.
        for (const s of sides) {
          const mid = s * (w * 0.5 - width * 1.514)
          const end = e.shift(mid, 0)
          end.box(tint, 0, h + 0.577, -0.244, width * 3, 1.38, 0.916)
          end.cornice(width * 3, h + 1.238, 0.513, tint)
          for (let j = -2; j <= 2; j++)
            end.panel(j * width * 0.524, h + 0.286, h + 0.843, 0.227, width * 0.416, 0x958275, 4)
          ironwork(e, t, s * width * 4, 4.981, width * 1.45, 1.091)
        }
        for (let i = 0; i < n; i++) {
          const x = centre(i, n, w)
          for (let j = 0; j < 11; j++) {
            const y = 0.44 + j * 0.391
            const half = j === 0 || j === 10
            const sideWidth = half ? width * 0.48 : width * 0.197
            for (const s of sides)
              e.box(
                j % 2 ? tint : 0x776a5b,
                x + s * (width - sideWidth) * 0.5,
                y,
                0.089,
                sideWidth,
                0.364,
                0.168,
              )
          }
        }
        for (let k = -2; k <= 2; k++) {
          const x = width * k * 0.723
          e.box(0x544233, x, 4.526, 0.721, 0.289, 0.739, 0.289)
          e.box(0x82694e, x, 4.556, 0.813, 0.371, 0.397, 0.766)
          const [X, Z] = e.point(x, 1.217)
          orb(0xaa906e, X, 4.529, Z, 0.279, 0.326, 0.172)
        }
      } else if (mansion && main) ironwork(e, t, -width * 1.48, 3.867, width * 1.692, 1.081)
      if (main) plaque(e, mansion ? -2.5 * width : -width * 0.5, bank ? '54' : '44')
    },
    q.id,
    undefined,
    bank
      ? { base: -2, ring: ([a, b, c, d]) => [a, b, c, d, { x: -2.45, z: -18.55 }, { x: -23.15, z: -18.55 }] }
      : undefined,
  )
  if (bank) {
    // The pale red return is a later, low addition under the main roof.
    const low = 8.86
    outline(
      low,
      0x826d5f,
      (e, w, h) => {
        if (e.z > -19) return
        const count = Math.max(1, Math.floor(w / 3.27))
        for (let j = 0; j < count; j++) {
          for (const y of [1.13, 5.15])
            e.window(centre(j, count, w), y, y + 2.392, Math.min(1.52, (w / count) * 0.55), 0.121, j)
        }
        e.cornice(w, h - 0.182, 0.329, slate)
      },
      q.id,
      undefined,
      { base: -2, ring: ([, , , , e, g]) => [{ x: -23.15, z: -18.55 }, { x: -2.45, z: -18.55 }, e, g] },
    )
    f.quad(
      [
        [-23.42, 9.118, -26.49],
        [-23.23, 10.18, -18.45],
        [-2.36, 10.18, -18.45],
        [-2.53, 9.118, -27.08],
      ],
      25,
      0xaf745c,
    )
    for (let j = 0; j < 2; j++) {
      const x = j ? -2.55 : -23.24
      f.quad(
        [
          [x, low, -26.42],
          [x, 9.118, -26.42],
          [x, 10.18, -18.55],
          [x, low, -18.55],
        ],
        1,
        0x9c7664,
      )
    }
    bankRoof(f, q.height)
  }
  if (mansion) turret(f, t, 12.06, -1.193, 3.771, 12.898, 2.269, false, 2)
}
function boulevard(q, f, outline, t) {
  const wall = 0x68574f
  outline(q.height, wall, (e, w, h) => {
    const main = front(e),
      n = main ? 5 : 3
    e.cornice(w, h - 0.254, 0.52, tuff)
    for (let i = 0; i <= n; i++) piers(e, w * (i / n - 0.5), 0.052, h - 0.582, 0.588, tuff)
    for (let i = 0; i < n; i++) {
      const x = centre(i, n, w),
        step = 3.207
      if (main && i === 2) {
        t.arch(e, x, 0.229, 2.61, 1.081, 0.168, slate)
        t.portal(e, x, 0.156, 2.61, 1.059, 0.226, iron, false)
        for (const s of sides) lantern(e, x + s * 1.478, 2.423, 0.64)
      } else groundGlass(e, x, w / n - 0.761, 0.336, 3.569, i % 2 ? 15 : 14)
      for (let k = 0; k < 4; k++) {
        const y = 4.504 + k * step
        e.window(x, y + 0.239, y + 2.683, 1.862, 0.12, i + 3 * k, false)
        if (i !== 2 && (i + k) % 2 === 0) ironwork(e, t, x, y, 2.419, 0.93)
        if (k === 3) e.box(slate, x, h + 0.259, -0.545, 2.146, 1.109, 1.411)
      }
    }
    e.cornice(w, 4.312, 0.552, wall)
    if (main) {
      textSign(e, 'B O U L E V A R D', 0, 4.172, 0.637, 4.32, 0.616, '#372e28', '#ffdc96')
      plaque(e, 2.057, '37', 'ԲՈՒԶԱՆԴԻ')
      e.box(0x215044, -5.671, 3.738, 0.863, 7.348, 0.213, 1.853)
      for (let i = 0; i < 6; i++) lantern(e, -8.718 + i * 1.162, 3.26, 1.58)
    }
    if (Math.sin(e.dir) > 0.99) textSign(e, 'S E T', 2, 3.406, 0.326, 3.746, 0.538)
  })
  turret(f, t, -9.023, -0.969, 4.335, 18.274, 1.88, true, 4)
  f.box(slate, 0, q.height + 0.262, -5.18, 19.61, 1.297, 9.494)
}
function ramada(q, f, outline, t) {
  const buff = 0xe6d2b1
  outline(q.height, 0xcaa37f, (e, w, h) => {
    const main = front(e),
      n = main ? 15 : Math.max(1, Math.round(w / 3.77))
    e.panel(0, -1, 8.738, 0.026, w, buff, 1)
    e.cornice(w, 8.847, 0.893, buff)
    e.box(0xb59476, 0, h - 0.154, 0.235, w, 0.539, 0.681)
    for (let i = 0; i < n; i++) {
      const x = centre(i, n, w),
        d = main ? i - 7 : 0,
        bay = w / n
      const band = main && (Math.abs(d) === 4 || Math.abs(d) === 7)
      if (bay < 2.21) continue
      groundGlass(e, x, bay - 0.701, 0.165, 3.948, d === 3 ? 7 : 15)
      e.window(x, 5.079, 7.539, bay * 0.454, 0.12, i)
      if (main) {
        for (const s of sides) e.box(cream, x + s * 0.594, 7.933, 0.282, 1.386, 0.158, 0.409, -s * 0.342)
        e.box(cream, x, 7.72, 0.243, 2.618, 0.205, 0.371)
        for (let j = 0; j < 15; j++)
          e.box(j % 3 ? buff : cream, x - bay * 0.5, (j + 0.5) * 0.563, 0.108, 0.614, 0.54, 0.571)
      }
      if (band) e.panel(x, 9.014, h - 0.442, 0.047, bay, 0x786354, 1)
      for (let k = 0; k < 12; k++) {
        const y = 9.438 + 3.27 * k
        const recessed = main && Math.abs(d) < 4 && k >= 7
        const pane = bay * (band ? 0.27 : recessed ? 0.879 : main ? 0.58 : 0.517)
        if (recessed) e.panel(x, y - 0.147, y + 3.101, 0.078, bay + 0.002, 0x392e2d, 21)
        e.panel(x, y + 0.16, y + 2.702, 0.13, pane, 0xe0d7c0, ((i + k) % 6) + 6, 0.76)
        e.box(iron, x, y + 1.433, 0.178, 0.092, 2.551, 0.073, 0, false)
        if (recessed) {
          e.box(buff, x, y, 0.481, bay, 0.163, 1.196)
          e.panel(x, y + 0.085, y + 0.945, 1.05, bay - 0.146, 0x849ea4, 10)
          e.box(iron, x, y + 0.971, 1.056, bay, 0.074, 0.068)
          if (k === 11) e.box(buff, x, h - 0.5, 0.426, bay, 0.275, 1.199)
        } else if (main) {
          e.box(0xe4c9a3, x, y + 0.062, 0.18, pane + 0.221, 0.143, 0.356)
          if (k === 0 || k === 6) e.box(buff, x, y - 0.142, 0.119, bay, 0.216, 0.581)
        }
      }
    }
    if (main) {
      textSign(e, 'R A M A D A', 0, h + 1.163, 0.336, 10.61, 1.897, '#eee3d4', '#b31924')
      for (const a of sides) e.box(iron, a * 3.57, h + 0.5, 0.011, 0.16, 1.529, 0.177)
    } else if (e.x > 35 && w > 30) {
      textSign(e, 'ԴԱՆԹԵ', -16.22, 3.316, 0.314, 5.16, 0.74)
      textSign(e, 'Mart', -2.333, 3.316, 0.314, 5.555, 0.74, '#5e2024')
    } else if (e.x > 30 && Math.sin(e.dir) > -0.8 && w > 10)
      textSign(e, 'JIJIL   TAVERN', 0.434, 3.311, 0.243, 7.39, 0.738)
  })
  const lobby = f.shift(11.34, 0)
  groundGlass(lobby, 0, 5.898, 0.144, 3.63, 8, 0.287)
  for (let i = 0; i < 3; i++) lobby.box(0xccc1af, 0, 0.075 * (3 - i), 0.433 + 0.382 * i, 7.08, 0.143, 1.04)
  for (const s of sides) {
    lobby.pillar(s * 3.422, 0.416, 0, 4.429, 0.301, cream)
    lobby.box(0x8c5d26, 4.208 * s, 1.533, 0.398, 1.041, 0.612, 0.118)
    const [x, z] = lobby.point(s * 4.846, 1.17)
    cyl(0x716552, x, 0.314, z, 0.414, 0.62)
    orb(0x36592d, x, 1.023, z, 1.175, 1.054, 1.174)
    const u = s * 4.449
    lobby.box(iron, u, 6.338, 0.658, 0.078, 2.938, 0.077)
    lobby.box(0xac1622, u + s * 0.561, 6.203, 0.683, 1.135, 2.764, 0.056)
    lobby.sign(label('R', '#b41121', '#fff8e5', 1), u + s * 0.561, 6.36, 0.741, 0.887, 0.902)
  }
  t.tricolor(lobby, -3.618, 7.729, 0.958, 1.391)
  for (let j = -10; j <= 10; j++) {
    const a = (j * PI) / 21
    const g = lobby.shift(0, 0, -a)
    g.box(cream, 0, 3.829, 1.839, 0.58, 0.179, 3.696)
    g.box(0xb6a38c, 0, 4.118, 3.616, 0.616, 0.578, 0.243)
    g.box(iron, 0, 3.77, 3.689, 0.599, 0.071, 0.137)
    if (j % 3 === 0) g.box(iron, 0, 3.719, 1.771, 0.052, 0.057, 3.5)
  }
  for (const [i, ch] of [...'RAMADA'].entries()) {
    const e = lobby.shift(0, 0, -(i - 2.5) * 0.135)
    e.sign(label(ch, '#d6c7b2', '#bd1725', 1), 0, 4.096, 3.761, 0.492, 0.514)
  }
}
function moviePoster(song = false) {
  const map = paint(512, 912, (c, w, h) => {
    c.fillStyle = '#282b31'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#d18c4c'
    c.beginPath()
    c.arc(278, 282, 178, 0, 2 * PI)
    c.fill()
    c.fillStyle = '#79291f'
    c.beginPath()
    c.moveTo(0, 587)
    c.lineTo(325, 92)
    c.lineTo(291, 528)
    c.lineTo(512, 177)
    c.lineTo(512, h)
    c.lineTo(0, h)
    c.fill()
    c.fillStyle = '#f4d6ac'
    c.font = '800 78px serif'
    c.textAlign = 'center'
    c.fillText(song ? 'ԵՐԳ' : 'ԿԻՆՈ', 256, 693, 428)
    c.font = '500 31px Georgia'
    c.fillText(song ? 'Y E R E V A N' : 'ՀԱՅԿԱԿԱՆ ՖԻԼՄ', 256, 752, 422)
    for (let i = 0; i < 15; i++) c.fillRect(12 + i * 33, 858, 23, 27)
  })
  return std(0xffffff, { map })
}
function cinema(q, f, outline) {
  const stone = 0xe3cfac,
    night = 0x2b3640,
    poster = moviePoster()
  outline(q.height, stone, (e, w, h) => {
    if (w < 4.1) return
    const main = front(e),
      count = Math.ceil(w / 4.446)
    e.box(0x625348, 0, h - 0.149, 0.164, w, 0.516, 0.442)
    for (let i = 0; i < count; i++) {
      const x = centre(i, count, w)
      if (main && x + e.x < 4.718) continue
      for (let j = 0; j < 3; j++) groundGlass(e, x, w / count - 0.673, 0.866 + 5.256 * j, 4.442, 9, 0.058)
      if (Math.cos(e.dir) < -0.87 && w > 22 && i % 3 === 1) {
        e.sign(poster, x, 6.357, 0.299, 3.044, 5.52)
      }
    }
    if (Math.cos(e.dir) < -0.87 && w > 24) textSign(e, 'Կ Ի Ն Ո Յ Ի   Տ Ո Ւ Ն', 0, 14.54, 0.207, 15, 1.4)
  })
  // Folded wall of the lobby follows the canted entrance on the short frontage.
  const g = f.shift(-9.25, 4.68)
  g.box(stone, 0, 8.86, -2.379, 23.214, 17.63, 4.825)
  for (const s of sides) {
    const a = 8.468 * s
    groundGlass(g, a, 4.024, 1, 13.881, 9, 0.077)
    g.box(night, a, 14.352, 0.485, 4.204, 5.013, 1.016)
    for (let j = 0; j < 4; j++) g.box(0x384149, a + (j - 1.5), 14.37, 1.019, 0.042, 5.078, 0.041)
    g.box(stone, 5.218 * s, 9.152, 0.394, 2.319, 17.088, 0.871)
    const word = s === -1 ? 'ԿԻՆՈՅԻ' : 'ՏՈՒՆ'
    g.box(0xb99b69, 5.218 * s, 9.162, 0.853, 1.542, 7.571, 0.202)
    for (let j = 0; j < word.length; j++)
      g.sign(
        label(word[j], '#b99b69', '#403325', 1),
        5.218 * s,
        9.16 + ((word.length - 1) * 0.5 - j) * 1.112,
        0.974,
        1.011,
        1.027,
      )
    g.sign(poster, a, 2.898, 0.172, 1.862, 3.326)
  }
  groundGlass(g, 0, 8.214, 4.842, 12.349, 7, 0.116)
  for (let i = 0; i < 4; i++) g.box(night, 0, 5.05 + i * 3.492, 0.217, 8.252, 0.138, 0.177)
  groundGlass(g, 0, 8.195, 0.868, 3.14, 8, 0.149)
  g.box(0x80746a, 0, 4.169, 0.402, 8.19, 0.368, 0.931)
  for (let j = 0; j < 7; j++)
    g.box(0xb7a38b, 0, (7 - j) * 0.065, 0.222 + j * 0.318, 12.972, (7 - j) * 0.137, 0.394)
  plaque(g, 11.058, '18', 'ՎԱՐԴԱՆԱՆՑ')
}
function song(q, f, outline, t) {
  outline(q.height, 0xc48975, (e, w, h) => {
    const n = Math.max(1, Math.round(w / 3.817)),
      bay = w / n
    for (let i = 0; i < n; i++) {
      const x = centre(i, n, w)
      for (let k = 0; k < 7; k++) {
        const y = 5.85 + 3.551 * k
        e.window(x, y + 0.58, y + 2.889, bay * 0.59, 0.077, i + k, false)
        if (i % 3 !== 0) {
          e.box(0xe2b897, x, y + 0.056, 0.344, bay - 0.027, 0.183, 1.03)
          e.panel(x, y + 0.079, y + 0.988, 0.805, bay - 0.042, 0xb47e6b, 1)
          e.box(iron, x, y + 1.033, 0.828, bay - 0.051, 0.074, 0.084)
        }
      }
      if (!front(e)) groundGlass(e, x, bay - 0.524, 0.49, 3.967, 15)
    }
    e.cornice(w, h - 0.402, 0.762, 0xd5997e)
  })
  groundGlass(f, 0, 19.574, 0.656, 3.428, 7)
  for (let j = 0; j < 5; j++)
    f.box(0xc0ab99, 0, (5 - j) * 0.067, j * 0.306 + 0.144, 19.577, (5 - j) * 0.143, 0.349)
  f.box(slate, 0, 4.074, 0.919, 20.247, 0.27, 2.066)
  for (const s of sides) {
    f.sign(moviePoster(true), s * 7.713, 2.256, 0.208, 1.652, 2.93)
    f.pillar(s * 6.424, 1.416, 0.347, 4.067, 0.157, slate)
  }
  textSign(f, 'ԵՐԳԻ ՊԵՏԱԿԱՆ ԹԱՏՐՈՆ', 0, 4.752, 0.142, 12.166, 0.946, '#773533', '#ffdb9e')
  textSign(f, 'BUZAND', 2.114, 3.441, 0.247, 3.321, 0.617)
}
export function aramDraw(q, tools) {
  const draw = { manukyan, ramada, boulevard, cinema, song }[q.key] || period
  return (f, outline) => draw(q, f, outline, tools)
}
