// Bakes the modelled cars into public/models/fleet.glb, in the form src/carFleet.js
// draws all cars in one go: every point says what it is made of (src/carShapes.js,
// "kinds"), there are no pictures and no parts inside the cabin, which the shader
// draws behind the glass. Bodies come in three levels, wheels apart in two.
//
//   node tools/cars.mjs <folder with the models>
//
// The models are by Tevy (https://tevy.dev/models), CC0 1.0. They were in
// public/models up to commit c2bae3b:
//   for f in family-sedan1 suv electric-gt1 hatchback1; do git show c2bae3b:public/models/$f.glb > <folder>/$f.glb; done
import { readFileSync, writeFileSync } from 'node:fs'
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'
import { Matrix4, Quaternion, Vector3, Matrix3 } from 'three'
import { kinds } from '../src/carShapes.js'

const { plain, paint, glass, metal, tail, blink, plate, lamp } = kinds
const folder = process.argv[2]
if (!folder) throw new Error('node tools/cars.mjs <folder with the models>')
await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready])

// What the materials of the models become: [kind, colour]. null is left out.
const chrome = 0xd3d6da,
  gloss = 0x121316,
  dull = 0x1c1d1f,
  seam = 0x050506
const stuff = {
  paint_body: [paint, 0xffffff], paint: [paint, 0xffffff],
  trim_matte: [plain, dull], trim_matte_body: [plain, dull], trim_gloss: [metal, gloss], trim_gloss_body: [metal, gloss], grille_body: [plain, 0x0d0e10],
  'chrome.001': [metal, chrome], 'chrome.001_body': [metal, chrome], chrome: [metal, chrome], mirror_glass: [metal, 0xaeb6bd],
  panel_gap: [plain, seam], panel_gap_body: [plain, seam], glass: [glass, 0x1b2026],
  lamp_housing: [metal, 0x8f949a], lamp_housing_body: [metal, 0x8f949a], reflector: [metal, 0xb4b9bf], projector: [lamp, 0xdfe6ee], light_front: [lamp, 0xf4f6f8], light_front_body: [lamp, 0xf4f6f8],
  lamp_red_inner_body: [metal, 0x3a0c0e], lamp_red_body: [tail, 0xa0141c], light_rear: [tail, 0xd2202a], light_rear_body: [tail, 0xd2202a], lens_red: [tail, 0xa0141c], lens_rear: [tail, 0x7d1016],
  lamp_amber: [blink, 0xe08a2a], plate: [plate, 0xffffff],
  tire: [plain, 0x1f2022], rim_paint: [metal, 0x8d9298], rim_machined: [metal, 0xc4c9ce], brake_disc: [metal, 0x6b6e72],
}
// Parts nobody sees from the street.
// The bulbs behind the tail lamps stuck out below their glass; the shader draws the light.
const hidden = /taillamp_internals|interior|belts|steering_wheel$|steering_wheel_mesh|card_|caliper|bays|washer/

const cars = [
  { name: 'saloon', file: 'family-sedan1', faces: [15500, 4200, 760], wheel: [1500, 260] },
  { name: 'jeep', file: 'suv', faces: [15000, 4000, 760], wheel: [1500, 260] },
  { name: 'coupe', file: 'electric-gt1', faces: [15000, 4200, 760], wheel: [1500, 260] },
  { name: 'hatch', file: 'hatchback1', faces: [7000, 3000, 700], wheel: [764, 240] },
]

function open(path) {
  const file = readFileSync(path),
    size = file.readUInt32LE(12),
    g = JSON.parse(file.subarray(20, 20 + size)),
    bin = file.subarray(28 + size)
  const views = g.bufferViews.map((v) => {
    const e = v.extensions?.EXT_meshopt_compression
    if (!e) return bin.subarray(v.byteOffset ?? 0, (v.byteOffset ?? 0) + v.byteLength)
    const out = new Uint8Array(e.count * e.byteStride)
    MeshoptDecoder.decodeGltfBuffer(out, e.count, e.byteStride, bin.subarray(e.byteOffset ?? 0, (e.byteOffset ?? 0) + e.byteLength), e.mode, e.filter)
    return out
  })
  const numbers = (i) => {
    const a = g.accessors[i],
      bytes = views[a.bufferView],
      n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type]
    const [Type, scale] = { 5120: [Int8Array, 127], 5121: [Uint8Array, 255], 5122: [Int16Array, 32767], 5123: [Uint16Array, 65535], 5125: [Uint32Array, 1], 5126: [Float32Array, 1] }[a.componentType]
    const step = g.bufferViews[a.bufferView].byteStride ?? g.bufferViews[a.bufferView].extensions?.EXT_meshopt_compression?.byteStride ?? n * Type.BYTES_PER_ELEMENT
    const out = new Float64Array(a.count * n),
      view = new Type(bytes.slice().buffer)
    const at = (a.byteOffset ?? 0) / Type.BYTES_PER_ELEMENT,
      jump = step / Type.BYTES_PER_ELEMENT
    for (let k = 0; k < a.count; k++) for (let q = 0; q < n; q++) out[k * n + q] = view[at + k * jump + q] / (a.normalized ? scale : 1)
    return out
  }
  return { g, numbers }
}

