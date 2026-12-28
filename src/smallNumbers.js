import { InterleavedBuffer, InterleavedBufferAttribute } from 'three'

// The city keeps a direction and a colour for every corner of every wall, each as
// three long numbers. A phone gets them as three bytes, plus one to keep the
// corners aligned: a third of the memory, and nobody can see the difference.
function packed(attribute, Kind, most) {
  const { count } = attribute
  const lower = Kind === Uint8Array ? 0 : -1.0001
  const small = new Kind(count * 4)
  for (let i = 0; i < count; i++)
    for (let j = 0; j < 3; j++) {
      const value = attribute.array[i * 3 + j]
      // Brighter than white, or not a number: leave this one as it is.
      if (!(value >= lower && value <= 1.0001)) return attribute
      small[i * 4 + j] = Math.round(Math.max(-1, Math.min(1, value)) * most)
    }
  return new InterleavedBufferAttribute(new InterleavedBuffer(small, 4), 3, 0, true)
}
const long = (q) => q?.itemSize === 3 && q.array instanceof Float32Array && !q.isInterleavedBufferAttribute

export function smallNumbers(geometry) {
  const { normal, color } = geometry.attributes
  if (long(normal)) geometry.setAttribute('normal', packed(normal, Int8Array, 127))
  if (long(color)) geometry.setAttribute('color', packed(color, Uint8Array, 255))
  return geometry
}

// Once the graphics chip has a wall, nobody reads its numbers again. Keeping them
// would hold every wall twice. The page starts anew if the chip ever loses them,
// see lostPicture.js.
function letGo() {
  this.array = new this.array.constructor(0)
}
export function handOver(geometry) {
  geometry.boundingSphere ?? geometry.computeBoundingSphere()
  for (const q of [geometry.index, ...Object.values(geometry.attributes)]) {
    const kept = q?.data ?? q
    kept?.onUpload(letGo)
  }
  return geometry
}
