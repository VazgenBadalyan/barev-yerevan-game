// What the two stations in the daylight share: stone laid slab by slab, a ceiling that is
// built once and repeated, carved reliefs, the wet shine of an old granite floor.
import * as T from 'three'
import { reflected } from './reflections.js'
import { phone } from './engine.js'
import { dice, painted } from './outingKit.js'

const { PI, abs, max, min, hypot, floor, ceil, round, sqrt, sin, cos } = Math
export const soft = (a, b, x) => {
  const t = max(0, min(1, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

// ---------------------------------------------------------------- stone, slab by slab
// One picture holds several slabs, each with a joint round it.
// cell(n) gives the corner of slab n in the picture and its size.
export function slabs(cols, rows, w, h, draw, joint = 'rgba(20,18,16,.75)', line = 2.5) {
  const map = painted(cols * w, rows * h, (g) => {
    const roll = dice(cols * 7 + rows)
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      g.save()
      g.beginPath()
      g.rect(i * w, j * h, w, h)
      g.clip()
      g.translate(i * w, j * h)
      draw(g, w, h, roll, j * cols + i)
      // The joint, and an edge that is worn a little lighter.
      g.strokeStyle = 'rgba(255,250,240,.13)'
      g.lineWidth = line * 3
      g.strokeRect(0, 0, w, h)
      g.strokeStyle = joint
      g.lineWidth = line
      g.strokeRect(0, 0, w, h)
      g.restore()
    }
  })
  const count = cols * rows
  return { map, count, cell: (n) => [(n % cols) / cols, 1 - (floor(n / cols) + 1) / rows, 1 / cols, 1 / rows] }
}
const speck = (g, w, h, roll, n, tones, size = 2) => {
  for (let i = 0; i < n; i++) {
    g.fillStyle = tones[floor(roll() * tones.length)]
    const s = size * (0.5 + roll())
    g.fillRect(roll() * w, roll() * h, s, s)
  }
}
// Soft spots, light and dark: old water, iron in the stone, hands.
const clouds = (g, w, h, roll, n, from, to, light, dark) => {
  for (let i = 0; i < n; i++) {
    const r = from + roll() * (to - from), x = roll() * w, y = roll() * h, c = g.createRadialGradient(x, y, 0, x, y, r), [tone, a] = roll() > 0.5 ? light : dark
    c.addColorStop(0, `rgba(${tone},${a})`)
    c.addColorStop(1, `rgba(${tone},0)`)
    g.fillStyle = c
    g.fillRect(0, 0, w, h)
  }
}
// Grey granite and red granite are the same picture in another colour.
export const granite = () => slabs(4, 8, 256, 128, (g, w, h, roll) => {
  const v = 196 + floor(roll() * 44)
  g.fillStyle = `rgb(${v},${v},${v})`
  g.fillRect(0, 0, w, h)
  speck(g, w, h, roll, phone ? 500 : 1500, ['rgba(40,40,44,.34)', 'rgba(255,255,255,.34)', 'rgba(120,110,104,.4)', 'rgba(20,20,22,.3)'], 2.6)
  // Feet have polished some of it and scratched the rest.
  for (let i = 0; i < 5; i++) {
    g.strokeStyle = `rgba(255,255,255,${0.05 + roll() * 0.08})`
    g.lineWidth = 0.7
    g.beginPath()
    g.moveTo(roll() * w, roll() * h)
    g.lineTo(roll() * w, roll() * h)
    g.stroke()
  }
}, 'rgba(24,24,26,.8)', 2.2)
// Marble of Pambak and Gazgan: clouds and thin veins that all run one way in a slab.
export const marble = () => slabs(4, 8, 256, 128, (g, w, h, roll) => {
  const v = 208 + floor(roll() * 34)
  g.fillStyle = `rgb(${v},${v - 1},${v - 3})`
  g.fillRect(0, 0, w, h)
  clouds(g, w, h, roll, 9, 20, 90, ['255,252,244', 0.26], ['112,108,102', 0.12])
  const a = (roll() - 0.5) * 2.4, many = 2 + floor(roll() * 5)
  for (let i = 0; i < many; i++) {
    let x = roll() * w * 1.4 - w * 0.2, y = roll() * h
    g.strokeStyle = roll() > 0.4 ? `rgba(84,74,64,${0.1 + roll() * 0.22})` : `rgba(255,255,250,${0.16 + roll() * 0.26})`
    g.lineWidth = 0.7 + roll() * 1.7
    g.beginPath()
    g.moveTo(x, y)
    for (let n = 0; n < 9; n++) g.lineTo((x += 22 * cos(a) + roll() * 6), (y += 22 * sin(a) + (roll() - 0.5) * 13))
    g.stroke()
  }
  speck(g, w, h, roll, 160, ['rgba(255,255,255,.10)', 'rgba(60,54,48,.10)'], 2)
}, 'rgba(62,58,52,.5)', 2)
// Tuff: warm, matt, full of small holes and paler pebbles.
export const tuff = () => slabs(4, 8, 256, 128, (g, w, h, roll) => {
  const v = 198 + floor(roll() * 40)
  g.fillStyle = `rgb(${v},${v - 4},${v - 8})`
  g.fillRect(0, 0, w, h)
  clouds(g, w, h, roll, 12, 14, 64, ['255,236,214', 0.16], ['70,40,24', 0.11])
  speck(g, w, h, roll, phone ? 260 : 700, ['rgba(60,28,16,.42)', 'rgba(255,240,220,.22)', 'rgba(90,50,34,.3)'], 2.4)
}, 'rgba(52,30,18,.42)', 2)
// Raw concrete: the boards of its mould, bubbles, rust and the marks of old water.
export const concrete = () => painted(512, 512, (g, w, h) => {
  const roll = dice(31)
  g.fillStyle = '#cfcdc8'
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 8; i++) {
    g.fillStyle = `rgba(${roll() > 0.5 ? '255,250,238' : '96,88,74'},${0.04 + roll() * 0.08})`
    g.fillRect(0, i * 64, w, 64)
    g.fillStyle = 'rgba(70,62,50,.28)'
    g.fillRect(0, i * 64, w, 1.4)
  }
  clouds(g, w, h, roll, 60, 18, 100, ['255,248,232', 0.11], ['74,64,48', 0.13])
  speck(g, w, h, roll, 1500, ['rgba(50,44,34,.25)', 'rgba(255,250,240,.2)', 'rgba(60,54,44,.18)'], 2.2)
})
// Dressed blocks in courses without an end: one picture covers 4.8 × 4.8 metres.
export const blocks = (seed = 3, joint = 'rgba(46,26,18,.5)') => painted(1024, 1024, (g, w, h) => {
  const roll = dice(seed), rows = 12, high = h / rows
  g.fillStyle = '#d6d2cd'
  g.fillRect(0, 0, w, h)
  for (let j = 0; j < rows; j++) {
    const n = 5 + floor(roll() * 3), parts = Array.from({ length: n }, () => 0.6 + roll()), all = parts.reduce((a, b) => a + b, 0)
    let x = roll() * w
    for (const part of parts) {
      const wide = (part / all) * w, v = 188 + floor(roll() * 52), warm = floor(roll() * 12)
      // A block that crosses the edge of the picture comes in again on the other side.
      for (const at of [x - w, x]) {
        g.fillStyle = `rgb(${v},${v - warm * 0.5},${v - warm})`
        g.fillRect(at, j * high, wide, high)
        g.strokeStyle = 'rgba(255,248,238,.16)'
        g.lineWidth = 5
        g.strokeRect(at, j * high, wide, high)
        g.strokeStyle = joint
        g.lineWidth = 2
        g.strokeRect(at, j * high, wide, high)
      }
      x = (x + wide) % w
    }
  }
  clouds(g, w, h, roll, 60, 30, 170, ['255,240,222', 0.09], ['60,40,30', 0.1])
  speck(g, w, h, roll, phone ? 1500 : 6000, ['rgba(60,34,22,.3)', 'rgba(255,244,228,.24)', 'rgba(90,56,40,.24)'], 2.6)
})

// Collects flat pieces, one lot for each shade, and hands them to a heap.
export function laying(k, material, set, seed = 5) {
  const lots = new Map(), roll = dice(seed)
  const self = {
    roll,
    // The corners run round: a to b along the length of the slab, d above a. part: the share
    // of the slab that is there when it is cut at an edge, [u0, v0, u1, v1].
    piece(colour, a, b, c, d, { n = floor(roll() * set.count), part = [0, 0, 1, 1], turn = roll() > 0.5 } = {}) {
      const q = lots.get(colour) ?? lots.set(colour, { p: [], n: [], uv: [], i: [] }).get(colour), at = q.p.length / 3
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2]
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx
      const l = hypot(nx, ny, nz) || 1
      nx /= l
      ny /= l
      nz /= l
      const [u, v, w, h] = set.cell(n), [u0, v0, u1, v1] = part, U = (s) => u + w * (turn ? 1 - s : s), V = (s) => v + h * (turn ? 1 - s : s)
      for (const e of [a, b, c, d]) q.p.push(...e), q.n.push(nx, ny, nz)
      q.uv.push(U(u0), V(v0), U(u1), V(v0), U(u1), V(v1), U(u0), V(v1))
      q.i.push(at, at + 1, at + 2, at, at + 2, at + 3)
      return self
    },
    // A wall of courses from one point of the map to another. Seen from the front it runs
    // from left to right. shade(roll, u, y) gives the colour of a slab. holes: openings
    // [from, to, bottom, top]. lean: metres that the top stands out from the foot.
    wall([x0, z0], [x1, z1], y0, y1, { long = 0.8, high = 0.4, shade, lean = 0, holes = [], uneven = 0.35 } = {}) {
      const far = hypot(x1 - x0, z1 - z0), dx = (x1 - x0) / far, dz = (z1 - z0) / far, rows = max(1, round((y1 - y0) / high)), hh = (y1 - y0) / rows
      const at = (u, y) => {
        const o = (lean * (y - y0)) / (y1 - y0)
        return [x0 + dx * u - dz * o, y, z0 + dz * u + dx * o]
      }
      for (let j = 0; j < rows; j++) {
        const lo = y0 + j * hh, hi = lo + hh
        let u = 0, first = long * (0.3 + roll() * 0.7)
        while (u < far - 0.01) {
          const full = first || long * (1 - uneven + 2 * uneven * roll()), to = far - u - full < long * 0.3 ? far : u + full
          first = 0
          // A slab gives way to a door or a window.
          let parts = [[u, to]]
          for (const [a, b, c, d] of holes) if (hi > c + 0.01 && lo < d - 0.01) parts = parts.flatMap(([p, q]) => (q <= a || p >= b ? [[p, q]] : [p < a && [p, a], q > b && [b, q]].filter(Boolean)))
          const colour = shade(roll, (u + to) / 2, (lo + hi) / 2), n = floor(roll() * set.count), turn = roll() > 0.5
          for (const [p, q] of parts) if (q - p > 0.01) self.piece(colour, at(p, lo), at(q, lo), at(q, hi), at(p, hi), { n, turn, part: [min(1, (p - u) / full), 0, min(1, (q - u) / full), 1] })
          u = to
        }
      }
      return self
    },
    // A floor of rows, half a slab shifted from one to the next. tone(x, z) → the name of
    // the stone there, paint(name, roll) → a colour of it.
    floor(x0, x1, z0, z1, y, { long = 0.6, deep = 0.3, tone, paint, along = false } = {}) {
      const half = long / 2, [a0, a1, b0, b1] = along ? [z0, z1, x0, x1] : [x0, x1, z0, z1], rows = max(1, round((b1 - b0) / deep)), d = (b1 - b0) / rows, many = max(1, round((a1 - a0) / half)), w = (a1 - a0) / many
      const name = (i, b) => (along ? tone(b, a0 + (i + 0.5) * w) : tone(a0 + (i + 0.5) * w, b))
      for (let j = 0; j < rows; j++) {
        const lo = b0 + j * d, hi = lo + d
        let i = 0
        while (i < many) {
          // A whole slab where the stone goes on, half a one at the end of a band.
          const here = name(i, lo + d / 2), whole = (i + j) % 2 === 0 && i + 1 < many && name(i + 1, lo + d / 2) === here
          const n = whole ? 2 : 1, a = a0 + i * w, b = a + w * n, part = whole ? undefined : [0, 0, 0.5, 1], colour = paint(here, roll)
          along ? self.piece(colour, [lo, y, a], [lo, y, b], [hi, y, b], [hi, y, a], { part }) : self.piece(colour, [a, y, hi], [b, y, hi], [b, y, lo], [a, y, lo], { part })
          i += n
        }
      }
      return self
    },
    // glow: these pieces lie in the sun and have a light of their own.
    done(glow = 0) {
      for (const [colour, q] of lots) {
        const g = new T.BufferGeometry()
        g.setAttribute('position', new T.Float32BufferAttribute(q.p, 3))
        g.setAttribute('normal', new T.Float32BufferAttribute(q.n, 3))
        g.setAttribute('uv', new T.Float32BufferAttribute(q.uv, 2))
        g.setIndex(q.i)
        k.add(material, g, 0, 0, 0, { colour, glow })
      }
      lots.clear()
    },
  }
  return self
}

