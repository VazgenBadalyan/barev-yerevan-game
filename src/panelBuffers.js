import { BufferAttribute } from 'three'
import { seal } from './panelWriter.js'
import { smallNumbers } from './smallNumbers.js'

// Only the streamed walls can be rebuilt. Their position, normal and UV
// attributes belong to the wall (and its close-up detail) until Three has
// uploaded them. A wall outside the view may have to wait for many frames.
export function panelBuffers(limit = 4 * 1024 * 1024) {
  const spare = []
  let bytes = 0, rest
  function clear() {
    clearTimeout(rest)
    spare.length = bytes = 0
  }
  function take(Type, count) {
    const size = count * Type.BYTES_PER_ELEMENT
    let best = -1
    for (let i = 0; i < spare.length; i++) {
      const n = spare[i].byteLength
      if (n < size || n > size * 1.25) continue
      if (best < 0 || n < spare[best].byteLength) best = i
    }
    if (best < 0) return new Type(count)
    const [buffer] = spare.splice(best, 1)
    bytes -= buffer.byteLength
    const list = new Type(buffer, 0, count)
    // Upright panels leave the Y and padding bytes of their normals at zero.
    if (Type === Int8Array) list.fill(0)
    return list
  }
  function reuse(attribute) {
    const drop = attribute.onUploadCallback
    attribute.onUpload(function () {
      const buffer = this.array?.buffer
      drop.call(this)
      if (!buffer || this.array?.length || buffer.byteLength < 4096 || buffer.byteLength > limit / 2) return
      while (bytes + buffer.byteLength > limit) bytes -= spare.shift().byteLength
      bytes += buffer.byteLength
      spare.push(buffer)
      // Return the scratch space too when the player stops moving.
      clearTimeout(rest)
      rest = setTimeout(clear, 4000)
      rest.unref?.()
    })
  }
  return { take, reuse, clear }
}

export function panelAttributes(geo, writer, phone, buffers) {
  const { count, pos, tex, ids, colors } = writer
  const sealed = seal(pos, count, buffers?.take)
  const uv = buffers ? buffers.take(Float32Array, 2 * count) : new Float32Array(2 * count)
  uv.set(tex.subarray(0, uv.length))
  geo.setAttribute('position', new BufferAttribute(sealed.position, 3))
  geo.setAttribute('normal', new BufferAttribute(sealed.normal, 4, true))
  geo.setAttribute('uv', new BufferAttribute(uv, 2))
  // Pack directly from the writer while it still belongs to this wall.
  // Copy only fields that must stay floats, including fractional material IDs.
  geo.setAttribute('patchID', new BufferAttribute(ids.subarray(0, count), 1))
  geo.setAttribute('color', new BufferAttribute(colors.subarray(0, count * 3), 3))
  if (phone) smallNumbers(geo)
  for (const a of [geo.attributes.color, geo.attributes.patchID]) {
    if (!a.isInterleavedBufferAttribute) a.array = a.array.slice()
  }
  return sealed
}
