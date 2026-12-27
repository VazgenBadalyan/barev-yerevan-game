import { acquireWriter, linear, releaseWriter, seal } from './panelWriter.js'
import { panelIndex } from './panelIndex.js'
import { weld } from './weld.js'
import { detail, sortOut } from './frontCells.js'
import { masonry } from './facadeMaterial.js'
import { isStone, isWindow, layout, roofSheet, wallCode, windowCode } from './wallCode.js'
import { FrontNotes } from './frontNotes.js'
import { moulding, quarry } from './wallTints.js'
import { elevation } from './elevation.js'
import * as T from 'three'
import { PI, box, cyl, decal, mesh, smoothGraphics, phone } from './engine.js'
import { smallNumbers, handOver } from './smallNumbers.js'
import { angle, cityPoint } from './republicPlan.js'

// Walls, relief bands and windows of a building in one draw call. The kinds of
// surface are drawn in facadeMaterial.js, where the list of numbers is.
const rose = 0,
  cream = 1
const white = 0xffffff
const clampTint = 0xebe0d5
export { masonry }
const corners = [0, 1, 2, 3],
  triangles = [0, 1, 2, 0, 2, 3]
const col = new T.Color()
function letGo() {
  this.array = null
}
export class Stone {
  constructor(material, pink = true, frameAngle = angle, toWorld = cityPoint, indexed = false) {
    this.indexed = indexed
    this.notes = indexed ? new FrontNotes() : null
    this.frameAngle = frameAngle
    this.toWorld = toWorld
    this.map = material
    this.kind = pink ? rose : cream
    if (indexed) return
    this.pos = []
    this.tex = []
    this.ids = []
    this.colors = []
  }
  frame(x, z, direction = 0) {
    return new Front(this, x, z, direction)
  }
  edge(a, b) {
    const [x, z] = a,
      [u, v] = b
    const f = this.frame((x + u) / 2, (z + v) / 2, Math.atan2(v - z, u - x))
    f.width = Math.hypot(u - x, v - z)
    return f
  }
  get vertexCount() {
    return this.indexed ? (this.writer?.count ?? 0) : this.ids.length
  }
  // "again" is for walls that can be built once more: when the graphics card has them,
  // nobody needs their numbers, and after a lost picture the block is built anew.
  finish(name, again = false) {
    const geo = new T.BufferGeometry()
    const b = this.writer ?? this
    const count = this.vertexCount
    const sealed = this.writer && seal(b.pos, count)
    const welded = this.indexed ? null : weld(b)
    if (welded) {
      for (const [key, n] of [['position', 3], ['uv', 2], ['patchID', 1], ['color', 3]]) geo.setAttribute(key, new T.BufferAttribute(welded[key], n))
      geo.setAttribute('normal', new T.BufferAttribute(welded.normal, 4, true))
      geo.setIndex(new T.BufferAttribute(welded.index, 1))
    } else
      for (const [key, data, n] of [
        ['position', b.pos, 3],
        ['uv', b.tex, 2],
        ['patchID', b.ids, 1],
        ['color', b.colors, 3],
      ])
        geo.setAttribute(key, !sealed ? new T.Float32BufferAttribute(data, n) : new T.BufferAttribute(n === 3 && data === b.pos ? sealed.position : data.slice(0, n * count), n))
    let cells = []
    if (this.writer) {
      let index
      if (b.tiers) ({ index, coarse: this.coarseCount, cells } = sortOut(b))
      else {
        index = panelIndex(count, b)
        this.coarseCount = b.coarseCount
      }
      geo.setIndex(new T.BufferAttribute(index, 1))
      geo.setAttribute('normal', new T.BufferAttribute(sealed.normal, 4, true))
      const [x, y, z, r] = sealed.ball
      geo.boundingSphere = new T.Sphere(new T.Vector3(x, y, z), r)
      if (again && count) {
        const [low, high] = sealed.box
        geo.boundingBox = new T.Box3(new T.Vector3(...low), new T.Vector3(...high))
        for (const data of [...Object.values(geo.attributes), geo.index]) data.onUpload(letGo)
      }
      releaseWriter(b)
      this.writer = null
    } else {
      if (!welded) geo.computeVertexNormals()
      geo.computeBoundingSphere()
      // The lists are four times as large as what was made of them.
      this.pos = []
      this.tex = []
      this.ids = []
      this.colors = []
    }
    // The page of a phone opens anew when the card loses them, so nobody needs them twice.
    if (phone) handOver(smallNumbers(geo))
    const part = mesh(geo, this.map, 0, 0, 0, true)
    part.name = name
    if (cells.length) {
      const list = (part.userData.details = cells.map((cell) => this.detail(part, cell, again)))
      part.onBeforeRender = (renderer, scene, { matrixWorld: { elements } }) => {
        for (const d of list) d.userData.look(elements[12], elements[14])
      }
    }
    return part
  }
  // The rails and mouldings of some houses, in the buffers of their walls.
  detail(part, cell, again) {
    const geo = new T.BufferGeometry(),
      { low, high } = cell
    for (const [key, data] of Object.entries(part.geometry.attributes)) geo.setAttribute(key, data)
    geo.setIndex(new T.BufferAttribute(cell.list, 1))
    cell.list = null
    if (again || phone) geo.index.onUpload(letGo)
    geo.boundingBox = new T.Box3(new T.Vector3(...low), new T.Vector3(...high))
    geo.boundingSphere = geo.boundingBox.getBoundingSphere(new T.Sphere())
    const piece = mesh(geo, this.map, 0, 0, 0, true)
    piece.name = part.name + ', close by'
    piece.userData.look = (x, z) => {
      const n = detail(cell, x, z, smoothGraphics)
      geo.setDrawRange(0, n)
      piece.visible = n > 0
    }
    return piece
  }
}
class Front {
  constructor(b, x, z, a) {
    this.b = b
    this.x = x
    this.z = z
    this.dir = a
    this.yaw = -b.frameAngle - a
    const p = b.toWorld(x, z)
    this.X = p.x
    this.Z = p.z
    this.cos = Math.cos(this.yaw)
    this.sin = Math.sin(this.yaw)
  }
  point(x, d) {
    return [this.X + x * this.cos + d * this.sin, this.Z - x * this.sin + d * this.cos]
  }
  // The same number for the same place of the city, whoever draws the panel.
  chance(x, y) {
    const hash = Math.sin((this.X + x * this.cos) * 17.12 + (this.Z - x * this.sin) * 31.71 + y * 4.29) * 7316.19
    return hash - Math.floor(hash)
  }
  // Glass one can look into from the pavement.
  low(x, lo, hi, z) {
    const street = elevation(this.X + x * this.cos + z * this.sin, this.Z - x * this.sin + z * this.cos)
    return lo - street < 2.2 && hi - street < 6.6
  }
  shift(x, d, turn = 0) {
    const c = Math.cos(this.dir),
      s = Math.sin(this.dir)
    return this.b.frame(this.x + c * x - s * d, this.z + s * x + c * d, this.dir + turn)
  }
  box(m, x, y, z, w, h, d, roll = 0, shadow = true) {
    const [X, Z] = this.point(x, z)
    box(moulding(m), X, y, Z, w, h, d, null, 0, this.yaw, roll, shadow)
  }
  pillar(x, z, start, end, r, tint = 0xd7af91) {
    const [X, Z] = this.point(x, z)
    tint = moulding(tint)
    cyl(tint, X, (start + end) / 2, Z, r, end - start)
    for (const [y, h, s] of [
      [start + 0.19, 0.38, 1.46],
      [start + 0.52, 0.24, 1.26],
      [end - 0.5, 0.2, 1.16],
      [end - 0.23, 0.33, 1.32],
    ])
      cyl(tint, X, y, Z, r * s, h)
  }
  sign(m, x, y, z, w, h) {
    const [X, Z] = this.point(x, z)
    decal(m, X, y, Z, w, h, this.yaw)
  }
  // Each quad uses face-local texture coordinates. Its last two vertices
  // can be darkened to bake the occlusion below a reveal or a sill.
  quad(points, kind = this.b.kind, tint = white, uv = null, shade = 1) {
    // A fraction means something else on a whole wall, see wallCode.js.
    if (kind % 1 && kind !== roofSheet) {
      const base = Math.floor(kind)
      if (isWindow(base)) kind = windowCode(kind, 1.35, 1.75, 0.99)
      else if (isStone(base) && (this.b.indexed || base !== 27)) kind = base
    }
    // A flat piece that turns its back to the street throws a shadow on itself: a dark
    // patch above an arch, whose angle runs from right to left. Then the corners are
    // taken the other way round. The lower two stay the lower two.
    const [p, q, r, s] = points
    if (p[2] === q[2] && p[2] === r[2] && p[2] === s[2] && (r[0] - p[0]) * (s[1] - q[1]) < (s[0] - q[0]) * (r[1] - p[1])) {
      points = [q, p, s, r]
      uv &&= [uv[1], uv[0], uv[3], uv[2]]
    }
    this.face(points, kind, tint, uv, shade)
  }
  face(points, kind, tint, uv, shade = 1) {
    const b = this.b
    // 2 to 5 are carved strips, 41 is brick and keeps its red.
    const base = Math.floor(kind)
    linear(col, base < 6 || (isStone(base) && base !== 41) ? moulding(tint) : tint)
    if (b.indexed) {
      b.writer ??= acquireWriter()
      for (const i of corners) {
        const [x, y, z] = points[i]
        b.writer.vertex(this, x, y, z, kind, col, i > 1 ? shade : 1, uv?.[i][0], uv?.[i][1])
      }
      return
    }
    for (const i of triangles) {
      const [x, y, z] = points[i]
      const light = i > 1 ? shade : 1
      b.pos.push(this.X + x * this.cos + z * this.sin, y, this.Z - x * this.sin + z * this.cos)
      b.colors.push(col.r * light, col.g * light, col.b * light)
      b.ids.push(kind)
      if (uv) b.tex.push(uv[i][0], uv[i][1])
      else b.tex.push((x + z + this.x * 0.74 + this.z * 0.34) / 6.9, y / 6.1)
    }
  }
  panel(x, lo, hi, z, w, tint = white, kind = this.b.kind, shade = 1) {
    if (w <= 0.001 || hi <= lo) return
    const l = x - w / 2,
      r = x + w / 2
    const { notes } = this.b
    if (notes) {
      // Bars that a drawing lays over its windows: the surface of a window has them already.
      if (kind === 21 && (w < 0.15 || hi - lo < 0.15) && notes.onPane(this, l, r, lo, hi, z, 0.1)) return
      if (kind >= 28 && kind < 30 && this.low(x, lo, hi, z)) {
        kind = 55
        tint = 0x2f2d2c
      } else if (kind >= 12 && kind < 21) {
        // Which way round the goods stand, and how bright it is inside.
        kind = Math.floor(kind) + 0.02 + 0.95 * this.chance(x, lo)
      }
    }
    // Field stone is for the lanes: nobody built three floors and more of it.
    if (kind >= 22 && kind < 23 && hi - lo > 8.6) kind += 10
    const base = Math.floor(kind)
    if (isStone(base) || isWindow(base)) return this.surface(l, r, lo, hi, z, tint, kind, shade)
    if (notes && kind === 21) notes.plain(this, l, r, lo, hi, z, tint, this.b.writer?.count ?? 0)
    const wide = w / (hi - lo)
    // Long shop windows show two or three rooms beside each other, not one pulled apart.
    const repeat = kind >= 21 || (kind >= 6 && kind < 12) ? 1 : Math.max(1, Math.round(kind >= 12 ? wide / 1.25 : wide / 4))
    if (this.b.indexed) {
      this.b.writer ??= acquireWriter()
      linear(col, kind < 6 || kind === 21 ? moulding(tint) : tint)
      return this.b.writer.rectangle(this, l, r, lo, hi, z, kind, col, shade, repeat)
    }
    const uv =
      kind >= 22
        ? [
            [l / 4.8, lo / 4.8],
            [r / 4.8, lo / 4.8],
            [r / 4.8, hi / 4.8],
            [l / 4.8, hi / 4.8],
          ]
        : kind < 2
          ? null
          : [
              [0.004, 0.006],
              [repeat - 0.004, 0.006],
              [repeat - 0.004, 0.994],
              [0.004, 0.994],
            ]
    this.quad(
      [
        [l, lo, z],
        [r, lo, z],
        [r, hi, z],
        [l, hi, z],
      ],
      kind,
      tint,
      uv,
      shade,
    )
  }
  // Stone and windows. The number of the surface also tells the shader where the
  // wall ends, or how big the window is and whether somebody is at home.
  surface(l, r, lo, hi, z, tint, kind, shade) {
    const b = this.b,
      w = r - l,
      h = hi - lo
    const map = layout(kind, w, h)
    if (!b.indexed) {
      const uv = map && [
        [map[0], map[2]],
        [map[1], map[2]],
        [map[1], map[3]],
        [map[0], map[3]],
      ]
      if (isWindow(Math.floor(kind))) kind = windowCode(kind, w, h, this.chance((l + r) / 2, lo))
      else if (kind < 27 || kind >= 28) kind = Math.floor(kind)
      return this.face(
        [
          [l, lo, z],
          [r, lo, z],
          [r, hi, z],
          [l, hi, z],
        ],
        kind,
        tint,
        uv,
        shade,
      )
    }
    const base = Math.floor(kind),
      glass = isWindow(base)
    if (glass) b.notes.pane(this, l, r, lo, hi, z, kind, b.writer)
    else {
      // Real brick keeps its red.
      if (base !== 41) tint = quarry(tint)
      b.notes.stone(this, l, r, lo, hi, z, tint, base, b.writer?.count ?? 0)
    }
    // Where the picture lies: at the left and right edge, and at the four corners.
    let u0, u1, v0, v1, v2, v3
    if (map) {
      u0 = map[0]
      u1 = map[1]
      v0 = v1 = map[2]
      v2 = v3 = map[3]
    }
    if (glass) kind = windowCode(kind, w, h, this.chance((l + r) / 2, lo))
    else if (h > 2.4) {
      // A whole wall: weathered below the roof edge and above the pavement.
      if (!map) {
        const from = (this.x * 0.74 + this.z * 0.34) % 69,
          left = this.ground(l, z),
          right = this.ground(r, z)
        u0 = (l + from) / 6.9
        u1 = (r + from) / 6.9
        v0 = (lo - left) / 6.1
        v1 = (lo - right) / 6.1
        v2 = (hi - right) / 6.1
        v3 = (hi - left) / 6.1
      }
      kind = wallCode(kind, hi)
    } else kind = base
    const writer = (b.writer ??= acquireWriter())
    linear(col, tint)
    const n = writer.upright(this, l, r, lo, hi, z, kind, col, shade) * 2,
      { tex } = writer
    if (u0 === undefined) {
      const at = z + this.x * 0.74 + this.z * 0.34
      u0 = (l + at) / 6.9
      u1 = (r + at) / 6.9
      v0 = v1 = lo / 6.1
      v2 = v3 = hi / 6.1
    }
    tex[n] = tex[n + 6] = u0
    tex[n + 2] = tex[n + 4] = u1
    tex[n + 1] = v0
    tex[n + 3] = v1
    tex[n + 5] = v2
    tex[n + 7] = v3
  }
  ground(x, z) {
    return elevation(this.X + x * this.cos + z * this.sin, this.Z - x * this.sin + z * this.cos)
  }
  cornice(w, y, deep = 0.62, tint = 0xd7b99e) {
    this.box(0x58473e, 0, y - 0.49, 0.018, w + 0.12, 0.15, 0.18, 0, false)
    this.box(tint, 0, y - 0.32, 0.12, w + 0.16, 0.23, deep)
    this.panel(0, y - 0.21, y + 0.16, 0.17, w + 0.06, clampTint, 4)
    this.box(tint, 0, y + 0.29, 0.14, w + 0.26, 0.27, deep * 1.49)
    this.box(0x7a675d, 0, y + 0.49, 0.16, w + 0.38, 0.127, deep * 1.64)
  }
  window(x, lo, hi, w, z = 0.056, seed = 0, framed = true) {
    const h = hi - lo,
      m = (lo + hi) / 2
    // A stone surround, and beside the glass the shadow it throws: above and on one
    // side, drawn first, because frontNotes.js takes later strips for bars. Between
    // casings that stand out the shade is all around.
    this.panel(x, lo - 0.09, hi + 0.12, z, w + 0.22, framed ? 0x51463e : 0xdccbb2)
    if (!framed) {
      this.panel(x - 0.02, hi, hi + 0.055, z + 0.023, w + 0.04, 0x4d433b, 21)
      this.panel(x - w / 2 - 0.02, lo, hi, z + 0.023, 0.04, 0x6e6157, 21)
    }
    const index = Math.abs(Math.round(seed + this.x * 3 + this.z)) % 6
    this.panel(x, lo, hi, z + 0.023, w, 0xb7c5d4, 6 + index, 0.82)
    if (!framed) return
    // No bars of its own: the surface of the glass has a frame and sashes, and two more
    // dark bars in front of them never stood where those are.
    this.box(0xc0a18b, x, lo - 0.102, z + 0.05, w + 0.38, 0.16, 0.33)
    for (const side of [-1, 1])
      this.box(0xc3a895, x + (w / 2 + 0.13) * side, m, z, 0.103, h + 0.26, 0.17, 0, false)
  }
  // Concentric archivolts and real intrados surfaces around a clear opening.
  arch(x, spring, r, base, top, width, depth, style = 'glass', offset = 0) {
    const n = r > 3 ? 26 : r > 1 ? 18 : 12
    const full = r > 1.1
    if (!full) {
      offset += 0.127
      depth = 0.094
    }
    const outer = r + (full ? 0.54 : 0.15)
    const side = width * 0.5 - r
    const z = offset
    for (const k of [-1, 1]) {
      this.panel(x + k * (r + side * 0.5), base, top, z, side + 0.012, white, this.b.kind, 0.84)
      this.quad(
        [
          [x + k * r, base, z],
          [x + k * r, base, z - depth],
          [x + k * r, spring, z - depth],
          [x + k * r, spring, z],
        ],
        this.b.kind,
        0xb0a19b,
        null,
        0.66,
      )
      this.panel(
        x + k * (r + (full ? 0.2 : 0.065)),
        base,
        spring,
        z + 0.06,
        full ? 0.39 : 0.13,
        0xe5dace,
        full ? 2 : this.b.kind,
      )
      this.box(
        full ? 0xd4b394 : 0xb79981,
        x + k * (r + 0.062),
        (base + spring) / 2,
        z + 0.102,
        full ? 0.124 : 0.083,
        spring - base,
        0.21,
        0,
        full,
      )
      if (full) this.box(0xd6b99f, x + k * (r + 0.28), spring - 0.14, z + 0.12, 0.92, 0.26, 0.47)
    }
    for (let i = 0; i < n; i++) {
      const a = (PI * i) / n,
        b = (PI * (i + 1)) / n
      const point = (theta, rad, d) => [x + rad * Math.cos(theta), spring + rad * Math.sin(theta), z + d]
      const l = point(a, r, 0),
        h = point(b, r, 0)
      this.quad([l, h, [h[0], top, z], [l[0], top, z]], this.b.kind, white, null, 0.84)
      this.quad([l, h, point(b, r, -depth), point(a, r, -depth)], this.b.kind, 0xbfa99a, null, 0.42)
      if (style !== 'pass') {
        this.quad(
          [
            point(a, r, -depth + 0.01),
            point(b, r, -depth + 0.01),
            [x, spring, z - depth + 0.01],
            [x, spring, z - depth + 0.01],
          ],
          6,
          0x52606a,
          [
            [0.5 + 0.48 * Math.cos(a), 0.12 + 0.84 * Math.sin(a)],
            [0.5 + 0.48 * Math.cos(b), 0.12 + 0.84 * Math.sin(b)],
            [0.5, 0.12],
            [0.5, 0.12],
          ],
        )
      }
      if (!full) {
        const m = (a + b) * 0.5
        this.box(
          0xddbc94,
          x + (r + 0.061) * Math.cos(m),
          spring + (r + 0.061) * Math.sin(m),
          z + 0.052,
          (r * PI) / n + 0.066,
          0.134,
          0.14,
          m + PI * 0.5,
          false,
        )
        continue
      }
      const u = (i * PI * r) / 1.74
      this.quad(
        [point(a, r, 0.065), point(b, r, 0.065), point(b, outer, 0.065), point(a, outer, 0.065)],
        2,
        0xe8d4bc,
        [
          [u / n, 0],
          [(u + (PI * r) / 1.74) / n, 0],
          [(u + (PI * r) / 1.74) / n, 0.99],
          [u / n, 0.99],
        ],
      )
      for (const [rad, tint, trim] of [
        [r + 0.025, 0xecd3ae, 0.12],
        [outer, 0xc7a58d, 0.14],
      ]) {
        const m = (a + b) * 0.5
        this.box(
          tint,
          x + rad * Math.cos(m),
          spring + rad * Math.sin(m),
          z + 0.124,
          rad * 2 * Math.sin(PI / n / 2) + 0.025,
          trim,
          0.21,
          m + PI * 0.5,
          false,
        )
      }
    }
    if (style === 'pass') return
    this.panel(x, base, spring, z - depth, 2 * r + 0.05, 0x443a30)
    const panes = Math.max(1, Math.round(r * 1.26))
    const floors = style === 'loft' ? 2 : 1
    for (let j = 0; j < floors; j++) {
      const y = base + ((spring - base) * j) / floors,
        h = (spring - base) / floors
      for (let k = 0; k < panes; k++) {
        const w = (r * 2) / panes
        this.panel(
          x - r + w * (k + 0.5),
          y + 0.08,
          y + h - 0.04,
          z - depth + 0.028,
          w - 0.09,
          style === 'gate' ? 0x564839 : 0xb4bfc5,
          6 + (Math.abs(Math.round(this.x + x * 4 + k + j * 2)) % 6),
          0.67,
        )
      }
      if (j === 1) this.box(0xac8c74, x, y, z - depth + 0.15, 2 * r, 0.32, 0.32)
    }
  }
}
