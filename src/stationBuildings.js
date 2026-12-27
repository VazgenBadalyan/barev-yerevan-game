import * as T from 'three'
import { PI, cyl, orb, cone, label, paint, std, mesh, mat, solid } from './engine.js'
import { plazaTower, southSteps } from './stationPlan.js'

const sides = [-1, 1],
  tuff = 0xd7ac86,
  peach = 0xc89978,
  cream = 0xf3dfbd,
  slate = 0x464548,
  iron = 0x302e2c,
  brass = 0xd8b365,
  walnut = 0x70472b
const middle = (j, n, w) => w * ((j + 0.5) / n - 0.5)
const front = (e) => Math.abs(e.z) < 0.131 && Math.cos(e.dir) > 0.997
function plate(f, x, y, z, w, h, words, bg = '#342b29', ink = '#ffeac6') {
  f.box(iron, x, y, z - 0.069, w + 0.11, h + 0.093, 0.14)
  f.sign(label(words, bg, ink, w / h), x, y, z + 0.024, w, h)
}
function letters(f, x, y, z, w, h, words, ink = '#fff9dd') {
  const map = paint(1536, Math.ceil((1536 * h) / w), (c, W, H) => {
    c.font = 'bold ' + Math.round(H * 0.87) + 'px "Noto Sans Armenian", "Inter Variable", sans-serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillStyle = '#342b28'
    c.fillText(words, W / 2 + 3, H * 0.55, W * 0.986)
    c.fillStyle = ink
    c.fillText(words, W / 2, H * 0.51, W * 0.983)
  })
  f.sign(std(0xffffff, { map, alphaTest: 0.42, side: T.DoubleSide }), x, y, z, w, h)
}
function glass(f, x, y, w, h, z, kind = 10, n = 3, colour = slate) {
  f.panel(x, y, y + h, z, w, kind >= 12 ? 0xffe9cf : 0xa3b7c2, kind, 0.794)
  for (let i = 0; i <= n; i++) f.box(colour, x + w * (i / n - 0.5), y + h / 2, z + 0.046, 0.072, h, 0.078)
  for (const k of [0, 0.77, 1]) f.box(colour, x, y + k * h, z + 0.047, w, 0.078, 0.082)
}
function windows(e, w, h, n, trim = tuff) {
  if (w < 2.6) return
  const bays = Math.round(w / 3.81)
  for (let j = 0; j < bays; j++)
    for (let k = 0; k < n; k++) {
      const y = 0.57 + ((h - 0.64) * k) / n
      e.window(
        middle(j, bays, w),
        y + 0.21,
        y + (h - 0.64) / n - 0.516,
        Math.min(1.967, (w / bays) * 0.61),
        0.083,
        7 + j + k,
      )
    }
  e.box(trim, 0, h - 0.304, 0.142, w, 0.285, 0.427)
}
function stoneBox(f, x, y, z, w, h, d, tint) {
  f.box(tint, x, y + h / 2, z, w, h, d)
  f.panel(x, y, y + h, z + d / 2 + 0.016, w, tint, 1)
}
// The main portal has a round-headed steel window behind a recessed arch.
// The two side doors face the same forecourt below lower pitched pediments.
function station(f, outline, q, t) {
  outline(11.23, peach, (e, w, h) => {
    if (!front(e)) windows(e, w, h, 2)
  })
  const gate = (g, r, spring, top, width) => {
    t.arch(g, 0, 0.3, spring, r, 0.136, tuff, 0x38424c)
    g.arch(0, spring, r, 0.23, top, width, 1.31, 'pass', 1.54)
    for (let i = -4; i <= 4; i++) {
      const x = (r * i) / 5,
        h = spring + Math.sqrt(r * r - x * x)
      g.box(cream, x, (h + 0.44) / 2, 0.25, 0.079, h - 0.44, 0.105)
    }
    for (let y = 1.078; y < spring + r; y += 1.05) {
      const a = Math.max(0, y - spring)
      g.box(cream, 0, y, 0.248, 2 * Math.sqrt(r * r - a * a), 0.084, 0.097)
    }
    for (let i = 0; i < 3; i++) glass(g, (i - 1) * 1.726, 0.81, 1.656, 2.99, 0.281, 9, 2, cream)
    for (const k of sides) {
      g.pillar(k * (r + 0.996), 1.82, 0.44, top - 0.386, 0.494, tuff)
      g.box(0x827466, k * (r + 0.996), 0.394, 1.638, 1.67, 0.814, 1.772)
      g.box(iron, k * (r + 1.055), 5.249, 2.308, 0.082, 1.737, 0.073)
      const [a, b] = g.point(k * (r + 1.055), 2.375)
      orb(mat.bulb, a, 6.133, b, 0.415)
    }
  }
  const hall = 14.41
  stoneBox(f, 0, 10.96, -9.75, 23.3, hall - 10.96, 20, peach)
  gate(f, 4.092, 6.881, hall, 22.49)
  f.shift(0, 1.53).cornice(23.24, hall, 1.199, tuff)
  for (let i = -22; i <= 22; i++) f.box(peach, i * 0.491, hall - 0.721, 1.886, 0.238, 0.393, 0.682)
  for (const s of sides) {
    const a = f.shift(s * 28.108, 0)
    const pitch = 4.119
    for (let j = -3; j <= 3; j++) {
      const x = j * pitch
      a.panel(x, 0.187, 9.842, 0.083, pitch, 0x4c4441, 21)
      glass(a, x, 0.638, pitch - 0.39, 7.873, 0.168, j % 2 ? 8 : 10, 3, walnut)
      a.arch(x, 7.342, 1.663, 0.218, 11.153, pitch, 1.016, 'pass', 1.431)
    }
    for (let j = 0; j <= 7; j++) {
      const x = (j - 3.5) * pitch
      a.pillar(x, 1.65, 0.362, 7.365, 0.423, tuff)
      a.box(0x8d7465, x, 0.418, 1.424, 1.218, 0.77, 1.491)
    }
    a.box(tuff, 0, 10.162, 1.552, 33.612, 0.29, 0.563)
    a.cornice(33.317, 11.21, 0.71, tuff)
    a.box(0x947365, 0, 0.23, 0.961, 34, 0.48, 1.94)
    letters(a, 0, 12.308, 0.802, 24.01, 1.439, s < 0 ? 'ԵՐԵՎԱՆ    •    ЕРЕВАН' : 'Ե Ր Ե Վ Ա Ն     YEREVAN')
    const wing = f.shift(s * 50.89, 0)
    gate(wing, 3.757, 5.411, 11.737, 15.61)
    t.pediment(wing.shift(0, 1.39), 16.345, 11.226, 3.026, tuff)
    wing.box(0x8b725f, 0, 0.318, 1.336, 13.56, 0.616, 2.94)
    wing.box(peach, 0, 0.169, 2.613, 13.67, 0.319, 0.724)
  }
  // The square is open to the sky between the piers of the lantern.
  stoneBox(f, 0, 14.54, -5.33, 15.24, 3.618, 12.14, tuff)
  const upper = f.shift(0, 0.746)
  upper.cornice(15.628, 18.143, 0.847, tuff)
  f.box(0x947660, 0, 18.18, -5.63, 13.92, 0.51, 12.428)
  for (let i = 0; i < 4; i++) {
    const side = f.shift(0, -5.615, (i * PI) / 2).shift(0, 5.612)
    for (let j = -2; j <= 2; j++)
      side.arch(j * 2.254, 23.342, 0.796, 18.46, 25.17, 2.254, 0.782, 'pass', 0.376)
    for (let j = -2.5; j <= 2.5; j++) side.pillar(j * 2.254, 0.412, 18.42, 23.29, 0.249, tuff)
    side.cornice(11.759, 25.24, 0.73, tuff)
  }
  f.box(peach, 0, 25.559, -5.615, 11.542, 0.37, 11.542)
  cyl(tuff, 0, 26.182, -5.615, 2.718, 1.154)
  for (let j = 0; j < 10; j++) {
    const g = f.shift(0, -5.615, (j * PI) / 5).shift(0, 1.744)
    g.arch(0, 29.266, 0.39, 26.621, 30.197, 1.174, 0.496, 'pass')
  }
  cyl(peach, 0, 30.287, -5.615, 2.101, 0.562)
  cone(tuff, 0, 31.177, -5.615, 2.23, 1.424)
  const gold = std(0xe4b85e, { roughness: 0.286, metalness: 0.498 })
  mesh(new T.CylinderGeometry(0.13, 0.783, 16.7, 6), gold, 0, 39.826, -5.615)
  mesh(new T.TorusGeometry(0.697, 0.08, 7, 30), gold, 0, 48.844, -5.615)
  for (let i = 0; i < 8; i++) f.box(brass, 0, 48.844, -5.615, 0.074, 1.937, 0.066, (i * PI) / 8)
  orb(gold, 0, 48.844, -5.615, 0.697)
}

