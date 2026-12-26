import * as T from 'three'
import { mat, std, mesh, paint, box, cyl, orb, phone, PI, TAU } from './engine.js'
import { bench, flowers } from './cascade.js'
import { globes } from './eraz.js'
import { level } from './yerazPlan.js'
import { deck } from './yerazGround.js'
import {
  lawns, paths, courts, grounds, gear, gazebos, rings, basin, beds, thujas, benches, lamps, netTop,
  netting, railings, gazeboSides, ends, place, uphill,
} from './yerazYards.js'

const y = (x, z) => level(x, z) - deck
const both = [-1, 1]
const wood = 0xc58447,
  iron = 0x2b2d2f,
  white = 0xf2efe6

// Triangles that share one material and one draw call.
class Sheet {
  pos = []
  col = []
  uv = []
  tint = new T.Color()
  tri(a, b, c, tint) {
    this.tint.set(tint)
    for (const p of [a, b, c]) {
      this.pos.push(...p)
      this.col.push(this.tint.r, this.tint.g, this.tint.b)
      this.uv.push(p[0] / 3, p[2] / 3)
    }
  }
  quad(a, b, c, d, tint) {
    this.tri(a, b, c, tint)
    this.tri(a, c, d, tint)
  }
  // A convex outline laid on the ground, face up. On a slope it is cut into
  // pieces of two metres, so it follows the hill.
  lay(ring, lift, tint) {
    const pieces = uphill(ring[0][0], ring[0][1]) ? cut(ring, 2) : [ring]
    for (const piece of pieces) {
      let area = 0
      piece.forEach(([x, z], i) => {
        const [u, v] = piece[(i + 1) % piece.length]
        area += x * v - u * z
      })
      const top = piece.map(([x, z]) => [x, y(x, z) + lift, z])
      if (area > 0) top.reverse()
      for (let i = 2; i < top.length; i++) this.tri(top[0], top[i - 1], top[i], tint)
    }
  }
  // A ribbon along a line, with mitred corners.
  ribbon(points, width, lift, tint, closed = false) {
    const n = points.length,
      way = ([a, b], [c, d]) => {
        const len = Math.hypot(c - a, d - b) || 1
        return [(b - d) / len, (c - a) / len]
      }
    const side = points.map((p, i) => {
      const last = closed || i ? way(points[(i + n - 1) % n], p) : null,
        next = closed || i < n - 1 ? way(p, points[(i + 1) % n]) : null
      const [a, b] = last ?? next,
        [c, d] = next ?? last
      const k = width / Math.max(1, (a + c) ** 2 + (b + d) ** 2)
      return [(a + c) * k, (b + d) * k]
    })
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const j = (i + 1) % n,
        [a, b] = points[i],
        [c, d] = points[j],
        [u, v] = side[i],
        [s, t] = side[j]
      this.lay([[a + u, b + v], [c + s, d + t], [c - s, d - t], [a - u, b - v]], lift, tint)
    }
  }
  finish(material, name, shadow) {
    if (!this.pos.length) return
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3))
    geo.setAttribute('color', new T.Float32BufferAttribute(this.col, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2))
    geo.computeVertexNormals()
    const part = mesh(geo, material, 0, 0, 0, shadow)
    part.name = name
    return part
  }
}
function half(ring, axis, at, keep) {
  const out = []
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length],
      a = (p[axis] - at) * keep,
      b = (q[axis] - at) * keep
    if (a >= 0) out.push(p)
    if (a > 0 !== b > 0 && a !== b) {
      const t = a / (a - b)
      if (t > 1e-6 && t < 1 - 1e-6) out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t])
    }
  })
  return out
}
function cut(ring, step) {
  let parts = [ring]
  for (const axis of [0, 1]) {
    const lo = Math.floor(Math.min(...ring.map((p) => p[axis])) / step),
      hi = Math.ceil(Math.max(...ring.map((p) => p[axis])) / step)
    parts = parts.flatMap((part) =>
      Array.from({ length: hi - lo }, (_, i) =>
        half(half(part, axis, (lo + i) * step, 1), axis, (lo + i + 1) * step, -1),
      ).filter((p) => p.length > 2),
    )
  }
  return parts
}
const circle = (x, z, r, n = 24, from = 0, to = TAU) =>
  Array.from({ length: n + (to - from < TAU ? 1 : 0) }, (_, i) => {
    const a = from + ((to - from) * i) / n
    return [x + r * Math.cos(a), z + r * Math.sin(a)]
  })

