import * as T from 'three'
import { mesh, paint, std } from './engine.js'
import { draw, has } from './metroAlphabet.js'
import { evening } from './squareShow.js'

// What the entrances of Sasuntsi David and Zoravar Andranik share: one sheet with all their
// writing and shop windows, flat pictures from it, swing doors and handrails.
const { PI, cos, sin, hypot, min, max, floor } = Math
const W = 1024, H = 1024
// Places on the sheet: x, y, width, height in pixels.
export const cells = {
  white: [0, 0, 1024, 150],
  strip: [0, 154, 1024, 102],
  david: [0, 260, 508, 200],
  andranik: [516, 260, 508, 200],
  flowers: [0, 464, 508, 170],
  toys: [516, 464, 508, 170],
  caps: [0, 638, 508, 170],
  shop: [516, 638, 508, 170],
  hall: [0, 812, 508, 208],
  push: [516, 812, 120, 48],
  out: [642, 812, 120, 48],
  name: [516, 866, 508, 60],
}

// The heavy letters of the boards: the same pen as in the stations, held flat.
const heavy = { thick: 25, thin: 16, foot: 0, wedge: 0, wide: 1.06 }
function capitals(c, text, x, y, high, cut = heavy, gap = 0.12) {
  const list = [...text]
  const run = (show) => {
    let at = 0
    for (const ch of list) {
      if (ch === ' ') { at += high * 0.5; continue }
      c.save()
      c.translate(x + at, y + high / 2)
      if (!show) c.globalAlpha = 0
      at += (has(ch) ? draw(c, ch, high, cut) : 0) + high * gap
      c.restore()
    }
    return at - high * gap
  }
  const long = run(false)
  c.save()
  c.translate(-long / 2, 0)
  run(true)
  c.restore()
  return long
}
const latin = (c, text, x, y, high, wide = 0.86, spacing = 0) => {
  c.save()
  c.translate(x, y)
  c.scale(wide, 1)
  c.font = `900 ${high / 0.72}px "Arial Narrow","Inter","Helvetica Neue",Arial,sans-serif`
  c.textBaseline = 'middle'
  c.textAlign = 'center'
  if ('letterSpacing' in c) c.letterSpacing = spacing + 'px'
  c.fillText(text, 0, high * 0.05)
  c.restore()
}
// ՄԵՏՐՈ, the M in a ring, METRO.
function metro(c, [x, y, w, h], ground, ink) {
  const shade = c.createLinearGradient(0, y, 0, y + h)
  shade.addColorStop(0, ground[0])
  shade.addColorStop(1, ground[1])
  c.fillStyle = shade
  c.fillRect(x, y, w, h)
  c.fillStyle = c.strokeStyle = ink
  const m = y + h / 2, high = h * 0.52
  capitals(c, 'ՄԵՏՐՈ', x + w * 0.2, m, high)
  latin(c, 'METRO', x + w * 0.79, m, high * 1.04, 0.92, high * 0.08)
  c.lineWidth = h * 0.05
  c.beginPath()
  c.arc(x + w * 0.49, m, h * 0.36, 0, PI * 2)
  c.stroke()
  latin(c, 'M', x + w * 0.49, m, h * 0.36, 0.8)
}
function board(c, [x, y, w, h], ground, ink, first, second, label) {
  c.fillStyle = ground
  c.fillRect(x, y, w, h)
  c.fillStyle = c.strokeStyle = ink
  capitals(c, first, x + w / 2, y + h * 0.2, h * 0.24)
  capitals(c, second, x + w / 2, y + h * 0.52, h * 0.24)
  c.beginPath()
  c.roundRect(x + w * 0.31, y + h * 0.73, w * 0.38, h * 0.2, h * 0.05)
  c.fill()
  c.fillStyle = c.strokeStyle = ground
  capitals(c, label, x + w / 2, y + h * 0.83, h * 0.11, { ...heavy, thick: 20, thin: 13 })
}
const dice = (n) => { let q = n; return () => (q = (q * 16807) % 2147483647) / 2147483647 }
// A shop window: a dark frame, lamps inside, shelves with things in many colours.
function shelves(c, [x, y, w, h], seed, colours, thing, back = ['#e9e2cf', '#b9ab8d'], rows = 3) {
  const r = dice(seed), shade = c.createLinearGradient(0, y, 0, y + h)
  shade.addColorStop(0, back[0])
  shade.addColorStop(1, back[1])
  c.fillStyle = shade
  c.fillRect(x, y, w, h)
  c.save()
  c.beginPath()
  c.rect(x, y, w, h)
  c.clip()
  const high = h / rows
  for (let j = 0; j < rows; j++) {
    const foot = y + (j + 1) * high - 3
    for (let u = x + 4; u < x + w; ) {
      const size = high * (0.45 + 0.4 * r())
      c.fillStyle = colours[floor(r() * colours.length)]
      u += thing(c, u, foot, size, r)
    }
    c.fillStyle = 'rgba(40,32,24,.55)'
    c.fillRect(x, foot, w, 3)
  }
  for (let i = 1; i < 4; i++) {
    c.fillStyle = '#d6d7d3'
    c.fillRect(x + (w * i) / 4 - 3, y, 6, h)
    c.fillStyle = 'rgba(0,0,0,.25)'
    c.fillRect(x + (w * i) / 4 + 3, y, 2, h)
  }
  c.fillStyle = 'rgba(255,255,255,.75)'
  c.fillRect(x, y, w, 5)
  c.restore()
}
const flower = (c, x, y, s, r) => {
  c.save()
  const petal = c.fillStyle
  c.fillStyle = '#5b6f3c'
  c.fillRect(x + s * 0.2, y - s * 0.6, s * 0.35, s * 0.3)
  c.fillStyle = '#4b4f52'
  c.fillRect(x + s * 0.16, y - s * 0.34, s * 0.45, s * 0.34)
  c.fillStyle = petal
  for (let i = 0; i < 11; i++) c.beginPath(), c.arc(x + s * (0.08 + 0.62 * r()), y - s * (0.5 + 0.5 * r()), s * 0.11, 0, 7), c.fill()
  c.restore()
  return s * 0.78
}
const toy = (c, x, y, s, r) => {
  const w = s * (0.4 + 0.5 * r())
  if (r() < 0.5) c.fillRect(x, y - s, w, s)
  else c.beginPath(), c.arc(x + w / 2, y - s * 0.3, w * 0.42, 0, 7), c.arc(x + w / 2, y - s * 0.75, w * 0.28, 0, 7), c.fill()
  c.fillStyle = 'rgba(255,255,255,.4)'
  c.fillRect(x + w * 0.2, y - s * 0.6, w * 0.4, s * 0.12)
  return w + 3
}
const cap = (c, x, y, s) => {
  c.beginPath()
  c.ellipse(x + s * 0.35, y - s * 0.32, s * 0.34, s * 0.3, 0, PI, 0)
  c.fill()
  c.fillRect(x + s * 0.3, y - s * 0.33, s * 0.55, s * 0.1)
  return s * 0.72
}
const bottle = (c, x, y, s, r) => {
  const w = s * 0.24
  c.fillRect(x, y - s * 0.7, w, s * 0.7)
  c.fillRect(x + w * 0.3, y - s, w * 0.4, s * 0.35)
  return w + 2 + 3 * r()
}
const sheet = () =>
  paint(W, H, (c) => {
    c.fillStyle = '#8c8a85'
    c.fillRect(0, 0, W, H)
    metro(c, cells.white, ['#eceef1', '#d9dce1'], '#23307e')
    metro(c, cells.strip, ['#aba298', '#978e84'], '#2b3f73')
    board(c, cells.david, '#e6e8ec', '#2a35a8', 'ՍԱՍՈՒՆՑԻ', 'ԴԱՎԻԹ', 'ԿԱՅԱՐԱՆ')
    board(c, cells.andranik, '#7d8186', '#1f2f8c', 'ԶՈՐԱՎԱՐ', 'ԱՆԴՐԱՆԻԿ', 'ԿԱՅԱՐԱՆ')
    shelves(c, cells.flowers, 11, ['#c23b46', '#e8b7c4', '#f1e9df', '#d8a13a', '#8d3f78', '#e06a4e'], flower, ['#e4ead9', '#8f9a7b'], 2)
    shelves(c, cells.toys, 23, ['#c44b3f', '#3f6fa8', '#d9b13f', '#5d9a68', '#c77fa0', '#e9e4d8', '#76594a'], toy)
    shelves(c, cells.caps, 37, ['#22252b', '#5a2a2c', '#2f3f5e', '#8a8578', '#d9d4c7', '#6b6f45'], cap, ['#5d564a', '#3b362e'], 4)
    shelves(c, cells.shop, 51, ['#3e6b3a', '#7a2d2b', '#c9a24a', '#d9d6cc', '#2d4f74', '#94643b'], bottle, ['#f3efe2', '#c8bfa6'], 4)
    // The hall behind the doors: a bright row of lamps, dark shapes of the gates.
    const [x, y, w, h] = cells.hall, far = c.createLinearGradient(0, y, 0, y + h)
    far.addColorStop(0, '#d9d2ba')
    far.addColorStop(0.4, '#a5542f')
    far.addColorStop(0.78, '#7d4a30')
    far.addColorStop(0.8, '#8d867a')
    far.addColorStop(1, '#6d675d')
    c.fillStyle = far
    c.fillRect(x, y, w, h)
    c.fillStyle = '#f7fbff'
    for (let i = 0; i < 5; i++) c.fillRect(x + 30 + i * 96, y + 14 + (i % 2) * 5, 62, 6)
    for (let i = 0; i < 7; i++) {
      c.fillStyle = '#9a9d9e'
      c.fillRect(x + 60 + i * 58, y + h * 0.6, 20, h * 0.27)
      c.fillStyle = '#c8322a'
      c.fillRect(x + 66 + i * 58, y + h * 0.63, 8, 5)
    }
    for (const [cell, colour, text] of [[cells.push, '#2f8f4e', 'ՄՈՒՏՔ'], [cells.out, '#c23a30', 'ԵԼՔ']]) {
      c.fillStyle = colour
      c.fillRect(...cell)
      c.fillStyle = c.strokeStyle = '#f4f4f0'
      capitals(c, text, cell[0] + cell[2] / 2, cell[1] + cell[3] / 2, 22, { ...heavy, thick: 18, thin: 12 })
    }
    c.fillStyle = '#efece2'
    c.fillRect(...cells.name)
    c.fillStyle = c.strokeStyle = '#a8324a'
    capitals(c, 'ԾԱՂԻԿՆԵՐ', cells.name[0] + 254, cells.name[1] + 30, 34, { ...heavy, thick: 17, thin: 9 })
  })