// Two opposing suspended slabs share a ridge, but have different spans.
// Build the underside too, since players see the ribs from the pavement.
function rossia(f, outline, q, t) {
  // Muted strips of glass and panels in three rows on the wings, dark slats with red ones
  // only on the tower, after "Rossia Mall, Yerevan.jpg" (Armineaghayan, CC BY-SA 4.0, 2016).
  const strips = [0x4c5459, 0x8f989a, 0x30373b, 0xadb1ae, 0x5d676b, 0x747c7e, 0x39434a, 0xa98a7e, 0x868e8d, 0x434c51, 0xb9bab4]
  const slats = [0x26282b, 0x7f2b30, 0x34373a, 0x26282b, 0x77797a, 0x2d3033, 0x8d2f34]
  outline(7.46, 0xb0a18b, (e, w) => {
    if (w < 1.99) return
    const n = Math.max(1, Math.round(w / 5.2))
    for (let i = 0; i < n; i++) {
      const a = middle(i, n, w)
      glass(e, a, 0.321, w / n - 0.138, 3.417, 0.116, 12 + (i % 8), 3)
      glass(e, a, 4.281, w / n - 0.273, 2.677, 0.077, 7 + (i % 5), 2)
    }
    e.box(slate, 0, 4.03, 0.274, w, 0.381, 0.69)
    if (e.z < -62) {
      const m = Math.ceil(w / 0.995)
      for (let i = 0; i < m; i++) {
        const x = middle(i, m, w)
        for (let j = 0; j < 3; j++) e.box(strips[(i * 5 + j * 4 + Math.floor(i / 7)) % 11], x + (j % 2) * 0.35, 7.05 + j * 5.72, 0.018, w / m - 0.025, 5.6, 0.231 + ((i + j) % 3) * 0.02)
        if (i % 8 === 3) glass(e, x, 5.02, w / m - 0.096, 17.556, 0.152, 8, 1)
      }
      e.box(0xa9adab, 0, 22.75, 0.09, w, 2.75, 0.26)
      for (const y of [9.91, 15.63]) e.box(slate, 0, y, 0.142, w, 0.119, 0.16)
      e.box(0xb5b9b8, 0, 24.316, 0.161, w, 0.728, 0.332)
    }
  })
  // Street elevation of the adjoining retail block, set back along Tigran Mets.
  const g = f.shift(-15.843, -93.25, PI / 2 - 0.007)
  // The tower stands taller than the wings and in front of them.
  g.box(0x2b2d30, 0, 17.2, -1.6, 11.6, 27.6, 5.2)
  g.box(0x1f2123, 0, 31.15, -1.6, 12, 0.34, 5.6)
  for (let k = -11; k <= 11; k++) g.box(slats[(k + 77) % 7], k * 0.51, 17.3, 1.06, k % 3 ? 0.2 : 0.3, 27.2, 0.22)
  for (const s of sides) for (let k = -4; k <= 4; k++) g.box(slats[(k + 14) % 7], s * 5.86, 17.3, -1.6 + k * 0.55, 0.16, 27.2, 0.24)
  plate(g, 0, 24.9, 1.4, 9.2, 2.1, 'ROSSIA    MALL', '#8f2730', '#f4efe6')
  g.box(0x1d1f21, 0, 16.4, 1.22, 8.6, 4.6, 0.2)
  plate(g, 0, 16.4, 1.42, 7.4, 1.75, 'ՌՈՍՍԻԱ', '#1d1f21', '#d9d4ca')
  // The entrance to the right of it: a pale frame around dark glass
  for (const x of [8.6, 22.1]) g.box(0xa9aaa5, x, 6.3, 3.4, 1.1, 12, 6.4)
  g.box(0xa9aaa5, 15.35, 12.35, 3.4, 14.6, 1.5, 6.4)
  glass(g, 15.35, 6.1, 12.4, 5.5, 5.2, 9, 6)
  for (const x of [9.6, 10.2, 10.9]) g.box(x > 10 ? 0x7f2b30 : 0xc9c6be, x, 8.8, 5.6, 0.42, 5.6, 0.3)
  for (const s of sides) {
    const x = 15.31 * s
    g.box(0xb3b4ae, x, 5.057, 2.17, 14.01, 0.718, 5.839)
    g.box(0x8a8c88, x, 4.761, 4.977, 14.206, 0.411, 0.422)
    for (let j = -7; j <= 7; j++) g.box(0xbfc0c2, x + j * 0.861, 5.622, 3.238, 0.351, 0.886, 6.432)
    glass(g, x, 0.18, 11.41, 4.361, 0.395, 15, 8)
  }
  f.box(0x8c8a88, 15.9, 24.029, -94.354, 62.479, 0.383, 60.87)
  f.box(0x61534d, 15.3, 15.76, -63.734, 60.57, 16.91, 0.623)
  // The split in the original roof is visible above the shops from Agatangeghos.
  for (const s of sides) {
    const width = s === 1 ? 50.38 : 45.05
    const point = (u, v, top) => [
      17.28 + s * (0.817 + u * width),
      top ? 30.913 - 27.18 * u + 19.28 * u * u + 1.127 * (1 - v) : 7.646 + 11.82 * u ** 3,
      4.31 - 65.61 * v,
    ]
    for (let j = 0; j < 25; j++) {
      const a = j / 25,
        b = (j + 1) / 25
      for (const k of [0, 1]) {
        const strip = [point(a, k, 0), point(b, k, 0), point(b, k, 1), point(a, k, 1)]
        f.quad(strip, 21, j % 2 ? 0xcdc6ba : 0xc5beb2, null, 0.915)
        const first = strip[0],
          end = strip[3],
          dy = end[1] - first[1]
        f.box(0x9e8b78, first[0], first[1] + dy / 2, first[2] + (k ? -0.047 : 0.047), 0.062, dy, 0.091)
        for (const n of [0, 1]) {
          const [x, y, z] = point(a, k, n),
            [X, Y] = point(b, k, n)
          f.box(
            0xd8d2c6,
            (x + X) / 2,
            (y + Y) / 2,
            z,
            Math.hypot(X - x, Y - y) + 0.087,
            0.436,
            0.597,
            Math.atan2(Y - y, X - x),
          )
        }
      }
      for (const level of [0, 1])
        f.quad(
          [point(a, 0, level), point(b, 0, level), point(b, 1, level), point(a, 1, level)],
          21,
          level ? (j % 2 ? 0x9fa4a7 : 0x999ea1) : 0xd6d8d8,
        )
      const [x, y] = point(a, 0, 0),
        [X, Y] = point(b, 0, 0)
      for (let k = 0; k <= 16; k++)
        f.box(
          0xd0d1ce,
          (x + X) / 2,
          (y + Y) / 2 - 0.257,
          4.162 - 4.087 * k,
          Math.hypot(X - x, Y - y) + 0.096,
          0.647,
          0.393,
          Math.atan2(Y - y, X - x),
        )
    }
    for (const u of [0, 1]) {
      f.quad([point(u, 0, 0), point(u, 0, 1), point(u, 1, 1), point(u, 1, 0)], 21, 0xc2bbaf)
      const [x, y, z] = point(u, 0, 0)
      f.box(0xa38c73, x, y - 0.147, z - 32.81, 0.34, 0.723, 65.91)
    }
  }
  f.box(slate, 17.28, 17.13, -26.271, 2.96, 25.28, 59.92)
  plate(f, 17.28, 5.227, 4.151, 15.266, 1.786, 'ՌՈՍՍԻԱ    /    ROSSIA')
  f.box(0x3c3f41, 17.28, 4.338, 2.351, 15.874, 0.31, 3.823)
  for (const j of sides) f.box(0x958b80, 17.28 + 7.37 * j, 2.216, 3.949, 0.341, 4.292, 0.423)
}
function fruit(f, x, z, colour, extra) {
  const gold = 0xd5a444
  f.box(walnut, x, 0.497, z, 2.98, 0.871, 1.045)
  f.box(0x402f22, x, 0.893, z, 3.073, 0.102, 1.081)
  for (let i = -2; i <= 2; i++) {
    const a = x + 0.584 * i
    f.box(gold, a, 0.99, z, 0.557, 0.14, 0.928)
    for (let j = 0; j < 15; j++) {
      const [u, v] = f.point(
        a + 0.157 * ((j % 3) - 1) + 0.015 * Math.cos(j),
        z + (Math.floor(j / 3) - 2) * 0.161,
      )
      orb((j + 10 * i) % 3 === 0 ? extra : colour, u, 1.13 + Math.sin(j * 43) * 0.041, v, 0.184, 0.167, 0.216)
    }
  }
  for (let j = 0; j < 12; j++)
    f.box(j % 2 ? 0xf7d58b : 0x8c2a2a, x + (j - 5.5) * 0.269, 2.654, z, 0.272, 0.123, 1.852)
  for (const s of sides) f.box(iron, x + s * 1.427, 1.756, z - 0.443, 0.056, 1.853, 0.069)
  solid(x, z, 3, 1.056, 0, 1.284)
}
// What stands on the large flat roof of the market hall: rows of ridge lights, vents and
// the huts over the stairs. No open photo shows the roof, their number is a guess.
function hallRoof(f, ring, y) {
  let area = 0,
    best = [0, null]
  ring.forEach(([x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length],
      l = Math.hypot(u - x, v - z)
    area += x * v - u * z
    if (l > best[0]) best = [l, [x, z, (u - x) / l, (v - z) / l]]
  })
  const [length, [x0, z0, dx, dz]] = best,
    s = area > 0 ? 1 : -1
  // u runs along the longest side, v away from it into the house.
  const at = (u, v) => [x0 + dx * u - s * dz * v, z0 + dz * u + s * dx * v]
  const inside = (u, v) => {
    const [x, z] = at(u, v)
    let hit = false
    ring.forEach(([a, b], i) => {
      const [c, d] = ring[(i + 1) % ring.length]
      if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) hit = !hit
    })
    return hit
  }
  const fits = (u, v, a, b) => [-a, 0, a].every((i) => [-b, b].every((j) => inside(u + i, v + j)))
  const q = (points, tint, shade = 1) =>
    f.quad(points.map(([u, h, v]) => { const [x, z] = at(u, v); return [x, y + h, z] }), 21, tint, null, shade)
  const block = (u, v, a, b, h, tint, lid) => {
    const c = [[-a, -b], [a, -b], [a, b], [-a, b]].map(([i, j]) => [u + i, v + j])
    c.forEach((p, i) => { const r = c[(i + 1) % 4]; q([[p[0], 0, p[1]], [r[0], 0, r[1]], [r[0], h, r[1]], [p[0], h, p[1]]], tint, i % 2 ? 0.86 : 1) })
    q(c.map(([i, j]) => [i, h, j]), lid)
  }
  const step = 19
  for (let row = 0, v = 11; v < 90; v += 13, row++)
    for (let i = 0; (i + 1) * step < length; i++) {
      const u = (i + 0.5) * step + (length % step) / 2
      if (!fits(u, v, 7.6, 3)) continue
      if ((i * 5 + row * 3) % 11 === 4) {
        block(u, v, 2.1, 1.7, 2.5, 0xa49a8c, 0x6d6a66)
        continue
      }
      // Two panes that lean against each other on a low curb
      for (const k of [-1, 1]) {
        q([[u - 7, 0, v + k * 1.6], [u + 7, 0, v + k * 1.6], [u + 7, 0.5, v + k * 1.6], [u - 7, 0.5, v + k * 1.6]], 0xa9a49b)
        q([[u - 7, 0.5, v + k * 1.6], [u + 7, 0.5, v + k * 1.6], [u + 7, 1.45, v], [u - 7, 1.45, v]], (i + row) % 3 ? 0x8fa3ab : 0x7d939d)
        q([[u + 7 * k, 0, v - 1.6], [u + 7 * k, 0, v + 1.6], [u + 7 * k, 0.5, v + 1.6], [u + 7 * k, 0.5, v - 1.6]], 0xa9a49b)
        q([[u + 7 * k, 0.5, v - 1.6], [u + 7 * k, 0.5, v + 1.6], [u + 7 * k, 1.45, v], [u + 7 * k, 1.45, v]], 0x8b8a86)
      }
      if (fits(u, v + 5.5, 2, 1)) block(u + ((i * 7) % 5) - 2, v + 5.4, 0.55, 0.55, 0.9, 0xb2b0aa, 0x8a8c8c)
    }
}
function gum(f, outline, q, t) {
  const ring = []
  outline(9.48, 0x93826c, (e, w) => {
    ring.push(e.point(-w / 2, 0))
    const n = Math.round(w / 5.1)
    for (let i = 0; i < n; i++) {
      const x = middle(i, n, w)
      glass(e, x, 0.451, w / n - 0.197, 3.223, 0.135, 12 + (i % 7), 3, 0xdad1bb)
      glass(e, x, 4.879, w / n - 0.326, 3.333, 0.106, 7 + (i % 4), 2, 0x857f75)
      e.box(0x938271, x - w / n / 2, 4.34, 0.303, 0.363, 8.89, 0.834)
    }
    for (let j = 0; j <= 7; j++)
      e.box(j % 2 ? 0x4c5153 : 0x676665, 0, 8.657 + j * 0.137, 1.23, w, 0.153, 3.492)
    e.box(iron, 0, 8.434, 1.356, w, 0.292, 3.712)
  })
  if (ring.length > 2) hallRoof(f, ring, 9.5)
  // A shallow blue elliptical canopy over the main doors.
  const path = (a, y, d = 1) => [7.414 * Math.cos(a) * d, y, 0.34 + 4.541 * Math.sin(a) * d]
  for (let j = 0; j < 28; j++) {
    const a = (j * PI) / 28,
      b = ((j + 1) * PI) / 28
    for (const [y, height, col] of [
      [4.342, 0.758, 0x144482],
      [4.283, 0.088, 0x293346],
      [5.117, 0.131, 0x4978ad],
    ])
      f.quad([path(a, y), path(b, y), path(b, y + height), path(a, y + height)], 21, col)
    for (const y of [4.332, 5.1]) f.quad([path(a, y), path(b, y), path(b, y, 0), path(a, y, 0)], 21, 0x263456)
  }
  letters(f, 0, 5.78, 4.785, 11.88, 0.915, 'ARMENIAN MARKET', '#e44745')
  letters(f, 0, 6.96, 0.644, 10.192, 1.029, 'ԳՈՒՄԻ ՇՈՒԿԱ')
  f.box(0x443f38, 0, 2.641, 0.361, 14.51, 3.57, 0.152)
  for (let i = -3; i <= 3; i++) glass(f, 2.022 * i, 0.743, 2.007, 3.468, 0.519, i === 0 ? 9 : 13, 2, cream)
  for (const s of sides)
    for (let i = 0; i < 3; i++) {
      const x = (9.65 + i * 3.392) * s
      fruit(f, x, 1.487, [0xf6a333, 0x8b2717, 0xc58744][i], [0x86412b, 0xec753c, 0x452617][i])
      if (!i)
        plate(
          f,
          x,
          2.693,
          2.432,
          3.22,
          0.448,
          s < 0 ? 'ՉԻՐ  ·  DRIED FRUIT' : 'ՆՈՒՌ  ·  POMEGRANATE',
          '#803936',
        )
    }
}
function market(f, outline) {
  outline(8.8, 0xb78066, (e, w) => {
    const n = Math.max(1, Math.round(w / 4.38))
    for (let j = 0; j < n; j++) {
      const x = middle(j, n, w)
      glass(e, x, 0.176, w / n - 0.26, 3.147, 0.134, 12 + (j % 4), 3)
      glass(e, x, 4.322, w / n - 0.474, 3.383, 0.169, 8, 4)
    }
    e.box(0x36463c, 0, 8.467, 0.089, w, 0.421, 1.146)
  })
  plate(f, 0, 4.93, 0.637, 17.834, 1.214, 'ԿԱՅԱՐԱՆԻ ՇՈՒԿԱ  •  KAYARAN', '#294939')
  for (let j = -2; j <= 2; j++)
    fruit(f, 3.37 * j, 1.26, [0x82952f, 0xaf3224, 0xf0a43b, 0x7c2328, 0x787f35][j + 2], 0xb8352d)
}

