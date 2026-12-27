import { label, paint, std, orb, cyl, solid, PI } from './engine.js'
import { artWings, mashtotsSteps } from './mashtotsPlan.js'

const sides = [-1, 1],
  cream = 0xe6c5a1,
  metal = 0x333339,
  bronze = 0xb28a59,
  dark = 0x362b24
const centre = (i, n, w) => w * ((i + 0.5) / n - 0.5)
const main = (e) => Math.cos(e.dir) > 0.994 && Math.abs(e.z) < 0.14
function teeth(f, w, y, z, tint) {
  const n = Math.ceil(w / 0.44)
  for (let j = 0; j < n; j++) f.box(tint, centre(j, n, w), y, z, 0.198, 0.238, 0.284, 0, false)
}
function other(e, w, h, rows, trim, base = 0) {
  e.cornice(w, h - 0.4, 0.5, trim)
  e.panel(0, -6, base + 0.55, 0.027, w, 0x796859, 1)
  const n = Math.floor(w / 3.31),
    step = (h - 0.76 - base) / rows
  for (let i = 0; i < n; i++)
    for (let k = 0; k < rows; k++) {
      const y = base + k * step
      e.window(centre(i, n, w), y + 0.72, y + step - 0.48, 1.63, 0.052, i + 3 * k, k === 0)
    }
}
function glass(f, x, lo, hi, z, w, frame = bronze) {
  f.panel(x, lo, hi, z, w, 0x748593, 7, 0.61)
  for (const a of sides) {
    f.box(frame, x + w * a * 0.493, (lo + hi) / 2, z + 0.044, 0.084, hi - lo, 0.113)
    f.box(frame, x + a * 0.133, lo + 1.23, z + 0.102, 0.041, 0.61, 0.068)
  }
  f.box(frame, x, (lo + hi) / 2, z + 0.05, 0.063, hi - lo, 0.088)
  f.box(frame, x, hi - 0.551, z + 0.048, w, 0.077, 0.095)
}
function hotel(f, outline, level, { height: h }, { arch }) {
  const brick = 0xdd9975
  f.b.kind = 0
  outline(h, brick, (e, w) => {
    if (main(e)) {
      e.cornice(w, h - 0.37, 0.76, cream)
      // A sequence of large arches, two floors of dark ribbon glazing
      // and a recessed top storey, seen from the bridge.
      for (let i = -3; i <= 3; i++) {
        const x = i * 4.674
        arch(e, x, 0, 3.43, 1.89, 0.13, 0xc09570, 0x33414b)
        glass(e, x, 0, 3.37, 0.194, 3.54)
        for (let k = 0; k < 2; k++) glass(e, x, 5.77 + k * 3.26, 8.94 + k * 3.26, 0.111, 4.47, metal)
        for (let k = 0; k < 2; k++) {
          const y = 12.84 + k * 4.32
          arch(e, x, y, y + 2.458, 1.35, 0.093, cream)
          e.box(cream, x, y - 0.031, 0.413, 3.38, 0.193, 1.096)
          for (const s of sides) e.pillar(x + s * 1.77, 0.399, y - 0.144, y + 4.18, 0.169, cream)
        }
        e.pillar(x - 2.337, 0.226, 5.52, 12.49, 0.094, cream)
      }
      e.box(metal, 0, 12.41, 0.24, w, 0.394, 0.93)
      e.box(cream, 0, 5.59, 0.36, w, 0.271, 1.28)
      e.sign(label('M E T R O P O L   H O T E L', '#502421', '#ffe8bb', 12), 0, 23.446, 0.971, 15.43, 1.24)
      return
    }
    if (e.x > 16 && e.z > -22) {
      const door = e.z < -5 && e.z > -14
      e.box(0xa9a29a, 0, 3.38, 1.102, w + 0.61, 0.692, 2.44)
      e.box(0x3a3031, 0, 3.017, 1.036, w + 0.61, 0.079, 2.45)
      e.box(cream, 0, 21.94, 0.095, w, 0.25, 0.604)
      if (door) {
        glass(e, 0, 0, 2.97, 0.12, w - 0.34)
        arch(e, 0, 3.85, 10, 1.91, 0.132, cream)
        for (let k = -2; k <= 2; k++) {
          const seg = e.shift(k * 0.89, 1.1 - k * k * 0.17, -k * 0.261)
          seg.panel(0, 12.89, 22.61, 0.057, 1.09, 0x64717a, 21)
          seg.box(0xaaa5a1, 0.512, 17.71, 0.098, 0.089, 9.8, 0.09)
        }
      } else for (let i = 0; i < 4; i++) e.window(0, 5.3 + i * 3.96, 8.25 + i * 3.96, 0.732, 0.074, i)
      return
    }
    other(e, w, h, 6, 0xd1ad8d)
  })
  const sign = f.shift(19.34, -12.01, -1.27)
  sign.sign(label('ՄԵՏՐՈՊՈԼ', '#7a2528', '#ffedcc', 6), 0, h + 0.47, 0.531, 7.92, 1.42)
}
// The five connected halls have curved concrete shells and narrow joints.
// Model all mapped arcs, including the back walls along Saryan.
function hayart(f, outline, level, { height: h }) {
  const limestone = 0xcfc0ae
  function drum(e, w) {
    const offset = (e.x + e.z) * 0.3
    const gap = 1.4 + 0.79 * Math.cos(offset * 0.44)
    e.panel(0, -1, gap, 0.024, w, 0x625f59, 21)
    e.panel(0, gap, gap + 0.138, 0.065, w, 0x9d8d79, 1)
    e.panel(0, gap + 0.1, h, 0.029, w, 0xf4efdf, 1, 0.958)
    for (let j = 0; j < Math.ceil(w / 1.1); j++) {
      e.box(0x928477, centre(j, Math.ceil(w / 1.1), w), (gap + h) / 2, 0.045, 0.018, h - gap, 0.023, 0, false)
    }
    if (w > 2.02) e.box(0x766a61, -w * 0.48, (gap - 0.22) * 0.5, 0.067, 0.32, gap + 0.41, 0.264)
    e.box(0xd9cdbc, 0, h + 0.041, 0.085, w + 0.133, 0.143, 0.251)
  }
  outline(h, limestone, drum)
  outline(h, limestone, drum, artWings)
  const panel = std(0xffffff, {
    map: paint(640, 460, (c, w, h) => {
      c.fillStyle = '#152839'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#eef0e5'
      for (const [x, y, d, a] of [
        [234, 169, 211, -0.96],
        [314, 197, 156, 0],
        [397, 225, 152, 0.96],
      ]) {
        c.save()
        c.translate(x, y)
        c.rotate(a)
        c.fillRect(-d / 2, -23, d, 46)
        c.restore()
      }
      c.textAlign = 'center'
      c.font = '700 49px "Noto Sans Armenian"'
      c.fillText('ՀԱՅ ԱՐՏ', 320, 354)
      c.font = '500 18px "Inter Variable"'
      c.fillText('YEREVAN    /    CONTEMPORARY ART', 320, 396)
    }),
  })
  f.sign(panel, 0, 6.26, 0.23, 4.44, 3.21)
  for (const s of sides) {
    f.box(metal, s * 1.56, 9.32, 0.54, 0.069, 2.74, 0.081)
    f.box(metal, s * 1.56, 10.58, 0.789, 0.46, 0.22, 0.614)
  }
  f.box(0x73695c, 0, 0.142, 0.733, 8.8, 0.318, 1.84)
}
function theatre(f, outline, level, { height: h }, { arch, portal, pediment, rail }) {
  const stone = 0xc6afa0,
    edge = 0xd8c9b6
  outline(h, stone, (e, w) => {
    if (!main(e)) other(e, w, h, 3, edge)
  })
  f.panel(0, -0.37, 1.06, 0.13, 21.91, 0x64524b, 1)
  // Deep centre bay with a theatre balcony above the carved entry.
  f.arch(0, 8.41, 3.41, 0.08, 12.48, 8.44, 1.256, 'pass', 1.337)
  pediment(f.shift(0, 1.46), 8.91, 12.41, 1.559, edge)
  for (const k of sides) {
    for (let i = 0; i < 3; i++) {
      const y = 0.85 + 3.856 * i
      for (const a of sides) arch(f, k * 7.44 + a * 0.972, y, y + 1.92, 0.769, 0.139, edge, 0x323942)
    }
    f.box(edge, k * 4.27, 6.28, 0.712, 0.574, 12.56, 1.52)
    f.box(stone, k * 7.81, 12.38, 0.178, 6.46, 0.32, 0.73)
    f.window(k * 1.13, 4.16, 6.33, 1.93, 0.127, 0)
    arch(f, k * 1.1, 7.48, 9.21, 0.983, 0.152, edge)
    f.box(edge, k * 2.84, 3.69, 0.734, 0.34, 0.362, 1.47)
    solid(k * 4.27, 0.71, 0.6, 1.47, 0, 12.64)
  }
  f.box(edge, 0, 3.897, 0.723, 6.42, 0.275, 2.06)
  rail(f, 0, 4.016, 1.712, 6.26, bronze)
  arch(f, 0, 0.03, 2.16, 1.094, 0.184, 0x775b48)
  portal(f, 0, 0.07, 2.17, 1.081, 0.212, bronze, false)
  const gate = f.shift(0, 10.34)
  for (const s of sides) {
    const x = 3.39 * s
    gate.box(stone, x, 1.317, 0, 0.98, 2.81, 0.942)
    gate.box(edge, x, 2.722, 0, 1.24, 0.211, 1.21)
    gate.box(bronze, x, 3.86, 0, 2.21, 2.124, 0.14)
    gate.sign(
      label(s === -1 ? 'ԴԵՐԱՍԱՆԻ ՏՈՒՆ' : 'ԹԱՏԵՐԱԿԱՆ ՄԻՈՒԹՅՈՒՆ', '#574b37', '#edcc8b', 5),
      x,
      3.841,
      0.09,
      2.15,
      0.698,
    )
    solid(x, 10.34, 0.97, 0.94, 0, 2.91)
    for (let j = 0; j <= 24; j++) gate.box(metal, s * (3.91 + j * 0.238), 1.197, 0, 0.036, 2.59, 0.053)
    for (const y of [0.21, 2.12, 2.33]) gate.box(metal, s * 6.79, y, 0, 5.97, 0.062, 0.065)
    solid(6.79 * s, 10.34, 5.97, 0.11, 0, 2.51)
  }
  gate.box(0x56402d, 0, 4.96, 0, 9.14, 0.232, 0.318)
}
function school(f, outline, level, { height: h }, { arch, flight, rosette, tricolor }) {
  const trim = 0xd9cbb6
  outline(h, 0xf0d3aa, (e, w) => {
    if (!main(e)) other(e, w, h, 3, trim)
  })
  f.panel(0, -0.63, 1.092, 0.034, 62.45, 0x68605b, 1)
  for (let i = -8; i <= 8; i++) {
    const x = i * 3.605
    for (let k = 0; k < 3; k++) {
      if (!k && !i) continue
      const base = 1.45 + 3.88 * k
      if (Math.abs(i) <= 1 && k === 1) arch(f, x, base, base + 1.87, 0.932, 0.146, trim)
      else f.window(x, base, base + 2.35, 1.68, 0.081, k + i)
    }
  }
  for (const x of [-30.46, -20.16, -5.73, 5.73, 20.16, 30.46]) {
    f.box(trim, x, 7, 0.221, 0.796, 13.81, 0.65)
    f.box(0xb9a387, x, 13.16, 0.394, 1.014, 0.39, 0.838)
  }
  f.cornice(62.6, h - 0.25, 0.791, trim)
  f.box(trim, 0, 4.864, 0.15, 62.44, 0.221, 0.447)
  arch(f, 0, 1, 3.31, 1.188, 0.332, 0x7e776f)
  glass(f, 0, 1.079, 3.33, 0.378, 2.26, 0xe1d2b8)
  f.box(trim, 0, 4.96, 0.76, 5.11, 0.32, 1.5)
  f.sign(label('ՍՏԵՓԱՆ ՇԱՀՈՒՄՅԱՆ   •   ԹԻՎ 1 ԴՊՐՈՑ', '#835648', '#ffe7ab', 11), 0, 5.34, 1.544, 5.02, 0.54)
  f.box(0x96897a, 0, 0.495, 0.442, 9.51, 1.158, 0.892)
  flight(f, ...mashtotsSteps.slice(3, 9), 0x95897e)
  tricolor(f, -14.54, 9.31, 2.61, 2.22)
  f.box(0x7d7064, 6.94, 0.956, 5, 1.14, 2.02, 1.12)
  for (const [v, w, a, d, z] of [
    [2.22, 1.12, 0.642, 0.57, 0],
    [2.58, 0.34, 0.651, 0.348, 0],
    [2.89, 0.536, 0.73, 0.53, 0],
    [3.06, 0.566, 0.38, 0.533, -0.04],
    [2.8, 0.12, 0.184, 0.131, 0.25],
    [2.62, 0.37, 0.334, 0.28, 0.162],
  ])
    orb(0x494238, 6.94, v, z + 5, w, a, d)
  solid(6.94, 5, 1.13, 1.14, 0, 3.31)
}

