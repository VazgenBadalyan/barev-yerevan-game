import { mat, box, cyl, label, decal, withSeed } from './engine.js'
import { Stone, masonry } from './stonework.js'
import { deck } from './yerazGround.js'
import { block, cast, cover, flat } from './yerazHouses.js'
import { fence, gates, cranes, footings, cabins, stacks, stairs, podium, level } from './yerazPlan.js'

// Everything between the houses under construction: the green fence, tower
// cranes, strip foundations of the last house and the white garage roof.
const y = (x, z) => level(x, z) - deck
const steel = 0x4b4d50
function tower(b, q) {
  const g = y(q.x, q.z),
    f = b.frame(q.x, q.z, q.turn),
    h = g + q.h,
    r = 0.85
  // Concrete ballast on a cross of steel beams.
  for (const [w, lo, hi] of [[5, -0.8, 0.9], [4.2, 0.9, 1.9], [3.4, 1.9, 2.8]]) {
    for (const k of [-1, 1]) {
      const s = f.shift(0, (k * w) / 2, k > 0 ? 0 : Math.PI)
      block(s, 0, g + lo, g + hi, 0, w, 0xc4c0b8, cast, -w)
    }
    for (const k of [-1, 1]) f.quad([[(k * w) / 2, g + lo, -w / 2], [(k * w) / 2, g + lo, w / 2], [(k * w) / 2, g + hi, w / 2], [(k * w) / 2, g + hi, -w / 2]], 21, 0xb9b4aa)
  }
  for (const k of [-1, 1]) for (const e of [-1, 1]) f.box(q.paint, k * r, (g + h) / 2, e * r, 0.15, h - g, 0.15)
  for (let i = 0, n = Math.floor((q.h - 3) / 1.75); i < n; i++) {
    const v = g + 3 + (i + 0.5) * 1.75,
      s = i % 2 ? 1 : -1
    for (const k of [-1, 1]) {
      f.box(q.paint, 0, v, k * r, 2.42, 0.07, 0.07, s * 0.8, false)
      f.shift(k * r, 0, Math.PI / 2).box(q.paint, 0, v, 0, 2.42, 0.07, 0.07, s * 0.8, false)
    }
  }
  // Cab, jib, counter jib and hook.
  f.box(q.paint, 0, h + 3.4, 0, 0.5, 6.8, 0.5)
  f.box(0xe9ebe8, 1.7, h - 0.6, 1.3, 1.6, 2, 1.4)
  f.box(mat.glass, 2.4, h - 0.4, 1.3, 0.3, 1.2, 1.3)
  const jib = 42,
    back = 14
  for (const [z, up] of [[-0.6, 0], [0.6, 0], [0, 1.15]]) f.box(q.paint, (jib - back) / 2, h + 0.6 + up, z, jib + back, 0.12, 0.12, 0, up > 0)
  for (let i = 0; i < 28; i++) f.box(q.paint, i * 2 - back + 1, h + 1.15, i % 2 ? 0.3 : -0.3, 2.3, 0.07, 0.07, i % 2 ? 0.52 : -0.52, false)
  for (const [to, len] of [[26, 26.8], [-12, 13.4]]) f.box(steel, to / 2, h + 4, 0, len, 0.06, 0.06, Math.atan2(-5.4, to) + (to < 0 ? Math.PI : 0), false)
  f.box(0xaaa59b, -11.6, h - 0.5, 0, 2.6, 2.3, 1.3)
  f.box(steel, 27, h - 8, 0, 0.05, 17, 0.05, 0, false)
  f.box(q.paint, 27, h - 16.8, 0, 0.6, 0.9, 0.5, 0, false)
}
export function buildSite() {
  withSeed(2031, () => {
    const b = new Stone(masonry(), true, 0, (x, z) => ({ x, z }), true)
    for (const q of fence) {
      const f = b.frame(q.x, q.z, q.angle),
        g = y(q.x, q.z),
        w = q.len
      f.panel(0, g - 0.7, g + 2.32, 0, w + 0.02, 0x2f7a50, 21, 1.12)
      for (let i = 0; i < 6; i++) f.panel(((i + 0.5) / 6 - 0.5) * w, g - 0.5, g + 2.3, 0.03, 0.14, 0x276a45, 21)
      for (let i = 0; i < 3; i++) f.panel(((i + 0.5) / 3 - 0.5) * w, g - 0.5, g + 2.3, -0.03, 0.1, 0x3b8a5e, 21)
      f.panel(0, g + 2.28, g + 2.36, 0.05, w + 0.02, 0x1f5538, 21)
    }
    for (const [x, z, w, d, h] of footings) {
      const g = y(x, z),
        f = b.frame(x, z, d > w ? Math.PI / 2 : 0),
        long = Math.max(w, d)
      for (const k of [-1, 1]) f.shift(0, k * 0.2, k > 0 ? 0 : Math.PI).panel(0, g - 1.4, g + h, 0, long, 0xe2ded5, cast)
      cover(f, [[-long / 2, g + h, -0.2], [long / 2, g + h, -0.2], [long / 2, g + h, 0.2], [-long / 2, g + h, 0.2]], 0xeeeae1)
      for (const k of [-1, 1]) f.quad([[(k * long) / 2, g - 1.4, -0.2], [(k * long) / 2, g - 1.4, 0.2], [(k * long) / 2, g + h, 0.2], [(k * long) / 2, g + h, -0.2]], 21, 0xd8d3c8)
      for (let i = 0; i < long / 0.8; i++) f.panel(i * 0.8 - long / 2 + 0.3, g + h, g + h + 0.75, (i % 2) * 0.2 - 0.1, 0.035, 0x7a4630, 21)
    }
    // Garage roof with its two stair pavilions, laid along the slope.
    const { x, z, w, d } = podium
    for (let i = 0; i < 10; i++)
      for (let j = 0; j < 4; j++) {
        const [l, r] = [x - w / 2 + (w * i) / 10, x - w / 2 + (w * (i + 1)) / 10],
          [t, e] = [z - d / 2 + (d * j) / 4, z - d / 2 + (d * (j + 1)) / 4]
        flat(b, [[l, t], [r, t], [r, e], [l, e]], null, ([u, v]) => y(u, v) + 0.07, (i + j) % 2 ? 0xe3dfd6 : 0xdcd8ce, cast)
      }
    for (const [u, v, m, k] of stairs) {
      const g = y(u, v)
      for (const [dx, dz, turn, len] of [[0, k / 2, 0, m], [0, -k / 2, Math.PI, m], [m / 2, 0, -Math.PI / 2, k], [-m / 2, 0, Math.PI / 2, k]]) {
        const f = b.frame(u + dx, v + dz, turn)
        f.panel(0, g - 1.2, g + 3.1, 0, len, 0xe6e2d9, cast)
        f.panel(0, g + 1.9, g + 2.7, 0.03, len - 1.2, 0x4d5557, 30)
        block(f, 0, g + 3.05, g + 3.25, 0.25, len + 0.5, 0xf0ede5, 21, -len / 2)
      }
      b.frame(u, v + k / 2).panel(-1.4, g, g + 2.2, 0.04, 1.2, 0x55606a, 21)
    }
    for (const q of cranes) tower(b, q)
    b.finish('Yeraz · building site')
    for (const [i, [u, v, m, k, tint]] of cabins.entries()) {
      const g = y(u, v)
      box(tint, u, g + 1.4, v, m, 2.6, k)
      box(0x8f9498, u, g + 2.74, v, m + 0.16, 0.1, k + 0.16)
      for (const s of [-1, 1]) box(mat.glass, u + s * 1.7, g + 1.6, v - k / 2 - 0.02, 1.1, 0.9, 0.05)
      box(0x6b5f52, u, g + 1.12, v - k / 2 - 0.02, 0.9, 2, 0.05)
      if (!i) decal(label('ՇԻՆՀՐԱՊԱՐԱԿ', '#e3b040', '#30261b', 4), u, g + 2.38, v - k / 2 - 0.06, 1.7, 0.4, Math.PI)
    }
    for (const [u, v, m, k, tint] of stacks) {
      const g = y(u, v),
        n = Math.round(Math.max(m, k) / 1.6)
      for (let i = 0; i < n; i++) {
        const t = ((i + 0.5) / n - 0.5) * Math.max(m, k)
        const [a, c] = m > k ? [u + t, v] : [u, v + t]
        box(0x9a7347, a, g + 0.06, c, 1.35, 0.14, 1.35)
        for (let j = 0; j < 2 + (i % 2); j++) box(tint, a, g + 0.45 + j * 0.68, c, 1.3 - j * 0.06, 0.64, 1.3)
      }
    }
    for (const [u, v] of gates) {
      const g = y(u, v)
      for (const k of [-1, 1]) {
        cyl(0x1f5538, u + 5.1 * k, g + 1.6, v, 0.11, 3.2)
        // Open leaves of the gate.
        box(0x2f7a50, u + 5.1 * k, g + 1.2, v - Math.sign(v) * 2.4, 0.08, 2.2, 4.6)
      }
      const s = v > 0 ? 0 : Math.PI
      const sx = u - 9.2
      box(0x3a332a, sx, g + 1.45, v + Math.sign(v) * 0.09, 3.4, 1.5, 0.05)
      decal(label('ՇԻՆՀՐԱՊԱՐԱԿ', '#e3b040', '#30261b', 4), sx, g + 1.72, v + Math.sign(v) * 0.13, 3.1, 0.76, s)
      decal(label('ՄՈՒՏՔՆ ԱՐԳԵԼՎՈՒՄ Է', '#41392e', '#fff0d5', 7), sx, g + 1.06, v + Math.sign(v) * 0.13, 3.1, 0.42, s)
    }
  })
}
