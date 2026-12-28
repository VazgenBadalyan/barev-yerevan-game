// Collects the flat pieces of shops, terraces and street name signs of one tile.
// A site is a place on a wall: a runs along the wall to the right, h up from the
// ground at that spot and d away from the wall.
import * as T from 'three'
import { elevation } from './elevation.js'
import { paperSpot, parts, skins } from './shopCodes.js'

export const number = (hex) => (typeof hex === 'number' ? hex : parseInt(hex.slice(1), 16))
const code = (part, detail = 0) => parts[part] * 64 + detail

// Ways to cover a piece. at: what the four corners say about the picture, from
// the lower left one against the clock. Without at the piece is measured in metres.
export const plain = (tint, light = 0) => ({ tint, front: [code('paint', skins.flat), light, 0, 0] })
export const skin = (name, tint, y = 0, z = 0) => ({ tint, front: [code('paint', skins[name]), y, z, 0] })
export const glass = (n, tint, seed, w, h, door = false) => ({ tint, front: [code(door ? 'door' : 'window', n), seed, w, h], at: [0, 0, w, h] })
export const written = (spot, ink, { board = null, raised = true, boardLight = 0, light = 0.9 } = {}) => ({
  tint: board ?? ink,
  front: [code(board === null ? 'letters' : 'board', raised ? 1 : 0), number(ink), boardLight, light],
  at: [spot.left, spot.bottom, spot.right, spot.top],
})
export const cloth = (tint, second = tint, { striped = false, scallops = false } = {}) => ({
  tint,
  front: [code('cloth', (striped ? 1 : 0) + (scallops ? 2 : 0)), number(second), 0, 0],
})
export const paper = (name, light = 0.1, day = 0.8) => ({ tint: '#ffffff', front: [code('paper'), light, day, 0], at: paperSpot(name) })
// Goods of a trade as a picture: on a slope, or cut out and standing by themselves.
export const goods = (at, standing = false) => ({ tint: '#ffffff', front: [code(standing ? 'cutout' : 'paper'), 0.15, 0.85, 0], at })
export const greenCross = { tint: '#ffffff', front: [code('cross'), 0, 0, 0], at: [-1, -1, 1, 1] }

export class ShopSheet {
  constructor() {
    this.position = []
    this.place = []
    this.color = []
    this.front = []
    this.index = []
    this.rgb = new T.Color()
  }
  // Pieces that follow the pavement, or stand level on a base of their own.
  on({ x, z, nx, nz }, base = null) {
    const point = ([a, h, d]) => {
      const X = x + nz * a,
        Z = z - nx * a
      return [X + nx * d, (base ?? elevation(X, Z)) + h, Z + nz * d]
    }
    return makers((corners, look, at) => this.piece(corners.map(point), look, at))
  }
  piece(points, look, at) {
    const start = this.position.length / 3
    this.rgb.set(look.tint)
    points.forEach((p, i) => {
      this.position.push(...p)
      this.place.push(at[i][0], at[i][1])
      this.color.push(this.rgb.r, this.rgb.g, this.rgb.b)
      this.front.push(...look.front)
    })
    this.index.push(start, start + 1, start + 2)
    if (points.length > 3) this.index.push(start, start + 2, start + 3)
  }
  mesh(material, shadow) {
    if (!this.index.length) return null
    const geo = new T.BufferGeometry()
    for (const [name, n] of [['position', 3], ['color', 3], ['place', 2], ['front', 4]])
      geo.setAttribute(name, new T.Float32BufferAttribute(this[name], n))
    geo.setIndex(this.index)
    geo.computeVertexNormals()
    const mesh = new T.Mesh(geo, material)
    mesh.name = 'shops'
    if (shadow) mesh.customDepthMaterial = shadow
    mesh.castShadow = mesh.receiveShadow = true
    return mesh
  }
}

// put(corners, look, at) takes corners [a, h, d], counted against the clock when
// one looks at the side that is meant to be seen.
export function makers(put) {
  const o = {
    // Upright, facing the street.
    face(l, r, lo, hi, d, look) {
      const at = look.at
      put([[l, lo, d], [r, lo, d], [r, hi, d], [l, hi, d]], look, at ? frame(at) : [[0, lo], [r - l, lo], [r - l, hi], [0, hi]])
    },
    // Upright, across the pavement. to: +1 faces to the right, -1 to the left.
    side(a, lo, hi, near, far, look, to) {
      const [p, q] = to > 0 ? [far, near] : [near, far],
        at = look.at
      put([[a, lo, p], [a, lo, q], [a, hi, q], [a, hi, p]], look, at ? frame(at) : [[0, lo], [far - near, lo], [far - near, hi], [0, hi]])
    },
    // Level. up: +1 seen from above, -1 from below.
    level(l, r, h, near, far, look, up = 1) {
      const [p, q] = up > 0 ? [far, near] : [near, far]
      put([[l, h, p], [r, h, p], [r, h, q], [l, h, q]], look, [[0, 0], [r - l, 0], [r - l, far - near], [0, far - near]])
    },
    // Leaning: from the lower edge (lo, far) up to (hi, near).
    lean(l, r, lo, far, hi, near, look) {
      const at = look.at,
        run = Math.hypot(hi - lo, far - near)
      put([[l, lo, far], [r, lo, far], [r, hi, near], [l, hi, near]], look, at ? frame(at) : [[0, 0], [r - l, 0], [r - l, run], [0, run]])
    },
    quad(corners, look) {
      put(corners, look, corners.map(([a, h]) => [a, h]))
    },
    triangle(p, q, s, look) {
      put([p, q, s], look, [p, q, s].map(([a, h, d]) => [a + d, h]))
    },
    // A box from l to r, lo to hi and near to far. sides: which of them are drawn.
    box(l, r, lo, hi, near, far, look, sides = 'flrt') {
      if (sides.includes('f')) o.face(l, r, lo, hi, far, look)
      if (sides.includes('l')) o.side(l, lo, hi, near, far, look, -1)
      if (sides.includes('r')) o.side(r, lo, hi, near, far, look, 1)
      if (sides.includes('t')) o.level(l, r, hi, near, far, look, 1)
      if (sides.includes('b')) o.level(l, r, lo, near, far, look, -1)
      if (sides.includes('k')) put([[r, lo, near], [l, lo, near], [l, hi, near], [r, hi, near]], look, [[0, lo], [r - l, lo], [r - l, hi], [0, hi]])
    },
  }
  return o
}
const frame = ([l, b, r, t]) => [[l, b], [r, b], [r, t], [l, t]]
