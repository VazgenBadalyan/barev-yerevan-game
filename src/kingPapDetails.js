import { box, shade, decal, paint, std, label, cyl, orb, PI } from './engine.js'
import { institute, risers, collegeLeft, collegeRight } from './kingPapPlan.js'

// One continuous ink drawing, clipped at the spine of the corner. The
// open strip down the middle of the coat follows the seam between walls.
function conductorInk(side) {
  const texture = paint(768, 1024, (c) => {
    c.translate(side < 0 ? 768 : 0, 0)
    const black = '#29252d',
      mid = '#514855',
      silver = '#a69ca1',
      paper = '#faefdc'
    function shape(ink, ...pts) {
      c.beginPath()
      for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1])
      c.closePath()
      c.fillStyle = ink
      c.fill()
    }
    function stroke(ink, x, y, u, v, w) {
      c.strokeStyle = ink
      c.lineWidth = w
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(u, v)
      c.stroke()
    }
    for (let [x, y, r, k] of [
      [-491, 234, 1, 1],
      [-335, 172, 0.75, 0],
      [-181, 492, 1.23, 1],
      [213, 392, 0.97, 0],
      [357, 84, 0.83, 1],
      [139, 620, 0.91, 0],
      [559, 458, 0.66, 0],
      [-637, 837, 0.73, 1],
      [574, 178, 0.9, 1],
      [-98, 106, 0.59, 0],
      [262, 768, 0.8, 1],
      [-217, 864, 0.84, 0],
      [-591, 76, 0.94, 0],
      [678, 649, 0.87, 1],
      [213, 138, 0.64, 0],
      [742, 273, 0.56, 0],
      [-450, 602, 1, 0],
    ]) {
      c.save()
      c.translate(x, y)
      c.scale(r, r)
      c.rotate(Math.sin(x) * 0.48 - 0.26)
      if (k) {
        shape('#725857', -41, 27, -34, -24, 7, -19, 43, -34, 38, 17, 9, 34)
        shape(paper, -43, 23, -34, -28, 5, -21, 42, -35, 37, 15, 6, 29)
        shape('#d5cbbe', 5, -21, 42, -35, 37, 15, 6, 29)
        for (let j = -14; j <= 16; j += 5) stroke('#998979', -30, j, -1, j + 4, 1.5)
      } else {
        c.fillStyle = black
        c.beginPath()
        c.ellipse(0, 0, 16, 10, -0.33, 0, Math.PI * 2)
        c.fill()
        stroke(black, 13, 0, 13, -68, 5)
        c.beginPath()
        c.moveTo(12, -71)
        c.bezierCurveTo(18, -54, 51, -49, 30, -19)
        c.bezierCurveTo(36, -39, 26, -42, 12, -46)
        c.fill()
      }
      c.restore()
    }
    // Baton, tails, bent elbows, cuffs, and highlights on the lapels.
    stroke(black, 126, 213, 204, 43, 6)
    stroke(paper, 129, 207, 206, 41, 2)
    shape(
      black,
      -51,
      469,
      53,
      478,
      57,
      686,
      94,
      965,
      120,
      973,
      131,
      987,
      51,
      987,
      13,
      787,
      -5,
      618,
      -49,
      829,
      -69,
      953,
      -70,
      988,
      -154,
      988,
      -145,
      975,
      -113,
      955,
      -86,
      672,
    )
    shape(mid, 3, 546, 44, 525, 48, 685, 76, 911, 42, 779)
    shape(silver, 49, 670, 88, 961, 68, 922)
    shape(mid, -46, 582, -59, 757, -91, 944, -84, 752)
    shape(
      black,
      -61,
      307,
      -129,
      359,
      -156,
      252,
      -176,
      253,
      -173,
      355,
      -146,
      422,
      -62,
      397,
      -48,
      449,
      -132,
      745,
      -48,
      630,
      -5,
      521,
      91,
      664,
      51,
      433,
      76,
      382,
      132,
      412,
      173,
      357,
      153,
      233,
      121,
      241,
      114,
      335,
      64,
      295,
      25,
      284,
      -22,
      287,
    )
    shape(silver, 62, 308, 123, 355, 146, 298, 152, 356, 125, 391, 56, 357)
    shape(mid, -144, 409, -65, 358, -47, 393, -50, 457, -83, 540, -61, 421)
    shape(mid, -137, 371, -162, 302, -150, 348, -82, 318)
    shape(paper, -27, 293, 36, 290, 11, 415)
    shape(black, -13, 289, 0, 307, 20, 291, 18, 314, 3, 307, -19, 317)
    shape(silver, 37, 292, 15, 422, 57, 349, 45, 344, 54, 324)
    shape(mid, -35, 301, -52, 337, -40, 339, -52, 349, 8, 417)
    shape(mid, 43, 449, 64, 550, 8, 475)
    shape(paper, -177, 278, -183, 249, -154, 237, -149, 266)
    shape(paper, 125, 268, 121, 240, 151, 232, 154, 255)
    for (let s of [-1, 1]) {
      c.save()
      c.translate(s === 1 ? 136 : -169, s === 1 ? 239 : 251)
      c.scale(s, 1)
      shape(
        mid,
        -12,
        4,
        -19,
        -32,
        -32,
        -53,
        -24,
        -58,
        -12,
        -49,
        -15,
        -80,
        -7,
        -84,
        -2,
        -58,
        4,
        -92,
        11,
        -89,
        10,
        -55,
        25,
        -78,
        31,
        -70,
        21,
        -46,
        36,
        -58,
        36,
        -48,
        14,
        -9,
        11,
        2,
      )
      shape(silver, -9, -7, -15, -40, 11, -18, 2, -5)
      c.restore()
    }
    shape(
      black,
      -24,
      296,
      -27,
      266,
      -45,
      247,
      -44,
      214,
      -53,
      189,
      -32,
      193,
      -12,
      162,
      5,
      179,
      26,
      150,
      23,
      179,
      45,
      177,
      39,
      200,
      51,
      209,
      39,
      223,
      44,
      256,
      21,
      288,
      7,
      302,
    )
    shape(silver, 8, 282, 13, 245, 0, 219, 34, 203, 33, 235, 43, 252, 29, 252, 23, 276)
    shape(black, 8, 229, 32, 219, 26, 231)
    shape(mid, -37, 222, -11, 198, 4, 227, -10, 258, -10, 278, -34, 248)
    stroke(paper, 11, 262, 21, 261, 3)
    for (let i = 0; i < 1670; i++) {
      c.fillStyle = 'rgba(72,41,25,.22)'
      c.fillRect(Math.sin(434 * i) * 240, Math.abs(Math.sin(i * 76.233)) * 999, 2, 3)
    }
  })
  return std(0xffffff, { map: texture, alphaTest: 0.42, roughness: 1 })
}
function college(side) {
  // The two walls meet at 89 degrees. Let the pigment meet just outside
  // the cladding. Use one texel of overlap to avoid a light seam.
  decal(conductorInk(side), side * 3.028, 8.279, 0.061, 6.19, 8.18)
  if (side > 0) {
    const gold = 0xbd9559
    box(0x4b3431, 4.858, 2.499, 0.204, 2.09, 1.006, 0.12)
    decal(label('ՌՈՄԱՆՈՍ ՄԵԼԻՔՅԱՆ', '#a28254', '#251e1c', 4.8), 4.858, 2.635, 0.271, 2.033, 0.611)
    decal(label('ԵՐԱԺՇՏԱԿԱՆ ՔՈԼԵՋ', '#a28254', '#251e1c', 5.2), 4.858, 2.195, 0.271, 2.033, 0.313)
    for (let a of [-1, 1]) box(gold, 4.858 + a * 1.028, 2.49, 0.28, 0.041, 0.998, 0.085)
  }
}
function showbill() {
  return std(0xffffff, {
    map: paint(352, 542, (c) => {
      c.fillStyle = '#1e2a42'
      c.fillRect(0, 0, 352, 542)
      c.fillStyle = '#fb785c'
      c.beginPath()
      c.arc(177, 229, 127, 0, 2 * PI)
      c.fill()
      c.strokeStyle = '#152033'
      c.lineWidth = 8
      for (let i = 0; i < 10; i++) {
        c.beginPath()
        c.moveTo(12 + 31 * i, 244)
        c.lineTo(12 + 31 * i, 300 + ((i + 2) % 5) * 19)
        c.lineTo(43 + 31 * i, 295)
        c.stroke()
      }
      c.textAlign = 'center'
      c.fillStyle = '#fff4dc'
      c.font = '700 33px "Noto Sans Armenian"'
      c.fillText('ՈՍԿԵ ԺԱՄ', 176, 57)
      c.font = '700 26px "Inter Variable"'
      c.fillText('GOLDEN HOUR', 176, 426)
      c.font = '700 23px "Noto Sans Armenian"'
      c.fillText('ՈՒՍԱՆՈՂԱԿԱՆ ՖԻԼՄ', 176, 466)
      c.fillText('19:30    •    ԴԱՀԼԻՃ  2', 176, 511)
    }),
  })
}
function filmEntrance() {
  const pale = 0xdbd5ca,
    brass = 0xd4ab52,
    grey = 0x827876,
    ink = 0x293137
  shade(0, 0.016, 1.25, 5.04, 2.45)
  for (const [i, end] of risers.entries()) {
    const top = 0.143 * (4 - i)
    box(grey, 0, top / 2 - 0.096, end / 2, 3.88, top + 0.192, end)
    box(0xe2d6c1, 0, top - 0.014, end - 0.01, 3.912, 0.038, 0.066)
  }
  box(pale, 0, 2.072, 0.165, 10.72, 4.545, 0.302)
  box(ink, 0, 2.251, 0.367, 3.036, 3.391, 0.157)
  for (let i of [-1, 1]) {
    const dx = i * 0.686
    box(brass, dx, 1.883, 0.452, 1.347, 2.58, 0.122)
    box(0x314050, dx, 2.137, 0.531, 1.152, 1.815, 0.053)
    box(0x4a5967, dx, 2.687, 0.552, 1.118, 0.662, 0.038)
    box(0xe1b665, dx, 1.239, 0.586, 1.133, 0.058, 0.064)
    box(0x68462d, i * 0.139, 1.671, 0.643, 0.058, 0.474, 0.127)
    box(brass, i * 1.437, 2.253, 0.526, 0.116, 3.394, 0.153)
    box(brass, dx, 3.18, 0.55, 1.414, 0.108, 0.108)
    box(0x674932, i * 3.431, 2.786, 0.378, 2.091, 0.964, 0.099)
    decal(
      label(i === -1 ? 'ԵՐԵՎԱՆԻ ԹԱՏՐՈՆԻ ԵՎ ԿԻՆՈՅԻ' : 'STATE INSTITUTE OF THEATRE', '#d3b275', '#30261d', 6),
      i * 3.431,
      2.945,
      0.442,
      2.04,
      0.55,
    )
    decal(
      label(i === -1 ? 'ՊԵՏԱԿԱՆ ԻՆՍՏԻՏՈՒՏ' : 'AND CINEMATOGRAPHY', '#d3b275', '#30261d', 6),
      i * 3.431,
      2.49,
      0.442,
      2.04,
      0.37,
    )
    for (let j = 0; j <= 2; j++) box(pale, i * (1.716 + j * 1.79), 4.342, 1.1, 0.134, 0.296, 2.117)
    for (let j = 0; j < 26; j++) box(0x6a4928, i * (2.347 + j * 0.123), 0.622, 0.759, 0.048, 1.049, 0.051)
    box(0x66514b, i * 3.92, 0.197, 0.493, 3.207, 0.411, 0.836)
    box(0x67472f, i * 3.92, 0.941, 0.758, 3.177, 0.054, 0.078)
    for (let j of [2.218, 3.914]) cyl(0xfef1db, i * j, 3.777, 0.357, 0.115, 0.127, PI / 2)
  }
  box(0xdbd9cb, 0, 4.538, 1.066, 10.942, 0.261, 2.462)
  box(0x656368, 0, 4.283, 2.248, 10.973, 0.306, 0.124)
  cyl(brass, 0, 3.586, 0.612, 0.415, 0.157, PI / 2)
  cyl(0x202e4c, 0, 3.586, 0.703, 0.379, 0.053, PI / 2)
  decal(label('ԵԹԿՊԻ', '#202e4c', '#f7d47d', 2.6), 0, 3.584, 0.756, 0.615, 0.289)
  const x = -2.66
  box(ink, x, 1.254, 1.028, 1.09, 1.764, 0.094)
  decal(showbill(), x, 1.254, 1.08, 1.028, 1.691)
}
export function artsDetails(build) {
  return [
    build(collegeLeft, 'Մեղեդի · Ամիրյան', () => college(-1)),
    build(collegeRight, 'Մեղեդի · Մաշտոց', () => college(1)),
    build(institute, 'ԵԹԿՊԻ', filmEntrance, 0),
  ]
}

