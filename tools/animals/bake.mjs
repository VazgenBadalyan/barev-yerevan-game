// Kneads the animals and writes public/models/animals.glb, animals-near.glb with the careful
// shapes that phones do without, and src/animalFacts.js.
//   node tools/animals/bake.mjs            all of them
//   TRY=mine node tools/animals/bake.mjs shepherd   only these, into ideas/animals/build/mine.glb and mine.json
import { writeFileSync } from 'node:fs'
import { Worker, isMainThread, parentPort } from 'node:worker_threads'
import { availableParallelism } from 'node:os'
import { bodies } from './bodies.mjs'
import { shapes } from './clay.mjs'
import { pack, file } from './pack.mjs'
import { print, settleAll } from './settle.mjs'
import { fourLegs, twoWings } from '../../src/animalRig.js'

const here = (path) => new URL('../../' + path, import.meta.url)
async function make(name) {
  const body = await bodies[name](), rig = body.wings ? twoWings : fourLegs
  const levels = await shapes(body.parts, rig.names), meshes = {}
  let note = name.padEnd(12)
  for (let level = 0; level < 3; level++) {
    meshes[`${name}-${level}`] = await pack(levels[level])
    note += ` | ${String(levels[level].index.length / 3).padStart(6)} faces ${String(levels[level].rows.length).padStart(6)} corners`
  }
  const round = (v) => Math.round(v * 1000) / 1000
  const facts = { ...(body.wings ? { wings: true } : {}), ...body.facts, joints: body.joints.map((p) => p.map(round)) }
  return { name, meshes, facts, note }
}
if (!isMainThread) {
  parentPort.on('message', async (name) => parentPort.postMessage(await make(name)))
} else {
  const some = process.argv.slice(2), list = some.length ? some : Object.keys(bodies), done = {}, left = [...list]
  await Promise.all(Array.from({ length: Math.min(4, availableParallelism() - 2, list.length) }, () => new Promise((good, bad) => {
    const w = new Worker(new URL(import.meta.url)), next = () => { const name = left.shift(); name ? w.postMessage(name) : (w.terminate(), good()) }
    w.on('message', (r) => { console.log(r.note); done[r.name] = r; next() })
    w.on('error', bad)
    next()
  })))
  const glb = file(Object.assign({}, ...list.map((name) => done[name].meshes))), facts = Object.fromEntries(list.map((name) => [name, done[name].facts]))
  console.log((glb.length / 1024).toFixed(0), 'kB')
  if (some.length) {
    const name = 'ideas/animals/build/' + (process.env.TRY ?? 'try')
    writeFileSync(here(name + '.glb'), glb)
    writeFileSync(here(name + '.json'), JSON.stringify(await settleAll(glb, facts)))
  } else {
    for (const [path, wanted] of [['animals', (key) => !key.endsWith('-0')], ['animals-near', (key) => key.endsWith('-0')]]) {
      const part = file(Object.fromEntries(list.flatMap((name) => Object.entries(done[name].meshes)).filter(([key]) => wanted(key))))
      writeFileSync(here(`public/models/${path}.glb`), part)
      console.log(path, (part.length / 1024).toFixed(0), 'kB')
    }
    writeFileSync(here('src/animalFacts.js'), print(await settleAll(glb, facts)))
  }
}