// Straight timber or pipe between two points.
function beam(m, a, b, w, h, tint) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    dz = b[2] - a[2],
    flat = Math.hypot(dx, dz)
  box(m, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, Math.hypot(flat, dy), h, w, tint, 0, Math.atan2(-dz, dx), Math.atan2(dy, flat))
}
function rod(m, a, b, r, shadow = true) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    dz = b[2] - a[2],
    flat = Math.hypot(dx, dz)
  cyl(m, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, r, Math.hypot(flat, dy), 0, Math.atan2(-dz, dx), Math.atan2(dy, flat) - PI / 2, undefined, shadow)
}
const along = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]

// Local axes of one piece of equipment. It stands level on its own spot.
function rig(faces, x, z, turn = 0) {
  const g = y(x, z),
    at = ([u, h, v]) => {
      const [a, b] = place(x, z, turn, u, v)
      return [a, g + h, b]
    }
  const r = {
    box: (m, u, h, v, w, t, d, rx = 0, ry = 0, rz = 0) => {
      const [a, b, c] = at([u, h, v])
      box(m, a, b, c, w, t, d, undefined, rx, turn + ry, rz)
    },
    post: (m, u, v, lo, hi, s = 0.05) => {
      const [a, , c] = at([u, 0, v])
      cyl(m, a, g + (lo + hi) / 2, c, s, hi - lo)
    },
    orb: (m, u, h, v, w, t = w, d = w) => {
      const [a, b, c] = at([u, h, v])
      orb(m, a, b, c, w, t, d, undefined, 0, turn)
    },
    disc: (m, u, h, v, s, t) => {
      const [a, b, c] = at([u, h, v])
      cyl(m, a, b, c, s, t)
    },
    rod: (m, p, q, s = 0.03, shadow = true) => rod(m, at(p), at(q), s, shadow),
    beam: (m, p, q, w = 0.09, h = 0.09) => beam(m, at(p), at(q), w, h),
    quad: (tint, ...p) => faces.quad(...p.map(at), tint),
    tri: (tint, ...p) => faces.tri(...p.map(at), tint),
  }
  // Four sloping sides over a square.
  r.pyramid = (tint, u, v, lo, hi, s) => {
    const dark = new T.Color(tint).multiplyScalar(0.82).getHex()
    for (const [a, b] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]])
      r.tri(a[0] === b[0] ? dark : tint, [u + a[0] * s, lo, v + a[1] * s], [u, hi, v], [u + b[0] * s, lo, v + b[1] * s])
  }
  // A bent plastic chute that leaves a platform towards +v.
  r.slide = (tint, u, v, top, run, w = 0.52) => {
    const line = [0, 0.12, 0.3, 0.5, 0.7, 0.86, 1].map((t) => [top + 0.04 - (top - 0.2) * (t < 0.12 ? t * 0.4 : t > 0.86 ? 0.985 + (t - 0.86) * 0.1 : (t - 0.12) * 1.266 + 0.048), v + run * t])
    const rim = new T.Color(tint).multiplyScalar(0.86).getHex()
    for (let i = 1; i < line.length; i++) {
      const [h, a] = line[i - 1],
        [k, b] = line[i]
      r.quad(tint, [u - w / 2, h, a], [u + w / 2, h, a], [u + w / 2, k, b], [u - w / 2, k, b])
      for (const s of both) {
        const e = u + (s * w) / 2,
          o = e + s * 0.07
        r.quad(rim, [e, h, a], [o, h + 0.2, a], [o, k + 0.2, b], [e, k, b])
        r.quad(rim, [o, h + 0.2, a], [o + s * 0.03, h - 0.02, a], [o + s * 0.03, k - 0.02, b], [o, k + 0.2, b])
      }
    }
    for (const s of both) r.post(0x8e9092, u + s * w * 0.4, v + run * 0.72, 0, top * 0.42, 0.025)
  }
  r.rungs = (m, u, v, top, w, n = 5, lean = 0.34) => {
    for (const s of both) r.beam(m, [u, 0, v + (s * w) / 2], [u + lean, top, v + (s * w) / 2], 0.07, 0.07)
    for (let i = 1; i <= n; i++) {
      const t = i / (n + 0.6)
      r.rod(m, [u + lean * t, top * t, v - w / 2], [u + lean * t, top * t, v + w / 2], 0.022)
    }
  }
  r.swing = (u, top, v = 0, seat = 0x26282a) => {
    for (const s of both) r.rod(0x9a9c9c, [u + s * 0.2, top, v], [u + s * 0.21, 0.5, v], 0.011, false)
    r.box(seat, u, 0.48, v, 0.46, 0.05, 0.2)
  }
  return r
}
const shade = (tint, k) => new T.Color(tint).multiplyScalar(k).getHex()
const holds = [0xd8342e, 0x2a6fc0, 0xeac23c, 0x3a9a58, 0xe4742c]
const kinds = {
  // The timber set of the yards 2/4 and 2/5: a house on posts with a shingle
  // roof, a slide, a climbing wall, and two swings on a long beam.
  wood(r, post, roof, slide) {
    const plank = shade(post, 1.14)
    for (const s of both) for (const k of both) r.box(post, s * 0.95, 1.28, k * 0.82, 0.12, 2.56, 0.12)
    for (let i = 0; i < 6; i++) r.box(i % 2 ? plank : post, 0, 1.3, -0.72 + i * 0.29, 2.02, 0.07, 0.27)
    // Boarded back with the painted sun
    for (let i = 0; i < 5; i++) r.box(i % 2 ? post : plank, 0, 1.46 + i * 0.17, -0.86, 1.86, 0.155, 0.05)
    r.disc(0xf2c12b, 0, 1.8, -0.9, 0.05, 0.02)
    const c = [0, 1.8, -0.9]
    for (let i = 0; i < 10; i++) {
      const a = (i * TAU) / 10,
        b = ((i + 0.5) * TAU) / 10,
        e = ((i + 1) * TAU) / 10,
        p = (k, s) => [Math.cos(k) * s, 1.8 + Math.sin(k) * s, -0.9]
      r.tri(0xf4c52e, c, p(e, 0.2), p(a, 0.2))
      r.tri(0xf0a823, p(a, 0.2), p(e, 0.2), p(b, 0.36))
    }
    for (const s of both) {
      r.beam(post, [s * 0.95, 1.92, -0.8], [s * 0.95, 1.92, 0.8], 0.06, 0.09)
      if (s > 0) for (let i = 0; i < 6; i++) r.box(plank, 0.95, 1.6, -0.66 + i * 0.265, 0.04, 0.62, 0.13)
    }
    // Gable roof, ridge along the beam
    for (const s of both)
      for (let i = 0; i < 4; i++) {
        const t = (i + 0.5) / 4
        r.box(i % 2 ? roof : shade(roof, 1.2), 0, 3.22 - t * 0.76 - i * 0.004, s * (0.04 + t * 1.14), 2.44, 0.06, 0.4, s * 0.585)
      }
    for (const s of both) {
      r.tri(plank, [s * 0.98, 2.5, -0.9], [s * 0.98, 3.16, 0], [s * 0.98, 2.5, 0.9])
      r.beam(post, [s * 0.95, 2.5, -0.86], [s * 0.95, 2.5, 0.86])
    }
    r.slide(slide, 0.55, 0.9, 1.34, 2.75)
    // Climbing wall
    r.quad(plank, [-0.88, 1.32, 0.88], [-0.12, 1.32, 0.88], [-0.12, 0, 1.86], [-0.88, 0, 1.86])
    for (let i = 0; i < 11; i++) {
      const t = 0.1 + (i % 6) * 0.15
      r.orb(holds[i % 5], -0.76 + ((i * 7) % 11) * 0.052, 1.32 * (1 - t) + 0.03, 0.88 + 0.98 * t + 0.03, 0.1, 0.07)
    }
    r.rungs(post, -1.32, 0, 1.34, 0.7)
    // Swings
    r.beam(post, [0.95, 2.42, 0], [4, 2.42, 0], 0.13, 0.15)
    for (const s of both) r.beam(post, [3.9, 2.46, s * 0.06], [3.9, 0, s * 0.92], 0.12, 0.12)
    r.beam(post, [3.9, 0.95, -0.6], [3.9, 0.95, 0.6])
    r.swing(1.9, 2.36)
    r.swing(3, 2.36, 0, 0x2f56c4)
  },
  // Steel tower with a pyramid roof.
  tower(r, post, roof, slide) {
    for (const s of both) for (const k of both) r.post(post, s * 0.75, k * 0.75, 0, 2.55, 0.055)
    r.box(0x55585a, 0, 1.36, 0, 1.6, 0.07, 1.6)
    for (const s of both) {
      r.box(s > 0 ? roof : slide, s * 0.75, 1.76, 0, 0.05, 0.62, 1.32)
      r.rod(post, [-0.75, 2.1, s * 0.75], [0.75, 2.1, s * 0.75])
    }
    r.pyramid(roof, 0, 0, 2.5, 3.42, 1.06)
    r.slide(slide, 0, 0.78, 1.4, 2.6)
    for (let i = 0; i < 5; i++) r.box(slide, 0, 0.2 + i * 0.25, -1.4 + i * 0.13, 0.8, 0.06, 0.22)
    for (const s of both) r.beam(post, [s * 0.44, 0.1, -1.5], [s * 0.44, 1.4, -0.8], 0.05, 0.12)
  },
  // Two towers with a bridge.
  double(r, post, roof, slide) {
    for (const c of both) {
      for (const s of both) for (const k of both) r.post(post, c * 1.72 + s * 0.7, k * 0.72, 0, c < 0 ? 2.5 : 2.2, 0.055)
      r.box(0x55585a, c * 1.72, 1.3, 0, 1.5, 0.07, 1.54)
      r.box(c < 0 ? slide : roof, c * 1.72, 1.68, -0.74, 1.3, 0.62, 0.05)
    }
    r.pyramid(roof, -1.72, 0, 2.46, 3.3, 1.02)
    // Curved canopy over the lower tower
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * PI,
        b = ((i + 1) / 6) * PI,
        p = (t, k) => [1.72 - Math.cos(t) * 0.82, 2.18 + Math.sin(t) * 0.5, k]
      r.quad(i % 2 ? slide : shade(roof, 1.1), p(a, -0.86), p(b, -0.86), p(b, 0.86), p(a, 0.86))
    }
    for (let i = 0; i < 6; i++) r.box(0x8a6a48, -0.83 + i * 0.332, 1.28 - Math.sin(((i + 0.5) / 6) * PI) * 0.1, 0, 0.28, 0.06, 1)
    for (const s of both) for (const h of [1.6, 1.98]) r.rod(post, [-0.96, h, s * 0.6], [0.96, h, s * 0.6], 0.022)
    r.slide(slide, -1.72, 0.76, 1.34, 2.6)
    r.rungs(post, 2.86, 0, 1.34, 0.7, 5, -0.36)
    // Round climbing net on the low tower
    for (let i = 0; i < 4; i++) r.rod(0xd9d6cb, [1.2 + i * 0.34, 1.3, 0.76], [1.2 + i * 0.34, 0.04, 1.3], 0.014, false)
    for (let i = 0; i < 3; i++) r.rod(0xd9d6cb, [1.2, 1 - i * 0.34, 0.89 + i * 0.145], [2.22, 1 - i * 0.34, 0.89 + i * 0.145], 0.014, false)
  },
  slides(r, post, _, slide) {
    for (const s of both) {
      r.slide(slide, s * 0.42, -0.7, s < 0 ? 1.5 : 1.1, 2.8, 0.5)
      r.post(post, s * 0.8, -0.8, 0, 2.1, 0.05)
    }
    r.box(0x55585a, 0, 1.08, -1, 1.7, 0.06, 0.5)
    r.rod(post, [-0.8, 2.08, -0.8], [0.8, 2.08, -0.8], 0.04)
    for (let i = 0; i < 4; i++) r.box(0x9b9c9c, 0, 0.2 + i * 0.24, -1.42 + i * 0.06, 0.8, 0.05, 0.16)
  },
  swing(r, post) {
    for (const s of both) for (const k of both) r.rod(post, [s * 1.9, 2.24, k * 0.04], [s * 1.9, 0, k * 0.76], 0.045)
    r.rod(post, [-1.95, 2.24, 0], [1.95, 2.24, 0], 0.05)
    r.swing(-0.75, 2.2)
    r.swing(0.75, 2.2, 0, 0xc8332e)
  },
  seesaw(r, main, tip) {
    r.box(0x46494b, 0, 0.26, 0, 0.24, 0.52, 0.3)
    r.beam(main, [-1.45, 0.78, 0], [1.45, 0.34, 0], 0.18, 0.1)
    for (const s of both) {
      r.box(tip, s * 1.24, 0.62 - s * 0.19, 0, 0.42, 0.06, 0.34)
      r.rod(tip, [s * 0.94, 0.62 - s * 0.14, 0], [s * 0.94, 0.95 - s * 0.14, 0], 0.02)
      r.rod(tip, [s * 0.94, 0.95 - s * 0.14, -0.18], [s * 0.94, 0.95 - s * 0.14, 0.18], 0.018)
    }
  },
  // The basket carousel.
  spin(r, basket, hub) {
    r.disc(0x4b4e50, 0, 0.12, 0, 0.8, 0.06)
    for (let i = 0; i < 14; i++) {
      const a = (i * TAU) / 14,
        b = ((i + 1) * TAU) / 14,
        p = (t, s, h) => [Math.cos(t) * s, h, Math.sin(t) * s]
      r.quad(i % 2 ? basket : shade(basket, 1.18), p(a, 0.62, 0.16), p(b, 0.62, 0.16), p(b, 0.84, 0.72), p(a, 0.84, 0.72))
      r.rod(hub, p(a, 0.85, 0.74), p(b, 0.85, 0.74), 0.03, false)
    }
    r.disc(hub, 0, 0.46, 0, 0.13, 0.66)
    r.disc(hub, 0, 0.8, 0, 0.26, 0.05)
  },
  // A little horse on a spring.
  rider(r, body, trim) {
    for (let i = 0; i < 5; i++) r.disc(0x3d4042, 0, 0.06 + i * 0.075, 0, 0.1, 0.035)
    r.box(body, 0, 0.56, 0, 0.72, 0.3, 0.07)
    r.box(body, 0.32, 0.84, 0, 0.2, 0.36, 0.07, 0, 0, -0.35)
    r.box(trim, -0.05, 0.73, 0, 0.36, 0.05, 0.26)
    r.rod(trim, [0.2, 0.86, -0.19], [0.2, 0.86, 0.19], 0.02)
    r.rod(trim, [0.05, 0.4, -0.2], [0.05, 0.4, 0.2], 0.02)
  },
  gym(r, post, n) {
    const hand = 0xe9b92c
    r.disc(0x9a968d, 0, 0.03, 0, 0.5, 0.06)
    r.post(post, 0, 0, 0, n % 2 ? 1.9 : 1.45, 0.06)
    if (n % 2) {
      r.rod(hand, [0, 1.8, -0.55], [0, 1.8, 0.55], 0.03)
      for (const s of both) r.rod(hand, [0, 1.8, s * 0.5], [0.24, 1.2, s * 0.5], 0.025)
      r.box(0x2c2e30, 0.36, 0.5, 0, 0.36, 0.06, 0.4)
      r.rod(post, [0, 0.36, 0], [0.36, 0.48, 0], 0.035)
    } else {
      for (const s of both) {
        r.rod(hand, [0, 1.36, s * 0.05], [0.3, 1.42, s * 0.28], 0.025)
        r.rod(post, [0, 0.95, s * 0.12], [s * 0.3, 0.22, s * 0.3], 0.03)
        r.box(0x2c2e30, s * 0.3, 0.2, s * 0.3, 0.34, 0.05, 0.16)
      }
    }
  },
}

