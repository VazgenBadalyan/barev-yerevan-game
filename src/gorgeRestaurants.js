import { frame } from './sites.js'
import { diningRow } from './argishtiPlan.js'
import { label, orb, cyl, tree, vegetation, paint, std, shade } from './engine.js'
const pair = [-1, 1],
  silver = 0x978e83,
  steel = 0x343435,
  bronze = 0xb48d52,
  cream = 0xf4e1c3
export function restaurantModels(arch, portal) {
  return diningRow.map(([id, name, hy, x, z, angle, h]) => [
    id,
    x,
    z,
    angle,
    (f, outline) => {
      const stone = id === 1515048103
      const wall = stone ? 0x94867b : id === 15780165 ? 0xe6cfac : 0xb78764
      outline(h, wall, (e, w) => {
        if (Math.abs(e.x) < 0.22 && Math.abs(e.z) < 0.22) return
        if (w < 2.4) return
        const levels = stone ? 2 : Math.round(h / 3.48)
        const n = Math.max(1, Math.floor(w / (stone ? 4.365 : 3.363)))
        if (stone) {
          e.panel(0, -0.39, h, 0.027, w, wall, 22)
          for (let k = 0; k < Math.floor(w / 1.19); k++)
            e.box(wall, (k + 0.5 - Math.floor(w / 1.19) / 2) * 1.19, h + 0.31, 0.02, 0.699, 0.72, 0.484)
        }
        for (let i = 0; i < n; i++) {
          const x = w * ((i + 0.5) / n - 0.5)
          for (let j = 0; j < levels; j++) {
            const y = (h * j) / levels
            if (stone)
              arch(e, x, y + 0.784, y + 2.411, Math.min((w / n) * 0.277, 0.955), 0.096, 0xb9a798, 0x38353b)
            else
              e.window(
                x,
                y + 0.744,
                y + h / levels - 0.411,
                Math.min((w / n) * 0.61, 2.333),
                0.055,
                i + 21 * j,
                false,
              )
          }
        }
      })
      if (stone || id === 1515001066) courtyard(f, stone, frame(x - 6000, z + 3000, angle))
      if (stone) castle(f, arch, portal)
      else if (id === 1515001066) parvana(f, h)
      else if (id === 15780165) versal(f, h)
      else port(f, h)
    },
  ])
}
function courtyard(f, stone, site) {
  const width = stone ? 18 : 19
  const d = stone ? 24 : 24.5
  f.box(0x9d8874, 0, -0.171, d / 2 - 0.28, width * 2, 0.519, d + 0.56)
  for (let [a, b, tint] of [
    [-width, -2.46, 0xc2b299],
    [-2.46, -2.338, 0x755746],
    [-2.338, 2.338, 0xe3cfb3],
    [2.338, 2.46, 0x755746],
    [2.46, width, 0xc2b299],
  ]) {
    f.quad(
      [
        [a, 0.098, 0],
        [b, 0.098, 0],
        [b, 0.098, d],
        [a, 0.098, d],
      ],
      1,
      tint,
      [
        [a / 5, 0],
        [b / 5, 0],
        [b / 5, d / 5],
        [a / 5, d / 5],
      ],
    )
  }
  for (let s of pair) {
    for (let [x, z, h] of [
      [9.772, 4.408, 10.227],
      [13.924, 9.92, 8.339],
      [7.491, 16.314, 6.782],
      [16.827, 20.03, 12.167],
    ]) {
      tree(s * x, 0.115, z, h, 1)
      vegetation.at(-1).userData.site = site.world(s * x, z)
    }
    for (let j = 0; j < 3; j++) {
      const x = s * 3.971,
        z = 5.19 + j * 6.116
      shade(x, 0.097, z, 2.284, 2.284)
      cyl(0x83482e, x, 0.446, z, 0.479, 0.742)
      cyl(0xad6943, x, 0.756, z, 0.531, 0.174)
      orb(0x405b2c, x, 1.288, z, 0.628, 0.783, 0.593)
      orb(0x4a6a31, x, 2.009, z, 0.421, 0.724, 0.415)
    }
    if (stone) {
      const x = s * 9.073,
        z = 10.574
      cyl(0x8c765f, x, 0.189, z, 3.821, 0.278)
      cyl(0xd7c5aa, x, 0.298, z, 3.906, 0.139)
      cyl(0x367a7b, x, 0.385, z, 3.543, 0.051)
      cyl(0xb09b7f, x, 0.923, z, 0.304, 1.061)
      cyl(0xe8cda8, x, 1.513, z, 1.073, 0.183)
      orb(0x9accce, x, 1.641, z, 0.834, 0.096, 0.828)
    }
  }
}
function castle(f, arch, portal) {
  const rock = 0xab9882,
    roof = 0x51746b
  f.panel(0, -0.44, 8.68, 0.032, 11.05, rock, 22)
  arch(f, 0, 0, 2.93, 1.65, 0.113, rock)
  portal(f, 0, 0.064, 2.93, 1.65, 0.181, 0x473220, false)
  for (let s of pair) {
    const tx = s * 4.037
    f.box(rock, tx, 4.84, -0.407, 2.65, 10.12, 2.71)
    for (let j = 0; j < 4; j++) {
      const a = (j * Math.PI) / 2
      const e = f.shift(tx - 1.365 * Math.sin(a), -0.404 + 1.365 * Math.cos(a), a)
      e.panel(0, -0.244, 9.98, 0.016, 2.77, rock, 22)
      e.box(0x7c715e, 0, 8.311, 0.057, 2.94, 0.195, 0.257)
      for (let x of [-0.43, 0.43]) arch(e, x, 8.678, 9.328, 0.168, 0.069, rock)
      if (j === 0) for (let y of [1.45, 4.64]) arch(e, 0, y, y + 1.614, 0.322, 0.079, rock)
      const tip = [0, 13.213, -1.365]
      e.quad([[-1.572, 9.924, 0.209], [1.572, 9.924, 0.209], tip, tip], 21, roof, null, 0.75)
      e.box(0x374849, 0, 9.896, 0.198, 3.168, 0.134, 0.307)
    }
    cyl(bronze, tx, 13.43, -0.404, 0.045, 0.952)
    orb(bronze, tx, 13.861, -0.404, 0.124)
  }
  f.box(0x472e22, 0, 7.32, 0.131, 5.82, 2.672, 0.23)
  for (let i = -8; i <= 8; i++) f.box(0x6f4833, i * 0.316, 7.34, 0.263, 0.053, 2.549, 0.111)
  for (let s of pair) {
    const a = [3.154 * s, 8.63, 0.48],
      b = [0, 11.27, 0.48]
    f.quad([a, b, [0, 8.63, 0.48], [0, 8.63, 0.48]], 21, 0x53352a)
    f.quad([a, b, [0, 11.27, -6.124], [3.154 * s, 8.63, -6.124]], 21, roof)
    f.box(0x85543b, 1.566 * s, 9.95, 0.525, 4.13, 0.211, 0.179, -s * 0.696)
  }
  orb(cream, 0, 9.317, 0.517, 0.582, 0.582, 0.097)
  f.box(steel, 0, 9.317, 0.641, 0.087, 1.091, 0.067)
  f.box(steel, 0, 9.317, 0.641, 1.091, 0.087, 0.067)
  f.sign(label('MONTE CRISTO', '#38231e', '#f6cb87', 6.44), 0, 5.559, 0.143, 4.93, 0.763)
  for (let s of pair) {
    f.box(bronze, 2.178 * s, 2.893, 0.28, 0.074, 1.071, 0.208)
    f.box(0xffd88c, 2.178 * s, 3.227, 0.439, 0.251, 0.519, 0.308)
  }
}
function glass(f, w, h, n, levels, palette) {
  for (let j = 0; j < levels; j++) {
    const y = (j * h) / levels
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5 - n / 2) * w) / n
      const tint = palette[(i * 7 + j * 3) % palette.length]
      f.panel(x, y - 0.09, y + h / levels, 0.132, w / n, tint, 21)
      if (!j) f.panel(x, 0.215, 2.968, 0.16, w / n, 0xbab095, 6 + (i % 6), 0.75)
      f.box(steel, x - w / n / 2, y + h / (2 * levels), 0.202, 0.077, h / levels, 0.086)
    }
    f.box(silver, 0, y, 0.222, w, 0.085, 0.084)
  }
  const mirror = paint(768, 192, (c, w, h) => {
    let g = c.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#e4edfd')
    g.addColorStop(0.71, '#73929c')
    g.addColorStop(1, '#2c4142')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 900; i++) {
      let x = (i * 67) % w,
        y = 108 + Math.sin(x * 0.032) * 21 + Math.cos(x * 0.01) * 33 + Math.sin(i * 0.627) * 32
      c.fillStyle = i % 2 ? '#132c2480' : '#173c2ebb'
      c.beginPath()
      c.arc(x, y, 3 + (i % 14), 0, Math.PI * 2)
      c.fill()
    }
  })
  f.sign(
    std(0xffffff, { map: mirror, transparent: true, opacity: 0.29, depthWrite: false }),
    0,
    (h + 2.98) / 2,
    0.162,
    w,
    h - 2.98,
  )
  for (let x of [-1.333, 0, 1.333]) f.box(silver, x, 1.6, 0.288, 0.087, 3.315, 0.122)
  for (let s of pair) {
    f.panel(s * 0.66, 0.052, 3.136, 0.246, 1.307, 0xd1c0a4, 14)
    f.box(0xdadad1, s * 0.173, 1.394, 0.326, 0.049, 0.784, 0.085)
  }
}
function parvana(f, h) {
  glass(f, 28.09, 8.29, 12, 3, [0x184b38, 0x143a31, 0x2e5442, 0x1e4b42])
  for (let s of pair) {
    f.panel(14.903 * s, -0.157, h, 0.238, 1.726, 0xab8056, 22)
    for (let i = 0; i < 2; i++) f.box(0xe1dfd0, s * 7.75, 8.821 + 1.182 * i, 0.186, 15.614, 1.143, 0.224)
  }
  f.box(bronze, 0, 9.351, 0.326, 31.411, 0.092, 0.087)
  f.sign(label('ՓԱՐՎԱՆԱ', '#e5e1da', '#b32c1b', 5.47), 0, 9.892, 0.372, 6.592, 1.258)
  f.box(steel, 0, 3.159, 0.416, 5.498, 0.157, 0.654)
}
function versal(f, h) {
  const stone = 0xe9ceb7
  glass(f, 17.8, 5.6, 13, 3, [0x4691a7, 0x4986a6, 0x4883a7, 0x45859f])
  f.box(stone, 0, 6.342, 0.195, 20.42, 1.784, 0.323)
  f.sign(
    label('V E R S A L     •     R E S T A U R A N T', '#cdb59b', '#ffedb3', 12),
    0,
    6.22,
    0.382,
    9.61,
    0.793,
  )
  for (let s of pair) {
    f.box(stone, s * 9.54, 3.621, 0.42, 1.392, h, 0.739)
    f.box(cream, s * 9.54, 6.923, 0.35, 1.766, 0.418, 1.116)
    for (let x of [1.981, 2.545]) f.pillar(x * s, 1.657, 0, 4.08, 0.154, 0x554130)
  }
  f.box(0x3d312f, 0, 4.133, 1.082, 5.763, 0.197, 2.36)
  for (let i = -7; i <= 7; i++) f.box(bronze, i * 0.373, 4.316, 2.228, 0.173, 0.273, 0.17)
  f.box(stone, 0, 7.651, 0.052, 2.407, 1.539, 0.631)
  f.sign(label('V', '#554531', '#ffe5af', 1), 0, 7.68, 0.414, 1.167, 1.167)
  orb(0xcda74e, 0, 8.902, 0.022, 1.079, 0.947, 1.053)
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    orb(0x374251, 0.773 * Math.sin(a), 8.911, 0.022 + 0.773 * Math.cos(a), 0.318, 0.837, 0.326)
  }
}
function port(f, h) {
  const green = 0x294542
  for (let i = -3; i <= 3; i++) {
    for (let j = 0; j < 4; j++) {
      if (!i && !j) continue
      const y = j * 3.365
      f.panel(i * 3.322, y + 0.434, y + 3.23, 0.084, 3.01, 0xb7cbca, 7 + ((j + 4) % 5))
      f.box(green, i * 3.322, y + 0.352, 0.115, 3.331, 0.282, 0.269)
    }
    f.box(0x714535, i * 3.322 - 1.628, h / 2, 0.085, 0.242, h, 0.282)
  }
  f.box(green, 0, 3.907, 0.37, 7.178, 1.116, 0.593)
  f.sign(label('PORT   88', '#213632', '#f5c775', 5.13), 0, 3.89, 0.692, 5.36, 1.015)
  f.panel(0, 0, 3.447, 0.115, 2.932, 0xffdeb3, 13)
  f.box(green, 0, 3.228, 0.933, 5.363, 0.22, 1.993)
  for (let j = -2; j <= 2; j++) f.box(0xf7da99, j * 1.038, 3.072, 1.597, 0.182, 0.12, 0.182)
  for (let s of pair) f.box(green, s * 2.494, 1.48, 1.574, 0.136, 3.347, 0.133)
}
