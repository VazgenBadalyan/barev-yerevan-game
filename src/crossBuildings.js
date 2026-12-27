import { PI, paint, std, label, orb, cyl, cone, mat, solid } from './engine.js'
import { campusWindows, endWidth } from './brusovWing.js'
import { radioStone, radioWing } from './radioCourt.js'
import { crossSteps } from './crossroadsPlan.js'

const sides = [-1, 1],
  cream = 0xf3dcba,
  honey = 0xcd976d,
  rose = 0xbb816d,
  coal = 0x313134,
  iron = 0x423834,
  oak = 0x895638,
  bronze = 0x574c40
const middle = (i, n, w) => ((i + 0.5 - n / 2) * w) / n
const front = (e) => Math.cos(e.dir) > 0.998 && Math.abs(e.z) < 0.13
const withGlass = (e, x, y, h, w, d = 0.114, kind = 9, cols = 3, frame = iron) => {
  e.panel(x, y, y + h, d, w, kind >= 12 ? 0xffe1b9 : 0xbdc5ce, kind, 0.78)
  for (let j = 0; j <= cols; j++)
    e.box(frame, x + w * (j / cols - 0.5), y + h / 2, d + 0.064, 0.073, h, 0.081)
  for (const k of [0.02, 0.778, 0.983]) e.box(frame, x, y + k * h, d + 0.061, w, 0.082, 0.083)
}
function plate(e, x, y, z, w, h, text, bg = '#382d2a', ink = '#ffecbd') {
  e.box(iron, x, y, z - 0.046, w + 0.087, h + 0.08, 0.119)
  e.sign(label(text, bg, ink, w / h), x, y, z + 0.024, w, h)
}
function address(e, x, str) {
  plate(e, x, 2.852, 0.495, 1.094, 0.427, str, '#23445e', '#fff2cc')
}
function light(e, x, y, z) {
  const [a, b] = e.point(x, z)
  cyl(iron, a, y + 0.29, b, 0.026, 0.526)
  cone(iron, a, y + 0.093, b, 0.204, 0.21)
  orb(mat.bulb, a, y - 0.084, b, 0.228, 0.295, 0.228)
}
function returnWall(e, w, h, floors, wide = false) {
  if (w < 2.42) return
  const n = Math.max(1, Math.round(w / (wide ? 5.24 : 3.82))),
    bay = w / n
  const step = (h - 0.798) / floors
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < floors; i++) {
      const x = middle(j, n, w)
      if (wide) withGlass(e, x, 0.803 + i * step, step - 0.86, bay * 0.81, 0.083, 6 + ((i + j) % 6), 3)
      else e.window(x, step * i + 0.862, step * (i + 1) - 0.319, Math.min(1.92, bay * 0.552), 0.072, i + j)
    }
  }
  e.box(honey, 0, h - 0.368, 0.145, w, 0.26, 0.463)
}
// Moulded stone letters and window arches belong to the front plane;
// the tall orange loggia is recessed between the two wings of No. 42.
function brusov(f, outline, q, t) {
  outline(q.height, 0xb78675, (e, w, h) => {
    if (front(e)) return
    if (Math.cos(e.dir) < 0.97 || w < 6) return returnWall(e, w, h, 5)
    // Stop at the adjoining ten-metre footprint. A continuous second
    // façade here used to come through the windows at Tumanyan 42.
    if (e.x > 30 && w > 50) {
      campusWindows(e.shift(-endWidth / 2, 0), w - endWidth, h, 4)
      return
    }
    const n = Math.round(w / 3.75)
    e.cornice(w, h - 0.36, 0.725, 0x996555)
    for (let i = 0; i < n; i++) {
      const x = middle(i, n, w)
      for (let j = 0; j < 2; j++) e.window(x, j * 3.172 + 0.88, 3.13 + j * 3.172, 1.807, 0.075, i + j)
      for (let j = 0; j < 2; j++) e.window(x, 7.712 + 3.423 * j, 10.188 + 3.423 * j, 1.912, 0.107, i + 2 * j)
      t.arch(e, x, 14.032, 15.064, 0.856, 0.126, 0xc48c77)
      if (i) e.box(0x9f6e5c, x - w / n / 2, 11.466, 0.081, 0.264, 10.113, 0.437)
    }
    e.box(0x845f51, 0, 6.78, 0.147, w, 0.353, 0.556)
  })
  const w = 18.75
  f.panel(0, 5.112, 17.398, 0.061, w, 0xea9255, 1)
  f.panel(0, -0.297, 1.693, 0.074, w, 0x645d56, 1)
  f.cornice(w, 17.924, 0.823, rose)
  for (const s of sides)
    for (let i = 0; i < 2; i++) {
      const x = s * (4.03 + i * 3.835)
      f.window(x, 2.161, 4.22, 1.612, 0.102, i)
      f.window(x, 6.109, 8.516, 1.631, 0.189, i + 4)
      f.window(x, 10.397, 12.843, 1.578, 0.18, i + 3)
    }
  withGlass(f, 0, 5.32, 3.173, 1.841)
  withGlass(f, 0, 10, 2.86, 1.954)
  for (let i = 0; i < 4; i++) {
    const a = middle(i, 4, 17.92)
    for (let j = 0; j < 18; j++) {
      const u = (PI * (j + 0.5)) / 18
      f.box(
        0xab725c,
        a + 2.256 * Math.cos(u),
        14.324 + 2.256 * Math.sin(u),
        0.964,
        0.402,
        0.619,
        0.988,
        u - PI / 2,
      )
      f.box(
        0xdb9d80,
        a + 2.57 * Math.cos(u),
        14.324 + 2.57 * Math.sin(u),
        1.456,
        0.455,
        0.091,
        0.114,
        u - PI / 2,
      )
    }
  }
  for (let i = 0; i <= 4; i++) f.pillar((i - 2) * 4.48, 0.964, 5.142, 14.382, 0.323, 0xca8f73)
  f.box(rose, 0, 5.114, 0.522, w, 0.391, 1.967)
  t.rail(f, 0, 5.248, 1.265, 18.21, 0x613d36)
  f.box(0x4b4b44, 0, 2.807, 0.149, 3.421, 4.606, 0.296)
  withGlass(f, 0, 0.78, 3.838, 2.77, 0.333, 8, 2, oak)
  for (const s of sides) {
    f.box(0xbb894a, s * 2.412, 3.066, 0.267, 0.64, 0.946, 0.132)
    f.box(0x62594e, s * 1.645, 2.692, 0.312, 0.29, 4.374, 0.312)
  }
  plate(f, 0, 4.969, 0.566, 3.94, 0.53, 'ԲՐՅՈՒՍՈՎ', '#614535', '#ffe19e')
  address(f, 5.73, 'ԹՈՒՄԱՆՅԱՆ 42')
  f.box(0x61594f, 3.062, 1.144, 1.941, 0.893, 2.296, 0.766)
  bust(f, 3.062, 2.284, 1.945, 0.793, 0x544a3f)
}
// Stone and patinated bronze studies for the park and doorway pedestals.
function bust(f, x, y, z, k, metal, wreath = false) {
  const blob = (dx, dy, dz, w, h, d, c = metal, rx = 0, rz = 0) => {
    const [a, b] = f.point(x + k * dx, z + k * dz)
    orb(c, a, y + k * dy, b, w * k, h * k, d * k, undefined, rx, f.yaw, rz)
  }
  blob(0, 0.34, 0, 1.113, 0.823, 0.577)
  blob(0, 0.717, 0.031, 0.344, 0.447, 0.328)
  blob(0, 1.092, 0.006, 0.631, 0.779, 0.607)
  blob(0, 0.999, 0.187, 0.488, 0.524, 0.328)
  blob(0, 1.351, -0.043, 0.638, 0.305, 0.572)
  blob(0, 1.057, 0.346, 0.121, 0.204, 0.122)
  for (const s of sides) {
    blob(s * 0.3, 1.063, 0.009, 0.11, 0.19, 0.13)
    blob(s * 0.137, 1.136, 0.279, 0.164, 0.052, 0.082, 0x453d36)
    blob(s * 0.134, 1.201, 0.283, 0.203, 0.041, 0.066, metal, 0, s * 0.164)
    blob(s * 0.168, 0.36, 0.261, 0.154, 0.661, 0.118, metal, 0, -s * 0.36)
  }
  blob(0, 0.916, 0.341, 0.175, 0.028, 0.04, 0x403933)
  if (wreath) {
    for (let i = 0; i < 30; i++) {
      const a = -1.89 + (4.096 * i) / 29
      blob(
        0.965 * Math.cos(a),
        0.222 + 0.957 * Math.sin(a),
        0.016,
        0.47,
        0.253,
        0.686,
        i % 2 ? metal : 0x534c42,
        0,
        a - 0.844,
      )
    }
    blob(-0.658, -0.116, 0.307, 0.413, 1.692, 0.227)
  }
}
function music(f, outline, q, t) {
  outline(q.height, 0xd6b99b, (e, w, h) => {
    if (front(e)) return
    if (Math.cos(e.dir) < 0.95) return returnWall(e, w, h, 5)
    const n = Math.round(w / 3.77)
    for (let i = 0; i < n; i++) {
      const x = middle(i, n, w)
      e.window(x, 0.931, 3.182, 1.446, 0.106, i)
      e.window(x, 4.164, 7.047, 1.921, 0.142, i + 7)
      t.arch(e, x, 7.896, 11.498, 0.899, 0.188, 0xbf9875, 'pane')
      e.window(x, 13.585, 16.021, 1.78, 0.141, i + 5)
      e.box(0x977962, x, 3.656, 0.126, w / n, 0.243, 0.371)
    }
    e.cornice(w, h - 0.398, 0.473, 0xc89e80)
  })
  withGlass(f, 0, 0.793, 4.26, 36.9, 0.173, 7, 22)
  for (let j = -5; j <= 5; j++) f.pillar(j * 3.482, 1.503, 0.364, 5.329, 0.217, 0xe9dabe)
  f.box(0xc3a184, 0, 5.248, 0.897, 38.64, 0.46, 2.644)
  for (let j = -8; j <= 8; j++) {
    const x = j * 2.173
    f.panel(x, 5.53, 17.321, 0.169, 2.164, 0x776d64, 10)
    for (let k = 0; k < 5; k++) {
      const y = 6.77 + 2.278 * k
      for (const s of sides) f.box(0xc8af84, x, y, 0.287, 3.062, 0.069, 0.087, s * 0.811)
    }
    f.box(cream, x + 1.061, 11.45, 0.247, 0.14, 11.893, 0.323)
  }
  f.box(cream, 0, 17.466, 0.304, 38.631, 0.366, 0.604)
  plate(f, 0, 4.967, 2.255, 19.34, 0.739, 'ԵՐԵՎԱՆԻ ԿՈՄԻՏԱՍԻ ԱՆՎԱՆ ԿՈՆՍԵՐՎԱՏՈՐԻԱ', '#483325')
  f.sign(
    std(0xffffff, {
      map: paint(312, 718, (c, w, h) => {
        c.fillStyle = '#92381c'
        c.fillRect(0, 0, w, h)
        c.fillStyle = '#efc068'
        c.beginPath()
        c.arc(161, 207, 111, 0, 2 * PI)
        c.fill()
        c.fillStyle = '#381813'
        c.beginPath()
        c.moveTo(22, 450)
        c.lineTo(146, 103)
        c.lineTo(285, 450)
        c.fill()
        c.fillStyle = '#f7d99c'
        c.textAlign = 'center'
        c.font = 'bold 48px Georgia'
        c.fillText('ԿՈՄԻՏԱՍ', 156, 559, 277)
        c.fillText('1869', 156, 623)
      }),
    }),
    0,
    11.617,
    0.692,
    4.346,
    9.977,
  )
  // Seated stone memorial in Komitas Park.
  const g = f.shift(-2.31, 55.96, -0.14)
  g.box(0x72695d, 0, 0.39, 0, 3.081, 0.779, 2.74)
  g.box(0x7d766d, 0, 1.496, -0.26, 2.16, 1.571, 1.884)
  const metal = 0x53625c
  bust(g, 0, 1.982, -0.146, 1.768, metal)
  const [X, Z] = g.point(0, 0.798)
  orb(metal, X, 3.199, Z, 0.586, 1.019, 0.531)
  cone(metal, X, 1.908, Z, 1.269, 2.486)
  for (const s of sides) g.box(metal, s * 0.989, 2.589, 0.38, 0.338, 1.48, 0.501, s * 0.367)
  plate(g, 0, 0.526, 1.416, 1.872, 0.386, 'ԿՈՄԻՏԱՍ')
}
function chess(f, outline, q, t) {
  outline(q.height, 0xc99b71, (e, w, h) => {
    if (w < 3.14) return
    withGlass(e, 0, 0.275, 2.763, w - 0.172, 0.083, 8, Math.round(w / 1.29))
    withGlass(e, 0, 4.477, 0.917, w - 0.113, 0.136, 10, Math.round(w / 1.034))
    e.box(0xca996b, 0, 3.681, 0.449, w + 0.553, 1.617, 1.607)
    // Slight concavity of each overhanging slab.
    for (let i = 0; i < 19; i++) {
      const u = middle(i, 19, w),
        depth = 1.026 + 0.588 * ((u * 2) / w) ** 2
      e.box(0xc0966b, u, 8.459, depth / 2, w / 19 + 0.016, 6.087, depth)
      e.panel(u, 5.419, 11.502, depth + 0.006, w / 19 + 0.029, 0xdeb98d, 1, 0.809)
      e.box(0xaa7c56, u, 11.509, depth / 2, w / 19 + 0.024, 0.116, depth + 0.065)
    }
    if (!front(e)) return
    withGlass(e, 0, 0.398, 2.512, 4.38, 0.239, 9, 4, cream)
    plate(e, 0, 3.483, 1.297, 6.21, 0.561, 'Շ Ա Խ Մ Ա Տ Ի   Տ Ո Ւ Ն', '#896139')
    for (let i = 0; i < 7; i++) {
      const x = -1.114 + 1.504 * i,
        y = 6.952 + i * 0.219 + (i === 5 ? 1.161 : 0)
      const g = e.shift(x, 1.287 + 0.505 * ((x * 2) / w) ** 2)
      const c = 0x423732
      g.box(c, 0, y, 0, 1.215, 0.175, 0.235)
      if (i === 0 || i === 6) {
        g.box(c, 0, y + 0.397, 0, 1.033, 0.584, 0.203)
        for (const j of [-1, 0, 1]) g.box(c, j * 0.399, y + 0.805, 0, 0.193, 0.357, 0.244)
      } else {
        for (const k of sides) g.box(c, k * 0.221, y + 0.551, 0, 0.181, 1.105, 0.293, k * 0.321)
        g.box(c, 0, y + 1.026, 0, 0.511, 0.149, 0.262)
        const [X, Z] = g.point(0, 0.016)
        orb(c, X, y + 1.34, Z, 0.427, 0.532, 0.268)
        if (i === 5 || i === 3) g.box(c, 0, y + 1.638, 0, 0.13, 0.407, 0.273)
      }
    }
    address(e, -3.649, 'ԽԱՆՋՅԱՆ 50Ա')
  })
  for (const v of [-1, 1]) {
    const g = f.shift(v * 11.567, 0, -v * 1.04)
    g.box(0xd2af83, 0, 7.598, 0, 3.43, 7.871, 0.466)
    withGlass(g, 0, 4.146, 6.928, 2.817, 0.295, 9, 2, cream)
    for (let j = 1; j < 4; j++) g.box(cream, 0, 4.146 + j * 1.73, 0.408, 2.829, 0.091, 0.183)
  }
  const g = f.shift(-24.29, 0.95, 0.34)
  g.box(0x62594c, 0, 1.271, 0, 1.527, 2.553, 1.214)
  plate(g, 0, 1.395, 0.625, 1.373, 0.34, 'ՏԻԳՐԱՆ ՊԵՏՐՈՍՅԱՆ', '#665e51')
  bust(g, 0, 2.612, 0, 1.22, bronze, true)
}
// An original painted panorama for the long playhouse frieze.
function mural() {
  return std(0xffffff, {
    map: paint(2048, 246, (c, w, h) => {
      c.fillStyle = '#28589e'
      c.fillRect(0, 0, w, h)
      function ellipse(x, y, a, b, color) {
        c.fillStyle = color
        c.beginPath()
        c.ellipse(x, y, a, b, 0, 0, Math.PI * 2)
        c.fill()
      }
      function roof(x, y, a, b, color) {
        c.beginPath()
        c.moveTo(x - a, y)
        c.lineTo(x, y - b)
        c.lineTo(x + a, y)
        c.fillStyle = color
        c.fill()
      }
      ellipse(386, 61, 41, 41, '#ffdc69')
      for (let j = 0; j < 13; j++) {
        roof(176 * j, 211, 203, 111 + 55 * Math.cos(j), '#729b9e')
        roof(160 * j, 196, 129, 99 + 40 * Math.sin(j), '#405e6c')
        ellipse(j * 170, 245, 181, 109 + 21 * Math.cos(j * 2), '#61903a')
      }
      for (let j = 0; j < 37; j++) {
        const x = j * 57,
          y = 169 + 29 * Math.sin(j * 3.72)
        if (j % 7 === 1 || j % 7 === 2) {
          c.fillStyle = '#f4ba77'
          c.fillRect(x, y - 69, 47, 83)
          roof(x + 23, y - 68, 35, 35, '#c13e34')
          c.fillStyle = '#723e2b'
          c.fillRect(x + 7, y - 40, 8, 20)
          c.fillRect(x + 28, y - 40, 8, 20)
        } else if (j % 3 === 0) {
          c.fillStyle = '#52291d'
          c.fillRect(x - 7, y - 13, 13, 57)
          ellipse(x, y - 44, 29, 58, j % 2 ? '#d66534' : '#c99f2a')
          ellipse(x - 11, y - 33, 15, 24, '#f9b839')
        } else {
          const shade = ['#df5342', '#ffbe42', '#e8ac98', '#4eb1be'][j % 4]
          roof(x, y + 40, 35, 80, shade)
          ellipse(x, y - 45, 22, 24, '#ffe5b7')
          ellipse(x - 8, y - 46, 3, 5, ironCSS)
          ellipse(x + 8, y - 46, 3, 5, ironCSS)
          roof(x, y - 61, 29, 43, shade)
          ellipse(x, y - 105, 7, 7, '#ffc848')
        }
      }
      for (let j = 0; j < 165; j++)
        ellipse(3 + j * 12.5, 235 - 6 * Math.sin(j), 4, 5, j % 2 ? '#fff197' : '#ffa08d')
    }),
  })
}
const ironCSS = '#382e37'
function puppet(f, outline, q) {
  outline(q.height, 0xc7977a, (e, w, h) => {
    if (!front(e)) return returnWall(e, w, h, 2)
    withGlass(e, 0, 0.271, 3.692, w - 0.18, 0.159, 15, 37)
    for (let j = -7; j <= 7; j++) {
      const x = j * 3.993
      e.pillar(x, 0.447, 0, 4.177, 0.216, 0xa88166)
      e.box(0xcfa685, x, 7.164, 0.799, 0.193, 1.482, 0.215)
    }
    e.box(0xb2836d, 0, 5.751, 0.446, w, 3.806, 1.176)
    for (const y of [4.271, 7.409]) e.box(0x795a4a, 0, y, 1.11, w, 0.124, 0.317)
    tRail(e, w)
    // The mapped theatre point lies about 17 m to the left of the long edge midpoint.
    const x = -16.6
    e.box(0xc29573, x, 5.328, 1.094, 16.794, 4.77, 1.321)
    plate(e, x, 5.749, 1.791, 14.36, 1.31, 'Տ Ի Կ Ն Ի Կ Ա Յ Ի Ն', '#bf9275', '#282228')
    plate(e, x, 4.517, 1.791, 10.619, 1.106, 'Թ Ա Տ Ր Ո Ն', '#bf9275', '#282228')
    withGlass(e, x, 0.074, 3.096, 9.63, 0.535, 7, 6)
    for (let i = -3; i <= 3; i++) light(e, x + i * 1.474, 2.848, 1.259)
    // A painted strip above the box office gives way to lower shop
    // awnings at the southeast end of the podium.
    e.sign(mural(), 9.815, 5.851, 1.061, 35.128, 2.943)
    for (let i = 0; i < 5; i++) {
      const u = -27.74 + i * 3.044
      e.box(i === 4 ? 0x36487a : 0xe1d7c5, u, 3.451, 1.005, 2.998, 0.85, 1.616)
      e.panel(u, 3.064, 3.134, 1.828, 2.921, i === 4 ? 0xffc567 : 0xffedb8, 31)
    }
    for (const x of [-29.177, -20.089]) e.box(0x9b2c22, x, 1.617, 1.227, 0.149, 3.086, 0.42)
    address(e, -23.426, 'ՍԱՅԱԹ-ՆՈՎԱ 4')
    // Little bronze stage masks and marionette strings at the ticket office.
    for (const s of sides) {
      const g = e.shift(x + 7.272 * s, 1.812)
      const [u, v] = g.point(0, 0.136)
      orb(bronze, u, 5.896, v, 1.297, 1.618, 0.871, undefined, 0, g.yaw, s * 0.254)
      for (const d of sides) {
        const [X, Z] = g.point(0.262 * d, 0.542)
        orb(0x221811, X, 6.026, Z, 0.179, 0.273, 0.111)
      }
      for (let j = -3; j <= 3; j++)
        g.box(iron, 0.096 * j, 5.488 + s * 0.016 * j * j, 0.589, 0.12, 0.075, 0.091, j * s * 0.21)
      for (const d of sides) g.box(iron, d * 0.539, 6.89, 0.037, 0.04, 1.584, 0.044)
    }
  })
  function tRail(e, w) {
    for (let i = 0; i < 3; i++) e.box(iron, 0, 7.82 + i * 0.292, 0.823, w, 0.047, 0.053)
    for (let j = -25; j <= 25; j++) e.box(iron, j * 1.2, 8.047, 0.83, 0.027, 0.781, 0.043)
  }
}
function radio(f, outline, q, t) {
  const cut = t.cut()
  outline(
    q.height,
    radioStone,
    (e, w, h) => {
      if (Math.cos(e.dir) > 0.992 && Math.abs(e.z) < 2.55 && e.x < -8.85 && w > 3.39)
        return radioWing(e, w, h)
      if (w < 3.5) return
      const main = front(e),
        n = Math.round(w / 3.454)
      e.cornice(w, h - 0.264, 0.696, 0xae7553)
      e.panel(0, -0.689, 1.122, 0.045, w, 0x795948, 1)
      for (let i = 0; i < n; i++) {
        const x = middle(i, n, w),
          door = main && i === Math.floor(n / 2)
        for (let j = 0; j < 4; j++) {
          const base = j * 3.668
          t.arch(
            e,
            x,
            door && !j ? 0.511 : base + 0.778,
            base + 2.54,
            j ? 0.734 : 0.974,
            0.131,
            0xc29164,
            0x394246,
          )
          withGlass(
            e,
            x,
            base + (j ? 0.753 : 0.636),
            j ? 1.842 : 1.977,
            j ? 1.388 : 1.79,
            0.188,
            6 + ((i + j) % 6),
            2,
            cream,
          )
          if (j === 1 || j === 3) e.box(0xe5c394, x, base - 0.019, 0.094, w / n, 0.133, 0.261)
        }
        if (door) t.portal(e, x, 0.468, 2.62, 1.033, 0.316, oak, false)
      }
      if (main) {
        plate(e, 0, 4.001, 0.212, 9.77, 0.785, 'ՀԱՆՐԱՅԻՆ ՌԱԴԻՈ', '#79542f')
        address(e, 1.733, 'ՄԱՆՈՒԿՅԱՆ 5')
        for (const s of sides) light(e, s * 1.439, 2.347, 0.63)
        for (let i = 0; i < 3; i++)
          e.box(iron, 0, h + 1.437 + i * 2.33, -1.95, 0.246 - i * 0.074, 3.493, 0.246 - i * 0.074)
        for (let i = 0; i < 5; i++) e.box(iron, 0.662, h + 3.966 + i * 0.564, -1.958, 1.495, 0.043, 0.047)
      }
    },
    q.id,
    cut?.omit,
  )
  cut?.draw(f.b)
}
function elite(f, outline, q) {
  outline(q.height, 0xbf8971, (e, w, h) => {
    const n = Math.max(2, Math.round(w / 3.931)),
      bay = w / n
    for (let i = 0; i < n; i++) {
      const x = middle(i, n, w)
      withGlass(e, x, 0.076, 6.566, bay - 0.084, 0.114, 7, 2)
      const cut = i / n < 0.326 || i / n > 0.602
      for (let k = 0; k < 18; k++) {
        const y = 7.286 + k * 3.313
        if (cut) {
          e.panel(x, y, y + 3.24, 0.061, bay, 0x4a4340, 21)
          e.panel(x, y + 0.291, y + 2.936, 0.089, bay * 0.881, 0xb4c1c3, 6 + ((i + k) % 6))
          e.box(cream, x, y + 0.014, 0.498, bay, 0.263, 1.511)
          e.box(0xeedbbf, x, y + 0.548, 1.144, bay, 0.863, 0.175)
          e.box(iron, x, y + 1.025, 1.149, bay, 0.069, 0.08)
        } else {
          e.window(x, y + 0.678, y + 2.58, bay * 0.462, 0.125, 3 + i + k, false)
          if (k === 0) e.box(rose, x + bay * 0.483, 38.111, 0.118, 0.427, 62.11, 0.423)
        }
      }
    }
    if (front(e)) {
      e.panel(0, 0.021, 6.915, 0.198, w, 0x375461, 29.27)
      for (let i = 0; i < n; i++) {
        const x = middle(i, n, w)
        e.box(0x65564b, x, 3.41, 0.391, 0.198, 6.82, 0.466)
        e.panel(x + 0.093, 0.261, 6.61, 0.633, 0.042, 0xdeb775, 31)
        if (i % 2 === 1) e.panel(x - bay * 0.46, 0.169, 2.861, 0.281, bay * 0.655, 0x879ba2, 7)
      }
      e.box(0x716860, 0, 3.19, 0.943, w, 0.185, 1.771)
      e.panel(0, 3.044, 3.101, 1.844, w, 0xe0b576, 31)
    }
    e.box(0x665853, 0, 7.111, 0.443, w + 0.166, 0.62, 1.226)
    e.box(0x554e49, 0, 3.413, 0.472, w, 0.725, 1.137)
    e.box(cream, 0, h - 0.461, 0.187, w + 0.15, 1.044, 0.976)
  })
  for (let i = -4; i <= 4; i++) {
    const a = i * 0.293
    const g = f.shift(-3.479, 0, -a).shift(0, 2.167)
    g.panel(0, 7, 69.378, 0, 0.666, 0x416378, 21)
    g.box(0xa1afb4, 0.319, 38, 0.026, 0.051, 62, 0.064)
    for (let k = 0; k < 19; k++) g.box(cream, 0, 7.239 + k * 3.313, 0.05, 0.692, 0.135, 0.083)
  }
  address(f, 2.9, 'ՍԱՅԱԹ-ՆՈՎԱ 19/1')
}
function nova(f, outline, q, t) {
  outline(q.height, 0xcc9378, (e, w, h) => {
    if (!front(e)) return returnWall(e, w, h, 8)
    const n = 5
    e.panel(0, -0.511, 4.397, 0.022, w, 0x76665b, 1)
    for (let j = 0; j < n; j++) {
      const x = middle(j, n, w)
      withGlass(e, x, 0.084, 3.204, 2.675, 0.147, j === 2 ? 8 : 14, 2)
      for (let k = 0; k < 7; k++) {
        const y = 4.076 + 3.11 * k
        e.window(x, y + 0.332, y + 2.701, 1.791, 0.142, k + j)
        if (j === 0 || j === 4) {
          e.box(cream, x, y, 0.385, 2.865, 0.205, 1.033)
          t.rail(e, x, y + 0.121, 0.858, 2.721)
        }
      }
    }
    e.cornice(w, h - 0.236, 0.571, 0xb4806a)
  })
  f.box(coal, 0, 3.387, 1.062, 6.672, 0.378, 2.22)
  plate(f, 0, 3.597, 2.204, 6.228, 0.817, 'N O V A   H O T E L', '#232327', '#f8d58d')
  for (const s of sides) {
    light(f, s * 2.646, 3.026, 1.874)
    const [x, z] = f.point(s * 3.622, 1.07)
    cyl(iron, x, 0.393, z, 0.394, 0.793)
    orb(0x3c5127, x, 1.232, z, 0.945, 1.37, 0.938)
  }
  address(f, -6.155, 'ՍԱՅԱԹ-ՆՈՎԱ 10/5')
}
function shawarma(f, outline, q, t) {
  outline(q.height, 0xb57866, (e, w, h) => {
    if (!front(e)) {
      returnWall(e, w, h, 5)
      if (Math.sin(e.dir) > 0.98) {
        withGlass(e, 0, 0.112, 3.381, w - 0.658, 0.242, 14, 9)
        plate(e, -2.112, 3.336, 0.446, 8.316, 0.661, 'ՄԵՐ ԳՅՈՒՂԸ')
        plate(e, 5.371, 3.336, 0.446, 5.649, 0.648, 'COFFEE STAR')
      }
      return
    }
    e.panel(0, -0.2, 5.318, 0.034, w, 0x756c63, 1)
    e.cornice(w, 5.316, 0.592, 0x67584b)
    for (let j = -6; j <= 6; j++) {
      const x = j * 4.438
      t.arch(e, x, 0.12, 2.96, 1.641, 0.142, 0x968072, 0x342c27)
      withGlass(e, x, 0.041, 2.885, 3.127, 0.266, j === -1 ? 14 : j % 2 ? 16 : 15, 3)
      for (let k = 0; k < 10; k++)
        e.box(k % 2 ? 0x746659 : 0x796d65, x - 2.191, 0.24 + k * 0.482, 0.108, 0.746, 0.453, 0.317)
      for (let k = 0; k < 3; k++) {
        e.window(x, 6.174 + 3.106 * k, 8.491 + 3.106 * k, 1.979, 0.145, k + 4 + j + 6)
        if (j < 2 && j > -4) {
          e.box(0xa77560, x, 5.693 + k * 3.106, 0.547, 4.433, 0.223, 1.207)
          t.rail(e, x, 5.809 + k * 3.106, 1.054, 4.343)
        }
      }
      if (j >= -4 && j <= 1)
        for (const s of sides) e.pillar(x + s * 1.845, 0.821, 5.673, 14.982, 0.237, 0xcfa08b)
      e.window(x, 15.807, 17.793, 1.856, 0.148, j + 6, false)
    }
    // The return at Tumanyan 32 rises a storey above the colonnade.
    // Limit the extra floor to the two end bays visible from the junction.
    for (const s of sides) {
      const width = s === 1 ? 11.91 : 8.84
      const center = s * (w / 2 - width / 2 - 1.63)
      e.box(0xdab1a0, center, h + 1.383, -7.05, width, 2.936, 10.98)
      e.box(0x604546, center, h + 2.903, -7.05, width + 0.45, 0.194, 11.42)
      for (let i = 0; i < 4; i++) {
        const offset = center + (i - 1.5) * width * 0.241
        e.window(offset, h + 0.45, h + 2.446, width * 0.129, -1.452, i + 3, false)
      }
      for (let i = 0; i < 3; i++)
        e.box(0x674c40, center + s * (width * 0.5 + 0.025), h + 1.438, -3.926 - 3.08 * i, 0.101, 1.84, 1.39)
    }
    e.cornice(w, 15.131, 0.492, 0xa36b5c)
    e.cornice(w, h - 0.374, 0.603, 0xb07c65)
  })
  const g = f.shift(-4.42, 0)
  for (const s of sides) {
    g.box(0x3e3b38, s * 1.896, 2.437, 0.33, 0.771, 4.972, 0.113)
    g.box(0xdb9b58, s * 1.896, 2.458, 0.409, 0.535, 4.941, 0.218)
    for (let j = 0; j < 24; j++) g.box(0xe3b77c, s * 1.896, 0.293 + j * 0.194, 0.525, 0.478, 0.094, 0.086)
    light(g, 2.44 * s, 3.631, 0.721)
  }
  g.box(0x373534, 0, 5.015, 0.393, 4.426, 0.306, 0.591)
  for (const y of [4.889, 5.239]) g.box(0xa59279, 0, y, 0.479, 4.513, 0.071, 0.597)
  for (let j = -9; j <= 9; j++) g.box(0x6f6356, j * 0.225, 4.873, 0.637, 0.112, 0.148, 0.108)
  const sign = paint(512, 584, (c, w, h) => {
    c.fillStyle = '#fff7e4'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#c83c29'
    c.fillRect(17, 17, 478, 393)
    c.fillStyle = '#206343'
    c.beginPath()
    c.moveTo(19, 385)
    c.lineTo(494, 37)
    c.lineTo(494, 410)
    c.lineTo(19, 410)
    c.fill()
    c.textAlign = 'center'
    c.font = 'italic 900 412px Georgia'
    c.strokeStyle = '#fffbe6'
    c.lineWidth = 17
    c.strokeText('T', 229, 365)
    c.fillStyle = '#282827'
    c.fillText('T', 229, 365)
    c.font = 'bold 69px sans-serif'
    c.fillText('TUMANYAN', 256, 488, 476)
    c.fillText('SHAURMA', 256, 562, 468)
  })
  g.sign(std(0xffffff, { map: sign }), 0, 3.516, 0.522, 1.356, 1.539)
  plate(f, -17.814, 3.207, 0.311, 8.615, 0.74, 'ՇԻՐՎԱՆ    •    SHIRVAN', '#522730')
  address(f, -7.121, 'ԹՈՒՄԱՆՅԱՆ 32')
}
function zangak(f, outline, q, t) {
  outline(q.height, 0xd6a16d, (e, w, h) => {
    if (!front(e)) {
      returnWall(e, w, h, 4)
      if (Math.cos(e.dir) < -0.96)
        plate(e, -4.136, 3.064, 0.285, 5.358, 0.637, 'ԶԱՆԳԱԿ  •  ZANGAK', '#116568')
      return
    }
    e.panel(0, -0.51, 3.973, 0.013, w, 0x966652, 1)
    for (let j = -3; j <= 3; j++) {
      const x = j * 3.246
      withGlass(e, x, 0.164, 2.823, 3.086, 0.149, j < 2 ? 18 : 13, 2)
      for (let k = 0; k < 3; k++) {
        e.window(x, 4.461 + k * 3.39, 6.893 + k * 3.39, 1.868, 0.075, j + k + 4)
        if (Math.abs(j) === 2) {
          const y = 4.152 + k * 3.396
          e.box(rose, x, y, 0.404, 2.597, 0.167, 1.069)
          t.rail(e, x, y + 0.06, 0.891, 2.426)
        }
      }
    }
    e.cornice(w, h - 0.289, 0.635, rose)
  })
  plate(f, -0.48, 3.012, 1.744, 8.815, 0.666, 'ԶԱՆԳԱԿ    /    ZANGAK   BOOKSTORE', '#086165')
  plate(f, 6.58, 3.013, 1.744, 4.859, 0.673, 'J. BACKERS', '#372b26')
  f.box(cream, 0, 3.597, 0.784, 22.557, 0.216, 1.937)
  const cover = [0xc19351, 0x54321b, 0xb7583d, 0xe9d6b8, 0x1b625d, 0x284066]
  for (const dir of sides) {
    const x = dir * 3.287
    for (let j = 0; j < 3; j++) {
      f.box(oak, x, 0.586 + j * 0.526, 0.35, 2.702, 0.079, 0.391)
      for (let i = 0; i < 14; i++) {
        const h = 0.322 + ((i + j) % 4) * 0.037
        f.box(
          cover[(i * 7 + j + dir + 2) % 6],
          x - 1.227 + i * 0.188,
          0.628 + j * 0.526 + h / 2,
          0.355,
          0.174,
          h,
          0.301,
        )
      }
    }
    f.box(0x185f61, dir * 5.884, 0.517, 0.684, 0.941, 0.801, 0.658)
    f.box(0x286769, dir * 5.884, 0.919, 0.341, 0.941, 0.682, 0.153)
    light(f, x, 2.467, 1.517)
    // Sidewalk reading tables with teal chairs and coffee, either side of the door.
    const tx = dir * 3.316,
      z = 1.573
    cyl(iron, tx, 0.082, z, 0.227, 0.134)
    cyl(iron, tx, 0.395, z, 0.042, 0.651)
    cyl(oak, tx, 0.723, z, 0.411, 0.061)
    cyl(cream, tx + 0.093, 0.804, z, 0.056, 0.107)
    cyl(0x483029, tx + 0.093, 0.861, z, 0.046, 0.008)
    f.box(0xb66138, tx - 0.129, 0.772, z + 0.108, 0.14, 0.03, 0.226)
    for (const side of sides) {
      const cx = tx + side * 0.733
      f.box(0x226461, cx, 0.46, z, 0.449, 0.072, 0.492)
      f.box(0x227873, cx + side * 0.205, 0.679, z, 0.069, 0.432, 0.524)
      for (const i of sides)
        for (const k of sides) f.box(iron, cx + 0.167 * i, 0.226, z + k * 0.175, 0.026, 0.442, 0.026)
    }
    solid(tx, z, 1.986, 0.691, 0, 0.898)
  }
  const stand = f.shift(-5.216, 1.693, -PI / 2)
  stand.box(iron, 0, 2.948, 0, 1.674, 0.732, 0.109)
  for (const k of sides)
    stand
      .shift(0, 0, k === 1 ? 0 : PI)
      .sign(label('ԶԱՆԳԱԿ', '#106162', '#effbe5', 2.5), 0, 2.947, 0.062, 1.633, 0.686)
  address(f, -8.41, 'ԹՈՒՄԱՆՅԱՆ 35')
}
export function crossDraw(q, tools) {
  const draw = { chess, brusov, music, puppet, radio, elite, nova, shawarma, zangak }[q.key]
  return (f, outline) => {
    draw(f, outline, q, tools)
    const steps = crossSteps.find((a) => a[0] === q.x && a[1] === q.z)
    if (steps) tools.flight(f, ...steps.slice(3))
  }
}