// All points of the model in metres, body and front left wheel apart.
function gather(file) {
  const { g, numbers } = open(`${folder}/${file}.glb`)
  const body = [],
    wheel = [],
    hubs = []
  const walk = (i, above, inWheel) => {
    const o = g.nodes[i],
      m = new Matrix4()
    if (o.matrix) m.fromArray(o.matrix)
    else m.compose(new Vector3(...(o.translation ?? [0, 0, 0])), new Quaternion(...(o.rotation ?? [0, 0, 0, 1])), new Vector3(...(o.scale ?? [1, 1, 1])))
    m.premultiply(above)
    const rolls = /^wheel_(FL|FR|RL|RR)$/.exec(o.name ?? '')
    if (rolls) hubs.push([rolls[1], new Vector3().setFromMatrixPosition(m)])
    const here = inWheel ?? rolls?.[1]
    if (o.mesh != null && !(!here && hidden.test(o.name ?? '')))
      for (const p of g.meshes[o.mesh].primitives) {
        const name = g.materials[p.material]?.name
        if (/headlamp_lens/.test(o.name)) continue
        // Of the lining only its back is seen, dark in the joints beside the panes.
        const lining = /headliner|pillar/.test(o.name ?? ''),
          what = lining ? [plain, 0x0a0a0b] : stuff[name]
        if (!what) continue
        if (here && here !== 'FL') continue
        const pos = numbers(p.attributes.POSITION),
          nor = numbers(p.attributes.NORMAL),
          index = numbers(p.indices),
          turn = new Matrix3().getNormalMatrix(m),
          v = new Vector3()
        const wide = nor.length / (pos.length / 3)
        const P = [],
          N = []
        for (let k = 0; k < pos.length / 3; k++) {
          P.push(v.set(pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2]).applyMatrix4(m).toArray())
          N.push(v.set(nor[k * wide], nor[k * wide + 1], nor[k * wide + 2]).applyMatrix3(turn).normalize().toArray())
        }
        ;(here ? wheel : body).push({ name: o.name, lining, stuff: name, what, P, N, index: Array.from(index) })
      }
    for (const c of o.children ?? []) walk(c, m, here)
  }
  for (const r of g.scenes[g.scene ?? 0].nodes) walk(r, new Matrix4(), null)
  return { body, wheel, hubs: Object.fromEntries(hubs) }
}

