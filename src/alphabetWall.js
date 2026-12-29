import * as T from 'three'
import { mesh, paint, phone, scene, std } from './engine.js'
import { elevation } from './elevation.js'
import { evening } from './squareShow.js'
import { rings } from './alphabetWallLetters.js'
import { atlas, brassSheet, plateSheet } from './alphabetWallBrass.js'
import { letterPlace } from './alphabetWallPlace.js'
import { band, bays, crown, field, ledges, pier, thick, wallName } from './alphabetWallPlan.js'
import { handOver, smallNumbers } from './smallNumbers.js'

// The march of the Armenian letters: orange tuff on a foot of rough basalt, 33 pale
// fields of travertine, and on each one or two letters of brushed steel over brass.
const course = 0.285
const luck = (n) => {
  const s = Math.sin(n * 91.17 + 4.3) * 7316.19
  return s - Math.floor(s)
}

// ------------------------------------------------------------------ the stones

const pickOf = (list, n) => list[Math.floor(luck(n) * list.length)]
// Four columns of blocks as wide as a pilaster, and four more in bond for wide walls.
function tuff() {
  return paint(1024, 1024, (c, w, h) => {
    const cell = w / 8,
      row = h / 8
    const block = (x, y, bw, n) => {
      const rare = luck(n * 3.7 + 1)
      c.fillStyle = rare > 0.985 ? '#b58467' : rare > 0.94 ? '#cfae8d' : pickOf(['#c49b78', '#bf9470', '#c8a07e', '#bb8f6c', '#c69a7c', '#c09876'], n)
      c.fillRect(x, y, bw, row)
      for (let i = 0; i < bw * 2.6; i++) {
        const a = luck(n + i * 1.31), b = luck(n * 2.1 + i * 0.77), s = luck(i * 3.3 + n)
        c.fillStyle = s > 0.86 ? '#7a553ea0' : s > 0.7 ? '#e2c4a660' : s > 0.35 ? '#a87a582a' : '#d9b18e30'
        const d = s > 0.86 ? 1 + 2.4 * luck(i + n) : 1.5 + 5 * luck(i * 7 + n)
        c.beginPath()
        c.ellipse(x + a * bw, y + b * row, d, d * (0.5 + 0.4 * luck(i)), 3 * a, 0, 7)
        c.fill()
      }
      c.fillStyle = `rgba(${rare > 0.5 ? '60,34,18' : '255,226,190'},${0.02 + 0.07 * luck(n + 9)})`
      c.fillRect(x, y, bw, row)
      c.fillStyle = '#7f5c44a0'
      c.fillRect(x, y, bw, 2)
      c.fillRect(x, y, 2, row)
      c.fillStyle = '#eed2b530'
      c.fillRect(x + 2, y + 2, bw - 2, 2)
    }
    for (let j = 0; j < 8; j++) {
      for (let i = 0; i < 4; i++) block(i * cell, j * row, cell, i + j * 11)
      // In bond, the last block of a row goes on at its beginning.
      const from = (j % 2 ? 0.5 : 0) * cell
      for (let i = -1; i < 4; i++) {
        const x = Math.max(4 * cell, 4 * cell + from + i * cell),
          end = Math.min(w, 5 * cell + from + i * cell)
        if (end > x) block(x, j * row, end - x, 200 + (i < 0 ? 3 : i) + j * 13)
      }
    }
  })
}
// Two fields beside each other: pale slabs full of holes, rust and the dirt of the street.
function travertine() {
  return paint(1024, 1024, (c, w, h) => {
    for (const k of [0, 1]) {
      const X = (k * w) / 2,
        W = w / 2
      c.save()
      c.beginPath()
      c.rect(X, 0, W, h)
      c.clip()
      const rows = k ? [0, 0.15, 0.33, 0.5, 0.68, 0.85, 1] : [0, 0.17, 0.34, 0.52, 0.66, 0.83, 1]
      for (let j = 0; j + 1 < rows.length; j++) {
        const y = rows[j] * h,
          t = (rows[j + 1] - rows[j]) * h,
          cut = X + W * (0.22 + 0.56 * luck(j * 5 + k * 3 + 1))
        for (const [a, b, n] of [[X, cut, j + k * 9], [cut, X + W, j + 40 + k * 9]]) {
          c.fillStyle = pickOf(['#cfcac2', '#cac4bb', '#d3cec7', '#c7c0b6', '#d0c9bf'], n)
          c.fillRect(a, y, b - a, t)
          for (let i = 0; i < 26; i++) {
            c.fillStyle = luck(i + n) > 0.5 ? '#ffffff16' : '#8f7f6c14'
            c.beginPath()
            c.ellipse(a + luck(i * 3 + n) * (b - a), y + luck(i * 5 + n) * t, 20 + 60 * luck(i * 7), 5 + 12 * luck(i), 0, 0, 7)
            c.fill()
          }
        }
        c.fillStyle = '#85796b90'
        c.fillRect(X, y, W, 1.6)
        c.fillRect(cut, y, 1.6, t)
      }
      // The holes lie in nests.
      for (let nest = 0; nest < 34; nest++) {
        const x = X + luck(nest * 7.7 + k) * W,
          y = luck(nest * 3.1 + k * 5) * h,
          many = 3 + 17 * luck(nest * 1.9 + k)
        for (let i = 0; i < many; i++) {
          const a = x + (luck(i * 2.3 + nest) - 0.5) * 130,
            b = y + (luck(i * 4.1 + nest) - 0.5) * 46,
            r = 0.8 + 2.7 * luck(i * 9 + nest) ** 2
          c.fillStyle = luck(i + nest * 3) > 0.35 ? '#5e5043c0' : '#94704e90'
          c.beginPath()
          c.ellipse(a, b, r * 1.7, r, 0.2, 0, 7)
          c.fill()
        }
      }
      for (let i = 0; i < 7; i++) {
        const x = X + luck(i * 5 + k * 2) * W,
          y = h * (0.62 + 0.36 * luck(i * 11 + k)),
          r = 24 + 50 * luck(i + k * 7)
        const g = c.createRadialGradient(x, y, 2, x, y, r)
        g.addColorStop(0, '#a9845c4c')
        g.addColorStop(1, '#a9845c00')
        c.fillStyle = g
        c.fillRect(x - r, y - r, 2 * r, 2 * r)
      }
      const g = c.createLinearGradient(0, h * 0.86, 0, h)
      g.addColorStop(0, '#5b534a00')
      g.addColorStop(1, '#5b534a66')
      c.fillStyle = g
      c.fillRect(X, h * 0.86, W, h * 0.14)
      // Soot under the lamp.
      const s = c.createRadialGradient(X + W / 2, 0, 4, X + W / 2, 0, 92)
      s.addColorStop(0, '#4a443f88')
      s.addColorStop(1, '#4a443f00')
      c.fillStyle = s
      c.fillRect(X, 0, W, 92)
      c.restore()
    }
  })
}
function basalt() {
  return paint(256, 256, (c, w, h) => {
    c.fillStyle = '#d8d5d0'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 3600; i++) {
      c.fillStyle = pickOf(['#ffffff50', '#00000038', '#6e665c50', '#a59c9040', '#2f2b2850'], i)
      const r = 0.5 + 2 * luck(i * 3) ** 3
      c.fillRect(luck(i * 1.7) * w, luck(i * 2.9) * h, r * 1.6, r)
    }
  })
}
// Fine scratches from top to bottom.
function brushed() {
  return paint(256, 64, (c, w, h) => {
    c.fillStyle = '#e4e4e4'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 1500; i++) {
      c.fillStyle = luck(i) > 0.5 ? '#ffffff16' : '#00000012'
      c.fillRect(luck(i * 1.3) * w, luck(i * 2.7) * h - 10, 0.5 + luck(i * 5), 12 + 44 * luck(i * 7))
    }
  })
}

