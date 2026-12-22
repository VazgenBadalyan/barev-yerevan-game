import { scene, PI, box, cyl, orb, mat, shade, paint, std, flat, mesh } from './engine.js'
import * as T from 'three'
import {
  standAt,
  church,
  hilltop,
  porchRise as floor,
  lowerSteps,
  candlestands,
  pews,
  doorSteps,
} from './cathedralPlan.js'
import { elevation } from './elevation.js'
const both = [-1, 1],
  cream = 0xefd29e,
  light = 0xffdfad,
  trim = 0xd4b684,
  brass = 0xcca359,
  shadow = 0x937857,
  dark = 0x393233
function stone(f, x, lo, hi, z, w, d, t = cream) {
  f.box(t, x, (lo + hi) * 0.5, z, w, hi - lo, d)
  f.panel(x, lo, hi, z + d / 2 + 0.006, w, t, 1, 0.97)
}
// Open arches have a curved inner surface and matching front and back.
// Separate reveals give the portal a series of deep stepped shadows.
function vault(f, x, z, base, spring, top, r, depth, width, tint = cream) {
  const left = width / 2 - r
  for (const k of both) {
    stone(f, x + k * (r + left * 0.5), base, top, z - depth * 0.5, left, depth, tint)
    f.box(shadow, x + k * (r + 0.005), (base + spring) / 2, z - depth / 2, 0.021, spring - base, depth)
  }
  const curve = (a, d) => [x + r * Math.cos(a), spring + r * Math.sin(a), z - d]
  for (let i = 0; i < 32; i++) {
    const a = (i * PI) / 32,
      b = ((i + 1) * PI) / 32
    for (const d of [0, depth]) {
      const p = curve(a, d),
        q = curve(b, d)
      f.quad([p, [p[0], top, p[2]], [q[0], top, q[2]], q], 1, tint)
    }
    f.quad([curve(a, 0), curve(b, 0), curve(b, depth), curve(a, depth)], 1, shadow, null, 0.56)
  }
}
function gable(f, height, width, rise, length) {
  for (const side of both) {
    const x = side * width * 0.5
    f.quad(
      [
        [x, height, 0.15],
        [x, height, -length],
        [0, height + rise, -length],
        [0, height + rise, 0.15],
      ],
      1,
      trim,
    )
    f.box(cream, x, height, -length * 0.5, 0.54, 0.52, length + 0.6)
  }
  for (const e of [f, f.shift(0, -length, PI)]) {
    e.quad(
      [
        [-width / 2, height - 0.05, 0],
        [width / 2, height - 0.05, 0],
        [0, height + rise, 0],
        [0, height + rise, 0],
      ],
      1,
      cream,
    )
    for (const s of both)
      e.box(
        light,
        (s * width) / 4,
        height + rise * 0.5,
        0.067,
        Math.hypot(width / 2, rise),
        0.265,
        0.379,
        -s * Math.atan2(rise, width / 2),
      )
  }
}
function lantern(f, n, r, base, lights, cap, cross) {
  const width = 2 * r * Math.tan(PI / n),
    h = base + lights
  for (let k = 0; k < n; k++) {
    const a = ((2 * k + 1) * PI) / n,
      e = f.shift(-Math.sin(a) * r, Math.cos(a) * r, a)
    stone(e, 0, base - 3.75, base, 0, width, 0.49)
    e.panel(0, base, h, -0.92, width * 1.36, 0x483927, 21)
    for (const side of both) {
      const x = side * width * 0.5
      stone(e, x * 0.68, base, h, -0.24, width * 0.33, 1.01)
      e.box(light, x * 0.455, (base + h) * 0.5, 0.28, width * 0.09, lights, 0.21)
      const pts = [
        [0, h + width * 0.47, 0.02],
        [x, h, 0.02],
        [0, h + cap, -r],
      ]
      e.quad([pts[0], pts[1], pts[2], pts[2]], 1, side < 0 ? cream : trim)
      for (let j = 0; j < 3; j++)
        e.box(
          j === 1 ? trim : light,
          x / 2,
          h + width * 0.235 - j * 0.175,
          0.18 - j * 0.089,
          width * 0.71,
          0.18,
          0.51,
          -side * 0.759,
        )
    }
    e.quad(
      [
        [-width / 2, h, 0],
        [width / 2, h, 0],
        [0, h + width * 0.47, 0],
        [0, h + width * 0.47, 0],
      ],
      1,
      cream,
    )
    e.box(trim, 0, h - 0.378, -0.11, width + 0.2, 0.77, 1.17)
    e.box(light, 0, base, -0.2, width + 0.09, 0.23, 0.93)
  }
  cross(f, h + cap - 0.12, r > 9 ? 3.3 : 2.13)
}
function facade(f, { cross, arch, portal }) {
  for (const s of both) {
    const x = s * 7.47
    vault(f, x, 0.035, floor, 5.61, 8.21, 1.985, 9.61, 5.79)
    vault(f, x, 0.035, 8.21, 16.03, 19.97, 2.126, 9.61, 5.79)
    f.box(cream, x, 8.58, -3.74, 5.78, 0.79, 7.542)
    f.box(0xb38f65, x, 8.92, -0.214, 5.79, 0.157, 0.56)
    stone(f, x, 8.86, 18.4, -7.96, 5.46, 0.56, trim)
    arch(f, x, 9.11, 14.85, 1.367, -7.639, shadow)
    // Chapels and their projecting cross-shaped windows
    const e = f.shift(s * 19.53, -10.66)
    stone(e, 0, -1.8, 15.48, -12, 18.53, 22.84)
    stone(e, 0, -1.35, 18.95, 0.16, 6.56, 2.05)
    gable(e.shift(0, -0.52), 15.49, 18.9, 4.58, 23.17)
    lantern(e.shift(0, -10.5), 8, 5.3, 18.96, 5.13, 5.24, cross)
    arch(e, 0, 0.22, 2.76, 1.54, 1.215, light)
    portal(e, 0, 0.17, 2.63, 1.27, 1.29)
    for (let i = 0; i < 3; i++) e.box(trim, 0, 0.15 - i * 0.055, 1.5 + i * 0.32, 4, 0.14, 0.45)
    e.panel(0, 4.92, 11.72, 1.22, 1.09, 0x403530, 21)
    for (const k of both) {
      e.box(light, k * 1.129, 10.41, 1.363, 1.21, 6.18, 0.44)
      e.box(trim, k * 2.079, 12.02, 1.3, 1.09, 1.72, 0.239)
      for (let j = 0; j < 2; j++) {
        const u = k * (4.59 + j * 2.22)
        arch(e, u, 1.33, 4.68, 0.555, -0.49, trim)
        arch(e, u, 8.83, 12.75, 0.616, -0.49, trim)
      }
    }
    e.box(cream, 0, 13.71, 1.39, 2.94, 2.38, 0.51)
    const wall = e.shift(s * 9.33, -11.98, (-s * PI) / 2)
    wall.panel(0, 0, 15.5, 0, 22.68, cream)
    for (const u of [-8, -4, 0, 4, 8]) arch(wall, u, 3.67, 11.11, 1.17, 0.076, trim)
  }
  // Three nested archivolts and the twin bell openings.
  for (let j = 0; j < 4; j++)
    vault(
      f,
      0,
      0.87 - j * 0.561,
      floor,
      9.32,
      19.98,
      4.124 - 0.497 * j,
      j === 3 ? 8.86 : 0.556,
      9.21,
      j % 2 ? 0xeaca94 : light,
    )
  stone(f, 0, 18.96, 22.48, -3.8, 7.32, 7.69)
  for (const s of both) {
    vault(f, s * 1.057, 0.112, 22.44, 25.42, 27.08, 0.717, 7.83, 2.109)
    stone(f, s * 2.87, 22.45, 27.09, -3.77, 1.528, 7.754)
    cyl(0x4c463e, s * 1.057, 24.28, -0.53, 0.39, 0.913)
    cyl(0x504439, s * 1.057, 23.77, -0.53, 0.52, 0.15)
    cyl(dark, s * 1.057, 25.07, -0.53, 0.046, 0.983)
    for (let j = 0; j < 4; j++)
      f.box(trim, s * (1.38 + 0.509 * j), 19.597 + j * 0.449, 0.91, 0.16, 2.45, 0.21)
  }
  f.box(light, 0, 28.372, -1.25, 0.69, 2.77, 0.84)
  f.box(light, 0, 28.935, -1.25, 2.139, 0.612, 0.84)
}
// The central vessel and its lower side aisles share a clear central walk.
function shell(f, { arch, cross }) {
  const east = f.shift(0, -91.06, PI)
  stone(east, 0, -2, 23.82, -0.39, 50.54, 1.24)
  stone(east, 0, -2, 19.43, 3.13, 17.57, 6.76)
  for (const x of [-20, -15, -10, 10, 15, 20]) arch(east, x, 7.24, 18.15, 1.37, 0.33)
  cross(east.shift(0, 6.72), 7.86, 7)
  for (const s of both) {
    stone(f, s * 17.89, -1, 23.8, -37.55, 15.47, 1.27)
    const e = f.shift(s * 25.4, -64, (-s * PI) / 2)
    stone(e, 0, -2.48, 23.8, -0.15, 54, 0.99)
    stone(e, 0, -2, 24.08, 2.72, 17.97, 5.58)
    gable(e.shift(0, 5.47), 24.09, 18.16, 7.15, 11.39)
    for (const x of [-23, -18, -13, 13, 18, 23]) arch(e, x, 6.23, 17.2, 1.63, 0.397, trim)
    for (const x of [-5.63, -3, 0, 3, 5.63]) arch(e, x, 5.22, 16.53, 0.78, 5.582)
    const n = f.shift(s * 10.02, -23.25, (-s * PI) / 2)
    stone(n, 0, -1, 19.94, 0, 28.17, 0.76)
    for (let j = -2; j <= 2; j++) arch(n, j * 4.92, 4.96, 14.62, 1.13, 0.398)
  }
  gable(f.shift(0, -9.1), 19.93, 20.86, 2.61, 28.27)
  gable(f.shift(0, -36.96), 23.76, 51.16, 7.61, 54.16)
  // Roof panels leave the interior lantern and high crossing visible below.
  for (const s of both) f.box(cream, s * 12.88, 23.69, -64, 25.69, 0.4, 54.32)
  lantern(f.shift(0, -63.94), 12, 12.13, 34.17, 7.7, 13.34, cross)
}
const votives = []
export function candleAt(p) {
  const votive = votives[standAt(p)]
  return votive && !votive.visible ? votive : null
}
export function animateVotives(t) {
  for (const [i, v] of votives.entries())
    if (v.visible) {
      const pulse = Math.sin(8.45 * t + i) * 0.071 + Math.cos(t * 21 + i) * 0.054
      v.scale.y = 1 + pulse
      v.rotation.z = pulse * 0.51
    }
}
function sanctuary(f, { arch, rosette }) {
  const walnut = 0x8d4b27,
    honey = 0xd09352,
    gold = std(0xcb9a41, { metalness: 0.46, roughness: 0.35, emissive: 0x382006 })
  const glow = flat(0xfff2c4)
  const tile = std(0xf8ddc5, { roughness: 0.26, metalness: 0.14, map: mat.floor.map })
  const vellum = std(0xffddab, { emissive: 0x583f1c })
  const glass = flat(0xffedca)
  const runner = paint(512, 512, (c) => {
    c.fillStyle = '#90351f'
    c.fillRect(0, 0, 512, 512)
    for (const x of [9, 42, 57, 455, 470, 503]) {
      c.fillStyle = '#e8b567'
      c.fillRect(x, 0, 4, 512)
    }
    function star(x, y, r, a, b) {
      c.save()
      c.translate(x, y)
      c.rotate(Math.PI / 4)
      for (let j = 0; j < 4; j++) {
        c.fillStyle = j % 2 ? b : a
        for (let i = 0; i < 2; i++) {
          c.fillRect(-r, -r, 2 * r, 2 * r)
          c.rotate(PI / 4)
        }
        r *= 0.78
      }
      c.restore()
    }
    for (const x of [28, 484]) for (let i = 0; i < 16; i++) star(x, i * 32 + 16, 9.8, '#e7ad67', '#391e25')
    for (const x of [95, 417]) for (let i = 0; i < 6; i++) star(x, i * 85.333 + 43, 16, '#c68d44', '#67201a')
    for (const y of [128, 384]) star(256, y, 84, '#b86f3f', '#682622')
  })
  runner.wrapT = T.RepeatWrapping
  runner.repeat.y = 14
  const rug = std(0xfff9eb, { map: runner, roughness: 0.94 })
  box(tile, 0, floor - 0.156, -14.25, 20.66, 0.31, 49.42)
  box(tile, 0, floor - 0.156, -64, 50.12, 0.31, 52.14)
  box(rug, 0, floor + 0.008, -44.34, 3.92, 0.012, 68.44)
  for (const s of both) {
    f.box(0x342622, s * 2.21, 4.673, -9.938, 0.24, 4.65, 1.706)
    f.box(brass, s * 2.067, 4.673, -9.938, 0.08, 4.419, 1.524)
    for (let j = 0; j < 6; j++) f.box(walnut, s * 2.008, 2.85 + j * 0.71, -9.938, 0.05, 0.62, 1.408)
    f.box(0x613c29, s * 6.289, 5.09, -9.71, 8.11, 5.38, 0.811)
    f.box(shadow, s * 2.48, 5.09, -9.076, 0.47, 5.44, 0.54)
    for (let j = 0; j < 7; j++) {
      const u = s * (3.25 + j * 0.965)
      f.box(walnut, u, 5.08, -9.278, 0.825, 4.862, 0.14)
      for (const y of [3.937, 6.106]) f.box(honey, u, y, -9.169, 0.072, 1.283, 0.074)
    }
  }
  stone(f, 0, 7.24, 18, -9.81, 20.27, 0.67, trim)
  vault(f, 0, -9.03, 7.22, 7.27, 14.5, 2.66, 0.451, 6.73)
  arch(f, 0, 7.26, 7.28, 2.61, -9.085, shadow, 0x3c3027)
  // High arcade along the west gallery, with clustered votive candles.
  for (const s of both) {
    const n = f.shift(s * 9.6, -24.37, (s * PI) / 2)
    for (let j = -2; j <= 2; j++) {
      const x = j * 5.36
      n.box(cream, x - 2.53, 8.164, 0.281, 0.423, 11.76, 0.584)
      arch(n, x, 4.36, 9.302, 1.61, 0.04, light, 0xe7c187)
      n.box(0x764e31, x, 6.33, 0.184, 0.14, 2.366, 0.18)
      n.box(0x764e31, x, 6.72, 0.184, 1.304, 0.155, 0.18)
      for (const k of both) n.box(vellum, x + k * 1.221, 6.89, 0.111, 0.08, 4.82, 0.12)
    }
  }
  votives.length = 0
  const flame = new T.SphereGeometry(1, 12, 8)
  const wax = std(0xffcb66)
  const ember = flat(0xffaa2f, {
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  for (const [x, z] of candlestands) {
    const extra = x - Math.sign(x) * 0.94
    cyl(wax, extra, 3.825, z + 0.314, 0.036, 0.525)
    cyl(0x594739, extra, 4.106, z + 0.314, 0.011, 0.042)
    const wick = new T.Group()
    scene.add(wick)
    wick.position.set(extra, 4.164, z + 0.314)
    const centre = mesh(flame, glow, 0, 0, 0, false, wick)
    centre.scale.set(0.044, 0.105, 0.044)
    mesh(flame, ember, 0, 0.024, 0, false, wick).scale.set(0.101, 0.242, 0.101)
    wick.visible = false
    votives.push(wick)
    box(0x8c806e, x, 2.91, z, 2.38, 0.99, 0.851)
    box(0x54402a, x, 3.481, z, 2.53, 0.166, 0.962)
    box(0xd4b582, x, 3.57, z, 2.33, 0.03, 0.781)
    for (let i = 0; i < 28; i++) {
      if (i >= 20 && Math.abs(x + ((i % 10) - 4.5) * 0.221 - extra) < 0.186) continue
      const h = 0.113 + 0.267 * (0.5 + 0.5 * Math.sin(i * 48.22 + x))
      const u = x + ((i % 10) - 4.5) * 0.221,
        v = z + 0.24 * (Math.floor(i / 10) - 1)
      cyl(0xf5b440, u, 3.57 + h * 0.5, v, 0.021, h)
      orb(glow, u, 3.616 + h, v, 0.04, 0.115, 0.04)
    }
  }
  for (const z of [-11, -19, -27, -35]) vault(f, 0, z, floor, 9.36, 19.84, 9.08, 0.84, 19.48, light)
  for (const z of [-15, -23, -31]) pendant(z, 6.29, 0.49, 19)
  vault(f, 0, -36.85, floor, 12.7, 23.87, 9.35, 1.12, 20.9)
  const archTint = 0xe1c598
  for (const s of both) {
    const e = f.shift(24.632 * s, -64, (s * PI) / 2)
    for (let i = -5; i <= 5; i++) {
      const x = i * 4.44
      e.box(archTint, x, 6.136, 0.083, 4.487, 7.6, 0.19)
      arch(e, x, 3.89, 8.126, 1.567, 0.225, light, 0xa48969)
      e.box(cream, x, 5.63, 0.242, 2.976, 3.97, 0.18)
      e.box(0xb9a484, x, 5.65, 0.33, 2.25, 3.55, 0.11)
      e.box(0xedd6ad, x, 5.65, 0.383, 2.05, 3.42, 0.081)
      rosette(e, x, 7.92, 0.489, 0.452)
      for (const side of both) {
        e.box(0xd6b380, x + side * 1.569, 5.666, 0.53, 0.296, 4.484, 0.469)
        for (const y of [3.488, 7.85]) e.box(light, x + side * 1.569, y, 0.54, 0.438, 0.244, 0.551)
      }
      e.box(light, x, 3.139, 0.337, 4.42, 0.211, 0.696)
      e.box(trim, x + 2.19, 6.033, 0.289, 0.331, 7.346, 0.65)
      if (i % 2 === 0) {
        e.box(glass, x, 13.25, 0.012, 1.88, 3.46, 0.158)
        e.box(trim, x, 13.61, 0.135, 0.116, 4.116, 0.16)
        for (const dy of [-0.91, 0.91]) e.box(cream, x, 13.61 + dy, 0.131, 1.83, 0.084, 0.142)
      }
    }
    for (const z of [-41, -72.4]) {
      f.box(cream, s * 21.56, 11.6, z, 2.43, 18.6, 3.22)
      for (const y of [2.62, 9.35, 18.05]) f.box(trim, s * 21.56, y, z, 2.72, 0.327, 3.61)
    }
  }
  // A high segmented vault with stone ribs climbing to the crossing.
  for (let i = 0; i < 42; i++) {
    const a = (i * PI) / 42,
      b = ((i + 1) * PI) / 42
    const p = (t, z, r) => [r * Math.cos(t), 11.44 + r * 0.46 * Math.sin(t), z]
    f.quad([p(a, -38, 25), p(b, -38, 25), p(b, -90, 25), p(a, -90, 25)], 21, 0xffefda)
    for (const z of [-40, -49, -62, -74, -86]) {
      f.quad([p(a, z, 24.3), p(b, z, 24.3), p(b, z - 0.55, 24.3), p(a, z - 0.55, 24.3)], 21, light)
      for (const k of [z, z - 0.55])
        f.quad([p(a, k, 24.3), p(b, k, 24.3), p(b, k, 25.1), p(a, k, 25.1)], 1, trim)
    }
  }
  // Projecting piers receive the ribs at the sides of the vault.
  for (const side of both)
    for (const z of [-40, -49, -62, -74, -86]) {
      f.box(trim, 24.355 * side, 6.9, z - 0.275, 0.84, 9.28, 0.68)
      f.box(light, 24.27 * side, 11.44, z - 0.275, 1.14, 0.315, 0.983)
    }
  // The pendant is suspended from an eight-pointed star.
  const star = new T.Group()
  scene.add(star)
  star.position.set(0, 19.53, -60.5)
  const rod = new T.BoxGeometry(1, 0.117, 0.118)
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4
    const beam = mesh(rod, gold, Math.sin(a) * 1.933, 0, Math.cos(a) * 1.933, false, star)
    beam.scale.x = 3.86
    beam.rotation.y = a - PI / 2
    for (const s of both) {
      const b = a + (s * PI) / 8
      const x = Math.sin(a) * 3.86,
        z = Math.cos(a) * 3.86,
        u = Math.sin(b) * 2.21,
        v = Math.cos(b) * 2.21
      const bar = mesh(rod, gold, (x + u) * 0.5, 0, (z + v) * 0.5, false, star)
      bar.rotation.y = -Math.atan2(z - v, u - x)
      bar.scale.x = Math.hypot(x - u, z - v)
    }
  }
  for (const { x, z, width: w } of pews) {
    box(walnut, x, 2.86, z, w, 0.118, 0.515)
    box(honey, x, 3.151, z + 0.278, w, 0.497, 0.084, null, -0.094)
    box(0x51291c, x, 3.428, z + 0.322, w + 0.054, 0.075, 0.124)
    box(0x7b4525, x, 2.617, z, w - 0.26, 0.097, 0.146)
    for (const k of [-1, -0.44, 0.44, 1]) {
      const u = x + k * (w / 2 - 0.071)
      box(0xb36b35, u, 2.814, z, 0.164, 0.868, 0.667)
      box(walnut, u, 3.238, z, 0.205, 0.082, 0.708)
    }
    shade(x, floor, z, w + 0.661, 1.62)
  }
  for (let j = 0; j < 5; j++)
    box(tile, 0, floor - 0.013 + 0.17 * j, -84 - j * 0.267, 28 - j * 0.48, 0.28 + j * 0.09, 10.69)
  for (const s of both) {
    f.box(walnut, 11.98 * s, 9.02, -80.8, 1.32, 14.1, 1.319)
    f.box(brass, 11.98 * s, 15.86, -80.8, 1.84, 0.58, 1.84)
    for (let i = 0; i < 18; i++) {
      const x = s * (9.11 + i * 0.131)
      f.box(i % 2 ? 0x642a1e : 0x48251b, x, 9.35, -84 - 0.15 * (i % 2), 0.141, 12.08, 0.42)
    }
    for (let j = 0; j < 5; j++) {
      cyl(gold, s * (3.76 + j * 0.592), 4.4, -80, 0.06, 2.56)
      orb(glow, s * (3.76 + j * 0.592), 5.715, -80, 0.148, 0.41, 0.151)
    }
  }
  f.box(walnut, 0, 16.72, -80.8, 25.96, 1.162, 1.141)
  for (let i = -13; i <= 13; i++) f.box(brass, i * 0.875, 16.681, -80.2, 0.464, 0.46, 0.138, PI / 4)
  // The two tall lancets frame an inset stone altar.
  const jewel = [0x54c8de, 0xfcb356, 0x377aad, 0xbc5939, 0xb9e3e9, 0x599a98].map((color) => flat(color))
  for (const s of both) {
    const u = s * 7.151
    arch(f, u, 4.04, 14.027, 0.872, -85, light, 0x564134)
    for (let j = 0; j < 19; j++)
      for (let i = -1; i <= 1; i++) {
        box(jewel[(j + Math.abs(i) * 3) % 6], u + i * 0.486, 4.39 + 0.513 * j, -84.711, 0.442, 0.481, 0.047)
      }
    for (const k of [3.14, 4.321, 5.37]) {
      const height = 9.578 + (5.4 - k) * 0.79
      cyl(cream, s * k, 4.1 + height / 2, -82.77, 0.276, height)
      for (const y of [4.04, height + 4.1]) cyl(light, s * k, y, -82.77, 0.437, 0.309)
    }
  }
  arch(f, 0, 3.29, 10.01, 5.86, -85, light, 0x96775a)
  arch(f, 0, 4.052, 10.073, 4.884, -84.04, 0xf1d7b5, 0xd7b586)
  arch(f, 0, 5.178, 10.117, 3.278, -83.69, trim, 0x694728)
  rosette(f, 0, 14.94, -82.367, 0.796)
  for (const s of both) f.box(gold, s * 2.304, 11.372, -83.1, 0.494, 0.484, 0.209, PI / 4)
  box(gold, 0, 11.29, -83.11, 4.6, 0.27, 0.31)
  box(gold, 0, 9.97, -83.11, 0.29, 7.38, 0.31)
  box(cream, 0, 4.25, -81.52, 5.54, 1.58, 2.611)
  box(0x9c2421, 0, 5.12, -81.52, 5.93, 0.19, 2.86)
  box(brass, 0, 4.98, -80.08, 5.93, 0.149, 0.059)
  pendant(-60.5, 9.35, 2.38, 22.94)
  function pendant(z, y, r, ceiling) {
    const tiers = r > 1 ? 3 : 1
    cyl(brass, 0, (ceiling + y) * 0.5, z, 0.04, ceiling - y)
    for (let j = 0; j < tiers; j++) {
      const R = r * (1.5 - j * 0.361),
        Y = y + j * 1.97,
        n = tiers === 1 ? 8 : 36 - j * 8
      const ring = new T.TorusGeometry(R, 0.061 * r, 7, 64)
      ring.rotateX(PI / 2)
      mesh(ring, gold, 0, Y, z, false)
      for (let k = 0; k < n; k++) {
        const a = (k * 2 * PI) / n,
          x = R * Math.cos(a),
          v = R * Math.sin(a)
        cyl(gold, x, Y + 0.17, z + v, 0.046, 0.366)
        orb(glow, x, Y + 0.421, z + v, 0.189, 0.306, 0.185)
        if (tiers > 1) {
          orb(gold, x, Y - 0.364, z + v, 0.193, 0.505, 0.193)
          orb(glow, x, Y - 0.694, z + v, 0.152, 0.197, 0.15)
        }
        if (k % 4 === 0) {
          const h = 2 * r
          box(
            brass,
            x / 2,
            Y + h / 2,
            z + v / 2,
            0.048,
            Math.hypot(R, h),
            0.048,
            null,
            0,
            -a,
            Math.atan2(R, h),
          )
        }
      }
    }
    orb(gold, 0, y - 0.5, z, r * 0.37, r * 0.53, r * 0.37)
  }
}
function approach() {
  const base = 0x958778,
    rim = 0xc0b8a6,
    black = 0x393634
  for (let i = 0; i < doorSteps.count; i++) {
    const d = doorSteps.depth,
      y = floor - i * 0.16
    box(mat.floor, 0, y / 2 - 0.11, doorSteps.from + d * (i + 0.5), 20.46, y + 0.22, d + 0.006, 0xd1c6b3)
    for (const s of both)
      box(base, s * 10.08, y * 0.5, doorSteps.from + d * (i + 0.5), 0.36, y + 0.67, d + 0.009)
  }
  for (const s of both) {
    box(base, s * 10.03, 1.149, 5.18, 0.42, 3.344, 10.43)
    box(rim, s * 10.03, 2.887, 5.18, 0.499, 0.129, 10.49)
  }
  const flights = [
    { from: 29, to: lowerSteps[0].from, y: hilltop, landing: true },
    ...lowerSteps,
    { from: lowerSteps.at(-1).to, to: 175.6, y: 0, landing: true },
  ]
  for (const q of flights) {
    const z = (q.from + q.to) / 2,
      y = q.y - hilltop,
      d = q.to - q.from
    box(mat.floor, 0, y - 0.354, z, 11.11, 0.724, d + 0.008, 0xbdb7ab)
    if (!q.landing) box(base, 0, y - 0.022, q.to - 0.038, 11.14, 0.043, 0.093)
    for (const s of both) box(base, s * 5.52, y - 0.091, z, 0.319, 1.001, d + 0.016)
  }
  for (const s of both) {
    for (let j = 0; j <= 14; j++) {
      const z = 31.526 + 9.93 * j,
        x = s * 9.278
      const p = church.world(x, z),
        h = elevation(p.x, p.z) - hilltop
      cyl(black, x, h + 2.49, z, 0.071, 5.17)
      cyl(black, x, h + 0.142, z, 0.196, 0.871)
      for (const k of [-1, 1])
        box(black, x + k * 0.339, h + 4.44, z, 0.062, 1.04, 0.065, null, 0, 0, -k * 0.67)
      for (const k of [-1, 0, 1]) {
        const u = x + k * 0.643
        cyl(black, u, h + 4.893, z, 0.06, k ? 0.264 : 0.793)
        orb(mat.bulb, u, h + (k ? 5.151 : 5.493), z, 0.455)
      }
    }
    for (let k = 0; k < 10; k++) {
      const z = 36.18 + k * 14.52,
        x = s * 5.98
      const h = ((175.6 - z) / 146.6) * hilltop - hilltop
      cyl(black, x, h + 0.317, z, 0.165, 0.793)
      cyl(black, x, h + 0.726, z, 0.237, 0.123)
      cyl(0xa59682, x, h + 0.697, z, 0.164, 0.031)
    }
  }
}
export function cathedral(f, tools) {
  facade(f, tools)
  shell(f, tools)
  sanctuary(f, tools)
  approach()
}