// Twin canvas hoods, hand-painted disc, basalt dado and pastry racks.
// The shop uses the established menu interaction just outside the door.
export function patisserie(f) {
  const ebony = 0x302922,
    linen = 0xf6ead6,
    brass = 0xbb8f4a
  f.panel(0, -0.164, 3.664, 0.211, 7.898, 0xba9687, 1)
  f.panel(0, -0.167, 1.124, 0.225, 7.898, 0x908580, 22)
  for (const s of [-1, 1]) {
    const x = 1.943 * s
    f.box(ebony, x, 1.246, 0.28, 1.998, 2.689, 0.165)
    f.panel(x, 0.148, 2.595, 0.378, 1.809, 0xffeccb, s === 1 ? 13 : 12)
    for (let v of [-1, 1]) {
      f.box(brass, x + v * 0.899, 1.324, 0.411, 0.049, 2.541, 0.05)
      f.box(ebony, x + v * 0.904, 2.415, 0.547, 0.06, 0.058, 0.493)
    }
    const point = (j, k) => {
      const az = (PI * j) / 16,
        angle = (PI * k) / 16
      return [
        x + 1.046 * Math.cos(az),
        2.511 + 0.939 * Math.sin(az) * Math.cos(angle),
        0.305 + Math.sin(az) * Math.sin(angle),
      ]
    }
    for (let j = 0; j < 16; j++) {
      for (let k = 0; k < 8; k++)
        f.quad(
          [point(j, k), point(j + 1, k), point(j + 1, k + 1), point(j, k + 1)],
          21,
          j % 2 ? linen : 0xeadcc8,
        )
      const [u, , d] = point(j, 8),
        [v, , a] = point(j + 1, 8)
      f.quad(
        [
          [u, 2.341, d],
          [v, 2.341, a],
          [v, 2.511, a],
          [u, 2.511, d],
        ],
        21,
        linen,
      )
      f.quad(
        [
          [u, 2.339, d],
          [v, 2.339, a],
          [v, 2.372, a],
          [u, 2.372, d],
        ],
        21,
        ebony,
      )
    }
    if (s < 0) {
      f.box(ebony, x, 0.324, 0.464, 1.89, 0.626, 0.365)
      for (let i = 0; i < 3; i++) {
        const y = 0.686 + 0.284 * i
        f.box(0x855537, x, y, 0.503, 1.835, 0.059, 0.413)
        for (let j = -2; j <= 2; j++) {
          const u = x + 0.327 * j
          orb(0xac5d2b, u, y + 0.109, 0.593, 0.303, 0.168, 0.217)
          for (let k of [-1, 0, 1]) orb(0xedaf65, u + k * 0.064, y + 0.151, 0.63, 0.067, 0.108, 0.178)
        }
      }
    } else {
      f.box(ebony, x, 0.165, 0.437, 1.806, 0.228, 0.078)
      f.box(ebony, x, 2.117, 0.437, 1.806, 0.104, 0.078)
      f.box(brass, x - 0.759, 1.178, 0.547, 0.045, 0.639, 0.084)
    }
  }
  cyl(ebony, 0, 2.037, 0.357, 0.698, 0.261, PI / 2)
  const disc = paint(320, 320, (c) => {
    c.fillStyle = '#fff3dc'
    c.beginPath()
    c.arc(160, 160, 156, 0, 2 * PI)
    c.fill()
    c.strokeStyle = '#422e24'
    c.lineWidth = 2
    c.beginPath()
    c.arc(160, 160, 146, 0, 2 * PI)
    c.stroke()
    c.fillStyle = '#442e24'
    c.textAlign = 'center'
    c.font = '88px Yellowtail, cursive'
    c.fillText('Louis', 148, 129, 191)
    c.fillText('Charden', 159, 201, 242)
    c.font = '700 17px "Inter Variable"'
    c.fillText('CAFÉ & BAKERY', 160, 239)
  })
  f.sign(std(0xffffff, { map: disc, alphaTest: 0.42 }), 0, 2.037, 0.505, 1.391, 1.391)
  f.box(ebony, 0, 3.14, 0.423, 0.054, 0.088, 0.378)
  cyl(0xffdf9a, 0, 3.028, 0.588, 0.091, 0.171)
}