// After dark a lamp above every field shines down on it. How much of it reaches a corner
// is written into the corner.
function lit(material) {
  material.customProgramCacheKey = () => 'letter wall'
  material.onBeforeCompile = (s) => {
    s.uniforms.dusk = evening
    s.vertexShader = 'attribute float lamp; varying float vLamp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vLamp=lamp;')
    s.fragmentShader = 'uniform float dusk; varying float vLamp;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      totalEmissiveRadiance+=dusk*vLamp*diffuseColor.rgb*vec3(1.,.93,.80);`)
  }
  return material
}

// ------------------------------------------------------------------ corners and faces

class Pile {
  pos = []
  nor = []
  tex = []
  col = []
  lamp = []
  idx = []
  // Corners in turn, against the clock when seen from outside.
  face(points, normal, uv, tint = 1, lamp = 0) {
    const n = this.pos.length / 3
    points.forEach((p, i) => {
      this.pos.push(...p)
      this.nor.push(...(normal[0].length ? normal[i] : normal))
      this.tex.push(...(uv?.[i] ?? [0, 0]))
      const t = Array.isArray(tint) ? (tint[0].length ? tint[i] : tint) : [tint, tint, tint]
      this.col.push(...t)
      this.lamp.push(lamp.length ? lamp[i] : lamp)
    })
    for (let i = 2; i < points.length; i++) this.idx.push(n, n + i - 1, n + i)
  }
  finish(name, material, parent, shadow = false) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(this.nor, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(this.tex, 2))
    g.setAttribute('color', new T.Float32BufferAttribute(this.col, 3))
    g.setAttribute('lamp', new T.Float32BufferAttribute(this.lamp, 1))
    g.setIndex(this.idx)
    // The lists are many times as large as what was made of them.
    this.pos = this.nor = this.tex = this.col = this.lamp = this.idx = null
    g.computeBoundingSphere()
    if (phone) handOver(smallNumbers(g))
    const m = mesh(g, material, 0, 0, 0, shadow, parent)
    m.name = name
    return m
  }
}
const cross = (a, b, c) => {
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]],
    l = Math.hypot(...n) || 1
  return n.map((q) => q / l)
}