function court(q, floor, lines, faces, nets) {
  const { x, z, w, d, tint, ends: kind } = q,
    box4 = (m) => [[x - w / 2 + m, z - d / 2 + m], [x + w / 2 - m, z - d / 2 + m], [x + w / 2 - m, z + d / 2 - m], [x - w / 2 + m, z + d / 2 - m]]
  floor.lay(box4(0), 0.1, tint)
  const across = w > d,
    chalk = (ring, closed) => lines.ribbon(ring, 0.08, 0.115, 0xf3f1ea, closed)
  chalk(box4(0.35), true)
  chalk(across ? [[x, z - d / 2 + 0.35], [x, z + d / 2 - 0.35]] : [[x - w / 2 + 0.35, z], [x + w / 2 - 0.35, z]])
  chalk(circle(x, z, 1.6), true)
  for (const [a, b, u, v] of ends(q)) {
    const g = y(a, b),
      way = Math.atan2(v, u),
      r = Math.min(w, d) * 0.36
    chalk(circle(a + u * 0.35, b + v * 0.35, r, 12, way - PI / 2, way + PI / 2))
    const at = (s, h, f) => [a - v * s + u * f, g + h, b + u * s + v * f]
    if (kind !== 'hoop') {
      // A goal of white pipe with its net
      for (const s of both) {
        rod(white, at(s * 1.5, 0, 0.2), at(s * 1.5, 2, 0.2), 0.045)
        rod(white, at(s * 1.5, 1.96, 0.2), at(s * 1.5, 0.05, -0.25), 0.03)
      }
      rod(white, at(-1.5, 2, 0.2), at(1.5, 2, 0.2), 0.045)
      nets.panel(at(-1.5, 0, -0.25), at(1.5, 0, -0.25), at(1.5, 1.96, 0.18), at(-1.5, 1.96, 0.18), white)
    }
    if (kind !== 'net') {
      const lo = kind === 'hoop' ? 0 : 2
      rod(iron, at(0, lo, 0.2), at(0, 3.1, 0.2), 0.06)
      const board = [at(-0.8, 2.75, 0.3), at(0.8, 2.75, 0.3), at(0.8, 3.7, 0.3), at(-0.8, 3.7, 0.3)]
      faces.quad(...board, 0xf0eee6)
      const mark = [at(-0.28, 2.95, 0.315), at(0.28, 2.95, 0.315), at(0.28, 3.35, 0.315), at(-0.28, 3.35, 0.315)]
      mark.forEach((p, i) => rod(0xc23a30, p, mark[(i + 1) % 4], 0.018, false))
      for (let i = 0; i < 10; i++) {
        const p = (k) => at(Math.cos((k * TAU) / 10) * 0.23, 3.05, 0.58 + Math.sin((k * TAU) / 10) * 0.23)
        rod(0xd9622b, p(i), p(i + 1), 0.016, false)
      }
    }
  }
  if (kind !== 'net') return
  // Tall green net on steel posts, with a gap for the gate.
  for (const [a, b] of netting(q)) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = Math.max(1, Math.round(len / 3.4))
    for (let i = 0; i <= n; i++) {
      const p = along(a, b, i / n),
        g = y(...p)
      cyl(0x3d7048, p[0], g + netTop / 2, p[1], 0.045, netTop)
      if (i === n) continue
      const e = along(a, b, (i + 1) / n),
        k = y(...e)
      for (const h of [0.12, 1.2, netTop - 0.04]) rod(0x3d7048, [p[0], g + h, p[1]], [e[0], k + h, e[1]], 0.025, false)
      nets.panel([p[0], g + 0.05, p[1]], [e[0], k + 0.05, e[1]], [e[0], k + netTop, e[1]], [p[0], g + netTop, p[1]], 0x4b8a55)
    }
  }
}
function surface({ ring, look }, floor) {
  const lift = 0.1
  const at = (x, z) => (((Math.floor(x) * 73) ^ (Math.floor(z) * 151)) >>> 0) % 997
  if (look === 'rubber') {
    floor.lay(ring, lift, 0x4c5052)
    return
  }
  if (look === 'sand') {
    floor.lay(ring, lift, 0xa57b58)
    return
  }
  const [step, tint] = {
    // Square rubber tiles in four colours
    tiles: [1, (x, z) => [0x4a6fa0, 0x8a8d8d, 0xc9a94a, 0x9b9e9d, 0xa9574a][(Math.floor(x) * 2 + Math.floor(z)) % 5]],
    mosaic: [1.1, (x, z) => (Math.round(x / 1.1 - 0.5) + Math.round(z / 1.1 - 0.5)) & 1 ? 0xb8694c : 0xd9c7a6],
    gravel: [phone ? 1 : 0.5, (x, z) => [0x8f8d88, 0x9b9994, 0x86847f, 0xa5a29b][at(x * 2, z * 2) % 4]],
  }[look]
  for (const piece of cut(ring, step)) {
    const x = piece.reduce((s, p) => s + p[0], 0) / piece.length,
      z = piece.reduce((s, p) => s + p[1], 0) / piece.length
    floor.lay(piece, lift, tint(x, z))
  }
}
function timberFence(q) {
  for (const [a, b] of railings(q)) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = Math.max(1, Math.round(len / 1.9)),
      way = Math.atan2(a[1] - b[1], b[0] - a[0])
    for (let i = 0; i <= n; i++) {
      const [x, z] = along(a, b, i / n)
      box(0xa9763f, x, y(x, z) + 0.52, z, 0.1, 1.04, 0.1)
      if (i === n) continue
      const [u, v] = along(a, b, (i + 1) / n)
      for (const h of [0.3, 0.82]) beam(0xb98549, [x, y(x, z) + h, z], [u, y(u, v) + h, v], 0.04, 0.08)
    }
    const step = phone ? 0.34 : 0.19
    for (let s = step / 2; s < len; s += step) {
      const [x, z] = along(a, b, s / len)
      box(s % 0.6 < 0.3 ? 0xc9955a : 0xbd8a50, x, y(x, z) + 0.54, z, 0.095, 0.92, 0.022, undefined, 0, way, 0)
    }
  }
}
function gazebo(q, faces) {
  const [x, z] = q,
    g = y(x, z),
    six = (r) => circle(x, z, r, 6, PI / 6, PI / 6 + TAU)
  const post = six(1.72),
    eave = six(2.3)
  // Low places of the slope are filled below the boards.
  for (let i = 0; i < 6; i++) {
    const [a, b] = [six(1.95)[i], six(1.95)[(i + 1) % 6]]
    faces.quad([a[0], g - 0.5, a[1]], [b[0], g - 0.5, b[1]], [b[0], g + 0.16, b[1]], [a[0], g + 0.16, a[1]], 0x9d9488)
    faces.tri([x, g + 0.16, z], [b[0], g + 0.16, b[1]], [a[0], g + 0.16, a[1]], i % 2 ? 0xa87848 : 0xb18150)
    const [c, d] = [eave[i], eave[(i + 1) % 6]]
    faces.tri([c[0], g + 2.42, c[1]], [x, g + 3.5, z], [d[0], g + 2.42, d[1]], i % 2 ? 0x74432b : 0x824c31)
    beam(wood, [post[i][0], g + 2.44, post[i][1]], [post[(i + 1) % 6][0], g + 2.44, post[(i + 1) % 6][1]], 0.12, 0.16)
    box(wood, post[i][0], g + 1.3, post[i][1], 0.13, 2.4, 0.13)
  }
  orb(0x74432b, x, g + 3.52, z, 0.2)
  for (const [a, b] of gazeboSides(q)) {
    for (const h of [0.34, 1.06]) beam(wood, [a[0], g + h, a[1]], [b[0], g + h, b[1]], 0.06, 0.07)
    // Crossed laths
    const n = phone ? 3 : 5
    for (let i = 0; i < n; i++)
      for (const s of both) {
        const p = along(a, b, (i + (s > 0 ? 0 : 1)) / n),
          e = along(a, b, (i + (s > 0 ? 1 : 0)) / n)
        beam(0xd29a5c, [p[0], g + 0.36, p[1]], [e[0], g + 1.04, e[1]], 0.02, 0.035)
      }
    const p = along(a, [x, z], 0.16),
      e = along(b, [x, z], 0.16)
    beam(0xb87a42, [p[0], g + 0.56, p[1]], [e[0], g + 0.56, e[1]], 0.34, 0.05)
  }
  cyl(0x8a5a33, x, g + 0.5, z, 0.07, 0.7)
  cyl(0xbf8a50, x, g + 0.86, z, 0.44, 0.05)
}
function treeRing([x, z], i) {
  const g = y(x, z)
  cyl(mat.wall, x, g + 0.16, z, 0.58, 0.6, 0, i, 0, 0xa79d91)
  cyl(0x4f3f31, x, g + 0.45, z, 0.46, 0.04)
  // Two uneven courses of rubble
  if (!phone)
    for (let k = 0; k < 22; k++) {
      const top = k > 10,
        a = (k * TAU) / 11 + i + (top ? 0.28 : 0),
        r = top ? 0.53 : 0.57
      orb(mat.wall, x + Math.cos(a) * r, g + (top ? 0.4 : 0.16) + ((k * 5) % 3) * 0.015, z + Math.sin(a) * r, 0.42, 0.3, 0.26, [0xc2b7a8, 0xa2988c, 0xd0c5b4, 0x948b82][(k * 3 + i) % 4], 0, -a + PI / 2, ((k % 3) - 1) * 0.16, false)
    }
  // Every other ring already has a sapling, tied to a stake.
  if (i % 2) return
  const h = 1.5 + ((i * 7) % 5) * 0.16
  cyl(0x7a5f45, x, g + 0.45 + h / 2, z, 0.018, h)
  cyl(0xb28c5c, x + 0.1, g + 1.05, z, 0.02, 1.2)
  for (let k = 0; k < 5; k++) {
    const a = k * 2.4 + i,
      base = g + 0.45 + h * (0.5 + k * 0.1),
      r = 0.34 - k * 0.04,
      tip = [x + Math.cos(a) * r, base + 0.3, z + Math.sin(a) * r]
    rod(0x7a5f45, [x, base, z], tip, 0.008, false)
    for (const t of both) orb(k % 2 ? 0x86a24d : 0x779544, tip[0] + t * 0.07, tip[1] - 0.05 + t * 0.06, tip[2] - t * 0.05, 0.19, 0.13, 0.17, undefined, t, a, 0, false)
  }
}
function plaza(pavers, floor, faces) {
  const { x, z, r } = basin
  pavers.lay(circle(x, z, 5.5, 32), 0.09, white)
  for (const s of [3.2, 5.4]) floor.ribbon(circle(x, z, s, 32), 0.24, 0.1, 0x9c7f6d, true)
  for (let i = 0; i < 24; i++) {
    const a = (i * TAU) / 24,
      b = ((i + 1) * TAU) / 24,
      p = (t, s, h) => [x + Math.cos(t) * s, h, z + Math.sin(t) * s]
    faces.quad(p(a, r, 0), p(b, r, 0), p(b, r, 0.56), p(a, r, 0.56), 0xe9e4d8)
    faces.quad(p(a, r + 0.06, 0.56), p(b, r + 0.06, 0.56), p(b, r - 0.32, 0.56), p(a, r - 0.32, 0.56), 0xf4f0e6)
    faces.quad(p(a, r - 0.32, 0.56), p(b, r - 0.32, 0.56), p(b, r - 0.32, 0.2), p(a, r - 0.32, 0.2), 0xcfcabd)
  }
  cyl(mat.water, x, 0.4, z, r - 0.3, 0.05)
  cyl(0xf0ece1, x, 0.65, z, 0.16, 0.7)
  cyl(0xf4f0e6, x, 1.02, z, 0.62, 0.09)
  orb(0xf4f0e6, x, 0.96, z, 0.9, 0.3, 0.9)
  cyl(mat.water, x, 1.075, z, 0.54, 0.02)
}

