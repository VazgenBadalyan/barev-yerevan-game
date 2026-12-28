import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync, statSync } from 'node:fs'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { pianoSite, pianoBase, pianoFloor, pianoPost, guard, arnoStop, atPiano } from '../src/babajanyanPlan.js'

const file = new URL('../public/models/babajanyan.glb', import.meta.url)
const bytes = readFileSync(file)
const size = bytes.readUInt32LE(12)
const doc = JSON.parse(bytes.subarray(20, 20 + size))
const bin = bytes.subarray(28 + size)
await MeshoptDecoder.ready
// The points of one piece in metres, from the mapped middle of the monument.
function points(name) {
  const node = doc.nodes.find((n) => n.name === name),
    a = doc.accessors[doc.meshes[node.mesh].primitives[0].attributes.POSITION]
  const { byteOffset, byteLength, byteStride, count, mode, filter } =
    doc.bufferViews[a.bufferView].extensions.EXT_meshopt_compression
  const out = new Uint8Array(count * byteStride)
  MeshoptDecoder.decodeGltfBuffer(out, count, byteStride, bin.subarray(byteOffset, byteOffset + byteLength), mode, filter)
  const p = new Int16Array(out.buffer)
  return Array.from({ length: count }, (_, i) => [0, 1, 2].map((k) => p[i * 4 + k] * node.scale[k]))
}
const top = (list) => list.reduce((a, b) => (b[1] > a[1] ? b : a))
const span = (list, k) => [Math.min(...list.map((p) => p[k])), Math.max(...list.map((p) => p[k]))]

test('The Babajanyan monument stays small to load and draws two pieces', () => {
  assert.ok(statSync(file).size < 900 * 1024)
  assert.deepEqual(doc.nodes.map((n) => n.name).sort(), ['figure-far', 'figure-near', 'stone-far', 'stone-near'])
  assert.ok(doc.meshes.every((m) => m.primitives.length === 1))
  // All shading comes from the shape itself, there is no picture in the file.
  assert.ok(!doc.images && !doc.textures)
})
test('The pianist leans back over his keys, one hand high in the air and one over the piano', () => {
  const figure = points('figure-near')
  const hand = top(figure)
  assert.ok(hand[1] > 3.2 && hand[1] < 3.45, 'fingertips at ' + hand[1])
  assert.ok(hand[0] < -3.9 && hand[2] > 0.2)
  // The head is thrown back: the nose points halfway up, higher than the brow of
  // somebody who looks ahead.
  const face = figure.filter(([x, y]) => y > 2.2 && x > -3.4)
  const nose = face.reduce((a, b) => (b[0] + b[1] > a[0] + a[1] ? b : a))
  assert.ok(nose[1] > 2.5 && nose[1] < 2.75 && nose[0] > -2.95, 'nose at ' + nose)
  // The other hand hangs over the shelf of the keys.
  const reach = span(figure, 0)[1]
  assert.ok(reach > -0.85 && reach < -0.6)
})
test('The broken piano rests on the slab and on one leg, in the size of the real one', () => {
  const stone = points('stone-near')
  const piano = stone.filter(([, y]) => y > 1.1)
  const [from, to] = span(piano, 0)
  assert.ok(to - from > 6.2 && to - from < 6.6)
  assert.ok(Math.abs(top(stone)[1] - 1.55) < 0.03)
  const ground = stone.filter(([x, y]) => y < 0.2 && x > 3)
  assert.ok(ground.length > 20 && ground.every(([x, , z]) => Math.hypot(x - 4.3, z + 0.2) < 0.6))
})
test('The light version keeps the outline of the full one', () => {
  for (const name of ['figure', 'stone'])
    for (const k of [0, 1, 2]) {
      const a = span(points(name + '-near'), k),
        b = span(points(name + '-far'), k)
      assert.ok(Math.abs(a[0] - b[0]) < 0.08 && Math.abs(a[1] - b[1]) < 0.08, name + ' ' + k)
    }
})
test('Nobody walks or jumps into the stone or the bronze', () => {
  // How far a point sticks out of the closest obstacle.
  const outside = (x, z) =>
    Math.min(
      ...pianoBase.map((o) => {
        const c = Math.cos(o.angle),
          s = Math.sin(o.angle),
          a = (x - o.x) * c + (z - o.z) * s,
          b = (z - o.z) * c - (x - o.x) * s
        return Math.hypot(Math.max(0, Math.abs(a) - o.w), Math.max(0, Math.abs(b) - o.d))
      }),
    )
  for (const name of ['figure-near', 'stone-near'])
    for (const [x, y, z] of points(name)) if (y > 0.1 && y < 1.75) assert.ok(outside(x, z) < 0.22, `${name} ${x} ${y} ${z}`)
  assert.ok(pianoBase.every((o) => o.y === 0 && o.top >= guard))
})
test('The monument turns its open side west and the visit looks at the pianist over the piano', () => {
  const lake = pianoSite.world(-4, 0),
    street = pianoSite.world(4, 0),
    front = pianoSite.world(0, 4)
  assert.ok(lake.z < pianoSite.origin.z - 3.5 && street.z > pianoSite.origin.z + 3.5)
  assert.ok(front.x < pianoSite.origin.x - 3.5)
  const { x, z } = arnoStop.lookout,
    q = pianoSite.local(x, z)
  assert.ok(q.z > 4 && atPiano(arnoStop.lookout))
})
// The edge of the paving as the canvas of the ground and the close-up shape get it.
const edge = []
pianoFloor({
  moveTo: (x, z) => edge.push([x, z]),
  lineTo: (x, z) => edge.push([x, z]),
  bezierCurveTo(a, b, c, d, x, z) {
    const [p, q] = edge.at(-1)
    for (let i = 1; i <= 24; i++) {
      const t = i / 24,
        u = 1 - t
      edge.push([
        u ** 3 * p + 3 * u * u * t * a + 3 * u * t * t * c + t ** 3 * x,
        u ** 3 * q + 3 * u * u * t * b + 3 * u * t * t * d + t ** 3 * z,
      ])
    }
  },
  closePath() {},
})
const paved = (x, z) =>
  edge.reduce((odd, [a, b], i) => {
    const [c, d] = edge[(i + 1) % edge.length]
    return b > z !== d > z && x < a + ((c - a) * (z - b)) / (d - b) ? !odd : odd
  }, false)
