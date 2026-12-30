// The doors of the metro in the court of Republic Square, after the photos doors-1 and
// doors-2: eight bays of aluminium swing doors, some of them open, a second row of doors
// behind, a black beam with golden letters, and dark glass above it, through which the
// green glass lamp of the hall shimmers.
import * as T from 'three'
import { mesh, paint, std } from './engine.js'
import { cuts, draw, has } from './metroAlphabet.js'
import { lower as floor } from './metroCourt.js'
import { evening } from './squareShow.js'

const { PI } = Math
const metal = 0xc3c3bd,
  black = 0x1e1b19,
  tuff = 0x8a5444
export const doorway = { x: 3.75, z: 25.62, half: 4.02 }

// Armenian capitals as they were cast, or plain type for everything else.
export function lettering(c, text, x, y, high, { gap = 0.16, space = 0.55, cut = cuts.narrow } = {}) {
  const list = [...text]
  let width = 0
  const put = (paintIt) => {
    let at = 0
    for (const [i, ch] of list.entries()) {
      if (ch === ' ') { at += high * space; continue }
      c.save()
      c.translate(x - width / 2 + at, y + high / 2)
      if (!paintIt) c.globalAlpha = 0
      at += has(ch) ? draw(c, ch, high, cut) : 0
      c.restore()
      at += high * (ch === 'Ո' && list[i + 1] === 'Ւ' ? gap * 0.3 : gap)
    }
    return at - high * gap
  }
  width = put(false)
  put(true)
  return width
}