// A pale stone surround and a deep vertical ribbon of dark blue glazing.
function central(f, outline, q, t) {
  const travertine = 0xe5d2b6
  outline(q.height, travertine, (e, w, h) => {
    if (!front(e)) windows(e, w, h, 6)
  })
  f.panel(0, 0.12, 4.26, 0.09, 44.28, 0x914f3e, 0)
  for (let j = -4; j <= 4; j++) {
    const x = j * 4.83
    if (j) {
      glass(f, x, 0.35, 3.916, 3.481, 0.216, 9, 3)
      for (let k = 0; k < 5; k++)
        for (const s of sides)
          f.window(x + s * 1.031, 4.757 + k * 3.038, 6.804 + k * 3.038, 1.459, 0.187, k + j + 6, false)
      for (const s of sides) stoneBox(f, x + s * 2.195, 4.11, 0.202, 0.437, 15.61, 0.544, travertine)
    } else {
      glass(f, 0, 0.06, 4.633, 3.5, 0.391, 8, 4, brass)
      f.panel(0, 4.172, 19.254, 0.17, 4.794, 0x5587b6, 21)
      for (let k = 0; k < 5; k++) glass(f, 0, 4.19 + 3.009 * k, 4.781, 2.924, 0.211, 10, 3, iron)
    }
  }
  f.box(travertine, 0, 19.668, 0.35, 44.417, 1.183, 1.145)
  stoneBox(f, 0, 3.743, 1.576, 10.59, 1.682, 3.445, travertine)
  letters(f, 0, 4.953, 3.365, 8.827, 0.607, 'ԱՆԻ ՍԵՆԹՐԱԼ ԻՆՆ', '#ad8544')
  letters(f, 0, 4.269, 3.365, 8.571, 0.647, 'ANI  CENTRAL  INN', '#a77d42')
  for (const s of sides) {
    glass(f, s * 4.068, 0.067, 2.331, 3.486, 0.501, 9, 2)
    f.box(0x814f42, s * 3.032, 1.89, 0.52, 0.696, 3.744, 1.082)
    for (let i = 0; i < 2; i++) {
      const x = (2.538 + i * 1.666) * s
      cyl(0x999c9d, x, 6.57, 2.97, 0.036, 2.352)
      for (let j = 0; j < 3; j++)
        f.box(
          (i ? [0x782443, brass, 0x782443] : [0xc62532, 0x28478d, 0xf79525])[j],
          x + 0.56,
          7.564 - j * 0.206,
          2.97,
          1.142,
          0.213,
          0.04,
          -0.115,
        )
    }
  }
}
// A continuous turquoise curtain wall, including a few open transoms.
function curtain(e, w, lo, hi, colour, bar, open = false) {
  if (w < 1.13) return
  const nx = Math.ceil(w / 2.14),
    ny = Math.ceil((hi - lo) / 2.326)
  const a = w / nx,
    b = (hi - lo) / ny
  e.panel(0, lo, hi, 0.118, w, colour, 21)
  for (let i = 0; i < nx; i++) {
    const x = middle(i, nx, w)
    e.panel(x, lo, hi, 0.145, a - 0.052, i % 5 === 2 ? 0x45746f : 0x43716e, 21, 0.874)
    e.box(bar, x - a / 2, (lo + hi) / 2, 0.185, 0.079, hi - lo, 0.139)
    if (open && i % 4 === 2) {
      const y = lo + b * (2 + ((i * 7) % Math.max(1, ny - 4)))
      e.quad(
        [
          [x - 0.685, y - 0.954, 0.584],
          [x + 0.685, y - 0.954, 0.584],
          [x + 0.685, y, 0.218],
          [x - 0.685, y, 0.218],
        ],
        21,
        0xa2c8cc,
      )
      e.box(iron, x, y - 0.945, 0.494, 1.422, 0.074, 0.23)
    }
  }
  for (let j = 0; j <= ny; j++) e.box(bar, 0, lo + j * b, 0.187, w, 0.065, 0.154)
}
function tashir(f, outline, q) {
  const steel = 0x284341
  outline(q.height, 0xcdcebb, (e, w, h) => {
    if (w < 1.23) return
    curtain(e, w, 3.76, 20.63, 0x2b6e67, steel, true)
    for (let j = 0, n = Math.ceil(w / 4.86); j < n; j++)
      glass(e, middle(j, n, w), 0.12, w / n - 0.09, 3.619, 0.193, 13 + (j % 6), 3, steel)
    e.box(cream, 0, 20.72, 0.575, w, 0.332, 1.538)
    if (front(e)) {
      for (const s of sides) {
        e.box(iron, s * 13.631, 3.827, 0.293, 3.38, 7.697, 0.816)
        e.box(0xede1c6, s * (w / 2 - 0.496), 11.48, 0.39, 1.032, 22.911, 0.905)
      }
    } else windows(e, w, 3.587, 1)
  })
  for (let i = -5; i <= 5; i++) {
    f.pillar(i * 5.434, 0.713, 20.73, 23.186, 0.258, 0xd5c8b1)
    if (Math.abs(i) < 5) glass(f, i * 5.434, 20.886, 4.912, 2.134, 0.174, 9, 4)
  }
  f.box(0xece3d4, 0, 23.23, 1.105, 61.751, 0.564, 3.244)
  for (const [i, name] of ['TASHIR', 'Տ Ա Շ Ի Ր', 'ТАШИР'].entries())
    letters(
      f,
      (i - 1) * 18.611,
      24.423,
      2.437,
      i === 1 ? 12.53 : 9.64,
      i === 1 ? 2.396 : 1.647,
      name,
      '#3c8c47',
    )
  f.box(0x282832, 0, 5.841, 0.388, 22.862, 3.675, 0.612)
  glass(f, 0, 4.483, 21.164, 2.411, 0.766, 10, 11)
  f.box(0x332e30, 0, 3.944, 2.276, 25.084, 0.592, 5.066)
  for (let j = -2; j <= 2; j++) glass(f, j * 3.532, 0.063, 3.479, 3.586, 0.398, 9, 4)
  plate(f, 0, 3.927, 4.877, 8.439, 0.828, 'ՏԱՇԻՐ    TASHIR', '#273d31')
}
function shirak(f, outline, q, t) {
  const dark = 0x634338,
    sand = 0xb5987a
  outline(q.height, dark, (e, w, h) => {
    if (w < 19) {
      const n = Math.round(w / 1.49)
      for (let j = 0; j < n; j++)
        for (let k = 0; k < 12; k++) {
          const seed = (j * 3 + k * 7) % 11
          const y = 4.12 + k * 3.49
          e.box(
            [0x827472, 0x493632, 0x6c554c, 0x544644, 0x94857b][seed % 5],
            middle(j, n, w),
            y + 1.743,
            0.03,
            w / n - 0.05,
            3.446,
            0.15 + seed * 0.024,
          )
        }
      glass(e, 0, 0.264, w - 0.37, 3.477, 0.166, 10, 7)
      return
    }
    for (let j = 0; j < 9; j++) glass(e, middle(j, 9, w), 0.11, w / 9 - 0.09, 3.93, 0.187, 9, 2)
    for (let k = 0; k < 12; k++) {
      const y = 4.098 + k * 3.47
      e.panel(0, y, y + 3.437, 0.041, w, dark, 21)
      for (let j = 0; j < 10; j++) {
        const x = middle(j, 10, w)
        glass(e, x, y + 0.177, w / 10 - 0.316, 2.696, 0.145, k % 3 === 1 ? 8 : 9, 2, dark)
        e.box(0x584135, x - w / 20, y + 1.671, 0.356, 0.227, 3.341, 0.882)
      }
      e.box(dark, 0, y + 0.088, 0.625, w, 0.289, 1.449)
      e.panel(0, y + 0.132, y + 1.091, 1.248, w, k % 3 === 2 ? 0x835c4b : sand, 1)
      for (let j = 0; j < 40; j++) e.box(dark, middle(j, 40, w), y + 0.636, 1.335, 0.067, 0.922, 0.087)
      e.box(iron, 0, y + 1.14, 1.317, w, 0.083, 0.167)
    }
    e.box(dark, 0, h - 0.157, 0.433, w + 0.437, 0.841, 2.21)
  })
  // The external lift wraps the narrow end, with a rounded glazed nose.
  const lift = f.shift(-16.953, -2.784, PI / 2)
  const metal = 0xe4e0db
  for (let j = 0; j < 12; j++) {
    const a = ((j + 0.5) * PI) / 12 - PI / 2
    const e = lift.shift(0, 2.218, a).shift(0, 2.05)
    e.panel(0, 0.168, 39.84, 0.012, 0.572, 0x32434e, 21)
    e.box(metal, -0.271, 19.948, 0.027, 0.059, 39.843, 0.081)
    for (let k = 0; k < 6; k++) e.box(metal, 0, 4.821 + k * 6.751, 0.03, 0.619, 0.267, 0.428)
  }
  const [x, z] = lift.point(0, 2.218)
  cyl(metal, x, 39.826, z, 2.421, 0.291)
  for (const s of sides) lift.box(0x323e47, s * 2.031, 19.836, 1.116, 0.164, 39.69, 2.248)
  f.box(iron, 0, 3.697, 1.618, 13.94, 0.53, 3.866)
  plate(f, 0, 3.724, 3.646, 10.184, 0.807, 'ՇԻՐԱԿ    •    HOTEL  SHIRAK', '#4a3126')
  letters(f, 3.718, 47.66, 0.869, 17.17, 3.731, 'Շ Ի Ր Ա Կ')
}
function elite(f, outline, q) {
  const pale = 0xe6d7c5,
    sea = 0x206a69
  outline(q.height, 0xa88168, (e, w, h) => {
    if (w < 1.6) return
    const n = Math.max(1, Math.round(w / 4.89))
    for (let j = 0; j < n; j++) {
      const x = middle(j, n, w)
      glass(e, x, 0.191, w / n - 0.482, 4.178, 0.114, 14 + (j % 6), 3)
      for (let k = 0; k < 2; k++) glass(e, x, 5.058 + k * 4.279, w / n - 1.061, 3.223, 0.086, 10, 3, iron)
      e.box(0x705143, x - w / (2 * n), 7.123, 0.113, 0.386, h, 0.438)
    }
    for (const y of [4.674, 9.04, 13.756]) e.box(0x74523d, 0, y, 0.147, w, 0.358, 0.438)
  })
  outline(
    55.9,
    pale,
    (e, w, h) => {
      if (w < 2.2) return
      curtain(e, w, 3.721, 51.71, sea, 0x1b3733)
      for (let k = 0; k < 13; k++) {
        const y = 4.265 + k * 3.652
        e.box(0x2d6862, 0, y, 0.24, w, 0.838, 0.39)
        e.box(iron, 0, y - 0.489, 0.313, w, 0.141, 0.246)
      }
      for (const s of sides) e.box(pale, s * (w / 2 - 0.518), 29.194, 0.291, 1.056, 53.158, 0.788)
      e.box(pale, 0, 51.902, 0.491, w, 1.031, 1.15)
      e.box(0x84bbc0, 0, 54.041, 0.017, w - 0.939, 2.732, 0.231)
      e.box(pale, 0, 55.832, 0.471, w, 0.553, 1.262)
    },
    plazaTower,
  )
  glass(f, 0, 0.045, 7.952, 4.036, 0.41, 10, 6)
  f.box(iron, 0, 4.306, 1.537, 10.205, 0.399, 3.411)
  plate(f, 0, 4.367, 3.296, 9.323, 0.85, 'ELITE  PLAZA', '#221f22', '#ecc579')
}