test('The monument stands in a paved bay of the lawn that opens to the lake', () => {
  for (const name of ['figure-near', 'stone-near'])
    for (const [x, y, z] of points(name)) if (y < 0.3) assert.ok(paved(x, z), `${name} ${x} ${z}`)
  assert.ok(paved(-8, 2) && !paved(8, 0) && !paved(13, 1.4))
  // The lawns come close in front, behind and past the tail, as in the photographs.
  for (const [x, z] of [[1, 2.8], [3, 3.4], [0, -3.9], [-3, -4.5], [6.5, 2.5], [6, -3.5]]) assert.ok(!paved(x, z), x + ' ' + z)
  // A single line round the whole place, or the shape of the paving would have holes.
  assert.ok(edge.every(([x, z]) => Math.abs(x) < 22 && Math.abs(z) < 22))
})
test('The lamp post with the painted keys stands behind the pianist, on the lawn, and stops walkers', () => {
  const { x, z, side, height } = pianoPost
  assert.ok(!paved(x, z) && z < -4)
  const o = pianoBase.find((q) => q.x === x && q.z === z)
  assert.ok(o.w >= side / 2 && o.d >= side / 2 && o.w < side && o.top === height)
})
test('Seen over the piano the fingers of the raised hand stand apart, as the photographs show', () => {
  // Side by side, as somebody at the front of the slab sees them, halfway up the fingers.
  const row = points('figure-near')
    .filter(([x, y]) => y > 3.13 && y < 3.22 && x < -3.4)
    .map(([x, , z]) => x * 0.803 - z * 0.596)
    .sort((a, b) => a - b)
  const gaps = row.slice(1).map((v, i) => v - row[i])
  assert.ok(gaps.filter((g) => g > 0.03).length >= 2, 'the fingers have grown together')
})
