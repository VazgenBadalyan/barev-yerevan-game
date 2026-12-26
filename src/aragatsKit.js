// Walls, roofs, windows and tanks for the houses on Aragats. Everything of one
// material in one place becomes a single mesh, so a whole yard costs a few draw calls.
import * as T from 'three'
import { chance } from './aragatsGround.js'

const { PI, abs, hypot, sin, cos, min } = Math

export function picture(draw, size = 512) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  draw(c.getContext('2d'))
  const map = new T.CanvasTexture(c)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  return map
}
const grey = (v, warm = 0) => `rgb(${v + warm},${v},${v - warm})`

// Rough blocks of basalt in uneven rows. Pale, so the wall can tint it.
const masonry = () => picture((g) => {
  g.fillStyle = grey(150, 5)
  g.fillRect(0, 0, 512, 512)
  let y = 0
  for (let row = 0; y < 512; row++) {
    const h = row === 11 ? 512 - y : min(512 - y, 36 + chance(row, 201) * 14)
    const start = chance(row, 202) * 60
    let x = 0
    for (let i = 0; x < 512; i++) {
      const w = 512 - x < 90 ? 512 - x : 34 + chance(row, i, 203) * 52
      const v = 188 + chance(row, i, 204) * 62, warm = 2 + chance(row, i, 205) * 12
      for (const at of [x + start, x + start - 512]) {
        g.fillStyle = grey(v, warm)
        g.beginPath()
        g.roundRect(at + 2, y + 2, w - 4, h - 4, 7)
        g.fill()
        g.fillStyle = '#0000002e'
        g.fillRect(at + 5, y + h - 8, w - 10, 5)
        g.fillStyle = '#ffffff2e'
        g.fillRect(at + 5, y + 4, w - 10, 3)
      }
      x += w
    }
    y += h
    if (h <= 0) break
  }
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = chance(i, 208) < 0.5 ? '#00000020' : '#ffffff1c'
    g.fillRect(chance(i, 206) * 512, chance(i, 207) * 512, 3, 2)
  }
})

// Sheets of tin with a standing seam every half metre, and streaks of weather.
const sheet = () => picture((g) => {
  g.fillStyle = grey(222)
  g.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 8; i++) {
    g.fillStyle = grey(205 + chance(i, 211) * 40)
    g.fillRect(i * 64, 0, 64, 512)
    for (let k = 0; k < 12; k++) {
      g.fillStyle = chance(i, k, 212) < 0.6 ? '#00000012' : '#7a4a2018'
      const h = 60 + chance(i, k, 213) * 260
      g.fillRect(i * 64 + 6 + chance(i, k, 214) * 50, chance(i, k, 215) * (512 - h), 2 + chance(i, k, 216) * 6, h)
    }
    g.fillStyle = '#00000060'
    g.fillRect(i * 64 + 2, 0, 3, 512)
    g.fillStyle = '#ffffffa0'
    g.fillRect(i * 64 - 1, 0, 3, 512)
  }
  g.fillStyle = '#00000030'
  g.fillRect(0, 254, 512, 2)
})

export function materials() {
  const kind = (more) => new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, ...more })
  return {
    stone: kind({ map: masonry() }),
    tin: kind({ map: sheet() }),
    plain: kind({}),
    glass: new T.MeshPhongMaterial({ vertexColors: true, side: T.DoubleSide, specular: 0x8899aa, shininess: 70 }),
  }
}

