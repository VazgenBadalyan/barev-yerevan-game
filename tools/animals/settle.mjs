// Lets every body down onto the ground in every posture. A thick dog lying down stays
// higher than a thin one, so the postures (animalPostures.js, catPostures.js) get a small
// correction for each body: src/animalFacts.js, "settle".
//   node tools/animals/settle.mjs        after a change of the postures; bake.mjs does it by itself
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { MeshoptDecoder } from 'meshoptimizer'
import { fourLegs } from '../../src/animalRig.js'
import { at, bones, skeleton, write } from '../../src/animalPose.js'
import { postures as dogs } from '../../src/animalPostures.js'
import { postures as cats } from '../../src/catPostures.js'
import { unit } from './pack.mjs'

const J = fourLegs.at, names = fourLegs.names
const trunk = ['hips', 'spine', 'chest', 'neck', 'head', 'jaw']
const legs = { FL: ['foreL', 'pawL'], FR: ['foreR', 'pawR'], HL: ['heelL', 'toeL'], HR: ['heelR', 'toeR'] }

// The points of one shape of the file, with the joints that carry them.
export async function points(file, name) {
  await MeshoptDecoder.ready
  const g = JSON.parse(file.subarray(20, 20 + file.readUInt32LE(12))), bin = file.subarray(28 + file.readUInt32LE(12))
  const mesh = g.meshes.find((m) => m.name === name) ?? g.meshes[g.nodes.find((n) => n.name === name).mesh]
  const read = (key, make) => {
    const a = g.accessors[mesh.primitives[0].attributes[key]], v = g.bufferViews[a.bufferView].extensions.EXT_meshopt_compression
    const out = new Uint8Array(v.count * v.byteStride)
    MeshoptDecoder.decodeGltfBuffer(out, v.count, v.byteStride, bin.subarray(v.byteOffset, v.byteOffset + v.byteLength), v.mode)
    return new make(out.buffer)
  }
  const p = read('POSITION', Int16Array), joint = read('_JOINT', Uint8Array), weight = read('_WEIGHT', Uint8Array), mark = read('_MARK', Uint8Array)
  return Array.from({ length: p.length / 4 }, (_, i) => ({
    p: [0, 1, 2].map((k) => p[i * 4 + k] / unit),
    by: [0, 1, 2, 3].filter((k) => weight[i * 4 + k]).map((k) => [joint[i * 4 + k], weight[i * 4 + k] / 255]),
    stuff: mark[i * 4],
  }))
}

// Lowest height that these joints reach in this posture. A few single hairs do not count.
export function lowest(s, list, p) {
  const cells = new Float32Array(names.length * 12)
  write(cells, 0, bones(s, p))
  const heights = list.map(({ p: [x, y, z], by }) => by.reduce((h, [j, w]) => h + w * (cells[j * 12 + 4] * x + cells[j * 12 + 5] * y + cells[j * 12 + 6] * z + cells[j * 12 + 7]), 0)).sort((a, b) => a - b)
  return heights[Math.min(heights.length - 1, Math.floor(heights.length * 0.004))]
}

