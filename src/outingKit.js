// Builds rooms and halls for the places of their own. Everything of one material becomes
// one mesh. Light from any number of lamps is worked out once, for every corner of every
// surface, and kept in the shape itself: a hall with eighty lamps costs nothing extra
// while you walk through it.
import * as T from 'three'
import { phone } from './engine.js'

const { PI, abs, max, min, hypot, ceil, sqrt } = Math

// The same picture again in every visit, never a different one.
export function dice(seed = 1) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// A picture painted by code. repeat: it goes on in both directions.
export function painted(w, h, draw, { repeat = true, colour = true } = {}) {
  const k = phone ? 0.5 : 1, c = document.createElement('canvas')
  c.width = max(1, Math.round(w * k))
  c.height = max(1, Math.round(h * k))
  const g = c.getContext('2d')
  g.scale(c.width / w, c.height / h)
  draw(g, w, h)
  const map = new T.CanvasTexture(c)
  if (repeat) map.wrapS = map.wrapT = T.RepeatWrapping
  if (colour) map.colorSpace = T.SRGBColorSpace
  map.anisotropy = phone ? 4 : 8
  return map
}

// Surfaces whose light is already in them. The lamps of the scene, which are there for
// people, do not light them a second time, but the room still shines in polished stone.
// bright is one number for all of them: the light can flicker or go down.
export function litMaterials(bright = { value: 1 }) {
  const all = []
  function lit(options = {}) {
    const { mirror = 1, ...more } = options
    const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0, envMapIntensity: mirror, ...more })
    m.onBeforeCompile = (shader) => {
      shader.uniforms.bright = bright
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec3 glow;varying vec3 vGlow;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow=glow;')
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vGlow;uniform float bright;')
        .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\ntotalEmissiveRadiance+=material.diffuseColor*vGlow*bright;material.diffuseColor=vec3(0.);')
        // A dark corner does not shine either.
        .replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\nradiance*=bright*min(1.,dot(vGlow,vec3(.45))+.12);')
    }
    m.customProgramCacheKey = () => 'lit'
    all.push(m)
    return m
  }
  return {
    lit, all, bright,
  }
}