// A flat or bent field between four corners, a → b along, d above a, divided so that light
// can change across it. It looks to where a, b, c, d run round against the clock.
export function field(k, material, a, b, c, d, { cut = phone ? 2 : 1, size = 2, ...more } = {}) {
  const long = max(hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), hypot(c[0] - d[0], c[1] - d[1], c[2] - d[2])), high = max(hypot(d[0] - a[0], d[1] - a[1], d[2] - a[2]), hypot(c[0] - b[0], c[1] - b[1], c[2] - b[2]))
  const n = max(1, ceil(long / cut)), m = max(1, ceil(high / cut)), p = [], nor = [], idx = [], mix = (u, v, i) => (a[i] * (1 - u) + b[i] * u) * (1 - v) + (d[i] * (1 - u) + c[i] * u) * v
  const u = new T.Vector3(b[0] + c[0] - a[0] - d[0], b[1] + c[1] - a[1] - d[1], b[2] + c[2] - a[2] - d[2]).cross(new T.Vector3(d[0] + c[0] - a[0] - b[0], d[1] + c[1] - a[1] - b[1], d[2] + c[2] - a[2] - b[2])).normalize()
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) {
    p.push(mix(i / n, j / m, 0), mix(i / n, j / m, 1), mix(i / n, j / m, 2))
    nor.push(u.x, u.y, u.z)
    if (i < n && j < m) {
      const q = j * (n + 1) + i
      idx.push(q, q + 1, q + n + 2, q, q + n + 2, q + n + 1)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3))
  g.setIndex(idx)
  k.add(material, g, 0, 0, 0, { size, ...more })
}

