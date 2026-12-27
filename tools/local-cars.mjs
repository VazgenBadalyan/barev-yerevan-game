// Turns downloaded cars into the ones the game parks and drives.
//   node tools/local-cars.mjs <folder with the downloads> [car ...]
// Each car is set to its real length, its wheels become parts of their own, and
// everything the street cannot see is left out, and so are makers' badges,
// lettering and whatever its pictures hold that the car does not show. Two files come out for each: a
// careful one for beside you and a light one for traffic, plus src/localCars.json
// with where its wheels, plates and lamps are.
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'

const drop = null
// ring: a tyre wall with raised lettering, as [picture, x, y, inner, outer radius].
// cap: plain discs where a badge left a gap, as [height, depth, radius].
// badge: loose pieces that carry a maker's emblem or name; they are dropped. blot: the
// same for printed ones, as [picture, x, y, width, height] in parts of the picture.
// what: the first pattern that fits "node material" decides. A function gets the
// middle and size of a loose piece in metres, with the nose at +z.
const lampEnds = ({ z }) => (z > 0 ? 'light_front' : 'lamp_red')
const cabin = ({ y, z }, h) => (y > h * 0.6 && Math.abs(z) < 2 ? 'glass' : drop)
export const recipes = {
  'green-bus': {
    file: /man_lions/, title: 'Green city bus',
    badge: ({ label }, w) => /Badge_Color/.test(label) && w < 0.25,
    bus: true, accentAbove: 2.42, size: 14, tyre: 1.15, near: 32000, far: 6500, length: 12.45, mass: 12500, plates: [0.62, 0.48], wheelFrom: 'FL',
    what: [[/^Headlight Covers|^Layer_001\.008|^Plane\.06[15]_|^Cube\.0(0[34678]|1|2[0-26]|[34][0-3])|^Circle\.01|^Drivers|Material\.0(66|70|71|74|65)$/, drop], [/Base_Color$|Material\.013/, 'paint'], [/ Material$/, 'glass'], [/Material\.001$|Material\.031|Material\.081/, 'lamp_red'], [/Material\.005|Material\.020/, ({ z }) => (z > 3 ? 'light_front' : drop)], [/Badge_Color|Material\.004/, 'chrome'], [/Material\.033|Material\.057/, 'rim_machined'], [/Material\.03[467]$/, 'tire'], [/Black_Paint|Door_Border/, 'trim_gloss'], [/./, 'trim_matte']],
  },
}
export const looks = {
  // The mint green of Yerevan's new buses, along the roof.
  accent: [0x3dbd9f, 0.1, 0.34],
  paint: [0xb8babb, 0.28, 0.3], glass: [0x3a4148, 0.2, 0.15], trim_matte: [0x1a1b1d, 0, 0.72], trim_gloss: [0x111214, 0.1, 0.35],
  chrome: [0xd4d8da, 0.85, 0.22], light_front: [0xdfe4e6, 0.2, 0.22], lamp_red: [0x86101a, 0.1, 0.28], amber: [0xd07010, 0, 0.35],
  tire: [0x1b1b1c, 0, 0.88], rim_machined: [0xaeb3b6, 0.6, 0.36], brake_disc: [0x6d7073, 0.5, 0.5], mirror_glass: [0x9aa5ad, 0.6, 0.12],
}
const keepsPicture = /^(light_front|lamp_red|trim_|tire|rim_|chrome)/