const white = new T.Color(1, 1, 1)
// A heap of shapes that ends as one mesh for each material.
export function heap({ seed = 1 } = {}) {
  const heaps = new Map(), blocks = [], lamps = [], place = new T.Matrix4(), stack = []
  const roll = dice(seed), tint = new T.Color(), v = new T.Vector3(), n = new T.Vector3(), nm = new T.Matrix3()
  const list = (m) => heaps.get(m) ?? heaps.set(m, { p: [], n: [], uv: [], c: [], i: [], own: [] }).get(m)
  function push(m, geometry, matrix, colour = white, own = 0, size = 0) {
    const h = list(m), { position, normal, uv } = geometry.attributes, base = h.p.length / 3
    const all = matrix ? place.clone().multiply(matrix) : place
    nm.getNormalMatrix(all)
    tint.set(colour)
    const flip = all.determinant() < 0
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i).applyMatrix4(all)
      n.fromBufferAttribute(normal, i).applyMatrix3(nm).normalize()
      h.p.push(v.x, v.y, v.z)
      h.n.push(n.x, n.y, n.z)
      // size: the picture lies over the surface in metres, wherever the shape stands.
      if (size) {
        const a = abs(n.x), b = abs(n.y), c = abs(n.z)
        if (b > a && b > c) h.uv.push(v.x / size, v.z / size)
        else if (a > c) h.uv.push(v.z / size, v.y / size)
        else h.uv.push(v.x / size, v.y / size)
      } else h.uv.push(uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0)
      h.c.push(tint.r, tint.g, tint.b)
      h.own.push(own)
    }
    const { index } = geometry, count = index ? index.count : position.count
    for (let i = 0; i < count; i += 3) {
      const [a, b, c] = [0, 1, 2].map((k) => base + (index ? index.getX(i + k) : i + k))
      flip ? h.i.push(a, c, b) : h.i.push(a, b, c)
    }
  }
  const turned = (x, y, z, { rx = 0, ry = 0, rz = 0, s = 1 } = {}) =>
    new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), Array.isArray(s) ? new T.Vector3(...s) : new T.Vector3(s, s, s))
  const self = {
    roll, lamps, blocks,
    // Everything that follows stands in this frame, until out().
    into(x, y, z, turn = {}) {
      stack.push(place.clone())
      place.multiply(turned(x, y, z, typeof turn === 'number' ? { ry: turn } : turn))
      return self
    },
    out() {
      place.copy(stack.pop())
      return self
    },
    // A box by its middle and its whole sides. cut: large faces are divided, so that light
    // can change across them. size: metres that one picture covers. glow: shines by itself.
    // soft: rounds the edges a little, in metres.
    box(m, x, y, z, w, h, d, { colour, size = 0, cut = phone ? 2 : 1, glow = 0, soft = 0, shade = false, ...turn } = {}) {
      const g = soft ? rounded(w, h, d, min(soft, w / 2.01, h / 2.01, d / 2.01)) : new T.BoxGeometry(w, h, d, ceil(w / cut), ceil(h / cut), ceil(d / cut))
      push(m, g, turned(x, y, z, turn), colour, glow, size)
      if (shade) self.shade(x, y, z, w, h, d, turn.ry)
      return self
    },
    // Any shape of Three.js.
    add(m, geometry, x = 0, y = 0, z = 0, { colour, size = 0, glow = 0, ...turn } = {}) {
      push(m, geometry, turned(x, y, z, turn), colour, glow, size)
      return self
    },
    rod(m, x0, y0, z0, x1, y1, z1, r, { sides = phone ? 6 : 10, colour, glow = 0, r1 = r, caps = true } = {}) {
      const a = new T.Vector3(x0, y0, z0), b = new T.Vector3(x1, y1, z1), long = a.distanceTo(b)
      const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize())
      push(m, new T.CylinderGeometry(r1, r, long, sides, max(1, ceil(long / (phone ? 3 : 1.5))), !caps), new T.Matrix4().compose(a.lerp(b, 0.5), q, new T.Vector3(1, 1, 1)), colour, glow)
      return self
    },
    // An outline [[x, y], …] pulled along z. smooth: normals run round, as in a vault.
    pull(m, outline, z0, z1, { colour, size = 0, cut = phone ? 3 : 1.2, smooth = false, closed = false, inward = false, glow = 0 } = {}) {
      const rows = max(1, ceil(abs(z1 - z0) / cut)), pts = closed ? [...outline, outline[0]] : outline, p = [], uv = [], idx = [], nor = []
      const add = (x, y, z, nx, ny, u, w) => (p.push(x, y, z), nor.push(nx, ny, 0), uv.push(u, w))
      const dir = (i) => {
        const [ax, ay] = pts[i], [bx, by] = pts[i + 1], l = hypot(bx - ax, by - ay) || 1
        return [((by - ay) / l) * (inward ? -1 : 1), (-(bx - ax) / l) * (inward ? -1 : 1)]
      }
      let run = 0
      for (let i = 0; i + 1 < pts.length; i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[i + 1], l = hypot(bx - ax, by - ay), here = dir(i)
        const mix = (j) => {
          if (!smooth || j < 0 || j + 1 >= pts.length) return here
          const o = dir(j), k = hypot(o[0] + here[0], o[1] + here[1]) || 1
          return [(o[0] + here[0]) / k, (o[1] + here[1]) / k]
        }
        const na = mix(i - 1), nb = mix(i + 1), base = p.length / 3
        for (let k = 0; k <= rows; k++) {
          const z = z0 + ((z1 - z0) * k) / rows, w = size ? z / size : z
          add(ax, ay, z, ...na, size ? run / size : run, w)
          add(bx, by, z, ...nb, size ? (run + l) / size : run + l, w)
        }
        for (let k = 0; k < rows; k++) {
          const a = base + k * 2
          const flip = z1 > z0 !== inward
          flip ? idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) : idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3)
        }
        run += l
      }
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
      g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3))
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
      g.setIndex(idx)
      push(m, g, null, colour, glow)
      return self
    },
    // A lamp. power 1 is a bulb that makes a surface two metres away look well lit.
    // long: a tube of that length along x (turn it with ry); down: shines downwards only.
    lamp(x, y, z, { colour = 0xfff1d6, power = 1, long = 0, ry = 0, down = false, reach = 16 } = {}) {
      const at = new T.Vector3(x, y, z).applyMatrix4(place), along = new T.Vector3(Math.cos(ry), 0, -Math.sin(ry)).transformDirection(place)
      lamps.push({ x: at.x, y: at.y, z: at.z, ux: along.x, uz: along.z, long: long / 2, colour: new T.Color(colour), power: power * 9, down, reach })
      return self
    },
    // A block that keeps light from what is behind it: a pylon, a slab, a cupboard.
    shade(x, y, z, w, h, d, ry = 0) {
      const at = turned(x, y, z, { ry })
      blocks.push({ back: place.clone().multiply(at).invert(), w: w / 2, h: h / 2, d: d / 2, x: place.clone().multiply(at).elements[12], z: place.clone().multiply(at).elements[14], r: hypot(w, d) / 2 })
      return self
    },
    // Lights everything and puts it into the scene. ambient: light from everywhere;
    // ground: how much of it comes from below. corners: how dark a nook gets.
    done(parent, { ambient = 0x55524c, ground = 0.55, corners = true, name = '' } = {}) {
      const soft = new T.Color(ambient), group = new T.Group(), hidden = shadows(blocks)
      group.name = name
      for (const [m, h] of heaps) {
        const count = h.p.length / 3, glow = new Float32Array(count * 3)
        light(h, glow, { lamps, soft, ground, hidden, corners: corners && !phone ? blocks : null })
        const g = new T.BufferGeometry()
        g.setAttribute('position', new T.Float32BufferAttribute(h.p, 3))
        g.setAttribute('normal', new T.Float32BufferAttribute(h.n, 3))
        g.setAttribute('uv', new T.Float32BufferAttribute(h.uv, 2))
        g.setAttribute('color', new T.Float32BufferAttribute(h.c, 3))
        g.setAttribute('glow', new T.BufferAttribute(glow, 3))
        g.setIndex(count > 65535 ? new T.Uint32BufferAttribute(h.i, 1) : new T.Uint16BufferAttribute(h.i, 1))
        const o = new T.Mesh(g, m)
        o.renderOrder = m.transparent ? 1 : 0
        group.add(o)
      }
      heaps.clear()
      parent?.add(group)
      return group
    },
  }
  return self
}