// Where each point of a lens lies in its lamp. What hangs together is one lamp.
function lamps(P, list) {
  const at = P.map((p) => p.map((q) => Math.round(q * 500)).join()),
    root = new Map(at.map((k) => [k, k])),
    top = (k) => { while (root.get(k) !== k) root.set(k, root.get(root.get(k))), (k = root.get(k)); return k }
  for (let k = 0; k < list.length; k += 3) for (const q of [1, 2]) root.set(top(at[list[k + q]]), top(at[list[k]]))
  const boxes = new Map(),
    around = (p) => Math.abs(p[0]) + (p[2] - -2.4)
  P.forEach((p, i) => {
    const b = boxes.get(top(at[i])) ?? boxes.set(top(at[i]), [9, -9, 9, -9]).get(top(at[i]))
    b[0] = Math.min(b[0], around(p)); b[1] = Math.max(b[1], around(p)); b[2] = Math.min(b[2], p[1]); b[3] = Math.max(b[3], p[1])
  })
  if (process.env.SHOW) for (const b of boxes.values()) console.log('lamp', b.map((v) => v.toFixed(2)).join(' '))
  return P.map((p, i) => {
    const b = boxes.get(top(at[i]))
    if (b[3] - b[2] < 0.06 || b[1] - b[0] < 0.1) return [0, 0]
    return [(around(p) - b[0]) / (b[1] - b[0]), (p[1] - b[2]) / (b[3] - b[2])].map((v) => Math.max(0.01, v))
  })
}
// One list of points without doubles.
function weld(parts, rough = false) {
  const found = new Map(),
    rows = [],
    index = []
  for (const { P, N, what, index: list } of parts) {
    const flat = what[0] === plate
    let box
    if (flat) {
      const x = P.map((p) => p[0]),
        y = P.map((p) => p[1])
      box = [Math.min(...x), Math.max(...x), y]
    }
    // The glass of a tail lamp: u runs around the corner of the car, v upwards, for the
    // strip of light src/carPaint.js draws behind it. Each lamp for itself.
    const lens = what[0] === tail && what[1] === 0xa0141c && lamps(P, list)
    const ids = P.map((p, i) => {
      let u = 0,
        v = 0
      if (lens) [u, v] = lens[i]
      if (flat) {
        // The two plates share a part: front and rear by the way they look.
        const front = p[2] > 0,
          same = P.filter((q) => q[2] > 0 === front).map((q) => q[1])
        const lo = Math.min(...same),
          hi = Math.max(...same)
        u = (p[0] - box[0]) / (box[1] - box[0])
        if (front) u = u
        else u = 1 - u
        v = (p[1] - lo) / (hi - lo)
      }
      const tag = [...p.map((q) => Math.round(q * (rough ? 400 : 5000))), ...(rough ? [] : N[i].map((q) => Math.round(q * 40))), ...what, Math.round(u * 255), Math.round(v * 255)].join()
      if (!found.has(tag)) found.set(tag, rows.push({ p, n: [0, 0, 0], what, u, v }) - 1)
      const row = rows[found.get(tag)]
      row.n = row.n.map((q, k) => q + N[i][k])
      return found.get(tag)
    })
    for (let k = 0; k < list.length; k += 3) {
      const t = [ids[list[k]], ids[list[k + 1]], ids[list[k + 2]]]
      if (t[0] !== t[1] && t[1] !== t[2] && t[0] !== t[2]) index.push(...t)
    }
  }
  for (const row of rows) {
    const l = Math.hypot(...row.n) || 1
    row.n = row.n.map((q) => q / l)
  }
  return { rows, index }
}
function simpler({ rows, index }, faces, error, rough = false) {
  const pos = new Float32Array(rows.flatMap((r) => r.p)),
    look = new Float32Array(rows.flatMap((r) => r.n))
  let list = Uint32Array.from(index)
  if (list.length / 3 > faces) [list] = MeshoptSimplifier.simplifyWithAttributes(list, pos, 3, look, 3, rough ? [0.02, 0.02, 0.02] : [0.35, 0.35, 0.35], null, faces * 3, error, ['Prune'])
  return keep(rows, list)
}
function keep(rows, list) {
  const map = new Map(),
    out = [],
    index = Array.from(list, (i) => {
      if (!map.has(i)) map.set(i, out.push(rows[i]) - 1)
      return map.get(i)
    })
  return { rows: out, index }
}

// ---------------------------------------------------------------- small parts