// The same, but you say where it should look, and the corners may run round either way.
export function facing(k, material, [a, b, c, d], [x, y, z], more) {
  const p = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], q = [d[0] - a[0], d[1] - a[1], d[2] - a[2]]
  const there = (p[1] * q[2] - p[2] * q[1]) * x + (p[2] * q[0] - p[0] * q[2]) * y + (p[0] * q[1] - p[1] * q[0]) * z
  there > 0 ? field(k, material, a, b, c, d, more) : field(k, material, b, a, d, c, more)
}
// A piece of wall with a round arch in it, w × h metres, its foot at 0, looking to +z, and
// the inner side of the arch, `deep` metres long. r: half the opening, spring: where the
// round part begins. The stones are cut to run through.
export function arch(k, material, { w, h, r, spring = 0.3, at = 0, deep = 0.6, size = 4.8, colour, inner = colour, shift = 0, cut = phone ? 1 : 0.55, glow = 0 }) {
  const p = [], n = [], uv = [], idx = [], P = [], N = [], UV = [], IDX = []
  const column = (u0, b0, u1, b1) => {
    const m = max(1, ceil((h - min(b0, b1)) / cut))
    for (let j = 0; j <= m; j++) for (const [u, b] of [[u0, b0], [u1, b1]]) {
      const y = b + ((h - b) * j) / m
      p.push(u, y, 0)
      n.push(0, 0, 1)
      uv.push((u + shift) / size, y / size)
      if (j < m && u === u1) {
        const q = p.length / 3 - 2
        idx.push(q, q + 1, q + 3, q, q + 3, q + 2)
      }
    }
  }
  const plain = (a, b) => {
    const many = max(1, ceil((b - a) / cut))
    for (let i = 0; i < many; i++) column(a + ((b - a) * i) / many, 0, a + ((b - a) * (i + 1)) / many, 0)
  }
  if (w / 2 + at - r > 0.01) plain(-w / 2, at - r)
  if (w / 2 - at - r > 0.01) plain(at + r, w / 2)
  const steps = phone ? 12 : 22, round_ = Array.from({ length: steps + 1 }, (_, i) => [at - r * cos((i * Math.PI) / steps), spring + r * sin((i * Math.PI) / steps)])
  for (let i = 0; i < steps; i++) column(round_[i][0], round_[i][1], round_[i + 1][0], round_[i + 1][1])
  if (deep) {
    const line = [[at - r, 0], ...round_, [at + r, 0]], rows = max(1, ceil(deep / 0.8))
    let run = 0
    for (let i = 0; i + 1 < line.length; i++) {
      const [a, b] = line[i], [c, d] = line[i + 1], l = hypot(c - a, d - b), nx = (d - b) / l, ny = -(c - a) / l, base = P.length / 3
      for (let j = 0; j <= rows; j++) for (const [x, y, s] of [[a, b, 0], [c, d, l]]) {
        P.push(x, y, (-deep * j) / rows)
        N.push(nx, ny, 0)
        UV.push((-deep * j) / rows / size, (run + s) / size)
      }
      for (let j = 0; j < rows; j++) IDX.push(base + j * 2, base + j * 2 + 3, base + j * 2 + 1, base + j * 2, base + j * 2 + 2, base + j * 2 + 3)
      run += l
    }
  }
  for (const [a, b, c, d, tint] of [[p, n, uv, idx, colour], [P, N, UV, IDX, inner]]) if (d.length) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(a, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(b, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(c, 2))
    g.setIndex(d)
    k.add(material, g, 0, 0, 0, { colour: tint, glow })
  }
}