// Is there a block between two points? Only blocks near the way are asked.
function shadows(blocks) {
  const a = new T.Vector3(), b = new T.Vector3()
  return (ax, ay, az, bx, by, bz) => {
    const far = hypot(bx - ax, bz - az)
    for (const q of blocks) {
      if (hypot(q.x - ax, q.z - az) > far + q.r) continue
      a.set(ax, ay, az).applyMatrix4(q.back)
      b.set(bx, by, bz).applyMatrix4(q.back)
      let lo = 0.02, hi = 0.98, out = false
      for (const [p, d, s] of [[a.x, b.x - a.x, q.w], [a.y, b.y - a.y, q.h], [a.z, b.z - a.z, q.d]]) {
        if (abs(d) < 1e-6) {
          if (abs(p) >= s) out = true
          continue
        }
        const t0 = (-s - p) / d, t1 = (s - p) / d
        lo = max(lo, min(t0, t1))
        hi = min(hi, max(t0, t1))
      }
      if (!out && lo < hi) return true
    }
    return false
  }
}
const rays = [[0, 1, 0], [0.8, 0.6, 0], [-0.8, 0.6, 0], [0, 0.6, 0.8], [0, 0.6, -0.8], [0.66, 0.35, 0.66], [-0.66, 0.35, 0.66], [0.66, 0.35, -0.66], [-0.66, 0.35, -0.66]]
function light(h, glow, { lamps, soft, ground, hidden, corners }) {
  const { p, n, own } = h, tangent = new T.Vector3(), side = new T.Vector3(), up = new T.Vector3()
  // Corners of neighbouring faces ask for the same light. The answer is kept.
  const known = new Map()
  for (let i = 0; i < p.length; i += 3) {
    const [x, y, z] = [p[i], p[i + 1], p[i + 2]], [nx, ny, nz] = [n[i], n[i + 1], n[i + 2]]
    if (own[i / 3]) {
      glow.fill(own[i / 3], i, i + 3)
      continue
    }
    const key = `${(x * 20) | 0},${(y * 20) | 0},${(z * 20) | 0},${(nx * 9) | 0},${(ny * 9) | 0},${(nz * 9) | 0}`
    const before = known.get(key)
    if (before !== undefined) {
      glow.copyWithin(i, before, before + 3)
      continue
    }
    known.set(key, i)
    // A little in front of the surface, or it would stand in its own shadow.
    const ox = x + nx * 0.04, oy = y + ny * 0.04, oz = z + nz * 0.04
    let open = 1
    if (corners?.length) {
      up.set(nx, ny, nz)
      tangent.set(abs(ny) > 0.9 ? 1 : 0, abs(ny) > 0.9 ? 0 : 1, 0).cross(up).normalize()
      side.crossVectors(up, tangent)
      let free = 0
      for (const [a, b, c] of rays) {
        const dx = tangent.x * a + up.x * b + side.x * c, dy = tangent.y * a + up.y * b + side.y * c, dz = tangent.z * a + up.z * b + side.z * c
        if (!hidden(ox, oy, oz, ox + dx * 1.6, oy + dy * 1.6, oz + dz * 1.6)) free++
      }
      open = 0.3 + (0.7 * free) / rays.length
    }
    const sky = (0.5 + 0.5 * ny) * (1 - ground) + ground
    let r = soft.r * sky * open, g = soft.g * sky * open, b = soft.b * sky * open
    for (const l of lamps) {
      // The nearest point of a tube.
      const t = l.long ? max(-l.long, min(l.long, (x - l.x) * l.ux + (z - l.z) * l.uz)) : 0
      const lx = l.x + l.ux * t - x, ly = l.y - y, lz = l.z + l.uz * t - z, d2 = lx * lx + ly * ly + lz * lz
      if (d2 > l.reach * l.reach) continue
      const d = sqrt(d2) || 1e-3, face = (lx * nx + ly * ny + lz * nz) / d
      // Light that wraps a little round an edge looks like light from the whole room.
      const falls = (face + 0.18) / 1.18
      if (falls <= 0) continue
      let e = (l.power * falls) / (d2 + 1.2)
      if (l.down) e *= max(0.06, min(1, (ly / d) * 1.5))
      e *= (1 - d2 / (l.reach * l.reach)) ** 2
      if (e < 0.004) continue
      if (hidden(ox, oy, oz, l.x + l.ux * t, l.y, l.z + l.uz * t)) e *= 0.12
      r += l.colour.r * e
      g += l.colour.g * e
      b += l.colour.b * e
    }
    glow[i] = r
    glow[i + 1] = g
    glow[i + 2] = b
  }
}
// A box with soft edges, cheap: one more ring of corners on each side.
function rounded(w, h, d, r) {
  const g = new T.BoxGeometry(1, 1, 1, 3, 3, 3), { position, normal } = g.attributes, v = new T.Vector3(), c = new T.Vector3()
  const put = (k, s) => (abs(k) > 0.4 ? (Math.sign(k) * s) / 2 : Math.sign(k) * (s / 2 - r))
  for (let i = 0; i < position.count; i++) {
    v.set(put(position.getX(i), w), put(position.getY(i), h), put(position.getZ(i), d))
    c.set(max(-w / 2 + r, min(w / 2 - r, v.x)), max(-h / 2 + r, min(h / 2 - r, v.y)), max(-d / 2 + r, min(d / 2 - r, v.z)))
    v.sub(c)
    const l = v.length()
    if (l > 1e-6) {
      v.divideScalar(l)
      normal.setXYZ(i, v.x, v.y, v.z)
      v.multiplyScalar(r).add(c)
      position.setXYZ(i, v.x, v.y, v.z)
    }
  }
  return g
}