let printed, clear
// glow: [the whole picture, only its blue letters] at night. By day a tenth of it.
function printMaterial() {
  if (printed) return printed
  printed = std(0xffffff, { map: sheet(), roughness: 0.55 })
  printed.customProgramCacheKey = () => 'metro-gate-print'
  printed.onBeforeCompile = (s) => {
    s.uniforms.evening = evening
    s.vertexShader = 'attribute vec2 glow; varying vec2 vShine;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vShine=glow;')
    s.fragmentShader = 'varying vec2 vShine; uniform float evening;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
 { vec3 q=diffuseColor.rgb; float ink=smoothstep(.02,.09,q.b-q.r*1.25);
   totalEmissiveRadiance+=q*vShine.x*(.16+.84*evening)+vec3(.012,.05,1.)*(ink*vShine.y*(.06+1.5*evening)); }`)
  }
  return printed
}
export function clearGlass() {
  return (clear ??= std(0x26302f, { transparent: true, opacity: 0.3, roughness: 0.06, envMapIntensity: 1.2, side: T.DoubleSide, depthWrite: false }))
}

export class Cards {
  at = []
  out = []
  uv = []
  glow = []
  index = []
  // Four corners against the clock, seen from the side that shows.
  quad(a, b, c, d, cell = [0, 0, 8, 8], [all, ink] = [0, 0]) {
    const n = this.at.length / 3, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]]
    const q = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = hypot(...q) || 1
    const [x, y, w, h] = cell, e = 1.5
    for (const p of [a, b, c, d]) this.at.push(...p), this.out.push(...q.map((k) => k / l)), this.glow.push(all, ink)
    const [x0, x1, y0, y1] = [(x + e) / W, (x + w - e) / W, 1 - (y + h - e) / H, 1 - (y + e) / H]
    this.uv.push(x0, y0, x1, y0, x1, y1, x0, y1)
    this.index.push(n, n + 1, n + 2, n, n + 2, n + 3)
  }
  // An upright picture: middle, width and height, and where it looks to: 'x+', 'x-', 'z+', 'z-'.
  board([x, y, z], w, h, to, cell, glow) {
    const s = to[1] === '+' ? 1 : -1, r = (w / 2) * s
    const p = to[0] === 'z' ? (u, v) => [x + u * r, y + (v * h) / 2, z] : (u, v) => [x, y + (v * h) / 2, z - u * r]
    this.quad(p(-1, -1), p(1, -1), p(1, 1), p(-1, 1), cell, glow)
  }
  build(name, material, parent) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.at, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(this.out, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2))
    g.setAttribute('glow', new T.Float32BufferAttribute(this.glow, 2))
    g.setIndex(this.index)
    const m = mesh(g, material, 0, 0, 0, false, parent)
    m.name = name
    return m
  }
  pictures(name, parent) {
    return this.build(name, printMaterial(), parent)
  }
  panes(name, parent) {
    const m = this.build(name, clearGlass(), parent)
    m.receiveShadow = false
    m.renderOrder = 2
    return m
  }
}

// Swing doors of white aluminium in the plane x, from z0 to z1. to: 1 when one comes from
// the east (they look to +x), -1 from the west. Some of them stand a little open.
export function doors(s, panes, prints, { x, z0, z1, y, top, n, to = 1, colour = 0xcfd2d1 }) {
  const metal = { kind: 'steel', colour, gloss: 0.45, cut: 9 }, wide = (z1 - z0) / n, head = min(top - 0.09, y + 2.12)
  s.block([x - 0.05, head, z0], [x + 0.05, head + 0.09, z1], { but: 'z', ...metal })
  if (top - head > 0.3) s.block([x - 0.05, top - 0.07, z0], [x + 0.05, top, z1], { but: 'z', ...metal })
  for (let i = 0; i <= n; i++) {
    const z = z0 + i * wide
    s.block([x - 0.05, y, z - 0.035], [x + 0.05, top, z + 0.035], { but: 'y', ...metal })
  }
  if (top - head > 0.3) panes.quad([x, head + 0.09, to > 0 ? z1 : z0], [x, head + 0.09, to > 0 ? z0 : z1], [x, top - 0.07, to > 0 ? z0 : z1], [x, top - 0.07, to > 0 ? z1 : z0])
  for (let i = 0; i < n; i++) {
    const a = z0 + i * wide + 0.04, w = wide - 0.08, open = [0, 0.5, 0, 0, 0.35, 0, 0.2][i % 7]
    // Hinged at one side: along the leaf and out of it.
    const k = i % 2 ? -1 : 1, hinge = k > 0 ? a : a + w, c = cos(open) * k, d = -sin(open) * to
    const p = (u, h, o = 0) => [x + d * u + o * cos(open), h, hinge + c * u + o * sin(open) * k * to]
    const bar = (u0, h0, u1, h1) => {
      for (const o of [0.022, -0.022]) {
        const q = [p(u0, h0, o), p(u1, h0, o), p(u1, h1, o), p(u0, h1, o)]
        s.quad(...((o > 0) === k > 0 ? q.reverse() : q), metal)
      }
    }
    bar(0, y + 0.02, w, y + 0.24)
    bar(0, head - 0.12, w, head - 0.01)
    bar(0, y + 0.24, 0.07, head - 0.12)
    bar(w - 0.07, y + 0.24, w, head - 0.12)
    panes.quad(p(0.07, y + 0.24), p(w - 0.07, y + 0.24), p(w - 0.07, head - 0.12), p(0.07, head - 0.12))
    // a handle, and a sticker on the glass
    const g = p(w - 0.14, y + 0.95, 0.06 * to)
    s.block([g[0] - 0.015, g[1], g[2] - 0.015], [g[0] + 0.015, g[1] + 0.5, g[2] + 0.015], { colour: 0x55595b, cut: 9 })
    if (prints && !open) prints.board([x + 0.03 * to, y + 1.62, a + w / 2], 0.3, 0.12, to > 0 ? 'x+' : 'x-', i % 3 === 2 ? cells.out : cells.push, [0.12, 0])
  }
}

// A rail on posts along a line of points: { high } above them, one post every { every } metres.
export function handrail(s, points, { high = 0.88, colour = 0x9aa0a3, every = 1.6 } = {}) {
  const metal = { kind: 'steel', colour, gloss: 0.55 }
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i], l = hypot(b[0] - a[0], b[2] - a[2])
    s.bar([a[0], a[1] + high, a[2]], [b[0], b[1] + high, b[2]], 0.05, 0.05, metal)
    const n = max(1, Math.round(l / every))
    for (let j = i === 1 ? 0 : 1; j <= n; j++) {
      const p = a.map((q, k) => q + ((b[k] - q) * j) / n)
      s.block([p[0] - 0.02, p[1] - 0.05, p[2] - 0.02], [p[0] + 0.02, p[1] + high, p[2] + 0.02], { but: 'y', ...metal, cut: 9 })
    }
  }
}
// A round lamp in a ceiling, seen from below.
export function roundLamp(s, x, y, z, r, more = {}) {
  const n = 12, p = (i) => [x + r * cos((i / n) * 2 * PI), y, z + r * sin((i / n) * 2 * PI)]
  for (let i = 0; i < n; i += 2) s.quad([x, y, z], p(i), p(i + 1), p(i + 2), { colour: 0xfdf8ea, lamp: 3, sky: 1, cut: 9, ...more })
}
