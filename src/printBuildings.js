import * as T from 'three'
import { addresses, museum, komitasPool, maisonFlight } from './printPlan.js'
import { mesh, box, cyl, orb, label, std, paint, PI } from './engine.js'
const steel = 0x292e39,
  basalt = 0x655755,
  stone = 0xd6b49b,
  ivory = 0xe8d8c4,
  honey = 0xcda56b,
  bronze = 0x6f5848,
  glass = 0x314555,
  red = 0x9a2925
const both = [-1, 1]
function disc(radius, h, thickness, tint, x, z) {
  mesh(new T.CylinderGeometry(radius, radius, thickness, 96), std(tint), x, h, z)
}
function glassRing() {
  // Warm foyer strips sit behind a grid of smoked glass. Its outer curtain
  // is built on a cylinder, so the reflections shift round the corner.
  const map = paint(2048, 512, (c, w, h) => {
    const sky = c.createLinearGradient(0, 0, 0, h)
    sky.addColorStop(0, '#94bdd9')
    sky.addColorStop(0.46, '#758895')
    sky.addColorStop(0.78, '#49555b')
    sky.addColorStop(1, '#807872')
    c.fillStyle = sky
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 112; i++) {
      const x = (i * w) / 112,
        k = 0.45 + 0.39 * Math.sin(i * 0.14 + 0.55)
      c.fillStyle = 'rgba(255,218,153,' + Math.max(0, k - 0.25) + ')'
      c.fillRect(x, 0, 18.4, h)
      c.fillStyle = '#49536082'
      c.fillRect(x, 0, 3, h)
      for (let j = 0; j < 6; j++) {
        let y = (j * h) / 6
        c.fillStyle = '#1d2d45cd'
        c.fillRect(x, y, 19, 25)
        c.fillStyle = Math.cos(i * 0.121 + j * 8) > 0.16 ? '#ffdfa1aa' : '#58646c55'
        c.fillRect(x + 1, y + 29, 15, 42)
        c.fillStyle = '#efd192'
        c.fillRect(x + 6, y + 30, 4, 1.8)
      }
    }
  })
  return std(0xc1d6ef, { map, metalness: 0.14, roughness: 0.28, emissive: 0x15171c })
}
function arenaFront(f, outline) {
  outline(5.26, 0xc2b4a9, (e, w) => {
    if (Math.abs(e.z) < 2.3) return
    for (let i = 0; i < Math.floor(w / 4.23); i++)
      e.window(-w / 2 + 2.1 + i * 4.23, 0.77, 3.96, 2.77, 0.056, i, false)
  })
  const z = -27.05
  mesh(new T.CylinderGeometry(25.26, 25.26, 19.63, 112, 1, true), glassRing(), 0, 15.14, z)
  disc(26.44, 25.17, 0.623, basalt, 0, z)
  disc(26.7, 25.57, 0.287, ivory, 0, z)
  disc(23.87, 25.875, 0.432, steel, 0, z)
  for (let j = 0; j < 6; j++) {
    const h = 5.7 + 3.21 * j
    disc(25.32, h, 0.36, steel, 0, z)
    disc(25.36, h + 0.245, 0.077, honey, 0, z)
  }
  for (let k = 0; k < 112; k++) {
    const a = (k * PI) / 56,
      x = Math.cos(a),
      v = Math.sin(a)
    box(steel, 25.29 * x, 15.02, z + 25.29 * v, 0.085, 19.93, 0.085)
    if (k % 4 === 0) {
      cyl(bronze, 25.445 * x, 15.1, z + 25.445 * v, 0.108, 19.46)
      cyl(0xffdf92, 26.02 * x, 24.8, z + 26.02 * v, 0.186, 0.108)
    }
  }
  // The short portico spans the projecting middle doorway. Set the
  // glazing back either side, following the kink in Agatangeghos.
  for (const k of both) {
    for (let i = 0; i < 11; i++) {
      let x = k * (5.28 + i * 1.97),
        d = k === 1 && i < 2 ? 0.132 : -1.149
      f.panel(x, 0.13, 3.68, d, 1.959, i % 4 ? 0xb4aa92 : 0xe0c488, 6 + (i % 6))
      f.box(steel, x + 0.97, 1.922, d + 0.044, 0.086, 3.774, 0.073)
      f.box(bronze, x, 2.924, d + 0.067, 1.96, 0.075, 0.122)
    }
    f.box(basalt, k * 26.621, 2.391, -1.454, 2.76, 4.83, 1.505)
    f.box(0x716255, k * 19.63, 2.53, -1.024, 0.937, 5.126, 0.691)
  }
  f.box(0x82716a, 0.15, 4.676, -0.417, 55.68, 1.697, 2.27)
  f.box(honey, 0.15, 3.831, -0.417, 55.75, 0.109, 2.343)
  f.sign(label('ՏԱՇԻՐ ԱՐԵՆԱ   ◆   TASHIR ARENA', '#7c685a', '#fff3db', 12), 0, 4.63, 0.748, 15.1, 1.254)
  for (let i = -3; i <= 3; i++) {
    const x = i * 1.129
    f.panel(x, 0.09, 3.78, 0.106, 1.124, 0xf1d198, 6 + ((i + 3) % 6))
    f.box(steel, x + 0.56, 1.924, 0.155, 0.067, 3.608, 0.088)
    f.box(steel, x, 2.88, 0.155, 1.18, 0.071, 0.093)
    f.box(honey, x + 0.329, 1.267, 0.263, 0.063, 0.725, 0.076)
  }
  for (let i = 0; i < 4; i++)
    f.box(ivory, 0, 0.064 - 0.025 * i, 0.256 + i * 0.31, 8.34 + i * 0.482, 0.173, 0.374)
  for (const s of both) {
    const x = s * 10.41
    f.box(0x2f2c32, x, 1.916, -0.892, 3.119, 3.67, 0.489)
    f.sign(label(s === 1 ? 'ՏՈՄՍԵՐ' : 'TASHIR', '#302c33', '#fee8b9', 3.49), x, 2.384, -0.632, 2.88, 0.894)
    f.sign(label(s === 1 ? 'TICKETS' : 'ARENA', '#302c33', '#fee8b9', 3.22), x, 1.423, -0.631, 2.892, 0.954)
    for (let i = 0; i < 4; i++) {
      let a = s * (13.71 + i * 1.606)
      cyl(0x968173, a, 0.296, -0.441, 0.494, 0.61)
      orb(0x506431, a, 0.934, -0.441, 1.172, 1.034, 1.081)
      orb(0x758343, a + 0.192, 1.111, -0.354, 0.716, 0.719, 0.797)
    }
  }
}
function courses(e, w, h, { dy = 3.32, lo = 0.83, start = 0, framed = false, band = false } = {}) {
  const n = Math.floor(w / 3.61)
  if (!n) return
  const bay = w / n
  for (let y = lo + start; y + 1.91 < h; y += dy) {
    if (band) e.box(stone, 0, y - 0.434, 0.062, w, 0.14, 0.189)
    for (let i = 0; i < n; i++)
      e.window((i + 0.5) * bay - w / 2, y, y + 1.98, Math.min(2.32, bay * 0.573), 0.074, i, framed)
  }
}
function press(f, outline, level, arch) {
  const darkTuff = 0xa28777,
    cap = 0xbca390
  outline(49.48, darkTuff, (e, w) => {
    if (w < 19) {
      e.panel(0, 5.63, 49.37, 0.113, 2.44, 0x68534a, 22)
      for (let j = 0; j < 14; j++) {
        const y = 5.81 + j * 3.083
        for (let k of both) e.window(k * 3.394, y + 0.304, y + 2.11, 1.39, 0.077, j, false)
        e.window(0, y, y + 2.425, 2.138, 0.178, j + 1, false)
        if (j % 3 === 1) e.box(0xc2c2b4, 4.66, y + 0.382, 0.291, 0.792, 0.535, 0.566)
      }
      for (let a of both) e.box(cap, a * 7.438, 27.23, 0.061, 0.49, 44.13, 0.124)
    } else {
      for (let i = -4; i <= 4; i++) {
        let x = i * 3.611
        e.box(cap, x - 1.729, 27.295, 0.241, 0.304, 44.475, 0.521)
        for (let j = 0; j < 14; j++) {
          let y = 5.883 + j * 3.088
          e.window(x, y, y + 2.248, 2.957, 0.088, j + i, false)
          e.box(0xe3c8b4, x, y + 2.396, 0.373, 3.64, 0.291, 0.814)
        }
      }
      courses(e, w, 5)
    }
    e.box(rock, 0, 49.66, 0, w + 0.239, 0.494, 0.597)
  })
  for (let x of [-5.451, 0, 5.451]) {
    f.box(0x967a68, x, 3.29, 1.117, 5.446, 6.58, 2.385)
    arch(f, x, 0.043, 2.382, 1.754, 2.361, cap, 0x322f32)
    f.box(0x754936, x, 1.218, 2.43, 2.98, 2.419, 0.106)
    for (const k of both) f.panel(x + 0.674 * k, 0.36, 2.03, 2.498, 1.215, 0x5f7981, 10)
  }
  f.box(stone, 0, 6.61, 1.111, 16.73, 0.219, 2.71)
  f.sign(label('Մ Ա Մ ՈՒ Լ Ի    Շ Ե Ն Ք', '#947867', '#443731', 9), 0, 5.46, 2.379, 8.295, 0.914)
}
const rock = 0x544740
// The seven outer facets face the avenue. The end by Press House is
// solid stone with little punched windows, rather than a glazed bay.
function crescent(f, outline, level, arch) {
  const tuff = 0xc68b65,
    base = 0xa97151,
    cap = 0xa36446
  outline(15.44, tuff, (e, w) => {
    const street = e.z > -20 || (e.x > 77 && e.z > -35)
    if (!street) {
      courses(e, w, 15.44, { dy: 3.343, start: 3.515, framed: false, band: false })
      const n = Math.max(3, Math.round(w / 3.39))
      for (let j = 0; j < n; j++) {
        const x = w * ((j + 0.5) / n - 0.5)
        e.window(x, 1.096, 2.897, 1.529, 0.128, 1 + j, false)
        if ((j + 2) % 3 === 0) {
          e.box(0xd3c4b8, x - 0.749, 6.525, 0.276, 0.813, 0.47, 0.441)
          e.panel(x - 0.72, 6.366, 6.714, 0.531, 0.58, 0x626362, 21)
        }
      }
      e.box(cap, 0, 3.75, 0.203, w, 0.341, 0.346)
      return
    }
    // Use the same material atlas and geometry batch as the stonework.
    e.panel(0, -0.42, 5.217, 0.073, w, base, 27.3)
    const span = w - 0.963,
      bay = span / 4
    for (let i = 0; i < 4; i++) {
      const x = bay * (i - 1.5),
        r = bay * 0.389
      arch(e, x, 0.019, 0.926, r, 0.154, tuff, 0x343936)
      e.panel(
        x,
        0.123,
        1.822,
        0.211,
        r * 1.76,
        0xc6b999,
        12 + ((i + 4 + Math.round(Math.abs(e.x))) % 9),
        0.826,
      )
      for (const s of both) e.panel(x + s * r * 0.556, 0.079, 0.926 + r * 0.786, 0.237, 0.06, 0x373335, 21)
      for (const t of [0.903, 1.843]) e.box(0x454039, x, t, 0.258, r * 1.745, 0.083, 0.083)
      if (i < 3) {
        e.panel(x + bay * 0.5, 3.894, 4.262, 0.131, 0.48, 0x452d22, 21)
        e.box(0x8f553b, x + bay * 0.5, 3.882, 0.187, 0.666, 0.128, 0.229)
      }
      // Continuous strips of glazing, separated only by thin spandrels.
      e.panel(x, 5.263, 14.821, 0.123, bay - 0.698, 0x443936, 21)
      for (let j = 0; j < 3; j++) {
        const y = 5.396 + j * 3.088
        e.panel(
          x,
          y,
          y + 2.887,
          0.157,
          bay - 0.819,
          j % 2 ? 0xacc4cc : 0x92b3c4,
          6 + ((j * 4 + i) % 6),
          0.985,
        )
        e.panel(x, y + 0.629, y + 0.716, 0.203, bay - 0.765, 0x918c80, 21)
        e.box(0x6c6c62, x, y - 0.056, 0.244, bay - 0.792, 0.157, 0.159)
      }
      for (let j = -1; j <= 1; j++)
        e.panel(x + j * (bay - 0.81) * 0.25, 5.296, 14.721, 0.218, 0.077, 0x524b45, 21)
      if (e.x > 72 || e.x < -40) {
        e.panel(x, 2.755, 3.427, 0.207, 2.69, 0x664538, 21)
        e.panel(x, 2.895, 3.305, 0.224, 2.39, i % 2 ? 0xc3924f : 0x91bbb5, 12 + ((i + 5) % 9))
      }
    }
    for (let i = -2; i <= 2; i++) {
      const x = i * bay,
        end = Math.abs(i) === 2
      e.box(end ? base : tuff, x, 10.247, 0.256, end ? 0.963 : 0.696, end ? 11.49 : 9.86, end ? 0.876 : 0.625)
      if (end) e.box(cap, x, 16.046, 0.288, 1.16, 0.162, 1.127)
    }
    for (const [y, d, c] of [
      [5.137, 0.441, base],
      [14.823, 0.556, base],
      [15.206, 0.655, tuff],
    ])
      e.box(c, 0, y, d * 0.485, w, 0.276, d)
  })
}
function court(f, outline) {
  outline(11.31, 0xf1e3cb, (e, w, h) => {
    if (Math.hypot(e.x, e.z) > 0.43) courses(e, w, h, { dy: 3.548 })
  })
  for (let j = -9; j <= 9; j++) {
    let x = j * 2.189
    for (let k = 0; k < 3; k++)
      f.panel(x, 0.197 + k * 3.559, 3.386 + k * 3.559, 0.143, 2.159, 0xbcbdbe, 6 + ((j + 10) % 6))
    f.box(0xd4d1c3, x + 1.072, 5.57, 0.237, 0.111, 11.28, 0.193)
  }
  f.box(0x211f20, 0, 4.235, 0.401, 42.948, 1.693, 0.673)
  f.sign(label('SAS', '#c41120', '#ffffff', 2.32), -4.52, 4.267, 0.791, 3.577, 1.534)
  f.sign(label('FOOD COURT', '#211f20', '#ffffff', 6.39), 1.992, 4.267, 0.792, 9.022, 1.411)
  for (let i of both) {
    f.sign(label('ՍԱՍ   ՖՈՒԴ ԿՈՐՏ', '#211f20', '#ffffff', 8), i * 14, 4.254, 0.794, 10.231, 1.224)
    f.panel(i * 1.133, 0.183, 2.998, 0.283, 2.102, 0xb9ac96, 8)
    f.box(0x312d2b, i * 0.075, 1.59, 0.345, 0.077, 2.872, 0.099)
    f.box(0xddd2bf, i * 0.294, 1.45, 0.39, 0.047, 1.004, 0.116)
    f.box(0xb82920, i * 5.46, 1.441, 0.303, 6.413, 0.103, 0.05)
  }
  f.box(0x312d2b, 0, 3.02, 0.364, 4.464, 0.237, 0.211)
  for (let i = 0; i < 6; i++)
    f.box(0xb7b2a6, 0, 0.055 - i * 0.014, 0.211 + i * 0.302, 9.83 + i * 0.639, 0.177, 0.314)
}
function petak(f, outline) {
  outline(8.958, 0xb39983, (e, w) => {
    e.panel(0, -0.062, 3.177, 0.067, w, 0xe3c5b7, 24)
    const n = Math.floor(w / 1.411)
    for (let i = 0; i < n; i++) {
      let x = ((i + 0.5) * w) / n - w / 2
      e.panel(x, 3.066, 4.603, 0.076, w / n - 0.065, 0x638191, 8)
      e.box(0x8b8881, x + w / n / 2, 3.86, 0.086, 0.056, 1.568, 0.131)
    }
    e.box(rock, 0, 4.59, 0.067, w, 0.164, 0.26)
    e.box(rock, 0, 8.997, 0.039, w + 0.206, 0.29, 0.282)
    for (let i = 0; i < Math.floor(w / 6.1); i++)
      e.box(0x987568, -w / 2 + 6.1 * i, 6.84, 0.036, 0.032, 4.06, 0.096)
    for (let x of [-w * 0.34, 0, w * 0.34]) {
      e.box(steel, x, 1.436, 0.079, 6.075, 2.944, 0.139)
      for (let j of both) e.box(red, x + 2.654 * j, 1.473, 0.231, 0.81, 2.932, 0.453)
      e.box(red, x, 2.97, 0.135, 6.17, 0.21, 0.598)
      e.sign(label('ՄՈՒՏՔ    •    ENTRANCE', '#8f3329', '#fff0c9', 10), x, 2.705, 0.34, 4.841, 0.393)
    }
  })
  for (let j = 0; j < 2; j++) {
    const face = j ? f.shift(0, -74.34, PI) : f
    for (let i = 0; i < 5; i++) {
      let x = (i - 2) * 3.987
      face.box(rock, x, 10.54, -0.377, 0.114, 3.431, 0.126)
      face.sign(label('ՓԵԹԱԿ'[i], 'rgba(0,0,0,0)', '#ce3025', 0.966), x, 12.223, -0.283, 5.321, 5.253)
    }
  }
}

