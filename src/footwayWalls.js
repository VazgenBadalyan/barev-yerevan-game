import * as T from 'three'
import { elevation } from './elevation.js'

// Add the inside in the same tile batch as the trimmed exterior. Constant
// height above datum keeps each lintel horizontal over a sloping lane.
export function footwayInterior(stone, b, style, trim) {
  const { sides, soffits, ceiling: h, openings } = b.footway
  const frame = stone.frame(0, 0)
  const wall = style.warm ? 0xe1b194 : 0xd9c7ab
  const lower = [0x68635f, 0x655250, 0x725a50, 0x6a776e, 0x555458][b.id % 5]
  const edge = (a, d) => stone.edge([a.x, a.z], [d.x, d.z])
  for (const [a, d] of sides) {
    const f = b.id === 119521906 ? edge(d, a) : edge(a, d),
      base = Math.min(elevation(a.x, a.z), elevation(d.x, d.z))
    const w = f.width,
      band = Math.min(h - 0.41, base + 0.897)
    const kind = style.warm ? 0 : 1
    f.panel(0, base - 1.22, band, 0, w, lower, 27, 0.745)
    f.panel(0, band, band + 0.061, 0, w, 0x453f39, 21)
    f.panel(0, band + 0.061, h - 0.14, 0, w, wall, kind, 0.41)
    f.panel(0, h - 0.14, h + 0.018, 0, w, 0x6b5b51, 21, 0.53)
    if (b.id === 119521906 && w > 6) {
      // Mov. The iron leaves fold flat at the sides of the walkable passage.
      f.panel(0, base - 0.14, h, 0.009, w, 0x582922, 24, 0.67)
      for (const s of [-1, 1]) {
        for (let i = 0; i < 11; i++) {
          const x = s * (w / 2 - 0.069 - 0.113 * i)
          f.panel(x, base, base + 2.86, 0.057, 0.038, 0x211f23, 21)
        }
        for (const y of [0.19, 2.59, 2.825])
          f.panel(s * (w / 2 - 0.654), base + y, base + y + 0.057, 0.064, 1.296, 0x160e11, 21)
      }
      for (let j = 1; j < 10; j++) {
        const x = w * (j / 10 - 0.5)
        f.panel(x, base + 0.018, base + 0.575, 0.031, 0.388, 0xc56c31, 21, 0.83)
        f.panel(x, base + 0.022, base + 0.263, 0.035, 0.161, 0xffce73, 21)
        f.panel(x, base + 2.321, base + 2.495, 0.034, 0.126, 0xffc369, 21)
      }
      continue
    }
    if (w > 2.4) {
      const count = Math.ceil(w / 4.5)
      for (let j = 0; j <= count; j++) {
        const x = (j / count - 0.5) * (w - 0.41)
        const [X, Z] = f.point(x, 0)
        trim.push([X, (h + base) / 2 - 0.29, Z, 0.145, h - base + 0.58, 0.094, f.yaw, 0x827063])
      }
      for (let s of [-1, 1]) f.panel(0, h - 0.354, h - 0.331, s * 0.007, w, 0x514432, 21)
    }
  }
  for (const ring of soffits) {
    const corners = ring.map((p) => new T.Vector2(p.x, p.z))
    const tri = T.ShapeUtils.triangulateShape(corners, [])
    for (const [a, d, c] of tri) {
      frame.quad(
        [a, d, c, c].map((i) => [ring[i].x, h, ring[i].z]),
        24,
        0x907f70,
        null,
        0.88,
      )
    }
  }
  for (const [k, ranges] of openings) {
    const a = b.pts[k],
      d = b.pts[(k + 1) % b.pts.length],
      f = edge(a, d)
    const flip = b.profile.sign === 1 ? 1 : -1
    for (const [l, r] of ranges) {
      const w = r - l
      if (w < 0.34) continue
      const x = (l + r - f.width) * 0.5
      const box = (u, y, W, H, D, tint) => {
        const [X, Z] = f.point(x + u, flip * 0.063)
        trim.push([X, y, Z, W, H, D, f.yaw, tint])
      }
      // On 16A the arch sits below a balcony, between the two shopfronts.
      // Apply the ring after clipping the footway so daylight survives the cut.
      if (b.id === 218664809 && k === 4) {
        courtArch(f, x, w / 2, h)
        continue
      }
      box(0, h + 0.071, w + 0.18, 0.138, 0.273, 0x66534a)
      box(0, h + 0.179, w + 0.245, 0.082, 0.305, 0xc7a783)
      for (const s of [-1, 1]) {
        if (s === -1 ? l < 0.19 : r > f.width - 0.19) continue
        const u = s * (w / 2 + 0.088),
          [X, Z] = f.point(x + u, 0),
          floor = elevation(X, Z)
        box(u, (h + floor - 0.45) / 2, 0.174, h - floor + 0.45, 0.227, 0xba9c80)
        box(u, floor + 0.093, 0.212, 0.791, 0.243, lower)
        box(u, h - 0.141, 0.211, 0.112, 0.269, 0x8b7261)
      }
    }
  }
}

function courtArch(f, x, r, h) {
  const rise = 1.12,
    y = h - rise,
    n = 22
  const point = (t, l, d) => [x + (r + l) * Math.cos(t), y + (rise + l) * Math.sin(t), d]
  for (let j = 0; j < n; j++) {
    const a = (j * Math.PI) / n,
      b = ((j + 1) * Math.PI) / n
    const p = point(a, 0, 0.122),
      q = point(b, 0, 0.122)
    f.quad([p, q, [q[0], h + 0.005, 0.122], [p[0], h + 0.005, 0.122]], 22, 0x5b504d)
    f.quad([p, q, point(b, 0, -0.42), point(a, 0, -0.42)], 22, 0x514341)
    f.quad(
      [point(a, 0, 0.194), point(b, 0, 0.194), point(b, 0.26, 0.194), point(a, 0.26, 0.194)],
      1,
      j % 2 ? 0x756760 : 0x645858,
    )
  }
  for (const s of [-1, 1]) {
    f.panel(x + s * (r + 0.13), y - 2.67, y, 0.194, 0.26, 0x71625c, 1)
    f.panel(x + s * (r + 0.139), y - 0.114, y, 0.224, 0.32, 0x998b7b, 1)
  }
}
