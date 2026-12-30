// Everything in the metro that carries a picture or words: hanging signs that glow, plates,
// the strip with the ten stations, posters, clocks. All pictures of a station share one or
// two painted sheets, so that all signs of one heap together are one draw call.
import * as T from 'three'
import { stops } from './metroLine.js'
import { metroLogo, posters, posterKinds } from './metroPosters.js'

const { PI, min, floor, ceil, cos, sin } = Math
const face = '"Noto Sans Armenian","Inter",sans-serif'

// Sheets of 1024 × 1024 dots that fill up with pictures.
export function sheets(paint, phone) {
  const pages = [], size = 1024
  function page() {
    const c = document.createElement('canvas')
    c.width = c.height = size
    const map = new T.CanvasTexture(c)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = phone ? 4 : 8
    const q = { g: c.getContext('2d'), map, m: paint.lit({ map, roughness: 0.42 }), shelves: [], y: 0 }
    pages.push(q)
    return q
  }
  function room(w, h) {
    for (const q of pages) {
      for (const s of q.shelves) if (s.h >= h && s.h <= h * 1.5 + 8 && s.x + w <= size) return [q, (s.x += w) - w, s.y]
      if (q.y + h <= size) {
        q.shelves.push({ y: q.y, h, x: w })
        q.y += h
        return [q, 0, q.y - h]
      }
    }
    page()
    return room(w, h)
  }
  return {
    pages,
    // A picture of w × h metres, dots for each metre. draw(g, W, H) paints it, W and H as given
    // by w and h times 100: the same numbers on every device.
    picture(w, h, dots, draw) {
      const k = min((phone ? 0.6 : 1) * dots, 1000 / w, 1000 / h), W = ceil(w * k), H = ceil(h * k), [q, x, y] = room(W + 8, H + 8), { g } = q
      g.save()
      g.beginPath()
      g.rect(x, y, W + 8, H + 8)
      g.clip()
      // A little more than the picture, so that the edge stays clean from afar.
      g.translate(x + 4, y + 4)
      g.scale(W / (w * 100), H / (h * 100))
      g.textBaseline = 'middle'
      draw(g, w * 100, h * 100)
      g.restore()
      q.map.needsUpdate = true
      return { m: q.m, u0: (x + 4) / size, u1: (x + 4 + W) / size, v0: 1 - (y + 4 + H) / size, v1: 1 - (y + 4) / size, w, h }
    },
  }
}
// The picture as a flat shape that looks towards −z of its frame, its middle at 0.
export function leaf(cell, w = cell.w, h = cell.h, cut = 1.2) {
  const g = new T.PlaneGeometry(w, h, ceil(w / cut), ceil(h / cut)), { uv } = g.attributes
  for (let i = 0; i < uv.count; i++) uv.setXY(i, cell.u0 + (cell.u1 - cell.u0) * uv.getX(i), cell.v0 + (cell.v1 - cell.v0) * uv.getY(i))
  return g.rotateY(PI)
}
// Lines of text, one under the other. [text, share of the height, colour, weight, align]
export function write(g, W, H, lines, { pad = 0.06, colour = '#222', gap = 0.012 } = {}) {
  const whole = lines.reduce((s, q) => s + (q[1] ?? 0.2) * 1.22 + gap, -gap)
  let y = H / 2 - (whole * H) / 2
  for (const [text, size = 0.2, tint = colour, weight = 600, align = 'center'] of lines) {
    const h = size * H
    g.font = `${weight} ${h}px ${face}`
    g.fillStyle = tint
    g.textAlign = align
    g.fillText(text, align === 'left' ? W * pad : align === 'right' ? W * (1 - pad) : W / 2, y + h * 0.61, W * (1 - 2 * pad))
    y += h * 1.22 + gap * H
  }
}
export const arrow = (g, x, y, r, turn = 0) => {
  g.save()
  g.translate(x, y)
  g.rotate(turn)
  g.beginPath()
  for (const [i, j] of [[r, 0], [0.1 * r, -0.72 * r], [0.1 * r, -0.26 * r], [-r, -0.26 * r], [-r, 0.26 * r], [0.1 * r, 0.26 * r], [0.1 * r, 0.72 * r]]) g.lineTo(i, j)
  g.fill()
  g.restore()
}

