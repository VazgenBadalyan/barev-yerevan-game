// «Youth», the metal relief on the blind end wall of Yeritasardakan (Ruzan Kyurkchyan,
// 1981): upright tubes, curled plates, drums and locks of hair, at once a tree, a town and
// an organ. Built here from bent plates that really stand out from the wall.
//
// The drawing is a list of parts in its own measure: 250 units are a metre, x runs to the
// right from the middle of the relief, y down from its upper edge (so 1000 is the lowest tip).
import * as T from 'three'
import { mix, skin, soft } from './metroPylonKit.js'

const { PI, abs, sin, cos, sqrt, max, min, floor } = Math
const unit = 250, middle = 860, top = 35

export function youth(k, m, { x, y, z, fine = 1 }) {
  const n = (v, low = 2) => max(low, Math.round(v * fine))
  const X = (q) => x + (q - middle) / unit, Y = (q) => y + 4 - (q - top) / unit
  const dark = 0x3a3631, base = 0x4b453d, pale = 0x7d786c
  // A bent plate and its thickness: the edges run back towards the wall.
  function plate(at, nu, nv, { colour = base, back = 0, close = false } = {}) {
    const place = (u, v) => {
      const [a, b, d] = at(u, v)
      return [X(a), Y(b), z + d]
    }
    k.add(m, skin(place, nu, nv, { to: [0, 0, 1] }), 0, 0, 0, { colour })
    const [cx, cy] = place(0.5, 0.5), rim = (edge, count) => {
      const [ex, ey] = edge(0.5)
      k.add(m, skin((t, v) => {
        const p = edge(t)
        return [p[0], p[1], mix(p[2], z + back, v)]
      }, count, 1, { to: [ex - cx, ey - cy, 0.001] }), 0, 0, 0, { colour: dark })
    }
    if (!close) (rim((t) => place(0, t), nv), rim((t) => place(1, t), nv))
    rim((t) => place(t, 0), nu)
    if (!close) rim((t) => place(t, 1), nu)
  }
  // Upright tubes side by side: n half rounds between two lines.
  const tubes = (x0, x1, y0, y1, d, { folds = 1, deep = 0.09, hem = 0, lean = 0, colour } = {}) => {
    const each = n(folds > 3 ? 4 : 6, 3)
    plate((u, v) => {
      const q = u * folds, f = (q - max(0, min(folds - 1, floor(q)))) * 2 - 1, round = sqrt(max(0, 1 - f * f))
      return [mix(x0, x1, u), mix(y0, y1, v) + hem * (round - 0.5) * (v > 0.5 ? 1 : -0.4), d + deep * round + lean * (1 - v)]
    }, each * folds, hem || lean ? 2 : 1, { colour })
  }
  // A plate that swings like a curtain.
  const wave = (x0, x1, y0, y1, d, { swings = 1, deep = 0.08, phase = 0, hem = 14, belly = 0, colour } = {}) => plate((u, v) => {
    const s = sin(2 * PI * (swings * u + phase))
    return [mix(x0, x1, u), mix(y0, y1, v) + hem * s * (v > 0.5 ? 1 : -0.7), d + deep * (0.5 + 0.5 * s) + belly * sin(PI * v)]
  }, n(8 * max(1, swings), 5), n(3), { colour })
  // Locks of hair: ridges that run along together and swing up and down.
  const hair = (x0, x1, y0, y1, d, { rows = 4, swings = 2, high = 9, deep = 0.08, phase = 0, thin = 0, colour = dark } = {}) => plate((u, v) => {
    const narrow = 1 - thin * u, my = (y0 + y1) / 2
    return [mix(x0, x1, u), mix(my, mix(y0, y1, v), narrow) + high * sin(2 * PI * (swings * u + phase)), d + deep * abs(sin(PI * rows * v)) ** 0.7]
  }, n(10 * swings, 6), n(rows * 5, rows * 3), { colour })
  // The same along any line: J shapes, snakes, hooks.
  const lock = (points, wide, d, { rows = 3, deep = 0.08, colour = dark, taper = 0 } = {}) => {
    const line = new T.CatmullRomCurve3(points.map(([a, b]) => new T.Vector3(a, b, 0)), false, 'centripetal'), p = new T.Vector3(), q = new T.Vector3()
    plate((u, v) => {
      const t = max(0, min(1, u))
      line.getPoint(t, p)
      line.getTangent(t, q)
      const w = wide * (1 - taper * t) * (v - 0.5)
      return [p.x - q.y * w + q.x * (u - t), p.y + q.x * w + q.y * (u - t), d + deep * abs(sin(PI * rows * v)) ** 0.7]
    }, n(points.length * 4, 6), n(rows * 5, rows * 3), { colour })
  }
  // A curl: rings that wind into each other.
  const curl = (a, b, r, d, { rows = 3, deep = 0.09, dome = 0.05, wind = 1, colour = dark } = {}) => {
    const place = (u, v) => [X(a + r * v * cos(2 * PI * u)), Y(b + r * v * sin(2 * PI * u)), z + d + dome * (1 - v * v) + deep * abs(sin(PI * (rows * v + wind * u))) ** 0.8 * min(1, v * 5)]
    k.add(m, skin(place, n(18, 10), n(rows * 5, rows * 3), { to: [0, 0, 1], vs: Array.from({ length: n(rows * 5, rows * 3) + 1 }, (_, i, l = n(rows * 5, rows * 3)) => 0.02 + (0.98 * i) / l) }), 0, 0, 0, { colour })
    k.add(m, skin((u, v) => {
      const p = place(u, 1)
      return [p[0], p[1], mix(p[2], z, v)]
    }, n(18, 10), 1, { to: [cos(2 * PI * 0.5) , 0, 0.001] }), 0, 0, 0, { colour: dark })
  }
  const ball = (a, b, r, d, colour = pale) => k.add(m, new T.SphereGeometry(r / unit, n(14, 8), n(9, 5)), X(a), Y(b), z + d, { colour })
  // A narrow upright bar with a bright front.
  const bar = (x0, x1, y0, y1, d, colour = pale) => k.box(m, X((x0 + x1) / 2), Y((y0 + y1) / 2), z + d / 2, (x1 - x0) / unit, (y1 - y0) / unit, d, { colour })
  const ladder = (x0, x1, y0, y1, d, steps) => {
    bar(x0, x1, y0, y1, d - 0.04, dark)
    for (let i = 0; i < steps; i++) bar(x0, x1, y0 + ((y1 - y0) * (i + 0.15)) / steps, y0 + ((y1 - y0) * (i + 0.7)) / steps, d)
  }

  // ---------------------------------------------------------------- what everything is fixed to
  for (const [a, b, c, d] of [[70, 1650, 430, 600], [150, 1610, 330, 640], [300, 1560, 250, 700], [440, 1480, 240, 735], [690, 1000, 100, 790], [745, 950, 760, 990]]) bar(a, b, c, d, 0.05, 0x2e2a25)

  // ---------------------------------------------------------------- the crown in the middle
  tubes(772, 822, 38, 285, 0.24, { deep: 0.13 })
  tubes(822, 850, 40, 200, 0.18, { deep: 0.08 })
  tubes(850, 878, 38, 206, 0.17, { deep: 0.08, folds: 2 })
  tubes(878, 926, 36, 290, 0.25, { deep: 0.13 })
  ball(797, 167, 17, 0.38)
  ball(893, 170, 18, 0.4)
  for (let i = 0; i < 4; i++) {
    tubes(680, 724, 88 + i * 37, 121 + i * 37, 0.17 + 0.02 * (i % 2), { deep: 0.06, hem: 5 })
    tubes(727, 771, 95 + i * 37, 129 + i * 37, 0.2 - 0.02 * (i % 2), { deep: 0.05, hem: 5 })
  }
  tubes(927, 986, 95, 206, 0.16, { folds: 3, deep: 0.05 })
  for (let i = 0; i < 2; i++) tubes(924, 1026, 206 + i * 40, 242 + i * 40, 0.13 + 0.03 * i, { folds: 4, deep: 0.05, hem: 6 })
  tubes(1012, 1056, 136, 284, 0.16, { deep: 0.1 })
  tubes(1056, 1085, 134, 206, 0.17, { deep: 0.08, hem: 8 })
  tubes(1062, 1092, 212, 300, 0.12, { deep: 0.06 })
  tubes(1092, 1121, 220, 302, 0.15, { deep: 0.05 })

  // ---------------------------------------------------------------- upper left
  tubes(305, 340, 186, 292, 0.1, { deep: 0.06 })
  tubes(340, 376, 112, 304, 0.17, { deep: 0.1 })
  tubes(376, 408, 116, 268, 0.15, { deep: 0.08 })
  tubes(452, 532, 136, 238, 0.12, { folds: 5, deep: 0.05 })
  for (const q of [464, 482, 502, 520]) ball(q, 141, 14, 0.15)
  wave(116, 214, 232, 396, 0.11, { swings: 0.5, phase: 0.45, deep: 0.1, hem: 20, belly: 0.05 })
  wave(214, 268, 206, 276, 0.17, { swings: 0.6, deep: 0.08, hem: 9, colour: pale })
  wave(220, 270, 302, 360, 0.18, { swings: 0.5, deep: 0.07, hem: 6, colour: pale })
  tubes(268, 326, 230, 442, 0.13, { deep: 0.11, hem: 14 })
  tubes(316, 386, 305, 520, 0.2, { deep: 0.14 })
  bar(394, 407, 210, 272, 0.27)
  wave(460, 562, 244, 294, 0.13, { swings: 0.7, deep: 0.08, hem: 8 })
  lock([[426, 278], [445, 306], [478, 306], [502, 288]], 34, 0.2, { rows: 1, deep: 0.1, colour: base })
  ball(507, 294, 24, 0.24)
  wave(448, 546, 322, 418, 0.17, { swings: 0.5, phase: 0.4, deep: 0.1, hem: 18, belly: 0.07 })
  bar(568, 584, 208, 346, 0.3)
  wave(586, 656, 218, 300, 0.14, { swings: 0.5, deep: 0.08, hem: 6 })
  ball(628, 238, 22, 0.22)
  tubes(656, 712, 250, 302, 0.13, { deep: 0.07 })
  tubes(553, 590, 350, 416, 0.2, { deep: 0.08 })
  tubes(590, 632, 310, 412, 0.13, { deep: 0.09 })
  tubes(632, 663, 324, 414, 0.19, { deep: 0.08 })

  // ---------------------------------------------------------------- the row below it
  tubes(378, 426, 410, 546, 0.2, { deep: 0.1 })
  hair(428, 482, 428, 542, 0.15, { rows: 5, swings: 1, high: 3 })
  bar(483, 497, 434, 542, 0.32)
  wave(498, 596, 434, 546, 0.12, { swings: 0.5, phase: 0.5, deep: 0.12, hem: 5 })
  tubes(597, 664, 415, 546, 0.22, { deep: 0.15 })
  tubes(666, 706, 482, 602, 0.12, { deep: 0.09 })

  // ---------------------------------------------------------------- the left wing
  hair(26, 252, 424, 520, 0.12, { rows: 5, swings: 2.5, high: 8 })
  curl(66, 400, 44, 0.13, { rows: 3 })
  curl(143, 416, 40, 0.15, { rows: 3, wind: -1 })
  wave(24, 62, 500, 554, 0.09, { swings: 0.5, deep: 0.05, hem: 5 })
  curl(225, 548, 44, 0.17, { rows: 3 })
  lock([[222, 560], [262, 616], [318, 628], [382, 606]], 92, 0.16, { rows: 5, taper: 0.35 })
  curl(300, 572, 34, 0.24, { rows: 2 })
  ball(262, 566, 9, 0.32)
  wave(76, 160, 545, 668, 0.09, { swings: 0.6, phase: 0.4, deep: 0.1, hem: 13, belly: 0.05 })
  bar(170, 184, 574, 636, 0.22)
  wave(176, 282, 606, 700, 0.09, { swings: 0.7, phase: 0.35, deep: 0.1, hem: 15 })
  for (const [a, b, c] of [[276, 296, 0.13], [299, 318, 0.18], [346, 364, 0.17]]) tubes(a, b, 662, 770, c, { deep: 0.05 })
  lock([[300, 640], [340, 668], [352, 720], [354, 770]], 34, 0.18, { rows: 2 })
  bar(322, 336, 654, 772, 0.29)
  bar(370, 383, 626, 772, 0.3)
  bar(393, 407, 622, 764, 0.28)
  bar(294, 406, 768, 790, 0.24, dark)
  tubes(342, 412, 540, 632, 0.17, { deep: 0.11 })
  lock([[506, 552], [498, 606], [474, 636], [432, 648]], 74, 0.16, { rows: 4 })
  ball(436, 570, 15, 0.25)
  bar(508, 520, 558, 622, 0.29)
  tubes(526, 580, 546, 626, 0.19, { deep: 0.1 })
  tubes(580, 622, 540, 622, 0.14, { deep: 0.08 })
  bar(622, 638, 528, 616, 0.32)
  wave(430, 528, 642, 752, 0.12, { swings: 0.9, phase: 0.1, deep: 0.13, hem: 14, belly: 0.05 })
  tubes(528, 576, 632, 742, 0.2, { deep: 0.11 })
  tubes(576, 610, 640, 746, 0.12, { deep: 0.07 })
  tubes(526, 575, 740, 822, 0.12, { folds: 3, deep: 0.05 })
  bar(524, 577, 812, 826, 0.22, dark)
  ladder(612, 634, 650, 746, 0.27, 4)
  wave(612, 722, 600, 786, 0.08, { swings: 0.5, phase: 0.42, deep: 0.13, hem: 26, belly: 0.05 })

  // ---------------------------------------------------------------- the heart of it
  lock([[702, 250], [700, 400], [728, 462], [822, 474]], 84, 0.19, { rows: 5, deep: 0.09 })
  lock([[748, 246], [756, 302], [790, 326], [828, 332]], 46, 0.24, { rows: 3 })
  hair(740, 824, 440, 500, 0.22, { rows: 3, swings: 1.2, high: 8 })
  ball(734, 420, 13, 0.32)
  bar(826, 837, 288, 562, 0.42, 0x8a8475)
  curl(830, 410, 40, 0.32, { rows: 1, wind: 0, deep: 0.05 })
  ball(830, 410, 26, 0.4, 0x928c7e)
  wave(708, 826, 502, 552, 0.19, { swings: 0.8, deep: 0.08, hem: 4 })
  lock([[884, 430], [890, 482], [936, 522], [1026, 526]], 86, 0.2, { rows: 5, deep: 0.09 })
  ball(962, 455, 21, 0.33)
  hair(846, 1122, 300, 402, 0.17, { rows: 5, swings: 3, high: 11 })
  wave(1006, 1086, 286, 326, 0.2, { swings: 1, deep: 0.07, hem: 9 })
  hair(990, 1122, 408, 500, 0.15, { rows: 5, swings: 1.5, high: 9 })
  for (const q of [868, 886, 904]) ball(q, 408, 11, 0.27)
  tubes(745, 826, 558, 638, 0.27, { folds: 2, deep: 0.1 })
  wave(826, 914, 558, 636, 0.26, { swings: 0.6, deep: 0.1, hem: 4 })
  wave(916, 1036, 562, 636, 0.17, { swings: 0.7, deep: 0.09, hem: 5 })
  curl(996, 594, 30, 0.26, { rows: 2 })
  ball(996, 594, 9, 0.36)

  // ---------------------------------------------------------------- the stem
  wave(738, 822, 642, 902, 0.15, { swings: 0.5, phase: 0.1, deep: 0.07, hem: 6 })
  tubes(822, 860, 642, 800, 0.2, { deep: 0.08 })
  tubes(860, 908, 642, 904, 0.17, { deep: 0.11 })
  lock([[732, 706], [786, 710], [784, 762], [736, 790], [734, 846], [790, 872], [820, 862]], 44, 0.22, { rows: 3, deep: 0.07 })
  ball(728, 804, 21, 0.24)
  curl(945, 872, 37, 0.15, { rows: 2 })
  ball(942, 816, 14, 0.24)
  hair(914, 976, 652, 806, 0.14, { rows: 5, swings: 1, high: 6 })
  hair(976, 1032, 650, 804, 0.12, { rows: 7, swings: 0.6, high: 8 })
  wave(1032, 1088, 672, 790, 0.09, { swings: 0.6, deep: 0.09, hem: 12 })
  bar(835, 847, 792, 1002, 0.32)
  bar(853, 864, 804, 884, 0.3)
  ladder(857, 871, 886, 1002, 0.27, 5)
  wave(760, 834, 906, 1010, 0.13, { swings: 0.6, phase: 0.05, deep: 0.08, hem: 4 })
  tubes(872, 906, 906, 1012, 0.13, { deep: 0.07 })
  for (let i = 0; i < 4; i++) ball(907, 924 + i * 25, 14, 0.12, base)
  bar(752, 917, 1006, 1033, 0.2, dark)

  // ---------------------------------------------------------------- the right wing
  wave(1120, 1222, 250, 302, 0.13, { swings: 0.7, deep: 0.08, hem: 5 })
  bar(1206, 1221, 190, 294, 0.2, base)
  tubes(1222, 1272, 132, 294, 0.17, { folds: 2, deep: 0.08 })
  tubes(1272, 1316, 158, 288, 0.12, { folds: 2, deep: 0.06 })
  ball(1284, 262, 22, 0.24)
  wave(1168, 1316, 294, 396, 0.18, { swings: 1.2, phase: 0.05, deep: 0.13, hem: 13, colour: 0x5a5348 })
  bar(1158, 1168, 294, 546, 0.36)
  wave(1316, 1382, 306, 402, 0.14, { swings: 0.9, deep: 0.1, hem: 10 })
  wave(1364, 1406, 172, 234, 0.14, { swings: 0.5, deep: 0.08, hem: 10 })
  ball(1386, 252, 17, 0.2)
  tubes(1384, 1406, 264, 482, 0.2, { deep: 0.06 })
  tubes(1406, 1446, 268, 452, 0.17, { deep: 0.1 })
  tubes(1447, 1484, 250, 442, 0.19, { deep: 0.09, hem: 8 })
  wave(1484, 1534, 304, 456, 0.12, { swings: 0.6, deep: 0.09, hem: 8 })
  tubes(1535, 1606, 268, 470, 0.17, { folds: 2, deep: 0.09, hem: 14 })
  bar(1546, 1561, 218, 266, 0.2, base)
  wave(1572, 1646, 218, 288, 0.12, { swings: 0.6, phase: 0.2, deep: 0.09, hem: 10 })
  wave(1604, 1646, 300, 388, 0.11, { swings: 0.5, deep: 0.1, hem: 14 })
  hair(1120, 1160, 434, 548, 0.15, { rows: 5, swings: 1, high: 3 })
  wave(1168, 1212, 438, 548, 0.12, { swings: 0.5, deep: 0.08, hem: 4 })
  bar(1210, 1222, 440, 548, 0.3)
  tubes(1250, 1306, 410, 556, 0.2, { deep: 0.12 })
  tubes(1306, 1364, 410, 552, 0.16, { deep: 0.12 })
  tubes(1365, 1392, 390, 546, 0.22, { deep: 0.07 })
  bar(1090, 1106, 495, 592, 0.32)
  wave(1066, 1170, 576, 640, 0.19, { swings: 0.7, deep: 0.1, hem: 5, colour: 0x6b5f4e })
  tubes(1170, 1206, 566, 636, 0.22, { deep: 0.07 })
  lock([[1414, 470], [1408, 520], [1440, 554], [1486, 540], [1496, 494]], 36, 0.18, { rows: 3 })
  ball(1449, 514, 21, 0.27, 0x928c7e)
  hair(1406, 1612, 540, 648, 0.15, { rows: 6, swings: 3, high: 10 })
  hair(1590, 1708, 488, 632, 0.12, { rows: 6, swings: 1.5, high: 11, thin: 0.25 })
  curl(1662, 488, 31, 0.17, { rows: 2 })
  curl(1690, 546, 25, 0.16, { rows: 2, wind: -1 })
  curl(1692, 612, 24, 0.15, { rows: 2 })
  lock([[1420, 720], [1450, 676], [1510, 678], [1560, 700], [1616, 668]], 84, 0.13, { rows: 4, deep: 0.1 })
  curl(1246, 602, 46, 0.18, { rows: 4 })
  ball(1330, 572, 19, 0.24)
  for (const [a, b, r] of [[1282, 626, 13], [1304, 612, 16], [1326, 634, 15], [1302, 644, 14], [1284, 606, 11]]) ball(a, b, r, 0.24, base)
  hair(1270, 1406, 566, 652, 0.12, { rows: 4, swings: 1.5, high: 7 })
  wave(1250, 1420, 654, 742, 0.12, { swings: 0.8, phase: 0.05, deep: 0.13, hem: 14, belly: 0.05 })
  ladder(1105, 1118, 648, 742, 0.27, 4)
  curl(1138, 694, 25, 0.14, { rows: 2 })
  wave(1144, 1202, 650, 752, 0.1, { swings: 0.6, deep: 0.1, hem: 12 })
  tubes(1190, 1238, 680, 738, 0.2, { deep: 0.1 })
  tubes(1186, 1250, 738, 834, 0.12, { folds: 3, deep: 0.06 })
  bar(1183, 1252, 828, 848, 0.24, dark)
  for (const [a, b, c, d] of [[1110, 1125, 750, 784], [1392, 1407, 752, 803], [1445, 1456, 742, 773], [1490, 1503, 740, 771]]) bar(a, b, c, d, 0.13, base)
}

// The light on it: from the two rows of lamps in front, left and right; deep places stay
// dark, what stands out furthest is worn bright.
export const youthLight = (z) => (px, py, pz, nx, ny, nz, out) => {
  const face = (s) => max(0, (s * nx * 0.62 + ny * 0.24 + nz * 0.6) / 0.9), out1 = 0.15 + 0.85 * soft(0.03, 0.34, pz - z)
  const e = (0.16 + 0.72 * face(1) + 0.62 * face(-1) + 0.18 * max(0, ny)) * out1 * 1.2
  out[0] = e
  out[1] = e * 0.985
  out[2] = e * 0.95
}