function komitas(f, outline, level, arch) {
  const apricot = 0xdbab7c
  outline(8.745, apricot, (e, w) => {
    if (Math.hypot(e.x, e.z) < 0.392) return
    if (e.z < -9 && e.z > -24) {
      e.panel(0, 0, 8.7, 0.094, w, 0xeeeae1, 24)
      for (let k = -2; k <= 2; k++) e.window(k * 2.62, 3.9, 6.03, 1.137, 0.184, k, false)
    } else if (e.z < -27) courses(e, w, 8.745, { dy: 3.77 })
  })
  // The museum entry is the short south end. The lower wings peel
  // away on both sides. A taller central arch spans two storeys.
  const front = (x, y, d) => [x, y, d]
  for (let k of both) {
    f.quad(
      [
        front(0, 11.666, 0.015),
        front(k * 12.863, 8.683, 0.015),
        front(0, 8.511, 0.015),
        front(0, 8.511, 0.015),
      ],
      1,
      apricot,
    )
    f.box(apricot, k * 10.75, 4.409, 0.239, 4.211, 8.783, 0.544)
    f.box(0xe4bc93, k * 10.71, 8.54, 0.266, 4.317, 0.355, 0.804)
    f.box(0xf2e4d6, k * 6.391, 10.205, -4.974, 13.46, 0.553, 11.199, -k * 0.229)
    f.box(0xc79a77, k * 6.391, 10.077, 0.724, 13.541, 0.346, 0.236, -k * 0.229)
    for (let i = 0; i < 15; i++) {
      f.box(0xe9e3d9, k * (13.308 + i * 0.414), 3.86 - i * 0.237, -4.989, 0.439, 7.829 - i * 0.476, 8.329)
    }
  }
  for (let x of [-7.113, -4.104, 0, 4.104, 7.113]) {
    const r = x === 0 ? 2.201 : 1.126
    arch(f, x, 0.197, 6.65, r, 0.275, 0xd5a373, 0x382d29)
    f.panel(x, 0.23, 6.57, 0.293, r * 1.91, 0x57483e, 8)
    f.box(0x6f4f38, x, 5.155, 0.331, r * 2, 0.187, 0.21)
    for (const k of both) f.pillar(x + k * (r + 0.272), 0.582, 0.13, 6.569, 0.22, 0xd8ae84)
  }
  f.box(0x885537, 0, 2.548, 0.414, 4.184, 4.889, 0.219)
  f.box(0x2d2426, 0, 1.418, 0.554, 2.283, 2.976, 0.088)
  f.sign(label('ԿՈՄԻՏԱՍ', '#865536', '#f3c387', 6), 0, 3.801, 0.534, 3.234, 0.692)
  for (let j = 0; j < 9; j++) {
    const w = 12.854 + 0.312 * j
    f.box(0xd9cbb7, 0, 0.189 - j * 0.022, 1.003 + j * 0.411, w * 2, 0.397, 0.442)
  }
  const basin = komitasPool.map((p) => museum.local(p.x, p.z))
  for (const [j, a] of basin.entries()) {
    const b = basin[(j + 1) % basin.length]
    const w = Math.hypot(a.x - b.x, a.z - b.z),
      r = -Math.atan2(b.z - a.z, b.x - a.x)
    for (let [y, h, d, tint] of [
      [0.168, 0.354, 0.354, 0xb69c88],
      [0.392, 0.143, 0.458, 0xe8cba9],
    ]) {
      box(tint, (a.x + b.x) / 2, y, (a.z + b.z) / 2, w + 0.17, h, d, null, 0, r)
    }
    const p = [a.x, 0.314, a.z],
      q = [b.x, 0.314, b.z],
      centre = [2.945, 0.314, 18.61]
    f.quad([centre, p, q, centre], 1, 0x368a92)
  }
  cyl(0x93785f, 2.945, 0.541, 18.61, 0.762, 0.51)
  cyl(stone, 2.945, 0.844, 18.61, 1.086, 0.137)
  cyl(0x63b4c3, 2.945, 0.921, 18.61, 0.989, 0.029)
  for (let k of both)
    for (let i = 0; i < 5; i++) {
      const x = k * (4.587 + i * 1.701),
        z = 11.779 + i * 0.785
      cyl(rock, x, 0.341, z, 0.108, 0.731)
      orb(0x38562b, x, 1.191, z, 1.083, 2.34, 1.086)
      orb(0x59733a, x + 0.063, 1.962, z, 0.75, 1.439, 0.78)
    }
}
function maison(f, outline) {
  outline(10.394, 0xecdbbd, (e, w, h) => {
    if (Math.hypot(e.x, e.z) > 0.266) courses(e, w, h, { dy: 3.284 })
  })
  f.panel(0, -0.13, 10.44, 0.076, 5.66, 0xf3e2c3, 24)
  for (let i = 0; i < 27; i++) f.box(0xc7b6a3, 0, 0.411 + i * 0.374, 0.091, 5.629, 0.023, 0.084)
  f.window(1.346, 0.05, 2.581, 1.968, 0.141, 9, false)
  for (let x of [-1.278, 1.278]) {
    const s = x > 0
    for (let j = s ? 0 : 1; j < 2; j++)
      f.window(x, 3.606 + 3.248 * j, 6.024 + 3.248 * j, 1.632, 0.145, j + 7, false)
    if (!s) continue
    const y = 6.48
    f.box(ivory, x, y, 0.482, 2.203, 0.277, 1.055)
    for (let j = -6; j <= 6; j++) f.box(steel, x + j * 0.162, y + 0.651, 0.966, 0.028, 0.965, 0.036)
    f.box(steel, x, y + 1.123, 0.975, 2.163, 0.066, 0.066)
    for (let k of both) f.box(steel, x + k, y + 1.123, 0.505, 0.069, 0.071, 0.949)
  }
  for (let s of both) f.box(ivory, -1.28 + s * 0.578, 10.628, 0.069, 1.336, 0.272, 1.635, -s * 0.442)
  const { x, width, start, n, depth, top } = maisonFlight
  const rise = top / n
  f.box(0xc5b9a7, x, top / 2, start * 0.5, width, top, start)
  f.box(0x362523, x, top + 1.134, 0.201, 1.43, 2.291, 0.173)
  f.panel(x, top + 0.432, top + 2.066, 0.296, 1.112, 0x927761, 10)
  f.box(0xe8d0a7, x + 0.38, top + 0.942, 0.362, 0.063, 0.397, 0.096)
  f.box(0x69574b, x, top + 2.571, 0.707, width + 0.294, 0.136, 1.489)
  for (let j = 0; j < n; j++) {
    const y = top - j * rise,
      z = start + (j + 0.5) * depth
    f.box(0xc5b9a7, x, y / 2, z, width, y, depth + 0.004)
    f.box(0x9f8e79, x, y - 0.035, z + 0.13, width + 0.025, 0.065, 0.042)
    for (let k of both) f.box(steel, x + k * 0.974, y + 0.535, z, 0.036, 1.069, 0.036)
  }
  for (let k of both) {
    for (let h of [0.346, 1.042]) {
      box(
        steel,
        x + k * 0.974,
        (top + rise) * 0.5 + h,
        start + n * 0.5 * depth,
        0.055,
        0.065,
        n * Math.hypot(depth, rise),
        null,
        Math.atan2(rise, depth),
      )
      f.box(steel, x + k * 0.974, top + h, 0.476, 0.055, 0.065, 0.995)
    }
  }
  f.sign(label('MAISON', '#665244', '#ffe1b3', 6), 1.297, 3.014, 0.259, 2.269, 0.414)
}
function suite(f, outline) {
  outline(20.535, 0xb8977f, (e, w, h) => {
    if (w < 3.08) return
    const n = Math.floor(w / 3.338) || 1
    for (let i = 0; i < n; i++) {
      let x = ((i + 0.5) * w) / n - w / 2
      e.box(0x55453f, x - (w / n) * 0.444, 10.397, 0.088, 0.191, 20.33, 0.257)
      e.window(x, 0.164, 3.024, w / n - 0.678, 0.114, 10, false)
      for (let j = 0; j < 5; j++) {
        const y = 3.653 + j * 3.319
        e.window(x, y + 0.618, y + 2.681, Math.min(w / n - 0.591, 2.24), 0.125, j + 2, false)
        e.box(ivory, x, y + 0.116, 0.093, w / n, 0.152, 0.166)
        if (e.z > -14 && Math.abs(e.x) > 5.49) {
          e.box(rock, x, y + 0.193, 0.381, w / n - 0.22, 0.152, 0.729)
          for (let k = -4; k <= 4; k++)
            e.box(steel, x + (k * (w / n - 0.48)) / 8, y + 0.671, 0.669, 0.037, 0.776, 0.041)
          e.box(steel, x, y + 1.068, 0.672, w / n - 0.23, 0.073, 0.076)
        }
      }
    }
  })
  f.box(steel, 0, 3.744, 0.239, 13.47, 1.021, 0.456)
  f.sign(label('SOFIA    SUITE    HOTEL', '#2f2929', '#f7daa6', 10), 0, 3.745, 0.49, 10.371, 1.007)
}
function school(f, outline) {
  outline(8.19, 0xbe866c, (e, w, h) => {
    if (w < 3) return
    courses(e, w, h, { dy: 3.87, start: 0.179, framed: true, band: true })
  })
  f.box(stone, 0, 2.018, 0.217, 5.7, 4.103, 0.531)
  f.box(0x513d35, 0, 1.323, 0.536, 3.716, 2.77, 0.096)
  f.sign(label('ԹԻՎ 39 ԴՊՐՈՑ', '#414760', '#ffedcf', 7), 0, 3.428, 0.559, 4.757, 0.738)
}
const designs = {
  arena: arenaFront,
  press,
  arc: crescent,
  petak,
  sas: court,
  museum: komitas,
  maison,
  sofia: suite,
  school,
}
export const pressBuildings = addresses.map(([key, id, , , x, z, a]) => [id, x, z, a, designs[key]])