let skins
function materials() {
  if (skins) return skins
  const weave = paint(64, 64, (c) => {
    c.clearRect(0, 0, 64, 64)
    c.strokeStyle = '#fff'
    c.lineWidth = 5
    for (const k of [0, 32, 64]) {
      c.beginPath()
      c.moveTo(k, 0)
      c.lineTo(k, 64)
      c.moveTo(0, k)
      c.lineTo(64, k)
      c.stroke()
    }
  })
  weave.wrapS = weave.wrapT = T.RepeatWrapping
  const pale = mat.brick.clone()
  pale.color.setRGB(2.5, 2.3, 2.05)
  return (skins = {
    pavers: pale,
    floor: std(0xffffff, { vertexColors: true, roughness: 0.94 }),
    lines: std(0xffffff, { vertexColors: true, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    faces: std(0xffffff, { vertexColors: true, roughness: 0.66, side: T.DoubleSide }),
    nets: std(0xffffff, { vertexColors: true, map: weave, transparent: true, alphaTest: 0.16, side: T.DoubleSide, depthWrite: false }),
  })
}
class Nets extends Sheet {
  // A square weave of twelve centimetres.
  panel(a, b, c, d, tint) {
    const w = Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.24,
      h = Math.hypot(d[0] - a[0], d[1] - a[1], d[2] - a[2]) / 0.24
    this.quad(a, b, c, d, tint)
    this.uv.splice(-12, 12, 0, 0, w, 0, w, h, 0, 0, w, h, 0, h)
  }
}
// Everything that stands or lies in the yards on one side of the quarter.
export function furnish(mine, name) {
  const [grass, pavers, floor, lines, faces, nets] = [new Sheet(), new Sheet(), new Sheet(), new Sheet(), new Sheet(), new Nets()]
  const here = (list, at = (q) => q) => list.filter((q) => mine(...at(q)))
  for (const ring of here(lawns, (q) => q[0])) {
    grass.lay(ring, 0.07, white)
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length],
        n = uphill(...a) ? Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3) : 1
      for (let k = 0; k < n; k++) {
        const p = along(a, b, k / n),
          e = along(a, b, (k + 1) / n)
        beam(mat.wall, [p[0], y(...p) + 0.06, p[1]], [e[0], y(...e) + 0.06, e[1]], 0.2, 0.15, 0xb9aea2)
      }
    })
  }
  for (const [line, w] of here(paths, (q) => q[0][0])) pavers.ribbon(line, w, 0.085, white)
  for (const q of here(courts, (q) => [q.x, q.z])) court(q, floor, lines, faces, nets)
  for (const q of here(grounds, (q) => q.ring[0])) {
    surface(q, floor)
    floor.ribbon(q.ring, 0.16, 0.11, 0x8d8478, true)
    if (q.fence) timberFence(q)
  }
  for (const [kind, x, z, turn, ...rest] of here(gear, (q) => [q[1], q[2]])) kinds[kind](rig(faces, x, z, turn), ...rest)
  for (const q of here(gazebos)) gazebo(q, faces)
  rings.forEach((q, i) => mine(...q) && treeRing(q, i))
  if (mine(basin.x, basin.z)) plaza(pavers, floor, faces)
  for (const [x, z, h] of here(thujas)) {
    const g = y(x, z),
      green = [0xdcebc0, 0xc6dcab, 0xe8f3cd][Math.round(x * 3 + z) % 3]
    // A column of dense scales, widest below the middle
    orb(mat.grass, x, g + h * 0.4, z, 0.92, h * 0.86, 0.92, green, 0, x)
    orb(mat.grass, x, g + h * 0.62, z, 0.62, h * 0.8, 0.62, green, 0, z)
  }
  for (const [x, z, w, d, tint] of here(beds)) flowers(x, 0.08, z, w, d, tint, 0.4)
  for (const [x, z, k] of here(benches)) bench(x, y(x, z), z, k)
  for (const [x, z] of here(lamps)) {
    const g = y(x, z)
    if (Math.abs(g) < 0.02) globes(x, z)
    else {
      cyl(iron, x, g + 1.9, z, 0.06, 3.8)
      orb(mat.bulb, x, g + 3.9, z, 0.42)
    }
  }
  const skin = materials()
  grass.finish(mat.grass, name + ' · lawns', false)
  pavers.finish(skin.pavers, name + ' · paths', false)
  floor.finish(skin.floor, name + ' · courts', false)
  lines.finish(skin.lines, name + ' · court lines', false)
  faces.finish(skin.faces, name + ' · playground', true)
  nets.finish(skin.nets, name + ' · nets', false)
}