// The floor of a hall that shines: what stands on it, upside down under a floor that lets
// a little through. Only for computers, and only for what does not move.
export function reflected(parent, group, y = 0) {
  if (phone) return null
  const twin = new T.Group()
  for (const o of group.children) {
    if (!o.isMesh) continue
    const m = new T.Mesh(o.geometry, o.material)
    twin.add(m)
  }
  twin.scale.y = -1
  twin.position.y = 2 * y
  parent.add(twin)
  return twin
}

// Words on a wall or a sign. lines: ['text', { size, colour, font, weight, at, align }]…
// The plate itself is a picture of w × h metres.
export function words(w, h, lines, { ground = null, dots = phone ? 150 : 300, round = 0, draw } = {}) {
  const map = painted(w * dots, h * dots, (g, W, H) => {
    if (ground) {
      g.fillStyle = ground
      g.beginPath()
      g.roundRect(0, 0, W, H, round * dots)
      g.fill()
    }
    draw?.(g, W, H, dots)
    lines.forEach(([text, { size = 0.6, colour = '#fff', font = '"Noto Sans Armenian","Inter",sans-serif', weight = 600, at, align = 'center', spacing = 0 } = {}], i) => {
      g.font = `${weight} ${size * H}px ${font}`
      g.fillStyle = colour
      g.textAlign = align
      g.textBaseline = 'middle'
      g.letterSpacing = spacing * size * H + 'px'
      const [x, y] = at ?? [0.5, (i + 0.5) / lines.length]
      g.fillText(text, x * W, y * H, W * 0.96)
    })
  }, { repeat: false })
  return map
}