// What the models lack at both ends of the car. Everything lies on the skin of the
// body: "reach" looks from outside how far it comes at a place, front (1) or rear (-1).
function dressing(parts, add) {
  const skin = parts.filter((p) => p.what[0] !== plate && !/lens|glass/.test(p.name))
  const reach = (x, y, end) => {
    let best = null
    for (const { P, index } of skin)
      for (let k = 0; k < index.length; k += 3) {
        const [a, b, c] = [P[index[k]], P[index[k + 1]], P[index[k + 2]]]
        if (a[2] * end < 1.5) continue
        const d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if (Math.abs(d) < 1e-9) continue
        const v = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / d,
          w = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / d
        if (v < 0 || w < 0 || v + w > 1) continue
        const z = (a[2] + v * (b[2] - a[2]) + w * (c[2] - a[2])) * end
        if (best == null || z > best) best = z
      }
    return best
  }
  const made = []
  // A piece of skin from x0 to x1 and y0 to y1. "flat" pieces are one straight board,
  // a "curtain" hangs upright behind openings.
  const piece = (name, what, end, x0, x1, y0, y1, lift, { flat = false, curtain = false, nx = 1, ny = 1, round = false } = {}) => {
    const P = [], N = [], index = []
    const at = (i, j) => {
      const s = (i / nx) * 2 - 1, h = (j / ny) * 2 - 1, k = round ? Math.sqrt(1 - (h * h) / 2) : 1, q = round ? Math.sqrt(1 - (s * s) / 2) : 1
      return [(x0 + x1) / 2 + ((x1 - x0) / 2) * s * k, (y0 + y1) / 2 + ((y1 - y0) / 2) * h * q]
    }
    const far = (y) => Math.max(...[0, 0.25, 0.5, 0.75, 1].map((f) => reach(x0 + (x1 - x0) * f, y, end) ?? 0))
    const low = flat && far(y0), high = flat && far(y1)
    for (let j = 0; j <= ny; j++)
      for (let i = 0; i <= nx; i++) {
        const [x, y] = at(i, j), z = flat ? low + (high - low) * ((y - y0) / (y1 - y0)) : curtain ? Math.max(...Array.from({ length: 9 }, (_, k) => reach(x, y0 + ((y1 - y0) * k) / 8, end) ?? 0)) : reach(x, y, end)
        if (z == null) throw new Error(`${name}: no skin at ${x.toFixed(2)} ${y.toFixed(2)}`)
        P.push([x, y, (z + lift) * end])
      }
    const n = nx + 1
    for (let j = 0; j <= ny; j++)
      for (let i = 0; i <= nx; i++) {
        const e = (u, v) => P[Math.min(ny, Math.max(0, j + v)) * n + Math.min(nx, Math.max(0, i + u))]
        const a = e(1, 0).map((q, k) => q - e(-1, 0)[k]), b = e(0, 1).map((q, k) => q - e(0, -1)[k])
        const c = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]].map((q) => q * end), l = Math.hypot(...c)
        N.push(c.map((q) => q / l))
      }
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        const a = j * n + i, q = [a, a + 1, a + n + 1, a, a + n + 1, a + n]
        index.push(...(end > 0 ? q : [q[0], q[2], q[1], q[3], q[5], q[4]]))
      }
    made.push({ name: 'dress_' + name, stuff: name, what, P, N, index })
  }
  add(piece)
  return made
}
// A number plate in its black frame.
const number = (piece, end, y, lift = 0.006) => {
  piece('frame', [plain, 0x141516], end, -0.275, 0.275, y - 0.069, y + 0.069, lift, { flat: true })
  piece('plate', [plate, 0xffffff], end, -0.26, 0.26, y - 0.056, y + 0.056, lift + 0.006, { flat: true })
}
const extras = {
  saloon(piece) {
    number(piece, -1, 0.83)
    piece('strip', [metal, 0x8a8f95], -1, -0.44, 0.44, 0.925, 0.943, 0.007, { nx: 10 })
    piece('badge', [metal, 0x9a9fa5], -1, -0.036, 0.036, 0.963, 1.017, 0.008, { nx: 6, ny: 6, round: true })
    piece('badge', [metal, 0x33373c], -1, -0.024, 0.024, 0.972, 1.008, 0.011, { nx: 4, ny: 4, round: true })
    // The bumper: a joint above it, a dark apron below, two reflectors, two exhausts.
    piece('joint', [plain, seam], -1, -0.84, 0.84, 0.618, 0.625, 0.003, { nx: 20 })
    piece('apron', [plain, dull], -1, -0.60, 0.60, 0.31, 0.43, 0.004, { nx: 14, ny: 2 })
    for (const s of [1, -1]) {
      const [a, b] = [0.58 * s, 0.78 * s].sort((p, q) => p - q), [c, d] = [0.34 * s, 0.52 * s].sort((p, q) => p - q)
      piece('reflector', [tail, 0x8c1018], -1, a, b, 0.485, 0.512, 0.005, { nx: 4 })
      piece('exhaust', [metal, chrome], -1, c, d, 0.325, 0.392, 0.009, { nx: 3 })
      piece('exhaust', [plain, 0x050506], -1, c + 0.014, d - 0.014, 0.337, 0.380, 0.012, { nx: 3 })
    }
  },
  jeep(piece) {
    number(piece, -1, 0.86)
    number(piece, 1, 0.56)
    // One could look through the grille and the lamps to the other side of the street.
    piece('behind', [plain, 0x0b0b0c], 1, -0.86, 0.86, 0.52, 0.99, -0.11, { curtain: true, nx: 16 })
    for (const y of [0.655, 0.72, 0.785]) piece('slat', [metal, 0x8a8f95], 1, -0.4, 0.4, y - 0.007, y + 0.007, 0.005, { curtain: true, nx: 8 })
    for (const s of [1, -1]) for (const x of [0.6, 0.7]) piece('bowl', [lamp, 0xcfd6de], 1, s * x - 0.034, s * x + 0.034, 0.858, 0.908, -0.012, { curtain: true, nx: 6, ny: 6, round: true })
  },
}

