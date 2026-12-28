// The painter's hand for the big wall pictures (muralArt*.js). A picture is drawn in units
// of its own, usually hundredths of its width. Shapes are written as text, "x,y x,y ...",
// and the line through the points is a smooth one; "x,y!" is a sharp corner.
const { hypot, min, max, PI, sin, cos, floor, abs } = Math

// A small chance of its own, so that a picture looks the same every time it is painted.
export function chance(seed) {
  let s = seed >>> 0 || 1
  return (lo = 0, hi = 1) => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return lo + ((hi - lo) * ((t ^ (t >>> 14)) >>> 0)) / 4294967296
  }
}
const known = new Map()
export function points(text) {
  if (typeof text !== 'string') return text
  let list = known.get(text)
  if (!list) {
    list = text.trim().split(/\s+/).map((q) => {
      const [x, y] = q.split(',')
      return { x: +x, y: parseFloat(y), hard: q.endsWith('!') }
    })
    if (known.size > 900) known.clear()
    known.set(text, list)
  }
  return list
}
// The two handles of each point, a third of the way to its neighbours.
function handles(p, closed) {
  const n = p.length
  return p.map((q, i) => {
    const a = p[i ? i - 1 : closed ? n - 1 : 0], b = p[i < n - 1 ? i + 1 : closed ? 0 : n - 1]
    const l = hypot(b.x - a.x, b.y - a.y) || 1, u = (b.x - a.x) / l, v = (b.y - a.y) / l
    const before = q.hard ? 0 : hypot(q.x - a.x, q.y - a.y) * 0.36, after = q.hard ? 0 : hypot(b.x - q.x, b.y - q.y) * 0.36
    return [q.x - u * before, q.y - v * before, q.x + u * after, q.y + v * after]
  })
}
// Points along the smooth line, for strokes that swell and taper.
export function along(text, step = 1, closed = false) {
  const p = points(text), h = handles(p, closed), out = []
  for (let i = 0; i < p.length - (closed ? 0 : 1); i++) {
    const a = p[i], b = p[(i + 1) % p.length], g = h[i], k = h[(i + 1) % p.length]
    const n = max(1, Math.ceil(hypot(b.x - a.x, b.y - a.y) / step))
    for (let j = 0; j < n; j++) {
      const t = j / n, s = 1 - t, A = s * s * s, B = 3 * s * s * t, C = 3 * s * t * t, D = t * t * t
      out.push({ x: A * a.x + B * g[2] + C * k[0] + D * b.x, y: A * a.y + B * g[3] + C * k[1] + D * b.y })
    }
  }
  if (!closed) out.push(p.at(-1))
  return out
}
export class Brush {
  // c: the canvas context, already in units. "per" is how many pixels a unit has.
  constructor(c, per, seed = 7) {
    this.c = c
    this.per = per
    this.rnd = chance(seed)
    c.lineJoin = c.lineCap = 'round'
  }
  trace(text, closed = true) {
    const { c } = this, p = points(text), h = handles(p, closed), n = p.length
    c.moveTo(p[0].x, p[0].y)
    for (let i = 1; i < n + (closed ? 1 : 0); i++) {
      const a = h[i - 1], b = h[i % n], q = p[i % n]
      c.bezierCurveTo(a[2], a[3], b[0], b[1], q.x, q.y)
    }
    if (closed) c.closePath()
  }
  path(text, closed = true) {
    this.c.beginPath()
    for (const one of Array.isArray(text) && typeof text[0] === 'string' ? text : [text]) this.trace(one, closed)
    return this
  }
  // Colour, or a list [x0, y0, x1, y1, colour, colour, ...] for a run of colours,
  // or [x, y, r, colour, ...] with "round" for one that spreads from a point.
  ink(paint) {
    if (!Array.isArray(paint)) return paint
    const k = paint.findIndex((q) => typeof q === 'string'), at = paint.slice(0, k), tones = paint.slice(k)
    const g = k === 4 ? this.c.createLinearGradient(...at) : this.c.createRadialGradient(at[0], at[1], 0, at[0], at[1], at[2])
    tones.forEach((t, i) => {
      const [colour, stop] = t.split('@')
      g.addColorStop(stop === undefined ? i / max(1, tones.length - 1) : +stop, colour)
    })
    return g
  }
  fill(text, paint, alpha = 1) {
    const { c } = this
    c.globalAlpha = alpha
    c.fillStyle = this.ink(paint)
    this.path(text).c.fill()
    c.globalAlpha = 1
    return this
  }
  // An even line.
  line(text, width, paint, { closed = false, alpha = 1, dash } = {}) {
    const { c } = this
    c.globalAlpha = alpha
    c.strokeStyle = this.ink(paint)
    c.lineWidth = width
    if (dash) c.setLineDash(dash)
    this.path(text, closed).c.stroke()
    if (dash) c.setLineDash([])
    c.globalAlpha = 1
    return this
  }
  // A stroke of a brush: thin at its ends, "width" in the middle. "head" and "tail" say
  // how much of the width is left at the ends, "full" where it is widest.
  stroke(text, width, paint, { head = 0, tail = 0, full = 0.5, alpha = 1 } = {}) {
    const { c } = this, p = along(text, max(0.4, 2.5 / this.per)), n = p.length - 1
    if (n < 1) return this
    const left = [], right = []
    for (let i = 0; i <= n; i++) {
      const a = p[max(0, i - 1)], b = p[min(n, i + 1)], l = hypot(b.x - a.x, b.y - a.y) || 1, t = i / n
      const s = t < full ? head + (1 - head) * sin((PI / 2) * (t / full)) : tail + (1 - tail) * sin((PI / 2) * ((1 - t) / (1 - full)))
      const w = (width / 2) * s, u = (-(b.y - a.y) / l) * w, v = ((b.x - a.x) / l) * w
      left.push([p[i].x + u, p[i].y + v])
      right.push([p[i].x - u, p[i].y - v])
    }
    c.globalAlpha = alpha
    c.fillStyle = this.ink(paint)
    c.beginPath()
    left.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
    for (let i = n; i >= 0; i--) c.lineTo(...right[i])
    c.closePath()
    c.fill()
    c.globalAlpha = 1
    return this
  }
  // Draw only inside a shape.
  inside(text, draw) {
    const { c } = this
    c.save()
    this.path(text).c.clip()
    draw(this)
    c.restore()
    return this
  }
  // A shape without an edge. The canvas filter is missing in Safari, so the shape itself
  // stays outside of the picture and only its shadow falls into it.
  soft(text, colour, blur, alpha = 1) {
    const { c } = this, away = 20000
    c.save()
    c.globalAlpha = alpha
    c.shadowColor = colour
    c.shadowBlur = blur * this.per * 2
    c.shadowOffsetX = away
    c.fillStyle = '#000'
    c.beginPath()
    const m = c.getTransform()
    c.translate(-away / m.a, 0)
    for (const one of Array.isArray(text) && typeof text[0] === 'string' ? text : [text]) this.trace(one)
    c.fill()
    c.restore()
    return this
  }
  softLine(text, width, colour, blur, alpha = 1, closed = false) {
    const { c } = this, away = 20000
    c.save()
    c.globalAlpha = alpha
    c.shadowColor = colour
    c.shadowBlur = blur * this.per * 2
    c.shadowOffsetX = away
    c.strokeStyle = '#000'
    c.lineWidth = width
    c.beginPath()
    const m = c.getTransform()
    c.translate(-away / m.a, 0)
    this.trace(text, closed)
    c.stroke()
    c.restore()
    return this
  }
  dot(x, y, r, paint, ry = r, turn = 0) {
    const { c } = this
    c.fillStyle = this.ink(paint)
    c.beginPath()
    c.ellipse(x, y, r, ry, turn, 0, 2 * PI)
    c.fill()
    return this
  }
  ring(x, y, r, width, paint, from = 0, to = 2 * PI, ry = r) {
    const { c } = this
    c.strokeStyle = this.ink(paint)
    c.lineWidth = width
    c.beginPath()
    c.ellipse(x, y, r, ry, 0, from, to)
    c.stroke()
    return this
  }
  box(x, y, w, h, paint, alpha = 1) {
    const { c } = this
    c.globalAlpha = alpha
    c.fillStyle = this.ink(paint)
    c.fillRect(x, y, w, h)
    c.globalAlpha = 1
    return this
  }
  at(x, y, turn, scale, draw) {
    const { c, per } = this
    c.save()
    c.translate(x, y)
    if (turn) c.rotate(turn)
    if (scale !== 1) Array.isArray(scale) ? c.scale(...scale) : c.scale(scale, scale)
    this.per = per * abs(Array.isArray(scale) ? scale[1] : scale)
    draw(this)
    this.per = per
    c.restore()
    return this
  }
}