const W = 1024, H = 512
// All writing of the front on one sheet: places in pixels, sizes in metres.
const sheet = {
  name: { x: 0, y: 0, w: 1024, h: 72, wide: 6.5 },
  line1: { x: 0, y: 80, w: 512, h: 44, wide: 2.5 },
  line2: { x: 512, y: 80, w: 256, h: 34, wide: 0.92 },
  line3: { x: 0, y: 130, w: 640, h: 34, wide: 2.5 },
  line4: { x: 768, y: 80, w: 256, h: 34, wide: 0.92 },
  no: { x: 0, y: 176, w: 224, h: 164, wide: 0.5 },
  yes: { x: 232, y: 176, w: 224, h: 164, wide: 0.5 },
  out: { x: 464, y: 176, w: 224, h: 164, wide: 0.5 },
  arrow: { x: 700, y: 190, w: 160, h: 50, wide: 0.32 },
}
// A sticker on the glass: a round emblem over a plate with a word. q: its place on the sheet.
export function sticker(c, q, tone, word, size) {
  const x = q.x + q.w / 2, s = q.w / 224
  c.save()
  c.translate(x, q.y)
  c.scale(s, s)
  c.fillStyle = '#eef0ea'
  c.beginPath()
  c.arc(0, 54, 52, 0, 7)
  c.fill()
  c.fillRect(-110, 84, 220, 78)
  c.fillStyle = tone
  c.beginPath()
  c.arc(0, 54, 46, 0, 7)
  c.fill()
  c.fillRect(-104, 90, 208, 66)
  c.fillStyle = c.strokeStyle = '#f4f6f0'
  c.lineWidth = 5
  c.beginPath()
  c.ellipse(0, 52, 34, 24, -0.35, 0.5, 6.1)
  c.stroke()
  c.lineWidth = 9
  c.beginPath()
  c.moveTo(-14, 38)
  c.lineTo(-20, 66)
  c.quadraticCurveTo(4, 66, 16, 42)
  c.lineTo(30, 40)
  c.stroke()
  c.font = `800 ${size}px "Noto Sans Armenian","Inter Variable","Inter",Arial,sans-serif`
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText(word, 0, 125, 200)
  c.restore()
}
function writing() {
  return paint(W, H, (c) => {
    c.clearRect(0, 0, W, H)
    const gold = (q, text, high, more) => {
      const x = q.x + q.w / 2, y = q.y + q.h / 2
      c.fillStyle = c.strokeStyle = '#4a3512'
      lettering(c, text, x + 2, y + 2, high, more)
      const g = c.createLinearGradient(0, y - high / 2, 0, y + high / 2)
      g.addColorStop(0, '#e6c878')
      g.addColorStop(0.5, '#c79c45')
      g.addColorStop(1, '#a87c2f')
      c.fillStyle = c.strokeStyle = g
      lettering(c, text, x, y, high, more)
    }
    gold(sheet.name, 'ՀԱՆՐԱՊԵՏՈՒԹՅԱՆ ՀՐԱՊԱՐԱԿ', 50, { gap: 0.2 })
    gold(sheet.line1, 'ԿԱՐԵՆ ԴԵՄԻՐՃՅԱՆԻ', 26, { gap: 0.32, space: 1.4 })
    gold(sheet.line2, 'ԱՆՎԱՆ', 22, { gap: 0.8 })
    gold(sheet.line3, 'ԵՐԵՎԱՆԻ ՄԵՏՐՈՊՈԼԻՏԵՆ', 20, { gap: 0.55, space: 1.5 })
    gold(sheet.line4, 'ԿԱՅԱՐԱՆ', 22, { gap: 0.36 })
    for (const [q, tone, word, size] of [[sheet.no, '#c02a2e', 'ՄՈՒՏՔ ՉԿԱ', 34], [sheet.yes, '#1f8a44', 'ՄՈՒՏՔ', 50], [sheet.out, '#c02a2e', 'ԵԼՔ', 52]]) sticker(c, q, tone, word, size)
    const a = sheet.arrow
    c.fillStyle = '#2b50b8'
    c.beginPath()
    for (const [u, v] of [[0, 25], [50, 2], [50, 16], [158, 16], [158, 34], [50, 34], [50, 48]]) c.lineTo(a.x + u, a.y + v)
    c.fill()
  })
}
// What one sees of the hall behind the doors, dim: the floor, turnstiles with red lights,
// a cashier's booth, the folded ceiling and the lamp of hanging glass tubes.
function hall() {
  return paint(768, 520, (c, w, h) => {
    const m = w / 8.4, foot = h - 0.02 * m, Y = (y) => foot - y * m
    c.fillStyle = '#17120f'
    c.fillRect(0, 0, w, h)
    // tuff walls to both sides, a lighter ceiling with ribs that fall to the middle
    const g = c.createLinearGradient(0, Y(5.6), 0, Y(3))
    g.addColorStop(0, '#4d483d')
    g.addColorStop(1, '#1d1a15')
    c.fillStyle = g
    c.fillRect(0, 0, w, Y(3))
    c.strokeStyle = '#2b2720'
    c.lineWidth = 7
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) {
      c.beginPath()
      c.moveTo(w / 2 + s * w * 0.55, Y(5.5 - i * 0.26))
      c.quadraticCurveTo(w / 2 + s * w * 0.24, Y(5.3 - i * 0.2), w / 2, Y(5.1 - i * 0.14))
      c.stroke()
    }
    c.fillStyle = '#2c1f19'
    c.fillRect(0, Y(3), w * 0.22, Y(0.95) - Y(3))
    c.fillRect(w * 0.78, Y(3), w * 0.22, Y(0.95) - Y(3))
    // the floor shines
    const f = c.createLinearGradient(0, Y(0.95), 0, h)
    f.addColorStop(0, '#4b4236')
    f.addColorStop(0.35, '#2f2922')
    f.addColorStop(1, '#3f382e')
    c.fillStyle = f
    c.fillRect(0, Y(0.95), w, h)
    c.globalAlpha = 0.5
    for (const [x, l, tone] of [[0.3, 0.5, '#8fae95'], [0.48, 0.8, '#a9c4ab'], [0.66, 0.5, '#93ab90']]) {
      const s = c.createLinearGradient(0, Y(0.95), 0, Y(0.95 - l))
      s.addColorStop(0, tone)
      s.addColorStop(1, '#3a332a00')
      c.fillStyle = s
      c.fillRect(w * x - 26, Y(0.95), 52, l * m)
    }
    c.globalAlpha = 1
    // the lamp: a tent of glass tubes
    for (let i = 0; i < 74; i++) {
      const t = i / 73, x = w * (0.25 + 0.5 * t), up = 1 - Math.abs(2 * t - 1)
      for (let k = 0; k < 3; k++) {
        const y = 3.95 + up * 0.72 - k * 0.12 + Math.random() * 0.05
        c.fillStyle = ['#d8f7e6', '#a2e6c6', '#5fb894'][k]
        c.globalAlpha = 0.95 - 0.15 * k
        c.fillRect(x, Y(y), 3.4, 0.17 * m)
      }
    }
    c.globalAlpha = 1
    // cashier's booth, turnstiles, a white railing with a blue band
    c.fillStyle = '#b9bcae'
    c.fillRect(w * 0.61, Y(2.35), 0.9 * m, 1.45 * m)
    c.fillStyle = '#dfe6cf'
    c.fillRect(w * 0.61 + 7, Y(2.2), 0.9 * m - 14, 0.62 * m)
    c.fillStyle = '#a6302b'
    c.fillRect(w * 0.61, Y(2.42), 0.9 * m, 6)
    for (let i = 0; i < 6; i++) {
      const x = w * (0.22 + i * 0.062)
      c.fillStyle = '#8f938f'
      c.fillRect(x, Y(1.62), 15, 0.72 * m)
      c.fillStyle = '#4e524f'
      c.fillRect(x + 11, Y(1.58), 4, 0.68 * m)
      c.fillStyle = i % 2 ? '#e2352c' : '#57d07c'
      c.fillRect(x + 3, Y(1.58), 7, 5)
    }
    c.fillStyle = '#c9ccc4'
    c.fillRect(w * 0.79, Y(1.75), w * 0.17, 4)
    c.fillRect(w * 0.79, Y(1.28), w * 0.17, 4)
    c.fillStyle = '#2d4f9e'
    c.fillRect(w * 0.79, Y(1.6), w * 0.17, 0.2 * m)
    // cold tubes of light far away
    c.fillStyle = '#e8f4e2'
    for (const [x, y, l] of [[0.33, 2.62, 60], [0.5, 2.7, 50], [0.7, 2.62, 60]]) c.fillRect(w * x, Y(y), l, 4)
  })
}