// ---------------------------------------------------------------- the file

const g = { asset: { version: '2.0', generator: 'tools/cars.mjs' }, extensionsUsed: ['EXT_meshopt_compression', 'KHR_mesh_quantization'], extensionsRequired: ['EXT_meshopt_compression', 'KHR_mesh_quantization'], scene: 0, scenes: [{ nodes: [] }], nodes: [], meshes: [], accessors: [], bufferViews: [], buffers: [] }
const chunks = []
let size = 0,
  raw = 0
function view(bytes, count, stride, mode, target) {
  const packed = Buffer.from(MeshoptEncoder.encodeGltfBuffer(bytes, count, stride, mode))
  const at = size
  chunks.push(packed, Buffer.alloc((4 - (packed.length % 4)) % 4))
  size += Math.ceil(packed.length / 4) * 4
  const from = raw
  raw += Math.ceil((count * stride) / 4) * 4
  return g.bufferViews.push({ buffer: 1, byteOffset: from, byteLength: count * stride, ...(mode === 'ATTRIBUTES' ? { byteStride: stride } : {}), target, extensions: { EXT_meshopt_compression: { buffer: 0, byteOffset: at, byteLength: packed.length, byteStride: stride, count, mode } } }) - 1
}
function add(name, { rows, index }, extras) {
  let list = Uint32Array.from(index)
  const [order, unique] = MeshoptEncoder.reorderMesh(list, true, true)
  const sorted = new Array(unique)
  rows.forEach((r, i) => order[i] < unique && (sorted[order[i]] = r))
  const n = sorted.length,
    unit = 4096, // steps in a metre
    pos = new Int16Array(n * 4),
    nor = new Int8Array(n * 4),
    tint = new Uint8Array(n * 4),
    part = new Uint8Array(n * 4)
  sorted.forEach(({ p, n: q, what: [kind, rgb], u, v }, i) => {
    pos.set(p.map((c) => Math.round(c * unit)), i * 4)
    nor.set(q.map((c) => Math.round(c * 127)), i * 4)
    tint.set([rgb >> 16, (rgb >> 8) & 255, rgb & 255, kind], i * 4)
    part.set([Math.round(u * 255), Math.round(v * 255), 0, 0], i * 4)
  })
  const bytes = (a) => new Uint8Array(a.buffer)
  const wide = n > 65535
  const lo = [0, 1, 2].map((q) => Math.min(...sorted.map((r) => Math.round(r.p[q] * unit)))),
    hi = [0, 1, 2].map((q) => Math.max(...sorted.map((r) => Math.round(r.p[q] * unit))))
  const accessor = (a) => g.accessors.push(a) - 1
  const attributes = {
    POSITION: accessor({ bufferView: view(bytes(pos), n, 8, 'ATTRIBUTES', 34962), componentType: 5122, count: n, type: 'VEC3', min: lo, max: hi }),
    NORMAL: accessor({ bufferView: view(bytes(nor), n, 4, 'ATTRIBUTES', 34962), componentType: 5120, normalized: true, count: n, type: 'VEC3' }),
    _TINT: accessor({ bufferView: view(bytes(tint), n, 4, 'ATTRIBUTES', 34962), componentType: 5121, normalized: true, count: n, type: 'VEC4' }),
    _PART: accessor({ bufferView: view(bytes(part), n, 4, 'ATTRIBUTES', 34962), componentType: 5121, normalized: true, count: n, type: 'VEC4' }),
  }
  const ids = wide ? list : Uint16Array.from(list)
  const indices = accessor({ bufferView: view(bytes(ids), ids.length, wide ? 4 : 2, 'TRIANGLES', 34963), componentType: wide ? 5125 : 5123, count: ids.length, type: 'SCALAR' })
  const mesh = g.meshes.push({ name, primitives: [{ attributes, indices }] }) - 1
  g.scenes[0].nodes.push(g.nodes.push({ name, mesh, extras }) - 1)
  console.log(name.padEnd(12), String(ids.length / 3).padStart(6), 'faces', String(n).padStart(6), 'points')
}

