// Smaller copies of the models for the released site. The shapes stay exactly
// as they are; only pictures and the way numbers are stored change.
import sharp from 'sharp'
import { MeshoptEncoder } from 'meshoptimizer'
import { read, write } from 'three/addons/libs/ktx-parse.module.js'

const JSON_CHUNK = 0x4e4f534a,
  BIN_CHUNK = 0x004e4942
const pad = (bytes, filler) =>
  bytes.length % 4 ? Buffer.concat([bytes, Buffer.alloc(4 - (bytes.length % 4), filler)]) : bytes

function open(file) {
  let gltf,
    bin = Buffer.alloc(0)
  for (let at = 12; at < file.length; ) {
    const size = file.readUInt32LE(at),
      chunk = file.subarray(at + 8, at + 8 + size)
    if (file.readUInt32LE(at + 4) === JSON_CHUNK) gltf = JSON.parse(chunk)
    else bin = chunk
    at += 8 + size
  }
  return { gltf, bin }
}
function chunk(type, bytes) {
  const head = Buffer.alloc(8)
  head.writeUInt32LE(bytes.length, 0)
  head.writeUInt32LE(type, 4)
  return Buffer.concat([head, bytes])
}

// Reuse the mip levels the artist supplied. These maps already contain
// independently compressed lower resolutions, so no recompression is needed.
function phoneMip(bytes, name) {
  const texture = read(bytes)
  if (texture.supercompressionScheme !== 2) return bytes // only independent Zstd levels
  const limit = /normal|bark/.test(name) ? 256 : 512
  if (Math.min(texture.pixelWidth, texture.pixelHeight) <= limit) return bytes
  while (texture.levels.length > 1 && Math.min(texture.pixelWidth, texture.pixelHeight) > limit) {
    texture.levels.shift()
    texture.pixelWidth >>= 1
    texture.pixelHeight >>= 1
  }
  texture.levelCount = texture.levels.length
  return Buffer.from(write(texture))
}

// The character rigs depend on the original vertex order and coordinates.
// Use the same decoder already needed for the cars. INDICES preserves the
// exact corner order too. Only the lighting normals use reduced precision.
async function packCharacter(gltf, views) {
  await MeshoptEncoder.ready
  const ext = 'EXT_meshopt_compression'
  const normal = gltf.meshes[0].primitives[0].attributes.NORMAL
  const fallback = { byteLength: 0, extensions: { [ext]: { fallback: true } } }
  const buffer = gltf.buffers.push(fallback) - 1
  for (const [i, a] of gltf.accessors.entries()) {
    const view = gltf.bufferViews[a.bufferView]
    const bytes = views[a.bufferView]
    const stride = bytes.length / a.count
    const mode = view.target === 34963 ? 'INDICES' : 'ATTRIBUTES'
    if (a.byteOffset || view.extensions || view.byteStride || !Number.isInteger(stride))
      throw Error('Expected one tightly packed view per character attribute')
    let source = bytes
    if (i === normal) {
      const floats = new Float32Array(bytes.buffer, bytes.byteOffset, bytes.length / 4)
      source = MeshoptEncoder.encodeFilterExp(floats, a.count, stride, 14, 'SharedComponent')
    }
    views[a.bufferView] = MeshoptEncoder.encodeGltfBuffer(source, a.count, stride, mode)
    view.extensions = {
      [ext]: { buffer: 0, count: a.count, byteStride: stride, mode, filter: i === normal ? 'EXPONENTIAL' : 'NONE' },
    }
    view.buffer = buffer
    view.byteOffset = fallback.byteLength
    view.byteLength = bytes.length
    fallback.byteLength += Math.ceil(bytes.length / 4) * 4
  }
  gltf.extensionsUsed = [...(gltf.extensionsUsed ?? []), ext]
  gltf.extensionsRequired = [...(gltf.extensionsRequired ?? []), ext]
}

// The pictures of a model on their own, for a computer that opened with the
// small ones and already has the shape.
export function modelPictures(file) {
  const { gltf, bin } = open(file)
  return (gltf.images ?? []).map(({ bufferView, mimeType }) => {
    const { byteOffset = 0, byteLength } = gltf.bufferViews[bufferView]
    return { mimeType, bytes: bin.subarray(byteOffset, byteOffset + byteLength) }
  })
}

