import * as T from 'three'
import { box, cyl, orb, shade, mesh, paint, paintNow, std, label, decal, PI } from './engine.js'
import { sides, coaches, panes, leaf, deskZ, rows } from './kilikiaPlan.js'

const cream = 0xfff1de,
  iron = 0x282831,
  aluminium = 0xbec0b7,
  wood = 0x7a4933,
  tuff = 0xd6c9b4,
  glass = 0x344656,
  blue = 0x20537b
function lintel(k) {
  const tex = paintNow(1536, 128, (c, w, h) => {
    c.fillStyle = '#225077'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#153448'
    for (let i = 0; i < 20; i++) c.fillRect((w * i) / 20, 0, 2, h)
    c.font = 'bold 99px "Noto Sans Armenian", sans-serif'
    c.textAlign = 'center'
    const text = k < 0 ? 'ԱՎՏՈԿԱՅԱՆ' : 'АВТОВОКЗАЛ'
    for (const [i, t] of [...text].entries()) {
      const x = 56 + ((w - 112) * (i + 0.5)) / text.length
      c.fillStyle = '#102b3b'
      c.fillText(t, x + 5, 105)
      c.fillStyle = '#fff6e0'
      c.fillText(t, x, 99)
    }
  })
  const g = new T.PlaneGeometry(14.81, 1.107)
  mesh(g, std(0xffffff, { map: tex, emissive: 0x17181b }), k * 6.38, 8.795, 1.958, false).rotation.z =
    -k * Math.atan(0.621)
}
function coach(x, z, colour) {
  const q = (m, u, y, v, w, h, d) => box(m, x + u, y, z + v, w, h, d)
  shade(x, 0, z, 3.53, 12.07)
  q(colour, 0, 1.93, 0, 2.51, 2.677, 10.46)
  q(0xb6bcb4, 0, 3.27, 0, 2.475, 0.109, 10.38)
  q(cream, 0, 3.377, -0.32, 1.55, 0.21, 3.53)
  q(iron, 0, 0.651, 0, 2.572, 0.268, 10.59)
  q(iron, 0, 2.31, 5.231, 2.422, 1.785, 0.111)
  q(glass, 0, 2.211, 5.302, 2.333, 1.374, 0.074)
  q(iron, 0, 1.163, 5.241, 1.493, 0.304, 0.133)
  for (const k of sides) {
    q(cream, k * 1, 0.983, 5.288, 0.394, 0.152, 0.118)
    q(0x952e2d, k, 0.948, -5.24, 0.232, 0.427, 0.051)
    q(iron, k * 1.297, 2.706, 5.247, 0.482, 0.071, 0.098)
    q(iron, k * 1.495, 2.501, 5.225, 0.095, 0.473, 0.139)
    q(iron, k * 1.263, 2.375, 0, 0.063, 1.479, 10.42)
    q(0xe6ba5a, k * 1.269, 1.483, 0, 0.06, 0.093, 10.413)
    for (let i = 0; i < 7; i++) {
      q(i % 2 ? 0x405566 : glass, k * 1.301, 2.384, (i - 3) * 1.458, 0.031, 1.302, 1.36)
      if (i > 0 && i < 5) q(iron, k * 1.265, 1.046, (i - 3) * 1.458, 0.042, 0.75, 0.036)
    }
    for (const a of [-3.016, 3.094]) {
      cyl(0x1f1d21, x + 1.144 * k, 0.542, z + a, 0.546, 0.415, 0, 0, PI / 2)
      cyl(aluminium, x + 1.37 * k, 0.542, z + a, 0.363, 0.049, 0, 0, PI / 2)
      cyl(iron, x + 1.403 * k, 0.542, z + a, 0.165, 0.055, 0, 0, PI / 2)
      for (let j = 0; j < 8; j++)
        cyl(
          iron,
          x + 1.405 * k,
          0.542 + 0.248 * Math.cos((PI * j) / 4),
          z + a + 0.248 * Math.sin((PI * j) / 4),
          0.047,
          0.041,
          0,
          0,
          PI / 2,
        )
    }
  }
  q(iron, 1.296, 1.697, 4.515, 0.102, 2.423, 1.161)
  for (const k of sides) q(glass, 1.356, 1.923, 4.515 + k * 0.257, 0.04, 1.8, 0.456)
  decal(label('ԵՐԵՎԱՆ', '#1e2531', '#ffbc53', 7), x, 3.052, z + 5.322, 1.928, 0.286)
  decal(
    label('AM   43  ԼԼ  ' + (x < 0 ? '064' : '278'), '#ffd55d', '#221918', 5),
    x,
    0.739,
    z + 5.321,
    0.628,
    0.146,
  )
}
function board() {
  const tex = paint(1536, 576, (c, w, h) => {
    c.fillStyle = '#172532'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#e8b568'
    c.font = 'bold 51px sans-serif'
    c.fillText('ՔԱՂԱՔԱՅԻՆ   /   CITY SHUTTLE', 64, 83)
    for (let [i, [n, name, hy]] of routes.entries()) {
      const y = 167 + i * 83
      c.fillStyle = '#253843'
      c.fillRect(46, y - 54, w - 92, 72)
      c.font = 'bold 44px sans-serif'
      c.fillStyle = '#ffbd5f'
      c.fillText(n, 66, y)
      c.fillStyle = '#fff4ce'
      c.fillText(hy, 252, y, 558)
      c.fillText(name, 875, y, 560)
    }
  })
  return std(0xffffff, { map: tex, emissive: 0x363636, emissiveMap: tex })
}
export function stationBuilding(f, tricolor) {
  const rise = 0.621
  const peak = 12.07
  // The two side wings flank a recessed, glazed entrance.
  for (const k of sides) {
    const a = -k * Math.atan(rise)
    f.box(cream, k * 6.355, 8.29, -22.76, 15.03, 0.39, 49.45, a)
    f.box(0x888987, k * 6.355, 8.541, -22.76, 15.04, 0.121, 49.37, a)
    f.box(blue, k * 6.365, 8.805, 1.798, 14.996, 1.132, 0.302, a)
    lintel(k)
    for (const z of [-3.088, -3.596]) f.box(cream, k * 3.43, 9.73, z, 8.176, 0.775, 0.321, a)
    const wing = f.shift(9.517 * k, -3.444, PI)
    const eave = (x) => 12.07 - Math.abs(wing.x - x) * rise
    wing.quad(
      [
        [-2.801, 0, 0],
        [2.801, 0, 0],
        [2.801, eave(2.801), 0],
        [-2.801, eave(-2.801), 0],
      ],
      1,
      tuff,
    )
    wing.box(0x7c6350, 0, 0.407, 0.013, 5.62, 0.789, 0.164)
    for (let z = -4; z > -46; z -= 5.38) f.box(0xc7b79f, k * 6.21, 7.933, z, 14.76, 0.38, 0.36, a)
    const front = f.shift(k * 9.68, 0)
    front.panel(0, -0.16, 4.21, 0, 5.88, tuff, 1)
    front.quad(
      [
        [-2.94, 4.21, 0],
        [2.94, 4.21, 0],
        [2.94, peak - Math.abs(front.x + 2.94) * rise, 0],
        [-2.94, peak - Math.abs(front.x - 2.94) * rise, 0],
      ],
      1,
      tuff,
    )
    front.box(0x725c4d, 0, 0.372, 0, 5.914, 0.824, 0.26)
    front.box(iron, 0, 3.091, 0.05, 1.04, 0.816, 0.18)
    for (const dir of sides) {
      const reveal = f.shift(k * 6.78, -1.66, (k * dir * PI) / 2)
      reveal.panel(0, -0.18, 7.986, 0.015, 3.395, tuff, 1)
      const e = f.shift(k * 12.216, -24, (dir * PI) / 2)
      e.panel(0, -0.39, 4.456, 0.252, 48.1, tuff, 1)
      for (let i = -5; i <= 5; i++) {
        e.window(i * 4.16, 1.283, 3.736, 2.86, 0.352, i, false)
        e.box(0x92735c, i * 4.16 - 1.984, 2.132, 0.299, 0.37, 4.33, 0.396)
      }
    }
    for (let n = 0; n < 5; n++) {
      const e = f.shift(
        k * (8.54 + Math.cos(n * 0.316) * 3.52),
        -47.3 - 10.49 * Math.sin(n * 0.316),
        k * (-PI * 0.5 - n * 0.316),
      )
      e.box(tuff, 0, 2.36, -1, 5.31, 5.62, 3.38)
    }
  }
  box(0x887568, 0, 2.793, -52.14, 19.743, 5.643, 11.31)
  box(0x736452, 0, 2.386, -56.818, 11.704, 4.881, 6.46)
  box(0x7c6b57, 0, 2.808, -47.31, 23.66, 5.91, 1.833)
  // Finial and dial stand proud of the roof lettering.
  cyl(blue, 0, 12.82, 1.978, 0.695, 0.323, PI / 2)
  cyl(0xe0bd71, 0, 12.82, 2.159, 0.542, 0.061, PI / 2)
  cyl(0xfff7dd, 0, 12.82, 2.196, 0.453, 0.031, PI / 2)
  for (let j = 0; j < 12; j++) {
    const a = (j * PI) / 6
    f.box(iron, 0.39 * Math.sin(a), 12.82 + 0.39 * Math.cos(a), 2.222, 0.029, 0.082, 0.036, -a)
  }
  f.box(iron, -0.071, 12.753, 2.233, 0.229, 0.054, 0.04, 0.77)
  f.box(iron, 0.043, 12.987, 2.233, 0.044, 0.38, 0.042, -0.258)
  tricolor(f, 0, 15.15, -0.693, 1.629, 12.1)
  // Shaded glass reads differently from the plaza and from behind the arches.
  for (let j = -5; j <= 5; j++) {
    const x = j * 1.231,
      top = peak - Math.abs(x) * rise
    const y = Math.abs(j) > 2 ? 0.484 : 3.331
    f.box(0x33414b, x, (y + top) / 2, -3.337, 1.224, top - y, 0.093)
    f.panel(x, y, top, -3.279, 1.2, 0x9db4bf, 6 + ((j + 5) % 6))
    const inside = f.shift(0, -3.414, PI)
    inside.panel(-x, y, top, 0, 1.22, 0x8fa6b1, 7 + ((j + 5) % 5))
    for (const s of sides) {
      const u = x + s * 0.617,
        b = peak - Math.abs(u) * rise
      box(cream, u, (y + b) / 2, -3.336, 0.092, b - y + 0.106, 0.183)
    }
    for (let v = y + 1.957; v < top - 0.551; v += 2.1) box(cream, x, v, -3.361, 1.214, 0.077, 0.214)
  }
  box(cream, 0, 3.39, -3.289, 6.637, 0.105, 0.341)
  for (const j of panes) {
    const x = j * leaf
    for (let i = 0; i < 14; i++) {
      const a = ((i + 0.5) * PI) / 14
      f.box(
        cream,
        x + 0.639 * Math.cos(a),
        2.458 + 0.795 * Math.sin(a),
        -3.245,
        0.188,
        0.123,
        0.496,
        -Math.atan2(0.795 * Math.cos(a), 0.64 * Math.sin(a)),
      )
    }
    for (let i = 0; i < 7; i++) {
      const a = ((i + 0.5) * PI) / 7
      f.box(
        cream,
        x + 0.619 * Math.cos(a),
        2.477 + 0.784 * Math.sin(a),
        -3.088,
        0.383,
        0.186,
        0.234,
        -Math.atan2(0.784 * Math.cos(a), 0.619 * Math.sin(a)),
      )
    }
    for (const s of sides) box(cream, x + s * 0.64, 1.223, -3.243, 0.092, 2.452, 0.434)
    box(iron, x, 2.446, -3.255, 1.24, 0.1, 0.402)
    if (Math.abs(j) === 2) {
      box(wood, x, 1.166, -3.277, 1.127, 2.346, 0.09)
      box(glass, x, 1.329, -3.266, 0.965, 1.775, 0.118)
      box(cream, x, 1.474, -3.268, 0.968, 0.058, 0.145)
      box(0xb89254, x + 0.35, 1.068, -3.159, 0.056, 0.468, 0.052)
    }
  }
  // Leave the central three arches open.
  box(iron, 0, 3.168, -3.41, 6.374, 0.232, 0.134)
  for (const k of sides) box(0x423832, k * 5, 0.35, -3.323, 3.431, 0.736, 0.211)
  box(0xb83425, 9.07, 1.179, 1.062, 1.18, 2.358, 1.137)
  decal(label('ՍՈՒՐՃ', '#b82a26', '#fff2dc', 4), 9.07, 2.038, 1.652, 1.031, 0.396)
  box(iron, 9.07, 1.267, 1.659, 0.841, 0.966, 0.089)
  for (let j = -2; j <= 2; j++) box(0xedc486, 9.07 + j * 0.129, 1.408, 1.712, 0.069, 0.07, 0.036)
  box(0x141116, 9.07, 0.971, 1.706, 0.379, 0.327, 0.046)
  box(0xbcbdb4, 9.07, 0.806, 1.737, 0.425, 0.032, 0.128)
  cyl(cream, 9.07, 0.897, 1.757, 0.084, 0.141)
  cyl(0xaeb3af, 10.162, 0.529, 1.063, 0.256, 1.048)
  cyl(iron, 10.162, 1.044, 1.063, 0.271, 0.07)
  decal(label('ԿԻԼԻԿԻԱ', '#172c43', '#e8d794', 6), -9.67, 3.069, 0.184, 1.865, 0.564)
  for (const [x, z, c] of coaches) coach(x, z, c)
  // Terrazzo, roof trusses, pendant lamps and two banks of benches.
  box(0x9f8b79, 0, -0.049, -15.982, 24.344, 0.164, 32.37)
  for (let j = -7; j <= 7; j++)
    for (let k = 0; k < 20; k++) {
      const c = Math.abs(j) === 1 || k % 7 === 0 ? 0x715746 : (j + k) % 2 ? 0xceb99b : 0xc2a990
      box(c, j * 1.61, 0.036, -0.815 - k * 1.62, 1.591, 0.033, 1.596, null, 0, 0, 0, false)
    }
  for (const z of rows)
    for (const k of sides) {
      box(iron, k * 6.72, 0.426, z, 5.422, 0.102, 0.458)
      for (let m = -3; m <= 3; m++) {
        const x = k * 6.72 + 0.757 * m
        box(wood, x, 0.495, z, 0.719, 0.084, 0.614)
        box(m % 3 ? 0x8a4932 : 0x57362b, x, 0.791, z + 0.283, 0.716, 0.575, 0.097, null, 0.122)
        if (m % 2) cyl(iron, x, 0.263, z, 0.061, 0.449)
      }
    }
  // Suitcases alongside the end seats, within the bench colliders.
  for (const [x, z, colour] of [
    [-4.443, -12, 0xb07e37],
    [8.922, -17, 0x314350],
    [-6.644, -22, 0x8e3b31],
  ]) {
    box(colour, x, 0.837, z - 0.037, 0.41, 0.587, 0.341)
    for (const s of sides) {
      box(iron, x + 0.129 * s, 0.819, z - 0.028, 0.029, 0.557, 0.371)
      cyl(iron, x + 0.116 * s, 1.268, z, 0.016, 0.294)
    }
    box(iron, x, 1.416, z, 0.264, 0.042, 0.044)
    box(cream, x + 0.088, 1.289, z + 0.031, 0.075, 0.148, 0.017)
  }
  for (let i = 0; i < 3; i++) {
    const z = -8.67 - i * 7.9
    cyl(iron, 0, 9.49, z, 0.042, 5.34)
    for (let n = 0; n < 8; n++)
      orb(
        0xffde92,
        0.48 * Math.cos((n * PI) / 4),
        6.813,
        z + 0.48 * Math.sin((n * PI) / 4),
        0.315,
        0.38,
        0.315,
      )
    cyl(iron, 0, 6.963, z, 0.494, 0.089)
  }
  for (let k of sides) {
    const top = (x) => 12.07 - Math.abs(x) * rise
    f.quad(
      [
        [0, 0, -32],
        [k * 12.27, 0, -32],
        [k * 12.27, top(12.27), -32],
        [0, top(0), -32],
      ],
      1,
      0xc6a385,
    )
    f.box(0x634132, k * 9.36, 1.494, -31.876, 1.85, 3.064, 0.211)
    f.box(0x714532, k * 9.36, 1.442, -31.724, 1.637, 2.936, 0.118)
    f.box(glass, k * 9.36, 1.98, -31.633, 1.321, 1.28, 0.085)
    f.box(aluminium, k * 9.36 - 0.511, 1.128, -31.59, 0.274, 0.053, 0.06)
  }
  box(0x634132, 0, 1.905, -28.351, 13.28, 3.781, 0.415)
  box(wood, 0, 0.612, deskZ, 13.4, 1.183, 1.063)
  box(0xc8a46c, 0, 1.221, deskZ, 13.57, 0.143, 1.181)
  for (let i = -2; i <= 2; i++) {
    const x = i * 2.529
    box(glass, x, 2.137, -28.121, 2.331, 1.567, 0.137)
    box(0x3e352e, x, 2.448, -28.025, 2.365, 0.063, 0.082)
    for (const k of sides) box(0x65503c, x + 1.126 * k, 2.086, -28.036, 0.082, 1.625, 0.134)
    box(iron, x, 1.575, -28.014, 0.724, 0.424, 0.132)
    box(aluminium, x, 1.348, -27.982, 0.851, 0.042, 0.255)
    box(cream, x + 0.724, 1.77, -28.021, 0.41, 0.546, 0.027)
    for (let row = 0; row < 6; row++)
      box(
        row ? iron : blue,
        x + 0.724,
        1.961 - row * 0.057,
        -28.002,
        row ? 0.302 : 0.362,
        row ? 0.012 : 0.05,
        0.011,
      )
    decal(label(String(i + 3), '#253a50', '#ffe6a3', 1), x, 3.396, -28.097, 0.638, 0.57)
  }
  for (const k of sides) box(iron, k * 3.874, 8.21, -28.27, 0.057, 2.57, 0.069)
  box(iron, 0, 5.462, -28.27, 8.62, 3.324, 0.27)
  decal(board(), 0, 5.477, -28.103, 8.46, 3.174)
}
export const routes = [
  ['01', 'Noragyugh', 'Նորագյուղ'],
  ['02', 'Parliament', 'Ազգային ժողով'],
  ['03', 'Moscow Cinema', 'Մոսկվա'],
  ['04', 'Saint Gregory', 'Սուրբ Գրիգոր'],
  ['05', 'Northern Avenue', 'Հյուսիսային'],
]

