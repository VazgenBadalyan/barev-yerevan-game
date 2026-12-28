// Writes the bodies of the animals into files that three.js reads: public/models/animals.glb and
// animals-near.glb, and what the game needs to know about them into src/animalFacts.js.
//   node tools/animals/bake.mjs            all of them
//   node tools/animals/bake.mjs shepherd   only these, into ideas/animals/build/try.glb
import { MeshoptEncoder } from 'meshoptimizer'
export const unit = 8192 // steps in a metre

export async function pack({ rows, index }) {
  await MeshoptEncoder.ready
  const [order, unique] = MeshoptEncoder.reorderMesh(Uint32Array.from(index), true, true),
    list = Uint32Array.from(index, (i) => order[i]),
    sorted = new Array(unique)
  rows.forEach((r, i) => order[i] < unique && (sorted[order[i]] = r))
  const n = sorted.length,
    byte = (v) => Math.max(0, Math.min(255, Math.round(v * 255))),
    four = (a, fill = 0) => [0, 1, 2, 3].map((k) => a[k] ?? fill)
  const pos = new Int16Array(n * 4), nor = new Int8Array(n * 4), flow = new Int8Array(n * 4)
  const joint = new Uint8Array(n * 4), weight = new Uint8Array(n * 4), zone = new Uint8Array(n * 4), mark = new Uint8Array(n * 4)
  sorted.forEach((q, i) => {
    pos.set(q.p.map((c) => Math.round(c * unit)), i * 4)
    nor.set(q.n.map((c) => Math.round(c * 127)), i * 4)
    const l = Math.hypot(...q.flow) || 1
    flow.set(q.flow.map((c) => Math.round((c / l) * 127)), i * 4)
    joint.set(four(q.joints), i * 4)
    const w = four(q.weights).map(byte)
    w[0] += 255 - w.reduce((a, b) => a + b, 0)
    weight.set(w, i * 4)
    zone.set(q.zone.map(byte), i * 4)
    mark.set([q.stuff, byte(q.shade), byte(q.long), byte(q.along ?? 0)], i * 4)
  })
  const edge = (f) => [0, 1, 2].map((k) => sorted.reduce((a, q) => f(a, Math.round(q.p[k] * unit)), f === Math.min ? Infinity : -Infinity))
  const code = (a, stride, mode = 'ATTRIBUTES', count = n) => Buffer.from(MeshoptEncoder.encodeGltfBuffer(new Uint8Array(a.buffer, a.byteOffset, a.byteLength), count, stride, mode))
  if (n >= 65536) throw new Error('too many points: ' + n)
  return {
    n, faces: list.length, lo: edge(Math.min), hi: edge(Math.max),
    lists: { POSITION: code(pos, 8), NORMAL: code(nor, 4), _FLOW: code(flow, 4), _JOINT: code(joint, 4), _WEIGHT: code(weight, 4), _ZONE: code(zone, 4), _MARK: code(mark, 4) },
    index: code(new Uint16Array(list), 2, 'TRIANGLES', list.length),
  }
}
const kinds = { POSITION: [5122, 'VEC3', false], NORMAL: [5120, 'VEC3', true], _FLOW: [5120, 'VEC3', true], _JOINT: [5121, 'VEC4', false], _WEIGHT: [5121, 'VEC4', true], _ZONE: [5121, 'VEC4', true], _MARK: [5121, 'VEC4', true], COLOR_0: [5121, 'VEC4', true] }

export function file(meshes) {
  const need = ['EXT_meshopt_compression', 'KHR_mesh_quantization']
  const g = { asset: { version: '2.0', generator: 'tools/animals/bake.mjs' }, extensionsUsed: need, extensionsRequired: need, scene: 0, scenes: [{ nodes: [] }], nodes: [], meshes: [], accessors: [], bufferViews: [], buffers: [] }
  const chunks = []
  let size = 0, raw = 0
  const view = (bytes, count, stride, mode, target) => {
    const at = size, from = raw
    chunks.push(bytes, Buffer.alloc((4 - (bytes.length % 4)) % 4))
    size += Math.ceil(bytes.length / 4) * 4
    raw += Math.ceil((count * stride) / 4) * 4
    return g.bufferViews.push({ buffer: 1, byteOffset: from, byteLength: count * stride, ...(mode === 'ATTRIBUTES' ? { byteStride: stride } : {}), target, extensions: { EXT_meshopt_compression: { buffer: 0, byteOffset: at, byteLength: bytes.length, byteStride: stride, count, mode } } }) - 1
  }
  for (const [name, p] of Object.entries(meshes)) {
    const attributes = {}
    for (const [key, bytes] of Object.entries(p.lists)) {
      const [componentType, type, normalized] = kinds[key]
      attributes[key] = g.accessors.push({ bufferView: view(bytes, p.n, key === 'POSITION' ? 8 : 4, 'ATTRIBUTES', 34962), componentType, count: p.n, type, ...(normalized ? { normalized } : {}), ...(key === 'POSITION' ? { min: p.lo, max: p.hi } : {}) }) - 1
    }
    const indices = g.accessors.push({ bufferView: view(p.index, p.faces, 2, 'TRIANGLES', 34963), componentType: 5123, count: p.faces, type: 'SCALAR' }) - 1
    const mesh = g.meshes.push({ primitives: [{ attributes, indices, mode: 4 }] }) - 1
    g.scenes[0].nodes.push(g.nodes.push({ name, mesh }) - 1)
  }
  g.buffers.push({ byteLength: size }, { byteLength: raw, extensions: { EXT_meshopt_compression: { fallback: true } } })
  let text = Buffer.from(JSON.stringify(g))
  text = Buffer.concat([text, Buffer.alloc((4 - (text.length % 4)) % 4, 32)])
  const bin = Buffer.concat(chunks), head = Buffer.alloc(20), mid = Buffer.alloc(8)
  ;[0x46546c67, 2, 28 + text.length + bin.length, text.length, 0x4e4f534a].forEach((v, i) => head.writeUInt32LE(v, i * 4))
  mid.writeUInt32LE(bin.length, 0)
  mid.writeUInt32LE(0x004e4942, 4)
  return Buffer.concat([head, text, mid, bin])
}