// Parts of a door front in the frame e, y0 = its floor: aluminium bars (one colour, one draw
// call), panes of glass and pieces of the sheet with the writing. done() makes the meshes.
// Bright at the doors, dark a few metres away.
let soft
const spill = () =>
  (soft ??= paint(64, 64, (c, w, h) => {
    const p = c.createImageData(w, h)
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const side = Math.sin((PI * (i + 0.5)) / w) ** 0.6, far = (1 - (j + 0.5) / h) ** 1.7, v = 255 * side * far * Math.min(1, j / 3)
      p.data.set([v, v, v, 255], (j * w + i) * 4)
    }
    c.putImageData(p, 0, 0)
  }))
export function doorKit(e, y0, [W, H] = [1024, 512]) {
  const up = (y) => y0 + y
  const bar = (g, x, y, z, w, h, d) => g.box(metal, x, up(y), z, w, h, d, 0, false)
  const glass = { pos: [], col: [], index: [] },
    texts = { pos: [], uv: [], index: [] }
  const pane = (g, x, y, z, w, h, tone) => {
    const n = glass.pos.length / 3
    for (const [u, v] of [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]]) {
      const [X, Z] = g.point(x + u, z)
      glass.pos.push(X, up(y + v), Z)
      glass.col.push(...tone)
    }
    glass.index.push(n, n + 1, n + 2, n, n + 2, n + 3)
  }
  const leaf = (g, x, z, w = 0.96, tone = clear, h = 2.66) => {
    for (const s of [-1, 1]) bar(g, x + s * (w / 2 - 0.045), h / 2 + 0.03, z, 0.09, h, 0.05)
    bar(g, x, 0.13, z, w - 0.18, 0.2, 0.05)
    bar(g, x, h - 0.02, z, w - 0.18, 0.1, 0.05)
    pane(g, x, 0.23, z, w - 0.18, h - 0.3, tone)
  }
  // handles: long upright tubes on both sides of the glass
  const handle = (g, x, z) => {
    for (const s of [-1, 1]) {
      bar(g, x, 1.28, z + s * 0.085, 0.034, 1.36, 0.034)
      for (const y of [0.82, 1.74]) bar(g, x, y, z + s * 0.055, 0.026, 0.026, 0.06)
    }
  }
  const write = (q, x, y, z, g = e, scale = 1) => {
    const w = q.wide * scale, h = (q.wide * q.h) / q.w, n = texts.pos.length / 3
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
      const [X, Z] = g.point(x + (u - 0.5) * w, z)
      texts.pos.push(X, up(y + (v - 0.5) * h), Z)
      texts.uv.push((q.x + u * q.w) / W, 1 - (q.y + (1 - v) * q.h) / H)
    }
    texts.index.push(n, n + 1, n + 2, n, n + 2, n + 3)
  }
  const put = (parts, material, name) => {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(parts.pos, 3))
    if (parts.uv) g.setAttribute('uv', new T.Float32BufferAttribute(parts.uv, 2))
    if (parts.col) g.setAttribute('color', new T.Float32BufferAttribute(parts.col, 4))
    g.setIndex(parts.index)
    g.computeVertexNormals()
    const o = mesh(g, material, 0, 0, 0, false)
    o.name = name
    return o
  }
  // map: the writing. room: a picture of what lies behind, with its place in the frame.
  // light: where the light from inside falls on the floor before the doors after dark.
  const done = (name, map, room, light) => {
    put(texts, std(0xffffff, { map, transparent: true, roughness: 0.5, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.3, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }), 'writing, ' + name).renderOrder = 2
    put(glass, std(0xffffff, { vertexColors: true, transparent: true, depthWrite: false, roughness: 0.16, envMapIntensity: 0.35, side: T.DoubleSide }), 'glass, ' + name).renderOrder = 1
    // Lit by its own lamps, day and night.
    const far = { pos: [], uv: [], index: [0, 1, 2, 0, 2, 3] }
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
      const [X, Z] = e.point(room.x + (u - 0.5) * room.w, room.z)
      far.pos.push(X, up(v * room.h), Z)
      far.uv.push(u, v)
    }
    put(far, new T.MeshBasicMaterial({ map: room.map, color: 0xe4e4e0, side: T.DoubleSide }), 'hall, ' + name)
    const patch = { pos: [], uv: [], index: [0, 1, 2, 0, 2, 3] }
    for (const [u, v] of [[0, 1], [1, 1], [1, 0], [0, 0]]) {
      const [X, Z] = e.point(light.x + (u - 0.5) * light.w, light.z + (v - 0.5) * light.d)
      patch.pos.push(X, up(0.03), Z)
      patch.uv.push(u, 1 - v)
    }
    const m = new T.MeshBasicMaterial({ map: spill(), color: light.tone, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 })
    const o = put(patch, m, 'light from inside, ' + name)
    o.renderOrder = 1
    o.onBeforeRender = () => (m.opacity = 0.34 * evening.value)
  }
  return { up, bar, pane, leaf, handle, write, done }
}
const clear = [0.32, 0.4, 0.38, 0.2],
  smoked = [0.012, 0.014, 0.013, 0.5]

