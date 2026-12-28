// The bodies of the animals, made by tools/animals: three shapes of each. The middle and the
// far one are in public/models/animals.glb, the careful one is in animals-near.glb.
import * as T from 'three'

const lists = { normal: 3, _flow: 3, _joint: 4, _weight: 4, _zone: 4, _mark: 4 }
// One shape as the shader wants it, with places in metres.
export function beastGeometry(model, name, level) {
  const from = model.scene.getObjectByName(`${name}-${level}`)?.geometry
  if (!from) return null
  const g = new T.BufferGeometry(),
    n = from.attributes.position.count
  const read = (a, size, make, scale) => {
    const inside = a.isInterleavedBufferAttribute,
      data = inside ? a.data.array : a.array,
      step = inside ? a.data.stride : a.itemSize,
      start = inside ? a.offset : 0,
      out = new make(n * size)
    for (let i = 0; i < n; i++) for (let k = 0; k < Math.min(size, a.itemSize); k++) out[i * size + k] = data[start + i * step + k] * scale
    return out
  }
  g.setAttribute('position', new T.BufferAttribute(read(from.attributes.position, 3, Float32Array, 1 / 8192), 3))
  for (const key of Object.keys(lists)) {
    const a = from.attributes[key],
      signed = key === 'normal' || key === '_flow'
    g.setAttribute(key.replace('_', ''), new T.BufferAttribute(read(a, 4, signed ? Int8Array : Uint8Array, 1), 4, key !== '_joint'))
  }
  g.setIndex(new T.BufferAttribute(Uint16Array.from(from.index.array), 1))
  g.computeBoundingBox()
  g.computeBoundingSphere()
  return g
}