export function alexBuilding(f, outline) {
  outline(9.571, 0xe2a78d, (e, w) => {
    const main = e.z > -0.462
    const n = Math.max(1, Math.round(w / 3.608))
    e.panel(0, -0.54, 0.472, 0.041, w, 0x8e6f60, 22)
    for (let j = 0; j < n; j++) {
      const x = ((j + 0.5) / n - 0.5) * w
      if (w < 2.41) continue
      if (main && j === 1) {
        e.panel(x, 0, 2.59, 0.181, 2.29, 0x45413c, 21)
        e.panel(x, 0.089, 2.476, 0.197, 2.093, 0xd5aa85, 14)
        e.box(iron, x, 1.26, 0.227, 0.095, 2.534, 0.073)
        e.box(0x766762, x, 2.686, 0.61, 3.026, 0.188, 1.296)
        e.box(0xdeb46b, x + 1.42, 1.706, 0.167, 0.399, 0.252, 0.164)
      } else e.window(x, 0.583, 2.526, 1.35, 0.136, j)
      for (let i = 0; i < 2; i++) {
        const y = 3.695 + 3.27 * i
        e.window(x, y, y + 1.887, 1.517, 0.159, j + i)
        e.box(iron, x, y - 0.049, 0.246, 1.849, 0.099, 0.31)
      }
    }
    e.box(0x403b38, 0, 9.56, 0.113, w + 0.072, 0.31, 0.45)
  })
  // Pitched metal sheets and two triangular returns over the street wall.
  for (const k of sides) {
    box(0x504d48, -0.03, 10.425, -6.441 + 3.358 * k, 15.041, 0.207, 6.971, null, k * 0.261)
    const g = f.shift(k * 7.35, -6.44, (-k * PI) / 2)
    g.quad(
      [
        [-6.557, 9.524, 0],
        [6.557, 9.524, 0],
        [0, 11.267, 0],
        [0, 11.267, 0],
      ],
      0,
      0xddaa91,
    )
  }
  for (let j = -1; j <= 1; j++) {
    box(0x4d3c36, j * 4.432, 11.145, -4.77, 0.65, 1.017, 0.69)
    box(iron, j * 4.432, 11.721, -4.77, 0.837, 0.151, 0.81)
  }
  f.sign(label('A L E X    H O T E L', '#4c372c', '#ffe1a0', 9), -1.826, 2.979, 1.278, 3.146, 0.451)
}