// ---------------------------------------------------------------- reading
const kinds = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }
const width = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }
function open(file) {
  const b = fs.readFileSync(file),
    size = b.readUInt32LE(12)
  return { gltf: JSON.parse(b.subarray(20, 20 + size)), bin: b.subarray(28 + size) }
}
function numbers({ gltf, bin }, i) {
  const a = gltf.accessors[i],
    v = gltf.bufferViews[a.bufferView],
    K = kinds[a.componentType],
    n = width[a.type],
    step = v.byteStride || n * K.BYTES_PER_ELEMENT,
    out = new (K === Float32Array ? Float32Array : Uint32Array)(a.count * n),
    at = (v.byteOffset || 0) + (a.byteOffset || 0),
    view = new DataView(bin.buffer, bin.byteOffset)
  const get = { 5121: 'getUint8', 5123: 'getUint16', 5125: 'getUint32', 5126: 'getFloat32' }[a.componentType]
  for (let j = 0; j < a.count; j++) for (let k = 0; k < n; k++) out[j * n + k] = view[get](at + j * step + k * K.BYTES_PER_ELEMENT, true)
  return out
}
const times = (a, b) => Array.from({ length: 16 }, (_, i) => [0, 1, 2, 3].reduce((s, k) => s + a[k * 4 + (i % 4)] * b[(i >> 2) * 4 + k], 0))
function placed(n) {
  if (n.matrix) return n.matrix
  const [x, y, z, w] = n.rotation || [0, 0, 0, 1],
    [a, b, c] = n.scale || [1, 1, 1],
    [p, q, r] = n.translation || [0, 0, 0]
  return [(1 - 2 * (y * y + z * z)) * a, 2 * (x * y + z * w) * a, 2 * (x * z - y * w) * a, 0, 2 * (x * y - z * w) * b, (1 - 2 * (x * x + z * z)) * b, 2 * (y * z + x * w) * b, 0, 2 * (x * z + y * w) * c, 2 * (y * z - x * w) * c, (1 - 2 * (x * x + y * y)) * c, 0, p, q, r, 1]
}
function pieces(doc) {
  const { gltf } = doc,
    out = []
  const visit = (i, above) => {
    const node = gltf.nodes[i],
      m = times(above, placed(node))
    if (node.mesh !== undefined)
      for (const p of gltf.meshes[node.mesh].primitives) {
        const pos = numbers(doc, p.attributes.POSITION),
          nor = p.attributes.NORMAL !== undefined ? numbers(doc, p.attributes.NORMAL) : null,
          mat = gltf.materials[p.material],
          pic = mat.pbrMetallicRoughness?.baseColorTexture,
          uv = pic && p.attributes['TEXCOORD_' + (pic.texCoord || 0)] !== undefined ? numbers(doc, p.attributes['TEXCOORD_' + (pic.texCoord || 0)]) : null
        const n = pos.length / 3,
          idx = p.indices !== undefined ? numbers(doc, p.indices) : Uint32Array.from({ length: n }, (_, j) => j)
        const det = m[0] * (m[5] * m[10] - m[6] * m[9]) - m[4] * (m[1] * m[10] - m[2] * m[9]) + m[8] * (m[1] * m[6] - m[2] * m[5])
        const P = new Float64Array(n * 3),
          N = new Float32Array(n * 3)
        for (let j = 0; j < n; j++) {
          const [x, y, z] = pos.subarray(j * 3, j * 3 + 3)
          for (let k = 0; k < 3; k++) P[j * 3 + k] = m[k] * x + m[4 + k] * y + m[8 + k] * z + m[12 + k]
          if (nor) {
            const [a, b, c] = nor.subarray(j * 3, j * 3 + 3),
              q = [0, 1, 2].map((k) => m[k] * a + m[4 + k] * b + m[8 + k] * c),
              l = Math.hypot(...q) || 1
            for (let k = 0; k < 3; k++) N[j * 3 + k] = q[k] / l
          }
        }
        if (det < 0) for (let j = 0; j < idx.length; j += 3) [idx[j + 1], idx[j + 2]] = [idx[j + 2], idx[j + 1]]
        const move = pic?.extensions?.KHR_texture_transform
        if (uv && move) {
          const [sx, sy] = move.scale || [1, 1],
            [ox, oy] = move.offset || [0, 0]
          for (let j = 0; j < n; j++) (uv[j * 2] = uv[j * 2] * sx + ox), (uv[j * 2 + 1] = uv[j * 2 + 1] * sy + oy)
        }
        out.push({ label: (node.name || '') + ' ' + mat.name, mat, P, N, uv, idx, image: uv ? gltf.textures[pic.index].source : undefined })
      }
    for (const c of node.children || []) visit(c, m)
  }
  for (const r of gltf.scenes[gltf.scene || 0].nodes) visit(r, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1])
  return out
}
// Loose parts: triangles that share a corner position belong together.
function loose(p) {
  const n = p.P.length / 3,
    root = Int32Array.from({ length: n }, (_, i) => i),
    find = (i) => {
      while (root[i] !== i) i = root[i] = root[root[i]]
      return i
    },
    seen = new Map()
  for (let i = 0; i < n; i++) {
    const key = p.P[i * 3].toFixed(4) + p.P[i * 3 + 1].toFixed(4) + p.P[i * 3 + 2].toFixed(4)
    if (seen.has(key)) root[find(i)] = find(seen.get(key))
    else seen.set(key, i)
  }
  for (let j = 0; j < p.idx.length; j += 3) (root[find(p.idx[j])] = find(p.idx[j + 1])), (root[find(p.idx[j + 1])] = find(p.idx[j + 2]))
  const parts = new Map()
  for (let j = 0; j < p.idx.length; j += 3) {
    const r = find(p.idx[j])
    if (!parts.has(r)) parts.set(r, [])
    parts.get(r).push(p.idx[j], p.idx[j + 1], p.idx[j + 2])
  }
  return [...parts.values()].map((idx) => {
    const lo = [1e9, 1e9, 1e9],
      hi = [-1e9, -1e9, -1e9]
    for (const i of idx) for (let k = 0; k < 3; k++) (lo[k] = Math.min(lo[k], p.P[i * 3 + k])), (hi[k] = Math.max(hi[k], p.P[i * 3 + k]))
    return { from: p, idx, lo, hi, mid: { x: (lo[0] + hi[0]) / 2, y: (lo[1] + hi[1]) / 2, z: (lo[2] + hi[2]) / 2 } }
  })
}
// ---------------------------------------------------------------- what the street sees
// Draws every triangle by number from all around and keeps those that turn up.
function seen(parts, turn = false, across = 5.4, size = 1100) {
  const tris = []
  for (const q of parts) for (let j = 0; j < q.idx.length; j += 3) tris.push([q, j])
  const facing = new Int8Array(tris.length), votes = new Int32Array(tris.length)
  const visible = new Uint8Array(tris.length),
    depth = new Float32Array(size * size),
    ids = new Int32Array(size * size)
  const views = []
  for (const up of [-0.12, 0.05, 0.3, 0.7, 1.4]) for (let a = 0; a < 12; a++) views.push([Math.sin((a * Math.PI) / 6 + up), up, Math.cos((a * Math.PI) / 6 + up)])
  views.push([0.01, 1, 0.01])
  for (const v of views) {
    const l = Math.hypot(...v),
      f = v.map((c) => c / l),
      rl = Math.hypot(f[2], f[0]),
      r = [f[2] / rl, 0, -f[0] / rl],
      u = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]]
    depth.fill(-1e9), ids.fill(-1)
    const k = size / across,
      to = (P, i) => {
        const x = P[i * 3], y = P[i * 3 + 1] - across * 0.139, z = P[i * 3 + 2]
        return [(x * r[0] + y * r[1] + z * r[2]) * k + size / 2, (x * u[0] + y * u[1] + z * u[2]) * k + size / 2, x * f[0] + y * f[1] + z * f[2]]
      }
    for (let t = 0; t < tris.length; t++) {
      const [q, j] = tris[t],
        a = to(q.from.P, q.idx[j]), b = to(q.from.P, q.idx[j + 1]), c = to(q.from.P, q.idx[j + 2])
      const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
      if (Math.abs(area) < 1e-9) continue
      facing[t] = area > 0 ? 1 : -1
      const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(size - 1, Math.ceil(Math.max(a[0], b[0], c[0]))),
        y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(size - 1, Math.ceil(Math.max(a[1], b[1], c[1])))
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const w0 = ((b[0] - x) * (c[1] - y) - (b[1] - y) * (c[0] - x)) / area,
            w1 = ((c[0] - x) * (a[1] - y) - (c[1] - y) * (a[0] - x)) / area,
            w2 = 1 - w0 - w1
          if (w0 < 0 || w1 < 0 || w2 < 0) continue
          const d = w0 * a[2] + w1 * b[2] + w2 * c[2], at = y * size + x
          if (d > depth[at]) (depth[at] = d), (ids[at] = t)
        }
    }
    for (const t of ids) if (t >= 0) (visible[t] = 1), (votes[t] += facing[t])
  }
  // Neighbours stay too, so that no pinholes open between what was seen.
  const near = new Map(parts.map((q) => [q, new Set()]))
  tris.forEach(([q, j], t) => visible[t] && [0, 1, 2].forEach((k) => near.get(q).add(q.idx[j + k])))
  for (const q of parts) {
    const s = near.get(q), keep = []
    for (let j = 0; j < q.idx.length; j += 3) if (s.has(q.idx[j]) || s.has(q.idx[j + 1]) || s.has(q.idx[j + 2])) keep.push(q.idx[j], q.idx[j + 1], q.idx[j + 2])
    q.idx = keep
  }
  // Some files have panels that show their inside to the street. Turn those over.
  if (turn) {
    const inward = new Map(parts.map((q) => [q, 0]))
    tris.forEach(([q], t) => inward.set(q, inward.get(q) + votes[t]))
    for (const q of parts) q.inward = inward.get(q) < 0
  }
  return parts.filter((q) => q.idx.length)
}
// ---------------------------------------------------------------- lighter shapes
function merged(parts, at = [0, 0, 0], pictures = true) {
  const pos = [], nor = [], uv = [], idx = [], same = new Map()
  for (const q of parts)
    for (let j = 0; j < q.idx.length; j++) {
      const i = q.idx[q.inward ? j - (j % 3) + [0, 2, 1][j % 3] : j], way = q.inward ? -1 : 1
      const P = [0, 1, 2].map((k) => q.from.P[i * 3 + k] - at[k]), N = [0, 1, 2].map((k) => q.from.N[i * 3 + k] * way), U = pictures && q.from.uv ? [q.from.uv[i * 2], q.from.uv[i * 2 + 1]] : [0, 0]
      const key = P.map((v) => v.toFixed(4)) + '|' + N.map((v) => v.toFixed(1)) + '|' + U.map((v) => v.toFixed(3))
      if (!same.has(key)) same.set(key, pos.length / 3), pos.push(...P), nor.push(...N), uv.push(...U)
      idx.push(same.get(key))
    }
  return { pos: Float32Array.from(pos), nor: Float32Array.from(nor), uv: Float32Array.from(uv), idx: Uint32Array.from(idx) }
}
function lighter(g, share, error, floor = 60) {
  const want = Math.max(floor, Math.round((g.idx.length / 3) * share)) * 3
  if (g.idx.length <= want) return g
  const attr = new Float32Array((g.pos.length / 3) * 5)
  for (let i = 0; i < g.pos.length / 3; i++) attr.set([g.nor[i * 3], g.nor[i * 3 + 1], g.nor[i * 3 + 2], g.uv[i * 2], g.uv[i * 2 + 1]], i * 5)
  const [idx] = MeshoptSimplifier.simplifyWithAttributes(g.idx, g.pos, 3, attr, 5, [0.35, 0.35, 0.35, 0.4, 0.4], null, want, error, ['ErrorAbsolute', 'Prune'])
  // Many small pieces do not fold together. Far away, a rougher shape will do.
  if (error > 0.01 && idx.length > want * 1.6) return rough({ ...g, idx }, want * 1.3)
  return compact({ ...g, idx })
}
// Corners that share a small box, and face the same way, become one.
function rough(g, want) {
  let idx = g.idx
  for (let cell = 0.02; idx.length > want && cell < 0.09; cell *= 1.2) {
    const first = new Map(), to = Uint32Array.from({ length: g.pos.length / 3 }, (_, i) => {
      const key = [0, 1, 2].map((k) => Math.round(g.pos[i * 3 + k] / cell) + '/' + Math.round(g.nor[i * 3 + k])).join()
      if (!first.has(key)) first.set(key, i)
      return first.get(key)
    }), left = []
    for (let j = 0; j < g.idx.length; j += 3) {
      const [a, b, c] = [to[g.idx[j]], to[g.idx[j + 1]], to[g.idx[j + 2]]]
      if (a !== b && b !== c && c !== a) left.push(a, b, c)
    }
    idx = Uint32Array.from(left)
  }
  return compact({ ...g, idx })
}
function compact(g) {
  const map = new Map(), pos = [], nor = [], uv = [], idx = new Uint32Array(g.idx.length)
  g.idx.forEach((i, j) => {
    if (!map.has(i)) map.set(i, map.size), pos.push(...g.pos.subarray(i * 3, i * 3 + 3)), nor.push(...g.nor.subarray(i * 3, i * 3 + 3)), uv.push(...g.uv.subarray(i * 2, i * 2 + 2))
    idx[j] = map.get(i)
  })
  return { pos: Float32Array.from(pos), nor: Float32Array.from(nor), uv: Float32Array.from(uv), idx }
}
// ---------------------------------------------------------------- writing
export function writer() {
  const chunks = [], g = { asset: { version: '2.0', generator: 'tools/local-cars.mjs' }, scene: 0, scenes: [{ nodes: [0] }], nodes: [], meshes: [], materials: [], accessors: [], bufferViews: [], buffers: [], extensionsUsed: ['KHR_mesh_quantization', 'EXT_meshopt_compression'], extensionsRequired: ['KHR_mesh_quantization', 'EXT_meshopt_compression'] }
  let at = 0, plain = 0
  const store = (bytes) => {
    const o = at
    chunks.push(bytes), (at += bytes.length)
    if (at % 4) chunks.push(Buffer.alloc(4 - (at % 4))), (at += 4 - (at % 4))
    return o
  }
  function packed(array, stride, mode) {
    const count = array.byteLength / stride, bytes = new Uint8Array(array.buffer, array.byteOffset, array.byteLength),
      small = Buffer.from(MeshoptEncoder.encodeGltfBuffer(bytes, count, stride, mode))
    const view = { buffer: 1, byteOffset: plain, byteLength: array.byteLength, extensions: { EXT_meshopt_compression: { buffer: 0, byteOffset: store(small), byteLength: small.length, byteStride: stride, count, mode } } }
    if (mode === 'ATTRIBUTES') view.byteStride = stride
    plain += array.byteLength + ((4 - (array.byteLength % 4)) % 4)
    return g.bufferViews.push(view) - 1
  }
  return {
    g,
    mesh(name, list) {
      // One scale for the whole mesh, so whole numbers of a sixteenth millimetre do.
      let big = 0
      for (const [, q] of list) for (const v of q.pos) big = Math.max(big, Math.abs(v))
      const primitives = list.filter(([, q]) => q.idx.length).map(([material, q, pictures]) => {
        const [remap, unique] = MeshoptEncoder.reorderMesh(q.idx, true, true), n = unique
        const P = new Int16Array(n * 4), N = new Int8Array(n * 4), U = new Float32Array(n * 2), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]
        remap.forEach((to, from) => {
          if (to === 0xffffffff) return
          for (let k = 0; k < 3; k++) {
            const v = Math.round((q.pos[from * 3 + k] / big) * 32767)
            P[to * 4 + k] = v
            lo[k] = Math.min(lo[k], v), hi[k] = Math.max(hi[k], v)
            N[to * 4 + k] = Math.round(q.nor[from * 3 + k] * 127)
          }
          U[to * 2] = q.uv[from * 2], (U[to * 2 + 1] = q.uv[from * 2 + 1])
        })
        const add = (a) => g.accessors.push(a) - 1
        const attributes = {
          POSITION: add({ bufferView: packed(P, 8, 'ATTRIBUTES'), componentType: 5122, normalized: true, count: n, type: 'VEC3', min: lo.map((v) => v / 32767), max: hi.map((v) => v / 32767) }),
          NORMAL: add({ bufferView: packed(N, 4, 'ATTRIBUTES'), componentType: 5120, normalized: true, count: n, type: 'VEC3' }),
        }
        // The loader reads normalized limits as whole numbers.
        g.accessors[attributes.POSITION].min = lo
        g.accessors[attributes.POSITION].max = hi
        if (pictures) attributes.TEXCOORD_0 = add({ bufferView: packed(U, 8, 'ATTRIBUTES'), componentType: 5126, count: n, type: 'VEC2' })
        const I = n < 65536 ? Uint16Array.from(q.idx) : q.idx
        return { attributes, material, indices: add({ bufferView: packed(I, I.BYTES_PER_ELEMENT, 'TRIANGLES'), componentType: n < 65536 ? 5123 : 5125, count: I.length, type: 'SCALAR' }) }
      })
      return g.nodes.push({ name, mesh: g.meshes.push({ name, primitives }) - 1, scale: [big, big, big] }) - 1
    },
    picture(bytes, mimeType) {
      g.images ??= [], (g.textures ??= [])
      const bufferView = g.bufferViews.push({ buffer: 0, byteOffset: store(bytes), byteLength: bytes.length }) - 1
      return g.textures.push({ source: g.images.push({ bufferView, mimeType }) - 1 }) - 1
    },
    save(file) {
      const bin = Buffer.concat(chunks)
      g.buffers = [{ byteLength: bin.length }, { byteLength: plain, extensions: { EXT_meshopt_compression: { fallback: true } } }]
      let json = Buffer.from(JSON.stringify(g))
      json = Buffer.concat([json, Buffer.alloc((4 - (json.length % 4)) % 4, 32)])
      const head = Buffer.alloc(20), mid = Buffer.alloc(8)
      head.write('glTF'), head.writeUInt32LE(2, 4), head.writeUInt32LE(28 + json.length + bin.length, 8), head.writeUInt32LE(json.length, 12), head.writeUInt32LE(0x4e4f534a, 16)
      mid.writeUInt32LE(bin.length, 0), mid.writeUInt32LE(0x004e4942, 4)
      fs.writeFileSync(file, Buffer.concat([head, json, mid, bin]))
      return 28 + json.length + bin.length
    },
  }
}
const linear = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
export const rgb = (hex) => [16, 8, 0].map((s) => linear((hex >> s) & 255))

