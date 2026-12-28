// Collects flat four-cornered faces by material. No Three.js here, so that Node
// tests can build every stretch without a browser. render.js makes the meshes.
import { tone } from './tones.js'

// How far away a face is still drawn.
export const ALWAYS = 0, // seen from any distance
  MIDDLE = 1, // up to about 120 m
  NEAR = 2, // up to about 45 m, without a shadow of its own
  FAR = 3, // the cheap stand-in: only where NEAR faces are not drawn
  CAST = 4 // like NEAR, with a shadow

// What a surface is. The part behind the point carries a size in metres.
export const kinds = { paint: 0, ashlar: 1, rough: 2, plaster: 3, metal: 4, glow: 5, wood: 6, carved: 7, cloth: 8, bark: 9 }

class Sheet {
  constructor(extra) {
    this.extra = extra
    this.count = 0
    this.levels = []
    this.grow(256)
  }
  grow(capacity) {
    this.capacity = capacity
    for (const [name, size, type] of [
      ['pos', 3, Float32Array],
      ['normal', 4, Int8Array],
      ['color', 4, Uint8Array],
      ['uv', 2, Float32Array],
      ['kind', this.extra, Float32Array],
    ]) {
      const next = new type(size * capacity)
      if (this[name]) next.set(this[name])
      this[name] = next
    }
  }
}
export class Pen {
  // A dry pen draws nothing. The first look at a stretch only needs its
  // collisions, cars and trees.
  constructor(dry = false) {
    this.dry = dry
    this.stone = new Sheet(1)
    this.glass = new Sheet(4)
    this.sign = new Sheet(1)
    this.leaf = new Sheet(1)
    this.texts = []
  }
  // How many corners each sheet has by now.
  get marks() {
    return { stone: this.stone.count, glass: this.glass.count, sign: this.sign.count, leaf: this.leaf.count }
  }
  // points: lower left, lower right, upper right, upper left as seen from the
  // side it is looked at. frame: { X, Y, Z, cos, sin }, see Spot in kit.js.
  // round: a point the shading turns around, for the crowns of trees.
  face(sheet, frame, points, uv, color, kind, level = ALWAYS, shade = 1, round = null) {
    if (this.dry) return
    if (sheet.count + 4 > sheet.capacity) sheet.grow(sheet.capacity * 2)
    const { X, Y, Z, cos, sin } = frame
    const first = sheet.count * 3,
      pos = sheet.pos
    for (let i = 0; i < 4; i++) {
      const [x, y, z] = points[i],
        n = first + i * 3
      pos[n] = X + x * cos - z * sin
      pos[n + 1] = Y + y
      pos[n + 2] = Z + x * sin + z * cos
    }
    // From the diagonals, so a face that ends in a point is fine too.
    const ax = pos[first + 6] - pos[first],
      ay = pos[first + 7] - pos[first + 1],
      az = pos[first + 8] - pos[first + 2],
      bx = pos[first + 9] - pos[first + 3],
      by = pos[first + 10] - pos[first + 4],
      bz = pos[first + 11] - pos[first + 5]
    let nx = ay * bz - az * by,
      ny = az * bx - ax * bz,
      nz = ax * by - ay * bx
    const l = Math.hypot(nx, ny, nz) || 1
    nx /= l
    ny /= l
    nz /= l
    const n24 = tone(color),
      dim = shade ** 0.45
    for (let i = 0; i < 4; i++) {
      const v = sheet.count + i,
        n = v * 4,
        k = i > 1 ? dim : 1
      if (round) {
        const [x, y, z] = [0, 1, 2].map((j) => points[i][j] - round[j]),
          m = Math.hypot(x, y, z) || 1
        nx = (x * cos - z * sin) / m
        ny = y / m
        nz = (x * sin + z * cos) / m
      }
      sheet.normal[n] = nx * 127
      sheet.normal[n + 1] = ny * 127
      sheet.normal[n + 2] = nz * 127
      sheet.color[n] = ((n24 >> 16) & 255) * k
      sheet.color[n + 1] = ((n24 >> 8) & 255) * k
      sheet.color[n + 2] = (n24 & 255) * k
      sheet.color[n + 3] = 255
      sheet.uv[v * 2] = uv[i][0]
      sheet.uv[v * 2 + 1] = uv[i][1]
      if (sheet.extra === 1) sheet.kind[v] = kind
      else for (let j = 0; j < 4; j++) sheet.kind[v * 4 + j] = kind[j]
    }
    sheet.levels.push(level)
    sheet.count += 4
  }
  // The same words on two signs share one place in the picture.
  text(spec) {
    const key = JSON.stringify(spec)
    let i = this.texts.findIndex((q) => q.key === key)
    if (i < 0) i = this.texts.push({ ...spec, key }) - 1
    return i
  }
  get triangles() {
    const count = (levels, all) => levels.reduce((n, l) => n + (all ? l !== FAR : l === ALWAYS || l === FAR), 0) * 2
    const sheets = [this.stone, this.glass, this.sign, this.leaf]
    return {
      near: sheets.reduce((n, s) => n + count(s.levels, true), 0),
      far: sheets.reduce((n, s) => n + count(s.levels, false), 0),
    }
  }
}

// Which faces to draw for a place at this distance, in this order. The shadow
// pass stops before the NEAR faces.
export function visible(level, state) {
  if (level === ALWAYS) return true
  if (level === MIDDLE) return state < 2
  if (level === FAR) return state > 0
  return state === 0
}
// 0 near, 1 middle, 2 far. Some slack, so that nothing flickers at the border.
export function stateAt(distance, previous, scale = 1) {
  const near = (previous === 0 ? 49 : 43) * scale,
    middle = (previous !== undefined && previous < 2 ? 127 : 118) * scale
  return distance < near ? 0 : distance < middle ? 1 : 2
}
const order = [ALWAYS, FAR, MIDDLE, CAST, NEAR]
// Fills one index list for all places of a tile: first what casts a shadow.
export function fillIndex(index, parts) {
  let n = 0,
    shadow = 0
  for (const wanted of order) {
    if (wanted === NEAR) shadow = n
    for (const { levels, first, state } of parts) {
      if (!visible(wanted, state)) continue
      for (let q = 0; q < levels.length; q++) {
        if (levels[q] !== wanted) continue
        const v = first + q * 4
        index[n++] = v
        index[n++] = v + 1
        index[n++] = v + 2
        index[n++] = v
        index[n++] = v + 2
        index[n++] = v + 3
      }
    }
  }
  return { count: n, shadow }
}

// Shelves of a page of signs: 1024 wide, as high as needed.
// The gap keeps the ground of one sign out of the free letters beside it, also when
// the picture is made smaller for signs far away.
export const signGap = 8
export function layoutTexts(texts, width = 1024) {
  let x = 0,
    y = 0,
    row = 0
  for (const q of [...texts].sort((a, b) => b.ph - a.ph)) {
    if (x + q.pw + signGap > width) {
      x = 0
      y += row
      row = 0
    }
    q.px = x + signGap / 2
    q.py = y + signGap / 2
    x += q.pw + signGap
    row = Math.max(row, q.ph + signGap)
  }
  return { width, height: Math.max(4, y + row) }
}