function mher(f, outline, q, t) {
  const stone = 0x554335,
    black = 0x372d29,
    lime = 0x9f8367
  outline(q.height, stone, (e, w, h) => {
    if (Math.cos(e.dir) < 0.98) {
      windows(e, w, h, 2, lime)
      return
    }
    for (let j = 0; j < 18; j++)
      e.box(j % 3 === 0 ? 0x715849 : stone, 0, 0.316 + j * 0.481, 0.085, w, 0.458, 0.142)
    for (const s of sides) e.box(0x483329, s * (w / 2 - 0.285), 4.38, 0.17, 0.56, 8.998, 0.411)
    if (w < 7) {
      t.arch(e, 0, 0, 2.876, 1.357, 0.241, black)
      t.portal(e, 0, 0.034, 2.876, 1.356, 0.266, walnut, false)
      t.arch(e, 0, 5.347, 7.036, 1.096, 0.203, lime)
      t.rail(e, 0, 5.287, 0.664, 3.171)
      e.box(stone, 0, 5.136, 0.289, 3.563, 0.391, 1.096)
    }
    e.cornice(w, 9.238, 0.829, lime)
  })
  for (let j = -1; j <= 1; j++) {
    const x = 3.647 * j
    t.arch(f, x, 4.887, 6.846, 0.971, 0.398, 0x806650, 0x413b37)
    glass(f, x, 4.898, 1.826, 1.928, 0.449, 8, 2, 0x988269)
    for (const s of sides) f.pillar(x + s * 1.364, 0.535, 4.57, 8.305, 0.183, lime)
    glass(f, x, 0.487, 2.232, 2.899, 0.246, j === 0 ? 10 : 8, 2, black)
    t.rail(f, x, 4.742, 0.835, 2.33)
  }
  f.box(black, 0, 4.299, 0.438, 14.912, 0.451, 1.242)
  for (let j = -10; j <= 10; j++) f.box(lime, j * 0.671, 8.682, 0.307, 0.333, 0.512, 0.666)
  plate(f, 0, 4.183, 1.102, 9.441, 0.744, 'ՄՀԵՐ ՄԿՐՏՉՅԱՆ ԱՐՏԻՍՏԱԿԱՆ ԹԱՏՐՈՆ', '#422e27')
  for (const s of sides) {
    const x = s * 5.944
    plate(f, x, 2.393, 0.565, 1.727, 2.67, s > 0 ? 'Մ Հ Ե Ր' : 'Թ Ա Տ Ր Ո Ն', s > 0 ? '#913529' : '#322825')
    f.box(brass, x, 3.789, 0.51, 1.73, 0.084, 0.184)
  }
}

