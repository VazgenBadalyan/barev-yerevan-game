// Bakes the cars drawn in tools/fleet/models into the files the game loads:
//   public/models/fleet.glb       the middle and the far shapes of all cars
//   public/models/fleet-near.glb  the careful shapes, fetched once the city stands
//   src/carFacts.js               measures of the bodies, lamps and axles
// Of each car only the left half is kept, the parts that exist once, and one wheel.
//   node tools/fleet/bake.mjs [names]   (a few names: only measured, nothing written)
import { writeFileSync } from 'node:fs'
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'
import { availableParallelism } from 'node:os'
import { MeshoptEncoder } from 'meshoptimizer'
import { load, pieces } from './car.mjs'

export const names = ['camry', 'elantra', 'forte', 'k5', 'fusion', 'malibu', 'song', 'qin', 'id4', 'model3', 'modely', 'zeekr', 'l9', 'hongqi', 'rav4', 'rx', 'cx5', 'gclass', 'astra', 'zafira', 'w211', 'w203', 'tiida', 'lada07', 'priora', 'octavia', 'transit', 'gazelle', 'bus12', 'bus8', 'cyber']
const unit = 4096 // steps in a metre
const round = (v, k = 1000) => Math.round(v * k) / k

// One mesh as compressed lists.
function pack({ rows, index }) {
  const [order, unique] = MeshoptEncoder.reorderMesh(Uint32Array.from(index), true, true), list = Uint32Array.from(index, (i) => order[i])
  const sorted = new Array(unique)
  rows.forEach((r, i) => order[i] < unique && (sorted[order[i]] = r))
  const n = sorted.length, pos = new Int16Array(n * 4), nor = new Int8Array(n * 4), tint = new Uint8Array(n * 4), part = new Uint8Array(n * 4)
  sorted.forEach((q, i) => {
    pos.set(q.p.map((c) => Math.round(c * unit)), i * 4)
    nor.set(q.n.map((c) => Math.round(c * 127)), i * 4)
    tint.set([(q.rgb >> 16) & 255, (q.rgb >> 8) & 255, q.rgb & 255, q.kind], i * 4)
    part.set([Math.round(q.u * 255), Math.round(q.v * 255), 0, q.panel ?? 0], i * 4)
  })
  const at = (f) => [0, 1, 2].map((k) => sorted.reduce((a, q) => f(a, Math.round(q.p[k] * unit)), f === Math.min ? Infinity : -Infinity))
  const code = (a, stride, mode = 'ATTRIBUTES', count = n) => Buffer.from(MeshoptEncoder.encodeGltfBuffer(new Uint8Array(a.buffer, a.byteOffset, a.byteLength), count, stride, mode))
  return { n, faces: list.length, lo: at(Math.min), hi: at(Math.max), pos: code(pos, 8), nor: code(nor, 4), tint: code(tint, 4), part: code(part, 4), index: code(n < 65536 ? new Uint16Array(list) : list, n < 65536 ? 2 : 4, 'TRIANGLES', list.length) }
}
// Where the lamps are, for the light of the street and the glow in the dark.
function lampsOf(rows, front, zn) {
  const list = rows.filter((q) => (front ? [K.head, K.drl].includes(q.kind) && q.p[2] > 0 : q.kind === K.tail && q.p[2] < 0))
  if (!list.length) return front ? [0.7, 0.68, zn - 0.1] : [0.7, 0.85, -zn + 0.05]
  const mean = (k) => (Math.min(...list.map((q) => q.p[k])) + Math.max(...list.map((q) => q.p[k]))) / 2
  return [mean(0), mean(1), front ? Math.max(...list.map((q) => q.p[2])) - 0.03 : Math.min(...list.map((q) => q.p[2])) + 0.03].map((v) => round(v))
}
const K = { head: 4, tail: 5, drl: 16 }

async function make(name) {
  await MeshoptEncoder.ready
  const model = await load(name), out = {}
  let facts, note = name.padEnd(9)
  for (const level of [0, 1, 2]) {
    const { m, half, one, wheel } = await pieces(model, level)
    if (!level) {
      const zn = m.long / 2, top = Math.max(...half.rows.map((q) => q.p[1]))
      facts = { long: m.long, wide: m.wide, high: round(m.high), top: round(top), wheel: m.wheel, axles: m.axles, inset: m.wheelIn ?? 0.03, rim: round((m.rim.wide ?? 0.33) * m.wheel), lamps: [...lampsOf(half.rows, true, zn), ...lampsOf(half.rows, false, zn)].map((v) => round(v)) }
    }
    out[`${name}-${level}`] = pack(half)
    if (one.index.length) out[`${name}-one-${level}`] = pack(one)
    out[`${name}-wheel-${level}`] = pack(wheel)
    const count = (r) => r.index.length / 3, corners = half.rows.length * 2 + one.rows.length + wheel.rows.length * 4
    note += ` | ${String(count(half) * 2 + count(one) + count(wheel) * 4).padStart(6)} faces ${String(corners).padStart(6)} corners`
    if (corners > 65535) throw new Error(`${name}: ${corners} corners are too many for one car`)
  }
  return { name, facts, out, note }
}