const main = (q) => q.by.reduce((a, b) => (b[1] > a[1] ? b : a))[0]
export function settle(list, joints, postures) {
  const s = skeleton(joints), h = s.high, result = {}, own = list.filter((q) => q.stuff !== 6)
  const of = (...some) => { const set = new Set(some.map((n) => J[n])); return own.filter((q) => set.has(main(q))) }
  const body = of(...trunk.slice(0, 3)), rump = of('hips', 'thighL', 'thighR'), seat = of('hips', 'thighL', 'thighR', 'tail1'), root = of('tail1', 'tail2'), tip = of('tail3', 'tail4'), head = of('head', 'jaw'), ear = of('earR', 'tipR'), paw = Object.fromEntries(Object.entries(legs).map(([k, some]) => [k, of(...some)]))
  for (const [name, plan] of Object.entries(postures)) {
    const p = Float32Array.from(plan)
    // Moves one number until these points are where they belong. against: another number that
    // turns back by as much, so that a head stays level while the neck sinks.
    const until = (key, points, aim, step, most, against) => {
      const from = plan[at[key]], level = against && p[at[against]] + p[at[key]]
      const turnBack = () => against && (p[at[against]] = level - p[at[key]])
      for (let i = 0; i < 14; i++) {
        const now = lowest(s, points, p) - aim
        if (Math.abs(now) < 0.0012) break
        p[at[key]] += step
        turnBack()
        const slope = (lowest(s, points, p) - aim - now) / step
        p[at[key]] -= step
        turnBack()
        if (Math.abs(slope) < 1e-4) break
        const change = Math.max(-0.2, Math.min(0.2, -now / slope))
        p[at[key]] = Math.max(from - most, Math.min(from + most, p[at[key]] + change))
        turnBack()
      }
    }
    const down = ['lie', 'rest', 'side', 'curl', 'loaf', 'tuck'].includes(name)
    // A cat lays its tail round itself and sits on the root of it.
    const wrapped = Math.abs(plan[at.tailSway]) > 0.5, under = wrapped ? seat : rump
    // Fur and belly flatten where the weight is: without that a round body seems to hover.
    const sunk = name === 'curl' ? Math.min(0.026, 0.05 * h) : name === 'side' ? Math.min(0.01, 0.02 * h) : name === 'lie' || name === 'rest' ? Math.min(0.012, 0.02 * h) : 0.004
    // Rolled onto its side or a hip, the tail comes down sideways.
    const rolled = name !== 'curl' && Math.abs(plan[at.roll]) > 0.5
    // Start with the tail lifted: from below, a thick tail finds its way under the body.
    if (!wrapped && name === 'sit') p[at.tail] += 1.2
    if (!wrapped && !rolled && (name === 'lie' || name === 'rest')) p[at.tail] += 0.7
    for (let round = 0; round < 3; round++) {
      if (down) until('y', body, -sunk, 0.02, 0.4)
      if (name === 'sit') {
        until('y', under, -0.004, 0.02, 0.3)
        // Short legs do not reach the ground from an upright chest: sit less steep.
        for (let i = 0; i < 16; i++) {
          until('yFL', paw.FL, -0.002, 0.02, 0.06)
          if (lowest(s, paw.FL, p) < 0.004) break
          p[at.pitch] += 0.04
          p[at.front] -= 0.014
          p[at.neck] -= 0.02
          until('y', under, -0.004, 0.02, 0.3)
        }
      }
      for (const k of Object.keys(legs)) {
        const low = lowest(s, paw[k], p)
        // A paw that lies on another one may stay in the air, none goes into the ground.
        if (name === 'side' || name === 'curl' ? low < -0.004 : name !== 'stand') until('y' + k, paw[k], -0.002, 0.02, 0.25)
      }
      // The tail lies on the ground behind it, unless it is laid round the body.
      if (!wrapped && ((down && name !== 'curl') || name === 'sit')) {
        until(rolled ? 'tailYaw' : 'tail', root, rolled ? 0 : 0.004, 0.05, 1.6)
        until(rolled ? 'tailSway' : 'curl', tip, 0, 0.05, 1.2)
        // A long tail that still dips into the ground bends up a little as well.
        if (rolled && lowest(s, tip, p) < -0.01) until('curl', tip, 0, 0.05, 1.2)
      }
    }
    if (name === 'rest') until('neck', head, 0.06 * h, 0.05, 0.9, 'head')
    if (name === 'sniff') until('neck', head, 0.035 * h, 0.05, 0.6)
    if (name === 'side') {
      until('neckYaw', head, -0.003, 0.05, 0.8)
      // The ear under the head is folded flat.
      if (lowest(s, ear, p) < -0.01) until('earR', ear, -0.006, 0.05, 1.4)
    }
    if (name === 'curl') {
      until('neck', head, 0.01, 0.05, 0.7)
      for (let round = 0; round < 3; round++) {
        if (lowest(s, root, p) < -0.01) until('tail', root, 0, 0.05, 1)
        if (lowest(s, tip, p) < -0.01) until('curl', tip, 0, 0.05, 1.6)
      }
    }
    const change = {}
    for (const [key, i] of Object.entries(at)) if (Math.abs(p[i] - plan[i]) > 0.002) change[key] = Math.round((p[i] - plan[i]) * 1000) / 1000
    if (Object.keys(change).length) result[name] = change
  }
  return result
}

const facts = new URL('../../src/animalFacts.js', import.meta.url)
export const print = (animals) =>
  `// Made by tools/animals/bake.mjs from tools/animals/bodies.mjs. Metres.\n// joints: where they lie at rest, in the order of animalRig.js. settle: what a posture\n// needs more or less until this body rests on the ground, see tools/animals/settle.mjs.\nexport const animals = ${JSON.stringify(animals, null, 1).replace(/\[\s+(-?[\d.]+),\s+(-?[\d.]+),\s+(-?[\d.]+)\s+\]/g, '[$1, $2, $3]').replace(/\{\s+((?:"\w+": -?[\d.]+,?\s*)+)\}/g, (_, q) => `{ ${q.trim().replace(/\s+/g, ' ')} }`)}\n`
export async function settleAll(file, animals) {
  for (const [name, q] of Object.entries(animals)) {
    if (q.wings) continue
    delete q.settle
    q.settle = settle(await points(file, name + '-1'), q.joints, q.cat ? cats : dogs)
  }
  return animals
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { animals } = await import(facts.href), file = readFileSync(new URL('../../public/models/animals.glb', import.meta.url))
  writeFileSync(facts, print(await settleAll(file, animals)))
  for (const [name, q] of Object.entries(animals)) if (q.settle) console.log(name, JSON.stringify(q.settle))
}