// No. 48's basalt base wraps around the two street corners. Put the
// residential floors on a common datum, stepping shop floors uphill.
function actors(f, outline, level, { height: h }, { arch, rail }) {
  const lintel = 0xe9d2ac,
    basalt = 0x645f59
  outline(h, 0xf4d7b7, (e, w) => {
    e.cornice(w, h - 0.239, 0.774, lintel)
    // Dark basalt below. Above it pale yellow tuff at the corners, cream wings and a
    // rosy middle, as on the photo of 2025.
    e.panel(0, -4, 4.13, 0.05, w, 0x6b6863, 40)
    if (main(e)) {
      for (const [x, width, tone] of [[0, 25.5, 0xc9a391], [-25.5, 25.5, 0xe0d3bd], [25.5, 25.5, 0xe0d3bd], [-41.4, 6.2, 0xdfc79b], [41.4, 6.2, 0xdfc79b]])
        e.panel(x, 4.13, h, 0.05, width, tone, 32)
      return
    }
    e.panel(0, 4.13, h, 0.03, w, 0xdfc79b, 32)
    const n = Math.floor(w / 3.4)
    for (let i = 0; i < n; i++) {
      const x = centre(i, n, w)
      e.window(x, 0.697, 3.31, 1.392, 0.067, i)
      for (let j = 0; j < 3; j++) {
        const y = 5.04 + j * 3.98
        e.window(x, y, y + 2.39, 1.48, 0.075, i + j)
        if (w < 22 && i % 2 === 0) {
          e.box(0xc2987c, x, y - 0.21, 0.414, 2.37, 0.226, 1.14)
          rail(e, x, y - 0.106, 0.955, 2.27)
        }
      }
    }
  })
  teeth(f, 89, h - 1.03, 0.294, cream)
  f.box(lintel, 0, 4.258, 0.22, 89, 0.246, 0.596)
  f.panel(0, 4.31, 16.72, 0.08, 19.11, 0xbf9888, 32, 0.94)
  const step = 3.65
  for (let i = -11; i <= 11; i++) {
    const x = i * step,
      y = level(x, 0.24)
    if (i !== 0) {
      for (let j = 0; j < 3; j++) {
        if (Math.abs(i) <= 2 && j > 0) continue
        const low = 4.972 + j * 4.003
        f.window(x, low, low + 2.47, 1.56, 0.115, i + j)
        if (Math.abs(i) === 9 || Math.abs(i) === 5 || Math.abs(i) === 3) {
          f.box(0xc89f86, x, low - 0.291, 0.48, 2.36, 0.167, 1.203)
          rail(f, x, low - 0.21, 1.073, 2.26, 0x5b4d41)
        }
      }
      f.window(x, y + 0.38, 3.66, 1.87, 0.08, i)
    }
  }
  // Two loggias on either side of the wide central pier.
  for (const side of sides) {
    f.panel(side * 4.952, 8.62, 16.451, 0.116, 6.042, 0x483b35, 21, 0.65)
    for (const level of [8.81, 12.63]) {
      f.window(side * 6.348, level, level + 3.266, 2.337, 0.152, 2, false)
      f.window(side * 3.111, level, level + 3.011, 1.691, 0.165, 1, false)
      f.box(lintel, side * 4.967, level - 0.164, 0.718, 7.27, 0.231, 1.339)
      rail(f, side * 4.83, level, 1.261, 6.58, 0x473736)
    }
  }
  for (const y of [9.07, 12.97]) f.window(0, y, y + 2.556, 1.622, 0.198, 1)
  for (const i of [-2.5, -1.5, 1.5, 2.5]) {
    f.pillar(i * 3.18, 0.661, 8.46, 16.46, 0.419, 0xc4a082)
    f.box(lintel, i * 3.18, 16.31, 0.667, 1.38, 0.211, 1.253)
  }
  f.box(lintel, 0, 8.447, 0.311, 17.54, 0.321, 1.24)
  arch(f, 0, -0.5, 3.724, 3.01, 0.18, 0xb99075)
  glass(f, 0, -0.5, 3.68, 0.316, 5.398)
  f.panel(0, 6.97, 7.71, 0.248, 11.2, 0xead6b2, 3)
  f.sign(label('ԴԵՐԱՍԱՆՆԵՐԻ ՇԵՆՔ    •    1942', '#4a3e33', '#ece0bb', 9), 0, 7.35, 0.277, 6.19, 0.696)
  for (const [x, name] of [
    [-7.04, 'TI AMO'],
    [13.21, 'THE COFFEE'],
    [-23.03, 'Selfie Coffee'],
    [-38.92, 'SLOENKA'],
  ]) {
    const lo = level(x, 0.26)
    f.box(metal, x, lo + 1.563, 0.249, 5.99, 3.27, 0.27)
    f.panel(x, lo + 0.08, lo + 2.612, 0.409, 5.83, 0xffe7cc, 13)
    glass(f, x, lo, lo + 2.566, 0.419, 1.59)
    f.sign(label(name, '#303337', '#ffedc0', 7), x, lo + 2.941, 0.416, 5.84, 0.594)
  }
  f.sign(label('AMERIA BANK', '#344235', '#bcd978', 7), 35.16, 3.48, 0.262, 9.11, 0.82)
}
function nairi(f, outline, level, { height: h }, { arch, rosette }) {
  const base = 0xae6e47,
    trim = 0xd59669
  f.b.kind = 0
  outline(h, 0xf1bc93, (e, w) => {
    e.cornice(w, h - 0.26, 0.76, base)
    const corner = e.z > -2.42
    if (!corner && (e.z < -26 || (e.x > -0.21 && e.z < -15))) {
      other(e, w, h, 4, trim)
      return
    }
    teeth(e, w, h - 1.169, 0.292, trim)
    e.box(0x80563d, 0, 4.91, 0.189, w + 0.1, 0.285, 0.59)
    const n = corner ? 1 : Math.round(w / 4.537)
    for (let i = 0; i < n; i++) {
      const x = centre(i, n, w),
        foot = level(...e.point(x, 0.241))
      arch(e, x, foot, 2.929, 1.47, 0.161, base, 0x262529)
      glass(e, x, foot, 2.887, 0.211, 2.8, 0x553f2d)
      if (corner) {
        // Blind arched niche under paired upper windows. Separate shafts
        // trace the curve across all three facets of the old cinema.
        // Carved half-dome above the fluted recess, with two projecting mouldings.
        const recess = (t, j) => {
          const a = (PI * t) / 24,
            b = (PI * j) / 16
          return [
            1.792 * Math.cos(a) * Math.cos(b),
            10.955 + 1.792 * Math.sin(b),
            0.584 - 0.546 * Math.sin(a) * Math.cos(b),
          ]
        }
        const rim = (i, r, d) => [r * Math.cos((i * PI) / 24), 10.955 + r * Math.sin((i * PI) / 24), d]
        for (let i = 0; i < 24; i++) {
          const l = recess(i, 0),
            r = recess(i + 1, 0)
          const stone = 0xf7b98f
          e.quad([[r[0], 5.12, r[2]], [l[0], 5.12, l[2]], l, r], 0, stone, null, 0.799)
          for (let j = 0; j < 8; j++)
            e.quad(
              [recess(i + 1, j), recess(i, j), recess(i, j + 1), recess(i + 1, j + 1)],
              0,
              0xc5805a,
              null,
              0.867,
            )
          for (const [lo, hi, z, color] of [
            [1.793, 1.916, 0.649, base],
            [1.916, 2.019, 0.721, trim],
            [2.019, 2.223, 0.633, base],
            [2.223, 2.31, 0.787, trim],
          ]) {
            e.quad([rim(i, lo, z), rim(i, hi, z), rim(i + 1, hi, z), rim(i + 1, lo, z)], 0, color)
            e.quad([rim(i, lo, z), rim(i + 1, lo, z), rim(i + 1, lo, 0.56), rim(i, lo, 0.56)], 0, 0x905033)
          }
        }
        for (const k of sides) {
          e.pillar(k * 2.014, 0.411, 5.1, 10.91, 0.332, trim)
          e.panel(k * 0.91, 5.18, 5.524, 0.181, 0.207, 0x251b13, 21)
          e.panel(k * 2.014, 10.53, 11.13, 0.743, 0.823, 0x714331, 3)
          arch(e, k * 0.977, 14, 15.74, 0.816, 0.167, base)
          e.window(k * 0.977, 14.07, 15.68, 1.332, 0.239, 2, false)
        }
        e.pillar(0, 0.228, 13.89, 15.89, 0.122, cream)
        e.box(0x7c513f, 0, h + 0.44, 0.15, w + 0.083, 0.074, 0.091)
        for (let j = -1; j <= 1; j++) e.box(metal, j * w * 0.43, h + 0.627, 0.054, 0.064, 1.21, 0.082)
      } else {
        arch(e, x, 14.14, 15.641, 0.867, 0.114, base)
        e.window(x, 6.37, 9.546, 1.83, 0.119, i)
        e.window(x, 10.698, 12.351, 1.83, 0.119, i)
      }
    }
    e.box(trim, 0, 13.597, 0.107, w + 0.157, 0.112, 0.283)
    if (e.x < -10) {
      for (const [u, text] of [
        [5.6, 'TATEOSSIAN'],
        [-2.91, 'MERCURY'],
      ])
        e.sign(label(text, '#292323', '#fff4dc', 7), u, 4.38, 0.53, 6.85, 0.799)
    }
  })
  for (const x of [-3.05, 3.05]) f.box(metal, x, h + 1.3, 0.185, 0.104, 2.6, 0.091)
  f.sign(label('ՆԱԻՐԻ', '#eee4d2', '#a12833', 5), 0, h + 2.362, 0.302, 7.72, 1.495)
  f.sign(label('ԿԻՆՈԹԱՏՐՈՆ', '#f0e2cb', '#423533', 7), 0, h + 1.22, 0.303, 7.72, 0.833)
  f.sign(label('Ն Ա Ի Ր Ի', '#582925', '#fff1b5', 6), 0, 4.382, 0.467, 3.611, 0.628)
  for (const s of sides) rosette(f, s * 2.032, 4.41, 0.52, 0.219)
}
// The low gallery projects in front of No. 7. Separate the projecting
// mosaic, shadowed glazing and recessed exhibits from the flats behind it.
function gallery(f, outline, level, { height: h }) {
  const travertine = 0xc69f75,
    steel = 0xaeb1a9
  outline(h, travertine, (e, w) => {
    e.box(0x695e50, 0, h - 0.05, 0.12, w + 0.05, 0.11, 0.31)
    if (!main(e)) {
      const n = Math.floor(w / 3.16)
      for (let k = 0; k < n; k++) e.panel(centre(k, n, w), 0.21, 2.84, 0.041, w / n - 0.16, 0x505e61, 9)
    }
  })
  const ribbon = std(0xffffff, {
    map: paint(2048, 128, (c, w, h) => {
      c.fillStyle = '#f5e1ba'
      c.fillRect(0, 0, w, h)
      const tones = ['#2b405f', '#c04029', '#bc972f', '#3b7778', '#992731', '#e5b32f']
      for (let j = 0; j < 16; j++) {
        c.save()
        c.translate(64 + j * 128, 64)
        for (let k = 0; k < 4; k++) {
          c.fillStyle = tones[(j * 5 + k) % tones.length]
          c.beginPath()
          c.moveTo(1, -62)
          c.lineTo(62, -62)
          c.lineTo(62, -4)
          c.fill()
          c.rotate(PI / 2)
        }
        c.rotate(PI / 4)
        for (let k = 0; k < 3; k++) {
          const a = 41 - k * 14
          c.fillStyle = tones[(j + k * 2) % tones.length]
          c.fillRect(-a, -a, a * 2, a * 2)
        }
        c.restore()
      }
    }),
  })
  f.box(travertine, 0, 4.811, 0.472, 80.7, 3.556, 1.033)
  for (let j = -20; j <= 20; j++) f.box(0x947452, 1.97 * j, 4.858, 1.001, 0.028, 3.4, 0.042)
  for (let j = -1; j <= 1; j++) f.sign(ribbon, 23.64 * j, 4.858, 1.048, 23.64, 1.48)
  for (const s of sides) {
    for (let j = 0; j < 9; j++) {
      const x = s * (13.84 + j * 3.112)
      f.panel(x, 0.06, 3.019, 0.048, 3.094, 0x98afad, (j % 3) + 6, 0.923)
      f.box(steel, x, 1.54, 0.106, 0.066, 3.08, 0.123)
      f.box(steel, x, 2.461, 0.098, 3.119, 0.057, 0.128)
      f.box(travertine, x + 1.548, 1.5, 0.169, 0.123, 3.126, 0.401)
    }
    const a = s * 8.026
    f.panel(a, 0.031, 3.146, 0.059, 8.07, 0x5b81a0, 21)
    // Original abstract street murals and two bent metal figures.
    for (let j = 0; j < 15; j++) {
      const x = a - 3.55 + j * 0.501
      const y = 1.45 + 0.487 * Math.cos(j * 0.531 + s)
      f.box(
        [0xb25336, 0xefab32, 0x2b5163, 0xf1cf87][j % 4],
        x,
        y,
        0.092,
        0.341,
        0.638 + 0.134 * (j % 6),
        0.054,
        s * Math.cos(j * 0.9),
      )
    }
    const b = a + 1.25 * s
    f.box(0x494744, b, 0.153, 0.619, 1.31, 0.291, 0.748)
    for (const k of sides) f.box(metal, b + k * 0.182, 0.884, 0.573, 0.125, 1.306, 0.142, k * 0.22)
    f.box(0x34251b, b + 0.078, 1.746, 0.602, 0.217, 1.168, 0.173, 0.459 * s)
    f.box(metal, b + 0.041, 2.172, 0.567, 1.104, 0.126, 0.135, -0.388 * s)
    orb(bronze, b - 0.243 * s, 2.41, 0.594, 0.285, 0.376, 0.314)
  }
  glass(f, 0, 0.035, 2.697, 0.163, 2.072, steel)
  for (const s of sides) {
    f.panel(2.488 * s, 0.174, 2.694, 0.073, 2.697, 0x606564, 11)
    for (let i = 0; i < 16; i++) f.box(steel, 2.493 * s + (i - 7.5) * 0.167, 1.448, 0.139, 0.028, 2.771, 0.04)
    for (let i = 0; i < 6; i++)
      for (let k = 0; k < 3; k++)
        f.panel(
          2.49 * s + (i - 2.5) * 0.404,
          0.783 + k * 0.475,
          1.222 + k * 0.475,
          0.182,
          0.386,
          [0x955238, 0xd0b479, 0x677278, 0xbcb6a3][(k * 3 + i) % 4],
          21,
        )
    f.box(metal, s * 1.087, 2.959, 0.713, 0.064, 0.069, 1.483)
  }
  f.box(0x2a6471, 0, 2.924, 0.763, 2.372, 0.084, 1.395)
  f.sign(label('ԺԱՄԱՆԱԿԱԿԻՑ ԱՐՎԵՍՏԻ ԹԱՆԳԱՐԱՆ', '#353c47', '#fff3d8', 11), 0, 3.351, 1.063, 6.841, 0.56)
}
const renderers = { gallery, actors, school, theatre, hayart, hotel, nairi }
export function mashtotsDraw(spec, tools) {
  return (f, outline, level) => renderers[spec.key](f, outline, level, spec, tools)
}
