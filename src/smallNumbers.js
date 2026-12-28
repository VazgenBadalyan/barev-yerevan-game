import { InterleavedBuffer, InterleavedBufferAttribute } from 'three'

// The city keeps a direction and a colour for every corner of every wall, each as
// three long numbers. A phone gets them as three bytes, plus one to keep the
// corners aligned: a third of the memory, and nobody can see the difference.
function packed(attribute, Kind, most) {
  const { count } = attribute
  const small = new Kind(count * 4)
  for (let i = 0; i < count; i++)
    for (let j = 0; j < 3; j++) {
      const value = attribute.array[i * 3 + j]
      // Brighter than white, or not a number: leave this one as it is.
      if (!(Math.abs(value) <= 1.0001)) return attribute
      small[i * 4 + j] = Math.round(Math.max(-1, Math.min(1, value)) * most)
    }
  return new InterleavedBufferAttribute(new InterleavedBuffer(small, 4), 3, 0, true)
}
// A plain loop: asking a function about each of a million numbers leaves a lot behind.
function below(list) {
  for (let i = 0; i < list.length; i++) if (list[i] < 0) return true
  return false
}
const long = (q) => q?.itemSize === 3 && q.array instanceof Float32Array && !q.isInterleavedBufferAttribute

// Which material a corner has is a whole number, and fits in the byte beside its colour.
function kindBeside(buffer, geometry) {
  const kind = geometry.attributes.patchID, list = kind?.array
  if (!(list instanceof Float32Array) || kind.itemSize !== 1) return
  for (let i = 0; i < list.length; i++) if (!(list[i] >= 0 && list[i] < 256 && list[i] % 1 === 0)) return
  for (let i = 0; i < list.length; i++) buffer.array[i * 4 + 3] = list[i]
  geometry.setAttribute('patchID', new InterleavedBufferAttribute(buffer, 1, 3, false))
}

export function smallNumbers(geometry) {
  const { normal, color } = geometry.attributes
  if (long(normal)) geometry.setAttribute('normal', packed(normal, Int8Array, 127))
  if (long(color) && !below(color.array)) {
    const small = packed(color, Uint8Array, 255)
    geometry.setAttribute('color', small)
    if (small !== color) kindBeside(small.data, geometry)
  }
  return geometry
}

// Once the graphics chip has a wall, nobody reads its numbers again. Keeping them
// would hold every wall twice. The page starts anew if the chip ever loses them,
// see lostPicture.js. "changing" are lists of the shape that still get new numbers.
function letGo() {
  this.array = new this.array.constructor(0)
}
export function handOver(geometry, ...changing) {
  // Whoever asks for these later would find nothing to measure.
  geometry.boundingBox ?? geometry.computeBoundingBox()
  geometry.boundingSphere ?? geometry.computeBoundingSphere()
  for (const q of [geometry.index, ...Object.values(geometry.attributes)]) {
    if (changing.includes(q)) continue
    const kept = q?.data ?? q
    kept?.onUpload(letGo)
  }
  return geometry
}

// The same for a picture that was made here, dot by dot.
export function sentOnce(texture) {
  texture.onUpdate = () => (texture.image.data = null)
  return texture
}
