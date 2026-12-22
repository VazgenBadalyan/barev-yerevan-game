import { cyl, orb, mat, label, solid } from './engine.js'

// 48 Hanrapetutyan. The heading follows the short chamfer at the road junction.
// Sweep the stair nosings, letter band and turned balusters round a common centre.
export function tufenkian(f, outline, arch) {
  const tuff = 0x6e6972,
    trim = 0xbe7453,
    copper = 0x965337,
    coal = 0x403b42,
    steel = 0xbcb9ae
  outline(23.65, tuff, (e, w) => {
    e.box(coal, 0, 0.32, 0.04, w, 0.67, 0.18)
    e.box(0x524e54, 0, 4.77, 0.045, w, 0.54, 0.28)
    e.box(trim, 0, 5.11, 0.08, w, 0.16, 0.37)
    if (w > 2.4) {
      const n = Math.max(1, Math.round(w / 3.83))
      for (let j = 0; j < n; j++) {
        const x = w * ((j + 0.5) / n - 0.5),
          span = Math.min((w / n) * 0.52, 1.95)
        if (w > 7) {
          if (j === 0 || j === n - 1) arch(e, x, 0.68, 3.27, span * 0.49, 0.115, 0x514951)
          else e.window(x, 0.75, 4.2, span * 1.21, 0.09, j)
        }
        for (let i = 0; i < 5; i++) {
          const y = 5.9 + 3.54 * i
          e.window(x, y, y + 2.41, span, 0.098, i + j)
          for (let s of [-1, 1])
            e.box(i === 4 ? copper : trim, x + s * (span / 2 + 0.125), y + 1.21, 0.152, 0.107, 2.66, 0.14)
          e.box(trim, x, y + 2.557, 0.138, span + 0.51, 0.158, 0.23)
          e.box(copper, x, y - 0.096, 0.192, span + 0.64, 0.204, 0.36)
          if (w < 6 || (j % 3 === 1 && i % 2 === 1)) {
            e.box(coal, x, y - 0.19, 0.44, span + 0.86, 0.18, 1.038)
            e.box(trim, x, y - 0.079, 0.92, span + 0.91, 0.14, 0.182)
            for (let k = -5; k <= 5; k++)
              e.box(0x362e29, x + (k * (span + 0.62)) / 10, y + 0.463, 0.91, 0.039, 0.91, 0.044)
            e.box(copper, x, y + 0.923, 0.91, span + 0.86, 0.076, 0.106)
          }
        }
      }
    }
    e.cornice(w, 23.6, 0.61, trim)
    e.box(coal, 0, 24.16, -0.12, w, 0.82, 0.33)
    e.box(copper, 0, 24.62, -0.09, w + 0.08, 0.174, 0.49)
  })
  const arc = (a, r = 6.14) => f.shift(Math.sin(a) * r, Math.cos(a) * r - 3.74, -a)
  for (let i = -10; i <= 10; i++) {
    const a = 0.09 * i,
      u = arc(a)
    for (let j = 0; j < 6; j++) {
      const r = 8.18 - j * 0.289
      arc(a, r / 2).box(
        j % 2 ? 0xb9afa3 : 0xb0a599,
        0,
        (j + 1) * 0.064 - 0.061,
        0,
        r * 0.0915,
        (j + 1) * 0.128 + 0.11,
        r,
      )
    }
    u.box(coal, 0, 4.85, -1.86, 0.577, 0.673, 3.83)
    u.box(trim, 0, 5.246, -0.98, 0.596, 0.149, 2.26)
    u.box(copper, 0, 5.383, 0, 0.571, 0.132, 0.38)
    u.box(trim, 0, 6.273, 0, 0.587, 0.135, 0.298)
    for (const k of [-0.14, 0.14]) {
      const [x, z] = u.point(k, 0)
      cyl(trim, x, 5.835, z, 0.054, 0.805)
      orb(0xd58860, x, 5.921, z, 0.173, 0.343, 0.173)
      cyl(copper, x, 5.528, z, 0.085, 0.189)
    }
  }
  const letters = ['TUFENKIAN', 'HISTORIC', 'YEREVAN', 'HOTEL &', 'KHARPERT', 'RESTAURANT']
  for (let j = 0; j < 6; j++)
    arc((j - 2.5) * 0.293).sign(label(letters[j], '#393339', '#fff2d9', 4.8), 0, 4.866, 0.127, 1.835, 0.506)
  for (let a of [-0.842, -0.303, 0.303, 0.842]) {
    const e = arc(a, 5.68)
    const [x, z] = e.point(0, 0)
    solid(x, z, 0.81, 0.81, 0, 4.55)
    e.box(0x8f8581, 0, 0.35, 0, 1.07, 0.834, 1.013)
    cyl(coal, x, 2.67, z, 0.388, 3.89)
    for (let j = 0; j < 11; j++) cyl(j % 3 === 1 ? 0x615860 : 0x554e55, x, 0.978 + j * 0.314, z, 0.429, 0.293)
    for (let y of [0.83, 4.31, 4.45]) cyl(y === 4.45 ? trim : copper, x, y, z, 0.505, 0.153)
    e.box(tuff, 0, 5.8, 0.376, 0.572, 0.856, 0.544)
    e.box(trim, 0, 6.272, 0.376, 0.696, 0.162, 0.673)
  }
  f.box(coal, 0, 2.66, 0.257, 5.07, 4.084, 0.558)
  f.box(mat.glass, 0, 2.624, 0.585, 3.59, 3.8, 0.065)
  // A polished aluminium drum over the curved glass of the revolving door.
  cyl(steel, 0, 3.33, 0.632, 1.316, 0.371)
  cyl(coal, 0, 0.802, 0.632, 1.361, 0.094)
  solid(0, 0.921, 2.71, 1.97, 0, 3.6)
  for (let j = -5; j <= 5; j++) {
    const a = j * 0.278
    const e = f.shift(Math.sin(a) * 1.246, 0.632 + Math.cos(a) * 1.246, -a)
    e.box(mat.glass, 0, 2, 0, 0.353, 2.31, 0.047)
    if (j % 2) e.box(steel, 0, 2, 0.038, 0.052, 2.331, 0.072)
  }
  for (const s of [-1, 1]) {
    f.box(steel, s * 0.581, 1.926, 1.893, 0.039, 0.87, 0.034)
    f.box(mat.bulb, s * 2.04, 2.731, 0.61, 0.126, 0.365, 0.13)
  }
}