export function squareDoors(f) {
  const e = f.shift(doorway.x, doorway.z, PI),
    wide = doorway.half * 2
  const { up, bar, pane, leaf, handle, write, done } = doorKit(e, floor)

  // From left to right: shut, a wide opening, an opening, shut, an opening, shut.
  const posts = [-4, -2.92, -0.82, 0.16, 1.24, 2.3, 3.02, 4]
  for (const x of posts) bar(e, x, 1.38, 0, 0.1, 2.76, 0.12)
  for (const [a, b, sign] of [[-4, -2.92, sheet.no], [0.16, 1.24, sheet.yes], [3.02, 4, sheet.yes]]) {
    const x = (a + b) / 2, w = b - a - 0.1
    leaf(e, x, 0, w)
    handle(e, x + (a < 0 ? 1 : -1) * (w / 2 - 0.13), 0)
    write(sign, x, 1.95, 0.035)
  }
  write(sheet.arrow, -3.42, 1.38, 0.035, e, -1)
  write(sheet.arrow, 3.46, 1.38, 0.035)
  // Leaves that stand open turn inwards: nobody has to walk round them.
  for (const [hinge, way, turn, w] of [[-2.86, 1, 1.32, 0.98], [-0.88, -1, 1.5, 0.98], [-0.76, 1, 1.46, 0.86], [1.3, 1, 1.38, 0.96], [2.96, -1, 1.2, 0.66]]) {
    const g = e.shift(hinge, -0.03, way * turn)
    leaf(g, (way * w) / 2, 0, w)
    handle(g, way * (w - 0.13), 0)
  }
  bar(e, 0, 2.77, 0, wide, 0.12, 0.16)
  // The second row, all shut but one.
  for (const x of [-4, -2.86, -1.72, -0.58, 0.56, 1.7, 2.84, 4]) bar(e, x, 1.38, -1.7, 0.09, 2.76, 0.1)
  for (const [i, x] of [-3.43, -2.29, -1.15, 1.13, 2.27, 3.42].entries()) {
    leaf(e, x, -1.7, 1.03, [0.2, 0.26, 0.24, 0.16])
    if (i % 2) handle(e, x + 0.36, -1.7)
  }
  bar(e, 0, 2.77, -1.7, wide, 0.1, 0.12)

  // The vestibule: its floor, its sides and a low dark ceiling between the two rows.
  e.quad([[-4, up(0.02), -3.1], [4, up(0.02), -3.1], [4, up(0.02), 0.1], [-4, up(0.02), 0.1]], 34, 0x57504a, [[0, 0], [1.16, 0], [1.16, 0.52], [0, 0.52]])
  for (const s of [-1, 1]) e.quad([[4.02 * s, up(0), -3.1], [4.02 * s, up(0), 0], [4.02 * s, up(5.3), 0], [4.02 * s, up(5.3), -3.1]], 21, 0x2c2421)
  e.quad([[-4, up(2.84), -1.7], [4, up(2.84), -1.7], [4, up(2.84), 0], [-4, up(2.84), 0]], 21, 0x4a443d)

  // The black beam, the frame of the glass above, and the wall round it.
  const beam = (x, y, w, h, z = 0.1) => {
    e.panel(x, up(y), up(y + h), z, w, black, 43)
    e.quad([[x - w / 2, up(y), z], [x + w / 2, up(y), z], [x + w / 2, up(y), z - 0.18], [x - w / 2, up(y), z - 0.18]], 21, black)
    e.quad([[x - w / 2, up(y + h), z], [x + w / 2, up(y + h), z], [x + w / 2, up(y + h), z - 0.18], [x - w / 2, up(y + h), z - 0.18]], 21, black)
  }
  beam(0, 2.83, wide + 2.4, 0.5, 0.16)
  beam(0, 4.78, wide + 2.4, 0.46, 0.16)
  for (let i = 0; i <= 8; i++) {
    const x = -4 + i
    for (const s of [-1, 1]) e.quad([[x + s * 0.035, up(3.33), 0.08], [x + s * 0.035, up(3.33), -0.06], [x + s * 0.035, up(4.78), -0.06], [x + s * 0.035, up(4.78), 0.08]], 21, black)
    e.panel(x, up(3.33), up(4.78), 0.08, 0.07, black, 21)
  }
  pane(e, 0, 3.33, 0, wide, 1.45, smoked)
  // Show-cases left and right, and the tuff from there on.
  for (const s of [-1, 1]) {
    const x = s * 4.62
    e.panel(x, up(0), up(2.83), 0.02, 1.2, 0x1a1918, 43)
    e.panel(x, up(3.33), up(4.78), 0.02, 1.2, 0x1a1918, 43)
    for (const d of [-0.58, 0, 0.58]) e.panel(x + d, up(0), up(2.83), 0.06, 0.06, metal, 21)
    e.panel(x, up(1.02), up(1.1), 0.065, 1.2, metal, 21)
    e.panel(s * 5.24, up(0), up(5.24), 0.1, 0.06, black, 21)
  }

  write(sheet.name, 0, 3.08, 0.182)
  write(sheet.line1, 0, 4.56, 0.1)
  write(sheet.line2, 0, 4.26, 0.1)
  write(sheet.line3, 0, 4.0, 0.1)
  write(sheet.line4, 0, 3.72, 0.1)

  done('Republic Square', writing(), { map: hall(), x: 0, z: -3.05, w: 8.2, h: 5.7 }, { x: 0, z: 2.2, w: 10, d: 4, tone: 0xe8dcc0 })
}