// What years and weather do to paint on plaster. All of it is thin: the picture leads.
// box: the picture in units. joints: height of a row of stones or bricks, 0 for plaster.
export function weather(b, [x0, y0, x1, y1], { seed = 5, joints = 0, long = 2.4, streaks = 14, spots = 260, grain = 1, tops = [] } = {}) {
  const { c } = b, r = chance(seed), w = x1 - x0, h = y1 - y0, px = 1 / b.per
  c.save()
  c.beginPath()
  c.rect(x0, y0, w, h)
  c.clip()
  // clouds of wear, lighter and darker
  for (let i = 0; i < 26; i++) {
    const x = r(x0, x1), y = r(y0, y1), s = r(0.08, 0.28) * min(w, h), light = r() > 0.5
    const g = c.createRadialGradient(x, y, 0, x, y, s)
    g.addColorStop(0, light ? 'rgba(255,244,224,.055)' : 'rgba(30,22,26,.06)')
    g.addColorStop(1, light ? 'rgba(255,244,224,0)' : 'rgba(30,22,26,0)')
    c.fillStyle = g
    c.fillRect(x - s, y - s, 2 * s, 2 * s)
  }
  if (joints) {
    // The rows of blocks press through here and there, never as a clean net.
    c.lineWidth = max(px * 0.9, joints * 0.05)
    for (let j = 0, y = y0; y < y1; y += joints, j++) {
      for (let x = x0; x < x1; ) {
        const l = r(0.5, 4) * joints
        if (r() > 0.34) {
          c.strokeStyle = `rgba(24,16,22,${r(0.04, 0.2).toFixed(3)})`
          c.beginPath()
          c.moveTo(x, y + r(-0.05, 0.05) * joints)
          c.lineTo(x + l, y + r(-0.05, 0.05) * joints)
          c.stroke()
        }
        x += l
      }
      const step = joints * long
      for (let x = x0 + (j % 2) * step * 0.5; x < x1; x += step) {
        if (r() > 0.6) continue
        c.strokeStyle = `rgba(24,16,22,${r(0.03, 0.14).toFixed(3)})`
        c.beginPath()
        c.moveTo(x + r(-0.1, 0.1) * joints, y)
        c.lineTo(x + r(-0.1, 0.1) * joints, y + joints)
        c.stroke()
      }
    }
  }
  // rain that ran down below sills and from the top
  for (let i = 0; i < streaks; i++) {
    const [tx, ty, tw] = tops.length ? tops[floor(r(0, tops.length - 0.001))] : [x0, y0, w]
    const x = tx + r() * tw, l = r(0.05, 0.24) * h, s = r(0.003, 0.012) * w, dark = r(0.05, 0.14)
    for (let k = 0; k < 4; k++) {
      const g = c.createLinearGradient(0, ty, 0, ty + l * (1 - k * 0.13))
      g.addColorStop(0, `rgba(36,28,30,${(dark * 0.45).toFixed(3)})`)
      g.addColorStop(1, 'rgba(36,28,30,0)')
      c.fillStyle = g
      c.fillRect(x + s * k * 0.16, ty, s * (1 - k * 0.3), l)
    }
  }
  // little chips where the plaster shows
  for (let i = 0; i < spots; i++) {
    c.fillStyle = r() > 0.45 ? `rgba(236,222,206,${r(0.08, 0.3).toFixed(3)})` : `rgba(30,24,28,${r(0.08, 0.26).toFixed(3)})`
    const s = r(0.8, 2.6) * px
    c.fillRect(r(x0, x1), r(y0, y1), s * r(0.6, 1.8), s)
  }
  if (grain) {
    const tile = roughness(r)
    c.setTransform(1, 0, 0, 1, 0, 0)
    c.globalAlpha = grain
    c.fillStyle = c.createPattern(tile, 'repeat')
    c.fillRect(0, 0, c.canvas.width, c.canvas.height)
    c.globalAlpha = 1
    tile.width = tile.height = 0
  }
  c.restore()
}
// A tile of fine plaster grain, light and dark on nothing.
function roughness(r) {
  const tile = document.createElement('canvas'), n = 128
  tile.width = tile.height = n
  const c = tile.getContext('2d'), data = c.createImageData(n, n), d = data.data
  for (let i = 0; i < n * n; i++) {
    const v = r(-1, 1)
    d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v > 0 ? 255 : 0
    d[i * 4 + 3] = abs(v) ** 2 * 26
  }
  c.putImageData(data, 0, 0)
  return tile
}
export const wave = (t, a, b) => a + (b - a) * (0.5 - 0.5 * cos(PI * t))