// ---------------------------------------------------------------- one piece, many places
// Takes what heap.done gave and repeats it along the platform: one draw call for each
// material, however long the hall. places: [[x, y, z], …] in the frame of the parent.
export function repeated(parent, piece, places) {
  const all = new T.Group(), m = new T.Matrix4()
  for (const o of [...piece.children]) {
    const many = new T.InstancedMesh(o.geometry, o.material, places.length)
    places.forEach(([x, y, z], i) => many.setMatrixAt(i, m.makeTranslation(x, y, z)))
    many.renderOrder = o.renderOrder
    many.computeBoundingSphere()
    all.add(many)
  }
  all.free = () => all.children.forEach((o) => o.dispose())
  parent?.add(all)
  return all
}
// The same things once more upside down, under a floor that lets a little through.
export function under(parent, group, y = 0) {
  const twin = new T.Group()
  for (const o of group.children) {
    const q = o.isInstancedMesh ? new T.InstancedMesh(o.geometry, o.material, o.count) : new T.Mesh(o.geometry, o.material)
    if (o.isInstancedMesh) {
      q.instanceMatrix.copy(o.instanceMatrix)
      q.computeBoundingSphere()
    }
    twin.add(q)
  }
  twin.free = () => twin.children.forEach((o) => o.dispose?.())
  twin.scale.y = -1
  twin.position.y = 2 * y
  parent.add(twin)
  return twin
}
// A long row costs a lot even where nobody looks. sets: [{ places, fine, far, near, middle,
// round }]: groups made by repeated() or under() for the same places, the far ones simpler.
// round: a ball around one piece, its centre lies `middle` metres further along z.
// look(camera) before every picture: what is behind you or beside your view is left out,
// and beyond `near` metres the simpler pieces take over.
export function inSight(parent, sets) {
  const eye = new T.Vector3(), way = new T.Vector3(), back = new T.Matrix4()
  const rows = sets.map(({ places, fine, far, near = 99, middle = 0, round: ball }) => {
    const meshes = (groups, grade) => groups.flatMap((g) => g.children).map((mesh) => ({ mesh, grade, all: mesh.instanceMatrix.array.slice(), last: null }))
    return { places, near, middle, ball, state: new Uint8Array(places.length).fill(2), meshes: far ? [...meshes(fine, 2), ...meshes(far, 1)] : meshes(fine, 0) }
  })
  function write({ state, meshes }) {
    for (const q of meshes) {
      const here = []
      state.forEach((is, i) => (q.grade ? is === q.grade : is) && here.push(i))
      const key = here.join()
      if (key === q.last) continue
      q.last = key
      here.forEach((i, j) => q.mesh.instanceMatrix.array.set(q.all.subarray(16 * i, 16 * i + 16), 16 * j))
      q.mesh.instanceMatrix.needsUpdate = true
      q.mesh.count = here.length
      q.mesh.visible = here.length > 0
    }
  }
  rows.forEach(write)
  return {
    look(camera) {
      back.copy(parent.matrixWorld).invert()
      eye.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(back)
      way.set(0, 0, -1).transformDirection(camera.matrixWorld).transformDirection(back)
      // On the map the view is a wedge. It opens when you look up or down, and a little more
      // is kept for a quick turn, because this is worked out one picture earlier.
      const flat = hypot(way.x, way.z) || 1e-6, tall = Math.tan((camera.fov * PI) / 360), low = flat - tall * abs(way.y)
      const open = low > 0.05 ? min(PI, Math.atan((tall * camera.aspect) / low) + 0.16) : PI, c = cos(open), s = sin(open), fx = way.x / flat, fz = way.z / flat
      for (const row of rows) {
        row.places.forEach(([x, , z], i) => {
          const dx = x - eye.x, dz = z + row.middle - eye.z, d = hypot(dx, dz), ahead = dx * fx + dz * fz, aside = abs(dx * fz - dz * fx)
          const seen = d < row.ball || open >= PI / 2 || (ahead > -row.ball && aside * c - ahead * s < row.ball)
          // A step to and fro on the border changes nothing.
          row.state[i] = !seen ? 0 : d < row.near + (row.state[i] === 2 ? 1 : 0) ? 2 : 1
        })
        write(row)
      }
    },
  }
}
// Changes the light that a heap has worked out: fn(x, y, z, nx, ny, nz) → a share.
export function dim(group, fn, only = null) {
  for (const o of group.children) {
    if (only && !only.includes(o.material)) continue
    const { position: p, normal: n, glow } = o.geometry.attributes
    for (let i = 0; i < p.count; i++) {
      const s = fn(p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i))
      if (s !== 1) glow.setXYZ(i, glow.getX(i) * s, glow.getY(i) * s, glow.getZ(i) * s)
    }
    glow.needsUpdate = true
  }
  return group
}