function file(parts) {
  const g = { asset: { version: '2.0', generator: 'tools/fleet/bake.mjs' }, extensionsUsed: ['EXT_meshopt_compression', 'KHR_mesh_quantization'], extensionsRequired: ['EXT_meshopt_compression', 'KHR_mesh_quantization'], scene: 0, scenes: [{ nodes: [] }], nodes: [], meshes: [], accessors: [], bufferViews: [], buffers: [] }
  const chunks = []
  let size = 0, raw = 0
  const view = (bytes, count, stride, mode, target) => {
    const packed = Buffer.from(bytes), at = size, from = raw
    chunks.push(packed, Buffer.alloc((4 - (packed.length % 4)) % 4))
    size += Math.ceil(packed.length / 4) * 4
    raw += Math.ceil((count * stride) / 4) * 4
    return g.bufferViews.push({ buffer: 1, byteOffset: from, byteLength: count * stride, ...(mode === 'ATTRIBUTES' ? { byteStride: stride } : {}), target, extensions: { EXT_meshopt_compression: { buffer: 0, byteOffset: at, byteLength: packed.length, byteStride: stride, count, mode } } }) - 1
  }
  const accessor = (a) => g.accessors.push(a) - 1
  for (const [name, p] of parts) {
    const list = (bytes, stride) => view(bytes, p.n, stride, 'ATTRIBUTES', 34962), wide = p.n >= 65536
    const attributes = {
      POSITION: accessor({ bufferView: list(p.pos, 8), componentType: 5122, count: p.n, type: 'VEC3', min: p.lo, max: p.hi }),
      NORMAL: accessor({ bufferView: list(p.nor, 4), componentType: 5120, normalized: true, count: p.n, type: 'VEC3' }),
      _TINT: accessor({ bufferView: list(p.tint, 4), componentType: 5121, normalized: true, count: p.n, type: 'VEC4' }),
      _PART: accessor({ bufferView: list(p.part, 4), componentType: 5121, normalized: true, count: p.n, type: 'VEC4' }),
    }
    const indices = accessor({ bufferView: view(p.index, p.faces, wide ? 4 : 2, 'TRIANGLES', 34963), componentType: wide ? 5125 : 5123, count: p.faces, type: 'SCALAR' })
    const mesh = g.meshes.push({ primitives: [{ attributes, indices, mode: 4 }] }) - 1
    g.scenes[0].nodes.push(g.nodes.push({ name, mesh }) - 1)
  }
  g.buffers.push({ byteLength: size }, { byteLength: raw, extensions: { EXT_meshopt_compression: { fallback: true } } })
  let text = Buffer.from(JSON.stringify(g))
  text = Buffer.concat([text, Buffer.alloc((4 - (text.length % 4)) % 4, 32)])
  const bin = Buffer.concat(chunks), head = Buffer.alloc(20), mid = Buffer.alloc(8)
  head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(28 + text.length + bin.length, 8); head.writeUInt32LE(text.length, 12); head.writeUInt32LE(0x4e4f534a, 16)
  mid.writeUInt32LE(bin.length, 0); mid.writeUInt32LE(0x004e4942, 4)
  return Buffer.concat([head, text, mid, bin])
}

if (!isMainThread) {
  parentPort.on('message', async (name) => parentPort.postMessage(name ? await make(name) : null))
} else {
  const some = process.argv.slice(2), list = some.length ? some : names, done = new Map(), left = [...list]
  await Promise.all(Array.from({ length: Math.min(4, availableParallelism() - 2, list.length) }, () => new Promise((good, bad) => {
    const w = new Worker(new URL(import.meta.url)), next = () => { const name = left.shift(); name ? w.postMessage(name) : (w.terminate(), good()) }
    w.on('message', (r) => { console.log(r.note); done.set(r.name, r); next() })
    w.on('error', bad)
    next()
  })))
  if (!some.length) {
    const all = names.flatMap((name) => Object.entries(done.get(name).out)), out = (name, test) => { const b = file(all.filter(([key]) => test(+key.at(-1)))); writeFileSync(new URL(`../../public/models/${name}.glb`, import.meta.url), b); console.log(name, Math.round(b.length / 1024), 'KB') }
    out('fleet', (level) => level > 0)
    out('fleet-near', (level) => level === 0)
    writeFileSync(new URL('../../src/carFacts.js', import.meta.url), `// Made by tools/fleet/bake.mjs from tools/fleet/models. Metres; lamps: left head lamp\n// and left tail lamp as x, y, z; rim: half the width of a tyre.\nexport const facts = {\n${names.map((name) => `  ${name}: ${JSON.stringify(done.get(name).facts).replace(/"(\w+)":/g, '$1: ').replace(/,/g, ', ')},`).join('\n')}\n}\n`)
  }
}
void workerData