// ------------------------------------------------------------------ ready-made words
export const wordings = {
  last: () => [['Վերջին կայարան', 0.2, '#d8443a'], ['Конечная станция', 0.2, '#d8443a'], ['Last station', 0.2, '#d8443a']],
  exit: () => [['ԵԼՔ ԴԵՊԻ ՔԱՂԱՔ', 0.24, '#1d1d1d', 700], ['EXIT TO THE CITY', 0.17, '#1d1d1d'], ['ВЫХОД В ГОРОД', 0.17, '#1d1d1d']],
  noEntry: () => [['ՄՈՒՏՔ', 0.34, '#fff', 800], ['ՉԿԱ', 0.34, '#fff', 800]],
}

export function signs(kit) {
  const { paint, phone, materials: m } = kit, sheet = sheets(paint, phone), cells = new Map()
  // The same picture is painted once.
  const cellOf = (key, ...rest) => cells.get(key) ?? cells.set(key, sheet.picture(...rest)).get(key)
  const self = { sheet, leaf, cellOf }

  // A flat picture of your own on a wall. glow 0: only the light of the room.
  self.board = (k, { x, y, z, yaw = 0, w = 1, h = 0.5, dots = 220, draw, key, glow = 0, colour, off = 0.012 }) => {
    const cell = cellOf(key ?? Symbol('own'), w, h, dots, draw)
    k.into(x, y, z, -yaw).add(cell.m, leaf(cell), 0, 0, -off, { glow, colour }).out()
    return cell
  }

  // A box that hangs from the ceiling and shines. y: its middle, hang: length of the rods.
  self.hanging = (k, { x, y, z, yaw = 0, w = 1.5, h = 0.55, deep = 0.12, lines, draw, back, colour = 0x8d8d8a, ground = '#f4f4ef', glow = 1.15, hang = 0.5, key }) => {
    const paintOf = (what, own) => own ?? ((g, W, H) => {
      g.fillStyle = ground
      g.fillRect(-9, -9, W + 18, H + 18)
      write(g, W, H, typeof what === 'string' ? wordings[what]() : what ?? [])
    })
    const name = (q) => (key ? key + q : typeof lines === 'string' ? `${lines}|${w}|${h}|${ground}` : Symbol('own'))
    const front = cellOf(name('f'), w - 0.05, h - 0.05, 240, paintOf(lines, draw)), other = back ? cellOf(name('b'), w - 0.05, h - 0.05, 240, paintOf(typeof back === 'function' ? null : back, typeof back === 'function' ? back : null)) : front
    k.into(x, y, z, -yaw)
    k.box(m.gloss, 0, 0, 0, w, h, deep - 0.03, { colour, cut: 3 })
    for (const s of [-1, 1]) {
      k.box(m.gloss, 0, s * (h / 2 - 0.0125), 0, w, 0.025, deep, { colour, cut: 3 })
      k.box(m.gloss, s * (w / 2 - 0.0125), 0, 0, 0.025, h - 0.05, deep, { colour, cut: 3 })
      if (hang) k.rod(m.metal, s * (w / 2 - 0.15), h / 2, 0, s * (w / 2 - 0.15), h / 2 + hang, 0, 0.008, { colour: 0x6b6b69, sides: 4, caps: false })
    }
    k.add(front.m, leaf(front), 0, 0, -deep / 2 + 0.012, { glow })
    k.add(other.m, leaf(other), 0, 0, deep / 2 - 0.012, { glow, ry: PI })
    k.out()
  }

  // The white sheet that tells which side of the platform goes where. Left and right as
  // seen by whoever reads it.
  self.directions = (k, { x, y, z, yaw = 0, w = 2.2, h = 1.1, hang = 0.6, here = kit.stop, back = true, glow = 0.35 }) => {
    const at = stops.findIndex((q) => q.id === here.id), south = stops.slice(at + 1).filter((q) => !q.branch || here.id === 'shengavit'), north = stops.slice(0, at).reverse().filter((q) => !here.branch || q.id === 'shengavit')
    const sheetOf = (toYaw) => cellOf(`way|${here.id}|${cos(toYaw) < 0}`, w, h, 230, (g, W, H) => {
      ground(g, W, H, '#e6e6e4')
      // Trains to the south stand at +x. The reader looks against the front of the board.
      const sides = cos(toYaw) < 0 ? [north, south] : [south, north]
      g.fillStyle = '#161616'
      g.textAlign = 'center'
      g.font = `700 ${H * 0.085}px ${face}`
      g.fillText('ԴԵՊԻ ԿԱՅԱՐԱՆՆԵՐ', W / 2, H * 0.075, W * 0.8)
      g.fillText('TO THE STATIONS', W / 2, H * 0.52, W * 0.5)
      sides.forEach((list, i) => {
        const cx = W * (i ? 0.76 : 0.24)
        if (!list.length) return
        arrow(g, W * (i ? 0.9 : 0.1), H * 0.52, W * 0.055, i ? 0 : PI)
        const step = min(0.062, 0.36 / list.length)
        g.font = `600 ${H * step * 0.82}px ${face}`
        list.forEach((q, n) => {
          g.fillText(q.hy.toUpperCase(), cx, H * (0.15 + (n + 0.5) * step), W * 0.44)
          g.fillText(q.name.toUpperCase(), cx, H * (0.59 + (n + 0.5) * step), W * 0.44)
        })
      })
    })
    k.into(x, y, z, -yaw)
    k.box(m.gloss, 0, 0, 0, w + 0.03, h + 0.03, 0.02, { colour: 0xb9bab6, cut: 3 })
    const one = sheetOf(yaw), two = sheetOf(yaw + PI)
    k.add(one.m, leaf(one), 0, 0, -0.032, { glow })
    if (back) k.add(two.m, leaf(two), 0, 0, 0.032, { glow, ry: PI })
    if (hang) for (const i of [-0.42, 0, 0.42]) k.rod(m.metal, i * w, h / 2, 0, i * w, h / 2 + hang, 0, 0.012, { colour: 0x1c1c1c, sides: 5, caps: false })
    k.out()
  }

  // The strip on the track wall: stations in the order of the ride, this one marked.
  // dir 1: trains towards Shengavit, −1: towards Barekamutyun. y: its middle.
  self.strip = (k, { x, y = 1.9, z = 0, yaw = 0, w = 4.6, h = 0.34, here = kit.stop, dir = 1, frame = 0x8a1f2a, both = false }) => {
    const all = stops.filter((q) => (here.branch ? true : !q.branch)), order = dir > 0 ? all : [...all].reverse(), at = order.findIndex((q) => q.id === here.id)
    // The arrow points the way the train goes: to the right of somebody who looks at the wall or not.
    const list = both ? order : order.slice(at), side = self.goes(yaw, dir), row = side > 0 ? list : [...list].reverse()
    const cell = cellOf(`strip|${here.id}|${dir}|${side}|${both}`, w - 0.1, h - 0.08, 210, (g, W, H) => {
      g.fillStyle = '#f3f1ea'
      g.fillRect(-9, -9, W + 18, H + 18)
      row.forEach((q, i) => {
        const cw = W / row.length, x0 = i * cw
        if (q.id === here.id) {
          g.fillStyle = '#e7a5a8'
          g.fillRect(x0, 0, cw, H)
        }
        g.fillStyle = '#8a1f2a'
        if (i) g.fillRect(x0 - 0.5, H * 0.1, 1, H * 0.8)
        g.textAlign = 'center'
        g.fillStyle = '#1c1c1c'
        const words = q.hy.toUpperCase().split(' '), half = words.length > 1 && q.hy.length > 13 ? [words.slice(0, -1).join(' '), words.at(-1)] : [words.join(' ')]
        half.forEach((t, n) => {
          g.font = `700 ${H * 0.2}px ${face}`
          g.fillText(t, x0 + cw / 2, H * (half.length > 1 ? 0.2 + n * 0.23 : 0.34), cw * 0.92)
        })
        g.font = `600 ${H * 0.17}px ${face}`
        g.fillText(q.name.toUpperCase(), x0 + cw / 2, H * 0.74, cw * 0.92)
      })
    })
    k.into(x, y, z, -yaw)
    k.box(m.gloss, 0, 0, -0.012, w, h, 0.024, { colour: frame, cut: 3 })
    k.add(cell.m, leaf(cell), 0, 0, -0.044)
    // The point of the arrow, drawn as a wedge.
    const tip = new T.CylinderGeometry(h * 0.66, h * 0.66, 0.024, 3).rotateX(PI / 2).rotateZ(PI / 2)
    k.add(m.gloss, tip, -side * (w / 2 + h * 0.2), 0, -0.012, { colour: frame, ry: side > 0 ? 0 : PI, s: [0.8, 1, 1] })
    k.out()
  }
  // 1 when a train of this direction goes to the right for somebody who reads a wall that looks to yaw.
  self.goes = (yaw, dir) => (Math.sign(Math.round(sin(yaw) * 10)) || 1) * dir

  // Small plates. kinds: noEntry, rules, exit (green man and woman), noSmoking, camera, wc.
  self.plate = (k, { x, y, z, yaw = 0, kind = 'noEntry', w, h, glow = 0, both = false }) => {
    const [pw, ph, draw] = plates[kind], cell = cellOf('plate|' + kind, w ?? pw, h ?? ph, 260, draw)
    k.into(x, y, z, -yaw)
    k.box(m.gloss, 0, 0, 0, (w ?? pw) + 0.02, (h ?? ph) + 0.02, 0.016, { colour: 0xb9bab6, cut: 3 })
    k.add(cell.m, leaf(cell), 0, 0, -0.03, { glow })
    if (both) k.add(cell.m, leaf(cell), 0, 0, 0.03, { glow, ry: PI })
    k.out()
  }

  // A poster in a frame. kind: a name from posterKinds or a number.
  self.poster = (k, { x, y = 1.7, z, yaw = 0, w = 1.2, h = 1.8, kind = 0, frame = 0xa9aaa6, glow = 0, deep = 0.04 }) => {
    const name = typeof kind === 'number' ? posterKinds[((kind % posterKinds.length) + posterKinds.length) % posterKinds.length] : kind, wide = w > h
    const cell = cellOf(`poster|${name}|${wide}`, wide ? 1.8 : 1.2, wide ? 1.2 : 1.8, phone ? 150 : 170, (g, W, H) => posters[name](g, W, H))
    k.into(x, y, z, -yaw)
    if (frame !== null) for (const s of [-1, 1]) {
      k.box(m.metal, 0, s * (h / 2 + 0.02), -deep / 2, w + 0.08, 0.04, deep, { colour: frame, cut: 3 })
      k.box(m.metal, s * (w / 2 + 0.02), 0, -deep / 2, 0.04, h, deep, { colour: frame, cut: 3 })
    }
    k.add(cell.m, leaf(cell, w, h), 0, 0, -0.022, { glow })
    k.out()
  }
  // On the shoulders of an escalator tunnel, bent like the vault. Called by escalator().
  self.slopePosters = (k, { h, radius, axis, from, to, every = 3.2 }) => {
    let n = 0
    for (let u = from + 4; u < to - 4; u += every) for (const s of [-1, 1]) {
      const name = posterKinds[n++ % posterKinds.length], cell = cellOf(`poster|${name}|true`, 1.8, 1.2, phone ? 150 : 170, (g, W, H) => posters[name](g, W, H))
      const p = [], uv = [], nor = [], idx = [], r = radius - 0.075
      for (let j = 0; j <= 4; j++) for (let i = 0; i <= 2; i++) {
        const a = 0.28 + (j / 4) * 0.36, v = u + (i / 2 - 0.5) * 1.9
        p.push(s * r * cos(a), h(v) + axis + r * sin(a), -v)
        nor.push(-s * cos(a), -sin(a), 0)
        const f = s > 0 ? 1 - i / 2 : i / 2
        uv.push(cell.u0 + (cell.u1 - cell.u0) * f, cell.v0 + ((cell.v1 - cell.v0) * j) / 4)
        if (i && j) {
          const b = j * 3 + i
          s > 0 ? idx.push(b - 4, b, b - 3, b - 4, b - 1, b) : idx.push(b - 4, b - 3, b, b - 4, b, b - 1)
        }
      }
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
      g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3))
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
      g.setIndex(idx)
      k.add(cell.m, g)
    }
  }
  self.slopeFlags = (k, { h, radius, axis, from, to, every = 2.6, w = 0.75, tall = 0.5, colour = '#b9211f' }) => {
    const cell = cellOf('flag|' + colour, w, tall, 200, (g, W, H) => {
      g.fillStyle = colour
      g.fillRect(-9, -9, W + 18, H + 18)
      write(g, W, H, [['ԲՌՆՎԵՔ', 0.22, '#fff', 700], ['ԲԱԶՐԻՔԻՑ', 0.22, '#fff', 700], ['Hold the handrail', 0.13, '#fff']])
    })
    for (let u = from + 3; u < to - 2; u += every) {
      const v = h(u) + axis + radius - 0.55
      for (const [ry, dz] of [[0, 0.01], [PI, -0.01]]) k.add(cell.m, leaf(cell), 0, v, -u + dz, { ry: ry + PI })
      for (const s of [-1, 1]) k.rod(m.metal, s * w * 0.4, v + tall / 2, -u, s * w * 0.4, v + 0.52, -u, 0.006, { colour: 0x777777, sides: 4, caps: false })
    }
  }

  // Digital clocks: hours, minutes and seconds, below them how long ago the last train of
  // this track left. All clocks of a station are one mesh whose digits change.
  const clocks = []
  let digits = null
  self.clock = (k, { x, y, z, yaw = 0, dir = 1, h = 0.16, colour = 0x8fd0ff, second = true, hang = 0, case: box = 0x17181a }) => {
    const w = h * 5.6, rows = second ? 2 : 1, tall = rows * h * 1.45
    k.into(x, y, z, -yaw)
    k.box(m.gloss, 0, 0, 0, w, tall, 0.09, { colour: box, cut: 3 })
    if (hang) for (const s of [-1, 1]) k.rod(m.metal, s * w * 0.35, tall / 2, 0, s * w * 0.35, tall / 2 + hang, 0, 0.01, { colour: 0x6b6b69, sides: 4, caps: false })
    k.out()
    clocks.push({ x, y, z, yaw, dir, h, w, tall, second, colour: new T.Color(colour) })
    digits?.removeFromParent()
    digits?.geometry.dispose()
    digits = null
  }
  const signsOf = '0123456789: '
  function digitCell() {
    return cellOf('digits', 2.4, 0.36, 300, (g, W, H) => {
      g.fillStyle = '#050607'
      g.fillRect(-9, -9, W + 18, H + 18)
      const on = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg']
      const cw = W / 12
      for (let i = 0; i < 11; i++) {
        const x0 = i * cw + cw * 0.2, x1 = (i + 1) * cw - cw * 0.2, y0 = H * 0.12, y1 = H * 0.88, yc = H / 2
        if (i === 10) {
          g.fillStyle = '#fff'
          for (const y of [0.34, 0.66]) g.fillRect((i + 0.5) * cw - 1.7, H * y - 1.7, 3.4, 3.4)
          continue
        }
        const seg = { a: [x0, y0, x1, y0], b: [x1, y0, x1, yc], c: [x1, yc, x1, y1], d: [x0, y1, x1, y1], e: [x0, yc, x0, y1], f: [x0, y0, x0, yc], g: [x0, yc, x1, yc] }
        g.lineWidth = 3
        for (const [n, [a, b, c, d]] of Object.entries(seg)) {
          g.strokeStyle = on[i].includes(n) ? '#fff' : '#101213'
          const l = Math.hypot(c - a, d - b), e = 2 / l
          g.beginPath()
          g.moveTo(a + (c - a) * e, b + (d - b) * e)
          g.lineTo(c - (c - a) * e, d - (d - b) * e)
          g.stroke()
        }
      }
    })
  }
  const since = { 1: 34, '-1': 51 }, last = {}
  let shown = -1
  // Seconds of the day in Yerevan, whatever the clock of the computer says.
  const now = () => (Date.now() / 1000 + 4 * 3600) % 86400
  self.update = (dt, group, tables) => {
    for (const d of [1, -1]) since[d] += dt
    for (const q of tables ?? []) {
      if (last[q.dir] !== q.phase && q.phase === 'going') since[q.dir] = 0
      last[q.dir] = q.phase
    }
    if (!clocks.length) return
    const time = floor(now())
    if (time === shown && digits) return
    shown = time
    const cell = digitCell(), count = clocks.reduce((s, q) => s + (q.second ? 13 : 8), 0)
    if (!digits) {
      const g = new T.BufferGeometry(), idx = []
      for (const [name, size] of [['position', 3], ['normal', 3], ['uv', 2], ['color', 3], ['glow', 3]]) g.setAttribute(name, new T.BufferAttribute(new Float32Array(count * 4 * size), size))
      g.attributes.glow.array.fill(1.7)
      for (let i = 0; i < count; i++) idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3)
      g.setIndex(idx)
      digits = new T.Mesh(g, cell.m)
      digits.name = 'clock digits'
      let n = 0
      for (const q of clocks) for (let row = 0; row < (q.second ? 2 : 1); row++) {
        const letters = row ? 5 : 8, dw = q.h * 0.62, y0 = q.y + (q.second ? (row ? -1 : 1) * q.h * 0.7 : 0)
        for (let i = 0; i < letters; i++) {
          // To the right of the reader is −x of the frame.
          const mid = (3.5 - i) * dw
          for (const [a, b] of [[1, -1], [-1, -1], [-1, 1], [1, 1]]) {
            const i0 = mid + (a * dw) / 2, f = -0.052
            g.attributes.position.setXYZ(n, q.x + i0 * cos(q.yaw) - f * sin(q.yaw), y0 + (b * q.h) / 2, q.z + i0 * sin(q.yaw) + f * cos(q.yaw))
            g.attributes.normal.setXYZ(n, sin(q.yaw), 0, -cos(q.yaw))
            g.attributes.color.setXYZ(n, q.colour.r, q.colour.g, q.colour.b)
            n++
          }
        }
      }
      g.computeBoundingSphere()
      group.add(digits)
    }
    const two = (v) => String(floor(v)).padStart(2, '0')
    let n = 0
    for (const q of clocks) {
      const s = min(5999, since[q.dir]), text = `${two(time / 3600)}:${two((time / 60) % 60)}:${two(time % 60)}` + (q.second ? `${two(s / 60)} ${two(s % 60)}` : '')
      for (const c of text) {
        const i = signsOf.indexOf(c), u0 = cell.u0 + ((cell.u1 - cell.u0) * i) / 12, u1 = u0 + (cell.u1 - cell.u0) / 12
        for (const [u, v] of [[u0, cell.v0], [u1, cell.v0], [u1, cell.v1], [u0, cell.v1]]) digits.geometry.attributes.uv.setXY(n++, u, v)
      }
    }
    digits.geometry.attributes.uv.needsUpdate = true
  }
  return self
}