function aspu(f, outline, q, t) {
  const stone = 0x59504a,
    grey = 0x94867b,
    dark = 0x443935
  outline(q.height, stone, (e, w, h) => {
    if (!front(e)) {
      windows(e, w, h, 3, grey)
      return
    }
    for (let k = 0; k < 29; k++) e.box(k % 4 ? stone : 0x645651, 0, 0.281 + 0.557 * k, 0.01, w, 0.532, 0.144)
    for (const y of [4.358, 9.348, 15.269, 16.196]) e.box(dark, 0, y, 0.137, w, 0.241, 0.619)
    for (const s of sides)
      for (let j = 0; j < 3; j++) {
        const x = s * (7.828 + j * 3.393)
        for (let k = 0; k < 3; k++) {
          const y = k * 4.931 + 0.81
          e.window(x, y, y + (k ? 3.069 : 2.462), 1.636, 0.186, 7 + j + k)
          e.box(grey, x, y - 0.168, 0.14, 2.379, 0.195, 0.522)
          if (k) e.box(0x837362, x, y + 3.366, 0.121, 2.394, 0.237, 0.43)
        }
      }
    e.cornice(w, 16.537, 0.649, grey)
  })
  stoneBox(f, 0, 0.027, -1.68, 11.426, 19.283, 5.065, stone)
  const g = f.shift(0, 0.929)
  for (let k = 0; k < 31; k++)
    g.box(k % 3 ? stone : 0x675c51, 0, 0.312 + 0.606 * k, 0.021, 11.431, 0.579, 0.142)
  for (const y of [4.341, 11.426, 17.555, 19.192]) g.box(dark, 0, y, 0.189, 11.898, 0.314, 0.582)
  for (const j of [-1, 0, 1]) {
    const x = j * 3.291
    t.arch(g, x, 5.107, 8.212, 1.019, 0.188, grey, 0x42474d)
    glass(g, x, 5.116, 1.972, 3.089, 0.225, 8, 3, cream)
    for (const s of sides) t.arch(g, x + s * 0.684, 12.653, 15.183, 0.486, 0.223, grey, 0x8c9da7)
    if (j) glass(g, x, 1.006, 1.407, 2.012, 0.216, 9, 2, cream)
  }
  g.box(grey, 0, 4.567, 0.503, 11.516, 0.392, 1.594)
  t.rail(g, 0, 4.801, 1.199, 10.631)
  g.box(walnut, 0, 1.787, 0.138, 2.492, 3.562, 0.331)
  for (let j = -1; j <= 1; j += 2)
    for (let k = 0; k < 3; k++) g.box(0x824f2b, j * 0.566, 0.68 + k * 1.067, 0.354, 1.012, 0.857, 0.153)
  plate(g, 0, 3.849, 0.674, 6.272, 0.684, 'ՄԱՆԿԱՎԱՐԺԱԿԱՆ ՀԱՄԱԼՍԱՐԱՆ')
  g.cornice(11.777, 19.386, 0.839, grey)
  t.tricolor(g, 0, 22.46, -2.447, 2.547)
}

