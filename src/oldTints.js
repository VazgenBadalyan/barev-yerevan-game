import { Color } from 'three'
import { streets } from './streets.js'

// Colours of the hand made fronts. Whole streets had been given the same two or
// three browns. A street of Yerevan is made of loads of stone from different
// quarries: pink from Artik, peach, ochre from Ani, cream, grey beige, and here and
// there a dark one. The colour of the drawing stays the larger part of the answer.
const stones = [0xd49a87, 0xe5d6bc, 0xd0a874, 0xb9aa9b, 0xdca27c]
const dark = [0x6b5f59, 0x5d534e, 0x77665c]
const cell = 40
const stir = (n) => {
  n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d)
  n = Math.imul(n ^ (n >>> 12), 0x297a2d39)
  return (n ^ (n >>> 15)) >>> 0
}
const blend = (a, b, t) => {
  const part = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t) << s
  return part(16) | part(8) | part(0)
}
// The first drawings wrote pale colours and left the red of the tuff to the picture
// of the stone. No photo says otherwise of these houses, so half of it goes into the
// colour here. A house that is red already gets no more: tuff is not fresh paint.
const redder = (hex) => {
  a.set(hex)
  a.g = Math.max(a.g * 0.84, Math.min(a.g, a.r * 0.45))
  a.b = Math.max(a.b * 0.73, Math.min(a.b, a.r * 0.31))
  return a.multiplyScalar(0.95).getHex()
}
// Which quarry a house belongs to: one that none of its neighbours has, as far as
// five are enough. Decided once for the whole city, in the order of the map.
// A page of streets knows only a few of them, so tools/build-squares.mjs deals for all
// and writes the answer into the houses.
// given: the houses that have theirs already. The new districts choose after them.
let quarries = null
export function deal(given) {
  quarries = new Map(given)
  const grid = new Map(),
    { blocks } = streets
  function middle({ pts }) {
    let x = 0,
      z = 0
    for (const q of pts) {
      x += q.x
      z += q.z
    }
    return { x: x / pts.length, z: z / pts.length }
  }
  const stand = (key, q) => (grid.get(key) ?? grid.set(key, []).get(key)).push(q)
  if (given) for (const b of blocks) {
    if (!b.pts?.length || !given.has(b.id)) continue
    const { x, z } = middle(b)
    stand(Math.floor(x / cell) * 8192 + Math.floor(z / cell), { x, z, n: given.get(b.id) })
  }
  for (const b of blocks) {
    if (!b.pts?.length || given?.has(b.id)) continue
    const { x, z } = middle(b)
    const X = Math.floor(x / cell),
      Z = Math.floor(z / cell),
      far = [0, 0, 0, 0, 0]
    for (let i = -1; i < 2; i++)
      for (let j = -1; j < 2; j++)
        for (const o of grid.get((X + i) * 8192 + Z + j) ?? []) far[o.n] += 1 / (9 + (o.x - x) ** 2 + (o.z - z) ** 2)
    let n = stir(b.id | 0) % 5
    for (let i = 0; i < 5; i++) if (far[i] < far[n]) n = i
    stand(X * 8192 + Z, { x, z, n })
    quarries.set(b.id, n)
  }
}
const walls = new Map()
// The colour of a house, for the wall close by and for the far city.
export function streetTint(b, style, tint) {
  const { id, profile: p, fact } = b
  if (tint == null || style.historic || style.court || style.util) return tint
  // The wings of one house on the map are one house.
  const wing = (b.quarry !== undefined || quarries?.has(id)) && walls.get(id)
  if (wing) return wing
  let c = tint
  if (fact?.wall == null && p.wallColor == null && !p.material) {
    const n = stir(id | 0)
    if (b.quarry === undefined && !quarries && streets.blocks?.length) deal()
    const bright = ((tint >> 16) & 255) + ((tint >> 8) & 255)
    // Black tuff: one house in twenty, never a tower, and those that are dark already.
    if (style.floors < 7 && n % 20 === 0) c = dark[(n >>> 6) % 3]
    else if (bright > 230) {
      c = redder(blend(tint, stones[b.quarry ?? quarries?.get(id) ?? n % 5], 0.24 + ((n >>> 9) % 22) / 100))
    }
  }
  walls.set(id, c)
  return c
}
export const tintOf = (id) => walls.get(id)
export const quarryOf = (id) => (walls.has(id) ? quarries?.get(id) : undefined)

const a = new Color(),
  b = new Color()
// What turns the colours of a drawing into those of the house: every stone that is
// a shade of the old wall becomes the same shade of the new one. Null if there is
// nothing to do.
export function repaint(from, hex) {
  if (hex == null) return null
  a.copy(from)
  b.set(hex)
  if (Math.abs(a.r - b.r) + Math.abs(a.g - b.g) + Math.abs(a.b - b.b) < 0.012) return null
  const fr = a.r || 0.001,
    fg = a.g || 0.001,
    fb = a.b || 0.001,
    { r, g, b: bl } = b
  return (c) => {
    const x = c.r / fr,
      y = c.g / fg,
      z = c.b / fb,
      k = (x + y + z) / 3
    if (k < 0.4 || k > 1.45 || Math.max(Math.abs(x - k), Math.abs(y - k), Math.abs(z - k)) > 0.17 * k) return false
    c.r = Math.min(1, r * k)
    c.g = Math.min(1, g * k)
    c.b = Math.min(1, bl * k)
    return true
  }
}
