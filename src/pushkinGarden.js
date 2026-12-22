import { hedgeMaterial } from './hedge.js'
import { std, paint, decal, cyl, label, orb, shade, PI } from './engine.js'
import { courtWall, benchWalls } from './abovyanCourt.js'

// The front of the carved stele looks up the cross-path, towards the road.
function stele(root) {
  const { x, z } = courtWall,
    face = root.shift(x, z, -PI / 2)
  const pink = 0xc68369,
    dark = 0x955c48,
    edge = 0xe19c7a
  shade(x, 0, z, 2.14, 1.87)
  face.box(dark, 0, 0.112, 0, 0.75, 0.254, 0.67)
  face.box(pink, 0, 1.197, 0, 0.632, 2.087, 0.426)
  face.panel(0, 0.215, 2.198, 0.221, 0.605, 0xd99b86, 1)
  face.box(dark, 0, 1.779, 0.027, 0.677, 0.12, 0.497)
  face.box(edge, 0, 2.224, 0, 0.69, 0.073, 0.476)
  // Turn a grooved cross-section around the outlet, with darker recesses
  // between the rings. The carved face shares the adjacent stone mesh.
  const profile = [
    [0.258, 0.219],
    [0.241, 0.238],
    [0.214, 0.232],
    [0.203, 0.225],
    [0.179, 0.259],
    [0.164, 0.262],
    [0.132, 0.249],
    [0.107, 0.281],
    [0.092, 0.286],
    [0.063, 0.279],
    [0.045, 0.298],
  ]
  const ring = (i, j) => {
    const a = (j * PI) / 24,
      [r, d] = profile[i]
    return [r * Math.cos(a), 1.026 + r * Math.sin(a), d]
  }
  for (let i = 1; i < profile.length; i++)
    for (let j = 0; j < 48; j++) {
      const tint = profile[i][1] < profile[i - 1][1] ? 0xba7a68 : 0xffc7aa
      face.quad([ring(i - 1, j), ring(i - 1, j + 1), ring(i, j + 1), ring(i, j)], 1, tint, null, 0.85)
    }
  const metal = std(0xab8a59, { roughness: 0.33, metalness: 0.37 })
  for (const [r, d, w] of [
    [0.055, 0.301, 0.028],
    [0.036, 0.344, 0.075],
    [0.042, 0.381, 0.014],
  ])
    cyl(metal, x + d, 1.026, z, r, w, 0, 0, PI / 2)
  cyl(0x282621, x + 0.389, 1.026, z, 0.024, 0.006, 0, 0, PI / 2)
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4
    face.box(dark, 0.126 * Math.cos(a), 1.972 + 0.126 * Math.sin(a), 0.232, 0.11, 0.054, 0.037, a)
  }
  face.box(dark, 0, 0.674, 0.303, 0.661, 0.223, 0.536)
  face.box(pink, 0, 0.779, 0.324, 0.684, 0.059, 0.553)
  face.box(0x675346, 0, 0.808, 0.411, 0.541, 0.011, 0.28)
  const map = paint(384, 192, (c, w, h) => {
    const surface = c.createLinearGradient(0, 0, 0, h)
    surface.addColorStop(0, '#3b4b47')
    surface.addColorStop(0.6, '#607475')
    surface.addColorStop(1, '#313e40')
    c.fillStyle = surface
    c.fillRect(0, 0, w, h)
    for (let j = 0; j < 130; j++) {
      const r = 5 + j * 1.13,
        a = j * 7.62
      c.beginPath()
      c.ellipse(w / 2, h * 0.83, r * 1.3, r * 0.9, 0, a, a + 0.31 + 0.53 * Math.cos(j))
      c.lineWidth = 1.48 + Math.sin(j * 3.41)
      c.strokeStyle = j % 3 ? '#9cc5c7a0' : '#24373885'
      c.stroke()
    }
  })
  decal(std(0xe6fbff, { map, roughness: 0.22 }), x + 0.421, 0.818, z, 0.529, 0.265, PI / 2, -PI / 2)
  const water = std(0xbbe4ef, { roughness: 0.11, emissive: 0x417289, transparent: true, opacity: 0.74 })

  const arc = (t) => 1.03 + 0.273 * t - 0.484 * t * t
  for (let j = 0; j < 9; j++) {
    const a = j / 9,
      b = (j + 1) / 9,
      dy = arc(b) - arc(a),
      dx = 0.124 * (b - a)
    cyl(
      water,
      x + 0.39 + 0.062 * (a + b),
      (arc(a) + arc(b)) * 0.5,
      z,
      0.009,
      Math.hypot(dx, dy) + 0.002,
      0,
      0,
      -Math.atan2(dx, dy),
      null,
      false,
    )
  }
  for (let i = 0; i < 22; i++) {
    const t = i * 2.41,
      r = 0.017 + 0.011 * Math.sin(i * 4.39)
    orb(
      water,
      x + 0.513 + r * Math.cos(t),
      0.824 + 0.014 * (i % 4),
      z + 1.37 * r * Math.sin(t),
      0.006,
      0.009,
      0.007,
      null,
      0,
      t,
      0,
      false,
    )
  }
  for (const { z: v, w, d } of benchWalls) {
    root.box(pink, 0, 0.366, v, 2 * w, 0.16, 2 * d)
    for (const u of [-0.91, 0.91]) root.box(dark, u, 0.161, v, 0.254, 0.347, 0.32)
  }
}
function bush(x, z, h, i, flower = false) {
  const r = 0.51 + 0.12 * Math.cos(i * 6.72)
  shade(x, 0, z, 1.97, 1.93)
  const leaves = hedgeMaterial(true)
  for (let j = 0; j < 3; j++) {
    const angle = i * 1.71 + (j * PI) / 3
    decal(leaves, x, h * (0.578 + 0.045 * Math.cos(i + j)), z, 1.31 * r, h * 1.136, angle)
  }
  for (let k = 0; k < 5; k++) {
    const a = i * 8 + k * 2.4
    const u = x + r * 0.52 * Math.cos(a),
      v = z + r * 0.52 * Math.sin(a)
    decal(
      leaves,
      u,
      h * (0.413 + 0.078 * Math.sin(i + k)),
      v,
      r * 1.14,
      h * (0.809 + 0.093 * Math.sin(i + k)),
      a,
    )
    if (flower && k > 0) {
      const bloom = h * (0.56 + 0.085 * Math.sin(i + k))
      for (let l = 0; l < 3; l++)
        orb(
          l === 2 ? 0xe8836b : 0xc44839,
          u + 0.028 * Math.sin(2 * l),
          bloom + 0.011 * l,
          v + 0.028 * Math.cos(2 * l),
          0.077,
          0.075,
          0.075,
          null,
          0,
          a,
          0,
          false,
        )
    }
  }
}
export function pushkinGarden(f) {
  for (const [y, text] of [
    [4.24, 'ՑՎԻԼԻՆԳ Յ.Ա. ՀԵՆԿԵԼՍ'],
    [3.49, 'ZWILLING J.A. HENCKELS'],
  ]) {
    f.sign(label(text, '#eeeae1', '#202023', 7.8), 0, y, 0.243, 4.79, 0.61)
    f.box(0xc51c26, 2.06, y, 0.266, 0.441, 0.446, 0.04, 0, false)
  }
  stele(f)
  for (let i = 0; i < 9; i++) {
    const z = 11.65 + i * 2.48
    if (i !== 5 && i !== 6) bush(0.297, z, 1.07 + 0.14 * Math.sin(i * 1.3), i)
    bush(4.91, z, 1.02 + 0.2 * Math.sin(i * 2.6), i + 17)
    bush(-5.72, z, 0.81 + 0.29 * Math.sin(i), i + 7, true)
  }
  for (let j = 0; j < 6; j++) bush(-3.95 + j * 0.06, 22.8 + j * 1.1, 0.57, j + 15)
}