// Recessed central entrance and two projecting wings on the office footprint.
function rail(f, outline, q, t) {
  const wall = 0xcd9c84
  outline(q.height, wall, (e, w, h) => {
    if (front(e)) return
    windows(e, w, h, 4, wall)
    if (Math.cos(e.dir) < 0.98) return
    for (const y of [0.617, 4.204, 15.173]) e.box(cream, 0, y, 0.12, w, 0.264, 0.468)
    e.cornice(w, 15.946, 0.424, wall)
    for (const s of sides) {
      e.box(tuff, s * (w / 2 - 0.37), 7.321, 0.188, 0.718, 14.674, 0.496)
    }
  })
  for (let j = -2; j <= 2; j++) {
    const x = j * 2.853
    t.arch(f, x, 0.493, 2.964, 0.953, 0.121, tuff)
    if (!j) t.portal(f, x, 0.673, 2.963, 0.946, 0.181, walnut, false)
    for (let k = 0; k < 3; k++) f.window(x, 5.067 + k * 3.466, 7.505 + k * 3.466, 1.791, 0.148, j + k + 5)
  }
  for (let j = -2.5; j < 3; j++) {
    f.pillar(j * 2.851, 0.598, 4.667, 15.14, 0.291, tuff)
  }
  f.cornice(15.211, 15.788, 0.722, cream)
  f.box(0x775746, 0, 4.51, 0.442, 15.012, 0.831, 1.135)
  plate(f, 0, 4.466, 1.087, 12.12, 0.907, 'ՀԱՐԱՎԿՈՎԿԱՍՅԱՆ  ԵՐԿԱԹՈՒՂԻ')
  t.tricolor(f, 0, 19.197, -1.27, 2.286)
}
const drawBuilding = { station, rossia, gum, market, central, tashir, shirak, elite, mher, rail, aspu }
export function southDraw(q, tools) {
  return (f, outline) => {
    drawBuilding[q.key](f, outline, q, tools)
    const steps = southSteps.find((s) => s[0] === q.x && s[1] === q.z)
    if (steps) tools.flight(f, ...steps.slice(3))
  }
}
export { letters, plate, glass, windows, stoneBox }