for (const car of cars) {
  const { body: parts, wheel, hubs } = gather(car.file)
  // The number of the saloon was low on its bumper, it goes to the lid.
  if (car.name === 'saloon') for (const p of parts) if (p.name === 'plates') p.index = p.index.filter((_, k) => p.P[p.index[k - (k % 3)]][2] > 0)
  const small = extras[car.name] ? dressing(parts.filter((p) => !p.lining), extras[car.name]) : []
  const body = parts.filter((p) => !p.lining).concat(small.filter((p) => p.stuff === 'plate')),
    lining = simpler(weld(parts.filter((p) => p.lining), true), 900, 0.02, true)
  const all = weld([...body, ...small.filter((p) => p.stuff !== 'plate')])
  const radius = Math.max(...wheel.flatMap((p) => p.P.map((q) => Math.hypot(q[1] - hubs.FL.y, q[2] - hubs.FL.z))))
  const shell = body.filter((p) => p.what[0] === paint && !/mirror/.test(p.name)).flatMap((p) => p.P)
  const range = (q) => [Math.min(...shell.map((p) => p[q])), Math.max(...shell.map((p) => p[q]))]
  const [x0, x1] = range(0),
    [z0, z1] = range(2),
    [, high] = range(1)
  const facts = { wide: +(x1 - x0).toFixed(3), rear: +z0.toFixed(3), nose: +z1.toFixed(3), high: +high.toFixed(3), wheel: +radius.toFixed(3), axles: [+hubs.FL.z.toFixed(3), +hubs.RL.z.toFixed(3)], hub: [+hubs.FL.x.toFixed(3), +hubs.FL.y.toFixed(3)] }
  console.log('\n' + car.name, JSON.stringify(facts), 'faces in the model', all.index.length / 3)
  // From far away only the large pieces count, and what they are made of.
  const large = weld(body.filter((p) => !/slats|bars|wiper|handle|mirror|belt_|trim|fin|repeater|rail|spoiler|jets|internals/.test(p.name) && !/gap|gloss|projector|reflector|chrome/.test(p.stuff)), true)
  // Panes and mirrors bend so little that a simpler one tears at its corners. They
  // keep every face nearby, the rest shares what is left.
  const panes = weld([...body.filter((p) => /^glass_|^mirror_|^dress_|^boot_body/.test(p.name)), ...small.filter((p) => p.stuff !== 'plate')]),
    others = weld(body.filter((p) => !/^glass_|^mirror_|^dress_|^boot_body/.test(p.name)))
  const both = [simpler(others, car.faces[0] - (panes.index.length + lining.index.length) / 3, 0.004), panes, lining].reduce((sum, m) => ({
    rows: [...sum.rows, ...m.rows], index: [...sum.index, ...m.index.map((i) => i + sum.rows.length)],
  }))
  car.faces.forEach((n, level) => add(`${car.name}-${level}`, level ? simpler(level === 2 ? large : all, n, [0, 0.02, 0.2][level], level === 2) : both, level ? undefined : facts))
  // The wheel stands about its own middle, its radius is 1, its face looks to +x.
  const roll = weld(wheel.map((p) => ({ ...p, P: p.P.map((q) => [(q[0] - hubs.FL.x) / radius, (q[1] - hubs.FL.y) / radius, (q[2] - hubs.FL.z) / radius]) })))
  car.wheel.forEach((n, level) => add(`${car.name}-wheel-${level}`, simpler(roll, n, [0.01, 0.06][level])))
}
g.buffers.push({ byteLength: size }, { byteLength: raw, extensions: { EXT_meshopt_compression: { fallback: true } } })
const json = Buffer.from(JSON.stringify(g)),
  text = Buffer.concat([json, Buffer.alloc((4 - (json.length % 4)) % 4, 0x20)]),
  bin = Buffer.concat(chunks),
  head = Buffer.alloc(20),
  mid = Buffer.alloc(8)
head.write('glTF', 0)
head.writeUInt32LE(2, 4)
head.writeUInt32LE(28 + text.length + bin.length, 8)
head.writeUInt32LE(text.length, 12)
head.writeUInt32LE(0x4e4f534a, 16)
mid.writeUInt32LE(bin.length, 0)
mid.writeUInt32LE(0x004e4942, 4)
const out = new URL('../public/models/fleet.glb', import.meta.url)
writeFileSync(out, Buffer.concat([head, text, mid, bin]))
console.log('\nfleet.glb', Math.round((28 + text.length + bin.length) / 1024), 'KB')