function build(o) {
  const [ox, oz] = bays[0].a
  const sill = ledges(elevation)
  const stone = new Pile(), pale = new Pile(), rock = new Pile(), steel = new Pile(), brass = new Pile(), plates = new Pile()

  for (const [i, q] of bays.entries()) {
    const y0 = sill[q.group],
      yF = y0 + field.h,
      yB = yF + band,
      { lead, length } = q
    const frameAt = (x, z, t) => {
      const n = [-t[1], t[0]]
      const p = (u, y, d) => [x - ox + t[0] * u + n[0] * d, y, z - oz + t[1] * u + n[1] * d]
      p.out = [n[0], 0, n[1]]
      p.up = [t[0], 0, t[1]]
      p.down = [-t[0], 0, -t[1]]
      return p
    }
    const P = frameAt(...q.a, q.t)
    // The pilaster at the lower end stands in the middle of a bend.
    const half = (((q.angle - q.turn / 2) * Math.PI) / 180)
    const start = i ? frameAt(...q.a, [Math.sin(half), -Math.cos(half)]) : P
    const mid = lead + (length - lead) / 2

    // How bright the lamp makes a place: u from the middle of the field, h below its top.
    const light = (u, h, d = 0) => {
      if (q.gate) return 0
      const wide = 0.2 + 0.42 * Math.max(0, h)
      return h < -0.05 ? 0.1 * Math.exp(-u * u * 3) : 2.1 * Math.exp((-u * u) / (2 * wide * wide)) * Math.min(1, (h + 0.03) / 0.12) / (1 + (h / 0.62) ** 1.7) * (1 - 0.7 * d)
    }
    const wall = (p, u0, u1, y, Y, d, col, wide = 0, lamps = true) => {
      const n = col + i * 7
      const shift = Math.floor(luck(n) * 8) / 8
      const c = wide ? 0.5 : Math.floor(luck(n + 3) * 4) / 8,
        C = wide ? 0.5 + Math.min(0.5, (0.5 * (u1 - u0)) / 1.52) : c + 0.125
      const v = (h) => shift - (y0 - h) / (8 * course)
      const l = lamps ? [[u0, y], [u1, y], [u1, Y], [u0, Y]].map(([a, b]) => 0.3 * light(a - mid, yF - b)) : 0
      const s = 0.95 + 0.1 * luck(n + 5)
      stone.face([p(u0, y, d), p(u1, y, d), p(u1, Y, d), p(u0, Y, d)], p.out, [[c, v(y)], [C, v(y)], [C, v(Y)], [c, v(Y)]], s, l)
    }
    // A narrow face that looks along the wall, down or up.
    const edge = (pile, points, normal, dim = 0.8, lamp = 0) => {
      const uv = points.map((p, k) => [0.02 + 0.03 * (k === 1 || k === 2), p[1] / (8 * course)])
      pile.face(points, normal, uv, dim, lamp)
    }
    // ---- pilasters
    const post = (p, u0, u1, base, top) => {
      wall(p, u0, u1, base, top, pier.out, 1, u1 - u0 > 0.6, false)
      edge(stone, [p(u0, base, -0.09), p(u0, base, pier.out), p(u0, top, pier.out), p(u0, top, -0.09)], p.down)
      edge(stone, [p(u1, base, pier.out), p(u1, base, -0.09), p(u1, top, -0.09), p(u1, top, pier.out)], p.up)
    }
    const w = pier.w / 2
    post(start, i ? -w : 0, lead + w, y0 - 0.02, yB + 0.01)
    if (i === bays.length - 1) post(P, length - w, length, y0 - 0.02, yB + 0.01)

    // ---- the wall between two pilasters
    const L = lead + w - 0.01,
      R = length - w + 0.01,
      open = q.gate ? 0.88 : field.w,
      fl = mid - open / 2,
      fr = mid + open / 2
    wall(P, L, fl, y0, yF, 0, 2, q.gate)
    wall(P, fr, R, y0, yF, 0, 3, q.gate)
    wall(P, L, R, yF, yB + 0.01, 0, 4, true)
    const deep = q.gate ? 0.26 : field.deep,
      foot = q.gate ? elevation(...[q.a[0] + q.t[0] * mid, q.a[1] + q.t[1] * mid]) - 0.1 : y0
    edge(stone, [P(fl, foot, 0), P(fl, foot, -deep), P(fl, yF, -deep), P(fl, yF, 0)], P.up, 0.72, [0.1, 0.1, 0.5, 0.4])
    edge(stone, [P(fr, foot, -deep), P(fr, foot, 0), P(fr, yF, 0), P(fr, yF, -deep)], P.down, 0.72, [0.1, 0.1, 0.4, 0.5])
    stone.face([P(fl, yF, -deep), P(fr, yF, -deep), P(fr, yF, 0), P(fl, yF, 0)], [0, -1, 0], null, [0.42, 0.29, 0.2])

    // ---- the back and the ends
    const under = Math.min(elevation(...q.a), elevation(...q.b)) - 0.6
    stone.face([P(length, under, -thick), P(0, under, -thick), P(0, yB + 0.02, -thick), P(length, yB + 0.02, -thick)], P.out.map((v) => -v), [[0.5, under / 2.28], [1, under / 2.28], [1, yB / 2.28], [0.5, yB / 2.28]], 0.9)
    if (!i) stone.face([P(0, under, -thick), P(0, under, pier.out), P(0, yB, pier.out), P(0, yB, -thick)], P.down, [[0.5, under / 2.28], [0.655, under / 2.28], [0.655, yB / 2.28], [0.5, yB / 2.28]], 0.95)
    if (i === bays.length - 1) stone.face([P(length, under, pier.out), P(length, under, -thick), P(length, yB, -thick), P(length, yB, pier.out)], P.up, [[0.5, under / 2.28], [0.655, under / 2.28], [0.655, yB / 2.28], [0.5, yB / 2.28]], 0.95)

    // ---- the cornice: two fasciae and a slab, dark from rain. It steps out over each pilaster.
    const cornice = (p, u0, u1, more, base, high = crown, dark = 0.3) => {
      const s = high / crown
      const line = [[-thick - 0.02, 0], [0.03, 0], [0.045, 0.055 * s], [0.085, 0.08 * s], [0.085, 0.12 * s], [0.15, 0.175 * s], [0.17, 0.185 * s], [0.17, high], [-thick - 0.08, high + 0.02], [-thick - 0.08, 0.16 * s]].map(([d, y]) => [d + (d > 0 ? more : 0), base + y])
      const tone = [0.1, 0.72, 0.8, 0.62, 0.95, 0.66, 1.08, 1.22, 0.8, 0.8]
      for (let k = 0; k < line.length; k++) {
        const a = line[k],
          b = line[(k + 1) % line.length]
        const f = [p(u0, a[1], a[0]), p(u1, a[1], a[0]), p(u1, b[1], b[0]), p(u0, b[1], b[0])]
        const t = tone[k] * dark * (0.86 + 0.28 * luck(i * 3 + k + more * 50))
        const v0 = a[0] + a[1], v1 = b[0] + b[1] + 0.01
        rock.face(f, cross(f[0], f[1], f[2]), [[u0 / 0.7, v0 / 0.7], [u1 / 0.7, v0 / 0.7], [u1 / 0.7, v1 / 0.7], [u0 / 0.7, v1 / 0.7]], [t * 1.03, t, t * 0.95])
      }
      for (const [u, n, turn] of [[u0, p.down, false], [u1, p.up, true]]) {
        const ring = line.map(([d, y]) => p(u, y, d))
        rock.face(turn ? ring : ring.reverse(), n, line.map(([d, y]) => [d, y]), dark * 0.85)
      }
    }
    cornice(start, i ? -w - 0.04 : -0.05, lead + w + 0.04, 0.05, yB)
    cornice(P, lead + w, length - w, 0, yB)
    if (i === bays.length - 1) cornice(P, length - w - 0.04, length + 0.02, 0.05, yB)

    // ---- the foot of rough basalt
    const u0 = i ? -0.26 : -0.06,
      u1 = i === bays.length - 1 ? length + 0.02 : length - 0.26
    const face = 0.15
    const blocks = (p, from, to, top) => {
      let u = from,
        k = 0
      while (u < to - 0.01) {
        let next = u + 0.42 + 0.26 * luck(i * 17 + k * 3 + top)
        if (to - next < 0.25) next = to
        const low = elevation(p((u + next) / 2, 0, 0.2)[0] + ox, p((u + next) / 2, 0, 0.2)[2] + oz) - 0.12
        for (let y = top - 0.045, r = 0; y > low; y -= 0.33, r++) {
          const cut = r % 2 ? 0 : 1,
            a = [u + 0.008, next - 0.008],
            b = [Math.max(low, y - 0.322), y]
          const n = i * 31 + k * 7 + r * 3 + top
          // A swelling front of nine corners, hewn by hand: flat faces, no two alike.
          const grid = [0, 0.32, 0.7, 1].map((s, gx) => [0, 0.45, 1].map((t, gy) => {
            const rim = gx === 0 || gx === 3 || gy === 0 || gy === 2
            return p(a[0] + (a[1] - a[0]) * s, b[0] + (b[1] - b[0]) * t, face - (rim ? 0.026 + 0.012 * luck(n + gx * 5 + gy) : -0.014 - 0.038 * luck(n * 3 + gx + gy * 7)))
          }))
          const tone = (0.17 + 0.075 * luck(n + 2)) * (cut ? 1 : 0.92)
          for (let gx = 0; gx < 3; gx++)
            for (let gy = 0; gy < 2; gy++) {
              const f = [grid[gx][gy], grid[gx + 1][gy], grid[gx + 1][gy + 1], grid[gx][gy + 1]]
              const t = tone * (0.9 + 0.2 * luck(n + gx * 3 + gy))
              const uv = [[gx, gy], [gx + 1, gy], [gx + 1, gy + 1], [gx, gy + 1]].map(([s, v]) => [u + s * 0.2, y + v * 0.17])
              for (const tri of [[0, 1, 2], [0, 2, 3]]) {
                const g = tri.map((q) => f[q])
                rock.face(g, cross(...g), tri.map((q) => uv[q]), [t * 1.02, t, t * 0.97])
              }
            }
        }
        u = next
        k++
      }
      // Behind the joints and at the ends it is dark, on top lies a dusty ledge.
      const low = under
      rock.face([p(from, low, face - 0.045), p(to, low, face - 0.045), p(to, top - 0.05, face - 0.045), p(from, top - 0.05, face - 0.045)], p.out, null, 0.06)
      const lip = [p(from, top, face), p(to, top, face), p(to, top, -0.1), p(from, top, -0.1)]
      rock.face(lip, [0, 1, 0], [[from, 0], [to, 0], [to, 0.3], [from, 0.3]].map(([a, b]) => [a * 2, b * 2]), [0.31, 0.295, 0.275], lip.map((_, k) => (k > 1 ? 0.12 : 0.06)))
      rock.face([p(from, top - 0.05, face), p(to, top - 0.05, face), p(to, top, face), p(from, top, face)], p.out, null, [0.25, 0.24, 0.23])
      rock.face([p(from, low, -0.1), p(from, low, face - 0.02), p(from, top, face - 0.02), p(from, top, -0.1)], p.down, null, 0.17)
      rock.face([p(to, low, face - 0.02), p(to, low, -0.1), p(to, top, -0.1), p(to, top, face - 0.02)], p.up, null, 0.17)
    }
    if (q.gate) {
      blocks(P, u0, fl, y0)
      blocks(P, fr, u1, y0)
    } else blocks(P, u0, u1, y0)
    if (Math.abs(q.turn) > 20) blocks(start, -0.27, 0.27, y0)

    if (q.gate) {
      gate(P, fl, fr, foot, yF, deep)
      // A low attic marks the gate from far.
      const a = lead + 0.1, b = length - 0.1
      stone.face([P(a, yB + crown, 0), P(b, yB + crown, 0), P(b, yB + crown + 0.24, 0), P(a, yB + crown + 0.24, 0)], P.out, [[0.5, 0.1], [1, 0.1], [1, 0.21], [0.5, 0.21]], 0.62)
      for (const [u, n, s] of [[a, P.down, 1], [b, P.up, -1]]) stone.face([P(u, yB + crown, -thick * (s > 0)), P(u, yB + crown, -thick * (s < 0)), P(u, yB + crown + 0.24, -thick * (s < 0)), P(u, yB + crown + 0.24, -thick * (s > 0))], n, null, [0.4, 0.3, 0.22])
      stone.face([P(b, yB + crown, -thick), P(a, yB + crown, -thick), P(a, yB + crown + 0.24, -thick), P(b, yB + crown + 0.24, -thick)], P.out.map((v) => -v), null, [0.4, 0.3, 0.22])
      cornice(P, a - 0.05, b + 0.05, -0.02, yB + crown + 0.24, 0.13)
      continue
    }

    // ---- the pale field, in rows so that the light of the lamp can fade
    const flip = luck(i * 5 + 2) > 0.5,
      which = Math.floor(luck(i * 3 + 8) * 2) / 2
    const cols = 4, rows = 9
    for (let a = 0; a < cols; a++)
      for (let b = 0; b < rows; b++) {
        const c = [[a, b], [a + 1, b], [a + 1, b + 1], [a, b + 1]].map(([s, t]) => [s / cols, 1 - (1 - t / rows) ** 1.4])
        const points = c.map(([s, t]) => P(fl + s * field.w, y0 + t * field.h, -field.deep))
        const shade = c.map(([s, t]) => { const e = t > 0.99 ? 0.8 : 1; return [e, e, e] })
        pale.face(points, P.out, c.map(([s, t]) => [which + 0.5 * (flip ? 1 - s : s), t]), shade, c.map(([s, t]) => light((s - 0.5) * field.w, (1 - t) * field.h)))
      }
    // ---- the lamp on its bracket
    const block = (pile, ua, ub, ya, yb, da, db, tint) => {
      pile.face([P(ua, ya, db), P(ub, ya, db), P(ub, yb, db), P(ua, yb, db)], P.out, null, tint)
      pile.face([P(ua, yb, db), P(ub, yb, db), P(ub, yb, da), P(ua, yb, da)], [0, 1, 0], null, tint)
      pile.face([P(ua, ya, da), P(ub, ya, da), P(ub, ya, db), P(ua, ya, db)], [0, -1, 0], null, tint, 14)
      pile.face([P(ua, ya, da), P(ua, ya, db), P(ua, yb, db), P(ua, yb, da)], P.down, null, tint)
      pile.face([P(ub, ya, db), P(ub, ya, da), P(ub, yb, da), P(ub, yb, db)], P.up, null, tint)
    }
    block(rock, mid - 0.085, mid + 0.085, yF - 0.02, yF + 0.035, 0.03, 0.11, 0.36)
    block(rock, mid - 0.02, mid + 0.02, yF, yF + 0.03, -0.01, 0.04, 0.2)
    rock.face([P(mid - 0.004, yF + 0.03, 0.006), P(mid + 0.004, yF + 0.03, 0.006), P(mid + 0.004, yB, 0.006), P(mid - 0.004, yB, 0.006)], P.out, null, 0.05)

    // ---- the letter
    const { letter } = q
    const [l, t, r, b] = letter.at
    const tall = letter.hy === 'ՐՑ' ? 1.66 : letter.two ? 1.46 : 0.94,
      drop = letter.hy === 'ՐՑ' ? 0.19 : letter.two ? 0.3 : 0.56
    const k = Math.min(tall / (b - t), (field.w - 0.05) / (r - l))
    const place = (x, y) => [mid + (x - (l + r) / 2) * k, yF - drop - (y - t) * k]
    const front = -field.deep + 0.055,
      behind = front - 0.02
    for (const path of letter.steel) {
      const [outer, ...holes] = rings(path)
      const shape = outer.map(([x, y]) => new T.Vector2(x, -y)),
        inner = holes.map((ring) => ring.map(([x, y]) => new T.Vector2(x, -y)))
      if (T.ShapeUtils.isClockWise(shape)) shape.reverse()
      for (const ring of inner) if (!T.ShapeUtils.isClockWise(ring)) ring.reverse()
      const all = [shape, ...inner].flat()
      const base = steel.pos.length / 3
      const tone = (y) => 1.15 - 0.72 * ((y - t) / (b - t))
      for (const v of all) {
        const [u, y] = place(v.x, -v.y)
        steel.pos.push(...P(u, y, front))
        steel.nor.push(...P.out)
        steel.tex.push(u * 1.7 + luck(i) , y * 0.42)
        const s = tone(-v.y)
        steel.col.push(s, s, s)
        steel.lamp.push(0.55 * light(u - mid, yF - y, 0.4))
      }
      for (const f of T.ShapeUtils.triangulateShape(shape, inner)) steel.idx.push(...f.map((q) => base + q))
      for (const ring of [shape, ...inner])
        for (let e = 0; e < ring.length; e++) {
          const a = ring[e], c = ring[(e + 1) % ring.length]
          const [ua, ya] = place(a.x, -a.y), [uc, yc] = place(c.x, -c.y)
          const f = [P(ua, ya, behind), P(uc, yc, behind), P(uc, yc, front), P(ua, ya, front)]
          steel.face(f, cross(f[0], f[1], f[2]), null, 0.92 * tone(-a.y), 0.4 * light(ua - mid, yF - ya, 0.4))
        }
    }
    // ---- the brass behind it, and the little plate with the name
    const g = atlas.brass[letter.hy]
    if (g) {
      const [bl, bt, br, bb] = g.box
      const c = [[bl, bb], [br, bb], [br, bt], [bl, bt]].map(([x, y]) => place(x, y))
      brass.face(c.map(([u, y]) => P(u, y, -field.deep + 0.024)), P.out, g.uv, 1, c.map(([u, y]) => 0.7 * light(u - mid, yF - y, 0.3)))
    }
    const pw = 0.18, ph = letter.two ? 0.21 : 0.115
    const pu = fr - 0.09 - pw, py = yF - 0.79 * field.h
    const c = [[pu, py - ph], [pu + pw, py - ph], [pu + pw, py], [pu, py]]
    plates.face(c.map(([u, y]) => P(u, y, -field.deep + 0.012)), P.out, atlas.plate[letter.hy], 1, c.map(([u, y]) => light(u - mid, yF - y)))
    if (!i) {
      const c = [[0.3, y0 + 1.02], [0.68, y0 + 1.02], [0.68, y0 + 1.62], [0.3, y0 + 1.62]]
      plates.face(c.map(([u, y]) => P(u, y, pier.out + 0.014)), P.out, atlas.plate.wall, 1, 0.1)
    }
  }

  // The gate: a green iron frame, bars and a few scrolls, dark behind.
  function gate(P, a, b, foot, top, deep) {
    const iron = (ua, ub, ya, yb, d = -deep + 0.03, tint = [0.1, 0.17, 0.13]) => rock.face([P(ua, ya, d), P(ub, ya, d), P(ub, yb, d), P(ua, yb, d)], P.out, null, tint)
    rock.face([P(a, foot, -deep), P(b, foot, -deep), P(b, top, -deep), P(a, top, -deep)], P.out, null, [0.05, 0.085, 0.07])
    for (const [ua, ub] of [[a, a + 0.05], [b - 0.05, b], [(a + b) / 2 - 0.025, (a + b) / 2 + 0.025]]) iron(ua, ub, foot, top)
    for (const s of [0.06, 0.34, 0.4, 0.72, 0.97]) iron(a, b, foot + (top - foot) * s, foot + (top - foot) * s + 0.045)
    for (let k = 1; k < 10; k++) if (k !== 5) iron(a + ((b - a) * k) / 10 - 0.008, a + ((b - a) * k) / 10 + 0.008, foot + 0.12, top - 0.05, -deep + 0.022)
    for (const s of [0.27, 0.73])
      for (const h of [0.2, 0.56])
        for (let k = 0; k < 14; k++) {
          const w = (n) => { const e = (n * Math.PI) / 7; return [a + (b - a) * s + 0.13 * Math.cos(e), foot + (top - foot) * h + 0.17 * Math.sin(e)] }
          const [u, y] = w(k), [U, Y] = w(k + 1)
          const m = [a + (b - a) * s, foot + (top - foot) * h]
          const inner = (x, q, c) => x + (c - x) * q
          rock.face([P(u, y, -deep + 0.035), P(U, Y, -deep + 0.035), P(inner(U, 0.13, m[0]), inner(Y, 0.13, m[1]), -deep + 0.035), P(inner(u, 0.13, m[0]), inner(y, 0.13, m[1]), -deep + 0.035)], P.out, null, [0.13, 0.21, 0.16])
        }
  }

  const wrap = (map) => {
    map.wrapS = map.wrapT = T.RepeatWrapping
    return map
  }
  const tuffWall = stone.finish(wallName[0], lit(std(0xffffff, { map: wrap(tuff()), vertexColors: true, roughness: 0.94 })), o, true)
  pale.finish('fields', lit(std(0xffffff, { map: travertine(), vertexColors: true, roughness: 0.86 })), o)
  rock.finish('basalt', lit(std(0xffffff, { map: wrap(basalt()), vertexColors: true, roughness: 0.95 })), o, true)
  const letters = steel.finish('letters of steel', lit(std(0xb2b4b7, { map: wrap(brushed()), vertexColors: true, roughness: 0.36, metalness: 0.34 })), o, true)
  const gold = lit(std(0xffffff, { map: brassSheet(), vertexColors: true, roughness: 0.42, metalness: 0.28, alphaTest: 0.45 }))
  const ornament = brass.finish('brass', gold, o, true)
  const signs = plates.finish('name plates', lit(std(0xffffff, { map: plateSheet(), vertexColors: true, roughness: 0.4, metalness: 0.4 })), o)
  // Nobody reads a plate or sees the shadow of a letter from the other end of the avenue.
  const { center, radius } = tuffWall.geometry.boundingSphere,
    where = new T.Vector3()
  tuffWall.onBeforeRender = (_, __, camera) => {
    const e = camera.matrixWorld.elements
    where.copy(center).applyMatrix4(tuffWall.matrixWorld)
    const away = Math.hypot(e[12] - where.x, e[14] - where.z) - radius
    signs.visible = away < 45
    ornament.visible = away < 130
    ornament.castShadow = away < 14
    letters.castShadow = away < 40
    letters.visible = away < 320
  }
}

export function letterWall() {
  const o = new T.Group()
  o.name = wallName[0]
  o.position.set(bays[0].a[0], 0, bays[0].a[1])
  build(o)
  letterPlace(o)
  scene.add(o)
  return o
}