export function kit(kinds, scene, sizes = {}) {
  const heaps = {}
  let place = ''
  const tint = new T.Color(), a = new T.Vector3(), b = new T.Vector3(), n = new T.Vector3()
  // A flat outline. The picture runs along its first side, so roofs start at the eaves.
  function face(kind, points, color) {
    const heap = (heaps[place + kind] ??= { kind, v: [], uv: [], c: [] })
    const size = sizes[kind] ?? (kind === 'stone' ? 2.9 : 4) // metres across one picture
    tint.set(color)
    a.fromArray(points[1]).sub(b.fromArray(points[0])).normalize()
    b.negate().add(n.fromArray(points[2]))
    n.crossVectors(b, a).normalize()
    b.crossVectors(a, n).normalize()
    if (b.y < -0.01) b.negate()
    for (let i = 2; i < points.length; i++)
      for (const p of [points[0], points[i - 1], points[i]]) {
        heap.v.push(...p)
        heap.uv.push((p[0] * a.x + p[1] * a.y + p[2] * a.z) / size, (p[0] * b.x + p[1] * b.y + p[2] * b.z) / size)
        heap.c.push(tint.r, tint.g, tint.b)
      }
  }
  // A box in a frame { o: [x, y, z], u: [x, z] along, n: [x, z] outwards }.
  function block(kind, { o, u, n: w }, [u0, u1, y0, y1, n0, n1], color) {
    const p = (i, j, k) => [o[0] + u[0] * i + w[0] * k, o[1] + j, o[2] + u[1] * i + w[1] * k]
    face(kind, [p(u0, y0, n1), p(u1, y0, n1), p(u1, y1, n1), p(u0, y1, n1)], color)
    face(kind, [p(u0, y0, n0), p(u1, y0, n0), p(u1, y1, n0), p(u0, y1, n0)], color)
    face(kind, [p(u0, y0, n0), p(u0, y0, n1), p(u0, y1, n1), p(u0, y1, n0)], color)
    face(kind, [p(u1, y0, n0), p(u1, y0, n1), p(u1, y1, n1), p(u1, y1, n0)], color)
    face(kind, [p(u0, y1, n0), p(u1, y1, n0), p(u1, y1, n1), p(u0, y1, n1)], color)
    face(kind, [p(u0, y0, n0), p(u1, y0, n0), p(u1, y0, n1), p(u0, y0, n1)], color)
  }
  function tube(kind, p, q, r, sides, color, caps = false) {
    const along = new T.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]).normalize()
    const s = new T.Vector3(abs(along.y) > 0.9 ? 1 : 0, abs(along.y) > 0.9 ? 0 : 1, 0).cross(along).normalize(), t = along.clone().cross(s)
    const ring = (o) => Array.from({ length: sides }, (_, i) => {
      const e = (i / sides) * PI * 2 + PI / sides, c = cos(e) * r, d = sin(e) * r
      return [o[0] + s.x * c + t.x * d, o[1] + s.y * c + t.y * d, o[2] + s.z * c + t.z * d]
    })
    const A = ring(p), B = ring(q)
    for (let i = 0; i < sides; i++) face(kind, [A[i], A[(i + 1) % sides], B[(i + 1) % sides], B[i]], color)
    if (caps) for (const end of [A, B]) face(kind, end, color)
  }
  return {
    face, block, tube,
    at: (name) => (place = name + '/'),
    done() {
      for (const { kind, v, uv, c } of Object.values(heaps)) {
        const g = new T.BufferGeometry()
        g.setAttribute('position', new T.Float32BufferAttribute(v, 3))
        g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
        g.setAttribute('color', new T.Float32BufferAttribute(c, 3))
        g.computeVertexNormals()
        const m = new T.Mesh(g, kinds[kind])
        m.castShadow = m.receiveShadow = true
        scene.add(m)
      }
    },
  }
}

// Four corners as a middle, a long direction u, a short one n and half sizes.
export function oblong(ring) {
  const [a, b, c, d] = ring, side = (p, q) => hypot(q[0] - p[0], q[1] - p[1])
  const [p, q, r] = side(a, b) + side(c, d) >= side(b, c) + side(d, a) ? [a, b, c] : [b, c, d]
  const L = side(p, q), W = side(q, r), u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L]
  let n = [u[1], -u[0]]
  if (n[0] * (r[0] - q[0]) + n[1] * (r[1] - q[1]) > 0) n = [-n[0], -n[1]]
  return { x: (a[0] + b[0] + c[0] + d[0]) / 4, z: (a[1] + b[1] + c[1] + d[1]) / 4, u, n, l: L / 2, w: W / 2 }
}

