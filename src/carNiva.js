// The Niva of niva.js as a car of the fleet: the same panels, lamps and wheels, but
// drawn together with all the other cars of the street, see carFleet.js. The glass of
// the fleet shows seats and a driver by itself, so the real ones inside stay away. Only
// the Niva you drive has them, see nivaCabin.js.
import * as T from 'three'
import { nivaAxles, nivaShape } from './niva.js'
import { kinds } from './carShapes.js'
import { niva } from './serviceFleet.js'

// Is a point between the seats and the roof?
export const inside = (x, y, z) =>
  Math.abs(x) < 0.67 && y > 0.49 && y < 1.6 && z < 0.47 - Math.max(0, y - 1.1) * 0.8 && z > -1.42 + Math.max(0, y - 1.2) * 0.35
const kindOf = {
  paint: (metal, rough, lacquer) => (lacquer > 0.5 ? kinds.paint : kinds.plain),
  fittings: (metal, rough, lacquer, r, g, b) =>
    lacquer > 0.5 ? kinds.paint : r > 0.6 && g < 0.35 && b < 0.1 ? kinds.blink : metal > 0.3 && r > 0.15 ? kinds.metal : rough < 0.2 && r > 0.6 ? kinds.reverse : kinds.plain,
  glass: () => kinds.glass,
  head: () => kinds.lamp,
  brake: () => kinds.tail,
  wheel: (metal, rough, lacquer, r) => (metal > 0.3 && r > 0.15 ? kinds.metal : kinds.plain),
}

export function nivaCar(level) {
  const shape = nivaShape(level ? 'far' : 'near')
  const position = [],
    normal = [],
    tint = [],
    part = [],
    index = []
  const add = (g, name, wheel = 0, at = [0, 0, 0]) => {
    const { position: p, normal: n, color, finish } = g.attributes,
      kind = kindOf[name],
      place = new Map(),
      from = g.index.array
    const point = (i) => {
      if (place.has(i)) return place.get(i)
      const id = position.length / 3
      place.set(i, id)
      position.push(p.getX(i) + at[0], p.getY(i) + at[1], p.getZ(i) + at[2])
      for (const v of [n.getX(i), n.getY(i), n.getZ(i)]) normal.push(Math.round(v * 127))
      normal.push(0)
      const own = kind(finish?.getX(i) ?? 0, finish?.getY(i) ?? 0.1, finish?.getZ(i) ?? 0, color.getX(i), color.getY(i), color.getZ(i))
      // The shader reads the numbers with the plain power of 2.2.
      if (own === kinds.glass) tint.push(27, 32, 38)
      else for (const v of [color.getX(i), color.getY(i), color.getZ(i)]) tint.push(Math.round(255 * Math.min(1, v) ** (1 / 2.2)))
      tint.push(own)
      part.push(0, 0, wheel, 0)
      return id
    }
    for (let i = 0; i < from.length; i += 3) {
      const three = [from[i], from[i + 1], from[i + 2]]
      if (name === 'fittings' && three.every((k) => inside(p.getX(k), p.getY(k), p.getZ(k)))) continue
      for (const k of three) index.push(point(k))
    }
  }
  // One glass is enough: the lens over a lamp would hide what lies in it.
  for (const name of ['paint', 'fittings', 'head', 'brake']) add(shape[name], name)
  const { position: p } = shape.glass.attributes,
    panes = shape.glass.clone(),
    kept = []
  for (let i = 0; i < panes.index.count; i += 3) {
    const three = [0, 1, 2].map((k) => panes.index.getX(i + k))
    if (three.every((k) => p.getY(k) > 0.95)) kept.push(...three)
  }
  panes.setIndex(kept)
  add(panes, 'glass')
  for (const [k, a] of nivaAxles().entries()) add(shape.wheels[a.x > 0 ? 1 : 0], 'wheel', 1 + (k >> 1) * 2 + (a.x > 0 ? 0 : 1), [a.x, a.rest, a.z])
  // The number plates: where they sit behind and in front, and how high.
  const [behind, high, ahead, low] = niva.plate
  for (const [z, y, s] of [[ahead + 0.004, low, 1], [-behind - 0.004, high, -1]]) {
    const first = position.length / 3
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
      position.push(s * (u - 0.5) * 0.52, y + (v - 0.5) * 0.112, z)
      normal.push(0, 0, s * 127, 0)
      tint.push(255, 255, 255, kinds.plate)
      part.push(u * 255, v * 255, 0, 0)
    }
    index.push(first, first + 1, first + 2, first, first + 2, first + 3)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(position), 3))
  g.setAttribute('normal', new T.BufferAttribute(new Int8Array(normal), 4, true))
  g.setAttribute('tint', new T.BufferAttribute(new Uint8Array(tint), 4, true))
  g.setAttribute('part', new T.BufferAttribute(new Uint8Array(part), 4, true))
  g.setIndex(new T.BufferAttribute(position.length < 65536 * 3 ? new Uint16Array(index) : new Uint32Array(index), 1))
  g.computeBoundingBox()
  g.computeBoundingSphere()
  return g
}