// ---------------------------------------------------------------- the shine of the floor
// Polished granite: you see the ceiling and the sky in it, faintly in front of your feet
// and strongly far away.
export function wetFloor(paint, map, { near = 0.95, far = 0.58, roughness = 0.24, mirror = 0.9 } = {}) {
  const m = paint.lit({ map, roughness, transparent: !phone, mirror }), own = m.onBeforeCompile
  if (phone) return m
  m.onBeforeCompile = (shader, renderer) => {
    own(shader, renderer)
    shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `#include <opaque_fragment>
gl_FragColor.a=mix(${far.toFixed(3)},${near.toFixed(3)},pow(clamp(abs(dot(normalize(vViewPosition),normal)),0.,1.),.5));
gl_FragColor.a=mix(gl_FragColor.a,.97,smoothstep(1.1,2.1,vGlow.r));`)
  }
  m.customProgramCacheKey = () => 'lit-wet' + near + far
  return m
}
// What polished things see round them, painted small: no need to look at the real hall.
// draw(g, w, h): the middle of the picture is one end of the hall, the quarters are the
// sides; the upper half is up.
export function surroundings(renderer, materials, draw) {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 128
  draw(c.getContext('2d'), 256, 128)
  const map = new T.CanvasTexture(c)
  map.mapping = T.EquirectangularReflectionMapping
  map.colorSpace = T.SRGBColorSpace
  const env = reflected(renderer, map)
  map.dispose()
  for (const m of materials) {
    m.envMap = env.texture
    m.needsUpdate = true
  }
  return env
}