// plain: the game paints this model itself, so its pictures are never seen.
// side: the longest side of a picture, for phones.
export async function lighterModel(file, { plain = false, side, phoneMips = false } = {}) {
  const { gltf, bin } = open(file)
  const views = gltf.bufferViews.map((view) => {
    const place = view.extensions?.EXT_meshopt_compression ?? view
    return bin.subarray(place.byteOffset ?? 0, (place.byteOffset ?? 0) + place.byteLength)
  })
  const unused = new Set()
  if (plain) {
    for (const image of gltf.images ?? []) unused.add(image.bufferView)
    delete gltf.images
    delete gltf.textures
    delete gltf.samplers
    gltf.materials = gltf.materials?.map(({ name }) => ({ name }))
    const extras = /^KHR_(texture_basisu|materials_)/
    for (const key of ['extensionsUsed', 'extensionsRequired'])
      if (gltf[key]) gltf[key] = gltf[key].filter((q) => !extras.test(q))
  }
  let webp = false
  for (const [n, image] of (gltf.images ?? []).entries()) {
    if (phoneMips && image.mimeType === 'image/ktx2')
      views[image.bufferView] = phoneMip(views[image.bufferView], image.name)
    if (image.mimeType !== 'image/jpeg') continue
    let picture = sharp(views[image.bufferView])
    // How shiny cloth is changes slowly across it: half the size looks the same.
    const most = side
      ? Math.min(side, image.name === 'orm' ? 256 : image.name === 'normal' ? 512 : side)
      : image.name === 'orm' ? 1024 : undefined
    if (most) picture = picture.resize(most, most, { fit: 'inside', withoutEnlargement: true })
    const small = await picture.webp({ quality: 92, effort: 5, smartSubsample: true }).toBuffer()
    if (small.length >= views[image.bufferView].length) continue
    views[image.bufferView] = small
    image.mimeType = 'image/webp'
    webp = true
    for (const texture of gltf.textures)
      if (texture.source === n) {
        delete texture.source
        texture.extensions = { ...texture.extensions, EXT_texture_webp: { source: n } }
      }
  }
  if (webp)
    for (const key of ['extensionsUsed', 'extensionsRequired'])
      gltf[key] = [...new Set([...(gltf[key] ?? []), 'EXT_texture_webp'])]
  // Point lists shorter than 65,536 need two bytes per corner instead of four.
  const corners = new Set(gltf.meshes.flatMap((m) => m.primitives.map((p) => p.indices)))
  for (const n of corners) {
    const list = gltf.accessors[n]
    if (list?.componentType !== 5125 || list.byteOffset || list.sparse) continue
    const view = gltf.bufferViews[list.bufferView]
    if (view.extensions || gltf.accessors.filter((q) => q.bufferView === list.bufferView).length > 1) continue
    const bytes = views[list.bufferView],
      short = new Uint16Array(list.count)
    let largest = 0
    for (let i = 0; i < list.count; i++) largest = Math.max(largest, (short[i] = bytes.readUInt32LE(i * 4)), bytes.readUInt32LE(i * 4))
    if (largest > 65534) continue
    list.componentType = 5123
    views[list.bufferView] = Buffer.from(short.buffer)
  }
  if (side) await packCharacter(gltf, views)
  // Pack what is left, and renumber.
  const kept = gltf.bufferViews.map((_, i) => i).filter((i) => !unused.has(i)),
    number = new Map(kept.map((i, k) => [i, k])),
    packed = []
  let end = 0
  gltf.bufferViews = kept.map((i) => {
    const view = gltf.bufferViews[i],
      place = view.extensions?.EXT_meshopt_compression ?? view
    place.byteOffset = end
    place.byteLength = views[i].length
    const bytes = pad(views[i], 0)
    packed.push(bytes)
    end += bytes.length
    return view
  })
  for (const q of gltf.accessors) if (q.bufferView !== undefined) q.bufferView = number.get(q.bufferView)
  for (const q of gltf.images ?? []) q.bufferView = number.get(q.bufferView)
  gltf.buffers[0].byteLength = end
  const body = [chunk(JSON_CHUNK, pad(Buffer.from(JSON.stringify(gltf)), 0x20)), chunk(BIN_CHUNK, Buffer.concat(packed))]
  const head = Buffer.alloc(12)
  head.write('glTF', 0)
  head.writeUInt32LE(2, 4)
  head.writeUInt32LE(12 + body[0].length + body[1].length, 8)
  return Buffer.concat([head, ...body])
}