// Keeps the parts of a picture that lie on the car. The rest, which often holds
// makers' names, takes the average colour, and so do the printed badges.
async function onlyShown(bytes, parts, blots, ring) {
  const { data, info } = await sharp(bytes).resize(512, 512, { fit: 'inside', withoutEnlargement: true }).toColourspace('srgb').removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width: w, height: h, channels: n } = info, used = new Uint8Array(w * h), wrap = (v, m) => ((v % m) + m) % m, pad = 3
  for (const q of parts)
    for (let j = 0; j < q.idx.length; j += 3) {
      const [a, b, c] = [0, 1, 2].map((k) => [q.from.uv[q.idx[j + k] * 2] * w, q.from.uv[q.idx[j + k] * 2 + 1] * h])
      const x0 = Math.floor(Math.min(a[0], b[0], c[0])) - pad, x1 = Math.ceil(Math.max(a[0], b[0], c[0])) + pad, y0 = Math.floor(Math.min(a[1], b[1], c[1])) - pad, y1 = Math.ceil(Math.max(a[1], b[1], c[1])) + pad
      if (x1 - x0 > w * 1.5 || y1 - y0 > h * 1.5) { used.fill(1); break }
      const sign = Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) || 1
      const out = (p, q, x, y) => (sign * ((q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]))) / (Math.hypot(q[0] - p[0], q[1] - p[1]) || 1)
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (out(a, b, x, y) > -pad && out(b, c, x, y) > -pad && out(c, a, x, y) > -pad) used[wrap(y, h) * w + wrap(x, w)] = 1
    }
  const paintOver = (test, sample) => {
    const sum = [0, 0, 0]
    let count = 0
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (sample(x, y)) { count++; for (let k = 0; k < 3; k++) sum[k] += data[(y * w + x) * n + k] }
    if (count) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (test(x, y)) for (let k = 0; k < 3; k++) data[(y * w + x) * n + k] = sum[k] / count
  }
  for (const [, x0, y0, bw, bh] of blots) {
    const inside = (x, y, m = 0) => Math.abs(x / w - x0 - bw / 2) < bw / 2 + m && Math.abs(y / h - y0 - bh / 2) < bh / 2 + m
    paintOver((x, y) => inside(x, y), (x, y) => bw === 1 || (inside(x, y, 0.012) && !inside(x, y)))
  }
  if (ring) {
    const on = (x, y) => { const d = Math.hypot(x / w - ring[1], y / h - ring[2]); return d > ring[3] && d < ring[4] }
    paintOver(on, on)
  }
  paintOver((x, y) => !used[y * w + x], (x, y) => used[y * w + x])
  return sharp(data, { raw: { width: w, height: h, channels: n } }).jpeg({ quality: 82 }).toBuffer()
}
async function convert(name, folder) {
  const c = recipes[name],
    file = fs.readdirSync(folder).find((f) => f.endsWith('.glb') && c.file.test(f.toLowerCase()))
  if (!file) return console.log(name, 'is not in', folder), null
  const doc = open(path.join(folder, file)),
    raw = pieces(doc).filter((p) => c.what.find(([r]) => r.test(p.label))[1] !== drop)
  // Real size, nose to +z, wheels on the ground, middle at the origin.
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]
  // Corners that no triangle uses do not count.
  for (const p of raw) for (const i of p.idx) for (let k = 0; k < 3; k++) (lo[k] = Math.min(lo[k], p.P[i * 3 + k])), (hi[k] = Math.max(hi[k], p.P[i * 3 + k]))
  // Aerials, brackets and mirrors can stick out to one side, so the painted body sets the middle.
  const paint = raw.filter((p) => c.what.find(([r]) => r.test(p.label))?.[1] === 'paint'), a = [1e9, 1e9], b = [-1e9, -1e9]
  for (const p of paint) for (const v of p.idx) for (const i of [v * 3]) [0, 2].forEach((k, j) => ((a[j] = Math.min(a[j], p.P[i + k])), (b[j] = Math.max(b[j], p.P[i + k]))))
  const k = c.length / (hi[2] - lo[2]), s = c.turn ? -k : k, mx = (a[0] + b[0]) / 2, mz = (lo[2] + hi[2]) / 2, turn = c.turn ? -1 : 1
  for (const p of raw)
    for (let i = 0; i < p.P.length; i += 3) {
      p.P[i] = (p.P[i] - mx) * s, (p.P[i + 1] = (p.P[i + 1] - lo[1]) * k), (p.P[i + 2] = (p.P[i + 2] - mz) * s)
      p.N[i] *= turn, (p.N[i + 2] *= turn)
    }
  const height = (hi[1] - lo[1]) * k
  let parts = raw.flatMap(loose)
  // The four tyres are the round pieces that touch the road.
  const round = parts.filter((q) => {
    const h = q.hi[1] - q.lo[1], l = q.hi[2] - q.lo[2]
    return h > 0.5 && h < (c.tyre ?? 0.86) && Math.abs(h - l) < 0.09 && q.lo[1] < 0.05 && q.hi[0] - q.lo[0] < 0.65
  })
  const hubs = {}
  for (const [id, sx, sz] of [['FL', 1, 1], ['FR', -1, 1], ['RL', 1, -1], ['RR', -1, -1]]) {
    const q = round.filter((q) => q.mid.x * sx > 0.3 && q.mid.z * sz > 0.3).sort((a, b) => b.hi[1] - b.lo[1] - a.hi[1] + a.lo[1])[0]
    if (!q) throw new Error(name + ': no tyre ' + id)
    hubs[id] = { ...q.mid, r: Math.max(q.hi[1] - q.lo[1], q.hi[2] - q.lo[2]) / 2 }
  }
  // Left and right share an axle, so a wheel left turned in the file does not shift it.
  const mean = (f) => (f('FL') + f('FR')) / 2, back = (f) => (f('RL') + f('RR')) / 2
  const front = mean((i) => hubs[i].z), rear = back((i) => hubs[i].z), side = (mean((i) => Math.abs(hubs[i].x)) + back((i) => Math.abs(hubs[i].x))) / 2, rest = (mean((i) => hubs[i].y) + back((i) => hubs[i].y)) / 2
  for (const q of parts) {
    for (const [id, h] of Object.entries(hubs)) {
      const far = Math.max(Math.abs(q.lo[1] - h.y), Math.abs(q.hi[1] - h.y), Math.abs(q.lo[2] - h.z), Math.abs(q.hi[2] - h.z))
      if (far < h.r * 1.04 && Math.sign(q.mid.x) === Math.sign(h.x) && Math.abs(q.mid.x) > 0.5 && Math.abs(q.mid.x - h.x) < 0.24) q.wheel = id
    }
    const rule = c.what.find(([r]) => r.test(q.from.label))[1]
    q.kind = typeof rule === 'function' ? rule(q.mid, height, q) : rule
    if (q.wheel && c.wheel) q.kind = c.wheel
    if (c.extra?.(q.mid, q.lo)) q.kind = drop
    if (c.badge?.({ label: q.from.label, ...q.mid }, Math.max(...q.hi.map((v, i) => v - q.lo[i])))) q.kind = drop
    if (!q.wheel && /^(tire|rim_|brake)/.test(q.kind)) q.kind = 'trim_matte'
  }
  parts = parts.filter((q) => q.kind)
  // Two colours of lacquer, one above the other.
  if (c.accentAbove) parts = parts.flatMap((q) => {
    if (q.kind !== 'paint') return [q]
    const low = [], high = []
    for (let j = 0; j < q.idx.length; j += 3) {
      const y = (q.from.P[q.idx[j] * 3 + 1] + q.from.P[q.idx[j + 1] * 3 + 1] + q.from.P[q.idx[j + 2] * 3 + 1]) / 3
      ;(y > c.accentAbove ? high : low).push(q.idx[j], q.idx[j + 1], q.idx[j + 2])
    }
    return [{ ...q, idx: low }, { ...q, kind: 'accent', idx: high }].filter((k) => k.idx.length)
  })
  for (const [y, z, r] of c.cap ?? []) {
    const n = 24, P = [0, y, z], N = [0, 0, Math.sign(z)], idx = []
    for (let i = 0; i < n; i++) P.push(r * Math.sin((i * 2 * Math.PI) / n), y + r * Math.cos((i * 2 * Math.PI) / n), z - Math.sign(z) * 0.004), N.push(0, 0, Math.sign(z)), idx.push(0, ...(z > 0 ? [((i + 1) % n) + 1, i + 1] : [i + 1, ((i + 1) % n) + 1]))
    parts.push({ from: { label: 'cap', P: Float64Array.from(P), N: Float32Array.from(N) }, idx, lo: [-r, y - r, z], hi: [r, y + r, z], mid: { x: 0, y, z }, kind: 'trim_gloss' })
  }
  // Opaque glass in the game hides the seats, so whatever is behind it can go.
  parts = seen(parts, c.turnOver, c.size, c.size ? 1800 : 1100)
  // A rear wheel is never turned in the file, so it serves on all corners, mirrored across.
  const files = {}
  for (const [suffix, budget, error, pictures] of [['', c.near ?? 24000, 0.004, true], ['-far', c.far ?? 4200, 0.03, false]]) {
    const w = writer(), mats = new Map()
    async function material(kind, image, tint) {
      const key = kind + (image ?? '')
      if (mats.has(key)) return mats.get(key)
      const [hex, metallicFactor, roughnessFactor] = looks[kind], m = { name: kind === 'paint' ? 'paint_body' : kind + (image !== undefined ? '_' + image : ''), pbrMetallicRoughness: { baseColorFactor: [...rgb(hex), 1], metallicFactor, roughnessFactor } }
      if (image !== undefined) {
        const im = doc.gltf.images[image], v = doc.gltf.bufferViews[im.bufferView], bytes = doc.bin.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength)
        if (pictures) {
          const small = await onlyShown(bytes, parts.filter((q) => q.from.image === image && keepsPicture.test(q.kind)), (c.blot ?? []).filter((b) => b[0] === image), c.ring?.[0] === image ? c.ring : null)
          m.pbrMetallicRoughness.baseColorTexture = { index: w.picture(small, 'image/jpeg') }
          m.pbrMetallicRoughness.baseColorFactor = [1, 1, 1, 1]
        }
      }
      if (/glass/.test(kind) || !/^(paint)/.test(kind)) m.doubleSided = true
      w.g.materials.push(m)
      mats.set(key, w.g.materials.length - 1)
      return mats.get(key)
    }
    const groups = (list) => {
      const by = new Map()
      for (const q of list) {
        const image = pictures && keepsPicture.test(q.kind) ? q.from.image : undefined, key = q.kind + '|' + (image ?? '')
        if (!by.has(key)) by.set(key, { kind: q.kind, image, list: [] })
        by.get(key).list.push(q)
      }
      return [...by.values()]
    }
    // Down the street nobody misses badges, handles and clips.
    const shownParts = pictures ? parts : parts.filter((q) => /paint|accent|light|lamp|glass/.test(q.kind) ? Math.max(...q.hi.map((v, i) => v - q.lo[i])) > 0.06 : Math.max(...q.hi.map((v, i) => v - q.lo[i])) > 0.22)
    // A tyre and rim that are one piece only differ in their picture, which the
    // light car has none of. Tell them apart by how far they are from the hub.
    const split = (list, h) => pictures || !c.rim ? list : list.flatMap((q) => {
      const inner = [], outer = []
      for (let j = 0; j < q.idx.length; j += 3) {
        const at = [0, 1, 2].map((k) => q.idx[j + k] * 3), y = at.reduce((s, i) => s + q.from.P[i + 1], 0) / 3 - h.y, z = at.reduce((s, i) => s + q.from.P[i + 2], 0) / 3 - h.z
        ;(Math.hypot(y, z) < h.r * c.rim ? inner : outer).push(q.idx[j], q.idx[j + 1], q.idx[j + 2])
      }
      return [{ ...q, kind: 'rim_machined', idx: inner }, { ...q, kind: 'tire', idx: outer }]
    })
    const body = groups(shownParts.filter((q) => !q.wheel)), donor = shownParts.filter((q) => q.wheel === (c.wheelFrom ?? 'RL')), h = hubs[donor[0].wheel], wheel = groups(split(donor, h))
    const count = (gs) => gs.reduce((n, g) => n + g.list.reduce((m, q) => m + q.idx.length / 3, 0), 0)
    const forWheels = pictures ? 1900 : 230, wheelShare = Math.min(1, forWheels / count(wheel)), bodyShare = Math.min(1, (budget - 4 * forWheels) / count(body))
    const made = []
    for (const g of body) made.push([await material(g.kind, g.image), lighter(merged(g.list, undefined, pictures), g.kind === 'paint' ? Math.min(1, bodyShare * 1.35) : bodyShare, error, pictures ? 60 : 12), g.image !== undefined])
    const root = w.g.nodes.push({ name: name, children: [] }) - 1
    w.g.nodes[root].children.push(w.mesh('body', made))
    const rim = []
    for (const g of wheel) rim.push([await material(g.kind, g.image), lighter(merged(g.list, [h.x, h.y, h.z], pictures), wheelShare, error, pictures ? 60 : 24), g.image !== undefined])
    const other = rim.map(([m, q, p]) => [m, { ...q, pos: q.pos.map((v, i) => (i % 3 ? v : -v)), nor: q.nor.map((v, i) => (i % 3 ? v : -v)), idx: Uint32Array.from(q.idx, (_, i) => q.idx[i - (i % 3) + [0, 2, 1][i % 3]]) }, p])
    for (const [id, sx, z] of [['FL', 1, front], ['FR', -1, front], ['RL', 1, rear], ['RR', -1, rear]]) {
      const mesh = w.mesh('wheel_' + id + '_mesh', (sx === Math.sign(h.x) ? rim : other).map(([m, q, p]) => [m, { ...q, idx: q.idx.slice() }, p]))
      const spin = w.g.nodes.push({ name: 'wheel_' + id, children: [mesh], ...(z > 0 ? {} : { translation: [sx * side, rest, z] }) }) - 1
      w.g.nodes[root].children.push(z > 0 ? w.g.nodes.push({ name: 'steer_' + id, translation: [sx * side, rest, z], children: [spin] }) - 1 : spin)
    }
    const bytes = w.save(path.join('public/models', 'local-car-' + name + suffix + '.glb'))
    files[suffix || 'near'] = { bytes, tris: [...made, ...rim, ...rim, ...rim, ...rim].reduce((n, [, q]) => n + q.idx.length / 3, 0) }
  }
  // How far out the bumper is where a plate goes, and where the lamps shine.
  const reach = (y, dir) => {
    let far = 0
    for (const q of parts)
      for (let j = 0; j < q.idx.length; j += 3) {
        const c = [0, 1, 2].map((m) => q.idx[j + m] * 3), xs = c.map((i) => q.from.P[i]), ys = c.map((i) => q.from.P[i + 1]), zs = c.map((i) => q.from.P[i + 2] * dir)
        if (Math.min(...xs) < 0.24 && Math.max(...xs) > -0.24 && Math.min(...ys) < y + 0.05 && Math.max(...ys) > y - 0.05) {
          const inside = zs.filter((_, m) => Math.abs(xs[m]) < 0.3 && Math.abs(ys[m] - y) < 0.09)
          for (const z of inside.length ? inside : [Math.min(...zs)]) far = Math.max(far, z)
        }
      }
    return far
  }
  const lamp = (kind, dir) => {
    let x = 0, y = 0, z = 0, n = 0
    for (const q of parts) if (q.kind === kind) for (const i of q.idx) if (q.from.P[i * 3] > 0.35 && q.from.P[i * 3 + 2] * dir > 1.2) (x += q.from.P[i * 3]), (y += q.from.P[i * 3 + 1]), (z = Math.max(z, q.from.P[i * 3 + 2] * dir)), n++
    return n ? [x / n, y / n, z * dir] : [0.65, 0.7, (dir * c.length) / 2]
  }
  const paintTop = Math.max(...parts.filter((q) => q.kind === 'paint' || q.kind === 'glass').map((q) => q.hi[1])), round3 = (v) => Math.round(v * 1000) / 1000
  const [ry, fy] = c.plates
  const meta = { name: c.title, ...(c.bus && { bus: true }), roof: round3(paintTop), mass: c.mass, half: round3(c.length / 2), stance: [side, rest, front, rear].map(round3), plate: [reach(ry, -1), ry, reach(fy, 1), fy].map(round3), lamps: [...lamp('light_front', 1), ...lamp('lamp_red', -1)].map(round3) }
  console.log(name, JSON.stringify(files), JSON.stringify(meta), 'wide', round3((b[0] - a[0]) * k), [...new Set(parts.map((q) => q.kind))].join())
  return meta
}
if (process.argv[1] === import.meta.filename) {
  await MeshoptEncoder.ready
  await MeshoptSimplifier.ready
  const [folder, ...only] = process.argv.slice(2), out = 'src/localCars.json', all = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out)) : {}
  for (const name of only.length ? only : Object.keys(recipes)) {
    const meta = await convert(name, folder)
    if (meta) all[name] = meta
  }
  fs.writeFileSync(out, JSON.stringify(Object.fromEntries([...Object.keys(recipes), ...Object.keys(all).filter((k) => !recipes[k])].filter((k) => all[k]).map((k) => [k, all[k]])), null, 1) + '\n')
}