// ------------------------------------------------------------------ small plates
const ground = (g, W, H, colour) => {
  g.fillStyle = colour
  g.fillRect(-9, -9, W + 18, H + 18)
}
function person(g, x, y, s, skirt) {
  g.beginPath()
  g.arc(x, y - s * 0.78, s * 0.15, 0, 7)
  g.fill()
  g.beginPath()
  if (skirt) for (const [i, j] of [[-0.12, -0.58], [0.12, -0.58], [0.34, 0.12], [0.12, 0.12], [0.12, 0.8], [-0.12, 0.8], [-0.12, 0.12], [-0.34, 0.12]]) g.lineTo(x + i * s, y + j * s)
  else for (const [i, j] of [[-0.24, -0.58], [0.24, -0.58], [0.24, 0.06], [0.14, 0.06], [0.14, 0.8], [-0.14, 0.8], [-0.14, 0.06], [-0.24, 0.06]]) g.lineTo(x + i * s, y + j * s)
  g.fill()
}
const ban = (g, x, y, r) => {
  g.strokeStyle = '#c8281e'
  g.lineWidth = r * 0.2
  g.beginPath()
  g.arc(x, y, r, 0, 7)
  g.moveTo(x - r * 0.7, y - r * 0.7)
  g.lineTo(x + r * 0.7, y + r * 0.7)
  g.stroke()
}
export const plates = {
  noEntry: [0.42, 0.26, (g, W, H) => (ground(g, W, H, '#c5241d'), write(g, W, H, wordings.noEntry()))],
  exit: [0.9, 0.4, (g, W, H) => {
    ground(g, W, H, '#1f9a4c')
    g.fillStyle = '#fff'
    person(g, W * 0.18, H * 0.5, H * 0.4, true)
    person(g, W * 0.36, H * 0.58, H * 0.28)
    g.fillRect(W * 0.495, 0, W * 0.012, H)
    person(g, W * 0.75, H * 0.5, H * 0.42)
  }],
  noSmoking: [0.22, 0.31, (g, W, H) => {
    ground(g, W, H, '#f6f5f0')
    g.fillStyle = '#222'
    g.fillRect(W * 0.24, H * 0.335, W * 0.52, H * 0.06)
    ban(g, W / 2, H * 0.36, W * 0.36)
    g.fillStyle = '#c8281e'
    g.fillRect(-9, H * 0.72, W + 18, H)
    g.fillStyle = '#fff'
    g.textAlign = 'center'
    g.font = `800 ${H * 0.16}px ${face}`
    g.fillText('50 000 ֏', W / 2, H * 0.86, W * 0.86)
  }],
  noPhotos: [0.3, 0.3, (g, W, H) => {
    ground(g, W, H, '#f6f5f0')
    g.fillStyle = '#222'
    g.fillRect(W * 0.28, H * 0.38, W * 0.44, H * 0.28)
    ban(g, W / 2, H / 2, W * 0.36)
  }],
  rules: [0.7, 1, (g, W, H) => {
    ground(g, W, H, '#f5f4ee')
    g.fillStyle = '#1f3f94'
    g.fillRect(0, 0, W, H * 0.13)
    g.textAlign = 'center'
    g.fillStyle = '#fff'
    g.font = `700 ${H * 0.045}px ${face}`
    g.fillText('ՇԱՐԺԱՍԱՆԴՈՒՂՔԻՑ ՕԳՏՎԵԼՈՒ ԿԱՆՈՆՆԵՐ', W / 2, H * 0.066, W * 0.92)
    const rows = ['Կանգնեք աջ կողմում', 'Բռնվեք բազրիքից', 'Բռնեք երեխաների ձեռքը', 'Մի նստեք աստիճաններին', 'Մի վազեք']
    rows.forEach((t, i) => {
      const y = H * (0.24 + i * 0.15)
      g.fillStyle = i < 3 ? '#1f3f94' : '#c8281e'
      g.beginPath()
      g.arc(W * 0.14, y, W * 0.075, 0, 7)
      g.fill()
      g.fillStyle = '#fff'
      person(g, W * 0.14, y, W * 0.055, i === 2)
      g.textAlign = 'left'
      g.fillStyle = '#222'
      g.font = `600 ${H * 0.042}px ${face}`
      g.fillText(t, W * 0.27, y, W * 0.68)
    })
  }],
  logo: [0.5, 0.5, (g, W, H) => (ground(g, W, H, '#f7f7f5'), metroLogo(g, W / 2, H / 2, W * 0.86))],
}