// ---------------------------------------------------------------- carved stone
// A picture in stone: height(x, y) in metres over the wall, for a field of w × h metres
// with 0, 0 in the lower left corner. Where nothing stands out there is no shape at all,
// the wall behind it shows. Looks towards +z.
export function carved(w, h, height, fine = phone ? 0.055 : 0.03, { size = 1 } = {}) {
  const nx = ceil(w / fine), ny = ceil(h / fine), sx = w / nx, sy = h / ny, H = new Float32Array((nx + 1) * (ny + 1)), at = (i, j) => j * (nx + 1) + i
  for (let j = 1; j < ny; j++) for (let i = 1; i < nx; i++) H[at(i, j)] = height(i * sx, j * sy)
  const known = new Int32Array(H.length).fill(-1), p = [], n = [], uv = [], idx = []
  const corner = (i, j) => {
    const q = at(i, j)
    if (known[q] >= 0) return known[q]
    const l = H[at(max(0, i - 1), j)], r = H[at(min(nx, i + 1), j)], d = H[at(i, max(0, j - 1))], u = H[at(i, min(ny, j + 1))]
    const a = (l - r) / (2 * sx), b = (d - u) / (2 * sy), s = 1 / sqrt(a * a + b * b + 1)
    p.push(i * sx, j * sy, H[q] || -0.03)
    n.push(a * s, b * s, s)
    uv.push((i * sx) / size, (j * sy) / size)
    return (known[q] = p.length / 3 - 1)
  }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    if (!(H[at(i, j)] || H[at(i + 1, j)] || H[at(i, j + 1)] || H[at(i + 1, j + 1)])) continue
    const a = corner(i, j), b = corner(i + 1, j), c = corner(i + 1, j + 1), d = corner(i, j + 1)
    // Cut along the flatter diagonal, so that ridges stay clean.
    abs(H[at(i, j)] - H[at(i + 1, j + 1)]) < abs(H[at(i + 1, j)] - H[at(i, j + 1)]) ? idx.push(a, b, c, a, c, d) : idx.push(a, b, d, b, c, d)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(n, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  return g
}
// Shapes to carve with. Each is [x0, y0, x1, y1, test]: where it may be, and its height.
export const chisel = {
  // A limb: thick at one end (r0), thin at the other, round on top. high: how far it
  // stands out. over: it lies on something that is already that high.
  limb: (x0, y0, r0, x1, y1, r1, high = min(r0, r1) * 1.2, over = 0) => {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1e-6, r = max(r0, r1)
    return [min(x0, x1) - r, min(y0, y1) - r, max(x0, x1) + r, max(y0, y1) + r, (x, y) => {
      const t = max(0, min(1, ((x - x0) * dx + (y - y0) * dy) / l2)), w = r0 + (r1 - r0) * t, d = hypot(x - x0 - dx * t, y - y0 - dy * t) / w
      return d < 1 ? over + high * sqrt(1 - d * d) : 0
    }]
  },
  // A round body, longer than wide, turned by a.
  egg: (cx, cy, rx, ry, a = 0, high = min(rx, ry) * 0.8, over = 0) => {
    const c = cos(a), s = sin(a), r = max(rx, ry)
    return [cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry, d = u * u + v * v
      return d < 1 ? over + high * sqrt(1 - d) : 0
    }]
  },
  // A scale of the great fan: a disc that dips in the middle, has a rim and tilts towards a.
  scale: (cx, cy, r, high = 0.05, over = 0, a = 0) => {
    const c = cos(a), s = sin(a)
    return [cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const u = (x - cx) * c + (y - cy) * s, d = hypot(x - cx, y - cy) / r
      return d < 1 ? over + high * (d > 0.8 ? 1 : 0.55 + 0.35 * d) + high * 0.5 * (u / r) : 0
    }]
  },
  ray: (x0, y0, x1, y1, r = 0.02, high = 0.04) => {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy
    return [min(x0, x1) - r, min(y0, y1) - r, max(x0, x1) + r, max(y0, y1) + r, (x, y) => {
      const t = ((x - x0) * dx + (y - y0) * dy) / l2, w = r * (1 - t)
      if (t < 0 || t > 1) return 0
      const d = hypot(x - x0 - dx * t, y - y0 - dy * t) / w
      return d < 1 ? high * (1 - d * 0.7) : 0
    }]
  },
  slab: (cx, cy, w, h, a = 0, high = 0.06, over = 0) => {
    const c = cos(a), s = sin(a), r = hypot(w, h) / 2
    return [cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const u = abs((x - cx) * c + (y - cy) * s) - w / 2, v = abs((y - cy) * c - (x - cx) * s) - h / 2
      return max(u, v) < 0 ? over + high : 0
    }]
  },
}
// One height out of many shapes: the highest counts. merge: neighbours grow together.
export function sculpture(shapes, merge = 0.03) {
  const grid = new Map(), cell = 0.25, key = (i, j) => (i + 512) * 4096 + j + 512
  shapes.forEach((q, n) => {
    for (let i = floor(q[0] / cell); i <= floor(q[2] / cell); i++) for (let j = floor(q[1] / cell); j <= floor(q[3] / cell); j++) {
      const at = key(i, j)
      grid.has(at) ? grid.get(at).push(n) : grid.set(at, [n])
    }
  })
  return (x, y) => {
    let best = 0
    for (const n of grid.get(key(floor(x / cell), floor(y / cell))) ?? []) {
      const v = shapes[n][4](x, y)
      if (!v) continue
      const d = abs(v - best)
      best = max(v, best) + (merge && best && d < merge ? ((merge - d) * (merge - d)) / (4 * merge) : 0)
    }
    return best
  }
}