export function builder(k) {
  const on = (r, y) => ({ o: [r.x, y, r.z], u: r.u, n: r.n })
  const point = (r, i, y, j) => [r.x + r.u[0] * i + r.n[0] * j, y, r.z + r.u[1] * i + r.n[1] * j]

  // A roof over an oblong. hip is how far each end leans in: 0 makes a gable of
  // stone there, 1 a slope as steep as the long sides.
  function roof(r, y, rise, { hip = [1, 1], over = 0.4, color = 0x9aa7ae, wall = 0x8a7a6c, trim = 0x5c5a57 } = {}) {
    const slope = rise / r.w, l = r.l + over, w = r.w + over, low = y - slope * over
    const lean = hip.map((h) => (h ? min(w * h, l) : 0)), top = y + rise
    const R0 = point(r, -l + lean[0], top, 0), R1 = point(r, l - lean[1], top, 0)
    for (const s of [1, -1]) k.face('tin', [point(r, -l, low, s * w), point(r, l, low, s * w), R1, R0], color)
    ;[[-1, R0, lean[0]], [1, R1, lean[1]]].forEach(([e, R, h]) => {
      if (h) k.face('tin', [point(r, e * l, low, w), point(r, e * l, low, -w), R], color)
      else {
        k.face('stone', [point(r, e * r.l, y, r.w), point(r, e * r.l, y, -r.w), point(r, e * r.l, top, 0)], wall)
        for (const s of [1, -1]) k.face('plain', [point(r, e * l, low, s * w), point(r, e * l, top, 0), point(r, e * l, top - 0.2, 0), point(r, e * l, low - 0.2, s * w)], trim)
      }
      if (h) k.block('plain', on(r, low), e < 0 ? [-l, -l + 0.05, -0.16, 0.01, -w, w] : [l - 0.05, l, -0.16, 0.01, -w, w], trim)
    })
    for (const s of [1, -1]) k.block('plain', on(r, low), [-l, l, -0.16, 0.01, s > 0 ? w - 0.05 : -w, s > 0 ? w : -w + 0.05], trim)
    // The soffit, so nobody looks up into an empty attic.
    k.face('plain', [point(r, -l, low - 0.02, -w), point(r, l, low - 0.02, -w), point(r, l, low - 0.02, w), point(r, -l, low - 0.02, w)], trim)
  }

  // Walls along an outline, with outward frames for windows and doors.
  function walls(ring, low, high, color, kind = 'stone') {
    return ring.map(([x, z], i) => {
      const [p, q] = ring[(i + 1) % ring.length], long = hypot(p - x, q - z), u = [(p - x) / long, (q - z) / long]
      k.face(kind, [[x, low, z], [p, low, q], [p, high, q], [x, high, z]], color)
      return { o: [x, 0, z], u, n: [u[1], -u[0]], long }
    })
  }
  // The four walls of an oblong, in the order front (+n), back, left end, right end.
  function house(r, low, high, color, kind) {
    const c = [point(r, -r.l, 0, r.w), point(r, r.l, 0, r.w), point(r, r.l, 0, -r.w), point(r, -r.l, 0, -r.w)].map((p) => [p[0], p[2]])
    const s = walls(c, low, high, color, kind).map((e, i) => ({ ...e, n: [[r.n[0], r.n[1]], r.u, [-r.n[0], -r.n[1]], [-r.u[0], -r.u[1]]][i] }))
    return { front: s[0], right: s[1], back: s[2], left: s[3], ring: c }
  }

  function window(e, at, y, w, h, { frame = 0xd8d6cf, bars = 1, glass = 0x5b7080, sill = 0x7d736a, arch = false } = {}) {
    const f = { ...e, o: [e.o[0], y, e.o[2]] }, l = at - w / 2, r = at + w / 2, t = 0.07
    const P = (i, j, d) => [f.o[0] + f.u[0] * i + f.n[0] * d, y + j, f.o[2] + f.u[1] * i + f.n[1] * d]
    k.face('glass', [P(l, 0, 0.03), P(r, 0, 0.03), P(r, h, 0.03), P(l, h, 0.03)], glass)
    k.block('plain', f, [l - t, l, 0, h, 0, 0.08], frame)
    k.block('plain', f, [r, r + t, 0, h, 0, 0.08], frame)
    if (arch) {
      const steps = 7, bow = (i, R, d) => P(at - cos((i / steps) * PI) * R, h + sin((i / steps) * PI) * R, d)
      k.face('glass', Array.from({ length: steps + 1 }, (_, i) => bow(i, w / 2, 0.03)), glass)
      for (let i = 0; i < steps; i++) k.face('plain', [bow(i, w / 2, 0.08), bow(i + 1, w / 2, 0.08), bow(i + 1, w / 2 + 0.16, 0.08), bow(i, w / 2 + 0.16, 0.08)], sill)
    } else k.block('plain', f, [l - t, r + t, h, h + t, 0, 0.08], frame)
    k.block('plain', f, [l - 0.12, r + 0.12, -0.12, 0, 0, 0.16], sill)
    for (let i = 1; i <= bars; i++) k.block('plain', f, [l + (w * i) / (bars + 1) - 0.025, l + (w * i) / (bars + 1) + 0.025, 0, h, 0.03, 0.07], frame)
  }
  function door(e, at, y, w, h, color = 0x4c3a2e) {
    const f = { ...e, o: [e.o[0], y, e.o[2]] }
    k.block('plain', f, [at - w / 2 - 0.1, at + w / 2 + 0.1, 0, h + 0.1, 0, 0.05], 0x3a332d)
    k.block('plain', f, [at - w / 2, at + w / 2, 0, h, 0, 0.09], color)
    k.block('plain', f, [at + w / 2 - 0.16, at + w / 2 - 0.1, h * 0.45, h * 0.51, 0.09, 0.14], 0xb0aea8)
    k.block('stone', f, [at - w / 2 - 0.3, at + w / 2 + 0.3, -0.7, 0, 0, 0.8], 0xb0a598)
  }
  // Windows spread evenly along a wall.
  const row = (e, count, y, w, h, more) => {
    for (let i = 0; i < count; i++) window(e, (e.long * (i + 0.5)) / count, y, w, h, more)
  }
  return { on, point, roof, walls, house, window, door, row }
}
